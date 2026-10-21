package com.cevicheria.pos.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record TurnoAperturaRequest(
        @NotNull(message = "El monto de apertura es requerido")
        @DecimalMin(value = "0.0", message = "El monto de apertura no puede ser negativo")
        BigDecimal montoApertura
) {}
