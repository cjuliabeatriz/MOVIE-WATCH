# =====================================================
# STAGE 1: Build da aplicação com Maven
# =====================================================
FROM maven:3.9.6-eclipse-temurin-21 AS builder

WORKDIR /build

# Copia apenas o pom primeiro para cachear dependências
COPY pom.xml .
RUN mvn dependency:go-offline -q

# Copia o código-fonte e faz o build
COPY src ./src
RUN mvn package -DskipTests -q

# =====================================================
# STAGE 2: Imagem mínima de runtime com JRE 21
# =====================================================
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Cria usuário não-root para rodar a aplicação
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copia o jar gerado no estágio de build
COPY --from=builder /build/target/*.jar app.jar

# Dá permissão ao usuário não-root
RUN chown -R appuser:appgroup /app
USER appuser

# Porta exposta (configurável via SERVER_PORT)
EXPOSE 8080

# Variáveis de ambiente com defaults seguros
ENV SERVER_PORT=8080 \
    DATABASE_URL="" \
    DB_USERNAME="" \
    DB_PASSWORD="" \
    DB_DDL_AUTO="validate" \
    JPA_SHOW_SQL="false" \
    MOVIEWATCH_SECURITY_TOKEN_SECRET="" \
    TOKEN_EXPIRATION_MINUTES="480" \
    RESET_TOKEN_EXPIRATION_MINUTES="15" \
    EXPOSE_RESET_TOKEN="false" \
    ADMIN_EMAILS="" \
    CORS_ALLOWED_ORIGINS="http://localhost:5500,http://127.0.0.1:5500,https://movie-watch-pg1.vercel.app"

# Comando de inicialização usando variáveis de ambiente
ENTRYPOINT ["sh", "-c", "java -jar app.jar"]
