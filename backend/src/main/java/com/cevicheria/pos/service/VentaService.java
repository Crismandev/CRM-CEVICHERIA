package com.cevicheria.pos.service;

import com.cevicheria.pos.domain.*;
import com.cevicheria.pos.dto.ComprobanteDTO;
import com.cevicheria.pos.dto.PagoRequest;
import com.cevicheria.pos.exception.BusinessRuleException;
import com.cevicheria.pos.exception.ResourceNotFoundException;
import com.cevicheria.pos.exception.StockInsuficienteException;
import com.cevicheria.pos.repository.*;
import com.cevicheria.pos.ubl.UblInvoiceBuilder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class VentaService {

    private static final Logger log = LoggerFactory.getLogger(VentaService.class);

    private final PedidoRepository pedidoRepository;
    private final DetallePedidoRepository detallePedidoRepository;
    private final MesaRepository mesaRepository;
    private final RecetaRepository recetaRepository;
    private final InsumoRepository insumoRepository;
    private final MovimientoInventarioRepository movimientoRepository;
    private final SerieComprobanteRepository serieRepository;
    private final ComprobantePagoRepository comprobanteRepository;
    private final TurnoCajaRepository turnoCajaRepository;
    private final UblInvoiceBuilder ublInvoiceBuilder;
    private final MesaService mesaService;

    public VentaService(
            PedidoRepository pedidoRepository,
            DetallePedidoRepository detallePedidoRepository,
            MesaRepository mesaRepository,
            RecetaRepository recetaRepository,
            InsumoRepository insumoRepository,
            MovimientoInventarioRepository movimientoRepository,
            SerieComprobanteRepository serieRepository,
            ComprobantePagoRepository comprobanteRepository,
            TurnoCajaRepository turnoCajaRepository,
            UblInvoiceBuilder ublInvoiceBuilder,
            MesaService mesaService) {
        this.pedidoRepository = pedidoRepository;
        this.detallePedidoRepository = detallePedidoRepository;
        this.mesaRepository = mesaRepository;
        this.recetaRepository = recetaRepository;
        this.insumoRepository = insumoRepository;
        this.movimientoRepository = movimientoRepository;
        this.serieRepository = serieRepository;
        this.comprobanteRepository = comprobanteRepository;
        this.turnoCajaRepository = turnoCajaRepository;
        this.ublInvoiceBuilder = ublInvoiceBuilder;
        this.mesaService = mesaService;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED, rollbackFor = Exception.class)
    public ComprobanteDTO procesarPago(Integer idPedido, PagoRequest request) {
        Pedido pedido = pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado"));

        if ("PAGADO".equalsIgnoreCase(pedido.getEstado()) || "ANULADO".equalsIgnoreCase(pedido.getEstado())) {
            throw new BusinessRuleException("El pedido ya se encuentra liquidado o anulado");
        }

        // 1. Validar Turno de Caja Abierto
        TurnoCaja turnoActivo = turnoCajaRepository.findFirstByEstadoOrderByFechaAperturaDesc("ABIERTO")
                .orElseThrow(() -> new BusinessRuleException("No hay ningún turno de caja abierto en el sistema. Debe abrir turno antes de cobrar."));

        BigDecimal total = pedido.getTotal();
        String metodo = request.metodoPago().toUpperCase();
        BigDecimal montoRecibido = request.montoRecibido();
        BigDecimal vuelto = BigDecimal.ZERO;

        // 2. Validación de Métodos de Pago y Cálculo de Vuelto (B2)
        if ("EFECTIVO".equals(metodo)) {
            if (montoRecibido == null || montoRecibido.compareTo(total) < 0) {
                throw new BusinessRuleException(String.format("El monto recibido (S/ %s) no puede ser menor al total a pagar (S/ %s)", montoRecibido, total));
            }
            vuelto = montoRecibido.subtract(total).setScale(2, RoundingMode.HALF_UP);
        } else {
            montoRecibido = total;
            vuelto = BigDecimal.ZERO;
        }

        // 3. Validación y Descuento Atómico de Insumos por Receta (B1)
        List<DetallePedido> detalles = detallePedidoRepository.findByPedido_IdPedido(idPedido);
        Map<Integer, BigDecimal> consumoTotalInsumos = new HashMap<>();

        for (DetallePedido item : detalles) {
            List<Receta> recetas = recetaRepository.findByProducto_IdProducto(item.getProducto().getIdProducto());
            if (recetas.isEmpty()) {
                log.warn("Producto '{}' no posee receta registrada. No se descontarán insumos.", item.getProducto().getNombre());
                continue;
            }

            for (Receta r : recetas) {
                BigDecimal requerimiento = r.getCantidadRequerida().multiply(BigDecimal.valueOf(item.getCantidad()));
                consumoTotalInsumos.merge(r.getInsumo().getIdInsumo(), requerimiento, BigDecimal::add);
            }
        }

        // Validar stock disponible de todos los insumos consolidados
        for (Map.Entry<Integer, BigDecimal> entry : consumoTotalInsumos.entrySet()) {
            Insumo insumo = insumoRepository.findById(entry.getKey())
                    .orElseThrow(() -> new ResourceNotFoundException("Insumo no encontrado: " + entry.getKey()));

            if (insumo.getStockActual().compareTo(entry.getValue()) < 0) {
                throw new StockInsuficienteException(String.format(
                        "Stock insuficiente para el insumo '%s'. Disponible: %s %s, Requerido: %s %s",
                        insumo.getNombreInsumo(), insumo.getStockActual(), insumo.getUnidadMedida(), entry.getValue(), insumo.getUnidadMedida()
                ));
            }

            // Descontar stock
            insumo.setStockActual(insumo.getStockActual().subtract(entry.getValue()));
            insumoRepository.save(insumo);

            // Registrar movimiento de inventario para auditoría
            MovimientoInventario mov = new MovimientoInventario();
            mov.setInsumo(insumo);
            mov.setPedido(pedido);
            mov.setTipo("VENTA");
            mov.setCantidad(entry.getValue());
            mov.setFecha(LocalDateTime.now());
            mov.setMotivo("Venta Pedido #" + pedido.getIdPedido());
            movimientoRepository.save(mov);
        }

        // 4. Generación de Serie y Correlativo Atómico con Bloqueo (B4)
        String tipoDoc = request.tipoComprobante().toUpperCase();
        SerieComprobante serieComp = serieRepository.findByTipoConBloqueo(tipoDoc)
                .orElseThrow(() -> new BusinessRuleException("Tipo de comprobante no configurado: " + tipoDoc));

        String serieCorrelativo = serieComp.generarSiguienteNumeroFormateado();
        serieRepository.save(serieComp);

        // 5. Cálculo Fiscal (Base Imponible e IGV 18%)
        BigDecimal subtotal = total.divide(BigDecimal.valueOf(1.18), 2, RoundingMode.HALF_UP);
        BigDecimal igv = total.subtract(subtotal);

        // 6. Construcción de Comprobante
        ComprobantePago comprobante = new ComprobantePago();
        comprobante.setPedido(pedido);
        comprobante.setTurno(turnoActivo);
        comprobante.setTipoComprobante(tipoDoc);
        comprobante.setSerieCorrelativo(serieCorrelativo);
        comprobante.setDocumentoCliente(request.documentoCliente() != null ? request.documentoCliente().trim() : null);
        comprobante.setMontoTotal(total);
        comprobante.setIgv(igv);
        comprobante.setSubtotal(subtotal);
        comprobante.setMetodoPago(metodo);
        comprobante.setMontoRecibido(montoRecibido);
        comprobante.setVuelto(vuelto);
        comprobante.setEstado("EMITIDO");
        comprobante.setFechaEmision(LocalDateTime.now());

        // Generar XML UBL 2.1
        String xmlUbl = ublInvoiceBuilder.generarXmlUbl(comprobante, detalles);
        comprobante.setXmlUbl(xmlUbl);

        ComprobantePago guardado = comprobanteRepository.save(comprobante);

        // 7. Actualizar Estado de Pedido y Liberar Mesa
        pedido.setEstado("PAGADO");
        pedidoRepository.save(pedido);

        Mesa mesa = pedido.getMesa();
        mesa.setEstado("LIBRE");
        mesa.setAtendidoPor(null);
        mesaRepository.save(mesa);

        mesaService.notificarCambioMesas();

        return new ComprobanteDTO(
                guardado.getIdComprobante(),
                pedido.getIdPedido(),
                turnoActivo.getIdTurno(),
                guardado.getTipoComprobante(),
                guardado.getSerieCorrelativo(),
                guardado.getDocumentoCliente(),
                guardado.getMontoTotal(),
                guardado.getIgv(),
                guardado.getSubtotal(),
                guardado.getMetodoPago(),
                guardado.getMontoRecibido(),
                guardado.getVuelto(),
                guardado.getEstado(),
                guardado.getFechaEmision(),
                mesa.getNumero(),
                mesa.getNombre()
        );
    }

    @Transactional(isolation = Isolation.READ_COMMITTED, rollbackFor = Exception.class)
    public void anularComprobante(Integer idComprobante, String motivo) {
        ComprobantePago comprobante = comprobanteRepository.findById(idComprobante)
                .orElseThrow(() -> new ResourceNotFoundException("Comprobante no encontrado"));

        if ("ANULADO".equalsIgnoreCase(comprobante.getEstado())) {
            throw new BusinessRuleException("El comprobante ya se encuentra anulado");
        }

        comprobante.setEstado("ANULADO");
        comprobanteRepository.save(comprobante);

        Pedido pedido = comprobante.getPedido();
        pedido.setEstado("ANULADO");
        pedidoRepository.save(pedido);

        // Revertir insumos descontados
        List<MovimientoInventario> movimientosVenta = movimientoRepository.findByPedido_IdPedido(pedido.getIdPedido());
        for (MovimientoInventario movVenta : movimientosVenta) {
            if ("VENTA".equals(movVenta.getTipo())) {
                Insumo insumo = movVenta.getInsumo();
                insumo.setStockActual(insumo.getStockActual().add(movVenta.getCantidad()));
                insumoRepository.save(insumo);

                MovimientoInventario movAnulacion = new MovimientoInventario();
                movAnulacion.setInsumo(insumo);
                movAnulacion.setPedido(pedido);
                movAnulacion.setTipo("ANULACION");
                movAnulacion.setCantidad(movVenta.getCantidad());
                movAnulacion.setFecha(LocalDateTime.now());
                movAnulacion.setMotivo("Anulación Comprobante " + comprobante.getSerieCorrelativo() + ": " + motivo);
                movimientoRepository.save(movAnulacion);
            }
        }
    }
}
