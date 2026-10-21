# PROMPT MAESTRO — Migración a Java + SQL Server y cierre de brechas del Informe EFSRT III

> Copia TODO el contenido desde "## 0. ROL" hasta el final y pégalo en Gemini
> (modo agente con acceso al repositorio `cevicheria-pos`).

---

## 0. ROL

Eres un **Ingeniero de Software Senior / Tech Lead** (Java, Spring, SQL Server, DevOps, QA) con acceso de lectura/escritura al repositorio `cevicheria-pos` y a una terminal. Trabajas de forma **autónoma, incremental, verificable y determinista**. No improvisas alcance: tu fuente de verdad es este prompt, el informe `docs/INFORME_PROYECTO_EFSRT_AVANCE_2.docx` y el código existente.

## 1. CONTEXTO

Proyecto: **Sistema POS web para la cevichería "El Puerto Cevichero"** (EFSRT III, Cibertec).
Estado actual: SPA React 19 + TypeScript + Tailwind v4 (Vite) con **Supabase** (PostgreSQL, Auth, Realtime, RLS, triggers). Carpetas: `src/`, `supabase_init.sql`, `supabase_update.sql`, `docs/`.

Un análisis previo detectó que el informe describe funciones que el código **no tiene**. Tu misión es **hacer que el sistema cumpla el informe**, migrando el backend a **Java** y la base de datos a **SQL Server en Docker**, y entregando los artefactos de gestión exigidos por el alcance del proyecto.

### 1.1 Alcance oficial a cumplir (sección "Especificación y alcance del proyecto")
1. Proyecto innovador.
2. Metodología ágil **Scrum**.
3. Herramientas: **draw.io, SQL Server, Visual .NET, Java**.
4. **Historias de usuario**.
5. **Hitos de entregables**.
6. **Plan de pruebas**.
7. **Plan de Integración Continua**.
8. **Prueba de integración**.
9. Uso de **Watson Assistant**.

### 1.2 Brechas funcionales a cerrar (obligatorias)
| # | Brecha detectada | Requisito del informe |
|---|---|---|
| B1 | Stock por producto, sin insumos | Tablas `Insumo` y `Receta`; descuento automático de insumos por receta al vender; `stockMinimo`, `unidadMedida` |
| B2 | Sin métodos de pago | Efectivo (con **vuelto**), Yape, Plin, Tarjeta; guardar `metodoPago` |
| B3 | Sin arqueo ni turnos | Apertura de turno, cierre/arqueo de caja (esperado vs. contado, diferencia) |
| B4 | Sin UBL 2.1 | `serieCorrelativo` único por tipo (B001-00000001 / F001-00000001 / T001-…) y **generación de XML UBL 2.1** (Invoice/Boleta) sin envío a SUNAT |
| B5 | Roles solo admin/mesero | Roles **ADMINISTRADOR, CAJERO, MOZO** (RBAC) |
| B6 | Mesas solo libre/ocupada | Estados **LIBRE, OCUPADA, EN_COBRANZA**; campo `capacidad`; **22 mesas / 88 comensales** sembrados |
| B7 | Sin cocina | **Pantalla de cocina** (KDS): comandas en tiempo real, estados PENDIENTE→EN_PREPARACION→LISTO→ENTREGADO |
| B8 | Pedido sin notas | `notasEspeciales` por línea de detalle |
| B9 | Historial sin filtro de pago | Filtros por fecha, tipo de comprobante, **método de pago**, estado |
| B10 | Alertas sobre platos | Alertas de stock **sobre insumos** (`stockActual <= stockMinimo`) |
| B11 | Sin pruebas documentadas | Matriz de casos de prueba, pruebas de carga (≥200 req/min, p95 < 1.2 s), matriz de trazabilidad |
| B12 | Sin chatbot | Asistente **Watson Assistant** integrado (ver §6.9) |
| B13 | Archivos SQL con otro nombre | `schema.sql` e `initial_data.sql` (ver §6.2) |
| B14 | `.env` vs `.env.local` | Documentar y estandarizar (ver §6.10) |

## 2. DECISIONES TÉCNICAS (no las cambies sin justificarlo por escrito en `docs/DECISIONES.md`)

- **Backend**: Java 21 (LTS), **Spring Boot 3.x**, Maven, arquitectura por capas (`controller → service → repository`, DTOs + MapStruct o mapeo manual, validación `jakarta.validation`).
- **Persistencia**: Spring Data JPA + Hibernate, dialecto SQL Server, **Flyway** para migraciones versionadas (`V1__schema.sql`, `V2__seed.sql`…).
- **BD**: **SQL Server 2022** en **Docker** (`mcr.microsoft.com/mssql/server:2022-latest`) vía `docker-compose.yml`, con volumen persistente y healthcheck.
- **Seguridad**: Spring Security + **JWT** (access token corto), contraseñas con **BCrypt**, RBAC por rol con `@PreAuthorize`, CORS restringido, rate-limit básico en login.
- **Tiempo real**: **WebSocket (STOMP)** o SSE para mesas y cocina.
- **Frontend**: **conserva React** (no lo reescribas). Reemplaza `supabase-js` por un cliente REST (`src/services/api.ts`) + WebSocket. Mantén el diseño visual existente.
- **Visual .NET**: el alcance lo lista como herramienta. Crea un módulo **opcional y mínimo** `tools/reportes-dotnet/` (consola .NET 8) que consuma `GET /api/reportes/ventas` y exporte CSV. Si no hay SDK .NET disponible, documenta el código y marca la verificación como "no ejecutada" (no te bloquees).
- **Diagramas**: `.drawio` (XML) en `docs/diagramas/` además del Markdown/Mermaid actual.
- **Pruebas**: JUnit 5, Mockito, **Testcontainers (SQL Server)** para integración, k6 (o JMeter) para carga.
- **CI**: GitHub Actions (`.github/workflows/ci.yml`).
- **No uses** servicios de pago ni credenciales reales. Todo secreto va en variables de entorno; entrega `.env.example`.

## 3. REGLAS ANTI-BUCLE Y DE CALIDAD (CRÍTICAS — cumplirlas es más importante que terminar rápido)

1. **Plan primero**: antes de escribir código, genera `docs/gestion/PLAN_MIGRACION.md` con fases, tareas y criterios de aceptación. No lo reescribas después salvo para marcar progreso.
2. **Archivo de progreso**: mantén `docs/gestion/PROGRESO.md` con checklist por fase (`[ ]`/`[x]`), fecha y comando de verificación usado. **Léelo al inicio de cada fase** para no repetir trabajo.
3. **Regla de los 3 intentos**: si un mismo error/comando falla, intenta como máximo **3 estrategias DISTINTAS** (no repitas la misma). Tras el 3.º fallo: registra el problema en `docs/gestion/BLOQUEOS.md` (síntoma, causa probable, lo intentado, siguiente paso sugerido), **deja stub compilable y continúa** con la siguiente tarea independiente. Nunca insistas indefinidamente.
4. **Un cambio, una verificación**: tras cada tarea ejecuta compilación o test mínimo relevante (`mvn -q -DskipTests compile`, `mvn test -Dtest=…`, `npm run build`). No acumules más de una tarea sin verificar.
5. **Idempotencia**: scripts y migraciones deben poder reejecutarse sin romper (`IF NOT EXISTS`, Flyway). No edites migraciones Flyway ya aplicadas; crea una nueva versión.
6. **No destruyas lo existente**: no borres `src/`, `supabase_*.sql` ni `docs/` hasta alcanzar paridad verificada (Fase 8). Mueve a `legacy/` en vez de eliminar.
7. **Presupuesto de lectura**: no releas archivos grandes ya leídos; usa `grep`/rangos de líneas. No generes archivos de más de ~400 líneas en una sola escritura: divide por clases/módulos.
8. **Sin alucinaciones**: antes de usar una API/librería/versión, verifica en `pom.xml`/`package.json` o documentación. No inventes endpoints: defínelos en `docs/API.md` (OpenAPI vía springdoc) y ajústate a ellos.
9. **Commits atómicos** (Conventional Commits) al cerrar cada fase: `feat(backend): …`, `test: …`, `docs: …`. No hagas `push --force` ni reescribas historial.
10. **Criterio de parada**: al terminar la Fase 9 (o agotar bloqueos), **detente** y entrega el informe final (§8). No inicies mejoras no pedidas ("gold plating").
11. **Pregunta solo si es imprescindible**: ante ambigüedad no crítica, elige la opción más simple coherente con el informe y regístrala en `docs/DECISIONES.md`.
12. **Seguridad**: nunca imprimas ni commitees secretos; `.env` en `.gitignore`; valida toda entrada; consultas parametrizadas (JPA); sin SQL concatenado.

## 4. MODELO DE DATOS OBJETIVO (SQL Server, alineado al diccionario del informe)

Usa estos nombres (PascalCase de tabla, camelCase de columna como en el informe; ids `INT IDENTITY`, salvo indicación):

- **Mesa**(idMesa PK, numero UNIQUE, nombre, capacidad INT NOT NULL, estado CHECK IN ('LIBRE','OCUPADA','EN_COBRANZA'), atendidoPor FK→Usuario NULL)
- **Usuario**(idUsuario PK, nombre, email UNIQUE, clave [BCrypt], rol CHECK IN ('ADMINISTRADOR','CAJERO','MOZO'), activo BIT)
- **Producto**(idProducto PK, nombre, precio DECIMAL(10,2), disponible BIT, categoria CHECK IN ('Entrada','Segundo','Bebidas','Postre','Ceviches',…))
- **Insumo**(idInsumo PK, nombreInsumo, stockActual DECIMAL(12,3) ≥0, stockMinimo DECIMAL(12,3), unidadMedida CHECK IN ('g','kg','unidad','ml','l'), costoUnitario DECIMAL(10,4))
- **Receta**(idReceta PK, idProducto FK, idInsumo FK, cantidadRequerida DECIMAL(12,3) >0, UNIQUE(idProducto,idInsumo))
- **Pedido**(idPedido PK, idMesa FK, idUsuario FK, fechaHora DATETIME2, estado CHECK IN ('ABIERTO','ENVIADO_COCINA','EN_COBRANZA','PAGADO','ANULADO'), total DECIMAL(10,2))
- **DetallePedido**(idDetalle PK, idPedido FK, idProducto FK, cantidad INT >0, precioUnitario, notasEspeciales NVARCHAR(250) NULL, estadoCocina CHECK IN ('PENDIENTE','EN_PREPARACION','LISTO','ENTREGADO'))
- **ComprobantePago**(idComprobante PK, idPedido FK, tipoComprobante CHECK IN ('TICKET','BOLETA','FACTURA'), serieCorrelativo UNIQUE, documentoCliente (DNI 8 / RUC 11 con CHECK), montoTotal, igv, subtotal, metodoPago CHECK IN ('EFECTIVO','YAPE','PLIN','TARJETA'), montoRecibido, vuelto, xmlUbl NVARCHAR(MAX) NULL, estado ('EMITIDO','ANULADO'), idTurno FK)
- **SerieComprobante**(tipo PK, serie, ultimoCorrelativo) — incremento atómico (`UPDLOCK, HOLDLOCK`) para evitar duplicados bajo concurrencia.
- **TurnoCaja**(idTurno PK, idUsuario FK, fechaApertura, montoApertura, fechaCierre NULL, montoEsperado, montoContado NULL, diferencia NULL, estado ('ABIERTO','CERRADO'))
- **MovimientoInventario**(idMov PK, idInsumo FK, idPedido FK NULL, tipo ('VENTA','ANULACION','AJUSTE','COMPRA'), cantidad, fecha) — auditoría del descuento.

**Regla de negocio central**: al **confirmar el pago** (transacción única `@Transactional`): validar stock de insumos por receta → descontar insumos → registrar `MovimientoInventario` → generar comprobante (serie/correlativo + XML UBL) → marcar pedido PAGADO → liberar mesa. Cualquier falla hace **rollback total**. Al **anular**: revertir insumos (movimiento `ANULACION`) y marcar comprobante ANULADO (solo ADMINISTRADOR). Un producto sin receta se vende sin descuento de insumos (registrar warning, no error).

## 5. FASES, ENTREGABLES Y "GATES" (no avances sin pasar el gate)

### Fase 0 — Auditoría y plan
- Lee `README.md`, `context.md`, `package.json`, `src/**`, `supabase_*.sql`, `docs/**` (solo lo necesario). Crea `PLAN_MIGRACION.md`, `PROGRESO.md`, `DECISIONES.md`, `BLOQUEOS.md` (vacío).
- **Gate**: los 4 archivos existen y el plan lista las 9 fases con criterios medibles.

### Fase 1 — Infraestructura Docker + SQL Server
- `docker-compose.yml` (servicio `sqlserver` con `ACCEPT_EULA=Y`, `MSSQL_SA_PASSWORD` desde `.env`, puerto 1433, volumen, healthcheck con `sqlcmd`), servicio `backend` y `frontend` opcionales (perfiles).
- Script/Job `db-init` que cree la BD `cevicheria` si no existe (idempotente).
- `.env.example` con todas las variables.
- **Gate**: `docker compose up -d sqlserver` → healthy; `sqlcmd` conecta y lista la BD. Documenta el comando exacto usado.

### Fase 2 — Esquema y datos (Flyway)
- `backend/src/main/resources/db/migration/V1__schema.sql` (todas las tablas de §4, PK/FK/CHECK/índices) y `V2__initial_data.sql` (22 mesas con capacidad 4, usuarios demo [admin/cajero/mozo con hash BCrypt], ≥20 productos de cevichería, ≥15 insumos, recetas coherentes para **todos** los platos, series de comprobante).
- Copia/expón como `docs/recursos/sql/schema.sql` e `initial_data.sql` (B13) — Anexo 4 del informe.
- **Gate**: arranque limpio aplica migraciones sin error; `SELECT COUNT(*) FROM Mesa` = 22; suma de capacidades = 88.

### Fase 3 — Backend núcleo (Spring Boot)
- Proyecto `backend/` (Maven). Paquetes: `config, security, domain, repository, service, web, dto, exception, ubl, ws`.
- Auth JWT + RBAC (B5). Manejo global de errores (`@RestControllerAdvice`, formato RFC 7807). Validaciones. Logging sin datos sensibles.
- CRUD: usuarios (solo ADMIN), productos, insumos, recetas, mesas (alta/baja ADMIN).
- **Gate**: `mvn clean verify` en verde; Swagger UI accesible; login devuelve JWT y endpoints respetan roles (probado con tests de seguridad).

### Fase 4 — Ventas, cocina, pagos, caja, UBL
- Flujo: abrir mesa → crear/editar pedido (notas) → **enviar a cocina** → KDS cambia estados → solicitar cobranza (mesa EN_COBRANZA) → pagar (B2) → comprobante.
- Efectivo calcula **vuelto**; rechaza `montoRecibido < total`.
- Series/correlativos atómicos (B4). Generador **UBL 2.1** (`ubl/UblInvoiceBuilder`) con namespaces oficiales (cbc/cac), IGV 18 % (base = total/1.18), validado contra estructura XML esperada con test (no se envía a SUNAT).
- Turnos de caja: abrir (obligatorio para cobrar), cerrar con arqueo (esperado = apertura + efectivo cobrado − anulados; diferencia). Solo CAJERO/ADMIN.
- WebSocket: topics `/topic/mesas` y `/topic/cocina`.
- Reportes: ventas por día/tipo/método, top productos, insumos críticos (B10), historial con filtros (B9).
- **Gate**: tests de servicio + integración de los flujos feliz y de error (stock insuficiente, rollback, doble pago, anulación, correlativo concurrente con 50 hilos sin duplicados).

### Fase 5 — Adaptación del Frontend React
- Crea `src/services/api.ts` (fetch + interceptor JWT + manejo 401) y `src/services/ws.ts`. Sustituye `db.ts`/`supabase.ts`. Actualiza `useAuth` a JWT y roles nuevos.
- Nuevas/ajustadas pantallas: selector de método de pago + vuelto; apertura/cierre de turno (arqueo); estados de mesa con EN_COBRANZA; notas por plato; **pantalla Cocina** (`/cocina`, rol MOZO/ADMIN/COCINA-vista); inventario de **insumos y recetas** (ADMIN); tarjeta "Alertas de Stock" sobre insumos; historial con filtro por método de pago; botón "Descargar XML UBL".
- Mantén nombres de menú del informe: "Punto de Venta", "Historial / Ventas", "Inventario / Platos", "Gestión de Personal".
- **Gate**: `npm run build` y `npm run lint` sin errores; recorrido manual de los 7 flujos de §3.3 del informe funcionando contra el backend en Docker.

### Fase 6 — Pruebas (Plan, Integración, Carga)
- `docs/pruebas/PLAN_DE_PRUEBAS.md`: alcance, estrategia, entorno, criterios de entrada/salida, riesgos.
- `docs/pruebas/MATRIZ_CASOS_DE_PRUEBA.md`: ≥40 casos (ID, módulo, precondición, pasos, resultado esperado, resultado obtenido, estado) cubriendo login, toma de comandas, descuento por receta, pagos, vuelto, arqueo, UBL, roles, anulación.
- **Prueba de integración** (alcance #8): suite `*IT` con **Testcontainers SQL Server** que ejecuta el flujo completo end-to-end vía HTTP (MockMvc/RestAssured).
- **Carga**: script k6 `tests/load/pos.js` (≥200 req/min sostenidos, p95 < 1.2 s) y reporte `docs/pruebas/REPORTE_CARGA.md` con resultados **reales medidos** (si no puedes ejecutarlo, escribe "NO EJECUTADO" — jamás inventes métricas).
- `docs/pruebas/MATRIZ_TRAZABILIDAD.md`: Objetivo SMART/Brecha → Requisito → Caso de prueba → Estado.
- **Gate**: `mvn verify` verde con cobertura de servicios críticos ≥ 70 % (JaCoCo); matriz con estados reales.

### Fase 7 — Integración Continua y entrega
- `.github/workflows/ci.yml`: jobs `backend` (JDK 21, `mvn verify`, servicio/Testcontainers), `frontend` (Node LTS, `npm ci`, lint, build), artefactos de reportes JaCoCo/Surefire; cache de Maven/npm; falla si los tests fallan.
- `docs/gestion/PLAN_INTEGRACION_CONTINUA.md`: estrategia de ramas, triggers, quality gates, despliegue (Docker images), rollback.
- `Dockerfile` backend (multi-stage, usuario no root) y frontend (Nginx).
- **Gate**: workflow YAML válido (`actionlint` si está disponible) y comandos del pipeline ejecutados localmente con éxito.

### Fase 8 — Gestión ágil y documentación (alcance #2, #4, #5, #3)
- `docs/gestion/HISTORIAS_DE_USUARIO.md`: ≥25 historias formato "Como <rol> quiero <acción> para <beneficio>", criterios de aceptación Gherkin, prioridad MoSCoW, puntos de historia, épica y sprint.
- `docs/gestion/BACKLOG_Y_SPRINTS.md`: 5 sprints (10 semanas) alineados a los **5 hitos** del informe (semanas 2, 4, 6, 8, 10), Definition of Ready/Done, ceremonias, velocidad.
- `docs/gestion/HITOS_ENTREGABLES.md`: tabla hito → entregables → fecha → responsable → criterio de aceptación → evidencia.
- Diagramas `.drawio` en `docs/diagramas/`: casos de uso, clases, actividades (venta+inventario), ER SQL Server, arquitectura/despliegue Docker. Mantén Mermaid como respaldo.
- `README.md` actualizado (estructura nueva, comandos Docker/Maven/npm, usuarios demo, .env, `.env.local`).
- Mueve a `legacy/` el código Supabase solo después de pasar el gate de Fase 5.
- **Gate**: cada documento existe, sin placeholders tipo "TODO"/"Lorem", y enlaces internos válidos.

### Fase 9 — Watson Assistant (alcance #9) y cierre
- Integra un **widget de Watson Assistant** (IBM watsonx Assistant web chat) en el frontend, cargado por variables `VITE_WATSON_INTEGRATION_ID`, `VITE_WATSON_REGION`, `VITE_WATSON_SERVICE_INSTANCE_ID`; si faltan, el widget **no se carga** y la app funciona normal (degradación elegante).
- Entrega `docs/recursos/WATSON_ASSISTANT.md` con: intents sugeridos (consultar stock, estado de mesa, horario pico, cómo anular, métodos de pago), ejemplos de utterances (≥10 por intent), entidades, diálogo y pasos para importar el skill/actions (archivo `docs/recursos/watson/actions.json` de ejemplo válido). No incluyas claves reales.
- Opcional si hay tiempo: endpoint `POST /api/asistente/consulta` (solo lectura) que Watson pueda invocar vía webhook, protegido por API key.
- Ejecuta la **verificación final** (§7) y entrega el informe (§8). **Detente.**

## 6. REQUISITOS TRANSVERSALES

### 6.1 API (resumen mínimo; formaliza en OpenAPI)
`POST /api/auth/login` · `GET/POST/PUT/DELETE /api/{usuarios|productos|insumos|recetas|mesas}` · `POST /api/pedidos` · `POST /api/pedidos/{id}/enviar-cocina` · `PATCH /api/cocina/detalles/{id}/estado` · `POST /api/pedidos/{id}/pagar` · `POST /api/comprobantes/{id}/anular` · `GET /api/comprobantes?fecha&tipo&metodoPago&estado` · `GET /api/comprobantes/{id}/xml` · `POST /api/turnos/abrir` · `POST /api/turnos/cerrar` · `GET /api/reportes/…` · `GET /api/insumos/alertas`.

### 6.2 Archivos exigidos por el informe (§3.2.3)
`schema.sql`, `initial_data.sql`, `.env` (+ `.env.example`), `docker-compose.yml`, configuración de despliegue (`vercel.json` se conserva para el frontend si aplica; documenta el despliegue del backend).

### 6.3 Concurrencia e integridad
Transacciones `READ COMMITTED SNAPSHOT` o locks explícitos en descuento de insumos; versionado optimista (`@Version`) en `Insumo`; sin stock negativo (CHECK + validación).

### 6.4 Rendimiento
Índices en FK y columnas de filtro (`fechaHora`, `metodoPago`, `estado`); paginación en historial (`page,size`); evita N+1 (`@EntityGraph`/fetch join).

### 6.5 Accesibilidad/UX
Conserva el estilo visual actual; botones táctiles ≥44 px; mensajes de error claros en español.

### 6.6 Idioma
Código en inglés o español **consistente con el dominio del informe** (entidades en español); documentación y mensajes de UI en español.

### 6.7 Datos de demostración
Credenciales demo documentadas **solo** en README (marcadas como demo): `admin@elpuerto.com`, `cajero@elpuerto.com`, `mozo@elpuerto.com`.

### 6.8 Capturas de pantalla
No generes imágenes falsas. Deja el sistema listo (datos semilla + ruta) para que se tomen las 7 capturas del informe §3.3; documenta en `docs/recursos/GUIA_CAPTURAS.md` la ruta, usuario y estado de datos necesarios para cada una.

### 6.9 Honestidad de resultados
Prohibido afirmar métricas (reducción del 40 %, 75 % de mermas, 0 % de errores) como logradas. Documéntalas como **objetivos** y entrega instrumentación (reportes de tiempo de atención por pedido: `fechaHora` creado → pagado) para medirlas.

### 6.10 Variables de entorno
Backend: `MSSQL_SA_PASSWORD`, `DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION_MIN`, `CORS_ORIGINS`. Frontend: `VITE_API_URL`, `VITE_WS_URL`, variables Watson. Unifica y explica `.env` vs `.env.local`.

## 7. VERIFICACIÓN FINAL (checklist obligatoria; ejecútala y registra salida real)

1. `docker compose down -v && docker compose up -d` → SQL Server healthy, Flyway aplica V1/V2.
2. `mvn clean verify` → 0 fallos; reporte JaCoCo generado.
3. `npm ci && npm run lint && npm run build` → 0 errores.
4. Smoke E2E manual/scripted: login cajero → abrir turno → mesa → pedido con nota → cocina LISTO → cobrar EFECTIVO con vuelto → comprobante `B001-########` + XML UBL → insumos descontados por receta → anular (admin) revierte insumos → cerrar turno con arqueo.
5. Roles: MOZO no accede a `/usuarios`, inventario ni anulación; CAJERO no gestiona usuarios.
6. Concurrencia: 50 pagos simultáneos → correlativos sin duplicados.
7. Todas las brechas **B1–B14** marcadas con evidencia (archivo/test/comando).
8. Búsqueda de residuos: `grep -rn "supabase" src/` solo en `legacy/`; sin secretos en el repo (`git grep -nE "password|secret|apikey" -- ':!*.md'` revisado).
9. Todos los documentos de §5 Fase 6–9 presentes y sin placeholders.

## 8. FORMATO DE ENTREGA FINAL

Responde con:
1. **Resumen ejecutivo** (≤10 líneas).
2. **Tabla de brechas B1–B14**: estado (✅ cumplida / ⚠️ parcial / ❌ bloqueada) + evidencia.
3. **Árbol de archivos creados/modificados** (resumido).
4. **Comandos para levantar todo** (Docker, backend, frontend) y usuarios demo.
5. **Resultados reales** de la verificación §7 (pegar salidas clave).
6. **Contenido de `BLOQUEOS.md`** y decisiones de `DECISIONES.md`.
7. **Ajustes recomendados al informe .docx** para que coincida 100 % con lo implementado.
8. **Pasos manuales pendientes** (capturas, credenciales Watson, SDK .NET si faltó).

## 9. PRIMERA ACCIÓN

Ejecuta **solo la Fase 0** ahora. Al terminar, muestra el contenido de `PLAN_MIGRACION.md` y continúa con la Fase 1 sin esperar confirmación, respetando los gates y las reglas anti-bucle de §3.
