package com.cevicheria.pos.web;

import com.cevicheria.pos.domain.TurnoCaja;
import com.cevicheria.pos.dto.TurnoAperturaRequest;
import com.cevicheria.pos.dto.TurnoCierreRequest;
import com.cevicheria.pos.service.TurnoCajaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/turnos")
@PreAuthorize("hasAnyAuthority('ADMINISTRADOR', 'CAJERO')")
@Tag(name = "Turnos y Arqueo de Caja", description = "Ciclo operativo de caja física y cuadre monetario")
public class TurnoCajaController {

    private final TurnoCajaService turnoCajaService;

    public TurnoCajaController(TurnoCajaService turnoCajaService) {
        this.turnoCajaService = turnoCajaService;
    }

    @GetMapping("/activo")
    @PreAuthorize("hasAnyAuthority('ADMINISTRADOR', 'CAJERO', 'MOZO')")
    @Operation(summary = "Obtener el turno de caja abierto actual")
    public ResponseEntity<TurnoCaja> obtenerTurnoActivo() {
        TurnoCaja turno = turnoCajaService.obtenerTurnoActivo();
        if (turno == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(turno);
    }

    @PostMapping("/abrir")
    @Operation(summary = "Aperturar turno con fondo base de caja inicial")
    public ResponseEntity<TurnoCaja> abrirTurno(
            @Valid @RequestBody TurnoAperturaRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(turnoCajaService.abrirTurno(request, userDetails.getUsername()));
    }

    @PostMapping("/{idTurno}/cerrar")
    @Operation(summary = "Cerrar turno y procesar arqueo con cálculo de diferencia")
    public ResponseEntity<TurnoCaja> cerrarTurno(
            @PathVariable Integer idTurno,
            @Valid @RequestBody TurnoCierreRequest request) {
        return ResponseEntity.ok(turnoCajaService.cerrarTurno(idTurno, request));
    }
}
