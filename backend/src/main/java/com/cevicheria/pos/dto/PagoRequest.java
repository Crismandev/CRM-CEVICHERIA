package com.cevicheria.pos.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record PagoRequest(
        @NotBlank(message = "El tipo de comprobante es requerido (TICKET, BOLETA, FACTURA)")
        String tipoComprobante,

        String documentoCliente, // DNI (8 dígitos) o RUC (11 dígitos)

        @NotBlank(message = "El método de pago es requerido (EFECTIVO, YAPE, PLIN, TARJETA)")
        String metodoPago,

        @NotNull(message = "El monto recibido es requerido")
        @DecimalMin(value = "0.0", message = "El monto recibido no puede ser negativo")
        BigDecimal montoRecibido
) {}
