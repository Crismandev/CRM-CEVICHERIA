# Diagramas de Análisis y Diseño - Sistema POS Cevichería

Este documento consolida la documentación de los diagramas de arquitectura, casos de uso, modelo relacional de base de datos y flujos de procesos del sistema POS para la cevichería **El Puerto Cevichero**.

---

## 1. Diagrama de Casos de Uso (UML)

El sistema soporta dos roles principales con diferentes niveles de autorización: **Cajero / Mesero** y **Administrador**.

```mermaid
gantt
```
```mermaid
graph TD
    subgraph Cajero_Mesero ["Rol: Cajero / Mesero"]
        UC01["UC-01: Autenticarse en el Sistema"]
        UC02["UC-02: Seleccionar Mesa y Asignar Atención"]
        UC03["UC-03: Registrar Pedido (Grilla de Productos)"]
        UC04["UC-04: Seleccionar Tipo de Comprobante (Ticket/Boleta/Factura)"]
        UC05["UC-05: Ingresar Documento Cliente (DNI/RUC)"]
        UC06["UC-06: Procesar Pago y Emitir Ticket Impreso"]
    end

    subgraph Administrador ["Rol: Administrador"]
        UC07["UC-07: Gestionar Catálogo de Productos y Precios"]
        UC08["UC-08: Monitorear y Ajustar Stock de Inventario"]
        UC09["UC-09: Anular Órdenes y Revertir Insumos"]
        UC10["UC-10: Gestionar Cuentas de Usuario y Asignar Roles RLS"]
        UC11["UC-11: Visualizar Reportes Analíticos de Ventas"]
    end

    ActorCajero((Cajero / Mesero)) --> UC01
    ActorCajero --> UC02
    ActorCajero --> UC03
    ActorCajero --> UC04
    ActorCajero --> UC05
    ActorCajero --> UC06

    ActorAdmin((Administrador)) --> UC01
    ActorAdmin --> UC07
    ActorAdmin --> UC08
    ActorAdmin --> UC09
    ActorAdmin --> UC10
    ActorAdmin --> UC11
```

---

## 2. Diagrama de Arquitectura de Software (n Capas)

La arquitectura es de tipo **Serverless SPA (Single Page Application)** desacoplada, con distribución en CDN global y almacenamiento en la nube:

```mermaid
graph TB
    subgraph Cliente ["Capa de Presentación (Frontend SPA)"]
        UI["React 19 + TypeScript + Tailwind CSS v4"]
        Pages["Pages: POSPage, OrdersPage, InventoryPage, UsersPage, LoginPage"]
        Hooks["Context Hooks: useAuth, useCart, useToast, useConfirm"]
        Services["Data Service Layer: src/services/db.ts"]
    end

    subgraph CDN ["Distribución e Infraestructura Cloud"]
        Vercel["Vercel Edge Network (HTTPS / SSL / CDN Global)"]
    end

    subgraph Backend ["Backend-as-a-Service (Supabase Cloud AWS us-east-1)"]
        Auth["Supabase Auth (JWT / Role Management)"]
        REST["PostgreSQL REST API (PostgREST)"]
        Realtime["Supabase Realtime (WebSockets Engine)"]
    end

    subgraph Database ["Capa de Persistencia (PostgreSQL 15)"]
        Tables["Tablas: productos, ordenes, orden_detalles, mesas, perfiles"]
        Triggers["Triggers PL/pgSQL: trg_descontar_stock_producto, trg_revertir_stock_anulacion"]
        RLS["Políticas Row Level Security (RLS)"]
    end

    UI --> Pages
    Pages --> Hooks
    Hooks --> Services
    Services -- "HTTPS REST (JWT)" --> REST
    Services -- "WebSocket Subscription" --> Realtime
    Vercel -- "Servicio de SPA estático" --> UI
    REST --> Auth
    REST --> Tables
    Realtime --> Tables
    Tables --> Triggers
    Tables --> RLS
```

---

## 3. Modelo Entidad-Relación (Base de Datos Relacional)

Diagrama E-R físico implementado en PostgreSQL sobre Supabase:

```mermaid
erDiagram
    productos ||--o{ orden_detalles : "contiene"
    ordenes ||--|{ orden_detalles : "posee"
    mesas ||--o{ ordenes : "ubica"
    perfiles ||--o{ ordenes : "registra"

    productos {
        uuid id PK
        text nombre
        numeric precio
        integer stock_disponible
        text categoria
        boolean activo
        timestamp created_at
    }

    ordenes {
        uuid id PK
        numeric total
        text estado
        text tipo_comprobante
        text documento_cliente
        text mesa
        uuid creado_por FK
        timestamp created_at
    }

    orden_detalles {
        uuid id PK
        uuid orden_id FK
        uuid producto_id FK
        integer cantidad
        numeric precio_unitario
        numeric subtotal
    }

    mesas {
        integer id PK
        text nombre
        text estado
        uuid atendido_por FK
    }

    perfiles {
        uuid id PK "auth.users.id"
        text email
        text rol
        timestamp created_at
    }
```

---

## 4. Diagrama de Flujo del Proceso Transaccional

Flujo completo desde la selección de platillos en caja hasta la sincronización en cocina y descuento automático por trigger SQL:

```mermaid
sequenceDiagram
    autonumber
    actor C as Cajero / Mesero
    participant POS as Client SPA (POSPage)
    participant DB as Supabase DB (PostgreSQL)
    participant TRG as Trigger PL/pgSQL
    participant KITCHEN as Pantalla Cocina (OrdersPage)

    C->>POS: Selecciona mesa y agrega platillos al carrito
    C->>POS: Selecciona comprobante (Boleta/Factura) e ingresa DNI/RUC
    C->>POS: Presiona "Confirmar Venta"
    POS->>DB: INSERT orden (estado='pagado', total, tipo_comprobante, documento_cliente)
    POS->>DB: INSERT orden_detalles (orden_id, producto_id, cantidad, subtotal)
    DB->>TRG: Ejecuta AFTER INSERT en orden_detalles
    TRG->>DB: UPDATE productos SET stock_disponible = stock_disponible - cantidad
    DB-->>POS: Confirmación de transacción exitosa
    POS->>KITCHEN: Notificación en tiempo real vía WebSocket (Realtime Channel)
    POS->>C: Muestra modal e imprime ticket térmico (80mm)
```
