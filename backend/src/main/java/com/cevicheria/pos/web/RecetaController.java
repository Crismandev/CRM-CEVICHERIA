package com.cevicheria.pos.web;

import com.cevicheria.pos.dto.RecetaDTO;
import com.cevicheria.pos.service.RecetaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recetas")
@Tag(name = "Recetas", description = "Asociación de recetas e insumos por producto gastronómico")
public class RecetaController {

    private final RecetaService recetaService;

    public RecetaController(RecetaService recetaService) {
        this.recetaService = recetaService;
    }

    @GetMapping
    @Operation(summary = "Listar todas las recetas registradas")
    public ResponseEntity<List<RecetaDTO>> listar() {
        return ResponseEntity.ok(recetaService.listarTodas());
    }

    @GetMapping("/producto/{idProducto}")
    @Operation(summary = "Listar insumos y porciones de la receta de un producto")
    public ResponseEntity<List<RecetaDTO>> listarPorProducto(@PathVariable Integer idProducto) {
        return ResponseEntity.ok(recetaService.listarPorProducto(idProducto));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMINISTRADOR')")
    @Operation(summary = "Registrar insumo en receta (Solo Administrador)")
    public ResponseEntity<RecetaDTO> crear(@Valid @RequestBody RecetaDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(recetaService.crearReceta(dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMINISTRADOR')")
    @Operation(summary = "Eliminar insumo de receta (Solo Administrador)")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        recetaService.eliminarReceta(id);
        return ResponseEntity.noContent().build();
    }
}
