# Historias de Usuario (User Stories)
## Sistema POS Web - Cevichería "El Puerto Cevichero" (EFSRT III - Cibertec)

Este documento especifica el Product Backlog del sistema POS bajo el marco de trabajo Scrum. Cada historia incluye su narrativa formal, criterios de aceptación en sintaxis **Gherkin** (Dado / Cuando / Entonces), estimación en Story Points (secuencia Fibonacci) y priorización **MoSCoW** (Must have, Should have, Could have, Won't have).

---

### Resumen de Épicas:
- **EP-01:** Seguridad, Autenticación y Control de Acceso (RBAC)
- **EP-02:** Gestión de Salón, Mesas y Comensales
- **EP-03:** Toma de Comandas y Monitor de Cocina (KDS)
- **EP-04:** Arqueo, Turnos y Control de Caja
- **EP-05:** Facturación Electrónica y Estándar UBL 2.1
- **EP-06:** Control de Inventario, Recetas y Materia Prima
- **EP-07:** Reportes, Auditoría y Herramientas Externas

---

## EP-01: Seguridad, Autenticación y Control de Acceso

### US-01: Inicio de Sesión Seguro con JWT
- **Como:** Colaborador del restaurante (Administrador, Cajero o Mozo)
- **Quiero:** Iniciar sesión con mi correo corporativo y contraseña
- **Para:** Acceder a las funciones del POS según mi rol laboral
- **Prioridad:** Must Have | **Estimación:** 3 SP | **Sprint:** Sprint 1
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Inicio de sesión exitoso
    Dado que el usuario tiene una cuenta activa con rol "CAJERO"
    Cuando envía su correo y contraseña correcta al endpoint de autenticación
    Entonces el sistema responde con un token JWT firmado de corta duración
    Y redirige al usuario a la vista de punto de venta

  Escenario: Contraseña incorrecta
    Dado que el usuario ingresa una contraseña errónea
    Cuando intenta iniciar sesión
    Entonces el sistema deniega el acceso con código HTTP 401
    Y muestra el mensaje "Credenciales inválidas" sin revelar detalles internos
  ```

### US-02: Control de Acceso Basado en Roles (RBAC)
- **Como:** Administrador del restaurante
- **Quiero:** Que las rutas y endpoints del backend estén protegidos por rol
- **Para:** Evitar que mozos o cajeros modifiquen usuarios o anulen comprobantes sin permiso
- **Prioridad:** Must Have | **Estimación:** 5 SP | **Sprint:** Sprint 1
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Mozo intenta acceder a gestión de personal
    Dado que un usuario con rol "MOZO" posee un token JWT válido
    Cuando intenta invocar "GET /api/usuarios"
    Entonces el backend responde con código HTTP 403 Forbidden
    Y el frontend no muestra la opción "Gestión de Personal" en el menú
  ```

### US-03: Cierre de Sesión Seguro
- **Como:** Colaborador del POS
- **Quiero:** Cerrar mi sesión al culminar mi jornada
- **Para:** Evitar que otra persona opere con mi cuenta
- **Prioridad:** Must Have | **Estimación:** 1 SP | **Sprint:** Sprint 1
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Cierre de sesión voluntario
    Dado que el usuario tiene sesión activa
    Cuando hace clic en el botón de salida
    Entonces el token JWT es purgado del almacenamiento local
    Y se le redirige inmediatamente a la pantalla de login
  ```

---

## EP-02: Gestión de Salón, Mesas y Comensales

### US-04: Visualización de las 22 Mesas del Salón
- **Como:** Mozo del salón
- **Quiero:** Ver una cuadrícula con las 22 mesas del restaurante y su estado
- **Para:** Identificar rápidamente mesas libres y mesas ocupadas
- **Prioridad:** Must Have | **Estimación:** 3 SP | **Sprint:** Sprint 2
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Carga inicial de mesas
    Dado que el mozo ingresa al Punto de Venta
    Cuando carga la vista principal
    Entonces se visualizan exactamente 22 mesas
    Y cada tarjeta muestra su número, capacidad de 4 personas y estado actual
  ```

### US-05: Apertura y Asignación de Mesa Ocupada
- **Como:** Mozo del salón
- **Quiero:** Abrir una mesa libre asignándola a mi atención
- **Para:** Iniciar la toma de pedidos para los comensales
- **Prioridad:** Must Have | **Estimación:** 2 SP | **Sprint:** Sprint 2
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Abrir mesa disponible
    Dado que la Mesa 4 está en estado "LIBRE"
    Cuando el mozo hace clic en "Abrir Mesa"
    Entonces la mesa cambia a estado "OCUPADA"
    Y se asocia el identificador del mozo como responsable de atención
  ```

### US-06: Filtrado de Mesas por Estado
- **Como:** Cajero o Administrador
- **Quiero:** Filtrar las mesas por LIBRE, OCUPADA y EN_COBRANZA
- **Para:** Monitorear el flujo del salón de forma ágil
- **Prioridad:** Should Have | **Estimación:** 2 SP | **Sprint:** Sprint 2
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Filtro de mesas en cobranza
    Dado que existen mesas con la cuenta solicitada
    Cuando el cajero selecciona la pestaña "EN_COBRANZA"
    Entonces la grilla muestra únicamente las mesas pendientes de pago
  ```

### US-07: Liberación Manual de Mesa
- **Como:** Mozo o Administrador
- **Quiero:** Liberar una mesa en caso de cancelación o salida anticipada
- **Para:** Dejar la mesa disponible para nuevos comensales
- **Prioridad:** Should Have | **Estimación:** 2 SP | **Sprint:** Sprint 2
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Liberación con confirmación
    Dado que la Mesa 7 está ocupada
    Cuando el usuario solicita liberar la mesa y confirma el diálogo modal
    Entonces la mesa retorna al estado "LIBRE" y se limpia la comanda local
  ```

---

## EP-03: Toma de Comandas y Monitor de Cocina (KDS)

### US-08: Selección de Platos para la Comanda
- **Como:** Mozo del restaurante
- **Quiero:** Buscar platos por categoría y agregarlos al ticket de la mesa
- **Para:** Armar la orden solicitada por los clientes
- **Prioridad:** Must Have | **Estimación:** 3 SP | **Sprint:** Sprint 2
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Agregar ítems a la comanda
    Dado que la mesa activa está seleccionada
    Cuando el mozo hace clic en "Ceviche Mixto"
    Entonces el plato se añade al ticket lateral calculando el subtotal
  ```

### US-09: Registro de Notas Especiales de Preparación (B8)
- **Como:** Mozo del restaurante
- **Quiero:** Añadir observaciones especiales por cada plato pedido
- **Para:** Informar a la cocina sobre alergias o preferencias del comensal
- **Prioridad:** Must Have | **Estimación:** 3 SP | **Sprint:** Sprint 2
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Guardar especificación de preparación
    Dado que el plato "Leche de Tigre" está en el ticket
    Cuando el mozo abre la nota y escribe "Sin cebolla y picante suave"
    Entonces el texto se asocia a la línea de detalle y se envía a cocina
  ```

### US-10: Envío de Comanda a Cocina
- **Como:** Mozo del restaurante
- **Quiero:** Enviar la orden confirmada a la cocina
- **Para:** Que los cocineros comiencen la preparación de los platos
- **Prioridad:** Must Have | **Estimación:** 3 SP | **Sprint:** Sprint 3
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Transmisión de comanda
    Dado que el carrito contiene al menos un plato
    Cuando el mozo presiona "Enviar a Cocina"
    Entonces el pedido pasa a estado "ENVIADO_COCINA"
    Y los detalles se insertan con estado "PENDIENTE"
  ```

### US-11: Visualización en Pantalla de Cocina (KDS) (B7)
- **Como:** Jefe de Cocina
- **Quiero:** Ver una pantalla en tiempo real con las comandas pendientes
- **Para:** Organizar la preparación de platos por orden de llegada
- **Prioridad:** Must Have | **Estimación:** 5 SP | **Sprint:** Sprint 3
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Monitor de cocina actualizado
    Dado que un pedido fue enviado desde el salón
    Cuando el cocinero observa la pantalla "/cocina"
    Entonces ve la tarjeta de la mesa con el nombre de los platos y sus notas especiales
  ```

### US-12: Actualización de Estados de Preparación (B7)
- **Como:** Cocinero
- **Quiero:** Marcar un plato como EN_PREPARACION, LISTO y ENTREGADO
- **Para:** Notificar al personal de salón sobre el progreso del pedido
- **Prioridad:** Must Have | **Estimación:** 3 SP | **Sprint:** Sprint 3
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Despacho de plato listo
    Dado que un plato está en estado "EN_PREPARACION"
    Cuando el cocinero presiona el botón "Listo"
    Entonces el estado cambia a "LISTO" con alerta visual verde
  ```

---

## EP-04: Arqueo, Turnos y Control de Caja

### US-13: Apertura de Turno de Caja Obligatoria (B3)
- **Como:** Cajero del turno
- **Quiero:** Aperturar la caja ingresando el monto base en efectivo
- **Para:** Habilitar el procesamiento de cobros en el sistema
- **Prioridad:** Must Have | **Estimación:** 5 SP | **Sprint:** Sprint 3
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Apertura de caja exitosa
    Dado que la caja se encuentra cerrada
    Cuando el cajero ingresa un monto inicial de S/ 100.00
    Entonces se crea un registro en "TurnoCaja" con estado "ABIERTO"
    Y el sistema permite procesar cobros de pedidos
  ```

### US-14: Bloqueo de Cobro sin Turno de Caja Abierto
- **Como:** Administrador
- **Quiero:** Impedir que se cobre cualquier comanda si no hay un turno de caja abierto
- **Para:** Evitar desvíos y garantizar el control contable de la recaudación
- **Prioridad:** Must Have | **Estimación:** 2 SP | **Sprint:** Sprint 3
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Intento de cobro con caja cerrada
    Dado que no existe ningún turno con estado "ABIERTO"
    Cuando un cajero intenta procesar un pago
    Entonces el sistema rechaza la operación con error descriptivo
  ```

### US-15: Cierre de Turno y Arqueo Comparativo (B3)
- **Como:** Cajero o Administrador
- **Quiero:** Realizar el arqueo de caja ingresando el efectivo físico contado
- **Para:** Compararlo contra el monto esperado en sistema y registrar la diferencia
- **Prioridad:** Must Have | **Estimación:** 5 SP | **Sprint:** Sprint 3
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Cuadre de caja conforme
    Dado que el monto esperado por el sistema es S/ 250.00
    Cuando el cajero ingresa S/ 250.00 como monto contado
    Entonces el turno se marca como "CERRADO" con diferencia de S/ 0.00
  ```

---

## EP-05: Facturación Electrónica y Estándar UBL 2.1

### US-16: Cobro en Efectivo con Cálculo de Vuelto (B2)
- **Como:** Cajero
- **Quiero:** Registrar el monto recibido en efectivo y calcular el vuelto exacto
- **Para:** Atender al cliente con rapidez y sin errores de cálculo
- **Prioridad:** Must Have | **Estimación:** 3 SP | **Sprint:** Sprint 4
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Cálculo de vuelto en efectivo
    Dado un total a pagar de S/ 45.00
    Cuando el cliente entrega un billete de S/ 50.00
    Entonces el sistema muestra un vuelto a entregar de S/ 5.00
    Y guarda el monto recibido y vuelto en el comprobante
  ```

### US-17: Cobro por Billeteras Digitales (Yape / Plin) (B2)
- **Como:** Cajero
- **Quiero:** Registrar pagos mediante transferencias Yape o Plin
- **Para:** Ofrecer opciones de pago digital a los comensales
- **Prioridad:** Must Have | **Estimación:** 2 SP | **Sprint:** Sprint 4
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Cobro con Yape
    Dado un pedido en estado "EN_COBRANZA"
    Cuando el cajero selecciona método "YAPE" y confirma
    Entonces se emite el comprobante con metodoPago="YAPE" y vuelto=0.00
  ```

### US-18: Cobro con Tarjeta de Débito/Crédito (B2)
- **Como:** Cajero
- **Quiero:** Registrar pagos realizados con POS físico de tarjeta
- **Para:** Cuadrar las ventas electrónicas de forma independiente del efectivo
- **Prioridad:** Must Have | **Estimación:** 2 SP | **Sprint:** Sprint 4
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Cobro con Tarjeta
    Dado un pedido por S/ 120.00
    Cuando se confirma el pago con método "TARJETA"
    Entonces el comprobante almacena metodoPago="TARJETA"
  ```

### US-19: Emisión de Boletas y Facturas con Correlativo Atómico (B4)
- **Como:** Cajero
- **Quiero:** Emitir Boleta (B001) o Factura (F001) con numeración correlativa única
- **Para:** Cumplir con la reglamentación tributaria sin saltos ni duplicados
- **Prioridad:** Must Have | **Estimación:** 5 SP | **Sprint:** Sprint 4
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Asignación de correlativo concurrente
    Dado que el último correlativo de boletas fue B001-00000010
    Cuando dos cajeros cobran boletas en el mismo milisegundo
    Entonces el sistema asigna B001-00000011 y B001-00000012 respectivamente
    Y ningún correlativo es repetido
  ```

### US-20: Generación y Descarga de XML UBL 2.1 SUNAT (B4)
- **Como:** Administrador
- **Quiero:** Que cada comprobante genere su XML UBL 2.1 oficial con opción de descarga
- **Para:** Disponer de los archivos electrónicos requeridos por SUNAT
- **Prioridad:** Must Have | **Estimación:** 5 SP | **Sprint:** Sprint 4
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Descarga de XML UBL
    Dado un comprobante de pago emitido
    Cuando el usuario presiona "Descargar XML UBL" en el historial
    Entonces se descarga un archivo .xml con namespaces OASIS y cálculo de IGV 18%
  ```

### US-21: Anulación de Comprobante por Administrador
- **Como:** Administrador
- **Quiero:** Anular un comprobante emitido por error
- **Para:** Invalidar el documento y revertir el dinero en los reportes
- **Prioridad:** Must Have | **Estimación:** 3 SP | **Sprint:** Sprint 4
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Anulación autorizada
    Dado un comprobante en estado "EMITIDO"
    Cuando el Administrador solicita la anulación con motivo justificado
    Entonces el estado cambia a "ANULADO"
  ```

---

## EP-06: Control de Inventario, Recetas y Materia Prima

### US-22: Descuento Atómico de Insumos por Receta (B1)
- **Como:** Administrador del restaurante
- **Quiero:** Que cada venta descuente automáticamente la materia prima según la receta del plato
- **Para:** Mantener el stock real de insumos al día sin intervención manual
- **Prioridad:** Must Have | **Estimación:** 5 SP | **Sprint:** Sprint 4
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Venta con descuento de insumos
    Dada la receta de "Ceviche Clásico" con 0.25 kg de pescado y 0.05 kg de limón
    Cuando se confirma el pago de 2 platos
    Entonces el stock de pescado se reduce en 0.50 kg y limón en 0.10 kg
    Y se registran los movimientos de auditoría en tabla MovimientoInventario
  ```

### US-23: Bloqueo de Venta por Stock Insuficiente (Rollback Atómico)
- **Como:** Administrador
- **Quiero:** Que el sistema aborte la venta si no hay stock suficiente de algún insumo
- **Para:** Evitar que el inventario caiga en valores negativos
- **Prioridad:** Must Have | **Estimación:** 3 SP | **Sprint:** Sprint 4
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Insumo agotado
    Dado que el insumo "Pescado Corvina" tiene stock 0.10 kg y la orden requiere 0.50 kg
    Cuando se intenta confirmar el pago
    Entonces la transacción hace rollback total
    Y el pedido permanece sin cobrar mostrando error explicativo
  ```

### US-24: Reversión de Insumos al Anular Comprobante
- **Como:** Administrador
- **Quiero:** Que al anular una venta se repongan automáticamente los insumos al almacén
- **Para:** Mantener la integridad entre la contabilidad y el stock físico
- **Prioridad:** Must Have | **Estimación:** 3 SP | **Sprint:** Sprint 4
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Devolución de materia prima
    Dado un comprobante anulado de 2 Ceviches Clásicos
    Cuando se procesa la anulación en base de datos
    Entonces se reincorporan 0.50 kg de pescado al almacén con movimiento "ANULACION"
  ```

### US-25: Alertas de Stock Mínimo de Insumos (B10)
- **Como:** Jefe de Cocina o Administrador
- **Quiero:** Visualizar una alerta cuando el stock de un insumo esté en o por debajo del mínimo
- **Para:** Gestionar las compras de reposición con anticipación
- **Prioridad:** Should Have | **Estimación:** 3 SP | **Sprint:** Sprint 5
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Alerta de stock crítico
    Dado un insumo con stockActual <= stockMinimo
    Cuando se consulta el dashboard o la pestaña de insumos
    Entonces se resalta el insumo en color rojo con icono de advertencia
  ```

---

## EP-07: Reportes, Auditoría y Herramientas Externas

### US-26: Filtros Multidimensionales en Historial de Ventas (B9)
- **Como:** Administrador o Cajero
- **Quiero:** Filtrar comprobantes por fecha, tipo (Boleta/Factura), método de pago y estado
- **Para:** Realizar arqueos parciales y auditorías específicas
- **Prioridad:** Should Have | **Estimación:** 3 SP | **Sprint:** Sprint 5
- **Criterios de Aceptación (Gherkin):**
  ```gherkin
  Escenario: Filtro cruzado de ventas
    Dado un historial con ventas de distintos días y métodos
    Cuando el usuario filtra por fecha="hoy", tipo="BOLETA" y metodo="YAPE"
    Entonces el listado y los KPIs superiores reflejan únicamente esos registros
  ```
