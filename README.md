<div align="center">

<img src="front/pg_1/logo.png" alt="Logo do Movie Watch" width="180">

# 🎬 Movie Watch

Aplicação web para exploração de filmes, favoritos, avaliações e comentários.

### [Acessar a aplicação](https://movie-watch-pg1.vercel.app)

<sub>Backend hospedado em instância gratuita, com tempo de inicialização no primeiro acesso.</sub>

</div>

---

## ✨ Funcionalidades

- 🔎 Catálogo de filmes e busca por título
- 🏆 Filmes em destaque
- 🎞️ Página de detalhes de cada filme
- 👤 Cadastro e login de usuários
- ❤️ Lista pessoal de favoritos
- ⭐ Avaliações com nota de 1 a 5
- 💬 Comentários públicos nas páginas dos filmes
- 📱 Layout responsivo para desktop e dispositivos móveis

## 🛠️ Tecnologias

| Parte | Tecnologias |
|---|---|
| Frontend | HTML5, CSS3 e JavaScript |
| Backend | Java 21, Spring Boot, Spring Security e Spring Data JPA |
| Banco de dados | PostgreSQL |
| Testes | JUnit e Spring Boot Test |
| Deploy | Vercel, Render e Docker |
| Integração contínua | GitHub Actions |

## 📁 Estrutura do projeto

```text
MOVIE-WATCH/
├── front/                         # Interface web
│   ├── _shared/                   # Autenticação compartilhada
│   ├── pg_1/                      # Página inicial
│   ├── pg_2/                      # Catálogo e busca
│   ├── pg_3/                      # Favoritos
│   ├── pg_4/                      # Perfil
│   ├── pg_5/                      # Cadastro
│   ├── pg_6/                      # Login
│   └── descrição_filme/           # Detalhes, nota e comentários
├── back/
│   └── movie-watch-backend/       # API em Spring Boot e scripts do banco
├── postman/                       # Coleções para testes da API
├── docker-compose.yml             # Backend e PostgreSQL com Docker
└── README.md
```

## 🔐 Segurança

- 🔑 Senhas armazenadas como hash BCrypt
- 🎟️ Autenticação por token Bearer
- ✅ Validação de nome, e-mail e senha no backend
- 🗝️ Credenciais configuradas por variáveis de ambiente
- 🌐 CORS restrito às origens autorizadas do frontend

## 🚀 Execução local

### 💻 Backend e frontend separados

Pré-requisitos: Java 21, Maven e PostgreSQL.

```bash
cd back/movie-watch-backend/movie-watch-backend
mvn spring-boot:run
```

## 🧪 Testes

```bash
cd back/movie-watch-backend/movie-watch-backend
mvn test
```

## 🌱 Evoluções futuras

- 🤖 IA conversacional de recomendação de filmes, a partir da descrição do tipo de filme procurado
- 🔐 Verificação em duas etapas
- 📧 Recuperação e troca de senha por e-mail
- 📲 Aplicativo Android publicado na Play Store
- 📱 Refinamento da experiência mobile
- 🖼️ Capturas de tela e demonstração em vídeo
- 🧪 Ampliação da cobertura de testes

## 👩‍💻 Autora

Julia Beatriz Cocev Stricagnolo

- GitHub: [@cjuliabeatriz](https://github.com/cjuliabeatriz)
- LinkedIn: [Julia Beatriz Cocev Stricagnolo](https://www.linkedin.com/in/julia-beatriz-cocev-stricagnolo-607318274)
