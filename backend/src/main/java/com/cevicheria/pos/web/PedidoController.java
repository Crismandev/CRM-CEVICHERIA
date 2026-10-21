package com.cevicheria.pos.web;

import com.cevicheria.pos.dto.PedidoCrearRequest;
import com.cevicheria.pos.dto.PedidoResponse;
import com.cevicheria.pos.service.PedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pedidos")
@Tag(name = "Pedidos", description = "Toma de pedidos en salón y envío a cocina")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @GetMapping("/mesa/{idMesa}")
    @Operation(summary = "Obtener comanda o pedido activo de una mesa")
    public ResponseEntity<PedidoResponse> obtenerPedidoDeMesa(@PathVariable Integer idMesa) {
        PedidoResponse response = pedidoService.obtenerPedidoActivoDeMesa(idMesa);
        if (response == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @Operation(summary = "Crear o actualizar ítems del pedido de una mesa")
    public ResponseEntity<PedidoResponse> guardarPedido(
            @Valid @RequestBody PedidoCrearRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(pedidoService.guardarOCrearPedido(request, userDetails.getUsername()));
    }

    @PostMapping("/{idPedido}/enviar-cocina")
    @Operation(summary = "Enviar pedido a cocina (cambia estado a ENVIADO_COCINA)")
    public ResponseEntity<PedidoResponse> enviarACocina(@PathVariable Integer idPedido) {
        return ResponseEntity.ok(pedidoService.enviarACocina(idPedido));
    }

    @PostMapping("/mesa/{idMesa}/solicitar-cobranza")
    @Operation(summary = "Solicitar cuenta de mesa (cambia mesa a EN_COBRANZA)")
    public ResponseEntity<Void> solicitarCobranza(@PathVariable Integer idMesa) {
        pedidoService.solicitarCobranzaMesa(idMesa);
        return ResponseEntity.ok().build();
    }
}
