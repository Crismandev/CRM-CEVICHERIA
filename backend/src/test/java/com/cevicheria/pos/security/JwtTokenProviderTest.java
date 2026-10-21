package com.cevicheria.pos.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private JwtTokenProvider tokenProvider;
    private final String secret = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";

    @BeforeEach
    void setUp() {
        tokenProvider = new JwtTokenProvider(secret, 60);
    }

    @Test
    @DisplayName("Debe generar un token JWT válido y extraer claims correctamente")
    void testGenerarYValidarToken() {
        String email = "admin@elpuerto.com";
        String rol = "ADMINISTRADOR";
        String nombre = "Admin Test";
        Integer idUsuario = 1;

        String token = tokenProvider.generarToken(email, rol, nombre, idUsuario);

        assertNotNull(token);
        assertTrue(tokenProvider.validarToken(token));
        assertEquals(email, tokenProvider.obtenerEmail(token));
        assertEquals(rol, tokenProvider.obtenerRol(token));
    }

    @Test
    @DisplayName("Debe rechazar un token inválido o corrupto")
    void testTokenInvalido() {
        assertFalse(tokenProvider.validarToken("token-falso-invalido"));
    }
}
