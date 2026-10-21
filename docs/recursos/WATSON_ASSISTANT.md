# Especificación e Integración de Watson Assistant
## Sistema POS Web - Cevichería "El Puerto Cevichero" (EFSRT III - Cibertec)

---

## 1. Propósito de la Integración
Incorporar el servicio de inteligencia artificial conversacional **IBM watsonx Assistant (Watson Assistant)** al sistema POS de "El Puerto Cevichero", cumpliendo con el requisito #9 de la especificación oficial del proyecto EFSRT III.

El asistente virtual asiste al personal operativo (mozos y cajeros) en consultas frecuentes sobre disponibilidad de insumos, estado de mesas, procedimiento de anulación, políticas de cobro y horarios pico de atención.

---

## 2. Arquitectura de Integración Web Chat

```mermaid
sequenceDiagram
    autonumber
    actor Usuario as Mozo / Cajero
    participant Web as React SPA Frontend
    participant Widget as Watson Web Chat SDK
    participant Watson as IBM watsonx Assistant Cloud
    participant Backend as Spring Boot REST API

    Usuario->>Web: Interactúa con el POS
    Web->>Widget: Carga script si variables VITE_WATSON_* existen
    Note over Web,Widget: Degradación elegante si no hay credenciales
    Usuario->>Widget: Escribe: "¿Cómo anulo una boleta emitida?"
    Widget->>Watson: Procesa NLP (Intents & Entities)
    Watson-->>Widget: Retorna respuesta guiada por roles
    Widget-->>Usuario: Muestra diálogo instructivo
```

### Mecanismo de Degradación Elegante (Graceful Degradation):
Implementado en `src/components/common/WatsonAssistantChat.tsx`:
- Si las variables de entorno `VITE_WATSON_INTEGRATION_ID` o `VITE_WATSON_SERVICE_INSTANCE_ID` no están configuradas en `.env.local`, el componente no inyecta ningún script externo y la aplicación POS continúa funcionando al 100% de forma autónoma.
- Cero dependencia de servicios de pago en entornos locales o de evaluación académica.

---

## 3. Catálogo de Intents, Utterances y Entidades

Se diseñaron 5 intenciones (Intents) principales con un mínimo de 10 ejemplos de entrenamiento (utterances) cada una:

### 3.1 Intent: `#consultar_stock`
- **Descripción:** Permite averiguar la disponibilidad actual de un insumo crítico o plato.
- **Utterances de Entrenamiento (10):**
  1. "¿Queda pescado corvina en el almacén?"
  2. "Consultar stock disponible de conchas negras"
  3. "¿Cuánto limón nos queda para el turno?"
  4. "Ver si hay insumos críticos en cocina"
  5. "¿Se puede preparar arroz con mariscos o falta insumo?"
  6. "Dime la cantidad de calamar restante"
  7. "¿Hay insumos por debajo del stock mínimo?"
  8. "Consultar inventario de cebolla roja"
  9. "¿Qué insumos tienen alerta de reposición?"
  10. "Verificar existencias de ají limo"

### 3.2 Intent: `#estado_mesa`
- **Descripción:** Consulta rápida sobre disponibilidad y ubicación de mesas en el salón.
- **Utterances de Entrenamiento (10):**
  1. "¿Qué mesas están libres en este momento?"
  2. "¿La mesa 5 está ocupada o libre?"
  3. "Consultar si la mesa 12 ya pidió la cuenta"
  4. "¿Cuántas mesas tenemos disponibles en el salón?"
  5. "¿Quién está atendiendo la mesa 8?"
  6. "Ver mesas en estado cobranza"
  7. "¿Hay mesas disponibles para 4 personas?"
  8. "Estado actual de la mesa 14"
  9. "¿Cuántos comensales hay atendidos ahora?"
  10. "Muestra el estado de todas las mesas"

### 3.3 Intent: `#procedimiento_anulacion`
- **Descripción:** Guía paso a paso sobre las políticas y permisos para anular una venta.
- **Utterances de Entrenamiento (10):**
  1. "¿Cómo puedo anular un comprobante emitido?"
  2. "Un cliente quiere cancelar su boleta, ¿qué hago?"
  3. "¿El mozo puede anular una orden cobrada?"
  4. "Pasos para anular una factura por error de RUC"
  5. "¿Quién autoriza la anulación de una venta?"
  6. "¿Qué pasa con los insumos al anular un plato?"
  7. "Necesito anular el ticket de la mesa 3"
  8. "¿Dónde está el botón de anular en el historial?"
  9. "Política para devolución de dinero y anulación"
  10. "No puedo anular la orden con mi usuario mozo"

### 3.4 Intent: `#metodos_pago`
- **Descripción:** Información sobre medios de pago aceptados y cálculo de vueltos.
- **Utterances de Entrenamiento (10):**
  1. "¿Qué métodos de pago acepta el restaurante?"
  2. "¿Podemos cobrar con Yape o Plin en caja?"
  3. "¿Se cobra comisión por pagar con tarjeta de crédito?"
  4. "¿Cómo se registra el vuelto de un pago en efectivo?"
  5. "El cliente pagará una parte en efectivo y otra en tarjeta"
  6. "¿Aceptan tarjetas Visa y Mastercard?"
  7. "¿Se puede pagar con transferencia bancaria directa?"
  8. "Pasos para emitir boleta electrónica con DNI"
  9. "¿Cuál es el monto mínimo para cobrar con tarjeta?"
  10. "Dónde se visualiza el vuelto a entregar al cliente"

### 3.5 Intent: `#horario_pico`
- **Descripción:** Asistencia sobre los picos históricos de afluencia de comensales.
- **Utterances de Entrenamiento (10):**
  1. "¿A qué hora se llena más la cevichería?"
  2. "¿Cuál es el horario pico de atención los domingos?"
  3. "Horas con mayor cantidad de pedidos en cocina"
  4. "¿A qué hora conviene tener listos los insumos base?"
  5. "Tiempo promedio de rotación de mesas al mediodía"
  6. "¿Los viernes hay hora punta entre 1 y 3 de la tarde?"
  7. "Recomendaciones para agilizar la cocina en hora punta"
  8. "¿Cuántos mozos se necesitan para el turno del almuerzo?"
  9. "Reporte de ventas por franja horaria"
  10. "¿Cuál es el día de mayor recaudación de la semana?"

---

## 4. Guía de Importación del Skill en IBM watsonx Assistant

1. Iniciar sesión en la consola de [IBM Cloud](https://cloud.ibm.com/) y acceder al recurso **watsonx Assistant**.
2. Crear un nuevo Asistente o abrir uno existente.
3. Ir a la sección **Actions** (o **Skills**).
4. Hacer clic en **Upload / Import** y seleccionar el archivo JSON provisto en el repositorio:
   `docs/recursos/watson/actions.json`
5. Configurar el canal **Web Chat** en la pestaña *Integrations*.
6. Copiar los identificadores (`integrationID`, `region`, `serviceInstanceID`) y pegarlos en el archivo `.env.local` del proyecto:
   ```ini
   VITE_WATSON_INTEGRATION_ID="tu-integration-id"
   VITE_WATSON_REGION="us-south"
   VITE_WATSON_SERVICE_INSTANCE_ID="tu-service-instance-id"
   ```
7. Reiniciar el frontend con `npm run dev` para observar el botón flotante del asistente en la esquina inferior derecha.
