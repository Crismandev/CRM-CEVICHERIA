package com.cevicheria.pos.service;

import com.cevicheria.pos.domain.*;
import com.cevicheria.pos.dto.DetalleCocinaDTO;
import com.cevicheria.pos.dto.DetallePedidoRequest;
import com.cevicheria.pos.dto.PedidoCrearRequest;
import com.cevicheria.pos.dto.PedidoResponse;
import com.cevicheria.pos.exception.BusinessRuleException;
import com.cevicheria.pos.exception.ResourceNotFoundException;
import com.cevicheria.pos.repository.DetallePedidoRepository;
import com.cevicheria.pos.repository.MesaRepository;
import com.cevicheria.pos.repository.PedidoRepository;
import com.cevicheria.pos.repository.ProductoRepository;
import com.cevicheria.pos.repository.UsuarioRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final DetallePedidoRepository detallePedidoRepository;
    private final MesaRepository mesaRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;
    private final MesaService mesaService;
    private final SimpMessagingTemplate messagingTemplate;

    public PedidoService(
            PedidoRepository pedidoRepository,
            DetallePedidoRepository detallePedidoRepository,
            MesaRepository mesaRepository,
            ProductoRepository productoRepository,
            UsuarioRepository usuarioRepository,
            MesaService mesaService,
            SimpMessagingTemplate messagingTemplate) {
        this.pedidoRepository = pedidoRepository;
        this.detallePedidoRepository = detallePedidoRepository;
        this.mesaRepository = mesaRepository;
        this.productoRepository = productoRepository;
        this.usuarioRepository = usuarioRepository;
        this.mesaService = mesaService;
        this.messagingTemplate = messagingTemplate;
    }

    public PedidoResponse obtenerPedidoActivoDeMesa(Integer idMesa) {
        Pedido pedido = pedidoRepository.findFirstByMesa_IdMesaAndEstadoInOrderByFechaHoraDesc(
                idMesa, List.of("ABIERTO", "ENVIADO_COCINA", "EN_COBRANZA")
        ).orElse(null);

        if (pedido == null) return null;
        return convertirAResponse(pedido);
    }

    @Transactional
    public PedidoResponse guardarOCrearPedido(PedidoCrearRequest request, String emailUsuario) {
        Mesa mesa = mesaRepository.findById(request.idMesa())
                .orElseThrow(() -> new ResourceNotFoundException("Mesa no encontrada"));

        Usuario usuario = usuarioRepository.findByEmail(emailUsuario)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        Pedido pedido = pedidoRepository.findFirstByMesa_IdMesaAndEstadoInOrderByFechaHoraDesc(
                mesa.getIdMesa(), List.of("ABIERTO", "ENVIADO_COCINA", "EN_COBRANZA")
        ).orElse(null);

        if (pedido == null) {
            pedido = new Pedido();
            pedido.setMesa(mesa);
            pedido.setUsuario(usuario);
            pedido.setFechaHora(LocalDateTime.now());
            pedido.setEstado("ABIERTO");
            pedido.setTotal(BigDecimal.ZERO);
            pedido = pedidoRepository.save(pedido);

            // Ocupar mesa
            mesa.setEstado("OCUPADA");
            mesa.setAtendidoPor(usuario);
            mesaRepository.save(mesa);
        }

        Map<Integer, DetallePedido> existentes = new HashMap<>();
        for (DetallePedido detalle : pedido.getDetalles()) {
            existentes.put(detalle.getProducto().getIdProducto(), detalle);
        }

        Set<Integer> productosSolicitados = new HashSet<>();
        BigDecimal totalCalculado = BigDecimal.ZERO;

        for (DetallePedidoRequest itemReq : request.items()) {
            Producto prod = productoRepository.findById(itemReq.idProducto())
                    .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + itemReq.idProducto()));

            productosSolicitados.add(prod.getIdProducto());
            DetallePedido existente = existentes.get(prod.getIdProducto());
            if (existente != null) {
                existente.setCantidad(itemReq.cantidad());
                existente.setPrecioUnitario(prod.getPrecio());
                existente.setNotasEspeciales(itemReq.notasEspeciales());
            } else {
                DetallePedido det = new DetallePedido();
                det.setPedido(pedido);
                det.setProducto(prod);
                det.setCantidad(itemReq.cantidad());
                det.setPrecioUnitario(prod.getPrecio());
                det.setNotasEspeciales(itemReq.notasEspeciales());
                det.setEstadoCocina("PENDIENTE");
                pedido.getDetalles().add(det);
            }
            totalCalculado = totalCalculado.add(prod.getPrecio().multiply(BigDecimal.valueOf(itemReq.cantidad())));
        }

        pedido.getDetalles().removeIf(detalle -> !productosSolicitados.contains(detalle.getProducto().getIdProducto()));

        pedido.setTotal(totalCalculado);
        Pedido guardado = pedidoRepository.save(pedido);

        mesaService.notificarCambioMesas();
        notificarCocina();

        return convertirAResponse(guardado);
    }

    @Transactional
    public PedidoResponse enviarACocina(Integer idPedido) {
        Pedido pedido = pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado"));

        String estadoActual = pedido.getEstado() == null ? "" : pedido.getEstado().toUpperCase();
        if (!List.of("ABIERTO", "ENVIADO_COCINA", "EN_COBRANZA").contains(estadoActual)) {
            throw new BusinessRuleException("El pedido no admite envío a cocina en su estado actual");
        }

        pedido.setEstado("ENVIADO_COCINA");
        for (DetallePedido d : pedido.getDetalles()) {
            if ("PENDIENTE".equalsIgnoreCase(d.getEstadoCocina())) {
                d.setEstadoCocina("EN_PREPARACION");
            }
        }

        Pedido guardado = pedidoRepository.save(pedido);
        mesaService.notificarCambioMesas();
        notificarCocina();

        return convertirAResponse(guardado);
    }

    @Transactional
    public void solicitarCobranzaMesa(Integer idMesa) {
        Mesa mesa = mesaRepository.findById(idMesa)
                .orElseThrow(() -> new ResourceNotFoundException("Mesa no encontrada"));

        mesa.setEstado("EN_COBRANZA");
        mesaRepository.save(mesa);

        pedidoRepository.findFirstByMesa_IdMesaAndEstadoInOrderByFechaHoraDesc(
                idMesa, List.of("ABIERTO", "ENVIADO_COCINA")
        ).ifPresent(p -> {
            p.setEstado("EN_COBRANZA");
            pedidoRepository.save(p);
        });

        mesaService.notificarCambioMesas();
    }

    public List<DetalleCocinaDTO> listarComandasCocina() {
        return detallePedidoRepository.findComandasActivasParaCocina().stream()
                .map(d -> new DetalleCocinaDTO(
                        d.getIdDetalle(),
                        d.getPedido().getIdPedido(),
                        d.getPedido().getMesa().getNumero(),
                        d.getPedido().getMesa().getNombre(),
                        d.getProducto().getNombre(),
                        d.getCantidad(),
                        d.getNotasEspeciales(),
                        d.getEstadoCocina(),
                        d.getPedido().getFechaHora()
                ))
                .toList();
    }

    @Transactional
    public void cambiarEstadoCocina(Integer idDetalle, String nuevoEstado) {
        DetallePedido detalle = detallePedidoRepository.findById(idDetalle)
                .orElseThrow(() -> new ResourceNotFoundException("Detalle de comanda no encontrado"));

        detalle.setEstadoCocina(nuevoEstado.toUpperCase());
        detallePedidoRepository.save(detalle);

        notificarCocina();
    }

    private void notificarCocina() {
        try {
            messagingTemplate.convertAndSend("/topic/cocina", listarComandasCocina());
        } catch (Exception ignored) {}
    }

    public PedidoResponse convertirAResponse(Pedido p) {
        List<PedidoResponse.DetalleItemResponse> items = new ArrayList<>();
        if (p.getDetalles() != null) {
            for (DetallePedido d : p.getDetalles()) {
                items.add(new PedidoResponse.DetalleItemResponse(
                        d.getIdDetalle(),
                        d.getProducto().getIdProducto(),
                        d.getProducto().getNombre(),
                        d.getPrecioUnitario(),
                        d.getCantidad(),
                        d.getSubtotal(),
                        d.getNotasEspeciales(),
                        d.getEstadoCocina()
                ));
            }
        }

        return new PedidoResponse(
                p.getIdPedido(),
                p.getMesa().getIdMesa(),
                p.getMesa().getNumero(),
                p.getMesa().getNombre(),
                p.getUsuario().getIdUsuario(),
                p.getUsuario().getNombre(),
                p.getFechaHora(),
                p.getEstado(),
                p.getTotal(),
                items
        );
    }
}
