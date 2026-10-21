package com.cevicheria.pos.web;

import com.cevicheria.pos.dto.UsuarioDTO;
import com.cevicheria.pos.service.UsuarioService;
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
@RequestMapping("/api/usuarios")
@PreAuthorize("hasAuthority('ADMINISTRADOR')")
@Tag(name = "Usuarios", description = "Gestión de personal y roles RBAC (Solo Administrador)")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    @Operation(summary = "Listar todos los colaboradores")
    public ResponseEntity<List<UsuarioDTO>> listar() {
        return ResponseEntity.ok(usuarioService.listarUsuarios());
    }

    @PostMapping
    @Operation(summary = "Registrar nuevo colaborador")
    public ResponseEntity<UsuarioDTO> crear(@Valid @RequestBody UsuarioDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.crearUsuario(dto));
    }

    @PatchMapping("/{id}/rol")
    @Operation(summary = "Actualizar rol de colaborador")
    public ResponseEntity<UsuarioDTO> actualizarRol(
            @PathVariable Integer id,
            @RequestBody Map<String, String> body) {
        String nuevoRol = body.get("rol");
        return ResponseEntity.ok(usuarioService.actualizarRol(id, nuevoRol));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar colaborador")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        usuarioService.eliminarUsuario(id);
        return ResponseEntity.noContent().build();
    }
}
