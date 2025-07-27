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

# Debug: List target directory contents
RUN ls -la /app/target/

# Stage 2: Runtime stage
FROM eclipse-temurin:17-jre

# Set working directory
WORKDIR /app

# Install curl for health check
RUN apt-get update && \
    apt-get install -y curl && \
    rm -rf /var/lib/apt/lists/*

# Create non-root user for security
RUN groupadd -r notificationuser && useradd -r -g notificationuser notificationuser

# Copy JAR from build stage
COPY --from=builder /app/target/*.jar notification-service.jar

# Change ownership to non-root user
RUN chown notificationuser:notificationuser notification-service.jar

# Switch to non-root user
USER notificationuser

# Expose port
EXPOSE 8083

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:8083/actuator/health || exit 1

# Environment variables with defaults
ENV SPRING_PROFILES_ACTIVE=docker
ARG "KAFKA_BOOTSTRAP_SERVERS"

# Run the application
ENTRYPOINT ["java", "-jar", "notification-service.jar"]