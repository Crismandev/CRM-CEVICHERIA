# Plan de Integración y Despliegue Continuo (CI/CD)
## Sistema POS Web - Cevichería "El Puerto Cevichero" (EFSRT III)

---

## 1. Objetivo del Plan de Integración Continua
Establecer un flujo automatizado, determinista y seguro que valide la calidad del código, ejecute las pruebas unitarias e integradas, verifique la cobertura mínima exigida (≥ 70% JaCoCo) y empaquete contenedores Docker listos para despliegue en cada incremento del equipo Scrum.

---

## 2. Estrategia de Ramas (Branching Model)
El proyecto adopta un modelo híbrido basado en **GitHub Flow** con control de versiones semántico (`SemVer`):

```mermaid
gitGraph
    commit id: "v1.0.0-base"
    branch feature/ventas-ubl
    checkout feature/ventas-ubl
    commit id: "feat: ubl-builder"
    commit id: "test: ubl-it"
    checkout main
    merge feature/ventas-ubl id: "PR Merge (CI Validado)"
    branch feature/turnos-caja
    checkout feature/turnos-caja
    commit id: "feat: arqueo"
    checkout main
    merge feature/turnos-caja id: "PR Merge (CI Validado)"
    commit id: "tag: v1.1.0"
```

### Ramas Principales:
- `main`: Rama de producción. Solo recibe merges mediante Pull Requests aprobados que hayan superado todos los checks automáticos del pipeline CI.
- `feature/*`: Ramas de corta duración para historias de usuario específicas (ej. `feature/US-04-ubl-factura`).
- `fix/*`: Ramas para corrección rápida de defectos detectados en pruebas.

---

## 3. Disparadores del Pipeline (Triggers)
El archivo `.github/workflows/ci.yml` se dispara en las siguientes condiciones:
1. **Push:** A ramas `main`, `develop` o `release/*`.
2. **Pull Request:** Dirigido hacia `main` o `develop`.
3. **Cancel in progress:** Si se realiza un nuevo push en una rama con un workflow en ejecución, la ejecución previa se cancela automáticamente para optimizar recursos.

---

## 4. Estructura y Quality Gates del Pipeline

```mermaid
graph LR
    A[Push / PR] --> B[Job: Backend CI]
    A --> C[Job: Frontend CI]
    B --> D[Job: Docker Build]
    C --> D
    D --> E[Despliegue / Release]
```

### 4.1 Quality Gate Backend (Java 21 + Spring Boot):
- **Herramientas:** Maven 3.9, OpenJDK 21 Temurin.
- **Base de Datos de Prueba:** Contenedor oficial Microsoft SQL Server 2022 con Flyway migrations.
- **Criterios de Aceptación (Bloqueantes):**
  - Compilación sin advertencias críticas (`mvn compile`).
  - 100% de pruebas unitarias y de integración en verde (`mvn clean verify`).
  - Cobertura de código JaCoCo en capas de servicio y controladores ≥ 70%.
  - Cero vulnerabilidades conocidas en dependencias (OWASP dependency check).

### 4.2 Quality Gate Frontend (React 19 + TypeScript + Vite):
- **Herramientas:** Node.js 20 LTS, npm ci.
- **Criterios de Aceptación (Bloqueantes):**
  - Verificación estricta de tipos de TypeScript (`tsc -b`).
  - Linter sin errores de sintaxis ni variables huérfanas (`npm run lint`).
  - Generación de bundle de producción optimizado (`npm run build`).

### 4.3 Quality Gate de Empaquetamiento (Docker):
- Construcción multi-stage de imágenes Docker (`backend/Dockerfile` y `Dockerfile`).
- Validación de que la imagen backend corre bajo usuario no-root (`appuser:appgroup`).
- Validación de que la imagen frontend usa Nginx con compresión gzip y soporte SPA.

---

## 5. Procedimiento de Despliegue y Rollback

### 5.1 Despliegue en Servidor de Producción / Staging:
```bash
# 1. Descargar últimas imágenes o construir desde el tag validado
docker compose build

# 2. Reiniciar servicios sin pérdida de datos en volúmenes persistentes
docker compose down
docker compose up -d

# 3. Comprobar salud de los servicios
docker compose ps
```

### 5.2 Estrategia de Rollback:
1. **Rollback de Código/Contenedores:** Si una nueva versión presenta defectos operativos, se regresa a la imagen previa etiquetada en Docker Registry:
   ```bash
   docker tag cevicheria-backend:v1.0.0 cevicheria-backend:latest
   docker compose up -d --no-deps backend
   ```
2. **Rollback de Base de Datos:** Flyway versiona las migraciones (`V1__schema.sql`, `V2__initial_data.sql`). Cada cambio estructural destructivo debe contar con un script correctivo hacia adelante (`V3__rollback_feature.sql`), garantizando idempotencia y cero pérdida de datos históricos.
