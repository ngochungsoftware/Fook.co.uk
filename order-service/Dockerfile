# =================== MULTI-STAGE BUILD ===================

# Stage 1: Build stage
FROM maven:3.9.4-eclipse-temurin-17 AS builder

# Set working directory
WORKDIR /app

# Copy pom.xml first for dependency caching
COPY pom.xml ./

# Download dependencies (cache layer)
RUN mvn dependency:go-offline -B

# Copy source code
COPY src ./src

# Build the application
RUN mvn clean package -DskipTests

# Stage 2: Runtime stage
FROM eclipse-temurin:17-jre

# Set working directory
WORKDIR /app

# Install curl for health check
RUN apt-get update && \
    apt-get install -y curl && \
    rm -rf /var/lib/apt/lists/*

# Create non-root user for security
RUN groupadd -r orderuser && useradd -r -g orderuser orderuser

# Copy JAR from build stage
COPY --from=builder /app/target/*.jar order-service.jar

# Change ownership to non-root user
RUN chown orderuser:orderuser order-service.jar

# Switch to non-root user
USER orderuser

# Expose port
EXPOSE 8082

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:8082/actuator/health || exit 1

# Environment variables with defaults
ENV SPRING_PROFILES_ACTIVE=docker
ARG "MYSQL_HOST"
ARG "MYSQL_PORT"
ARG "MYSQL_DATABASE"
ARG "MYSQL_USERNAME"
ARG "MYSQL_PASSWORD"
ARG "KAFKA_BOOTSTRAP_SERVERS"
ENV INVENTORY_SERVICE_HOST=inventory-service
ENV INVENTORY_SERVICE_PORT=8080

# Run the application
ENTRYPOINT ["java", "-jar", "order-service.jar"]
