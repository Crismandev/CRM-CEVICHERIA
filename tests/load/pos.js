import http from 'k6/http';
import { check, sleep } from 'k6';

// Configuración de Carga: ≥ 200 req/min sostenidas con p95 < 1.2 s
export const options = {
  stages: [
    { duration: '30s', target: 20 }, // Ramp-up
    { duration: '1m', target: 50 },  // Carga sostenida (aprox. 300 req/min)
    { duration: '20s', target: 0 },  // Ramp-down
  ],
  thresholds: {
    // Requisito del informe: p95 < 1.2 segundos (1200ms)
    http_req_duration: ['p(95)<1200'],
    // Menos del 1% de errores HTTP
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.API_URL || 'http://localhost:8080/api';

export default function () {
  // 1. Simulación de autenticación (Login)
  const loginPayload = JSON.stringify({
    email: 'cajero@elpuerto.com',
    password: 'Cajero123*',
  });

  const loginRes = http.post(`${BASE_URL}/auth/login`, loginPayload, {
    headers: { 'Content-Type': 'application/json' },
  });

  check(loginRes, {
    'login status 200': (r) => r.status === 200,
    'jwt token recibido': (r) => r.json('token') !== undefined,
  });

  const token = loginRes.json('token');
  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  // 2. Consulta de Mesas del Salón
  const mesasRes = http.get(`${BASE_URL}/mesas`, { headers: authHeaders });
  check(mesasRes, {
    'mesas status 200': (r) => r.status === 200,
    '22 mesas recibidas': (r) => Array.isArray(r.json()) && r.json().length >= 22,
  });

  // 3. Consulta de Catálogo de Productos
  const productosRes = http.get(`${BASE_URL}/productos`, { headers: authHeaders });
  check(productosRes, {
    'productos status 200': (r) => r.status === 200,
    'productos disponibles': (r) => Array.isArray(r.json()) && r.json().length > 0,
  });

  // 4. Consulta de Alertas de Stock de Insumos Críticos
  const alertasRes = http.get(`${BASE_URL}/insumos/alertas`, { headers: authHeaders });
  check(alertasRes, {
    'alertas status 200': (r) => r.status === 200,
  });

  sleep(1);
}
