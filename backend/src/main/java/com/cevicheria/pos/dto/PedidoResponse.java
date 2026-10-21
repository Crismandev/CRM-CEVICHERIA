package com.cevicheria.pos.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoResponse(
        Integer idPedido,
        Integer idMesa,
        Integer numeroMesa,
        String nombreMesa,
        Integer idUsuario,
        String nombreUsuario,
        LocalDateTime fechaHora,
        String estado,
        BigDecimal total,
        List<DetalleItemResponse> items
) {
    public record DetalleItemResponse(
            Integer idDetalle,
            Integer idProducto,
            String nombreProducto,
            BigDecimal precioUnitario,
            Integer cantidad,
            BigDecimal subtotal,
            String notasEspeciales,
            String estadoCocina
    ) {}
}
