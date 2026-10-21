# PLAN DE MIGRACIÓN Y CIERRE DE BRECHAS FUNCIONALES
## Sistema POS Web - Cevichería "El Puerto Cevichero" (EFSRT III - CIBERTEC)

---

### 1. Resumen Ejecutivo y Objetivos
Este documento define la hoja de ruta técnica y metodológica para migrar el sistema POS web actual (desarrollado con React 19 + Supabase / PostgreSQL) hacia una arquitectura corporativa basada en **Java 21 con Spring Boot 3.x** y base de datos relacional **Microsoft SQL Server 2022** desplegada sobre contenedores **Docker**. Asimismo, formaliza el cierre de las 14 brechas funcionales detectadas respecto al documento oficial `INFORME_PROYECTO_EFSRT_AVANCE_2.docx` y el cumplimiento de los 9 pilares del alcance formativo (Scrum, Historias de Usuario, Hitos, Planes de Pruebas, CI/CD, draw.io, Visual .NET, Java y Watson Assistant).

---

### 2. Matriz de Brechas Funcionales (B1 a B14)
| ID | Brecha Detectada | Estado Inicial | Estado Objetivo Requerido |
|---|---|---|---|
| **B1** | Control de Stock sin Insumos | Descuento directo sobre tabla `productos`. | Modelado de `Insumo` y `Receta`. Descuento transaccional por porción al confirmar pago. Auditoría en `MovimientoInventario`. |
| **B2** | Métodos de Pago Ausentes | Solo registra tipo comprobante y monto. | Registro de `metodoPago` (EFECTIVO, YAPE, PLIN, TARJETA), cálculo de vuelto en efectivo y validación de `montoRecibido`. |
| **B3** | Control de Caja Inexistente | No existe ciclo de turno ni caja física. | Módulo de `TurnoCaja` con estados ABIERTO/CERRADO, apertura de saldo base, arqueo ciego/esperado y cálculo de descuadre. |
| **B4** | Estándar Fiscal UBL 2.1 | Sin series ni XML fiscal. | `SerieComprobante` atómica (B001, F001, T001) y generador DOM XML UBL 2.1 (Invoice/Boleta) con namespaces SUNAT (cbc/cac). |
| **B5** | Roles RBAC Incompletos | Solo roles `admin` y `mesero`. | Roles formalizados: `ADMINISTRADOR`, `CAJERO` y `MOZO` con segregación de accesos vía Spring Security y UI. |
| **B6** | Topología de Salón Limitada | 8 mesas genéricas (libre/ocupada). | 22 mesas sembradas con capacidad 4 c/u (88 comensales), estados `LIBRE`, `OCUPADA`, `EN_COBRANZA` y asignación de mozo. |
| **B7** | Sin Módulo de Cocina (KDS) | Los pedidos se cobran inmediatamente sin pase a comanda. | Pantalla de cocina en tiempo real con ciclo: `PENDIENTE` → `EN_PREPARACION` → `LISTO` → `ENTREGADO`. |
| **B8** | Sin Notas Especiales | Pedidos sin especificaciones culinarias. | Atributo `notasEspeciales` por cada línea de detalle de pedido (ej. "sin cebolla", "ají aparte"). |
| **B9** | Filtros de Historial Básicos | Solo fecha y estado de orden. | Filtros multidimensionales: rango de fechas, tipo de comprobante, método de pago y estado de liquidación. |
| **B10** | Alertas de Stock Inadecuadas | Alerta disparada sobre productos finales `<= 5`. | Monitoreo en tiempo real sobre materia prima pesquera: `stockActual <= stockMinimo` en la entidad `Insumo`. |
| **B11** | Ausencia de Pruebas Formales | Sin tests automatizados ni matriz. | Matriz con ≥40 casos de prueba, suite de integración con Testcontainers y script de carga k6 (≥200 req/min, p95 < 1.2s). |
| **B12** | Sin Chatbot de Asistencia | No cuenta con asistente conversacional. | Integración de widget IBM Watson Assistant en UI y entrega de skill estructurado `actions.json`. |
| **B13** | Nomenclatura SQL Desalineada | Scripts llamados `supabase_init.sql`. | Unificación oficial a `schema.sql` e `initial_data.sql` conforme a la especificación del Anexo 4 del informe. |
| **B14** | Discrepancia en Variables de Entorno | Confusión entre `.env` y `.env.local`. | Estandarización de `.env`, `.env.example` y documentación clara en guía técnica. |

---

### 3. Fases del Proyecto y Criterios de Aceptación (Gates)

#### FASE 0: Auditoría, Plan y Reglas de Control
- **Tareas:**
  1. Revisión minuciosa de la base de código existente (`src/`, scripts SQL, `docs/`).
  2. Creación de artefactos de gobernanza: `PLAN_MIGRACION.md`, `PROGRESO.md`, `DECISIONES.md`, `BLOQUEOS.md`.
- **Criterio de Aceptación (Gate 0):** Los 4 documentos existen en `docs/gestion/`, el plan contiene las 9 fases con criterios verificables y no hay ambigüedades técnicas.

#### FASE 1: Infraestructura Docker y Motor SQL Server
- **Tareas:**
  1. Definición de `docker-compose.yml` para orquestar `mcr.microsoft.com/mssql/server:2022-latest`.
  2. Implementación de comprobación de salud (`healthcheck` vía `sqlcmd`).
  3. Script de aprovisionamiento de base de datos `cevicheria` idempotente.
  4. Creación de archivo `.env.example` con variables de entorno para SQL Server y backend.
- **Criterio de Aceptación (Gate 1):** Contenedor SQL Server inicializado en estado `healthy`; conexión exitosa desde terminal local y base de datos `cevicheria` verificada.

#### FASE 2: Esquema Relacional y Datos Maestros con Flyway
- **Tareas:**
  1. Creación de migración `V1__schema.sql` en backend con las tablas relacionales normalizadas: `Mesa`, `Usuario`, `Producto`, `Insumo`, `Receta`, `Pedido`, `DetallePedido`, `ComprobantePago`, `SerieComprobante`, `TurnoCaja`, `MovimientoInventario`.
  2. Creación de migración `V2__initial_data.sql` con 22 mesas (capacidad 4 c/u), usuarios iniciales con contraseñas BCrypt, catálogo gastronómico completo y recetas parametrizadas.
  3. Generación de copias estáticas en `docs/recursos/sql/schema.sql` e `initial_data.sql`.
- **Criterio de Aceptación (Gate 2):** Aplicación sin fallos de scripts SQL; verificación mediante consulta SQL: `COUNT(*) FROM Mesa = 22`, `SUM(capacidad) = 88` y recetas asociadas a platos.

#### FASE 3: Backend Núcleo (Spring Boot 3.x + Java 21)
- **Tareas:**
  1. Estructuración del proyecto Maven en `backend/` con dependencias: Spring Web, Spring Data JPA, Spring Security, Flyway, MS SQL JDBC, JWT (jjwt), Validation, WebSocket, Lombok, Springdoc OpenAPI.
  2. Capa de Dominio (Entidades JPA), Repositorios, Servicios y Controladores REST.
  3. Implementación de seguridad: Autenticación JWT, Filtro de autorización RBAC (`ADMINISTRADOR`, `CAJERO`, `MOZO`), Hasheo BCrypt.
  4. Manejo global de excepciones (`@RestControllerAdvice`) y DTOs de respuesta estandarizados.
- **Criterio de Aceptación (Gate 3):** `mvn clean compile` y `mvn test` exitosos; login autentica y emite JWT; endpoints protegidos devuelven 403 Forbidden ante roles no autorizados; documentación Swagger UI funcional.

#### FASE 4: Lógica Transaccional de Ventas, Cocina, Pagos y Facturación UBL
- **Tareas:**
  1. Flujo de Pedidos y Comandas: creación de pedidos, asignación de mesa, adición de `notasEspeciales`, envío a cocina.
  2. KDS de Cocina: transición de estados (`PENDIENTE` → `EN_PREPARACION` → `LISTO` → `ENTREGADO`) y emisión WebSocket a salón.
  3. Transacción atómica de Cobro: validación de stock de insumos por receta, descuento en `Insumo`, registro en `MovimientoInventario`, asignación de `SerieComprobante` (con lock concurrente), generación de comprobante, cálculo de vuelto y liberación de mesa.
  4. Módulo de arqueo de caja (`TurnoCaja`): apertura de turno, registro de pagos por método, cierre con balance esperado vs. contado.
  5. Motor UBL 2.1: construcción programática de XML firmado sintéticamente bajo estándares SUNAT (cbc/cac) para boletas y facturas.
- **Criterio de Aceptación (Gate 4):** Suite de pruebas unitarias y transaccionales en verde; prueba de rollback ante stock insuficiente; verificación de estructura XML UBL 2.1 válida.

#### FASE 5: Adaptación Integral del Frontend React
- **Tareas:**
  1. Reemplazo de cliente `supabase` por cliente unificado Axios / Fetch (`src/services/api.ts`) con inyección de Bearer Token.
  2. Cliente de WebSockets / STOMP (`src/services/ws.ts`) para sincronización reactiva de mesas y cocina.
  3. Integración en UI:
     - Selección de método de pago (Efectivo con cálculo dinámico de vuelto, Yape, Plin, Tarjeta).
     - Pantalla KDS de Cocina (`/cocina`) para mozos y cocineros.
     - Indicador de estado de mesa tripartito (`LIBRE`, `OCUPADA`, `EN_COBRANZA`).
     - Módulo de administración de Turno / Arqueo de Caja.
     - Gestión de Insumos y Recetas en módulo de Inventario.
     - Alerta visual de stock crítico sobre insumos de cocina.
- **Criterio de Aceptación (Gate 5):** `npm run build` y `npm run lint` ejecutan sin errores (código de salida 0); recorrido visual completo de los 7 flujos del informe operando contra el backend Spring Boot.

#### FASE 6: Plan, Matriz de Casos de Prueba y Tests de Integración/Carga
- **Tareas:**
  1. Redacción de `docs/pruebas/PLAN_DE_PRUEBAS.md` con estrategia, alcance y criterios de aceptación.
  2. Elaboración de `docs/pruebas/MATRIZ_CASOS_DE_PRUEBA.md` con ≥40 casos de prueba detallados.
  3. Implementación de pruebas de integración end-to-end con **Testcontainers (MS SQL Server)** en el backend.
  4. Diseño de script k6 (`tests/load/pos.js`) para evaluación de concurrencia y redacción de `docs/pruebas/REPORTE_CARGA.md`.
  5. Generación de `docs/pruebas/MATRIZ_TRAZABILIDAD.md` cruzando objetivos SMART, requisitos y pruebas.
- **Criterio de Aceptación (Gate 6):** Pruebas de integración automatizadas ejecutadas y aprobadas; cobertura mínima de servicios nucleares reportada por JaCoCo; documentación de calidad 100% libre de placeholders.

#### FASE 7: Automatización CI/CD y Empaquetamiento Docker
- **Tareas:**
  1. Creación de pipeline `.github/workflows/ci.yml` con etapas de validación para Backend (Java 21, Maven, JaCoCo) y Frontend (Node, Vite build, Lint).
  2. Creación de `backend/Dockerfile` optimizado (multi-stage build con OpenJDK 21 distroless/alpine).
  3. Creación de `Dockerfile` para Frontend (Nginx alpine con reverse proxy o SPA routing).
  4. Documento `docs/gestion/PLAN_INTEGRACION_CONTINUA.md` con lineamientos de branches y despliegue.
- **Criterio de Aceptación (Gate 7):** Pipeline CI validado sintácticamente; imágenes Docker construyen limpiamente y ejecutan de forma autónoma.

#### FASE 8: Gestión Ágil, Documentación y Diagramas Draw.io
- **Tareas:**
  1. `docs/gestion/HISTORIAS_DE_USUARIO.md`: ≥25 historias de usuario con criterios Gherkin y priorización MoSCoW.
  2. `docs/gestion/BACKLOG_Y_SPRINTS.md`: desglose de 5 Sprints (10 semanas) alineados a los hitos oficiales.
  3. `docs/gestion/HITOS_ENTREGABLES.md`: matriz de trazabilidad de los 5 hitos del informe.
  4. Diagramas `.drawio` en `docs/diagramas/`: Casos de Uso, Clases, Actividades, Entidad-Relación y Arquitectura.
  5. Módulo utilitario de reportería .NET en `tools/reportes-dotnet/` para cumplimiento de requerimientos curriculares.
  6. Actualización completa de `README.md`.
- **Criterio de Aceptación (Gate 8):** Todos los documentos y diagramas referenciados existen, son navegables y cumplen la norma institucional.

#### FASE 9: Asistente Watson, Verificación E2E y Cierre
- **Tareas:**
  1. Integración de componente de chat IBM Watson Assistant con fallback silencioso si faltan tokens.
  2. Entrega de especificación conversacional `docs/recursos/WATSON_ASSISTANT.md` y archivo `docs/recursos/watson/actions.json`.
  3. Elaboración de `docs/recursos/GUIA_CAPTURAS.md` con los pasos e instrucciones para las 7 capturas de pantalla del informe.
  4. Ejecución del checklist de verificación final (§7 del prompt maestro).
  5. Generación del reporte de entrega final (§8 del prompt maestro).
- **Criterio de Aceptación (Gate 9):** Verificación integral superada, 0 errores en consola, entrega completa y detención determinista del agente.
