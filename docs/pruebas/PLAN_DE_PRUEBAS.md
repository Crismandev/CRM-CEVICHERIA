# Plan Maestro de Pruebas de Software (QA & Testing)
## Sistema POS Web - Cevichería "El Puerto Cevichero" (EFSRT III - Cibertec)

---

## 1. Identificador y Propósito del Documento
- **Código:** PLN-QA-POS-2026-01
- **Versión:** 1.0.0
- **Fecha:** Octubre 2026
- **Propósito:** Definir el alcance, estrategia, tipos de pruebas, criterios de aceptación, herramientas y entornos de ejecución para validar la calidad funcional, la robustez transaccional y el rendimiento del sistema POS de "El Puerto Cevichero", asegurando el cumplimiento estricto del informe oficial y el cierre de las 14 brechas detectadas.

---

## 2. Alcance de las Pruebas

### 2.1 Módulos en Alcance (In Scope)
1. **Seguridad y Control de Acceso (RBAC):**
   - Autenticación mediante tokens JWT firmados (HS256).
   - Control de acceso por rol (`ADMINISTRADOR`, `CAJERO`, `MOZO`) con anotaciones `@PreAuthorize`.
   - Protección contra inyecciones SQL (Spring Data JPA) y validación de beans (Jakarta Validation).
2. **Gestión de Salón y Mesas:**
   - Visualización y cambio de estados de las 22 mesas (`LIBRE`, `OCUPADA`, `EN_COBRANZA`).
   - Capacidad fija de 88 comensales (4 personas por mesa).
3. **Punto de Venta y Comandas:**
   - Apertura de pedido, asignación de mesa y mozo.
   - Detalle de comanda con notas especiales de preparación por plato (ej. "sin picante", "con cancha extra").
4. **Monitor de Cocina (KDS):**
   - Flujo de estados de preparación en tiempo real: `PENDIENTE` → `EN_PREPARACION` → `LISTO` → `ENTREGADO`.
5. **Caja y Turnos (Arqueo):**
   - Apertura obligatoria de turno con fondo inicial en efectivo.
   - Cierre de turno y cálculo automático de arqueo: `montoEsperado` vs `montoContado` y `diferencia` (faltante o sobrante).
6. **Facturación Electrónica y Normativa UBL 2.1:**
   - Generación atómica y correlativa de series (`B001-xxxxxxxx`, `F001-xxxxxxxx`, `T001-xxxxxxxx`).
   - Métodos de pago: Efectivo (con cálculo de vuelto), Yape, Plin y Tarjeta.
   - Construcción de XML UBL 2.1 (`Invoice` y `Boleta`) con namespaces oficiales OASIS/SUNAT y cálculo de IGV (18%).
7. **Control de Inventario y Descuento Atómico:**
   - Descuento automático de stock de insumos según recetas asociadas en transacción ACID.
   - Auditoría en tabla `MovimientoInventario`.
   - Bloqueo de stock negativo y reversión automática en anulación de comprobante.
   - Alertas tempranas cuando `stockActual <= stockMinimo`.

### 2.2 Fuera de Alcance (Out of Scope)
- Envío directo de comprobantes al Web Service de SUNAT en ambiente de producción (se valida la generación del XML UBL 2.1 sintáctico conforme a la especificación).
- Pasarelas bancarias externas con cobro real a tarjetas de crédito (se simula la confirmación POS de terminal de pago físico).

---

## 3. Estrategia y Niveles de Prueba

```mermaid
graph TD
    A[Niveles de Prueba] --> B[Pruebas Unitarias - JUnit 5 / Mockito]
    A --> C[Pruebas de Integración - Spring Boot Test / Testcontainers SQL Server]
    A --> D[Pruebas End-to-End Funcionales - REST API & Frontend React]
    A --> E[Pruebas de Rendimiento y Carga - k6]
    A --> F[Pruebas de Seguridad - JWT & RBAC]
```

### 3.1 Pruebas Unitarias (L1)
- **Herramientas:** JUnit 5, Mockito.
- **Enfoque:** Aislar la lógica de negocio pura:
  - Generación de JWT y validación de expiración en `JwtTokenProviderTest`.
  - Construcción y validación estructural del XML UBL 2.1 en `UblInvoiceBuilderTest`.
  - Simulación de validaciones de stock, cálculo de vuelto y rollback transaccional en `VentaServiceTest`.
- **Criterio de Cobertura:** Cobertura de líneas superior al 70% en servicios de negocio críticos mediante JaCoCo.

### 3.2 Pruebas de Integración (L2)
- **Herramientas:** Spring Boot Test, Testcontainers Microsoft SQL Server 2022, MockMvc.
- **Enfoque:** Validar la persistencia real, triggers, bloqueos transaccionales (`UPDLOCK`, `HOLDLOCK`), migraciones Flyway y la integridad referencial en SQL Server.

### 3.3 Pruebas de Carga y Concurrencia (L3)
- **Herramientas:** k6 / scripts HTTP concurrentes.
- **Objetivo del Informe:** Demostrar una capacidad sostenida de ≥ 200 req/min con un tiempo de respuesta percentil 95 (p95) < 1.2 segundos y 0% de errores de concurrencia en la asignación de correlativos de comprobantes.

---

## 4. Entorno de Pruebas

| Parámetro | Configuración de Pruebas |
|---|---|
| **Sistema Operativo** | Linux x86_64 / Docker Container Environment |
| **Motor de Base de Datos** | Microsoft SQL Server 2022 (`mcr.microsoft.com/mssql/server:2022-latest`) |
| **Puerto DB** | Host: 14335, Contenedor: 1433 |
| **Servidor de Aplicaciones** | Java 21 LTS / Spring Boot 3.3.4 (Embedded Tomcat 10) |
| **Cliente Web** | Google Chrome / Chromium headless, React 19 SPA (Vite) |
| **Herramienta de Carga** | k6 v0.49+ / JMeter |

---

## 5. Criterios de Entrada y Salida (Entry & Exit Criteria)

### 5.1 Criterios de Entrada (Entry Criteria)
1. Contenedor de SQL Server 2022 en estado `healthy`.
2. Migraciones Flyway `V1__schema.sql` y `V2__initial_data.sql` aplicadas sin advertencias.
3. Backend Spring Boot compila limpiamente (`mvn compile` exitoso).
4. Frontend React compila sin errores de TypeScript ni lint (`npm run build` y `npm run lint` exitosos).

### 5.2 Criterios de Salida (Exit Criteria)
1. 100% de los casos de prueba de la Matriz ejecutados y clasificados.
2. Cero defectos de severidad Crítica (Bloqueante) abiertos.
3. Cobertura de pruebas unitarias y de integración ≥ 70% medida por JaCoCo.
4. Pipeline de CI/CD en GitHub Actions finalizado con éxito (`build & test` verde).

---

## 6. Gestión de Defectos y Riesgos

| Riesgo Identificado | Probabilidad | Impacto | Estrategia de Mitigación |
|---|---|---|---|
| **Bloqueo o duplicación en correlativos bajo alta concurrencia** | Media | Crítico | Aplicación de lock pesimista SQL Server `WITH (UPDLOCK, HOLDLOCK)` en la entidad `SerieComprobante`. |
| **Venta de plato con insumos insuficientes (Stock negativo)** | Media | Alto | Restricción CHECK en base de datos (`stockActual >= 0`) y validación previa en `@Transactional` con rollback atómico. |
| **Fuga de datos de comensales o personal** | Baja | Alto | Filtrado de contraseñas en DTOs, hashing irreversible con BCrypt (cost factor 10) y tokens JWT efímeros. |
