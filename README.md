# MOVIE WATCH

🎬 **MOVIE WATCH** é um projeto web de busca e exploração de filmes, com uma interface inspirada no universo cinematográfico. Desenvolvido com HTML5, CSS3 e JavaScript no frontend e Spring Boot (Java 21) no backend, com PostgreSQL como banco de dados.

## 📁 Estrutura do Projeto

```
Projeto_filmes/
├── back/
│   └── movie-watch-backend/
│       └── movie-watch-backend/     # Código-fonte do backend Spring Boot
│           ├── src/
│           ├── pom.xml
│           └── Dockerfile
├── front/
│   ├── _shared/                     # JavaScript compartilhado (auth.js)
│   ├── pg_1/                        # Página inicial
│   ├── pg_2/                        # Catálogo de filmes
│   ├── pg_3/                        # Favoritos
│   ├── pg_4/                        # Perfil
│   ├── pg_5/                        # Cadastro
│   ├── pg_6/                        # Login
│   ├── carossel/
│   └── descrição_filme/             # Detalhes do filme
├── postman/                         # Coleções de API
├── arquivos_desnecessarios/         # Builds, IDE, configs locais (não versionar)
├── docker-compose.yml               # Orquestração backend + PostgreSQL
├── .github/workflows/ci.yml         # Pipeline de CI/CD
├── .gitignore
└── README.md
```

## 🚀 Como rodar em desenvolvimento

### Backend (Spring Boot)

Pré-requisitos: Java 21, Maven e PostgreSQL rodando localmente.

```bash
cd back/movie-watch-backend/movie-watch-backend

# Configure as variáveis de ambiente (exemplo no PowerShell)
$env:DATABASE_URL="jdbc:postgresql://localhost:2325/moviewatch"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="sua_senha"
$env:MOVIEWATCH_SECURITY_TOKEN_SECRET="seu_segredo_aqui"

mvn spring-boot:run
```

O backend estará disponível em `http://localhost:8081`.

### Frontend

O frontend é estático (HTML/JS/CSS). Abra qualquer arquivo HTML em um servidor local (ex: Live Server no VS Code) ou diretamente no navegador.

A URL da API é configurável via `window.__API_BASE__` antes do `auth.js` carregar. Exemplo:

```html
<script>window.__API_BASE__ = 'http://localhost:8081/api';</script>
<script src="_shared/auth.js"></script>
```

## 🐳 Deploy com Docker (recomendado)

O projeto inclui `docker-compose.yml` para subir backend + PostgreSQL juntos.

```bash
# Na raiz do projeto
docker-compose up -d
```

### Variáveis de ambiente para produção

Crie um arquivo `.env` na raiz (não versionar) ou exporte as variáveis:

| Variável | Descrição | Exemplo |
|---|---|---|
| `POSTGRES_DB` | Nome do banco | `moviewatch` |
| `POSTGRES_USER` | Usuário do banco | `postgres` |
| `POSTGRES_PASSWORD` | Senha do banco | `senha_segura` |
| `SERVER_PORT` | Porta do backend | `8080` |
| `DATABASE_URL` | URL JDBC do banco | `jdbc:postgresql://db:5432/moviewatch` |
| `MOVIEWATCH_SECURITY_TOKEN_SECRET` | Segredo para assinar tokens (HMAC-SHA256, obrigatório, mínimo 32 bytes) | `minha_chave_secreta_muito_longa` |
| `CORS_ALLOWED_ORIGINS` | Origens permitidas no CORS | `https://meudominio.com` |
| `ADMIN_EMAILS` | E-mails administrativos | `admin@exemplo.com` |

Exemplo de `.env`:

```env
POSTGRES_DB=moviewatch
POSTGRES_USER=postgres
POSTGRES_PASSWORD=senha_segura
SERVER_PORT=8080
MOVIEWATCH_SECURITY_TOKEN_SECRET=minha_chave_secreta_muito_longa_2024
CORS_ALLOWED_ORIGINS=https://meudominio.com
ADMIN_EMAILS=admin@exemplo.com
```

Depois:

```bash
docker-compose up -d --build
```

O backend estará exposto na porta configurada (padrão: 8080) e o PostgreSQL na porta 2325.

## 🔐 Segurança

- `application.properties` e `application-prod.properties` são ignorados pelo git (veja `.gitignore`).
- Nunca commite senhas, tokens secrets ou credenciais.
- Use variáveis de ambiente para todos os valores sensíveis.
- Em produção, defina `MOVIEWATCH_SECURITY_TOKEN_SECRET` com um valor longo e aleatório (mínimo 32 bytes). A aplicação não inicia se o segredo estiver ausente ou insuficiente.

## 🔗 CI/CD

O pipeline GitHub Actions (`.github/workflows/ci.yml`) roda em cada push/PR e:
1. Faz build do backend com Maven
2. Executa os testes com PostgreSQL de serviço
3. Constrói a imagem Docker do backend

## 📋 Checklist de Deploy em Produção

- [ ] Backend rodando com perfil `prod` (`SPRING_PROFILES_ACTIVE=prod`)
- [ ] `MOVIEWATCH_SECURITY_TOKEN_SECRET` definido
- [ ] `DATABASE_URL` apontando para banco de produção
- [ ] `CORS_ALLOWED_ORIGINS` contendo o domínio do frontend
- [ ] Frontend hospedado em servidor estático (Vercel, Netlify, GitHub Pages, Nginx)
- [ ] `window.__API_BASE__` configurado com a URL da API de produção
- [ ] HTTPS habilitado em ambos os serviços
