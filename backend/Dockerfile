# ----------------------------------------------------
# Stage 1: Build y empaquetado Maven con Java 21
# ----------------------------------------------------
FROM maven:3.9.6-eclipse-temurin-21 AS builder

WORKDIR /build

# Cache de dependencias
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Compilación y empaquetado del artefacto
COPY src ./src
RUN mvn clean package -DskipTests --batch-mode

# ----------------------------------------------------
# Stage 2: Runtime ligero JRE 21 con usuario no-root
# ----------------------------------------------------
FROM eclipse-temurin:21-jre-jammy

LABEL maintainer="El Puerto Cevichero DevOps Team"
LABEL description="Backend REST API Spring Boot 3 + SQL Server"

WORKDIR /app

# Crear usuario y grupo sin privilegios de root (Seguridad Hardening)
RUN groupadd -r appgroup && useradd -r -g appgroup -u 1001 appuser

# Copiar artefacto empaquetado desde la etapa de compilación
COPY --from=builder /build/target/cevicheria-pos-backend-1.0.0.jar app.jar

# Asignar permisos al usuario no privilegiado
RUN chown -R appuser:appgroup /app

USER appuser

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:8080/v3/api-docs || exit 1

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
