package com.cevicheria.pos.web;

import com.cevicheria.pos.dto.DetalleCocinaDTO;
import com.cevicheria.pos.service.PedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cocina")
@Tag(name = "Cocina (KDS)", description = "Monitor de comandas en tiempo real para el equipo de cocina")
public class CocinaController {

    private final PedidoService pedidoService;

    public CocinaController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @GetMapping({"/comandas", "/pendientes"})
    @Operation(summary = "Listar platos y pedidos activos en cocina (PENDIENTE, EN_PREPARACION)")
    public ResponseEntity<List<DetalleCocinaDTO>> listarComandas() {
        return ResponseEntity.ok(pedidoService.listarComandasCocina());
    }

    @PatchMapping("/detalles/{idDetalle}/estado")
    @Operation(summary = "Actualizar estado de preparación del plato (PENDIENTE, EN_PREPARACION, LISTO, ENTREGADO)")
    public ResponseEntity<Void> cambiarEstadoCocina(
            @PathVariable Integer idDetalle,
            @RequestBody Map<String, String> body) {
        String estado = body.get("estado");
        pedidoService.cambiarEstadoCocina(idDetalle, estado);
        return ResponseEntity.ok().build();
    }
}
