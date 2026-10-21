package com.cevicheria.pos.dto;

public record AuthResponse(
        String token,
        Integer idUsuario,
        String nombre,
        String email,
        String rol
) {}
