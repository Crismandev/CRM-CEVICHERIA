package com.cevicheria.pos.web;

import com.cevicheria.pos.dto.ComprobanteDTO;
import com.cevicheria.pos.dto.PagoRequest;
import com.cevicheria.pos.service.ReporteService;
import com.cevicheria.pos.service.VentaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@Tag(name = "Ventas y Facturación", description = "Liquidación de pedidos, emisión de comprobantes y gestión de XML UBL 2.1")
public class VentaController {

    private final VentaService ventaService;
    private final ReporteService reporteService;

    public VentaController(VentaService ventaService, ReporteService reporteService) {
        this.ventaService = ventaService;
        this.reporteService = reporteService;
    }

    @PostMapping({"/pedidos/{idPedido}/pagar", "/pedidos/{idPedido}/cobrar", "/ventas/pedidos/{idPedido}/cobrar"})
    @PreAuthorize("hasAnyAuthority('ADMINISTRADOR', 'CAJERO')")
    @Operation(summary = "Procesar cobro de mesa, descuento de insumos por receta y emisión de comprobante")
    public ResponseEntity<ComprobanteDTO> pagarPedido(
            @PathVariable Integer idPedido,
            @Valid @RequestBody PagoRequest request) {
        return ResponseEntity.ok(ventaService.procesarPago(idPedido, request));
    }

    @PostMapping({"/comprobantes/{idComprobante}/anular", "/ventas/comprobantes/{idComprobante}/anular"})
    @PreAuthorize("hasAuthority('ADMINISTRADOR')")
    @Operation(summary = "Anular comprobante y revertir insumos a almacén (Solo Administrador)")
    public ResponseEntity<Void> anularComprobante(
            @PathVariable Integer idComprobante,
            @RequestBody(required = false) Map<String, String> body) {
        String motivo = body != null && body.containsKey("motivo") ? body.get("motivo") : "Anulación administrativa";
        ventaService.anularComprobante(idComprobante, motivo);
        return ResponseEntity.ok().build();
    }

    @GetMapping({"/comprobantes", "/ventas/comprobantes"})
    @PreAuthorize("hasAnyAuthority('ADMINISTRADOR', 'CAJERO', 'MOZO')")
    @Operation(summary = "Listar histórico de comprobantes emitidos con filtros avanzados")
    public ResponseEntity<List<ComprobanteDTO>> listarComprobantes(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) String metodo,
            @RequestParam(required = false) String estado) {
        return ResponseEntity.ok(reporteService.listarHistorial(desde, hasta, tipo, metodo, estado));
    }

    @GetMapping(value = {"/comprobantes/{idComprobante}/xml", "/ventas/comprobantes/{idComprobante}/xml"}, produces = MediaType.APPLICATION_XML_VALUE)
    @PreAuthorize("hasAnyAuthority('ADMINISTRADOR', 'CAJERO', 'MOZO')")
    @Operation(summary = "Descargar estructura XML del comprobante bajo estándar UBL 2.1 SUNAT")
    public ResponseEntity<String> descargarXmlUbl(@PathVariable Integer idComprobante) {
        String xml = reporteService.obtenerXmlComprobante(idComprobante);
        if (xml == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"comprobante-" + idComprobante + ".xml\"")
                .body(xml);
    }
}
