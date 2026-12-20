
-- =====================================================
-- MOVIE WATCH
-- BANCO DE DADOS: PostgreSQL
-- =====================================================

-- ETAPA 1:
-- Execute conectado ao banco postgres:
-- CREATE DATABASE moviewatch;

-- ETAPA 2:
-- Conecte-se ao banco moviewatch no pgAdmin.
-- Execute o restante deste script.


-- =====================================================
-- 0. FUNÇÃO PARA ATUALIZAÇÃO AUTOMÁTICA DE DATAS
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- =====================================================
-- 1. USERS
-- Cadastro e gerenciamento de contas
-- =====================================================

CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,

    is_blocked BOOLEAN NOT NULL DEFAULT FALSE,

    reset_token_hash VARCHAR(255),
    reset_token_expires TIMESTAMP,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uq_users_email UNIQUE (email),

    CONSTRAINT chk_users_name
        CHECK (LENGTH(TRIM(name)) > 0),

    CONSTRAINT chk_users_email
        CHECK (LENGTH(TRIM(email)) > 0),

    CONSTRAINT chk_users_reset_token
        CHECK (
            (reset_token_hash IS NULL AND reset_token_expires IS NULL)
            OR
            (reset_token_hash IS NOT NULL AND reset_token_expires IS NOT NULL)
        )
);

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();


-- =====================================================
-- 2. FAVORITES
-- Filmes favoritados pelos usuários
-- movie_id referencia o identificador da Cinemeta
-- =====================================================

CREATE TABLE favorites (
    id BIGINT GENERATED ALWAYS AS IDENTITY,
    user_id BIGINT NOT NULL,
    movie_id VARCHAR(255) NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_favorites PRIMARY KEY (id),

    CONSTRAINT fk_favorites_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_favorites_user_movie
        UNIQUE (user_id, movie_id),

    CONSTRAINT chk_favorites_movie_id
        CHECK (LENGTH(TRIM(movie_id)) > 0)
);

-- O índice UNIQUE já atende consultas por user_id
-- e movie_id, portanto não criamos outro índice redundante.


-- =====================================================
-- 3. REVIEWS
-- Avaliações e comentários dos usuários
-- =====================================================

CREATE TABLE reviews (
    id BIGINT GENERATED ALWAYS AS IDENTITY,
    user_id BIGINT NOT NULL,
    movie_id VARCHAR(255) NOT NULL,

    rating SMALLINT,
    comment TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_reviews PRIMARY KEY (id),

    CONSTRAINT fk_reviews_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_reviews_user_movie
        UNIQUE (user_id, movie_id),

    CONSTRAINT chk_reviews_rating
        CHECK (rating IS NULL OR rating BETWEEN 1 AND 5),

    CONSTRAINT chk_reviews_content
        CHECK (
            rating IS NOT NULL
            OR NULLIF(TRIM(comment), '') IS NOT NULL
        ),

    CONSTRAINT chk_reviews_movie_id
        CHECK (LENGTH(TRIM(movie_id)) > 0)
);

CREATE TRIGGER trg_reviews_updated_at
BEFORE UPDATE ON reviews
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Índice para pesquisas de avaliações por filme
CREATE INDEX idx_reviews_movie_id
    ON reviews(movie_id);


-- =====================================================
-- 4. ACTIVITIES
-- Histórico de atividades dos usuários
-- =====================================================

CREATE TABLE activities (
    id BIGINT GENERATED ALWAYS AS IDENTITY,
    user_id BIGINT NOT NULL,

    activity_type VARCHAR(50) NOT NULL,
    movie_id VARCHAR(255),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_activities PRIMARY KEY (id),

    CONSTRAINT fk_activities_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_activities_type
        CHECK (LENGTH(TRIM(activity_type)) > 0)
);

-- Índice composto para consultar atividades
-- de um usuário em ordem cronológica.
CREATE INDEX idx_activities_user_created
    ON activities(user_id, created_at DESC);


-- =====================================================
-- FIM DA ESTRUTURA DO BANCO DE DADOS
-- =====================================================
