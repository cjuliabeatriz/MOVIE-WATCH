-- =====================================================
-- MOVIE WATCH
-- Concessão de permissões para o usuário da aplicação
-- =====================================================
--
-- Execute este arquivo UMA ÚNICA VEZ, conectado como um
-- usuário com privilégios de superusuário (por exemplo, postgres).
--
-- Este script NÃO recria o banco, NÃO altera o schema e
-- NÃO apaga ou modifica dados. Ele apenas concede ao
-- usuário da aplicação os privilégios necessários para
-- ler e escrever nas quatro tabelas.
--
-- O usuário configurado em application.properties é
-- movie_watch_user. O schema é public.
-- =====================================================

-- Garante que o usuário consegue acessar o schema public.
GRANT USAGE ON SCHEMA public TO movie_watch_user;

-- Concede as operações de leitura e escrita nas quatro tabelas.
GRANT SELECT, INSERT, UPDATE, DELETE
    ON TABLE public.users
    TO movie_watch_user;

GRANT SELECT, INSERT, UPDATE, DELETE
    ON TABLE public.favorites
    TO movie_watch_user;

GRANT SELECT, INSERT, UPDATE, DELETE
    ON TABLE public.reviews
    TO movie_watch_user;

GRANT SELECT, INSERT, UPDATE, DELETE
    ON TABLE public.activities
    TO movie_watch_user;

-- =====================================================
-- FIM
-- =====================================================