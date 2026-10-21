package com.cevicheria.pos.ubl;

import com.cevicheria.pos.domain.ComprobantePago;
import com.cevicheria.pos.domain.DetallePedido;
import com.cevicheria.pos.domain.Producto;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class UblInvoiceBuilderTest {

    private final UblInvoiceBuilder builder = new UblInvoiceBuilder();

    @Test
    @DisplayName("Debe generar estructura XML válida bajo estándar UBL 2.1 con namespaces SUNAT")
    void testGeneracionXmlUbl() {
        ComprobantePago c = new ComprobantePago();
        c.setSerieCorrelativo("B001-00000001");
        c.setTipoComprobante("BOLETA");
        c.setDocumentoCliente("76543210");
        c.setMontoTotal(new BigDecimal("35.40"));
        c.setSubtotal(new BigDecimal("30.00"));
        c.setIgv(new BigDecimal("5.40"));
        c.setFechaEmision(LocalDateTime.of(2026, 10, 11, 14, 30));

        Producto p = new Producto(1, "Ceviche Clásico", new BigDecimal("35.40"), true, "Ceviches");
        DetallePedido d = new DetallePedido(1, null, p, 1, new BigDecimal("35.40"), null, "ENTREGADO");

        String xml = builder.generarXmlUbl(c, List.of(d));

        assertNotNull(xml);
        assertTrue(xml.contains("urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"));
        assertTrue(xml.contains("<cbc:UBLVersionID>2.1</cbc:UBLVersionID>"));
        assertTrue(xml.contains("<cbc:ID>B001-00000001</cbc:ID>"));
        assertTrue(xml.contains("<cbc:TaxAmount currencyID=\"PEN\">5.40</cbc:TaxAmount>"));
        assertTrue(xml.contains("Ceviche Clásico"));
    }
}
