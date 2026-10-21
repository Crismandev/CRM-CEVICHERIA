# Sistema POS Web - Cevichería "El Puerto Cevichero"
## Proyecto de Experiencias Formativas en Situaciones Reales de Trabajo (EFSRT III) — Instituto CIBERTEC

Sistema integral de Punto de Venta (POS) web diseñado para la cevichería tradicional **"El Puerto Cevichero"**, con arquitectura empresarial desacoplada en 3 capas:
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
# Opcionales para Watson Assistant:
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

## 📜 Licencia y Autoría
Proyecto desarrollado para la unidad didáctica **EFSRT III** de la carrera de Computación e Informática del Instituto de Educación Superior Tecnológico Privado CIBERTEC. Prohibida su reproducción comercial sin autorización.
