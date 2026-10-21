# Guía Práctica para la Toma de Capturas de Pantalla
## Sistema POS Web - Cevichería "El Puerto Cevichero" (EFSRT III - Anexo 4)

Este documento instruye al estudiante o evaluador sobre los pasos, rutas, credenciales y estados de datos necesarios para capturar las **7 pantallas operativas reales** exigidas en la sección §3.3 del informe oficial.

> [!NOTE]
> Siguiendo el principio de honestidad técnica, no se utilizan imágenes falsas ni maquetas simuladas. El sistema está 100% operativo con datos semilla en SQL Server para que las capturas reflejen la ejecución verídica.

---

### Captura 1: Inicio de Sesión y Control de Acceso
- **Ruta Web:** `http://localhost:5173/login`
- **Usuario Recomendado:** Cualquier usuario demo (`admin@elpuerto.com` o `cajero@elpuerto.com`)
- **Estado de Datos:** Formulario limpio con campos de Correo Electrónico y Contraseña.
- **Qué Resaltar:** 
  - Logo y branding formal de "El Puerto Cevichero".
  - Mensaje de bienvenida y validación de credenciales con token JWT.
- **Instrucción:** Tomar la captura antes o durante el ingreso de credenciales.

---

### Captura 2: Salón Principal con 22 Mesas y KPIs de Venta
- **Ruta Web:** `http://localhost:5173/`
- **Usuario Recomendado:** `admin@elpuerto.com` / `Admin123*` o `cajero@elpuerto.com`
- **Estado de Datos:** Base de datos con las 22 mesas sembradas y turno de caja aperturado.
- **Qué Resaltar:**
  - Banner superior con KPIs: "Ventas de Hoy", "Pedidos Atendidos", "Insumos Críticos" y "Caja Registradora (TURNO ABIERTO)".
  - Grilla responsiva con las 22 mesas numeradas del 1 al 22, capacidad de 4 personas cada una.
  - Etiquetas de estado de color: `LIBRE` (verde), `OCUPADA` (rojo) y `EN_COBRANZA` (amarillo).
  - Pestañas de filtrado rápido y barra de búsqueda.

---

### Captura 3: Toma de Comanda con Notas Especiales de Preparación
- **Ruta Web:** `http://localhost:5173/` (haciendo clic en una mesa para abrir comanda)
- **Usuario Recomendado:** `mozo@elpuerto.com` / `Mozo123*`
- **Estado de Datos:** Mesa activa seleccionada (ej. "Mesa 1").
- **Qué Resaltar:**
  - Grilla de platos organizados por categorías (Ceviches, Entradas, Segundos, Bebidas).
  - Ticket lateral derecho con ítems agregados (ej. 2x Ceviche Clásico).
  - Campo de **Notas Especiales** visible (ej. *"Sin ají limo, con camote extra"*).
  - Botón verde "Enviar a Cocina" y botón de cobro.

---

### Captura 4: Monitor de Cocina (KDS) en Tiempo Real
- **Ruta Web:** `http://localhost:5173/cocina`
- **Usuario Recomendado:** `admin@elpuerto.com` o `mozo@elpuerto.com`
- **Estado de Datos:** Al menos una comanda enviada a cocina previamente.
- **Qué Resaltar:**
  - Cabecera oscura con icono de gorro de chef y título "Monitor de Cocina (KDS)".
  - Tarjetas de comanda organizadas por mesa con hora de pedido.
  - Visualización destacada de las notas especiales en color ámbar.
  - Botones de transición de estado: "Preparar" (`EN_PREPARACION`), "Listo" (`LISTO`) y "Entregado" (`ENTREGADO`).

---

### Captura 5: Modal de Cobro Multimetodo y Arqueo de Caja
- **Ruta Web:** `http://localhost:5173/` (en el ticket lateral al procesar cobro)
- **Usuario Recomendado:** `cajero@elpuerto.com` / `Cajero123*`
- **Estado de Datos:** Pedido en mesa listo para cobrar.
- **Qué Resaltar:**
  - Selector de método de pago: **EFECTIVO, YAPE, PLIN, TARJETA**.
  - Si es Efectivo: campo "Monto Recibido" (ej. S/ 70.00) y cálculo dinámico de **Vuelto** (ej. S/ 6.00).
  - Tipo de comprobante: Boleta (DNI) o Factura (RUC 11 dígitos).
  - También se puede capturar el modal de **Arqueo y Cierre de Caja** mostrando "Monto Esperado en Sistema", "Monto Físico Contado" y la "Diferencia de Arqueo".

---

### Captura 6: Historial de Ventas, Filtros y Descarga XML UBL 2.1
- **Ruta Web:** `http://localhost:5173/ordenes`
- **Usuario Recomendado:** `cajero@elpuerto.com` o `admin@elpuerto.com`
- **Estado de Datos:** Al menos 2 o 3 comprobantes emitidos en la base de datos.
- **Qué Resaltar:**
  - Tabla de comprobantes con columnas: Serie/Correlativo (`B001-00000001`, `F001-...`), Fecha, Método de Pago, Total y Estado.
  - Filtros multidimensionales: rango de fechas (Hoy, Ayer, 7 días), Tipo de Comprobante, Método de Pago y Estado.
  - Panel lateral de detalle con el botón azul **"XML UBL"** para descargar el XML oficial UBL 2.1 SUNAT.
  - Botón de anulación disponible para el Administrador.

---

### Captura 7: Control de Inventario: Insumos y Recetas
- **Ruta Web:** `http://localhost:5173/inventario`
- **Usuario Recomendado:** `admin@elpuerto.com` / `Admin123*`
- **Estado de Datos:** Base de datos con los 17 insumos y 42 recetas cargadas.
- **Qué Resaltar:**
  - Pestañas superiores: "Platos del Menú", "Insumos & Materia Prima" y "Recetas & Descuento Atómico".
  - Pestaña Insumos: tabla con `Stock Actual`, `Stock Mínimo`, `Unidad Medida` (kg, g, unidad), `Costo Unitario` y etiqueta de seguridad (`Stock Crítico` o `Adecuado`).
  - Pestaña Recetas: selección de plato (ej. Ceviche Clásico) y desglose de materias primas requeridas (Pescado 0.25 kg, Limón 0.05 kg, etc.).
