package com.cevicheria.pos.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record InsumoDTO(
        Integer idInsumo,

        @NotBlank(message = "El nombre del insumo es requerido")
        String nombreInsumo,

        @NotNull(message = "El stock actual es requerido")
        @DecimalMin(value = "0.0", inclusive = true, message = "El stock actual no puede ser negativo")
        BigDecimal stockActual,

        @NotNull(message = "El stock mínimo es requerido")
        @DecimalMin(value = "0.0", inclusive = true, message = "El stock mínimo no puede ser negativo")
        BigDecimal stockMinimo,

        @NotBlank(message = "La unidad de medida es requerida")
        String unidadMedida,

        BigDecimal costoUnitario,
        Boolean esCritico
) {}
