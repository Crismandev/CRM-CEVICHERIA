package com.cevicheria.pos.web;

import com.cevicheria.pos.dto.MesaDTO;
import com.cevicheria.pos.service.MesaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mesas")
@Tag(name = "Mesas", description = "Gestión del plano y estado del salón")
public class MesaController {

    private final MesaService mesaService;

    public MesaController(MesaService mesaService) {
        this.mesaService = mesaService;
    }

    @GetMapping
    @Operation(summary = "Listar todas las mesas con estado y mozo asignado")
    public ResponseEntity<List<MesaDTO>> listar() {
        return ResponseEntity.ok(mesaService.listarMesas());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener mesa por ID")
    public ResponseEntity<MesaDTO> obtenerPorId(@PathVariable Integer id) {
        return ResponseEntity.ok(mesaService.obtenerPorId(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMINISTRADOR')")
    @Operation(summary = "Crear nueva mesa (Solo Administrador)")
    public ResponseEntity<MesaDTO> crear(@Valid @RequestBody MesaDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(mesaService.crearMesa(dto));
    }

    @PatchMapping("/{id}/estado")
    @Operation(summary = "Actualizar estado de mesa (LIBRE, OCUPADA, EN_COBRANZA)")
    public ResponseEntity<MesaDTO> actualizarEstado(
            @PathVariable Integer id,
            @RequestBody Map<String, Object> body) {
        String estado = (String) body.get("estado");
        Integer idMozo = null;
        if (body.get("idMozo") != null) {
            idMozo = ((Number) body.get("idMozo")).intValue();
        } else if (body.get("idUsuarioAtiende") != null) {
            idMozo = ((Number) body.get("idUsuarioAtiende")).intValue();
        }
        return ResponseEntity.ok(mesaService.actualizarEstado(id, estado, idMozo));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMINISTRADOR')")
    @Operation(summary = "Eliminar mesa (Solo Administrador)")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        mesaService.eliminarMesa(id);
        return ResponseEntity.noContent().build();
    }
}
