package com.cevicheria.pos.web;

import com.cevicheria.pos.dto.ComprobanteDTO;
import com.cevicheria.pos.dto.ReportesDTO;
import com.cevicheria.pos.service.ReporteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reportes")
@Tag(name = "Reportes", description = "Métricas comerciales, dashboard gerencial y exportación")
public class ReporteController {

    private final ReporteService reporteService;

    public ReporteController(ReporteService reporteService) {
        this.reporteService = reporteService;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Obtener métricas consolidadas del día en tiempo real")
    public ResponseEntity<ReportesDTO> obtenerDashboard() {
        return ResponseEntity.ok(reporteService.obtenerMetricasDelDia());
    }

    @GetMapping("/ventas")
    @PreAuthorize("hasAnyAuthority('ADMINISTRADOR', 'CAJERO')")
    @Operation(summary = "Exportación de datos de ventas (consumible por utilidad .NET y administración)")
    public ResponseEntity<List<ComprobanteDTO>> exportarVentas(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        return ResponseEntity.ok(reporteService.listarHistorial(desde, hasta, null, null, "EMITIDO"));
    }
}
