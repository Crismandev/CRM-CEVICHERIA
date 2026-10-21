package com.cevicheria.pos.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ComprobanteDTO(
        Integer idComprobante,
        Integer idPedido,
        Integer idTurno,
        String tipoComprobante,
        String serieCorrelativo,
        String documentoCliente,
        BigDecimal montoTotal,
        BigDecimal igv,
        BigDecimal subtotal,
        String metodoPago,
        BigDecimal montoRecibido,
        BigDecimal vuelto,
        String estado,
        LocalDateTime fechaEmision,
        Integer numeroMesa,
        String nombreMesa
) {}
