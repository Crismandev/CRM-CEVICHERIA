package com.cevicheria.pos.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record RecetaDTO(
        Integer idReceta,

        @NotNull(message = "El id del producto es requerido")
        Integer idProducto,

        String nombreProducto,

        @NotNull(message = "El id del insumo es requerido")
        Integer idInsumo,

        String nombreInsumo,
        String unidadMedidaInsumo,

        @NotNull(message = "La cantidad requerida es requerida")
        @DecimalMin(value = "0.001", message = "La cantidad requerida debe ser mayor a 0")
        BigDecimal cantidadRequerida
) {}
