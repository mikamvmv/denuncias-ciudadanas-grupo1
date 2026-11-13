# Compila el proyecto Spring Boot con Java 17
FROM maven:3.9-eclipse-temurin-17 AS builder
WORKDIR /app
COPY pom.xml ./
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -DskipTests package

# Ejecuta el backend en Railway
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=builder /app/target/denuncias-ciudadanas-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
