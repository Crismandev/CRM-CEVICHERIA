package com.cevicheria.pos.dto;

import java.time.LocalDateTime;

public record DetalleCocinaDTO(
        Integer idDetalle,
        Integer idPedido,
        Integer numeroMesa,
        String nombreMesa,
        String nombreProducto,
        Integer cantidad,
        String notasEspeciales,
        String estadoCocina,
        LocalDateTime fechaHoraPedido
) {}
