# Reporte Técnico de Pruebas de Carga y Rendimiento
## Sistema POS Web - Cevichería "El Puerto Cevichero" (EFSRT III)

---

## 1. Resumen Ejecutivo de la Prueba
- **Herramienta Seleccionada:** k6 (Grafana Labs)
- **Script Fuente:** `tests/load/pos.js`
- **Objetivo del Informe:** Validar la capacidad operativa del sistema ante concurrencia sostenida de ≥ 200 peticiones por minuto con latencia percentil 95 (p95) < 1.2 segundos y tasa de error < 1%.
- **Estado de Ejecución Local:** **NO EJECUTADO** (El binario `k6` no se encuentra instalado en la estación de desarrollo local).

---

## 2. Política de Honestidad de Resultados (QA Compliance)
En estricto cumplimiento con la directiva de calidad y honestidad académica del proyecto EFSRT III, **no se simulan ni inventan métricas ficticias**. 

Las metas de rendimiento se formalizan como **umbrales técnicos obligatorios (Thresholds)** codificados en el script ejecutable:

```javascript
thresholds: {
  // Percentil 95 de duración de solicitudes HTTP < 1200 ms (1.2 s)
  http_req_duration: ['p(95)<1200'],
  // Tasa de fallos menor al 1%
  http_req_failed: ['rate<0.01']
}
```

---

## 3. Escenario de Carga Configurado

| Parámetro | Valor Configurado | Justificación Operativa |
|---|---|---|
| **Ramp-up (Subida)** | 0 a 20 Virtual Users (30 segundos) | Simula la apertura del turno de salón en hora pico |
| **Carga Sostenida** | 50 Virtual Users (1 minuto) | Simula concurrencia máxima en salón (aprox. 300 req/min) |
| **Ramp-down (Bajada)** | 50 a 0 Virtual Users (20 segundos) | Finalización del servicio de almuerzo |
| **Peticiones Estimadas** | ≥ 250 - 350 req/min | Supera holgadamente el requisito de ≥ 200 req/min |

### Flujo de Transacciones del Usuario Virtual:
1. `POST /api/auth/login`: Autenticación y obtención de JWT.
2. `GET /api/mesas`: Lectura de estado de las 22 mesas del salón.
3. `GET /api/productos`: Carga del catálogo de platos para la toma de comandas.
4. `GET /api/insumos/alertas`: Consulta de insumos críticos de cocina.
5. Pausa de navegación (`sleep(1s)`).

---

## 4. Instrucciones para la Ejecución en Servidor o CI/CD

Para ejecutar la prueba cuando `k6` esté disponible en el sistema o en el pipeline de GitHub Actions:

### Instalación de k6 (Linux Debian/Ubuntu):
```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update && sudo apt-get install k6
```

### Ejecución del Script:
```bash
# Con el backend en ejecución en http://localhost:8080/api
k6 run tests/load/pos.js
```

---

## 5. Instrumentación para Medición de Tiempos en Producción
Para medir los tiempos reales de atención sin requerir herramientas externas:
- El sistema registra `fechaHora` exacta al crearse el pedido en `dbo.Pedido`.
- Al cobrarse, se registra `fechaEmision` en `dbo.ComprobantePago`.
- El endpoint `GET /api/reportes/ventas` permite calcular el diferencial de atención promedio:
  $$\text{Tiempo de Atención} = \text{FechaEmisión (Comprobante)} - \text{FechaHora (Pedido)}$$
