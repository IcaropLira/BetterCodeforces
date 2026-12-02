// Catálogo de interfaces (estrutura visual) e fontes.
// Interface = raios, bordas, sombras, densidade, tipografia e efeitos (content/styles.css).
// Escolher uma interface no popup aplica também a paleta e as fontes sugeridas,
// que o usuário pode trocar depois (preset + personalização).
(function (root, factory) {
  const lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;
  else root.CFM_LOOKS = lib;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Fontes empacotadas na extensão (pasta fonts/, latin 400 e 700) e pilhas do sistema.
  const FONTS = {
    system: { label: 'Sistema', en: 'System', stack: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' },
    inter: { label: 'Inter', file: 'inter', stack: '"Hiraku Inter", Inter, ui-sans-serif, system-ui, sans-serif' },
    plex: { label: 'IBM Plex Sans', file: 'ibm-plex-sans', stack: '"Hiraku Plex Sans", "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif' },
    atkinson: { label: 'Atkinson Hyperlegible', file: 'atkinson-hyperlegible', stack: '"Hiraku Atkinson", "Atkinson Hyperlegible", ui-sans-serif, system-ui, sans-serif' },
    lexend: { label: 'Lexend', file: 'lexend', stack: '"Hiraku Lexend", Lexend, ui-sans-serif, system-ui, sans-serif' },
    nunito: { label: 'Nunito', file: 'nunito', stack: '"Hiraku Nunito", Nunito, ui-sans-serif, system-ui, sans-serif' },
    grotesk: { label: 'Space Grotesk', file: 'space-grotesk', stack: '"Hiraku Space Grotesk", "Space Grotesk", ui-sans-serif, system-ui, sans-serif' },
    verdana: { label: 'Verdana (Codeforces clássico)', en: 'Verdana (classic Codeforces)', stack: 'Verdana, Arial, Helvetica, sans-serif' },
    tahoma: { label: 'Tahoma (Windows 95)', stack: 'Tahoma, "MS Sans Serif", "Microsoft Sans Serif", Arial, sans-serif' },
    serif: { label: 'Serifa do sistema', en: 'System serif', stack: 'Charter, "Iowan Old Style", "Palatino Linotype", Georgia, "Times New Roman", serif' },
    sourceserif: { label: 'Source Serif', file: 'source-serif-4', stack: '"Hiraku Source Serif", "Source Serif 4", Georgia, serif' },
    mono: { label: 'Mono do sistema', en: 'System mono', stack: 'ui-monospace, "SF Mono", Consolas, "Liberation Mono", monospace' },
    jetbrains: { label: 'JetBrains Mono', file: 'jetbrains-mono', stack: '"Hiraku JetBrains Mono", "JetBrains Mono", ui-monospace, monospace' },
    firacode: { label: 'Fira Code', file: 'fira-code', stack: '"Hiraku Fira Code", "Fira Code", ui-monospace, monospace' },
    plexmono: { label: 'IBM Plex Mono', file: 'ibm-plex-mono', stack: '"Hiraku Plex Mono", "IBM Plex Mono", ui-monospace, monospace' },
  };
  const CODE_FONTS = ['mono', 'jetbrains', 'firacode', 'plexmono'];

  /** Nome da família registrada no @font-face (o primeiro da pilha, sem aspas). */
  const familyOf = (id) => {
    const f = FONTS[id];
    return f && f.file ? f.stack.split(',')[0].replace(/"/g, '').trim() : null;
  };

  /** CSS @font-face das fontes empacotadas usadas (url = função que resolve o caminho). */
  function fontFaceCSS(ids, url) {
    const out = [];
    for (const id of new Set(ids)) {
      const f = FONTS[id];
      if (!f || !f.file) continue;
      for (const w of [400, 700]) {
        out.push(`@font-face{font-family:"${familyOf(id)}";font-style:normal;font-weight:${w === 400 ? '300 500' : '600 800'};font-display:swap;src:url("${url(`fonts/${f.file}-${w}.woff2`)}") format("woff2");}`);
      }
    }
    return out.join('\n');
  }

  // Interfaces. palette/font/code = sugestões aplicadas ao escolher no popup.
  const STYLES = {
    hiraku: {
      palette: 'hiraku', font: 'system', code: 'mono',
      en: ['Hiraku (modern)', 'Cards, soft shadows and a glow on top. The default.'],
      pt: ['Hiraku (moderno)', 'Cartões, sombras suaves e um brilho no topo. O padrão.'],
    },
    original: {
      palette: 'codeforces', font: 'verdana', code: 'mono',
      en: ['Codeforces original', 'The original look, untouched. In dark mode only the colors change.'],
      pt: ['Codeforces original', 'O visual original, intocado. No escuro, só as cores mudam.'],
    },
    classic: {
      palette: 'codeforces', font: 'verdana', code: 'mono',
      en: ['Refined classic', 'Close to the original: same density and fonts, cleaner edges.'],
      pt: ['Clássico refinado', 'Perto do original: mesma densidade e fontes, acabamento mais limpo.'],
    },
    compact: {
      palette: 'github', font: 'inter', code: 'jetbrains',
      en: ['Compact', 'Dense and modern: more on screen, less padding.'],
      pt: ['Compacto', 'Denso e moderno: mais coisa na tela, menos respiro.'],
    },
    minimal: {
      palette: 'one', font: 'inter', code: 'jetbrains',
      en: ['Minimal', 'Borderless, generous spacing, quiet hierarchy.'],
      pt: ['Minimalista', 'Sem bordas, bastante respiro, hierarquia discreta.'],
    },
    soft: {
      palette: 'catppuccin', font: 'nunito', code: 'firacode',
      en: ['Soft', 'Round corners, pill buttons, pastel colors.'],
      pt: ['Suave', 'Cantos bem redondos, botões em pílula, cores pastel.'],
    },
    glass: {
      palette: 'tokyonight', font: 'lexend', code: 'jetbrains',
      en: ['Glass', 'Translucent panels over a blurred gradient.'],
      pt: ['Vidro', 'Painéis translúcidos sobre um gradiente desfocado.'],
    },
    terminal: {
      palette: 'terminal', font: 'jetbrains', code: 'jetbrains',
      en: ['Terminal', 'Monospace everywhere, square edges, prompt-style titles.'],
      pt: ['Terminal', 'Monoespaçada em tudo, cantos retos, títulos de prompt.'],
    },
    retro: {
      palette: 'amber', font: 'plexmono', code: 'plexmono',
      en: ['Retro CRT', '80s monitor: amber phosphor, scanlines, hard edges.'],
      pt: ['Retrô CRT', 'Monitor dos anos 80: fósforo âmbar, scanlines, cantos duros.'],
    },
    win95: {
      palette: 'win95', font: 'tahoma', code: 'mono',
      en: ['Windows 95', 'Beveled gray windows and navy title bars.'],
      pt: ['Windows 95', 'Janelas cinzas em relevo e barras de título azuis.'],
    },
    brutalist: {
      palette: 'mono', font: 'grotesk', code: 'jetbrains',
      en: ['Brutalist', 'Thick borders, hard shadows, heavy type.'],
      pt: ['Brutalista', 'Bordas grossas, sombras duras, tipografia pesada.'],
    },
    swiss: {
      palette: 'swiss', font: 'inter', code: 'plexmono',
      en: ['Swiss / editorial', 'Typography first: rules instead of boxes, strict grid.'],
      pt: ['Suíço / editorial', 'Tipografia em primeiro lugar: fios no lugar de caixas.'],
    },
    academic: {
      palette: 'sepia', font: 'sourceserif', code: 'plexmono',
      en: ['Academic', 'Paper-like, serif type, booktabs tables.'],
      pt: ['Acadêmico', 'Cara de artigo: serifa, papel, tabelas com fios.'],
    },
    cyberpunk: {
      palette: 'cyberpunk', font: 'grotesk', code: 'firacode',
      en: ['Cyberpunk', 'Neon outlines and glow, HUD-style headings.'],
      pt: ['Cyberpunk', 'Contornos neon com brilho, títulos de HUD.'],
    },
  };

  const styleIds = Object.keys(STYLES);
  const styleName = (id, lang) => (STYLES[id] || STYLES.hiraku)[lang === 'pt' ? 'pt' : 'en'][0];
  const styleDesc = (id, lang) => (STYLES[id] || STYLES.hiraku)[lang === 'pt' ? 'pt' : 'en'][1];

  return { FONTS, CODE_FONTS, STYLES, styleIds, styleName, styleDesc, fontFaceCSS, familyOf };
});
