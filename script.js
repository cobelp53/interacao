document.addEventListener("DOMContentLoaded", () => {
    const botoes = document.querySelectorAll('.btn');
    
    // Faz os botões aparecerem com um leve atraso um após o outro (efeito cascata)
    botoes.forEach((botao, index) => {
        botao.style.opacity = "0";
        botao.style.transform = "translateY(20px)";
        botao.style.transition = "opacity 0.5s ease, transform 0.5s ease";
        
        setTimeout(() => {
            botao.style.opacity = "1";
            botao.style.transform = "translateY(0)";
        }, index * 150); // 150ms de atraso entre cada botão
    });

    // Sincroniza automaticamente o link do álbum do Google Fotos com o config.json do Dashboard (via GET)
    const btnGaleria = document.getElementById('btn-galeria-fotos');
    if (btnGaleria) {
        fetch(`https://cobelp53.github.io/dashboard/config.json?v=${Date.now()}`, { cache: 'no-store' })
            .then(res => res.ok ? res.json() : null)
            .then(cfg => {
                const albumUrl = cfg?.CONFIG_GLOBAL?.galeria?.albumGoogleFotos;
                if (albumUrl && albumUrl.trim().startsWith('http')) {
                    btnGaleria.href = albumUrl.trim();
                }
            })
            .catch(() => {
                // Mantém o link padrão configurado no HTML
            });
    }
});