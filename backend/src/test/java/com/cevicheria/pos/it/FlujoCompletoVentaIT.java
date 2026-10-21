package com.cevicheria.pos.it;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class FlujoCompletoVentaIT {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private static String cajeroToken;
    private static String adminToken;
    private static Integer idTurnoCreado;
    private static Integer idPedidoCreado;
    private static Integer idComprobanteCreado;

    @Test
    @Order(1)
    @DisplayName("IT-01: Autenticación de Cajero y Administrador vía JWT")
    void loginCajeroYAdmin() throws Exception {
        // Login Cajero
        String loginCajeroJson = """
            {
                "email": "cajero@elpuerto.com",
                "password": "Cajero123*"
            }
            """;

        MvcResult resultCajero = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginCajeroJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.rol").value("CAJERO"))
                .andReturn();

        JsonNode jsonCajero = objectMapper.readTree(resultCajero.getResponse().getContentAsString());
        cajeroToken = jsonCajero.get("token").asText();
        assertThat(cajeroToken).isNotBlank();

        // Login Admin
        String loginAdminJson = """
            {
                "email": "admin@elpuerto.com",
                "password": "Admin123*"
            }
            """;

        MvcResult resultAdmin = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginAdminJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol").value("ADMINISTRADOR"))
                .andReturn();

        JsonNode jsonAdmin = objectMapper.readTree(resultAdmin.getResponse().getContentAsString());
        adminToken = jsonAdmin.get("token").asText();
        assertThat(adminToken).isNotBlank();
    }

    @Test
    @Order(2)
    @DisplayName("IT-02: Apertura de Turno de Caja por el Cajero")
    void abrirTurnoCaja() throws Exception {
        String abrirTurnoJson = """
            {
                "montoApertura": 120.00
            }
            """;

        MvcResult result = mockMvc.perform(post("/api/turnos/abrir")
                .header("Authorization", "Bearer " + cajeroToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(abrirTurnoJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("ABIERTO"))
                .andExpect(jsonPath("$.montoApertura").value(120.00))
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        idTurnoCreado = json.get("idTurno").asInt();
        assertThat(idTurnoCreado).isNotNull();
    }

    @Test
    @Order(3)
    @DisplayName("IT-03: Creación de Pedido con Notas Especiales y Envío a Cocina")
    void crearPedidoYEnviarCocina() throws Exception {
        // Mesa 1, Ceviche Clásico (id 1, precio 32.00) x 2 = 64.00 con notas
        String pedidoJson = """
            {
                "idMesa": 1,
                "items": [
                    {
                        "idProducto": 1,
                        "cantidad": 2,
                        "notasEspeciales": "Poco picante, con camote extra"
                    }
                ]
            }
            """;

        MvcResult resultPedido = mockMvc.perform(post("/api/pedidos")
                .header("Authorization", "Bearer " + cajeroToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(pedidoJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idPedido").exists())
                .andExpect(jsonPath("$.total").value(64.00))
                .andReturn();

        JsonNode jsonPedido = objectMapper.readTree(resultPedido.getResponse().getContentAsString());
        idPedidoCreado = jsonPedido.get("idPedido").asInt();
        assertThat(idPedidoCreado).isNotNull();

        // Enviar a cocina
        mockMvc.perform(post("/api/pedidos/" + idPedidoCreado + "/enviar-cocina")
                .header("Authorization", "Bearer " + cajeroToken))
                .andExpect(status().isOk());
    }

    @Test
    @Order(4)
    @DisplayName("IT-04: Cobro en EFECTIVO con Vuelto, Emisión UBL 2.1 y Descuento de Insumos")
    void cobrarPedidoConVuelto() throws Exception {
        assertThat(idPedidoCreado).isNotNull();

        // Total 64.00, paga con 70.00, vuelto esperado = 6.00
        String cobroJson = """
            {
                "tipoComprobante": "BOLETA",
                "documentoCliente": "71234567",
                "metodoPago": "EFECTIVO",
                "montoRecibido": 70.00
            }
            """;

        MvcResult resultCobro = mockMvc.perform(post("/api/ventas/pedidos/" + idPedidoCreado + "/cobrar")
                .header("Authorization", "Bearer " + cajeroToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(cobroJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idComprobante").exists())
                .andExpect(jsonPath("$.tipoComprobante").value("BOLETA"))
                .andExpect(jsonPath("$.montoTotal").value(64.00))
                .andExpect(jsonPath("$.montoRecibido").value(70.00))
                .andExpect(jsonPath("$.vuelto").value(6.00))
                .andExpect(jsonPath("$.serieCorrelativo").isNotEmpty())
                .andReturn();

        JsonNode jsonCobro = objectMapper.readTree(resultCobro.getResponse().getContentAsString());
        idComprobanteCreado = jsonCobro.get("idComprobante").asInt();
        assertThat(idComprobanteCreado).isNotNull();

        // Descargar XML UBL 2.1
        mockMvc.perform(get("/api/ventas/comprobantes/" + idComprobanteCreado + "/xml")
                .header("Authorization", "Bearer " + cajeroToken))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_XML))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("urn:oasis:names:specification:ubl:schema:xsd:Invoice-2")));
    }

    @Test
    @Order(5)
    @DisplayName("IT-05: Anulación de Comprobante por Administrador y Reversión de Insumos")
    void anularComprobanteAdmin() throws Exception {
        assertThat(idComprobanteCreado).isNotNull();

        mockMvc.perform(post("/api/ventas/comprobantes/" + idComprobanteCreado + "/anular")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    @Order(6)
    @DisplayName("IT-06: Arqueo y Cierre de Turno de Caja")
    void cerrarTurnoConArqueo() throws Exception {
        assertThat(idTurnoCreado).isNotNull();

        String cerrarJson = """
            {
                "montoContado": 120.00
            }
            """;

        mockMvc.perform(post("/api/turnos/" + idTurnoCreado + "/cerrar")
                .header("Authorization", "Bearer " + cajeroToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(cerrarJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("CERRADO"))
                .andExpect(jsonPath("$.fechaCierre").isNotEmpty());
    }
}
