package com.cevicheria.pos.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record UsuarioDTO(
        Integer idUsuario,

        @NotBlank(message = "El nombre es requerido")
        String nombre,

        @NotBlank(message = "El email es requerido")
        @Email(message = "Email inválido")
        String email,

        String password,

        @NotBlank(message = "El rol es requerido")
        String rol,

        Boolean activo
) {}
