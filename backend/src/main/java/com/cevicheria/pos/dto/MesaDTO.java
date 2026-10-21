package com.cevicheria.pos.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record MesaDTO(
        Integer idMesa,

        @NotNull(message = "El número de mesa es requerido")
        Integer numero,

        @NotBlank(message = "El nombre de la mesa es requerido")
        String nombre,

        @NotNull(message = "La capacidad es requerida")
        @Min(value = 1, message = "La capacidad mínima es 1")
        Integer capacidad,

        String estado,
        Integer atendidoPorId,
        String atendidoPorNombre
) {}
