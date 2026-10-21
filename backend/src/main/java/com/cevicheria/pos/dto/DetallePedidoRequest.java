package com.cevicheria.pos.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record DetallePedidoRequest(
        @NotNull(message = "El idProducto es requerido")
        Integer idProducto,

        @NotNull(message = "La cantidad es requerida")
        @Min(value = 1, message = "La cantidad mínima es 1")
        Integer cantidad,

        BigDecimal precioUnitario,
        String notasEspeciales
) {}
