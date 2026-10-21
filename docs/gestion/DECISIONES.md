# REGISTRO DE DECISIONES DE ARQUITECTURA (ADR)

> Este registro documenta formalmente las decisiones técnicas, patrones de diseño y criterios arquitectónicos
> adoptados durante la migración del sistema POS Cevichería "El Puerto Cevichero".

---

### ADR-001: Migración a Backend Java 21 con Spring Boot 3.x
- **Contexto:** El informe académico EFSRT y las especificaciones curriculares exigen el uso de Java y SQL Server. El backend previo estaba acoplado a BaaS Supabase (PostgreSQL).
- **Decisión:** Implementar un backend en Java 21 con Spring Boot 3.x bajo una arquitectura en capas (`controller → service → repository`) utilizando Spring Data JPA y Spring Security.
- **Consecuencias:** Mayor control sobre la lógica de negocio transaccional compleja (descuento atómico de insumos, auditoría de stock y generación de comprobantes UBL).

---

### ADR-002: Base de Datos Microsoft SQL Server 2022 en Contenedor Docker
- **Contexto:** Se requiere estandarizar el motor de base de datos a SQL Server garantizando reproducibilidad en cualquier entorno sin dependencias de instalación manual en el sistema operativo del host.
- **Decisión:** Orquestar `mcr.microsoft.com/mssql/server:2022-latest` mediante `docker-compose.yml`, con volumen persistente, healthcheck formalizado y migraciones versionadas gestionadas por Flyway (`V1__schema.sql`, `V2__initial_data.sql`).
- **Consecuencias:** Gestión declarativa de la infraestructura, consistencia en entornos de desarrollo y CI/CD.

---

### ADR-003: Conservación del Frontend React 19 y Desacoplamiento de Supabase
- **Contexto:** El frontend actual posee una interfaz gráfica depurada construida con React 19 y Tailwind CSS v4. Reescribir el cliente web causaría regresiones visuales innecesarias.
- **Decisión:** Mantener el cliente SPA en React, extrayendo la dependencia de `@supabase/supabase-js` hacia un servicio centralizado de API REST (`src/services/api.ts`) y cliente STOMP WebSocket para eventos de tiempo real (`src/services/ws.ts`).
- **Consecuencias:** Máxima eficiencia de tiempo, preservación de la experiencia de usuario y desacoplamiento limpio hacia estándares HTTP/REST.

---

### ADR-004: Modelo Transaccional Atómico de Venta y Descuento por Receta
- **Contexto:** La regla central del negocio exige que la confirmación de pago descuente insumos asociados a la receta del plato.
- **Decisión:** Ejecutar el pago dentro de una transacción única anotada con `@Transactional(isolation = Isolation.READ_COMMITTED)`. Si algún insumo carece de stock suficiente para la cantidad solicitada, se produce una excepción de negocio que ejecuta un rollback completo del pedido, comprobante y stock.
- **Consecuencias:** Garantía absoluta de consistencia ACID en inventario y caja.

---

### ADR-005: Generación Desconectada de Comprobantes XML UBL 2.1
- **Contexto:** El sistema debe satisfacer la "predisposición para facturación electrónica SUNAT" sin incurrir en costos ni dependencias de certificados digitales reales o conectividad al OSE/SUNAT en la versión 1.0.
- **Decisión:** Construir programáticamente la estructura XML UBL 2.1 estándar de Boleta y Factura con namespaces oficiales `urn:oasis:names:specification:ubl:schema:xsd:Invoice-2`, persistiendo el documento en `ComprobantePago.xmlUbl` y habilitando su descarga desde el frontend.
- **Consecuencias:** Cumplimiento íntegro de la especificación funcional y técnica del informe.

---

### ADR-006: Utilidad .NET 8 para Reportería Consolidada
- **Contexto:** El alcance académico cita el uso de "Visual .NET".
- **Decisión:** Crear un proyecto de consola C# / .NET 8 en `tools/reportes-dotnet/` que consuma el endpoint REST `GET /api/reportes/ventas` y genere archivos de exportación en formato CSV estructurado.
- **Consecuencias:** Cumplimiento formal del requisito multi-herramienta sin complejizar la arquitectura principal.

---

### ADR-007: Integración Elegante de IBM Watson Assistant
- **Contexto:** Se requiere integración del chatbot de IBM Watson Assistant conforme a la especificación académica, pero sin obligar dependencias de pago o bloquear el funcionamiento de la terminal si no se suministran claves.
- **Decisión:** Inyectar el script web chat watsonx Assistant de manera condicional verificando las variables `VITE_WATSON_INTEGRATION_ID` y `VITE_WATSON_SERVICE_INSTANCE_ID`. Si están ausentes, la SPA degrada elegantemente sin interrumpir las operaciones del punto de venta.
- **Consecuencias:** Resiliencia operativa e integración desacoplada.

---

### ADR-008: Estandarización de Sesión JWT, Respuestas HTTP 401/403 y Resolución de Endpoints
- **Contexto:** Al recargar la página o navegar con sesiones previas residuales en localStorage, las llamadas a la API fallaban silenciosamente o generaban cascadas de errores 403 por falta de cabecera Authorization y colisión de rutas en Spring MVC (`/alertas` vs `{id}`).
- **Decisión:** Sincronizar las llaves de almacenamiento (`cevicheria_jwt` y `pos_token`), configurar `AuthenticationEntryPoint` (401) y `AccessDeniedHandler` (403) explícitos en Spring Security, implementar regex numérico en `@GetMapping("/{id:[0-9]+}")` y dotar a la SPA de reautenticación automática ante token ausente o expirado.
- **Consecuencias:** Eliminación de errores en consola, experiencia fluida y robustez frente a estados de sesión locales inconsistentes.

