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
// 🎉 TEMAS SAZONAIS (NATAL, RÉVEILLON, CARNAVAL, PÁSCOA, JUNINA)
// =========================================================================
function aplicarTemaEvento(tema, intensidade) {
    const t = (tema || 'nenhum').toLowerCase();
    const nivel = (intensidade || INTERACAO_CONFIG.intensidadeTema || 'media').toLowerCase();
    document.body.setAttribute('data-tema-evento', t);
    document.body.setAttribute('data-tema-intensidade', nivel);

    const borda = document.getElementById('evento-borda-layer');
    const particulas = document.getElementById('evento-particulas-layer');
    if (!borda || !particulas) return;

    borda.innerHTML = '';
    particulas.innerHTML = '';

    if (t === 'nenhum') return;

    const presetsIntensidade = {
        baixa: { qtdParticulas: 8, opacidadeBase: 0.16, brilhoMult: 0.55, qtdLuzes: 12, tamanhoExtra: -1 },
        media: { qtdParticulas: 16, opacidadeBase: 0.30, brilhoMult: 1.0, qtdLuzes: 18, tamanhoExtra: 0 },
        alta: { qtdParticulas: 30, opacidadeBase: 0.48, brilhoMult: 1.45, qtdLuzes: 24, tamanhoExtra: 2 }
    };
    const intCfg = presetsIntensidade[nivel] || presetsIntensidade.media;

    const paletas = {
        natal: {
            luzes: ['#ff4d4f', '#fde047', '#4ade80', '#38bdf8'],
            simbolos: ['❄', '•', '✦'],
            coresParticulas: ['#e0f2fe', '#ffffff', '#bae6fd']
        },
        reveillon: {
            luzes: ['#fde047', '#f59e0b', '#fef08a', '#ffffff'],
            simbolos: ['✦', '★', '•'],
            coresParticulas: ['#fde047', '#fef08a', '#fbbf24']
        },
        carnaval: {
            luzes: ['#f43f5e', '#facc15', '#22c55e', '#38bdf8', '#a855f7'],
            simbolos: ['●', '◆', '★'],
            coresParticulas: ['#f43f5e', '#facc15', '#22c55e', '#38bdf8', '#c084fc']
        },
        pascoa: {
            luzes: ['#f9a8d4', '#fde68a', '#a7f3d0', '#bfdbfe'],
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

    aplicarTemaEvento(INTERACAO_CONFIG.temaEvento || 'nenhum', INTERACAO_CONFIG.intensidadeTema || 'media');

    // Botões
    const listaEl = document.getElementById('interacao-button-list');
    if (listaEl) {
        const botoesVisiveis = (INTERACAO_CONFIG.botoes || []).filter(b => b.visivel !== false);
        listaEl.innerHTML = botoesVisiveis.map(b => {
            const href = (b.sincronizarDashboardGaleria && albumUrlDashboard) ? albumUrlDashboard : (b.url || '#');
            const estilo = b.estilo || 'neutro';
            const imagemUrl = obterImagemBotao(b);

            if (imagemUrl) {
                return `
                    <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="btn btn-${escapeHtml(estilo)} btn-com-imagem">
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
                <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="btn btn-${escapeHtml(estilo)}">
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
        listaEl.querySelectorAll('.btn').forEach((botao, index) => {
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

    // Sincroniza álbum do Google Fotos e range da Fila com o config.json do Dashboard (GET)
    fetch(`https://cobelp53.github.io/dashboard/config.json?v=${Date.now()}`, { cache: 'no-store' })
        .then(res => res.ok ? res.json() : null)
        .then(cfg => {
            const albumUrl = cfg?.CONFIG_GLOBAL?.galeria?.albumGoogleFotos;
            if (albumUrl && albumUrl.trim().startsWith('http')) {
                albumUrlDashboard = albumUrl.trim();
                renderizarInterfaceInteracao();
            }
            const cfgFila = cfg?.CONFIG_GLOBAL?.fila;
            if (cfgFila) {
                if (cfgFila.urlAppsScriptFila) filaConfigAtual.urlAppsScriptFila = cfgFila.urlAppsScriptFila;
                if (Number(cfgFila.limiteMaximo) >= 5) filaConfigAtual.limiteMaximo = Number(cfgFila.limiteMaximo);
                if (Number(cfgFila.validadeMaximaSegundos) > 0) filaConfigAtual.validadeMaximaSegundos = Number(cfgFila.validadeMaximaSegundos);
            }
        })
        .catch(() => {})
        .finally(() => {
            atualizarFilaInteracao();
            setInterval(atualizarFilaInteracao, 30000);
        });
});
