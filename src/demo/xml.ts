import { readBusinessConfig } from '../config/business';
import type { DemoComprobante, DemoLinea } from './types';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function invoiceTypeCode(tipo: string): string {
  if (tipo === 'FACTURA') return '01';
  if (tipo === 'BOLETA') return '03';
  return '00';
}

/** XML UBL de muestra. Se arma en el navegador y no se transmite. */
export function buildDemoXml(comprobante: DemoComprobante): string {
  const lines = comprobante.lineas.map((linea, index) => `
  <cac:InvoiceLine>
    <cbc:ID>${index + 1}</cbc:ID>
    <cbc:InvoicedQuantity unitCode="NIU">${linea.cantidad}</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="PEN">${linea.subtotal.toFixed(2)}</cbc:LineExtensionAmount>
    <cac:Item><cbc:Description>${escapeXml(linea.productos.nombre)}</cbc:Description></cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="PEN">${linea.precio_unitario.toFixed(2)}</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>`).join('');

  const business = readBusinessConfig();
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- SIMULACION LOCAL DE DEMO. Este XML NO fue enviado a SUNAT ni a un Operador de Servicios Electronicos. No tiene validez tributaria. -->
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>2.0</cbc:CustomizationID>
  <cbc:ID>${escapeXml(comprobante.serieCorrelativo)}</cbc:ID>
  <cbc:IssueDate>${comprobante.fechaEmision.slice(0, 10)}</cbc:IssueDate>
  <cbc:InvoiceTypeCode listID="0101">${invoiceTypeCode(comprobante.tipoComprobante)}</cbc:InvoiceTypeCode>
  <cbc:Note>DEMO Pixelia. Comprobante simulado, sin transmision a SUNAT.</cbc:Note>
  <cbc:DocumentCurrencyCode>PEN</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyIdentification><cbc:ID schemeID="6">${escapeXml(business.ruc)}</cbc:ID></cac:PartyIdentification>
      <cac:PartyLegalEntity><cbc:RegistrationName>${escapeXml(business.razonSocial)} (DEMO)</cbc:RegistrationName></cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyIdentification><cbc:ID>${escapeXml(comprobante.documentoCliente || '00000000')}</cbc:ID></cac:PartyIdentification>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="PEN">${comprobante.igv.toFixed(2)}</cbc:TaxAmount>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="PEN">${comprobante.subtotal.toFixed(2)}</cbc:LineExtensionAmount>
    <cbc:TaxInclusiveAmount currencyID="PEN">${comprobante.montoTotal.toFixed(2)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="PEN">${comprobante.montoTotal.toFixed(2)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>${lines}
</Invoice>
`;
}

export type { DemoLinea };
