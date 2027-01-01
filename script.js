const FILA_APPS_SCRIPT_PADRAO = "https://script.google.com/macros/s/AKfycbwyJ-nFmlA-it0NxffbCNDoYKhidkIxQxNV9Ne9HldtB4wxgx6HlkY4We3xmxiuvEr-vA/exec";

const INTERACAO_CONFIG_PADRAO = {
    temaEvento: "natal",
    intensidadeTema: "media",
    senhaAdmin: "1234",
    textos: {
        titulo: "Sejam bem-vindos à P-53",
        subtitulo: "Escolha uma das opções abaixo para participar:",
        rodape: "© 2026 Comissão de Bem Estar e Lazer da P-53"
    },
    botoes: [
        {
            id: "btn-painel",
            titulo: "Painel de Informações",
            subtitulo: "Voos, clima, programação e destaques",
            url: "https://cobelp53.github.io/dashboard/",
            icone: "fa-solid fa-gauge-high",
            estilo: "cobel",
            visivel: true
        },
        {
            id: "btn-cinema",
            titulo: "Votação do Cine Pipoca",
            subtitulo: "Escolha o filme da próxima sessão",
            url: "https://forms.gle/qwL6BojTyCedSP1E7",
            icone: "fa-solid fa-film",
            estilo: "cinema",
            visivel: true
        },
        {
            id: "btn-galeria-fotos",
            titulo: "Galeria de Fotos",
            subtitulo: "Momentos e registros a bordo",
            url: "https://photos.app.goo.gl/qCg7F1HDynM1cPFw6",
            icone: "fa-solid fa-images",
            estilo: "galeria",
            visivel: true,
            sincronizarDashboardGaleria: true
        },
        {
            id: "btn-hotel",
            titulo: "Avaliação da Hotelaria",
            subtitulo: "Envie sua opinião sobre os serviços",
            url: "https://forms.office.com/Pages/ResponsePage.aspx?id=QWJvW1ea5EuOUB36cueaV7-gZajsPXNCm1V3cA01PN9UMzBIWkJMRTFRVExMUUVIODdWRUNNNzI3TiQlQCN0PWcu&origin=QRCode",
            icone: "fa-solid fa-hotel",
            estilo: "hotel",
            visivel: true
        },
        {
            id: "btn-whatsapp",
            titulo: "Fale com a Comissão",
            subtitulo: "Grupo oficial da COBEL P-53",
            url: "https://chat.whatsapp.com/FXOIekYQT9AJjZYmLCZxVd?s=hd&p=i&ilr=4",
            icone: "fa-brands fa-whatsapp",
            estilo: "whatsapp",
            visivel: true
        }
    ],
    telefones: []
};

let INTERACAO_CONFIG = JSON.parse(JSON.stringify(INTERACAO_CONFIG_PADRAO));
let albumUrlDashboard = "";

let filaConfigAtual = {
    urlAppsScriptFila: FILA_APPS_SCRIPT_PADRAO,
    limiteMaximo: 10,
    validadeMaximaSegundos: 600
};

// =========================================================================
// 🎉 TEMAS SAZONAIS (NATAL, RÉVEILLON COM FOGOS, CARNAVAL, PÁSCOA, JUNINA)
// =========================================================================
let fogosInteracaoRafId = null;
let fogosInteracaoResizeHandler = null;
let dashboardTemaConfig = null;
let albunsGoogleDashboard = [];
let filmesVotacaoInteracao = [];
let rankingVotosFilmesInteracao = [];
let votacaoConfigDashboard = {
    sheetId: "12uZTiil0aRZ80rlE3TNEMitlSn8E2cxZk4Srbefozk4",
    sheetName: "Respostas ao formulário 1",
    voteColumnIndex: 1
};
let filmesInteracaoRafId = null;
let filmesInteracaoPausado = false;
let filmesInteracaoTimerRetomar = null;

function pararFogosInteracao() {
    if (fogosInteracaoRafId) {
        cancelAnimationFrame(fogosInteracaoRafId);
        fogosInteracaoRafId = null;
    }
    if (fogosInteracaoResizeHandler) {
        window.removeEventListener('resize', fogosInteracaoResizeHandler);
        fogosInteracaoResizeHandler = null;
    }
}

function iniciarFogosInteracao(container, nivel) {
    pararFogosInteracao();
    const canvas = document.createElement('canvas');
    canvas.className = 'tema-fogos-canvas';
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ajustar = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    ajustar();
    fogosInteracaoResizeHandler = ajustar;
    window.addEventListener('resize', fogosInteracaoResizeHandler);

    const cfgN = {
        baixa: { intervaloMs: 2600, particulas: 24, alpha: 0.56, maxF: 2 },
        media: { intervaloMs: 1550, particulas: 34, alpha: 0.72, maxF: 3 },
        alta:  { intervaloMs: 950,  particulas: 46, alpha: 0.85, maxF: 4 }
    }[nivel] || { intervaloMs: 1550, particulas: 34, alpha: 0.72, maxF: 3 };

    const cores = ['#fde047', '#fbbf24', '#f59e0b', '#ffffff', '#38bdf8', '#f472b6', '#a78bfa', '#34d399'];
    const foguetes = [];
    const faiscas = [];
    let ultimo = 0;

    const lancar = () => {
        if (foguetes.length >= cfgN.maxF) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        foguetes.push({
            x: w * (0.1 + Math.random() * 0.8),
            y: h + 10,
            vx: (Math.random() - 0.5) * 1.2,
            vy: -(6.8 + Math.random() * 3.0),
            alvoY: h * (0.12 + Math.random() * 0.42),
            cor: cores[Math.floor(Math.random() * cores.length)]
        });
    };

    const explodir = (x, y, corBase) => {
        const corSec = cores[Math.floor(Math.random() * cores.length)];
        for (let i = 0; i < cfgN.particulas; i++) {
            const ang = (Math.PI * 2 * i) / cfgN.particulas + (Math.random() - 0.5) * 0.16;
            const vel = 1.2 + Math.random() * 3.5;
            faiscas.push({
                x, y,
                vx: Math.cos(ang) * vel,
                vy: Math.sin(ang) * vel,
                vida: 1,
                dec: 0.012 + Math.random() * 0.012,
                tam: 1.4 + Math.random() * 2.0,
                cor: i % 3 === 0 ? corSec : corBase
            });
        }
    };

    lancar();
    setTimeout(() => { if (fogosInteracaoRafId) lancar(); }, 450);

    const animar = (ts) => {
        if (!document.body.contains(canvas)) {
            pararFogosInteracao();
            return;
        }
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        if (ts - ultimo > cfgN.intervaloMs * (0.7 + Math.random() * 0.6)) {
            lancar();
            ultimo = ts;
        }
        for (let i = foguetes.length - 1; i >= 0; i--) {
            const f = foguetes[i];
            f.x += f.vx; f.y += f.vy; f.vy += 0.08;
            ctx.save();
            ctx.globalAlpha = cfgN.alpha * 0.85;
            ctx.fillStyle = f.cor;
            ctx.beginPath(); ctx.arc(f.x, f.y, 2, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            if (f.y <= f.alvoY || f.vy >= -0.6) {
                explodir(f.x, f.y, f.cor);
                foguetes.splice(i, 1);
            }
        }
        for (let i = faiscas.length - 1; i >= 0; i--) {
            const p = faiscas[i];
            p.x += p.vx; p.y += p.vy;
            p.vx *= 0.982; p.vy = p.vy * 0.982 + 0.045;
            p.vida -= p.dec;
            if (p.vida <= 0) { faiscas.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.vida * cfgN.alpha);
            ctx.fillStyle = p.cor;
            ctx.shadowColor = p.cor; ctx.shadowBlur = 7;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.tam, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
        fogosInteracaoRafId = requestAnimationFrame(animar);
    };
    fogosInteracaoRafId = requestAnimationFrame(animar);
}

function parsearDataHoraInteracao(str) {
    if (!str || typeof str !== 'string') return null;
    const dt = new Date(str.trim().replace(' ', 'T'));
    return isNaN(dt.getTime()) ? null : dt.getTime();
}

function resolverTemaAtivoInteracao() {
    const agora = Date.now();
    const agenda = Array.isArray(dashboardTemaConfig?.agendamentoTemas) ? dashboardTemaConfig.agendamentoTemas : [];
    for (const item of agenda) {
        if (!item || !item.tema) continue;
        const ini = parsearDataHoraInteracao(item.inicio);
        const fim = parsearDataHoraInteracao(item.fim);
        if (ini !== null && agora < ini) continue;
        if (fim !== null && agora > fim) continue;
        if (ini !== null || fim !== null) {
            return {
                tema: String(item.tema).toLowerCase(),
                intensidade: String(item.intensidade || dashboardTemaConfig?.intensidadeTema || 'media').toLowerCase()
            };
        }
    }
    if (dashboardTemaConfig && typeof dashboardTemaConfig.temaEvento === 'string') {
        return {
            tema: dashboardTemaConfig.temaEvento.toLowerCase(),
            intensidade: String(dashboardTemaConfig.intensidadeTema || INTERACAO_CONFIG.intensidadeTema || 'media').toLowerCase()
        };
    }
    return {
        tema: String(INTERACAO_CONFIG.temaEvento || 'nenhum').toLowerCase(),
        intensidade: String(INTERACAO_CONFIG.intensidadeTema || 'media').toLowerCase()
    };
}

function aplicarTemaEvento(tema, intensidade) {
    const t = (tema || 'nenhum').toLowerCase();
    const nivel = (intensidade || INTERACAO_CONFIG.intensidadeTema || 'media').toLowerCase();
    document.body.setAttribute('data-tema-evento', t);
    document.body.setAttribute('data-tema-intensidade', nivel);

    const borda = document.getElementById('evento-borda-layer');
    const particulas = document.getElementById('evento-particulas-layer');
    if (!borda || !particulas) return;

    pararFogosInteracao();
    borda.innerHTML = '';
    particulas.innerHTML = '';

    if (t === 'nenhum') return;

    const presetsIntensidade = {
        baixa: { qtdParticulas: 10, opacidadeBase: 0.20, brilhoMult: 0.55, qtdLuzes: 12, tamanhoExtra: -1 },
        media: { qtdParticulas: 20, opacidadeBase: 0.34, brilhoMult: 1.0, qtdLuzes: 18, tamanhoExtra: 0 },
        alta: { qtdParticulas: 34, opacidadeBase: 0.52, brilhoMult: 1.45, qtdLuzes: 24, tamanhoExtra: 2 }
    };
    const intCfg = presetsIntensidade[nivel] || presetsIntensidade.media;

    const paletas = {
        natal: {
            luzes: ['#ff4d4f', '#fde047', '#4ade80', '#38bdf8'],
            simbolos: ['❄', '•', '✦'],
            coresParticulas: ['#e0f2fe', '#ffffff', '#bae6fd']
        },
        reveillon: {
            fogos: true
        },
        carnaval: {
            carnavalEspecial: true,
            coresParticulas: ['#f43f5e', '#facc15', '#22c55e', '#38bdf8', '#c084fc', '#fb923c']
        },
        pascoa: {
            simbolos: ['✦', '•', '✿'],
            coresParticulas: ['#fbcfe8', '#fef08a', '#a7f3d0', '#ddd6fe']
        },
        junina: {
            bandeirinhas: ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#f97316', '#ec4899'],
            simbolos: ['✦', '•'],
            coresParticulas: ['#fde047', '#fb923c']
        }
    };

    const cfg = paletas[t];
    if (!cfg) return;

    if (cfg.bandeirinhas) {
        const fioTopo = document.createElement('div');
        fioTopo.className = 'evento-fio evento-fio-topo';
        fioTopo.style.opacity = String(Math.min(1, 0.65 * intCfg.brilhoMult + 0.25));
        for (let i = 0; i < intCfg.qtdLuzes; i++) {
            const b = document.createElement('span');
            b.className = 'evento-bandeirinha';
            b.style.borderTopColor = cfg.bandeirinhas[i % cfg.bandeirinhas.length];
            fioTopo.appendChild(b);
        }
        borda.appendChild(fioTopo);
    } else if (cfg.luzes) {
        const glowBlur = Math.round(8 * intCfg.brilhoMult);
        const glowSpread = Math.max(1, Math.round(2 * intCfg.brilhoMult));
        ['evento-fio-topo', 'evento-fio-base'].forEach(cls => {
            const fio = document.createElement('div');
            fio.className = `evento-fio ${cls}`;
            fio.style.opacity = nivel === 'baixa' ? '0.68' : '1';
            for (let i = 0; i < intCfg.qtdLuzes; i++) {
                const l = document.createElement('span');
                const cor = cfg.luzes[i % cfg.luzes.length];
                l.className = 'evento-lampada';
                l.style.background = cor;
                l.style.boxShadow = `0 0 ${glowBlur}px ${glowSpread}px ${cor}cc`;
                l.style.animationDelay = `${((i % 4) * 0.4).toFixed(2)}s`;
                fio.appendChild(l);
            }
            borda.appendChild(fio);
        });
    }

    if (cfg.fogos) {
        iniciarFogosInteracao(particulas, nivel);
        return;
    }

    if (cfg.carnavalEspecial) {
        const qtdConfetes = Math.max(16, Math.round(intCfg.qtdParticulas * 0.85));
        for (let i = 0; i < qtdConfetes; i++) {
            const c = document.createElement('span');
            c.className = `carnaval-confete${i % 3 === 0 ? ' redondo' : ''}`;
            const cor = cfg.coresParticulas[i % cfg.coresParticulas.length];
            const w = i % 3 === 0 ? (9 + (i % 4) * 3) : (11 + (i % 4) * 3);
            const h = i % 3 === 0 ? w : (6 + (i % 3) * 2);
            c.style.width = `${w}px`;
            c.style.height = `${h}px`;
            c.style.background = cor;
            c.style.boxShadow = `0 0 6px ${cor}88`;
            c.style.left = `${((i * (94 / qtdConfetes) + (i % 5) * 1.5 + 2) % 96).toFixed(1)}%`;
            c.style.animationDuration = `${6.0 + (i % 5) * 1.4}s`;
            c.style.animationDelay = `${-(i * 0.65).toFixed(2)}s`;
            c.style.opacity = `${Math.min(0.94, intCfg.opacidadeBase + 0.34).toFixed(2)}`;
            particulas.appendChild(c);
        }
        const qtdSerp = Math.max(6, Math.round(intCfg.qtdParticulas * 0.28));
        for (let i = 0; i < qtdSerp; i++) {
            const s = document.createElement('span');
            s.className = 'carnaval-serpentina';
            const cor = cfg.coresParticulas[(i + 2) % cfg.coresParticulas.length];
            s.style.background = `linear-gradient(180deg, ${cor}, #ffffffcc, ${cor})`;
            s.style.left = `${((i * (90 / qtdSerp) + 4) % 95).toFixed(1)}%`;
            s.style.animationDuration = `${8.0 + (i % 4) * 1.6}s`;
            s.style.animationDelay = `${-(i * 1.2).toFixed(2)}s`;
            s.style.opacity = `${Math.min(0.88, intCfg.opacidadeBase + 0.28).toFixed(2)}`;
            particulas.appendChild(s);
        }
        const simbs = ['🎭', '🎉', '🎭', '🎶', '✨'];
        const qtdM = nivel === 'baixa' ? 5 : (nivel === 'alta' ? 11 : 7);
        for (let i = 0; i < qtdM; i++) {
            const m = document.createElement('span');
            m.className = 'carnaval-mascara';
            m.textContent = simbs[i % simbs.length];
            m.style.left = `${((i * (88 / qtdM) + 5) % 93).toFixed(1)}%`;
            m.style.fontSize = `${22 + (i % 3) * 5 + Math.max(0, intCfg.tamanhoExtra)}px`;
            m.style.animationDuration = `${10 + (i % 4) * 2.2}s`;
            m.style.animationDelay = `${-(i * 1.6).toFixed(2)}s`;
            m.style.opacity = `${Math.min(0.88, intCfg.opacidadeBase + 0.30).toFixed(2)}`;
            particulas.appendChild(m);
        }
        return;
    }

    for (let i = 0; i < intCfg.qtdParticulas; i++) {
        const p = document.createElement('span');
        p.className = 'evento-particula';
        p.textContent = cfg.simbolos[i % cfg.simbolos.length];
        p.style.left = `${((i * (94 / intCfg.qtdParticulas) + (i % 3) * 1.7 + 2) % 96).toFixed(1)}%`;
        p.style.color = cfg.coresParticulas[i % cfg.coresParticulas.length];
        p.style.fontSize = `${Math.max(7, 9 + (i % 4) * 3 + intCfg.tamanhoExtra)}px`;
        p.style.animationDuration = `${10 + (i % 5) * 2.2}s`;
        p.style.animationDelay = `${-(i * 1.1).toFixed(1)}s`;
        p.style.opacity = `${Math.min(0.85, intCfg.opacidadeBase + (i % 4) * 0.08).toFixed(2)}`;
        particulas.appendChild(p);
    }
}

function interacaoAbrirVitrineAlbuns(event) {
    if (!Array.isArray(albunsGoogleDashboard) || albunsGoogleDashboard.length <= 1) {
        return true;
    }
    if (event) event.preventDefault();
    const modal = document.getElementById('interacao-modal-albuns');
    const grid = document.getElementById('interacao-albuns-grid');
    if (!modal || !grid) return true;
    grid.innerHTML = albunsGoogleDashboard.map(alb => `
        <a class="album-vitrine-card" href="${escapeHtml(alb.url)}" target="_blank" rel="noopener noreferrer" onclick="interacaoFecharVitrineAlbuns()">
            <span class="album-vitrine-icone">📸</span>
            <span class="album-vitrine-info">
                <strong>${escapeHtml(alb.nome)}</strong>
                <small>Abrir no Google Fotos ↗</small>
            </span>
        </a>
    `).join('');
    modal.classList.add('aberto');
    return false;
}

function interacaoFecharVitrineAlbuns() {
    const modal = document.getElementById('interacao-modal-albuns');
    if (modal) modal.classList.remove('aberto');
}

// =========================================================================
// 🎨 RENDERIZAÇÃO PRINCIPAL (TEXTOS, BOTÕES E TELEFONES)
// =========================================================================
function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

const IMAGENS_BOTAO_PADRAO = {
    cobel: "imagens/btn-painel.jpg",
    cinema: "imagens/btn-cinema.jpg",
    galeria: "imagens/btn-galeria.jpg",
    hotel: "imagens/btn-hotel.jpg",
    whatsapp: "imagens/btn-whatsapp.jpg"
};

function obterImagemBotao(b) {
    if (b && typeof b.imagem === 'string' && b.imagem.trim() !== '') {
        return b.imagem.trim();
    }
    const estilo = (b && b.estilo) || '';
    return IMAGENS_BOTAO_PADRAO[estilo] || '';
}

function renderizarInterfaceInteracao() {
    const titEl = document.getElementById('interacao-titulo');
    const subEl = document.getElementById('interacao-subtitulo');
    const rodEl = document.getElementById('interacao-rodape-texto');

    if (titEl) titEl.textContent = INTERACAO_CONFIG.textos?.titulo || INTERACAO_CONFIG_PADRAO.textos.titulo;
    if (subEl) subEl.textContent = INTERACAO_CONFIG.textos?.subtitulo || INTERACAO_CONFIG_PADRAO.textos.subtitulo;
    if (rodEl) rodEl.textContent = INTERACAO_CONFIG.textos?.rodape || INTERACAO_CONFIG_PADRAO.textos.rodape;

    const temaRes = resolverTemaAtivoInteracao();
    aplicarTemaEvento(temaRes.tema, temaRes.intensidade);

    // Botões
    const listaEl = document.getElementById('interacao-button-list');
    if (listaEl) {
        const botoesVisiveis = (INTERACAO_CONFIG.botoes || []).filter(b => b.visivel !== false);
        listaEl.innerHTML = botoesVisiveis.map(b => {
            const ehCinema = b.id === 'btn-cinema' || b.estilo === 'cinema';
            const ehGaleriaSync = Boolean(b.sincronizarDashboardGaleria || b.id === 'btn-galeria-fotos');
            const href = (ehGaleriaSync && albumUrlDashboard) ? albumUrlDashboard : (b.url || '#');
            const onclickAttr = ehGaleriaSync ? ' onclick="return interacaoAbrirVitrineAlbuns(event)"' : '';
            const estilo = b.estilo || 'neutro';
            const imagemUrl = obterImagemBotao(b);

            if (ehCinema) {
                return `
                    <div class="btn-cinema-vitrine-card">
                        <div class="btn-cinema-vitrine-topo">
                            <div class="btn-cinema-vitrine-titulos">
                                <strong>${escapeHtml(b.titulo || 'Votação do Cine Pipoca')}</strong>
                                <small>Toque no pôster para ver o trailer</small>
                            </div>
                            <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="btn-cinema-votar-link" title="Abrir formulário de votação de filmes">🗳️ Votar ↗</a>
                        </div>
                        <div class="interacao-filmes-viewport" id="interacao-filmes-viewport">
                            <div class="interacao-filmes-track" id="interacao-filmes-track">
                                ${gerarHtmlFilmesInteracao()}
                            </div>
                        </div>
                    </div>
                `;
            }

            if (imagemUrl) {
                return `
                    <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"${onclickAttr} class="btn btn-${escapeHtml(estilo)} btn-com-imagem">
                        <img src="${escapeHtml(imagemUrl)}" alt="" class="btn-bg-img" aria-hidden="true" loading="eager">
                        <span class="btn-scrim" aria-hidden="true"></span>
                        <span class="btn-label">
                            <strong>${escapeHtml(b.titulo)}</strong>
                            ${b.subtitulo ? `<small>${escapeHtml(b.subtitulo)}</small>` : ''}
                        </span>
                        <i class="fa-solid fa-chevron-right btn-arrow" aria-hidden="true"></i>
                    </a>
                `;
            }

            const iconeRaw = (b.icone || 'fa-solid fa-link').trim();
            const iconeHtml = /\bfa-/.test(iconeRaw)
                ? `<i class="${escapeHtml(iconeRaw)}"></i>`
                : `<span>${escapeHtml(iconeRaw)}</span>`;
            return `
                <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"${onclickAttr} class="btn btn-${escapeHtml(estilo)}">
                    <span class="btn-icon">${iconeHtml}</span>
                    <span class="btn-label">
                        <strong>${escapeHtml(b.titulo)}</strong>
                        ${b.subtitulo ? `<small>${escapeHtml(b.subtitulo)}</small>` : ''}
                    </span>
                    <i class="fa-solid fa-chevron-right btn-arrow" aria-hidden="true"></i>
                </a>
            `;
        }).join('');

        // Efeito cascata suave
        listaEl.querySelectorAll('.btn, .btn-cinema-vitrine-card').forEach((botao, index) => {
            botao.style.opacity = "0";
            botao.style.transform = "translateY(14px)";
            botao.style.transition = "opacity 0.4s ease, transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
            setTimeout(() => {
                botao.style.opacity = "1";
                botao.style.transform = "translateY(0)";
                setTimeout(() => {
                    botao.style.transition = "";
                    botao.style.transform = "";
                }, 420);
            }, index * 85);
        });

        iniciarAutoScrollFilmesInteracao();
    }

    // Telefones úteis
    const telSec = document.getElementById('interacao-telefones-secao');
    const telLista = document.getElementById('interacao-telefones-lista');
    const telefones = (INTERACAO_CONFIG.telefones || []).filter(t => t && (t.nome || t.numero));
    if (telSec && telLista) {
        if (telefones.length === 0) {
            telSec.style.display = 'none';
        } else {
            telLista.innerHTML = telefones.map(t => {
                const limpo = String(t.numero || '').replace(/[^\d+]/g, '');
                const tag = limpo.length >= 4 ? 'a' : 'div';
                const hrefAttr = tag === 'a' ? ` href="tel:${escapeHtml(limpo)}"` : '';
                return `
                    <${tag}${hrefAttr} class="telefone-item">
                        <div>
                            <span class="telefone-nome">${escapeHtml(t.nome)}</span>
                            ${t.obs ? `<span class="telefone-obs">${escapeHtml(t.obs)}</span>` : ''}
                        </div>
                        <span class="telefone-numero"><i class="fa-solid fa-phone" style="margin-right:4px;font-size:0.75rem;"></i>${escapeHtml(t.numero)}</span>
                    </${tag}>
                `;
            }).join('');
            telSec.style.display = 'block';
        }
    }
}

// =========================================================================
// 🍽️ BARGRAPH AO VIVO — FILA DO REFEITÓRIO (SOMENTE GET)
// =========================================================================
function formatarStatusFila(qtd, maxLimite) {
    const limite = Math.max(5, Number(maxLimite) || 10);
    if (qtd > limite) return { texto: `Acima de ${limite} pessoas`, nivel: 'lotada' };
    if (qtd <= 0) return { texto: 'Sem fila no momento', nivel: 'livre' };
    if (qtd === 1) return { texto: '1 pessoa na fila', nivel: 'livre' };
    const prop = qtd / limite;
    if (prop <= 0.35) return { texto: `${qtd} pessoas na fila`, nivel: 'livre' };
    if (prop <= 0.70) return { texto: `${qtd} pessoas na fila`, nivel: 'moderada' };
    return { texto: `${qtd} pessoas na fila`, nivel: 'alta' };
}

function formatarTempoRelativo(idadeSegundos) {
    if (idadeSegundos < 45) return 'Atualizado agora';
    const min = Math.round(idadeSegundos / 60);
    return min === 1 ? 'Há 1 min' : `Há ${min} min`;
}

function renderizarFilaInteracao(dados) {
    const card = document.getElementById('interacao-fila-card');
    const qtdEl = document.getElementById('interacao-fila-qtd');
    const statusEl = document.getElementById('interacao-fila-status');
    const tempoEl = document.getElementById('interacao-fila-tempo');
    const barEl = document.getElementById('interacao-fila-bargraph');
    if (!card || !qtdEl || !statusEl || !tempoEl) return;

    if (!dados || typeof dados.count !== 'number' || !dados.updatedAt) {
        card.style.display = 'none';
        return;
    }

    const idadeSegundos = typeof dados.idadeSegundos === 'number'
        ? dados.idadeSegundos
        : Math.max(0, Math.floor((Date.now() - dados.updatedAt) / 1000));

    if (idadeSegundos > (filaConfigAtual.validadeMaximaSegundos || 600)) {
        card.style.display = 'none';
        return;
    }

    const maxLimite = Math.max(5, Number(filaConfigAtual.limiteMaximo) || Number(dados.maxLimite) || 10);
    const acimaDoLimite = dados.count > maxLimite || (Boolean(dados.acimaDoLimite || dados.acimaDe10) && !filaConfigAtual.limiteMaximo);
    const qtdExibida = acimaDoLimite ? (maxLimite + 1) : Math.max(0, Math.round(dados.count));
    const info = formatarStatusFila(qtdExibida, maxLimite);

    card.className = `fila-card nivel-${info.nivel}`;
    qtdEl.textContent = acimaDoLimite ? `${maxLimite}+` : String(qtdExibida);
    statusEl.textContent = info.texto;
    tempoEl.textContent = formatarTempoRelativo(idadeSegundos);

    if (barEl) {
        const segs = barEl.querySelectorAll('.fila-bar-seg');
        const ativos = acimaDoLimite
            ? 10
            : (qtdExibida <= 0 ? 0 : Math.min(10, Math.max(1, Math.round((qtdExibida / maxLimite) * 10))));
        segs.forEach((seg, idx) => {
            seg.className = 'fila-bar-seg';
            const pos = idx + 1;
            if (acimaDoLimite) {
                seg.classList.add('ativo-lotada');
            } else if (pos <= ativos) {
                seg.classList.add(`ativo-${pos}`);
            }
        });
    }

    card.style.display = 'flex';
}

async function atualizarFilaInteracao() {
    const url = (filaConfigAtual.urlAppsScriptFila || FILA_APPS_SCRIPT_PADRAO).trim();
    if (!url.startsWith('https://script.google.com/')) return;
    try {
        const sep = url.includes('?') ? '&' : '?';
        const resp = await fetch(`${url}${sep}action=get&t=${Date.now()}`, { method: 'GET', cache: 'no-store' });
        if (!resp.ok) return;
        const json = await resp.json();
        if (json && json.ok && json.online !== false && typeof json.count === 'number') {
            renderizarFilaInteracao(json);
        } else {
            renderizarFilaInteracao(null);
        }
    } catch (e) {}
}

// =========================================================================
// ⚙️ PAINEL ADMIN DA INTERAÇÃO (SENHA, ABAS, EDIÇÃO E SAVE NO GITHUB)
// =========================================================================
function interacaoAbrirPopupSenha() {
    const pop = document.getElementById('interacao-popup-senha');
    const campo = document.getElementById('interacao-campo-senha');
    if (campo) campo.value = '';
    if (pop) pop.classList.add('aberto');
    setTimeout(() => campo && campo.focus(), 60);
}

function interacaoFecharPopupSenha() {
    const pop = document.getElementById('interacao-popup-senha');
    if (pop) pop.classList.remove('aberto');
}

function interacaoTeclaSenha(acao) {
    const campo = document.getElementById('interacao-campo-senha');
    if (!campo) return;
    if (acao === 'limpar') campo.value = '';
    else if (acao === 'apagar') campo.value = campo.value.slice(0, -1);
    else campo.value += String(acao);
    campo.focus();
}

function interacaoVerificarSenha() {
    const campo = document.getElementById('interacao-campo-senha');
    const digitada = (campo?.value || '').trim();
    const correta = String(INTERACAO_CONFIG.senhaAdmin || '1234').trim();
    if (digitada === correta) {
        interacaoFecharPopupSenha();
        interacaoAbrirAdmin();
    } else {
        alert('Senha incorreta!');
        if (campo) { campo.value = ''; campo.focus(); }
    }
}

function interacaoAbrirAdmin() {
    interacaoPopularFormularioAdmin();
    const modal = document.getElementById('interacao-modal-admin');
    if (modal) modal.classList.add('aberto');
}

function interacaoFecharAdmin() {
    const modal = document.getElementById('interacao-modal-admin');
    if (modal) modal.classList.remove('aberto');
    aplicarTemaEvento(INTERACAO_CONFIG.temaEvento || 'nenhum', INTERACAO_CONFIG.intensidadeTema || 'media');
}

function interacaoAbrirAba(evt, tabId) {
    document.querySelectorAll('.admin-tab-pane').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
    const pane = document.getElementById(tabId);
    if (pane) pane.classList.add('active');
    if (evt && evt.currentTarget) evt.currentTarget.classList.add('active');
}

function interacaoPopularFormularioAdmin() {
    document.getElementById('adm-tema-evento').value = INTERACAO_CONFIG.temaEvento || 'nenhum';
    document.getElementById('adm-tema-intensidade').value = INTERACAO_CONFIG.intensidadeTema || 'media';
    document.getElementById('adm-titulo').value = INTERACAO_CONFIG.textos?.titulo || '';
    document.getElementById('adm-subtitulo').value = INTERACAO_CONFIG.textos?.subtitulo || '';
    document.getElementById('adm-rodape').value = INTERACAO_CONFIG.textos?.rodape || '';
    document.getElementById('adm-senha').value = INTERACAO_CONFIG.senhaAdmin || '1234';

    document.getElementById('adm-git-owner').value = localStorage.getItem('cobel_interacao_git_owner') || 'cobelp53';
    document.getElementById('adm-git-repo').value = localStorage.getItem('cobel_interacao_git_repo') || 'interacao';
    document.getElementById('adm-git-branch').value = localStorage.getItem('cobel_interacao_git_branch') || 'main';
    document.getElementById('adm-git-token').value = localStorage.getItem('cobel_git_token') || '';

    interacaoRenderBotoesAdmin();
    interacaoRenderTelefonesAdmin();
}

function interacaoRenderBotoesAdmin() {
    const cont = document.getElementById('adm-lista-botoes');
    if (!cont) return;
    const estilos = [
        { val: 'cobel', label: 'Dourado (Painel)' },
        { val: 'cinema', label: 'Vermelho (Cinema)' },
        { val: 'galeria', label: 'Roxo (Galeria)' },
        { val: 'hotel', label: 'Azul (Hotelaria)' },
        { val: 'whatsapp', label: 'Verde (WhatsApp)' },
        { val: 'neutro', label: 'Cinza Glass' }
    ];
    cont.innerHTML = (INTERACAO_CONFIG.botoes || []).map((b, idx) => `
        <div class="admin-item-card" data-idx="${idx}">
            <div class="admin-item-grid">
                <div class="admin-field" style="margin:0;">
                    <label>Título:</label>
                    <input type="text" class="adm-btn-titulo" value="${escapeHtml(b.titulo)}">
                </div>
                <div class="admin-field" style="margin:0;">
                    <label>Subtítulo:</label>
                    <input type="text" class="adm-btn-subtitulo" value="${escapeHtml(b.subtitulo || '')}">
                </div>
            </div>
            <div class="admin-field" style="margin:0;">
                <label>Link (URL):</label>
                <input type="text" class="adm-btn-url" value="${escapeHtml(b.url || '')}">
            </div>
            <div class="admin-item-grid">
                <div class="admin-field" style="margin:0;">
                    <label>Imagem de fundo (opcional):</label>
                    <input type="text" class="adm-btn-imagem" value="${escapeHtml(b.imagem || '')}" placeholder="Automática pela cor (ou imagens/...)">
                </div>
                <div class="admin-field" style="margin:0;">
                    <label>Cor / Tema do botão:</label>
                    <select class="adm-btn-estilo">
                        ${estilos.map(e => `<option value="${e.val}" ${b.estilo === e.val ? 'selected' : ''}>${e.label}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="admin-item-footer">
                <label style="font-size:0.8rem;display:flex;align-items:center;gap:6px;cursor:pointer;">
                    <input type="checkbox" class="adm-btn-visivel" ${b.visivel !== false ? 'checked' : ''}> Visível
                </label>
                <div style="display:flex;gap:6px;">
                    <button type="button" class="btn-adm-sec" style="padding:5px 9px;" onclick="interacaoMoverBotaoAdmin(${idx}, -1)">⬆️</button>
                    <button type="button" class="btn-adm-sec" style="padding:5px 9px;" onclick="interacaoMoverBotaoAdmin(${idx}, 1)">⬇️</button>
                    <button type="button" class="btn-adm-del" onclick="interacaoExcluirBotaoAdmin(${idx})">❌ Excluir</button>
                </div>
            </div>
        </div>
    `).join('');
}

function interacaoColetarBotoesAdmin() {
    const cards = document.querySelectorAll('#adm-lista-botoes .admin-item-card');
    if (!cards.length) return INTERACAO_CONFIG.botoes || [];
    return Array.from(cards).map((card, i) => {
        const ant = (INTERACAO_CONFIG.botoes || [])[i] || {};
        return {
            ...ant,
            titulo: card.querySelector('.adm-btn-titulo').value.trim(),
            subtitulo: card.querySelector('.adm-btn-subtitulo').value.trim(),
            url: card.querySelector('.adm-btn-url').value.trim(),
            imagem: (card.querySelector('.adm-btn-imagem')?.value || '').trim(),
            estilo: card.querySelector('.adm-btn-estilo').value,
            visivel: card.querySelector('.adm-btn-visivel').checked
        };
    });
}

function interacaoAdicionarBotaoAdmin() {
    INTERACAO_CONFIG.botoes = interacaoColetarBotoesAdmin();
    INTERACAO_CONFIG.botoes.push({
        id: `btn-${Date.now()}`,
        titulo: 'Novo Link',
        subtitulo: 'Descrição curta',
        url: 'https://',
        icone: 'fa-solid fa-star',
        estilo: 'neutro',
        visivel: true
    });
    interacaoRenderBotoesAdmin();
}

function interacaoMoverBotaoAdmin(idx, delta) {
    INTERACAO_CONFIG.botoes = interacaoColetarBotoesAdmin();
    const novo = idx + delta;
    if (novo < 0 || novo >= INTERACAO_CONFIG.botoes.length) return;
    const tmp = INTERACAO_CONFIG.botoes[idx];
    INTERACAO_CONFIG.botoes[idx] = INTERACAO_CONFIG.botoes[novo];
    INTERACAO_CONFIG.botoes[novo] = tmp;
    interacaoRenderBotoesAdmin();
}

function interacaoExcluirBotaoAdmin(idx) {
    INTERACAO_CONFIG.botoes = interacaoColetarBotoesAdmin();
    INTERACAO_CONFIG.botoes.splice(idx, 1);
    interacaoRenderBotoesAdmin();
}

function interacaoRenderTelefonesAdmin() {
    const cont = document.getElementById('adm-lista-telefones');
    if (!cont) return;
    const tels = INTERACAO_CONFIG.telefones || [];
    if (!tels.length) {
        cont.innerHTML = '<p class="admin-hint" style="margin:0;">Nenhum telefone cadastrado ainda. Clique em <strong>➕ Novo Telefone</strong> para adicionar ramais ou contatos úteis.</p>';
        return;
    }
    cont.innerHTML = tels.map((t, idx) => `
        <div class="admin-item-card" data-idx="${idx}">
            <div class="admin-item-grid">
                <div class="admin-field" style="margin:0;">
                    <label>Setor / Nome:</label>
                    <input type="text" class="adm-tel-nome" value="${escapeHtml(t.nome || '')}" placeholder="Ex: Enfermaria">
                </div>
                <div class="admin-field" style="margin:0;">
                    <label>Ramal / Telefone:</label>
                    <input type="text" class="adm-tel-numero" value="${escapeHtml(t.numero || '')}" placeholder="Ex: Ramal 1234">
                </div>
            </div>
            <div class="admin-field" style="margin:0;">
                <label>Observação (opcional):</label>
                <input type="text" class="adm-tel-obs" value="${escapeHtml(t.obs || '')}" placeholder="Ex: Atendimento 24h">
            </div>
            <div class="admin-item-footer">
                <span></span>
                <button type="button" class="btn-adm-del" onclick="interacaoExcluirTelefoneAdmin(${idx})">❌ Excluir</button>
            </div>
        </div>
    `).join('');
}

function interacaoColetarTelefonesAdmin() {
    const cards = document.querySelectorAll('#adm-lista-telefones .admin-item-card');
    return Array.from(cards).map(card => ({
        nome: card.querySelector('.adm-tel-nome').value.trim(),
        numero: card.querySelector('.adm-tel-numero').value.trim(),
        obs: card.querySelector('.adm-tel-obs').value.trim()
    })).filter(t => t.nome || t.numero);
}

function interacaoAdicionarTelefoneAdmin() {
    INTERACAO_CONFIG.telefones = interacaoColetarTelefonesAdmin();
    INTERACAO_CONFIG.telefones.push({ nome: '', numero: '', obs: '' });
    interacaoRenderTelefonesAdmin();
}

function interacaoExcluirTelefoneAdmin(idx) {
    INTERACAO_CONFIG.telefones = interacaoColetarTelefonesAdmin();
    INTERACAO_CONFIG.telefones.splice(idx, 1);
    interacaoRenderTelefonesAdmin();
}

function setAdminStatus(msg, erro = false) {
    const el = document.getElementById('admin-status-msg');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
    el.style.background = erro ? '#fef2f2' : '#ecfdf5';
    el.style.color = erro ? '#b91c1c' : '#065f46';
}

async function interacaoSalvarConfigNoGithub() {
    INTERACAO_CONFIG.temaEvento = document.getElementById('adm-tema-evento').value;
    INTERACAO_CONFIG.intensidadeTema = document.getElementById('adm-tema-intensidade').value || 'media';
    INTERACAO_CONFIG.textos = {
        titulo: document.getElementById('adm-titulo').value.trim(),
        subtitulo: document.getElementById('adm-subtitulo').value.trim(),
        rodape: document.getElementById('adm-rodape').value.trim()
    };
    INTERACAO_CONFIG.senhaAdmin = document.getElementById('adm-senha').value.trim() || '1234';
    INTERACAO_CONFIG.botoes = interacaoColetarBotoesAdmin();
    INTERACAO_CONFIG.telefones = interacaoColetarTelefonesAdmin();

    const owner = document.getElementById('adm-git-owner').value.trim() || 'cobelp53';
    const repo = document.getElementById('adm-git-repo').value.trim() || 'interacao';
    const branch = document.getElementById('adm-git-branch').value.trim() || 'main';
    const token = document.getElementById('adm-git-token').value.trim();

    localStorage.setItem('cobel_interacao_git_owner', owner);
    localStorage.setItem('cobel_interacao_git_repo', repo);
    localStorage.setItem('cobel_interacao_git_branch', branch);
    if (token) localStorage.setItem('cobel_git_token', token);

    renderizarInterfaceInteracao();

    if (!token) {
        setAdminStatus('Informe o Token PAT do GitHub na aba 🐙 GitHub para publicar para todos.', true);
        return;
    }

    const btnSalvar = document.getElementById('admin-btn-salvar');
    if (btnSalvar) btnSalvar.disabled = true;
    setAdminStatus('Salvando config.json no GitHub...');

    try {
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/config.json`;
        let sha = undefined;
        const getResp = await fetch(`${apiUrl}?ref=${branch}&_cb=${Date.now()}`, {
            headers: { Authorization: `token ${token}`, Accept: 'application/vnd.github.v3+json' }
        });
        if (getResp.ok) {
            const getJson = await getResp.json();
            sha = getJson.sha;
        }

        const jsonStr = JSON.stringify(INTERACAO_CONFIG, null, 2);
        const bytes = new TextEncoder().encode(jsonStr);
        let bin = '';
        bytes.forEach(b => { bin += String.fromCharCode(b); });
        const contentBase64 = btoa(bin);

        const putResp = await fetch(apiUrl, {
            method: 'PUT',
            headers: {
                Authorization: `token ${token}`,
                Accept: 'application/vnd.github.v3+json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: 'chore: atualizar config.json do portal Interacao via Painel Admin',
                content: contentBase64,
                branch,
                ...(sha ? { sha } : {})
            })
        });

        if (!putResp.ok) {
            const errTxt = await putResp.text();
            throw new Error(`HTTP ${putResp.status}: ${errTxt.slice(0, 120)}`);
        }

        setAdminStatus('✅ Salvo com sucesso no GitHub! Em ~1 min estará atualizado para todos os celulares.');
    } catch (err) {
        setAdminStatus(`❌ Erro ao salvar no GitHub: ${err.message}`, true);
    } finally {
        if (btnSalvar) btnSalvar.disabled = false;
    }
}

function obterBadgeRankingFilmeInteracao(nomeFilme) {
    if (!nomeFilme || !Array.isArray(rankingVotosFilmesInteracao) || rankingVotosFilmesInteracao.length === 0) return null;
    const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
    const alvo = norm(nomeFilme);
    const idx = rankingVotosFilmesInteracao.findIndex(r => {
        const rn = norm(r.nome);
        return rn === alvo || (rn.length >= 4 && (alvo.includes(rn) || rn.includes(alvo)));
    });
    if (idx === -1) return null;
    const pos = idx + 1;
    const votos = rankingVotosFilmesInteracao[idx].votos;
    if (pos === 1) return { texto: `👑 1º (${votos})`, isLider: true };
    const medalha = pos === 2 ? '🥈 ' : pos === 3 ? '🥉 ' : '';
    return { texto: `${medalha}${pos}º (${votos})`, isLider: false };
}

function gerarHtmlFilmesInteracao() {
    const validos = (filmesVotacaoInteracao || []).filter(f => f && f.nome);
    if (validos.length === 0) {
        return `<div class="interacao-filmes-vazio">⏳ Carregando filmes em votação...</div>`;
    }
    const listaLoop = validos.length >= 2 ? [...validos, ...validos] : validos;
    return listaLoop.map(f => {
        const rankInfo = obterBadgeRankingFilmeInteracao(f.nome);
        const badgeHtml = rankInfo ? `<span class="interacao-filme-badge">${rankInfo.texto}</span>` : '';
        const isLider = Boolean(rankInfo && rankInfo.isLider);
        const termoTrailer = `${f.titulo_original || f.nome}${f.ano ? ' ' + f.ano : ''} official trailer`;
        const urlTrailer = f.trailer || `https://www.youtube.com/results?search_query=${encodeURIComponent(termoTrailer)}`;
        const nomeEsc = escapeHtml(f.nome);
        const imgHtml = f.poster
            ? `<img src="${escapeHtml(f.poster)}" alt="${nomeEsc}" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
               <div class="interacao-filme-fallback" style="display:none;"><span>🎬</span><span>${nomeEsc}</span></div>`
            : `<div class="interacao-filme-fallback"><span>🎬</span><span>${nomeEsc}</span></div>`;
        return `
            <a class="interacao-filme-card${isLider ? ' filme-lider' : ''}" href="${escapeHtml(urlTrailer)}" target="_blank" rel="noopener noreferrer" title="▶ Assistir trailer de ${nomeEsc} no YouTube">
                ${badgeHtml}
                ${imgHtml}
                <span class="interacao-filme-trailer-tag">▶ Trailer</span>
                <div class="interacao-filme-nome">${nomeEsc}</div>
            </a>
        `;
    }).join('');
}

function iniciarAutoScrollFilmesInteracao() {
    if (filmesInteracaoRafId) {
        cancelAnimationFrame(filmesInteracaoRafId);
        filmesInteracaoRafId = null;
    }
    const viewport = document.getElementById('interacao-filmes-viewport');
    const track = document.getElementById('interacao-filmes-track');
    if (!viewport || !track || filmesVotacaoInteracao.length < 2) return;

    let scrollFloat = viewport.scrollLeft || 0;

    const pausar = () => {
        filmesInteracaoPausado = true;
        if (filmesInteracaoTimerRetomar) clearTimeout(filmesInteracaoTimerRetomar);
    };
    const retomar = () => {
        scrollFloat = viewport.scrollLeft;
        if (filmesInteracaoTimerRetomar) clearTimeout(filmesInteracaoTimerRetomar);
        filmesInteracaoTimerRetomar = setTimeout(() => {
            scrollFloat = viewport.scrollLeft;
            filmesInteracaoPausado = false;
        }, 2500);
    };

    if (!viewport.dataset.scrollBound) {
        viewport.dataset.scrollBound = '1';
        viewport.addEventListener('touchstart', pausar, { passive: true });
        viewport.addEventListener('touchend', retomar, { passive: true });
        viewport.addEventListener('pointerdown', pausar, { passive: true });
        viewport.addEventListener('pointerup', retomar, { passive: true });
        viewport.addEventListener('mouseenter', pausar);
        viewport.addEventListener('mouseleave', () => {
            scrollFloat = viewport.scrollLeft;
            filmesInteracaoPausado = false;
        });
    }

    let ultimoTs = 0;
    const passo = (ts) => {
        if (!document.body.contains(viewport)) {
            filmesInteracaoRafId = null;
            return;
        }
        if (ultimoTs && !filmesInteracaoPausado) {
            const dt = Math.min(ts - ultimoTs, 50);
            scrollFloat += dt * 0.042;
            const metade = track.scrollWidth / 2;
            if (metade > 0 && scrollFloat >= metade) {
                scrollFloat -= metade;
            }
            viewport.scrollLeft = Math.floor(scrollFloat);
        }
        ultimoTs = ts;
        filmesInteracaoRafId = requestAnimationFrame(passo);
    };
    filmesInteracaoRafId = requestAnimationFrame(passo);
}

async function buscarRankingVotosFilmesInteracao() {
    const { sheetId, sheetName, voteColumnIndex } = votacaoConfigDashboard;
    if (!sheetId || !sheetName) return;
    try {
        const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}&_cb=${Date.now()}`;
        const resp = await fetch(url, { cache: 'no-store' });
        if (!resp.ok) return;
        const text = await resp.text();
        const jsonString = text.substring(47).slice(0, -2);
        const data = JSON.parse(jsonString);
        const rows = data?.table?.rows || [];
        const contagem = {};
        rows.forEach(r => {
            const cell = r?.c?.[voteColumnIndex];
            const val = cell && cell.v ? String(cell.v).trim() : '';
            if (val) contagem[val] = (contagem[val] || 0) + 1;
        });
        rankingVotosFilmesInteracao = Object.entries(contagem)
            .map(([nome, votos]) => ({ nome, votos }))
            .sort((a, b) => b.votos - a.votos);

        const track = document.getElementById('interacao-filmes-track');
        if (track && filmesVotacaoInteracao.length > 0) {
            track.innerHTML = gerarHtmlFilmesInteracao();
            iniciarAutoScrollFilmesInteracao();
        }
    } catch (e) {}
}

async function buscarFilmesVotacaoInteracao() {
    const ts = Date.now();
    const urls = [
        `https://cobelp53.github.io/dashboard/filmes_votacao.json?v=${ts}`,
        `https://raw.githubusercontent.com/cobelp53/dashboard/main/filmes_votacao.json?v=${ts}`
    ];
    for (const u of urls) {
        try {
            const r = await fetch(u, { cache: 'no-store' });
            if (!r.ok) continue;
            const data = await r.json();
            if (data && Array.isArray(data.filmes) && data.filmes.length > 0) {
                filmesVotacaoInteracao = data.filmes;
                const track = document.getElementById('interacao-filmes-track');
                if (track) {
                    track.innerHTML = gerarHtmlFilmesInteracao();
                    iniciarAutoScrollFilmesInteracao();
                }
                return;
            }
        } catch (e) {}
    }
}

// =========================================================================
// 🚀 INICIALIZAÇÃO (SOMENTE GET)
// =========================================================================
document.addEventListener("DOMContentLoaded", async () => {
    try {
        const resp = await fetch(`./config.json?v=${Date.now()}`, { cache: 'no-store' });
        if (resp.ok) {
            const cfg = await resp.json();
            if (cfg && typeof cfg === 'object') {
                INTERACAO_CONFIG = {
                    ...INTERACAO_CONFIG_PADRAO,
                    ...cfg,
                    textos: { ...INTERACAO_CONFIG_PADRAO.textos, ...(cfg.textos || {}) }
                };
            }
        }
    } catch (e) {}

    renderizarInterfaceInteracao();
    buscarFilmesVotacaoInteracao();

    // Sincroniza álbuns do Google Fotos, temas/agendamento e range da Fila com o config.json do Dashboard (GET)
    fetch(`https://cobelp53.github.io/dashboard/config.json?v=${Date.now()}`, { cache: 'no-store' })
        .then(res => res.ok ? res.json() : null)
        .then(cfg => {
            const cg = cfg?.CONFIG_GLOBAL;
            if (!cg) return;

            dashboardTemaConfig = {
                temaEvento: cg.temaEvento,
                intensidadeTema: cg.intensidadeTema,
                agendamentoTemas: Array.isArray(cg.agendamentoTemas) ? cg.agendamentoTemas : []
            };

            const albumUrl = cg.galeria?.albumGoogleFotos;
            if (albumUrl && albumUrl.trim().startsWith('http')) {
                albumUrlDashboard = albumUrl.trim();
            }

            const listaAlbuns = [];
            const vistos = new Set();
            (Array.isArray(cg.galeria?.albuns) ? cg.galeria.albuns : []).forEach(a => {
                const u = String(a?.url || '').trim();
                if (u && /^https?:\/\//i.test(u) && !vistos.has(u)) {
                    vistos.add(u);
                    listaAlbuns.push({ nome: String(a.nome || 'Álbum COBEL').trim(), url: u });
                }
            });
            if (albumUrlDashboard && !vistos.has(albumUrlDashboard)) {
                listaAlbuns.unshift({ nome: cg.galeria?.titulo || '📸 Momentos P-53 (Principal)', url: albumUrlDashboard });
            }
            albunsGoogleDashboard = listaAlbuns;

            renderizarInterfaceInteracao();

            if (cg.votacao) {
                if (cg.votacao.sheetId) votacaoConfigDashboard.sheetId = cg.votacao.sheetId;
                if (cg.votacao.sheetName) votacaoConfigDashboard.sheetName = cg.votacao.sheetName;
                if (Number.isInteger(cg.votacao.voteColumnIndex)) votacaoConfigDashboard.voteColumnIndex = cg.votacao.voteColumnIndex;
            }

            const cfgFila = cg.fila;
            if (cfgFila) {
                if (cfgFila.urlAppsScriptFila) filaConfigAtual.urlAppsScriptFila = cfgFila.urlAppsScriptFila;
                if (Number(cfgFila.limiteMaximo) >= 5) filaConfigAtual.limiteMaximo = Number(cfgFila.limiteMaximo);
                if (Number(cfgFila.validadeMaximaSegundos) > 0) filaConfigAtual.validadeMaximaSegundos = Number(cfgFila.validadeMaximaSegundos);
            }
        })
        .catch(() => {})
        .finally(() => {
            atualizarFilaInteracao();
            buscarRankingVotosFilmesInteracao();
            setInterval(atualizarFilaInteracao, 30000);
            setInterval(buscarRankingVotosFilmesInteracao, 30000);
            setInterval(() => {
                const res = resolverTemaAtivoInteracao();
                const atualT = document.body.getAttribute('data-tema-evento') || '';
                const atualI = document.body.getAttribute('data-tema-intensidade') || '';
                if (atualT !== res.tema || atualI !== res.intensidade) {
                    aplicarTemaEvento(res.tema, res.intensidade);
                }
            }, 60000);
        });
});
