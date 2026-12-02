// Configurações padrão e lista de idiomas — compartilhado entre popup,
// content script e background.
(function (g) {
  'use strict';

  g.CFM_DEFAULTS = {
    enabled: true,          // aplica o novo visual
    theme: 'auto',          // auto | light | dark
    accent: '',             // cor de destaque ('' = a da paleta)
    font: 'system',         // system | serif | mono
    fontSize: 16,           // tamanho do texto do enunciado (px)
    engine: 'google',       // google | deepl
    targetLang: 'pt',       // idioma de destino
    deeplKey: '',           // chave da API do DeepL (guardada só neste navegador)
    autoTranslate: false,   // traduzir sozinho ao abrir um problema
    uiLang: 'auto',         // idioma da interface: auto | en | pt
    mathWaitMs: 6000,       // quanto esperar o MathJax terminar antes de traduzir
    style: 'hiraku',        // interface (shared/looks.js → content/styles.css)
    palette: 'hiraku',      // paleta de cores (shared/palettes.js)
    codeFont: 'mono',       // fonte do código e dos exemplos
    hideTags: false,        // anti-spoiler: borra tags e dificuldade até passar o mouse
    hideSolved: false,      // esconde problemas já resolvidos na lista de problemas
    orgId: '',              // organização do college standings ('' = a do seu perfil)
    collegeDefault: false,  // abrir standings já filtrado pela instituição
    heatmapMode: 'cf',      // heatmap do perfil: cf | solved | subs | max | avg
    solvedBy: true,         // página do problema: amigos/instituição que resolveram
    solvedByOrg: true,      // ... incluindo os membros mais ativos da instituição
    // --- página de Aparência (shared/appearance.js valida tudo isto) ---
    variant: 'normal',      // normal | dimmed | amoled | contrast
    custom: null,           // paleta personalizada { bg, surface, text, accent } (palette = 'custom')
    headFont: '',           // fonte dos títulos ('' = a mesma do texto)
    density: 'normal',      // normal | compact | comfortable
    cards: 'style',         // style | flat | soft | elevated | outline
    corners: 'style',       // style | square | small | medium | large
    buttons: 'style',       // style | rounded | pill | square | outline
    tags: 'style',          // style | pill | square | plain
    tables: 'style',        // style | striped | lines | plain
    stickyHead: false,      // cabeçalho das tabelas fixo ao rolar
    sidebar: 'right',       // right | left | hidden
    pageWidth: 'default',   // default | narrow | wide | full
    stickyNav: false,       // menu do topo fixo ao rolar
    statementWidth: 'auto', // auto | narrow | medium | wide
    lineHeight: 0,          // entrelinha do enunciado (0 = a da interface)
    paraSpacing: 0,         // espaço entre parágrafos em em (0 = o da interface)
    mathScale: 100,         // tamanho das fórmulas (%)
    motion: true,           // animações e transições
    blur: true,             // transparência com desfoque
    bgEffects: true,        // brilhos, grades e scanlines do fundo
    zen: false,             // modo zen: esconde sidebar, rodapé e distrações
    readingAuto: false,     // abrir problemas já no modo leitura
    pageStyles: null,       // interface por página { problem, problemset, contest, profile, analytics, blog }
    shortcuts: true,        // atalhos de teclado na página (shared/shortcuts.js)
    keys: null,             // atalhos personalizados { ação: 'Shift+Z' | 'G P' | '' }
    widgetsButton: true,    // botão "Organizar blocos" no fim da barra lateral
    widgets: null,          // organização dos blocos { escopo: { order, hidden, collapsed, pinned } }
    profiles: null,         // perfis de aparência salvos { nome: { ...aparência } }
  };

  // `deepl` = código aceito pelo DeepL (ausente = DeepL não suporta).
  g.CFM_LANGS = [
    { code: 'pt', name: 'Português (Brasil)', deepl: 'PT-BR' },
    { code: 'es', name: 'Español', deepl: 'ES' },
    { code: 'en', name: 'English', deepl: 'EN-US' },
    { code: 'ru', name: 'Русский', deepl: 'RU' },
    { code: 'fr', name: 'Français', deepl: 'FR' },
    { code: 'de', name: 'Deutsch', deepl: 'DE' },
    { code: 'it', name: 'Italiano', deepl: 'IT' },
    { code: 'tr', name: 'Türkçe', deepl: 'TR' },
    { code: 'uk', name: 'Українська', deepl: 'UK' },
    { code: 'pl', name: 'Polski', deepl: 'PL' },
    { code: 'id', name: 'Bahasa Indonesia', deepl: 'ID' },
    { code: 'ja', name: '日本語', deepl: 'JA' },
    { code: 'ko', name: '한국어', deepl: 'KO' },
    { code: 'zh-CN', name: '中文 (简体)', deepl: 'ZH-HANS' },
    { code: 'ar', name: 'العربية', deepl: 'AR' },
    { code: 'vi', name: 'Tiếng Việt' },
    { code: 'hi', name: 'हिन्दी' },
  ];
})(typeof globalThis !== 'undefined' ? globalThis : self);
