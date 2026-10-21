package com.cevicheria.pos.service;

import com.cevicheria.pos.domain.ComprobantePago;
import com.cevicheria.pos.dto.ComprobanteDTO;
import com.cevicheria.pos.dto.ReportesDTO;
import com.cevicheria.pos.repository.ComprobantePagoRepository;
import com.cevicheria.pos.repository.InsumoRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Service
public class ReporteService {

    private final ComprobantePagoRepository comprobanteRepository;
    private final InsumoRepository insumoRepository;

    public ReporteService(ComprobantePagoRepository comprobanteRepository, InsumoRepository insumoRepository) {
        this.comprobanteRepository = comprobanteRepository;
        this.insumoRepository = insumoRepository;
    }

    public List<ComprobanteDTO> listarHistorial(
            LocalDate fechaDesde,
            LocalDate fechaHasta,
            String tipo,
            String metodo,
            String estado) {

        LocalDateTime desde = fechaDesde != null ? fechaDesde.atStartOfDay() : null;
        LocalDateTime hasta = fechaHasta != null ? fechaHasta.atTime(LocalTime.MAX) : null;

        return comprobanteRepository.filtrarComprobantes(desde, hasta, tipo, metodo, estado).stream()
                .map(this::convertirADto)
                .toList();
    }

    public String obtenerXmlComprobante(Integer idComprobante) {
        return comprobanteRepository.findById(idComprobante)
                .map(ComprobantePago::getXmlUbl)
                .orElse(null);
    }

    public ReportesDTO obtenerMetricasDelDia() {
        LocalDateTime inicioHoy = LocalDate.now().atStartOfDay();
        LocalDateTime finHoy = LocalDate.now().atTime(LocalTime.MAX);

        List<ComprobantePago> comprobantesHoy = comprobanteRepository.filtrarComprobantes(
                inicioHoy, finHoy, null, null, null
        );

        BigDecimal totalVentas = BigDecimal.ZERO;
        int pedidosCobrados = 0;
        BigDecimal totalEfectivo = BigDecimal.ZERO;
        BigDecimal totalYapePlin = BigDecimal.ZERO;
        BigDecimal totalTarjeta = BigDecimal.ZERO;
        BigDecimal totalAnulado = BigDecimal.ZERO;

        for (ComprobantePago c : comprobantesHoy) {
            if ("EMITIDO".equalsIgnoreCase(c.getEstado())) {
                totalVentas = totalVentas.add(c.getMontoTotal());
                pedidosCobrados++;

                if ("EFECTIVO".equalsIgnoreCase(c.getMetodoPago())) {
                    totalEfectivo = totalEfectivo.add(c.getMontoTotal());
                } else if ("YAPE".equalsIgnoreCase(c.getMetodoPago()) || "PLIN".equalsIgnoreCase(c.getMetodoPago())) {
                    totalYapePlin = totalYapePlin.add(c.getMontoTotal());
                } else if ("TARJETA".equalsIgnoreCase(c.getMetodoPago())) {
                    totalTarjeta = totalTarjeta.add(c.getMontoTotal());
                }
            } else if ("ANULADO".equalsIgnoreCase(c.getEstado())) {
                totalAnulado = totalAnulado.add(c.getMontoTotal());
            }
        }

        int insumosCriticos = insumoRepository.findInsumosCriticos().size();

        return new ReportesDTO(
                totalVentas,
                pedidosCobrados,
                totalEfectivo,
                totalYapePlin,
                totalTarjeta,
                totalAnulado,
                insumosCriticos,
                List.of()
        );
    }

    private ComprobanteDTO convertirADto(ComprobantePago c) {
        return new ComprobanteDTO(
                c.getIdComprobante(),
                c.getPedido().getIdPedido(),
                c.getTurno() != null ? c.getTurno().getIdTurno() : null,
                c.getTipoComprobante(),
                c.getSerieCorrelativo(),
                c.getDocumentoCliente(),
                c.getMontoTotal(),
                c.getIgv(),
                c.getSubtotal(),
                c.getMetodoPago(),
                c.getMontoRecibido(),
                c.getVuelto(),
                c.getEstado(),
                c.getFechaEmision(),
                c.getPedido().getMesa().getNumero(),
                c.getPedido().getMesa().getNombre()
        );
    }
}
