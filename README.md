![Pixelia Web](docs/capturas/banner-pixelia.png)

# POS El Puerto — Sistema de Punto de Venta e Inventario para Restaurantes

> Proyecto de **Pixelia Web** · Soluciones de Sistemas de Gestión y Software a Medida para Restaurantes ([pixeliaweb.netlify.app](https://pixeliaweb.netlify.app/#demos))

**Problema:** Los restaurantes y cevicherías pierden ventas y control operativo cuando gestionan mesas, comandas en papel, stock de platos y comprobantes manualmente, provocando demoras en cocina, errores de cobro y descuadres de caja.

**Solución:** Sistema integral de Punto de Venta (POS) web con control de acceso por roles (Administrador, Cajero y Mesero), gestión visual de mesas y barra en tiempo real, toma de pedidos con cálculo automático de IGV (18 %), emisión e impresión de tickets/boletas/facturas (UBL 2.1 SUNAT), monitor de cocina (KDS) y descuento atómico de stock por receta.

**Tecnologías:** React 19, TypeScript, Tailwind CSS v4 (Vite), Java 21 + Spring Boot 3.3.4 (JWT, RBAC, WebSocket STOMP), Microsoft SQL Server 2022 + Flyway (Docker), herramienta de reportes en .NET 8 C#.

**Resultado / Valor:** Digitaliza el 100 % de la operación del salón, cocina, inventario y caja con historial auditable de comprobantes y control inmediato de alertas de stock.

**Despliegue:**
- **URL en vivo:** [cevicheria-pos.vercel.app](https://cevicheria-pos.vercel.app) · Acceso demo guiada en [pixeliaweb.netlify.app/#demos](https://pixeliaweb.netlify.app/#demos)
- **Despliegue local rápido:** `docker compose up -d` (ver guía técnica más abajo)

**¿Quieres este sistema para tu restaurante o negocio?** Pide tu demo o cotización en [pixeliaweb.netlify.app](https://pixeliaweb.netlify.app) · [crisman.dev@gmail.com](mailto:crisman.dev@gmail.com)

---

## Capturas del Sistema

### Salón, barra y vista por roles
| Salón y mesas disponibles | Mesas ocupadas — Vista Administrador |
|---|---|
| ![Salón y mesas libres](docs/capturas/01-salon-mesas.png) | ![Mesas ocupadas vista administrador](docs/capturas/02-mesas-admin.png) |

| Mesas ocupadas — Vista Mesero | Toma de pedido y cobro (Ticket / Boleta / Factura) |
|---|---|
| ![Mesas ocupadas vista mesero](docs/capturas/03-mesas-mesero.png) | ![Toma de pedido y cobro](docs/capturas/04-toma-pedido.png) |

### Comprobantes, inventario y gestión de personal
| Impresión de tickets / boleta / factura | Administración de menú e inventario |
|---|---|
| ![Impresión de tickets](docs/capturas/05-impresion-ticket.png) | ![Inventario de platos y bebidas](docs/capturas/06-inventario-platos.png) |

| Historial de comprobantes y ventas | Gestión del personal y roles |
|---|---|
| ![Historial de ventas y comprobantes](docs/capturas/07-historial-ventas.png) | ![Gestión de personal](docs/capturas/08-gestion-personal.png) |

<details>
<summary>Ver modal de registro de colaboradores</summary>

![Registrar colaborador](docs/capturas/09-registrar-colaborador.png)

</details>

---

## Arquitectura en 3 Capas

1. **Frontend SPA:** React 19 + TypeScript + Tailwind v4 (Vite) con Monitor de Cocina (KDS) y soporte para Watson Assistant.
2. **Backend REST API:** Java 21 (LTS) + Spring Boot 3.3.4 con seguridad JWT, RBAC, WebSocket STOMP y generador de facturación electrónica UBL 2.1 SUNAT.
3. **Persistencia Empresarial:** Microsoft SQL Server 2022 en Docker, versionado mediante Flyway migrations con transacciones ACID para descuento atómico de insumos por receta.
4. **Herramienta de Auditoría:** Módulo de consola en .NET 8 C# para exportación automatizada de comprobantes a formato CSV.

---

## 👥 Credenciales de Demostración (Demo Accounts)

Para fines de evaluación académica y pruebas del sistema, la base de datos cuenta con los siguientes usuarios preconfigurados (contraseñas hasheadas irreversiblemente con BCrypt):

| Rol de Acceso | Correo Electrónico | Contraseña Demo | Alcance y Permisos |
|---|---|---|---|
| **ADMINISTRADOR** | `admin@elpuerto.com` | `Admin123*` | Acceso total: Salón, inventario de insumos y recetas, gestión de personal, anulación de comprobantes y reportes. |
| **CAJERO** | `cajero@elpuerto.com` | `Cajero123*` | Gestión de turnos y arqueo de caja física, cobranza multimetodo (efectivo, vuelto, Yape, Plin, tarjeta), emisión UBL 2.1 y consulta de stock. |
| **MOZO** | `mozo@elpuerto.com` | `Mozo123*` | Apertura y asignación de mesas, toma de comandas con notas especiales de preparación y visualización de estados en monitor de cocina. |

---

## 📁 Estructura del Proyecto

```
cevicheria-pos/
├── backend/                                # Backend empresarial Java 21 + Spring Boot 3.3.4
│   ├── src/main/java/com/cevicheria/pos/   # Código fuente (config, domain, repository, service, web, ubl)
│   ├── src/main/resources/db/migration/    # Migraciones versionadas Flyway (V1__schema.sql, V2__initial_data.sql)
│   ├── Dockerfile                          # Imagen multi-stage (Maven builder + JRE 21 Temurin no-root)
│   └── pom.xml                             # Configuración Maven, dependencias, JaCoCo y Testcontainers
├── src/                                    # Frontend cliente SPA (React 19 + TypeScript + Vite)
│   ├── components/                         # Componentes UI (pos, inventory, kitchen, common)
│   ├── hooks/                              # Custom hooks (useAuth, useCart, useToast, useConfirm)
│   ├── pages/                              # POSPage, KitchenPage, OrdersPage, InventoryPage, UsersPage, LoginPage
│   ├── services/                           # Cliente API REST (api.ts) y fachada de datos (db.ts)
│   └── types/                              # Interfaces y tipos TypeScript (database.ts)
├── tools/reportes-dotnet/                  # Herramienta de consola en .NET 8 C# para exportación CSV
├── docs/                                   # Documentación oficial del proyecto EFSRT III
│   ├── diagramas/                          # Diagramas en formato XML Draw.io y Mermaid (Casos de uso, clases, ER, Docker)
│   ├── gestion/                            # Plan de migración, progreso, decisiones, historias de usuario, backlog y sprints
│   ├── pruebas/                            # Plan maestro de pruebas, matriz de 42 casos, trazabilidad y reporte de carga
│   └── recursos/                           # Scripts SQL normados (schema.sql, initial_data.sql), Watson Assistant y guía de capturas
├── tests/load/                             # Script de pruebas de rendimiento k6 (pos.js)
├── docker/                                 # Scripts auxiliares y configuración de Nginx
├── legacy/                                 # Código histórico archivado (Supabase/PostgreSQL) para auditoría
├── docker-compose.yml                      # Orquestación de SQL Server 2022, backend y frontend
├── .env.example                            # Plantilla de variables de entorno estandarizada
└── README.md                               # Documentación principal
```

---

## ⚙️ Variables de Entorno (.env vs .env.local)

El proyecto estandariza las configuraciones dividiendo responsabilidades según el entorno de ejecución:

### 1. Archivo `.env` (Infraestructura Docker y Backend):
Copie `.env.example` como `.env` y complete las claves ahí. Ese archivo no se sube al repositorio. Docker Compose lo lee solo. Para arrancar el backend en la máquina, cargue esas variables antes de Maven:

```bash
set -a && source .env && set +a
```

### 2. Archivo `.env.local` (Cliente Frontend Vite):
Variables inyectadas en tiempo de compilación del navegador:
```ini
VITE_API_URL=http://localhost:8080/api
VITE_WS_URL=ws://localhost:8080/ws
# Demo pública (Vercel). true = sin login y datos solo en el navegador.
# false = login JWT contra el API. Si se omite, el build de producción entra en demo.
# También vale DEMO_MODE. No guardes secretos en variables VITE_ o DEMO_.
VITE_DEMO_MODE=false
# Opcionales para Watson Assistant (no se cargan en modo demo):
VITE_WATSON_INTEGRATION_ID=
VITE_WATSON_REGION=us-south
VITE_WATSON_SERVICE_INSTANCE_ID=
```

---

## 🚀 Guía Rápida de Despliegue y Ejecución

### Prerrequisitos:
- Docker y Docker Compose instalados.
- Java 21 JDK y Maven 3.9+ (para ejecutar backend fuera de contenedor).
- Node.js 20 LTS y npm (para el frontend de desarrollo).
- .NET 8 SDK (para la herramienta de reportes de consola).

### Paso 1: Iniciar Microsoft SQL Server en Docker
```bash
docker compose up -d sqlserver
```
*Verificar salud del contenedor:*
```bash
docker inspect --format='{{json .State.Health.Status}}' cevicheria_sqlserver
# Debe responder: "healthy"
```

### Paso 2: Ejecutar Backend Spring Boot
```bash
set -a && source .env && set +a
cd backend
mvn spring-boot:run
```
*El backend arranca en el puerto 8080. Swagger UI disponible en:* `http://localhost:8080/swagger-ui.html`

### Paso 3: Ejecutar Frontend React
```bash
# En otra terminal, en la raíz del proyecto:
npm install
npm run dev
```
*Acceder a la aplicación web en:* `http://localhost:5173`

### Paso 4: Ejecutar Herramienta de Reportes en .NET 8 (Opcional)
```bash
dotnet run --project tools/reportes-dotnet/ReportesDotnet.csproj ventas_marzo.csv
```

---

## 🧪 Verificación y Pruebas Automatizadas

- **Pruebas de Backend y Cobertura JaCoCo:**
  ```bash
  cd backend
  mvn clean verify
  # Reporte HTML generado en: backend/target/site/jacoco/index.html
  ```

- **Pruebas de Integración End-to-End:**
  ```bash
  cd backend
  mvn test -Dtest=FlujoCompletoVentaIT
  ```

- **Verificación de Tipos y Linter Frontend:**
  ```bash
  npm run build
  npm run lint
  ```

---

## 📜 Licencia y Contacto
Desarrollado por **Cristhian Mantilla · Pixelia Web** ([pixeliaweb.netlify.app](https://pixeliaweb.netlify.app) · [crisman.dev@gmail.com](mailto:crisman.dev@gmail.com)). Uso comercial y licenciamiento a medida bajo consulta.
