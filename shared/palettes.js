// Paletas de cores (só cor; a estrutura fica nas interfaces de content/styles.css).
// Cada paleta tem uma variante clara e uma escura. O content script aplica os tokens
// como variáveis CSS no <html>; o popup usa os mesmos dados na prévia.
// Os contrastes (texto, texto secundário e links) são verificados em test/palettes.test.mjs.
(function (root, factory) {
  const lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;
  else root.CFM_PALETTES = lib;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // bg: fundo da página · surface: cartões · surface2: cabeçalhos, campos · border
  // text · muted: texto secundário · accent: destaque padrão (o usuário pode trocar)
  // glow: segundo brilho do fundo (null = sem brilho) · ok/bad: aceito/erro (opcionais)
  const P = {
    hiraku: {
      name: 'Hiraku',
      light: { bg: '#f6f3fa', surface: '#ffffff', surface2: '#f1ecf7', border: '#e5ddef', text: '#1d1530', muted: '#6c6185', accent: '#ee3d8b', glow: '#6b3fa0' },
      dark: { bg: '#0d0817', surface: '#160f26', surface2: '#1f1634', border: '#2d2148', text: '#ece6f7', muted: '#9d90b8', accent: '#ee3d8b', glow: '#6b3fa0', okBg: '#12261e' },
    },
    codeforces: {
      name: 'Codeforces',
      light: { bg: '#ffffff', surface: '#ffffff', surface2: '#f5f5f5', border: '#e1e1e1', text: '#222222', muted: '#666666', accent: '#1a5ab8', glow: null },
      dark: { bg: '#121519', surface: '#1b1f25', surface2: '#232831', border: '#343b47', text: '#e3e6ea', muted: '#9aa3b0', accent: '#6fa3ff', glow: null },
    },
    github: {
      name: 'GitHub',
      light: { bg: '#f6f8fa', surface: '#ffffff', surface2: '#f6f8fa', border: '#d0d7de', text: '#1f2328', muted: '#59636e', accent: '#0969da', glow: null },
      dark: { bg: '#0d1117', surface: '#151b23', surface2: '#1c232d', border: '#30363d', text: '#e6edf3', muted: '#9198a1', accent: '#4493f8', glow: null },
    },
    dracula: {
      name: 'Dracula',
      light: { bg: '#fffbeb', surface: '#ffffff', surface2: '#f6f1dc', border: '#d9d3bd', text: '#1f1f1f', muted: '#5d5893', accent: '#644ac9', glow: '#a3144d' },
      dark: { bg: '#21222c', surface: '#282a36', surface2: '#343746', border: '#44475a', text: '#f8f8f2', muted: '#b3b8d6', accent: '#bd93f9', glow: '#ff79c6', ok: '#50fa7b', bad: '#ff5555' },
    },
    nord: {
      name: 'Nord',
      light: { bg: '#eceff4', surface: '#f8f9fb', surface2: '#e5e9f0', border: '#d8dee9', text: '#2e3440', muted: '#4c566a', accent: '#5e81ac', glow: '#88c0d0' },
      dark: { bg: '#2e3440', surface: '#3b4252', surface2: '#434c5e', border: '#4c566a', text: '#eceff4', muted: '#c2cad8', accent: '#88c0d0', glow: '#5e81ac', ok: '#a3be8c', bad: '#bf616a' },
    },
    gruvbox: {
      name: 'Gruvbox',
      light: { bg: '#f9f5d7', surface: '#fbf1c7', surface2: '#f2e5bc', border: '#d5c4a1', text: '#3c3836', muted: '#665c54', accent: '#af3a03', glow: '#b57614', ok: '#79740e', bad: '#9d0006' },
      dark: { bg: '#1d2021', surface: '#282828', surface2: '#32302f', border: '#504945', text: '#ebdbb2', muted: '#bdae93', accent: '#fabd2f', glow: '#fe8019', ok: '#b8bb26', bad: '#fb4934' },
    },
    catppuccin: {
      name: 'Catppuccin',
      light: { bg: '#e6e9ef', surface: '#eff1f5', surface2: '#e6e9ef', border: '#ccd0da', text: '#3c3f55', muted: '#555870', accent: '#8839ef', glow: '#ea76cb', ok: '#40a02b', bad: '#d20f39' },
      dark: { bg: '#11111b', surface: '#1e1e2e', surface2: '#313244', border: '#45475a', text: '#cdd6f4', muted: '#a6adc8', accent: '#cba6f7', glow: '#f5c2e7', ok: '#a6e3a1', bad: '#f38ba8' },
    },
    solarized: {
      name: 'Solarized',
      light: { bg: '#fdf6e3', surface: '#fffbf0', surface2: '#eee8d5', border: '#e0d9c2', text: '#073642', muted: '#586e75', accent: '#268bd2', glow: '#b58900', ok: '#5d7200', bad: '#c7302b' },
      dark: { bg: '#002b36', surface: '#073642', surface2: '#0b4251', border: '#2a5562', text: '#eee8d5', muted: '#a8b6b6', accent: '#2aa1f0', glow: '#b58900', ok: '#a6b800', bad: '#ff6b67' },
    },
    tokyonight: {
      name: 'Tokyo Night',
      light: { bg: '#e1e2e7', surface: '#f2f2f6', surface2: '#e9e9ed', border: '#c4c8da', text: '#223f8c', muted: '#4f5b8c', accent: '#2e7de9', glow: '#9854f1' },
      dark: { bg: '#16161e', surface: '#1a1b26', surface2: '#24283b', border: '#2f334d', text: '#c0caf5', muted: '#a0a9cb', accent: '#7aa2f7', glow: '#bb9af7', ok: '#9ece6a', bad: '#f7768e' },
    },
    one: {
      name: 'One',
      light: { bg: '#f0f0f1', surface: '#fafafa', surface2: '#f0f0f1', border: '#dcdce0', text: '#383a42', muted: '#61646e', accent: '#4078f2', glow: '#a626a4' },
      dark: { bg: '#21252b', surface: '#282c34', surface2: '#2c313a', border: '#3e4451', text: '#dcdfe4', muted: '#a1a8b6', accent: '#61afef', glow: '#c678dd', ok: '#98c379', bad: '#e06c75' },
    },
    monokai: {
      name: 'Monokai',
      light: { bg: '#fafaf8', surface: '#ffffff', surface2: '#f2f1ea', border: '#ddd9c4', text: '#272822', muted: '#64614f', accent: '#c4155a', glow: '#8a9d0e' },
      dark: { bg: '#1e1f1c', surface: '#272822', surface2: '#31322c', border: '#49483e', text: '#f8f8f2', muted: '#b4b3a4', accent: '#f92672', glow: '#a6e22e', ok: '#a6e22e', bad: '#f92672' },
    },
    rosepine: {
      name: 'Rosé Pine',
      light: { bg: '#faf4ed', surface: '#fffaf3', surface2: '#f2e9e1', border: '#dfdad9', text: '#484368', muted: '#625e7e', accent: '#b4637a', glow: '#907aa9', ok: '#286983', bad: '#b4637a' },
      dark: { bg: '#191724', surface: '#1f1d2e', surface2: '#26233a', border: '#403d52', text: '#e0def4', muted: '#a8a4c4', accent: '#ebbcba', glow: '#c4a7e7', ok: '#9ccfd8', bad: '#eb6f92' },
    },
    everforest: {
      name: 'Everforest',
      light: { bg: '#f3ead3', surface: '#fffbef', surface2: '#f4f0d9', border: '#e0dcc7', text: '#3f4b51', muted: '#5f6d73', accent: '#3a94c5', glow: '#8da101', ok: '#6a7b00', bad: '#c5422b' },
      dark: { bg: '#232a2e', surface: '#2d353b', surface2: '#343f44', border: '#475258', text: '#e2d7bd', muted: '#b3beb5', accent: '#a7c080', glow: '#83c092', ok: '#a7c080', bad: '#e67e80' },
    },
    terminal: {
      name: 'Terminal',
      light: { bg: '#f4f8f1', surface: '#ffffff', surface2: '#eaf2e5', border: '#c9dcc0', text: '#0f2a0f', muted: '#3f5f3b', accent: '#1b7f2c', glow: null, ok: '#1b7f2c', bad: '#b3261e' },
      dark: { bg: '#050805', surface: '#0a100a', surface2: '#0f180f', border: '#1f3a1f', text: '#c8f7c8', muted: '#7fc47f', accent: '#39ff14', glow: null, ok: '#39ff14', bad: '#ff5f56' },
    },
    amber: {
      name: 'Âmbar (CRT)',
      light: { bg: '#fbf4e6', surface: '#fffaf0', surface2: '#f5ead2', border: '#e5d3ad', text: '#3b2600', muted: '#6e5016', accent: '#9a5c00', glow: null },
      dark: { bg: '#0b0700', surface: '#120b00', surface2: '#1a1103', border: '#3a2805', text: '#ffcf7a', muted: '#d2a659', accent: '#ffb000', glow: null, ok: '#ffd36b', bad: '#ff7a59' },
    },
    sepia: {
      name: 'Sépia',
      light: { bg: '#f4ecd8', surface: '#fbf5e6', surface2: '#efe4cc', border: '#dccfb0', text: '#3b2f1e', muted: '#66573d', accent: '#a0522d', glow: null },
      dark: { bg: '#1f1a12', surface: '#29231a', surface2: '#322a1f', border: '#4a3f2e', text: '#eadfc8', muted: '#bfb092', accent: '#e0956a', glow: null },
    },
    cyberpunk: {
      name: 'Cyberpunk',
      light: { bg: '#fdf2ff', surface: '#ffffff', surface2: '#f6e6ff', border: '#e2c6f2', text: '#22002e', muted: '#5e4170', accent: '#c8008f', glow: '#0090a8' },
      dark: { bg: '#0a0014', surface: '#12001f', surface2: '#1b0030', border: '#3d0a5e', text: '#f3e9ff', muted: '#bfa6dc', accent: '#00f0ff', glow: '#ff00a8', ok: '#39ff88', bad: '#ff3864' },
    },
    win95: {
      name: 'Windows 95',
      light: { bg: '#0b8c8c', surface: '#c0c0c0', surface2: '#d4d0c8', border: '#808080', text: '#000000', muted: '#303030', accent: '#000080', glow: null, ok: '#006400', bad: '#a00000' },
      dark: { bg: '#001f1f', surface: '#3a3a3a', surface2: '#474747', border: '#1a1a1a', text: '#f0f0f0', muted: '#c8c8c8', accent: '#8fb6ff', glow: null },
    },
    swiss: {
      name: 'Suíço',
      light: { bg: '#ffffff', surface: '#ffffff', surface2: '#f3f3f3', border: '#111111', text: '#111111', muted: '#4d4d4d', accent: '#d40511', glow: null },
      dark: { bg: '#0b0b0b', surface: '#0b0b0b', surface2: '#181818', border: '#e8e8e8', text: '#f2f2f2', muted: '#b0b0b0', accent: '#ff3b3b', glow: null },
    },
    mono: {
      name: 'Monocromático',
      light: { bg: '#f5f5f5', surface: '#ffffff', surface2: '#f0f0f0', border: '#d9d9d9', text: '#111111', muted: '#595959', accent: '#111111', glow: null, ok: '#111111', bad: '#111111' },
      dark: { bg: '#0a0a0a', surface: '#141414', surface2: '#1c1c1c', border: '#2e2e2e', text: '#f2f2f2', muted: '#a3a3a3', accent: '#f2f2f2', glow: null, ok: '#f2f2f2', bad: '#f2f2f2' },
    },
    contrast: {
      name: 'Alto contraste',
      light: { bg: '#ffffff', surface: '#ffffff', surface2: '#f0f0f0', border: '#000000', text: '#000000', muted: '#262626', accent: '#0033cc', glow: null, ok: '#005a00', bad: '#b00000' },
      dark: { bg: '#000000', surface: '#000000', surface2: '#141414', border: '#ffffff', text: '#ffffff', muted: '#e0e0e0', accent: '#ffe600', glow: null, ok: '#5cff5c', bad: '#ff6b6b' },
    },
  };

  const DEFAULT_OK = { light: '#2ea043', dark: '#3fbf63' };
  const DEFAULT_BAD = { light: '#e5484d', dark: '#ff6b6b' };

  /* ------------------------------ cores ------------------------------ */

  function hex(h) {
    const m = /^#?([0-9a-f]{6})$/i.exec(h || '');
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return { r: n >> 16, g: (n >> 8) & 255, b: n & 255 };
  }
  const toHex = ({ r, g, b }) => '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  /** a·t + b·(1−t) */
  function mix(a, b, t) {
    const x = hex(a);
    const y = hex(b);
    if (!x || !y) return a;
    return toHex({ r: x.r * t + y.r * (1 - t), g: x.g * t + y.g * (1 - t), b: x.b * t + y.b * (1 - t) });
  }
  function luminance(h) {
    const c = hex(h);
    if (!c) return 0;
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function contrast(a, b) {
    const x = luminance(a);
    const y = luminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  /** Texto legível sobre a cor de destaque. */
  const onColor = (h) => (contrast(h, '#ffffff') >= contrast(h, '#111111') ? '#ffffff' : '#111111');

  /** Link: o destaque, escurecido (claro) ou clareado (escuro) até ter contraste ≥ 4.5 no cartão. */
  function linkFor(accent, surface, dark) {
    const toward = dark ? '#ffffff' : '#000000';
    for (let t = dark ? 0.7 : 0.82; t >= 0; t -= 0.04) {
      const c = mix(accent, toward, t);
      if (contrast(c, surface) >= 4.5) return c;
    }
    return dark ? '#ffffff' : '#000000';
  }

  /**
   * Tokens CSS de uma paleta.
   * @param {string} id      id da paleta (desconhecido → hiraku)
   * @param {boolean} dark
   * @param {string} [accent] destaque escolhido pelo usuário ('' = o da paleta)
   */
  function tokens(id, dark, accent) {
    const p = (P[id] || P.hiraku)[dark ? 'dark' : 'light'];
    const acc = hex(accent) ? accent : p.accent;
    const ok = p.ok || DEFAULT_OK[dark ? 'dark' : 'light'];
    const bad = p.bad || DEFAULT_BAD[dark ? 'dark' : 'light'];
    return {
      '--bg': p.bg,
      '--surface': p.surface,
      '--surface-2': p.surface2,
      '--border': p.border,
      '--text': p.text,
      '--muted': p.muted,
      '--link': linkFor(acc, p.surface, dark),
      '--sample-bg': mix(p.bg, p.surface, 0.5),
      '--ok': ok,
      '--bad': bad,
      // no escuro, mistura com o fundo (não com a superfície, que pode ter matiz forte)
      // para o verde/vermelho das linhas resolvidas continuar reconhecível
      '--ok-bg': p.okBg || (dark ? mix(ok, p.bg, 0.2) : mix(ok, p.surface, 0.13)),
      '--bad-bg': dark ? mix(bad, p.bg, 0.2) : mix(bad, p.surface, 0.11),
      '--cfm-accent': acc,
      '--cfm-on-accent': onColor(acc),
      '--cfm-glow-2': p.glow || 'transparent',
      '--cfm-bg-image': p.glow
        ? `radial-gradient(900px 380px at 30% -160px, color-mix(in srgb, ${acc} 15%, transparent), transparent), radial-gradient(900px 420px at 85% -120px, color-mix(in srgb, ${p.glow} 18%, transparent), transparent)`
        : 'none',
    };
  }

  const ids = Object.keys(P);

  return { PALETTES: P, ids, tokens, contrast, mix, linkFor, onColor, hex };
});
