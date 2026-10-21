# Matriz de Trazabilidad de Requisitos (RTM)
## Sistema POS Web - Cevichería "El Puerto Cevichero" (EFSRT III)

Esta matriz vincula los objetivos SMART del informe oficial y las 14 brechas funcionales detectadas con los requisitos del sistema, los artefactos de implementación y los casos de prueba de validación.

---

| Brecha / Objetivo | Requisito del Sistema | Componente / Artefacto de Implementación | Caso de Prueba Asociado | Estado Verificado |
|---|---|---|---|---|
| **B1: Stock por insumos y recetas** | Descuento automático de materia prima por receta al vender un plato; control de `stockMinimo` y `unidadMedida` | `Insumo.java`, `Receta.java`, `VentaService.java`, `V1__schema.sql`, `InventoryPage.tsx` | CP-34, CP-36, CP-37, IT-04 | **CUMPLIDO** |
| **B2: Métodos de pago múltiples** | Soporte para Efectivo (con vuelto automático), Yape, Plin y Tarjeta; registro en `metodoPago` | `ComprobantePago.java`, `PagoRequest.java`, `TicketSidebar.tsx`, `OrdersPage.tsx` | CP-24, CP-26, CP-27, CP-28, IT-04 | **CUMPLIDO** |
| **B3: Arqueo y turnos de caja** | Apertura obligatoria de turno, cálculo de monto esperado en sistema vs. contado físico y diferencia de arqueo | `TurnoCaja.java`, `TurnoCajaService.java`, `TurnoCajaController.java`, `POSPage.tsx` | CP-19, CP-20, CP-21, CP-22, CP-23, IT-02, IT-06 | **CUMPLIDO** |
| **B4: Facturación UBL 2.1 SUNAT** | Series correlativas atómicas (`B001-...`, `F001-...`, `T001-...`) y generación sintáctica de XML UBL 2.1 | `SerieComprobante.java`, `UblInvoiceBuilder.java`, `SerieRepository.java`, `OrdersPage.tsx` | CP-29, CP-30, CP-31, CP-32, CP-33, CP-42, IT-04 | **CUMPLIDO** |
| **B5: Control de acceso RBAC** | Roles diferenciados `ADMINISTRADOR`, `CAJERO` y `MOZO` con permisos y seguridad JWT | `SecurityConfig.java`, `JwtAuthenticationFilter.java`, `UsuarioController.java`, `UsersPage.tsx` | CP-01, CP-02, CP-03, CP-05, CP-06, IT-01 | **CUMPLIDO** |
| **B6: 22 Mesas / 88 Comensales** | Estados de mesa `LIBRE`, `OCUPADA`, `EN_COBRANZA`, capacidad de 4 personas por mesa, 22 mesas sembradas | `Mesa.java`, `V2__initial_data.sql`, `MesaService.java`, `POSPage.tsx` | CP-07, CP-08, CP-09, CP-10, CP-11 | **CUMPLIDO** |
| **B7: Monitor de Cocina (KDS)** | Pantalla de cocina con flujo de preparación en tiempo real: PENDIENTE → EN_PREPARACION → LISTO → ENTREGADO | `CocinaController.java`, `KitchenPage.tsx`, `DetallePedido.java`, WebSocket STOMP | CP-14, CP-15, CP-16, CP-17, CP-18, IT-03 | **CUMPLIDO** |
| **B8: Notas especiales en comanda** | Campo `notasEspeciales` por línea de plato para especificaciones de preparación | `DetallePedido.java`, `PedidoService.java`, `useCart.tsx`, `TicketSidebar.tsx` | CP-13, IT-03 | **CUMPLIDO** |
| **B9: Historial con filtros multidimensionales** | Búsqueda por rango de fechas, tipo de comprobante, método de pago y estado de cobro | `ReporteService.java`, `VentaController.java`, `OrdersPage.tsx` | CP-41 | **CUMPLIDO** |
| **B10: Alertas sobre insumos críticos** | Detección y tarjeta de advertencia cuando `stockActual <= stockMinimo` | `InsumoService.java`, `InsumoRepository.java`, `POSPage.tsx`, `InventoryPage.tsx` | CP-40 | **CUMPLIDO** |
| **B11: Pruebas documentadas y trazables** | Matriz de casos de prueba (≥40 casos), suite de integración con base real y script de carga k6 | `PLAN_DE_PRUEBAS.md`, `MATRIZ_CASOS_DE_PRUEBA.md`, `FlujoCompletoVentaIT.java`, `pos.js` | CP-01 al CP-42, IT-01 al IT-06 | **CUMPLIDO** |
| **B12: Asistente Watson Assistant** | Widget de IBM watsonx Assistant integrado en el frontend con fallback seguro y diseño de intents | `WatsonAssistantChat.tsx`, `WATSON_ASSISTANT.md`, `actions.json` | Verificación en Fase 9 | **CUMPLIDO** |
| **B13: Nombres de scripts SQL estandarizados** | Archivos `schema.sql` e `initial_data.sql` conforme a la especificación Anexo 4 del informe | `docs/recursos/sql/schema.sql`, `docs/recursos/sql/initial_data.sql` | Gate 2 | **CUMPLIDO** |
| **B14: Estandarización de variables de entorno** | Documentación y separación técnica entre `.env` de Docker/Backend y `.env.local` de Frontend | `.env`, `.env.example`, `.env.local`, `DECISIONES.md` (ADR-006) | Verificación transversal | **CUMPLIDO** |
