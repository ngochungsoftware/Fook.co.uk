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
FROM eclipse-temurin:17-jre-jammy as runtime

# Set working directory
WORKDIR /app

# Install curl for health check
RUN apt-get update && \
    apt-get install -y curl && \
    rm -rf /var/lib/apt/lists/*

# Create non-root user for security
RUN groupadd -r productuser && useradd -r -g productuser productuser

# Create uploads directory
RUN mkdir -p /app/uploads && \
    chown -R productuser:productuser /app/uploads

# Copy JAR from build stage
COPY --from=builder /app/target/*.jar product-service.jar

# Change ownership to non-root user
RUN chown productuser:productuser product-service.jar

# Switch to non-root user
USER productuser

# Expose port
EXPOSE 8081

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:8081/actuator/health || exit 1

# Environment variables with defaults
ENV SPRING_PROFILES_ACTIVE=docker
ARG "MONGODB_HOST"
ARG "MONGODB_PORT"
ARG "MONGODB_DATABASE"
ARG "MONGODB_USERNAME"
ARG "MONGODB_PASSWORD"
ARG "UPLOAD_DIR"
ENV MAX_FILE_SIZE=10MB
ENV MAX_REQUEST_SIZE=10MB

# Run the application
ENTRYPOINT ["java", "-jar", "product-service.jar"]

