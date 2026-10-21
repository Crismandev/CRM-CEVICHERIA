package com.cevicheria.pos.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ProductoDTO(
        Integer idProducto,

        @NotBlank(message = "El nombre es requerido")
        String nombre,

        @NotNull(message = "El precio es requerido")
        @DecimalMin(value = "0.0", inclusive = true, message = "El precio no puede ser negativo")
        BigDecimal precio,

        Boolean disponible,

        @NotBlank(message = "La categoría es requerida")
        String categoria
) {}
