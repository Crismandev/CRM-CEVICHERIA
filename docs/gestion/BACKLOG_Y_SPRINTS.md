# Planificación de Sprints y Gestión del Backlog
## Sistema POS Web - Cevichería "El Puerto Cevichero" (EFSRT III - Cibertec)

Este documento detalla la estructura ágil bajo **Scrum**, organizada en 5 Sprints de 2 semanas de duración (10 semanas en total), alineados rigurosamente con los 5 Hitos de Entrega del informe oficial.

---

## 1. Definiciones de Calidad Ágil

### 1.1 Definition of Ready (DoR) - Criterios de Preparación
Para que una Historia de Usuario ingrese al Sprint Backlog debe cumplir:
1. **Claridad del Negocio:** Título formal en formato "Como <rol>, quiero <acción>, para <beneficio>".
2. **Criterios de Aceptación:** Especificados en lenguaje Gherkin (Dado / Cuando / Entonces).
3. **Prioridad y Estimación:** Clasificada según MoSCoW y estimada en Story Points (Fibonacci) por el equipo de desarrollo.
4. **Independencia:** Sin dependencias técnicas bloqueantes no resueltas.
5. **Valor Comprobable:** Debe generar un incremento de producto potencialmente entregable.

### 1.2 Definition of Done (DoD) - Criterios de Finalización
Para que una Historia de Usuario se considere terminada (Done) debe cumplir:
1. **Código Fuente:** Desarrollado bajo los estándares de arquitectura por capas (Controller → Service → Repository).
2. **Control de Versiones:** Commits atómicos siguiendo Conventional Commits en su respectiva rama feature.
3. **Pruebas Unitarias:** Creadas con JUnit 5 / Mockito con cobertura ≥ 70% verificada en JaCoCo.
4. **Pruebas de Integración:** Verificadas contra la base de datos SQL Server 2022.
5. **Compilación y Lint:** `npm run build` y `npm run lint` limpios (0 errores) para frontend; `mvn verify` en verde para backend.
6. **Revisión de Código:** Aprobación en Pull Request y paso de los quality gates del pipeline CI/CD en GitHub Actions.
7. **Documentación:** Actualizada en el repositorio (API docs / README / guías).

---

## 2. Parámetros del Equipo y Velocidad

- **Duración del Sprint:** 2 semanas (10 días laborables).
- **Ceremonias Scrum:**
  - *Sprint Planning:* Inicio del Sprint (2 horas).
  - *Daily Standup:* Diario, 15 minutos (¿Qué hice ayer? ¿Qué haré hoy? ¿Qué impedimentos tengo?).
  - *Sprint Review:* Último día del Sprint, demostración del incremento al Product Owner (1 hora).
  - *Sprint Retrospective:* Cierre del Sprint, análisis de mejora continua (45 minutos).
- **Capacidad del Equipo:** 1 Tech Lead / Full Stack + 1 QA / DevOps + 1 Product Owner / Stakeholder.
- **Velocidad Promedio Planificada:** 15 a 18 Story Points por Sprint (Total estimado: ~80 SP).

---

## 3. Planificación de los 5 Sprints (Alineada a los 5 Hitos)

```mermaid
gantt
    title Cronograma de 5 Sprints (10 Semanas) - El Puerto Cevichero
    dateFormat  YYYY-MM-DD
    section Sprint 1
    Fundamentos, DB & Auth (Hito 1)   :done, s1, 2026-08-17, 2026-08-28
    section Sprint 2
    Salón, 22 Mesas & Comandas (Hito 2) :done, s2, 2026-08-31, 2026-09-11
    section Sprint 3
    Cocina KDS & Turnos de Caja (Hito 3) :done, s3, 2026-09-14, 2026-09-25
    section Sprint 4
    Pagos, Facturación UBL & Recetas (Hito 4) :done, s4, 2026-09-28, 2026-10-09
    section Sprint 5
    Reportes, Watson & Cierre (Hito 5)  :done, s5, 2026-10-12, 2026-10-23
```

---

### Sprint 1 (Semanas 1 y 2) — Hito 1: Fundamentos de Arquitectura, SQL Server y Auth
- **Objetivo del Sprint:** Disponer de la infraestructura Docker, base de datos SQL Server 2022 migrada con Flyway y autenticación JWT con control de acceso RBAC.
- **Historias de Usuario:**
  - `US-01`: Inicio de Sesión Seguro con JWT (3 SP)
  - `US-02`: Control de Acceso Basado en Roles RBAC (5 SP)
  - `US-03`: Cierre de Sesión Seguro (1 SP)
  - Configuración inicial de infraestructura Docker y Flyway (5 SP)
- **Story Points del Sprint:** 14 SP
- **Entregable del Hito 1:** Repositorio con Docker Compose funcional, base de datos inicializada y backend emitiendo JWTs por rol.

---

### Sprint 2 (Semanas 3 y 4) — Hito 2: Salón, Mesas y Toma de Comandas
- **Objetivo del Sprint:** Implementar el módulo de salón con las 22 mesas / 88 comensales, gestión de estados y toma de pedidos con notas de preparación.
- **Historias de Usuario:**
  - `US-04`: Visualización de las 22 Mesas del Salón (3 SP)
  - `US-05`: Apertura y Asignación de Mesa Ocupada (2 SP)
  - `US-06`: Filtrado de Mesas por Estado (2 SP)
  - `US-07`: Liberación Manual de Mesa (2 SP)
  - `US-08`: Selección de Platos para la Comanda (3 SP)
  - `US-09`: Registro de Notas Especiales de Preparación (3 SP)
- **Story Points del Sprint:** 15 SP
- **Entregable del Hito 2:** Interfaz gráfica del POS operativa para mozos y administradores con apertura de mesas y comanda con notas.

---

### Sprint 3 (Semanas 5 y 6) — Hito 3: Monitor de Cocina (KDS) y Arqueo de Caja
- **Objetivo del Sprint:** Conectar el flujo de comandas hacia la pantalla de cocina y establecer el ciclo obligatorio de apertura y arqueo de turnos de caja.
- **Historias de Usuario:**
  - `US-10`: Envío de Comanda a Cocina (3 SP)
  - `US-11`: Visualización en Pantalla de Cocina (KDS) (5 SP)
  - `US-12`: Actualización de Estados de Preparación (3 SP)
  - `US-13`: Apertura de Turno de Caja Obligatoria (5 SP)
  - `US-14`: Bloqueo de Cobro sin Turno de Caja Abierto (2 SP)
  - `US-15`: Cierre de Turno y Arqueo Comparativo (5 SP)
- **Story Points del Sprint:** 23 SP
- **Entregable del Hito 3:** Pantalla de cocina `/cocina` en tiempo real y módulo de arqueo y cierre de caja con cálculo de diferencias.

---

### Sprint 4 (Semanas 7 y 8) — Hito 4: Facturación UBL 2.1 y Descuento Atómico de Insumos
- **Objetivo del Sprint:** Garantizar la transacción ACID de cobro multimetodo, emisión de Boleta/Factura con serie única, XML UBL 2.1 y descuento por receta.
- **Historias de Usuario:**
  - `US-16`: Cobro en Efectivo con Cálculo de Vuelto (3 SP)
  - `US-17`: Cobro por Billeteras Digitales (Yape / Plin) (2 SP)
  - `US-18`: Cobro con Tarjeta de Débito/Crédito (2 SP)
  - `US-19`: Emisión con Correlativo Atómico (5 SP)
  - `US-20`: Generación y Descarga de XML UBL 2.1 SUNAT (5 SP)
  - `US-21`: Anulación de Comprobante por Administrador (3 SP)
  - `US-22`: Descuento Atómico de Insumos por Receta (5 SP)
  - `US-23`: Bloqueo por Stock Insuficiente y Rollback (3 SP)
  - `US-24`: Reversión de Insumos en Anulación (3 SP)
- **Story Points del Sprint:** 31 SP
- **Entregable del Hito 4:** Motor transaccional completo con facturación electrónica UBL 2.1, auditoría de almacén y rollback probado.

---

### Sprint 5 (Semanas 9 y 10) — Hito 5: Reportes, Watson Assistant, QA y Cierre
- **Objetivo del Sprint:** Integrar el asistente conversacional Watson, filtros avanzados en historial, suite de integración end-to-end y pipeline CI/CD.
- **Historias de Usuario:**
  - `US-25`: Alertas de Stock Mínimo de Insumos (3 SP)
  - `US-26`: Filtros Multidimensionales en Historial de Ventas (3 SP)
  - Integración Widget y Skill Watson Assistant (5 SP)
  - Pipeline GitHub Actions y Dockerfiles multi-stage (5 SP)
  - Herramienta Consola Visual .NET para exportación CSV (3 SP)
- **Story Points del Sprint:** 19 SP
- **Entregable del Hito 5:** Sistema POS 100% terminado, verificado con pruebas end-to-end, documentado y listo para sustentación final EFSRT III.
