package com.cevicheria.pos.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record TurnoCierreRequest(
        @NotNull(message = "El monto contado en caja física es requerido")
        @DecimalMin(value = "0.0", message = "El monto contado no puede ser negativo")
        BigDecimal montoContado
) {}
