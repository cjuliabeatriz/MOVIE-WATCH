const API_URL = 'http://localhost:8081/api';
// Pega o ID do filme que veio na URL (ex: .../descrição.html?id=tt0111161)
const parametros = new URLSearchParams(window.location.search);
const idFilme = parametros.get("id");

const banner = document.getElementById("banner");
const elNome = document.getElementById("nome_filme");
const elPoster = document.getElementById("poster_filme");
const elAno = document.getElementById("ano_filme");
const elNota = document.getElementById("nota_filme");
const elValorNota = document.querySelector(".valor-nota");
const elGeneros = document.getElementById("generos_filme");
const elSinopse = document.getElementById("sinopse_filme");
const elDiretor = document.getElementById("diretor_filme");
const elElenco = document.getElementById("elenco_filme");
const elElencoAvatares = document.getElementById("elenco_avatares");
const elReleased = document.getElementById("released_filme");
const elRuntime = document.getElementById("runtime_filme");
const elComentarioTexto = document.getElementById("comentario_texto");
const elBtnPublicar = document.getElementById("btn_publicar");
const elComentariosLista = document.getElementById("comentarios_lista");
const elBtnFavorito = document.getElementById("btn_favorito");
const elFavoritoIcon = elBtnFavorito ? elBtnFavorito.querySelector("i") : null;

const IMG_FALLBACK = "https://via.placeholder.com/300x450?text=Sem+imagem";
const MSG_INDISPONIVEL = "Não disponível";

// Valida se há ID na URL
if (!idFilme) {
    exibirErro("ID do filme não informado na URL.");
    throw new Error("ID do filme não informado na URL.");
}

// Busca os dados completos do filme no Cinemeta
fetch(`https://v3-cinemeta.strem.io/meta/movie/${idFilme}.json`)
    .then(resposta => {
        if (!resposta.ok) {
            throw new Error("Filme não encontrado na API.");
        }
        return resposta.json();
    })
    .then(dados => {
        const filme = dados.meta;
        if (!filme) {
            exibirErro("Dados do filme não encontrados.");
            return;
        }

        preencherPagina(filme);
    })
    .catch(erro => {
        console.error("Erro ao carregar filme:", erro);
        exibirErro(erro.message || "Não foi possível carregar o filme.");
    });

function preencherPagina(filme) {
    // Título da aba e da página
    document.title = filme.name || "Descrição do filme";
    if (elNome) elNome.textContent = filme.name || MSG_INDISPONIVEL;

    // Imagem de fundo do banner (com fallback)
    if (banner && filme.background) {
        banner.style.setProperty("--imagem-fundo", `url(${filme.background})`);
    } else if (banner) {
        banner.style.setProperty(
            "--imagem-fundo",
            "linear-gradient(180deg, #0c1224 0%, #141b2d 100%)"
        );
    }

    // Pôster
    if (elPoster) {
        elPoster.src = filme.poster || IMG_FALLBACK;
        elPoster.alt = `Cartaz do filme ${filme.name || ""}`;
        elPoster.onerror = () => {
            elPoster.src = IMG_FALLBACK;
        };
    }

    // Ano de lançamento (preferência: year > releaseInfo > extraído de released)
    const ano = filme.year
        || filme.releaseInfo
        || (filme.released ? String(filme.released).slice(0, 4) : null);
    if (elAno) elAno.textContent = ano ? String(ano) : MSG_INDISPONIVEL;

    // Nota IMDb com ícone de estrela
    if (elNota && elValorNota) {
        if (filme.imdbRating) {
            elValorNota.textContent = filme.imdbRating;
            elNota.style.display = "flex";
        } else {
            elNota.style.display = "none";
        }
    }

    // Sinopse
    if (elSinopse) {
        elSinopse.textContent = filme.description || MSG_INDISPONIVEL;
    }

    // Gêneros como etiquetas visuais (suporta ambos 'genres' e 'genre' da API)
    const generos = Array.isArray(filme.genres) ? filme.genres
        : Array.isArray(filme.genre) ? filme.genre
        : [];
    renderizarGeneros(elGeneros, generos);

    // Direção
    if (elDiretor) {
        const diretor = Array.isArray(filme.director) ? filme.director.join(", ")
            : filme.director || MSG_INDISPONIVEL;
        elDiretor.textContent = diretor;
    }

    // Elenco
    if (elElencoAvatares) {
        const elenco = Array.isArray(filme.cast) ? filme.cast
            : filme.cast ? [filme.cast] : [];
        renderizarElenco(elElencoAvatares, elenco);
    } else if (elElenco) {
        const elencoTexto = Array.isArray(filme.cast) ? filme.cast.join(", ")
            : filme.cast || MSG_INDISPONIVEL;
        elElenco.textContent = elencoTexto;
    }

    // Inicializa funcionalidades que precisam de autenticação
    inicializarFavorito();
    inicializarComentarios();

    // Data de lançamento formatada (fallback para ano)
    if (elReleased) {
        elReleased.textContent = formatarData(filme.released)
            || (ano ? String(ano) : MSG_INDISPONIVEL);
    }

    // Duração
    if (elRuntime) {
        elRuntime.textContent = filme.runtime ? `${filme.runtime}` : MSG_INDISPONIVEL;
    }
}

/* ---- Favoritos (estrela clicável) ---- */
async function inicializarFavorito() {
    if (!elBtnFavorito || !elFavoritoIcon) return;

    // Verifica se usuário está autenticado
    if (!estaAutenticado()) {
        elBtnFavorito.style.display = "none";
        return;
    }

    elBtnFavorito.style.display = "flex";

    // Desabilita até verificar estado
    elBtnFavorito.disabled = true;
    elFavoritoIcon.classList.remove("fa-solid");
    elFavoritoIcon.classList.add("fa-regular");
    elBtnFavorito.title = "Carregando...";

    // Verifica se já está nos favoritos
    await verificarFavorito();

    // Habilita após verificação
    elBtnFavorito.disabled = false;

    // Click para alternar favorito
    elBtnFavorito.addEventListener("click", async () => {
        if (elBtnFavorito.disabled) return;
        elBtnFavorito.disabled = true;

        const isFavorito = elFavoritoIcon.classList.contains("fa-solid");

        try {
            if (isFavorito) {
                // Remover dos favoritos
                const resp = await apiFetch(`/favorites/${encodeURIComponent(idFilme)}`, {
                    method: "DELETE"
                });
                if (resp.ok) {
                    elFavoritoIcon.classList.replace("fa-solid", "fa-regular");
                    elBtnFavorito.title = "Adicionar aos favoritos";
                    console.log("Removido dos favoritos:", idFilme);
                } else {
                    const erro = await resp.json();
                    alert(erro.message || "Erro ao remover dos favoritos.");
                }
            } else {
                // Adicionar aos favoritos
                const resp = await apiFetch("/favorites", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ movieId: idFilme })
                });
                if (resp.ok) {
                    elFavoritoIcon.classList.replace("fa-regular", "fa-solid");
                    elBtnFavorito.title = "Remover dos favoritos";
                    console.log("Adicionado aos favoritos:", idFilme);
                } else if (resp.status === 409 || resp.status === 400) {
                    // Já existe (conflito) -> trata como se já fosse favorito
                    console.log("Filme já favoritado (conflito), sincronizando UI");
                    elFavoritoIcon.classList.replace("fa-regular", "fa-solid");
                    elBtnFavorito.title = "Remover dos favoritos";
                } else {
                    const erro = await resp.json();
                    alert(erro.message || "Erro ao adicionar aos favoritos.");
                }
            }
        } catch (e) {
            console.error("Erro ao alternar favorito:", e);
            alert("Não foi possível atualizar favoritos. Verifique sua conexão.");
        } finally {
            elBtnFavorito.disabled = false;
        }
    });
}

async function verificarFavorito() {
    try {
        console.log("Verificando favorito para:", idFilme);
        const resp = await apiFetch(`/favorites/${encodeURIComponent(idFilme)}/exists`);
        console.log("Resposta exists:", resp.status, resp.ok);
        if (resp.ok) {
            const data = await resp.json();
            console.log("Dados favorito:", data);
            // Backend retorna { favorited: true } ou { exists: true }
            const isFav = data.favorited === true || data.exists === true;
            if (isFav) {
                elFavoritoIcon.classList.replace("fa-regular", "fa-solid");
                elBtnFavorito.title = "Remover dos favoritos";
                console.log("✅ Filme ESTÁ nos favoritos");
            } else {
                elFavoritoIcon.classList.replace("fa-solid", "fa-regular");
                elBtnFavorito.title = "Adicionar aos favoritos";
                console.log("❌ Filme NÃO está nos favoritos");
            }
        }
    } catch (e) {
        console.warn("Não foi possível verificar favorito:", e);
        // Em caso de erro, assume não favoritado
        elFavoritoIcon.classList.replace("fa-solid", "fa-regular");
        elBtnFavorito.title = "Adicionar aos favoritos";
    }
}

/* ---- Comentários (Reviews) ---- */
async function inicializarComentarios() {
    if (!elComentarioTexto || !elBtnPublicar || !elComentariosLista) return;

    // Carregar comentários existentes
    await carregarComentarios();

    // Configurar formulário
    if (!estaAutenticado()) {
        elComentarioTexto.disabled = true;
        elComentarioTexto.placeholder = "Faça login para comentar.";
        elBtnPublicar.disabled = true;
        elBtnPublicar.title = "Faça login para publicar comentários";
        return;
    }

    elComentarioTexto.addEventListener("input", () => {
        elBtnPublicar.disabled = elComentarioTexto.value.trim() === "";
    });
    elBtnPublicar.disabled = elComentarioTexto.value.trim() === "";

    elBtnPublicar.addEventListener("click", async () => {
        const texto = elComentarioTexto.value.trim();
        if (!texto) return;

        elBtnPublicar.disabled = true;
        elBtnPublicar.textContent = "Publicando...";

        try {
            const resp = await apiFetch("/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    movieId: idFilme,
                    comment: texto
                    // rating: null (opcional)
                })
            });

            if (resp.ok) {
                elComentarioTexto.value = "";
                elBtnPublicar.disabled = true;
                await carregarComentarios(); // Recarrega lista com novo comentário
            } else {
                const erro = await resp.json();
                alert(erro.message || "Erro ao publicar comentário.");
            }
        } catch (e) {
            console.error("Erro ao publicar comentário:", e);
            alert("Não foi possível publicar. Verifique sua conexão.");
        } finally {
            elBtnPublicar.textContent = "Publicar comentário";
            elBtnPublicar.disabled = elComentarioTexto.value.trim() === "";
        }
    });
}

async function carregarComentarios() {
    if (!elComentariosLista) return;

    elComentariosLista.innerHTML = '<p class="comentarios-carregando">Carregando comentários...</p>';

    try {
        const resp = await fetch(`${window.API_BASE || 'http://localhost:8081/api'}/reviews/movie/${encodeURIComponent(idFilme)}`);

        if (!resp.ok) {
            throw new Error(`Erro HTTP: ${resp.status}`);
        }

        const comentarios = await resp.json();

        if (!comentarios || comentarios.length === 0) {
            elComentariosLista.innerHTML = '<p class="comentarios-vazio">Ainda não há comentários. Seja o primeiro a compartilhar sua opinião!</p>';
            return;
        }

        elComentariosLista.innerHTML = "";
        comentarios.forEach(c => {
            const div = document.createElement("div");
            div.className = "comentario-item";
            const data = new Date(c.createdAt).toLocaleDateString("pt-BR", {
                day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
            });
            const estrelas = c.rating ? "★".repeat(c.rating) + "☆".repeat(5 - c.rating) : "";
            div.innerHTML = `
                <div class="comentario-cabecalho">
                    <span class="comentario-autor">${c.userName}</span>
                    <span class="comentario-data">${data}</span>
                    ${c.rating ? `<span class="comentario-nota">${estrelas}</span>` : ""}
                </div>
                <p class="comentario-texto">${c.comment}</p>
            `;
            elComentariosLista.appendChild(div);
        });
    } catch (e) {
        console.error("Erro ao carregar comentários:", e);
        elComentariosLista.innerHTML = '<p class="comentarios-erro">Erro ao carregar comentários.</p>';
    }
}

function renderizarGeneros(container, generos) {
    if (!container) return;
    container.innerHTML = "";

    if (!generos || generos.length === 0) {
        container.innerHTML = `<span style="color:var(--cor-texto-secundario); font-size:0.85rem;">${MSG_INDISPONIVEL}</span>`;
        return;
    }

    generos.forEach(genero => {
        const tag = document.createElement("span");
        tag.className = "tag-genero";
        tag.innerHTML = `<i class="fa-solid fa-tag"></i>${genero}`;
        container.appendChild(tag);
    });
}

function formatarData(iso) {
    if (!iso) return null;
    try {
        const data = new Date(iso);
        if (isNaN(data.getTime())) return null;
        return data.toLocaleDateString("pt-BR", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    } catch (e) {
        return null;
    }
}

function exibirErro(mensagem) {
    document.title = "Erro - MOVIE WATCH";
    if (elNome) elNome.textContent = "Erro ao carregar o filme";
    if (elSinopse) elSinopse.textContent = mensagem;
    if (banner) {
        banner.style.setProperty(
            "--imagem-fundo",
            "linear-gradient(180deg, #0c1224 0%, #141b2d 100%)"
        );
    }
}

/* ---- Elenco: avatares circulares com iniciais (fallback) ---- */
function getIniciais(nome) {
    if (!nome) return "?";
    const partes = nome.trim().split(/\s+/);
    if (partes.length >= 2) {
        return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
    }
    return partes[0][0].toUpperCase();
}

function renderizarElenco(container, elenco) {
    if (!container) return;
    container.innerHTML = "";

    if (!elenco || elenco.length === 0) {
        container.innerHTML = `<span style="color:var(--cor-texto-secundario); font-size:0.85rem;">${MSG_INDISPONIVEL}</span>`;
        return;
    }

    elenco.forEach(ator => {
        const wrapper = document.createElement("div");
        wrapper.className = "ator";

        const avatar = document.createElement("div");
        avatar.className = "avatar";
        avatar.setAttribute("aria-label", ator);
        avatar.textContent = getIniciais(ator);

        const nome = document.createElement("span");
        nome.className = "ator-nome";
        nome.textContent = ator;

        wrapper.appendChild(avatar);
        wrapper.appendChild(nome);
        container.appendChild(wrapper);
    });
}
