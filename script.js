const FILA_APPS_SCRIPT_PADRAO = "https://script.google.com/macros/s/AKfycbwyJ-nFmlA-it0NxffbCNDoYKhidkIxQxNV9Ne9HldtB4wxgx6HlkY4We3xmxiuvEr-vA/exec";
let filaConfigAtual = {
    urlAppsScriptFila: FILA_APPS_SCRIPT_PADRAO,
    limiteMaximo: 10,
    validadeMaximaSegundos: 600
};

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
        const resp = await fetch(`${url}${sep}action=get&t=${Date.now()}`, {
            method: 'GET',
            cache: 'no-store'
        });
        if (!resp.ok) return;
        const json = await resp.json();
        if (json && json.ok && json.online !== false && typeof json.count === 'number') {
            renderizarFilaInteracao(json);
        } else {
            renderizarFilaInteracao(null);
        }
    } catch (e) {
        // mantém estado silencioso se offline
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const botoes = document.querySelectorAll('.btn');

    // Efeito cascata suave na entrada dos botões
    botoes.forEach((botao, index) => {
        botao.style.opacity = "0";
        botao.style.transform = "translateY(16px)";
        botao.style.transition = "opacity 0.45s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)";

        setTimeout(() => {
            botao.style.opacity = "1";
            botao.style.transform = "translateY(0)";
            setTimeout(() => {
                botao.style.transition = "";
                botao.style.transform = "";
            }, 460);
        }, index * 100);
    });

    // Sincroniza link do Google Fotos e range da Fila com o config.json do Dashboard (somente GET)
    const btnGaleria = document.getElementById('btn-galeria-fotos');
    fetch(`https://cobelp53.github.io/dashboard/config.json?v=${Date.now()}`, { cache: 'no-store' })
        .then(res => res.ok ? res.json() : null)
        .then(cfg => {
            const albumUrl = cfg?.CONFIG_GLOBAL?.galeria?.albumGoogleFotos;
            if (btnGaleria && albumUrl && albumUrl.trim().startsWith('http')) {
                btnGaleria.href = albumUrl.trim();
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
