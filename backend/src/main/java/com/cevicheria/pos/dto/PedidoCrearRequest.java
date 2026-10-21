package com.cevicheria.pos.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record PedidoCrearRequest(
        @NotNull(message = "El idMesa es requerido")
        Integer idMesa,

        @NotEmpty(message = "El pedido debe contener al menos un item")
        List<DetallePedidoRequest> items
) {}
