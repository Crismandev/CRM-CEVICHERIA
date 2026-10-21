# Planeamiento y Control del Proyecto - POS Cevichería

Este documento detalla el plan de trabajo, la asignación de responsabilidades mediante la matriz RACI, la metodología de trabajo Scrum y el cronograma de actividades Gantt del proyecto.

---

## 1. Organización del Equipo y Matriz RACI

El proyecto se gestiona bajo una estructura ágil asignando funciones de acuerdo a la matriz **RACI**:
- **R (Responsible)**: Persona encargada de ejecutar la tarea.
- **A (Accountable)**: Persona responsable de la aprobación final y calidad del entregable.
- **C (Consulted)**: Asesor o especialista a quien se consulta información técnica.
- **I (Informed)**: Persona informada sobre los avances y estado del entregable.

| Entregable / Fase del Proyecto | Scrum Master (Cristhian Mantilla) | Lead Frontend Dev (Christian Porras) | Database Engineer (Cristhofer Herrera) | QA / DevOps (David Antón) |
| :--- | :---: | :---: | :---: | :---: |
| **Diagnóstico Situacional y SEPTE** | **A / R** | C | C | I |
| **Definición de Historias de Usuario** | **A** | **R** | C | I |
| **Diseño E-R y Triggers PostgreSQL** | **A** | C | **R** | I |
| **Desarrollo Módulos Frontend React** | **A** | **R** | C | I |
| **Sincronización Realtime & Supabase RLS** | **A** | C | **R** | C |
| **Ejecución de Pruebas Funcionales** | **A** | I | I | **R** |
| **Pruebas de Rendimiento & CI/CD** | **A** | I | I | **R** |
| **Despliegue Cloud Vercel/Supabase** | **A** | C | **R** | **R** |

---

## 2. Metodología de Trabajo Agile / Scrum

El proyecto se dividió en **4 Sprints** de 1.5 semanas de duración cada uno.

### 2.1. Product Backlog e Historias de Usuario Normadas

#### HU-01: Registro de Ventas en Caja Central
- **Como** Cajero de la cevichería.
- **Quiero** registrar los platillos solicitados seleccionándolos directamente desde una grilla táctil organizada por categorías.
- **Para** calcular el total a pagar de forma automática e imprimir el ticket sin errores de cálculo.
- **Criterios de Aceptación**:
  1. Debe permitir filtrar platillos por categoría (Ceviches, Chicharrones, Bebidas, Combos).
  2. Debe calcular el subtotal, IGV (18%) y total dinámicamente al agregar o remover ítems.
  3. Debe permitir seleccionar el comprobante (Ticket, Boleta o Factura) e ingresar DNI (8 dígitos) o RUC (11 dígitos).

#### HU-02: Sincronización en Tiempo Real con Cocina
- **Como** Jefe de Cocina.
- **Quiero** visualizar las órdenes enviadas desde caja inmediatamente en una pantalla digital.
- **Para** iniciar la preparación de los alimentos sin depender de comandas impresas o notas en papel.
- **Criterios de Aceptación**:
  1. La pantalla de cocina debe actualizarse en menos de 2 segundos mediante WebSockets (Supabase Realtime).
  2. Debe mostrar la mesa, el número de orden y la lista detallada de platillos.

#### HU-03: Descuento Automatizado de Stock por Receta
- **Como** Administrador del negocio.
- **Quiero** que el stock de insumos se descuente automáticamente al confirmarse cada venta.
- **Para** mantener las existencias actualizadas y prevenir mermas no justificadas.
- **Criterios de Aceptación**:
  1. El trigger SQL debe ejecutarse `AFTER INSERT` en la tabla `orden_detalles`.
  2. Si el stock es insuficiente, la transacción debe ser rechazada con una excepción explícita.
  3. En caso de anular una orden, el trigger de reversión debe restaurar las unidades vendidas.

---

## 3. Cronograma Gantt de Actividades e Hitos

```mermaid
gantt
    title Cronograma Gantt del Proyecto POS Cevichería (7 Semanas)
    dateFormat  YYYY-MM-DD
    axisFormat  %W

    section Fase 1: Diagnóstico
    Diagnóstico Situacional & SEPTE       :done,    f1_1, 2026-09-01, 2026-09-04
    Levantamiento de Historias de Usuario :done,    f1_2, 2026-09-04, 2026-09-07

    section Fase 2: Diseño
    Modelo Relacional E-R & Triggers      :done,    f2_1, 2026-09-08, 2026-09-11
    Prototipado UI React & Tailwind       :done,    f2_2, 2026-09-11, 2026-09-14

    section Fase 3: Desarrollo
    Módulo POS & Carrito Transaccional    :active,  f3_1, 2026-09-15, 2026-09-24
    Realtime Cocina & Inventario Triggers :active,  f3_2, 2026-09-25, 2026-10-01
    Seguridad RLS & Roles de Usuario      :         f3_3, 2026-10-02, 2026-10-05

    section Fase 4: Pruebas & CI/CD
    Plan de Pruebas Funcionales Gherkin   :         f4_1, 2026-10-06, 2026-10-09
    Pruebas Rendimiento & CI/CD Pipeline  :         f4_2, 2026-10-09, 2026-10-12

    section Fase 5: Despliegue & Cierre
    Despliegue Vercel & Supabase Cloud    :         f5_1, 2026-10-13, 2026-10-16
    Documentación Final & Manuales        :         f5_2, 2026-10-16, 2026-10-18
```

---

## 4. Hitos Principales del Proyecto

| Código Hito | Nombre del Hito | Semana de Entrega | Criterio de Verificación |
| :---: | :--- | :---: | :--- |
| **H1** | Documento de Diagnóstico y Alcance | Semana 1 | Aprobación del diagnóstico situacional y matriz SEPTE con referencias. |
| **H2** | Esquema E-R e Interfaces Aprobadas | Semana 2 | Scripts DDL PostgreSQL ejecutados en Supabase y prototipo UI navegable. |
| **H3** | Módulo POS Transaccional | Semana 4 | Registro de ventas completo con cálculo de IGV e impresión de comprobante. |
| **H4** | Triggers de Inventario y RLS | Semana 5 | Pruebas de descuento automático de stock por venta y políticas RLS activas. |
| **H5** | Reporte de Validaciones y CI/CD | Semana 6 | Ejecución limpia del pipeline CI/CD en GitHub Actions y reporte Lighthouse. |
| **H6** | Proyecto POS Concluido al 100% | Semana 7 | Despliegue en producción Vercel/Supabase y entrega del informe final y manuales. |
