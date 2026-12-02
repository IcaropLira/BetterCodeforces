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
      palette: 'hiraku', font: 'system', code: 'mono', group: 'classic',
      en: ['Hiraku (modern)', 'Cards, soft shadows and a glow on top. The default.'],
      pt: ['Hiraku (moderno)', 'Cartões, sombras suaves e um brilho no topo. O padrão.'],
    },
    original: {
      palette: 'codeforces', font: 'verdana', code: 'mono', group: 'classic',
      en: ['Codeforces original', 'The original look, untouched. In dark mode only the colors change.'],
      pt: ['Codeforces original', 'O visual original, intocado. No escuro, só as cores mudam.'],
    },
    classic: {
      palette: 'codeforces', font: 'verdana', code: 'mono', group: 'classic',
      en: ['Refined classic', 'Close to the original: same density and fonts, cleaner edges.'],
      pt: ['Clássico refinado', 'Perto do original: mesma densidade e fontes, acabamento mais limpo.'],
    },
    compact: {
      palette: 'github', font: 'inter', code: 'jetbrains', group: 'modern',
      en: ['Compact', 'Dense and modern: more on screen, less padding.'],
      pt: ['Compacto', 'Denso e moderno: mais coisa na tela, menos respiro.'],
    },
    minimal: {
      palette: 'one', font: 'inter', code: 'jetbrains', group: 'modern',
      en: ['Minimal', 'Borderless, generous spacing, quiet hierarchy.'],
      pt: ['Minimalista', 'Sem bordas, bastante respiro, hierarquia discreta.'],
    },
    soft: {
      palette: 'catppuccin', font: 'nunito', code: 'firacode', group: 'modern',
      en: ['Soft', 'Round corners, pill buttons, pastel colors.'],
      pt: ['Suave', 'Cantos bem redondos, botões em pílula, cores pastel.'],
    },
    glass: {
      palette: 'tokyonight', font: 'lexend', code: 'jetbrains', group: 'modern',
      en: ['Glass', 'Translucent panels over a blurred gradient.'],
      pt: ['Vidro', 'Painéis translúcidos sobre um gradiente desfocado.'],
    },
    terminal: {
      palette: 'terminal', font: 'jetbrains', code: 'jetbrains', group: 'retro',
      en: ['Terminal', 'Monospace everywhere, square edges, prompt-style titles.'],
      pt: ['Terminal', 'Monoespaçada em tudo, cantos retos, títulos de prompt.'],
    },
    retro: {
      palette: 'amber', font: 'plexmono', code: 'plexmono', group: 'retro',
      en: ['Retro CRT', '80s monitor: amber phosphor, scanlines, hard edges.'],
      pt: ['Retrô CRT', 'Monitor dos anos 80: fósforo âmbar, scanlines, cantos duros.'],
    },
    win95: {
      palette: 'win95', font: 'tahoma', code: 'mono', group: 'os',
      en: ['Windows 95', 'Beveled gray windows and navy title bars.'],
      pt: ['Windows 95', 'Janelas cinzas em relevo e barras de título azuis.'],
    },
    brutalist: {
      palette: 'mono', font: 'grotesk', code: 'jetbrains', group: 'mood',
      en: ['Brutalist', 'Thick borders, hard shadows, heavy type.'],
      pt: ['Brutalista', 'Bordas grossas, sombras duras, tipografia pesada.'],
    },
    swiss: {
      palette: 'swiss', font: 'inter', code: 'plexmono', group: 'mood',
      en: ['Swiss / editorial', 'Typography first: rules instead of boxes, strict grid.'],
      pt: ['Suíço / editorial', 'Tipografia em primeiro lugar: fios no lugar de caixas.'],
    },
    academic: {
      palette: 'sepia', font: 'sourceserif', code: 'plexmono', group: 'mood',
      en: ['Academic', 'Paper-like, serif type, booktabs tables.'],
      pt: ['Acadêmico', 'Cara de artigo: serifa, papel, tabelas com fios.'],
    },
    cyberpunk: {
      palette: 'cyberpunk', font: 'grotesk', code: 'firacode', group: 'retro',
      en: ['Cyberpunk', 'Neon outlines and glow, HUD-style headings.'],
      pt: ['Cyberpunk', 'Contornos neon com brilho, títulos de HUD.'],
    },
    luna: {
      palette: 'luna', font: 'tahoma', code: 'mono', group: 'os',
      en: ['Windows XP', 'Luna blue title bars, rounded raised buttons, green accents.'],
      pt: ['Windows XP', 'Barras de título azuis do Luna, botões em relevo e toques de verde.'],
    },
    macclassic: {
      palette: 'platinum', font: 'verdana', code: 'mono', group: 'os',
      en: ['Mac OS Classic', 'Platinum gray, striped title bars, compact and crisp.'],
      pt: ['Mac OS Classic', 'Cinza platina, barras de título listradas, compacto.'],
    },
    macos: {
      palette: 'macos', font: 'inter', code: 'jetbrains', group: 'os',
      en: ['macOS', 'Floating translucent panels, vibrancy and generous corners.'],
      pt: ['macOS', 'Painéis flutuantes translúcidos, vibrância e cantos generosos.'],
    },
    gnome: {
      palette: 'adwaita', font: 'inter', code: 'mono', group: 'os',
      en: ['GNOME', 'Adwaita: spacious, clean, header bars and few lines.'],
      pt: ['GNOME', 'Adwaita: espaçoso, limpo, poucas linhas.'],
    },
    kde: {
      palette: 'breeze', font: 'plex', code: 'mono', group: 'os',
      en: ['KDE Plasma', 'Breeze: technical, thin borders, blue focus everywhere.'],
      pt: ['KDE Plasma', 'Breeze: técnico, bordas finas, foco azul.'],
    },
    ide: {
      palette: 'vscode', font: 'inter', code: 'jetbrains', group: 'os',
      en: ['VS Code / IDE', 'Panels and tabs, monospace details, code-editor feel.'],
      pt: ['VS Code / IDE', 'Painéis e abas, detalhes em mono, cara de editor.'],
    },
    material: {
      palette: 'material', font: 'nunito', code: 'jetbrains', group: 'design',
      en: ['Material You', 'Tonal surfaces, pill buttons and big corners.'],
      pt: ['Material You', 'Superfícies tonais, botões em pílula e cantos grandes.'],
    },
    fluent: {
      palette: 'fluent', font: 'system', code: 'mono', group: 'design',
      en: ['Fluent', 'Windows 11: Mica panels, subtle depth, 8px corners.'],
      pt: ['Fluent', 'Windows 11: painéis Mica, profundidade sutil, cantos de 8px.'],
    },
    carbon: {
      palette: 'carbon', font: 'plex', code: 'plexmono', group: 'design',
      en: ['Carbon', 'IBM: dense, rectangular, very clear.'],
      pt: ['Carbon', 'IBM: denso, retangular, muito claro.'],
    },
    linear: {
      palette: 'linear', font: 'inter', code: 'jetbrains', group: 'design',
      en: ['Linear', 'Precise dark UI, thin contrast lines, built for focus.'],
      pt: ['Linear', 'Escuro preciso, linhas finas, feito para foco.'],
    },
    notion: {
      palette: 'notion', font: 'system', code: 'mono', group: 'design',
      en: ['Notion', 'A page of blocks: no boxes, big titles.'],
      pt: ['Notion', 'Uma página de blocos: sem caixas, títulos grandes.'],
    },
    academia: {
      palette: 'academia', font: 'sourceserif', code: 'plexmono', group: 'mood',
      en: ['Dark Academia', 'Old paper, wine and gold, drop caps and serifs.'],
      pt: ['Dark Academia', 'Papel antigo, vinho e dourado, capitulares e serifa.'],
    },
    zen: {
      palette: 'zen', font: 'lexend', code: 'mono', group: 'mood',
      en: ['Zen', 'Japanese minimal: empty space, fine lines, one red.'],
      pt: ['Zen', 'Minimalismo japonês: vazio, linhas finas, um vermelho só.'],
    },
    newspaper: {
      palette: 'newspaper', font: 'sourceserif', code: 'plexmono', group: 'mood',
      en: ['Newspaper', 'Columns, double rules and serif headlines.'],
      pt: ['Jornal', 'Colunas, fios duplos e manchetes em serifa.'],
    },
    blueprint: {
      palette: 'blueprint', font: 'plex', code: 'plexmono', group: 'mood',
      en: ['Blueprint', 'Technical blue, construction grid, engineering type.'],
      pt: ['Blueprint', 'Azul técnico, grade de construção, letra de engenharia.'],
    },
    cockpit: {
      palette: 'cockpit', font: 'grotesk', code: 'jetbrains', group: 'mood',
      en: ['Cockpit / HUD', 'Chamfered panels, instrument labels, compact data.'],
      pt: ['Cockpit / HUD', 'Painéis chanfrados, rótulos de instrumento, dados compactos.'],
    },
    tactical: {
      palette: 'tactical', font: 'plexmono', code: 'plexmono', group: 'mood',
      en: ['Tactical', 'Olive and amber, grids, bracketed labels.'],
      pt: ['Tático', 'Oliva e âmbar, grades, rótulos entre colchetes.'],
    },
    vaporwave: {
      palette: 'vaporwave', font: 'grotesk', code: 'firacode', group: 'mood',
      en: ['Vaporwave', 'Pink and cyan gradients, perspective grid, nostalgia.'],
      pt: ['Vaporwave', 'Degradês rosa e ciano, grade, nostalgia digital.'],
    },
  };

  // Traços de cada interface para as miniaturas e prévias rápidas (popup, grade de interfaces).
  // A página do Codeforces e a prévia completa usam content/styles.css de verdade.
  const TRAITS = {
    hiraku: { r: 12, bw: 1, shadow: 'soft' },
    original: { r: 0, bw: 1, shadow: 'none', flat: true },
    classic: { r: 4, bw: 1, shadow: 'none' },
    compact: { r: 8, bw: 1, shadow: 'soft', dense: true },
    minimal: { r: 10, bw: 0, shadow: 'ring' },
    soft: { r: 20, bw: 1, shadow: 'soft', pill: true },
    glass: { r: 16, bw: 1, shadow: 'soft', glass: true },
    terminal: { r: 0, bw: 1, shadow: 'none', prompt: true },
    retro: { r: 0, bw: 2, shadow: 'hard-accent', upper: true },
    win95: { r: 0, bw: 2, shadow: 'bevel', win: true },
    brutalist: { r: 0, bw: 3, shadow: 'hard', heavy: true },
    swiss: { r: 0, bw: 0, shadow: 'none', rule: true, upper: true },
    academic: { r: 2, bw: 1, shadow: 'none', caps: true },
    cyberpunk: { r: 2, bw: 1, shadow: 'neon', upper: true },
    luna: { r: 8, bw: 1, shadow: 'soft', win: true },
    macclassic: { r: 0, bw: 1, shadow: 'hard' },
    macos: { r: 14, bw: 0, shadow: 'soft', glass: true },
    gnome: { r: 12, bw: 0, shadow: 'ring' },
    kde: { r: 5, bw: 1, shadow: 'soft' },
    ide: { r: 0, bw: 1, shadow: 'none', upper: true },
    material: { r: 20, bw: 0, shadow: 'none', pill: true },
    fluent: { r: 8, bw: 1, shadow: 'soft', glass: true },
    carbon: { r: 0, bw: 0, shadow: 'none', dense: true },
    linear: { r: 8, bw: 1, shadow: 'ring' },
    notion: { r: 4, bw: 0, shadow: 'none', flat: true },
    academia: { r: 3, bw: 1, shadow: 'soft', caps: true },
    zen: { r: 2, bw: 0, shadow: 'none', rule: true },
    newspaper: { r: 0, bw: 0, shadow: 'none', rule: true, upper: true },
    blueprint: { r: 0, bw: 1, shadow: 'none', upper: true },
    cockpit: { r: 0, bw: 1, shadow: 'neon', upper: true },
    tactical: { r: 0, bw: 1, shadow: 'none', upper: true },
    vaporwave: { r: 6, bw: 1, shadow: 'hard-accent', pill: true },
  };

  const styleIds = Object.keys(STYLES);
  // grupos para organizar a grade de interfaces
  const GROUPS = {
    classic: { en: 'Codeforces', pt: 'Codeforces' },
    modern: { en: 'Modern', pt: 'Modernos' },
    design: { en: 'Design systems', pt: 'Sistemas de design' },
    os: { en: 'Operating systems', pt: 'Sistemas operacionais' },
    mood: { en: 'Moods', pt: 'Atmosferas' },
    retro: { en: 'Retro & neon', pt: 'Retrô e neon' },
  };
  const styleName = (id, lang) => (STYLES[id] || STYLES.hiraku)[lang === 'pt' ? 'pt' : 'en'][0];
  const styleDesc = (id, lang) => (STYLES[id] || STYLES.hiraku)[lang === 'pt' ? 'pt' : 'en'][1];

  return { FONTS, CODE_FONTS, STYLES, GROUPS, TRAITS, styleIds, styleName, styleDesc, fontFaceCSS, familyOf };
});
