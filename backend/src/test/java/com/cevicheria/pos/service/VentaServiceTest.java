package com.cevicheria.pos.service;

import com.cevicheria.pos.domain.*;
import com.cevicheria.pos.dto.ComprobanteDTO;
import com.cevicheria.pos.dto.PagoRequest;
import com.cevicheria.pos.exception.BusinessRuleException;
import com.cevicheria.pos.exception.StockInsuficienteException;
import com.cevicheria.pos.repository.*;
import com.cevicheria.pos.ubl.UblInvoiceBuilder;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VentaServiceTest {

    @Mock private PedidoRepository pedidoRepository;
    @Mock private DetallePedidoRepository detallePedidoRepository;
    @Mock private MesaRepository mesaRepository;
    @Mock private RecetaRepository recetaRepository;
    @Mock private InsumoRepository insumoRepository;
    @Mock private MovimientoInventarioRepository movimientoRepository;
    @Mock private SerieComprobanteRepository serieRepository;
    @Mock private ComprobantePagoRepository comprobanteRepository;
    @Mock private TurnoCajaRepository turnoCajaRepository;
    @Mock private UblInvoiceBuilder ublInvoiceBuilder;
    @Mock private MesaService mesaService;

    @InjectMocks
    private VentaService ventaService;

    private Pedido pedido;
    private Mesa mesa;
    private TurnoCaja turno;
    private Producto producto;
    private DetallePedido detalle;

    @BeforeEach
    void setUp() {
        mesa = new Mesa(1, 1, "Mesa 1", 4, "EN_COBRANZA", null);
        pedido = new Pedido(10, mesa, new Usuario(), null, "EN_COBRANZA", new BigDecimal("50.00"));
        turno = new TurnoCaja(1, new Usuario(), null, new BigDecimal("100.00"), "ABIERTO");
        producto = new Producto(1, "Ceviche Clásico", new BigDecimal("50.00"), true, "Ceviches");
        detalle = new DetallePedido(1, pedido, producto, 1, new BigDecimal("50.00"), null, "ENTREGADO");
    }

    @Test
    @DisplayName("Debe procesar el pago en efectivo y calcular el vuelto correctamente")
    void testPagoEfectivoConVueltoExitoso() {
        when(pedidoRepository.findById(10)).thenReturn(Optional.of(pedido));
        when(turnoCajaRepository.findFirstByEstadoOrderByFechaAperturaDesc("ABIERTO")).thenReturn(Optional.of(turno));
        when(detallePedidoRepository.findByPedido_IdPedido(10)).thenReturn(List.of(detalle));
        when(recetaRepository.findByProducto_IdProducto(1)).thenReturn(List.of());

        SerieComprobante serie = new SerieComprobante("BOLETA", "B001", 5);
        when(serieRepository.findByTipoConBloqueo("BOLETA")).thenReturn(Optional.of(serie));
        when(ublInvoiceBuilder.generarXmlUbl(any(), any())).thenReturn("<Invoice>test</Invoice>");

        when(comprobanteRepository.save(any(ComprobantePago.class))).thenAnswer(invocation -> {
            ComprobantePago c = invocation.getArgument(0);
            c.setIdComprobante(100);
            return c;
        });

        PagoRequest req = new PagoRequest("BOLETA", "76543210", "EFECTIVO", new BigDecimal("70.00"));

        ComprobanteDTO resultado = ventaService.procesarPago(10, req);

        assertNotNull(resultado);
        assertEquals(new BigDecimal("50.00"), resultado.montoTotal());
        assertEquals(new BigDecimal("20.00"), resultado.vuelto()); // 70 - 50 = 20
        assertEquals("B001-00000006", resultado.serieCorrelativo());
        assertEquals("PAGADO", pedido.getEstado());
        assertEquals("LIBRE", mesa.getEstado());
        verify(mesaService).notificarCambioMesas();
    }

    @Test
    @DisplayName("Debe lanzar excepción si el monto recibido en efectivo es menor al total")
    void testPagoEfectivoMontoInsuficiente() {
        when(pedidoRepository.findById(10)).thenReturn(Optional.of(pedido));
        when(turnoCajaRepository.findFirstByEstadoOrderByFechaAperturaDesc("ABIERTO")).thenReturn(Optional.of(turno));

        PagoRequest req = new PagoRequest("BOLETA", "76543210", "EFECTIVO", new BigDecimal("40.00"));

        assertThrows(BusinessRuleException.class, () -> ventaService.procesarPago(10, req));
    }

    @Test
    @DisplayName("Debe lanzar excepción de stock insuficiente si la receta supera las existencias")
    void testStockInsuficienteRollback() {
        when(pedidoRepository.findById(10)).thenReturn(Optional.of(pedido));
        when(turnoCajaRepository.findFirstByEstadoOrderByFechaAperturaDesc("ABIERTO")).thenReturn(Optional.of(turno));
        when(detallePedidoRepository.findByPedido_IdPedido(10)).thenReturn(List.of(detalle));

        Insumo insumo = new Insumo(1, "Pescado", new BigDecimal("100.00"), new BigDecimal("50.00"), "g", BigDecimal.ZERO);
        Receta receta = new Receta(1, producto, insumo, new BigDecimal("200.00")); // requiere 200g pero solo hay 100g

        when(recetaRepository.findByProducto_IdProducto(1)).thenReturn(List.of(receta));
        when(insumoRepository.findById(1)).thenReturn(Optional.of(insumo));

        PagoRequest req = new PagoRequest("BOLETA", "76543210", "EFECTIVO", new BigDecimal("50.00"));

        assertThrows(StockInsuficienteException.class, () -> ventaService.procesarPago(10, req));
    }
}
