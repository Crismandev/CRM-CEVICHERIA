package com.cevicheria.pos.web;

import com.cevicheria.pos.dto.InsumoDTO;
import com.cevicheria.pos.service.InsumoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/insumos")
@Tag(name = "Insumos", description = "Control de materia prima y stock crítico de almacén")
public class InsumoController {

    private final InsumoService insumoService;

    public InsumoController(InsumoService insumoService) {
        this.insumoService = insumoService;
    }

    @GetMapping
    @Operation(summary = "Listar todos los insumos de almacén")
    public ResponseEntity<List<InsumoDTO>> listar() {
        return ResponseEntity.ok(insumoService.listarTodos());
    }

    @GetMapping({"/alertas", "/criticos"})
    @Operation(summary = "Listar insumos en alerta de stock crítico (stockActual <= stockMinimo)")
    public ResponseEntity<List<InsumoDTO>> listarCriticos() {
        return ResponseEntity.ok(insumoService.listarCriticos());
    }

    @GetMapping("/{id:[0-9]+}")
    @Operation(summary = "Obtener insumo por ID")
    public ResponseEntity<InsumoDTO> obtenerPorId(@PathVariable Integer id) {
        return ResponseEntity.ok(insumoService.obtenerPorId(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMINISTRADOR')")
    @Operation(summary = "Crear nuevo insumo (Solo Administrador)")
    public ResponseEntity<InsumoDTO> crear(@Valid @RequestBody InsumoDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(insumoService.crearInsumo(dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMINISTRADOR')")
    @Operation(summary = "Actualizar insumo (Solo Administrador)")
    public ResponseEntity<InsumoDTO> actualizar(@PathVariable Integer id, @Valid @RequestBody InsumoDTO dto) {
        return ResponseEntity.ok(insumoService.actualizarInsumo(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMINISTRADOR')")
    @Operation(summary = "Eliminar insumo (Solo Administrador)")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        insumoService.eliminarInsumo(id);
        return ResponseEntity.noContent().build();
    }
}
