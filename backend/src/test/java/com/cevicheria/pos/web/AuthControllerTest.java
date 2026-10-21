package com.cevicheria.pos.web;

import com.cevicheria.pos.dto.AuthRequest;
import com.cevicheria.pos.dto.AuthResponse;
import com.cevicheria.pos.service.UsuarioService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private UsuarioService usuarioService;

    @Test
    @DisplayName("POST /api/auth/login debe responder 200 OK con AuthResponse y token JWT")
    void testLoginExitoso() throws Exception {
        AuthResponse mockResponse = new AuthResponse(
                "mocked.jwt.token",
                1,
                "Cristhian Mantilla",
                "admin@elpuerto.com",
                "ADMINISTRADOR"
        );

        when(usuarioService.autenticar(any(AuthRequest.class))).thenReturn(mockResponse);

        AuthRequest request = new AuthRequest("admin@elpuerto.com", "Admin123*");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("mocked.jwt.token"))
                .andExpect(jsonPath("$.rol").value("ADMINISTRADOR"))
                .andExpect(jsonPath("$.email").value("admin@elpuerto.com"));
    }
}
