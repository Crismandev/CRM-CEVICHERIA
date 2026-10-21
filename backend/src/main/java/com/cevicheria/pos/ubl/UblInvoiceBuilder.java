package com.cevicheria.pos.ubl;

import com.cevicheria.pos.domain.ComprobantePago;
import com.cevicheria.pos.domain.DetallePedido;
import org.springframework.stereotype.Component;

import java.time.format.DateTimeFormatter;
import java.util.List;

@Component
public class UblInvoiceBuilder {

    private static final String RUC_EMISOR = "20608976541";
    private static final String RAZON_SOCIAL_EMISOR = "CEVICHERIA EL PUERTO CEVICHERO S.A.C.";
    private static final String DIRECCION_EMISOR = "Av. La Marina 2450, San Miguel, Lima";

    public String generarXmlUbl(ComprobantePago comprobante, List<DetallePedido> detalles) {
        StringBuilder xml = new StringBuilder();
        String fecha = comprobante.getFechaEmision().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        String hora = comprobante.getFechaEmision().format(DateTimeFormatter.ofPattern("HH:mm:ss"));

        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        xml.append("<Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\"\n");
        xml.append("         xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\"\n");
        xml.append("         xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\">\n");

        xml.append("    <cbc:UBLVersionID>2.1</cbc:UBLVersionID>\n");
        xml.append("    <cbc:CustomizationID>2.0</cbc:CustomizationID>\n");
        xml.append("    <cbc:ID>").append(comprobante.getSerieCorrelativo()).append("</cbc:ID>\n");
        xml.append("    <cbc:IssueDate>").append(fecha).append("</cbc:IssueDate>\n");
        xml.append("    <cbc:IssueTime>").append(hora).append("</cbc:IssueTime>\n");
        xml.append("    <cbc:InvoiceTypeCode listID=\"0101\">")
                .append("FACTURA".equalsIgnoreCase(comprobante.getTipoComprobante()) ? "01" : "03")
                .append("</cbc:InvoiceTypeCode>\n");
        xml.append("    <cbc:DocumentCurrencyCode>PEN</cbc:DocumentCurrencyCode>\n");

        // Datos del Emisor
        xml.append("    <cac:AccountingSupplierParty>\n");
        xml.append("        <cac:Party>\n");
        xml.append("            <cac:PartyIdentification>\n");
        xml.append("                <cbc:ID schemeID=\"6\">").append(RUC_EMISOR).append("</cbc:ID>\n");
        xml.append("            </cac:PartyIdentification>\n");
        xml.append("            <cac:PartyName>\n");
        xml.append("                <cbc:Name><![CDATA[").append(RAZON_SOCIAL_EMISOR).append("]]></cbc:Name>\n");
        xml.append("            </cac:PartyName>\n");
        xml.append("            <cac:PostalAddress>\n");
        xml.append("                <cbc:StreetName><![CDATA[").append(DIRECCION_EMISOR).append("]]></cbc:StreetName>\n");
        xml.append("            </cac:PostalAddress>\n");
        xml.append("        </cac:Party>\n");
        xml.append("    </cac:AccountingSupplierParty>\n");

        // Datos del Cliente
        String docCliente = comprobante.getDocumentoCliente() != null ? comprobante.getDocumentoCliente() : "00000000";
        String tipoDoc = docCliente.length() == 11 ? "6" : "1";
        xml.append("    <cac:AccountingCustomerParty>\n");
        xml.append("        <cac:Party>\n");
        xml.append("            <cac:PartyIdentification>\n");
        xml.append("                <cbc:ID schemeID=\"").append(tipoDoc).append("\">").append(docCliente).append("</cbc:ID>\n");
        xml.append("            </cac:PartyIdentification>\n");
        xml.append("            <cac:PartyName>\n");
        xml.append("                <cbc:Name><![CDATA[CLIENTE GENERAL]]></cbc:Name>\n");
        xml.append("            </cac:PartyName>\n");
        xml.append("        </cac:Party>\n");
        xml.append("    </cac:AccountingCustomerParty>\n");

        // Totales e Impuestos (IGV 18%)
        xml.append("    <cac:TaxTotal>\n");
        xml.append("        <cbc:TaxAmount currencyID=\"PEN\">").append(comprobante.getIgv().setScale(2)).append("</cbc:TaxAmount>\n");
        xml.append("        <cac:TaxSubtotal>\n");
        xml.append("            <cbc:TaxableAmount currencyID=\"PEN\">").append(comprobante.getSubtotal().setScale(2)).append("</cbc:TaxableAmount>\n");
        xml.append("            <cbc:TaxAmount currencyID=\"PEN\">").append(comprobante.getIgv().setScale(2)).append("</cbc:TaxAmount>\n");
        xml.append("            <cac:TaxCategory>\n");
        xml.append("                <cac:TaxScheme>\n");
        xml.append("                    <cbc:ID>1000</cbc:ID>\n");
        xml.append("                    <cbc:Name>IGV</cbc:Name>\n");
        xml.append("                    <cbc:TaxTypeCode>VAT</cbc:TaxTypeCode>\n");
        xml.append("                </cac:TaxScheme>\n");
        xml.append("            </cac:TaxCategory>\n");
        xml.append("        </cac:TaxSubtotal>\n");
        xml.append("    </cac:TaxTotal>\n");

        xml.append("    <cac:LegalMonetaryTotal>\n");
        xml.append("        <cbc:LineExtensionAmount currencyID=\"PEN\">").append(comprobante.getSubtotal().setScale(2)).append("</cbc:LineExtensionAmount>\n");
        xml.append("        <cbc:TaxInclusiveAmount currencyID=\"PEN\">").append(comprobante.getMontoTotal().setScale(2)).append("</cbc:TaxInclusiveAmount>\n");
        xml.append("        <cbc:PayableAmount currencyID=\"PEN\">").append(comprobante.getMontoTotal().setScale(2)).append("</cbc:PayableAmount>\n");
        xml.append("    </cac:LegalMonetaryTotal>\n");

        // Líneas de Items
        int itemIndex = 1;
        if (detalles != null) {
            for (DetallePedido item : detalles) {
                xml.append("    <cac:InvoiceLine>\n");
                xml.append("        <cbc:ID>").append(itemIndex++).append("</cbc:ID>\n");
                xml.append("        <cbc:InvoicedQuantity unitCode=\"NIU\">").append(item.getCantidad()).append("</cbc:InvoicedQuantity>\n");
                xml.append("        <cbc:LineExtensionAmount currencyID=\"PEN\">").append(item.getSubtotal().setScale(2)).append("</cbc:LineExtensionAmount>\n");
                xml.append("        <cac:PricingReference>\n");
                xml.append("            <cac:AlternativeConditionPrice>\n");
                xml.append("                <cbc:PriceAmount currencyID=\"PEN\">").append(item.getPrecioUnitario().setScale(2)).append("</cbc:PriceAmount>\n");
                xml.append("                <cbc:PriceTypeCode>01</cbc:PriceTypeCode>\n");
                xml.append("            </cac:AlternativeConditionPrice>\n");
                xml.append("        </cac:PricingReference>\n");
                xml.append("        <cac:Item>\n");
                xml.append("            <cbc:Description><![CDATA[").append(item.getProducto().getNombre()).append("]]></cbc:Description>\n");
                xml.append("        </cac:Item>\n");
                xml.append("        <cac:Price>\n");
                xml.append("            <cbc:PriceAmount currencyID=\"PEN\">").append(item.getPrecioUnitario().setScale(2)).append("</cbc:PriceAmount>\n");
                xml.append("        </cac:Price>\n");
                xml.append("    </cac:InvoiceLine>\n");
            }
        }

        xml.append("</Invoice>");
        return xml.toString();
    }
}
