# Guía de Instalación, Manual de Usuario y Recursos - POS Cevichería

Este documento proporciona las instrucciones paso a paso para el despliegue del sistema en entornos local y cloud, el manual de usuario ilustrado por roles y la ficha técnica de recursos requeridos.

---

## 1. Guía de Instalación y Configuración Paso a Paso

### 1.1. Prerrequisitos de Entorno
- **Node.js**: Versión 18.0.0 o superior (recomendado Node.js 20 LTS).
- **Gestor de Paquetes**: `npm` (incluido con Node.js) o `pnpm`.
- **Cuenta Cloud Supabase**: Instancia de PostgreSQL 15 creada en [Supabase](https://supabase.com).
- **Cuenta Cloud Vercel**: Para despliegue del frontend (opcional en desarrollo local).

### 1.2. Pasos de Despliegue en Desarrollo Local

1. **Clonar el Repositorio**:
   ```bash
   git clone https://github.com/Crismandev/CRM-CEVICHERIA.git
   cd CRM-CEVICHERIA
   ```

2. **Instalar Dependencias**:
   ```bash
   npm install
   ```

3. **Configurar Variables de Entorno**:
   Crear el archivo `.env` en la raíz del proyecto basándose en las claves de API de Supabase:
   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui
   ```

4. **Inicializar la Base de Datos**:
   - Ingresar a la consola de Supabase -> **SQL Editor**.
   - Copiar y ejecutar el contenido del archivo `supabase_init.sql`.
   - Posteriormente, copiar y ejecutar el contenido del archivo `supabase_update.sql` para aplicar las migraciones de perfiles, campos de mesa y funciones RPC de administración.

5. **Iniciar el Servidor de Desarrollo**:
   ```bash
   npm run dev
   ```
   Acceder a la aplicación desde el navegador en `http://localhost:5173`.

---

## 2. Manual de Usuario Operativo por Roles

### 2.1. Flujo Operativo para Cajeros / Meseros

1. **Inicio de Sesión**:
   - Ingresar credenciales (correo y contraseña). El sistema autentica el token JWT y carga la vista del POS `/pos`.

2. **Registro de una Venta en Caja Central**:
   - **Paso 1 (Mesa)**: Seleccionar la mesa activa en la parte superior.
   - **Paso 2 (Productos)**: Hacer clic sobre las tarjetas de productos en la grilla para agregarlos al comprobante.
   - **Paso 3 (Ajuste de Cantidades)**: Modificar cantidades o remover productos en la barra lateral (*TicketSidebar*).
   - **Paso 4 (Comprobante y Cliente)**: Seleccionar **Ticket**, **Boleta** o **Factura**. Si se selecciona Boleta o Factura, ingresar el DNI (8 dígitos) o RUC (11 dígitos).
   - **Paso 5 (Cobro e Impresión)**: Presionar el botón **"Confirmar Venta"**. Se envía la transacción a Supabase, la orden aparece instantáneamente en cocina y se abre el modal de vista previa e impresión de ticket para impresora térmica de 80mm.

### 2.2. Flujo Operativo para el Administrador

1. **Gestión de Inventario (`/inventario`)**:
   - Visualizar la lista completa de platillos con su stock actual.
   - Presionar **"Editar Stock"** para actualizar directamente las existencias disponibles de un producto.

2. **Gestión de Usuarios y Roles (`/usuarios`)**:
   - Visualizar los usuarios registrados en el sistema.
   - Crear nuevos usuarios asignando el rol de `admin` o `mesero`.
   - Cambiar roles o eliminar accesos de forma segura mediante las funciones RPC de Supabase.

3. **Monitor y Anulación de Órdenes (`/ordenes`)**:
   - Revisar el historial de ventas del día.
   - En caso de error o cancelación del cliente, presionar **"Anular Orden"**. El sistema cambiará el estado a `'anulado'` y el trigger SQL restaurará automáticamente el stock de insumos.

---

## 3. Ficha Técnica de Recursos Necesarios

### 3.1. Hardware Recomendado

| Componente | Especificación Técnica Recomendada | Función en el Establecimiento |
| :--- | :--- | :--- |
| **Estación de Caja** | Tablet 10.1'' / PC All-in-One Touch, 4GB RAM, Wi-Fi 5GHz | Registro central de ventas e interfaz principal del cajero. |
| **Pantalla de Cocina** | Monitor / Smart TV / Tablet 12'' con navegador web | Módulo `/ordenes` en tiempo real para visualización de comandas. |
| **Impresora de Tickets** | Impresora Térmica de 80mm (USB / Ethernet / Bluetooth) | Impresión física de vales y tickets de venta en caja. |
| **Red Local** | Router Wi-Fi de Doble Banda (2.4GHz / 5GHz) Categoría AC1200 | Conectividad inalámbrica estable para la sincronización Realtime. |

### 3.2. Software y Servicios Cloud

| Componente | Tecnología / Proveedor | Función en el Proyecto |
| :--- | :--- | :--- |
| **Frontend Runtime** | React 19, TypeScript, Vite, Tailwind CSS | Interfaz de usuario interactiva tipo SPA. |
| **Alojamiento Web** | Vercel Cloud Edge Network | CDN global y hosting del código cliente estático con SSL. |
| **Base de Datos & Auth**| Supabase Cloud (PostgreSQL 15, Auth, Realtime) | Gestión de datos relacionales, JWT y suscripciones WebSocket. |
