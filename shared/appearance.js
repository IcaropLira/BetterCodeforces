// Aparência: aplica as escolhas no <html> (página do Codeforces e prévia da página de
// Aparência), valida temas importados e monta o arquivo de tema para exportar.
//
// Três camadas separadas:
//   - tema   (cores, fontes, bordas, sombras, componentes) → tokens CSS e data-cfm-*;
//   - layout (sidebar, largura, menu fixo, zen, leitura)   → data-cfm-* em content/options.css;
//   - preferências (atalhos, movimento, efeitos).
// Nada aqui executa código vindo de um tema importado: só chaves e valores conhecidos passam.
(function (root, factory) {
  const lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;
  else root.CFM_APPEARANCE = lib;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Opções de escolha fechada: o primeiro valor é o padrão.
  const CHOICES = {
    theme: ['auto', 'light', 'dark'],
    variant: ['normal', 'dimmed', 'amoled', 'contrast'],
    density: ['normal', 'compact', 'comfortable'],
    cards: ['style', 'flat', 'soft', 'elevated', 'outline'],
    corners: ['style', 'square', 'small', 'medium', 'large'],
    buttons: ['style', 'rounded', 'pill', 'square', 'outline'],
    tags: ['style', 'pill', 'square', 'plain'],
    tables: ['style', 'striped', 'lines', 'plain'],
    sidebar: ['right', 'left', 'hidden'],
    pageWidth: ['default', 'narrow', 'wide', 'full'],
    statementWidth: ['auto', 'narrow', 'medium', 'wide'],
  };
  const BOOLS = ['stickyHead', 'stickyNav', 'motion', 'blur', 'bgEffects', 'zen', 'readingAuto', 'shortcuts', 'widgetsButton'];
  // [padrão, mínimo, máximo]
  const NUMBERS = {
    fontSize: [16, 12, 24],
    lineHeight: [0, 0, 2.4],
    paraSpacing: [0, 0, 2.5],
    mathScale: [100, 70, 160],
  };
  const PAGE_KINDS = ['problem', 'problemset', 'contest', 'profile', 'analytics', 'blog'];
  // tudo o que um tema/perfil carrega (nada de tradução, chaves ou recursos)
  const LOOK_KEYS = ['style', 'palette', 'theme', 'variant', 'accent', 'custom', 'font', 'headFont', 'codeFont',
    ...Object.keys(NUMBERS), ...Object.keys(CHOICES).filter((k) => k !== 'theme'), ...BOOLS.filter((k) => k !== 'shortcuts' && k !== 'widgetsButton'), 'pageStyles', 'widgets'];
  const LOOK_SET = [...new Set(LOOK_KEYS)];

  const HEX = /^#[0-9a-f]{6}$/i;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /** Que tipo de página é esta (decide a interface por página). */
  function pageKind(path = '', hash = '') {
    if (/^\/profile\/[^/]+\/?$/.test(path) && hash === '#hiraku') return 'analytics';
    if (/^\/(problemset|contest\/\d+|gym\/\d+|group\/[^/]+\/contest\/\d+)\/problem\//.test(path)) return 'problem';
    if (/^\/problemset(\/|$)/.test(path)) return 'problemset';
    if (/^\/(contest|gym|contests|gyms)(\/|$)/.test(path) || /\/contest\/\d+/.test(path)) return 'contest';
    if (/^\/profile\//.test(path)) return 'profile';
    if (/^\/blog\//.test(path) || path === '/' || path === '') return 'blog';
    return '';
  }

  /** Interface efetiva: a escolhida para esta página, se houver, senão a geral. */
  function effectiveStyle(s, kind, STYLES) {
    const per = s.pageStyles && typeof s.pageStyles === 'object' ? s.pageStyles[kind] : '';
    if (per && STYLES[per]) return per;
    return STYLES[s.style] ? s.style : 'hiraku';
  }

  /** Tema escuro? A paleta personalizada decide pelo próprio fundo. */
  function isDark(s, prefersDark, PAL) {
    if (s.palette === 'custom' && PAL && PAL.customIsDark) return PAL.customIsDark(s.custom);
    return s.theme === 'auto' ? !!prefersDark : s.theme === 'dark';
  }

  /**
   * Aplica tudo no elemento raiz.
   * @param {HTMLElement} el   <html>
   * @param {object} s         configurações
   * @param {object} ctx       { dark, kind, reading, PAL, LOOKS }
   * @returns {{ visual: boolean, style: string }}
   */
  function apply(el, s, ctx) {
    const { dark, kind = '', reading = false, PAL, LOOKS } = ctx;
    const set = (k, v) => (v == null || v === false ? el.removeAttribute(k) : el.setAttribute(k, v === true ? '' : v));
    const css = (k, v) => (v == null ? el.style.removeProperty(k) : el.style.setProperty(k, v));
    const style = effectiveStyle(s, kind, LOOKS.STYLES);
    // "Codeforces original" no claro = o site intocado (só os recursos da extensão)
    const visual = !!s.enabled && !(style === 'original' && !dark);
    set('data-cfm', visual ? 'on' : 'off');
    set('data-cfm-theme', dark ? 'dark' : 'light');
    set('data-cfm-style', style);
    set('data-cfm-palette', s.palette || 'hiraku');
    set('data-cfm-page', kind || null);
    // o brilho da paleta vai em --cfm-pal-bg: inline, --cfm-bg-image ganharia das interfaces
    // (grades do Blueprint, degradê do Vidro…), que o definem na folha de estilo
    for (const [k, v] of Object.entries(PAL.tokens(s.palette, dark, s.accent, { variant: s.variant, custom: s.custom }))) css(k === '--cfm-bg-image' ? '--cfm-pal-bg' : k, v);

    const font = LOOKS.FONTS[s.font] || LOOKS.FONTS.system;
    const code = LOOKS.FONTS[s.codeFont] || LOOKS.FONTS.mono;
    const head = LOOKS.FONTS[s.headFont] || null;
    css('--cfm-font', font.stack);
    css('--cfm-mono', code.stack);
    css('--cfm-head-font', head ? head.stack : null);
    set('data-cfm-headfont', head ? s.headFont : null);
    css('--cfm-statement-size', `${clamp(Number(s.fontSize) || 16, 12, 24)}px`);

    // componentes e densidade ('style'/'normal' = o que a interface define)
    for (const k of ['density', 'cards', 'corners', 'buttons', 'tags', 'tables']) {
      const v = CHOICES[k].includes(s[k]) ? s[k] : CHOICES[k][0];
      set(`data-cfm-${k}`, v === CHOICES[k][0] ? null : v);
    }
    set('data-cfm-sticky-head', !!s.stickyHead);
    // layout
    set('data-cfm-sidebar', s.sidebar === 'left' || s.sidebar === 'hidden' ? s.sidebar : null);
    set('data-cfm-width', CHOICES.pageWidth.includes(s.pageWidth) && s.pageWidth !== 'default' ? s.pageWidth : null);
    set('data-cfm-sticky-nav', !!s.stickyNav);
    set('data-cfm-zen', !!s.zen);
    set('data-cfm-reading', !!reading && kind === 'problem');
    // tipografia do enunciado
    set('data-cfm-statement', CHOICES.statementWidth.includes(s.statementWidth) && s.statementWidth !== 'auto' ? s.statementWidth : null);
    const lh = Number(s.lineHeight) || 0;
    css('--cfm-line', lh ? String(clamp(lh, 1.1, 2.4)) : null);
    set('data-cfm-line', !!lh);
    const ps = Number(s.paraSpacing) || 0;
    css('--cfm-para', ps ? `${clamp(ps, 0.2, 2.5)}em` : null);
    set('data-cfm-para', !!ps);
    const ms = Number(s.mathScale) || 100;
    css('--cfm-math', ms !== 100 ? `${clamp(ms, 70, 160)}%` : null);
    set('data-cfm-math', ms !== 100);
    // efeitos
    set('data-cfm-no-motion', s.motion === false);
    set('data-cfm-no-blur', s.blur === false);
    set('data-cfm-no-bgfx', s.bgEffects === false);
    return { visual, style };
  }

  /* ------------------------------ validação ------------------------------ */

  /**
   * Filtra um objeto vindo de fora (arquivo de tema, área de transferência, perfil):
   * devolve só chaves de aparência conhecidas com valores válidos.
   */
  function sanitize(obj, { PAL, LOOKS }) {
    const src = obj && typeof obj === 'object' ? (obj.settings && typeof obj.settings === 'object' ? obj.settings : obj) : {};
    const out = {};
    if (typeof src.style === 'string' && LOOKS.STYLES[src.style]) out.style = src.style;
    if (typeof src.palette === 'string' && (PAL.PALETTES[src.palette] || src.palette === 'custom')) out.palette = src.palette;
    for (const k of ['font', 'codeFont']) if (typeof src[k] === 'string' && LOOKS.FONTS[src[k]]) out[k] = src[k];
    if (src.headFont === '' || (typeof src.headFont === 'string' && LOOKS.FONTS[src.headFont])) out.headFont = src.headFont;
    if (src.accent === '' || (typeof src.accent === 'string' && HEX.test(src.accent))) out.accent = src.accent;
    for (const [k, vals] of Object.entries(CHOICES)) if (vals.includes(src[k])) out[k] = src[k];
    for (const k of BOOLS) if (typeof src[k] === 'boolean') out[k] = src[k];
    for (const [k, [, lo, hi]] of Object.entries(NUMBERS)) {
      const n = Number(src[k]);
      if (src[k] != null && Number.isFinite(n)) out[k] = k === 'lineHeight' || k === 'paraSpacing' ? (n === 0 ? 0 : clamp(n, Math.max(lo, 0.2), hi)) : clamp(Math.round(n), lo, hi);
    }
    if (src.custom && typeof src.custom === 'object') {
      const c = {};
      for (const k of ['bg', 'surface', 'text', 'accent']) if (typeof src.custom[k] === 'string' && HEX.test(src.custom[k])) c[k] = src.custom[k].toLowerCase();
      if (c.bg && c.text) out.custom = c;
    }
    if (out.palette === 'custom' && !out.custom) delete out.palette;
    if (src.pageStyles && typeof src.pageStyles === 'object') {
      const ps = {};
      for (const k of PAGE_KINDS) if (typeof src.pageStyles[k] === 'string' && LOOKS.STYLES[src.pageStyles[k]]) ps[k] = src.pageStyles[k];
      out.pageStyles = ps;
    }
    if (src.widgets === null) out.widgets = null;
    else if (src.widgets && typeof src.widgets === 'object') out.widgets = sanitizeWidgets(src.widgets);
    return out;
  }

  /** Organização dos blocos: escopos e ids conhecidos no formato, listas curtas. */
  function sanitizeWidgets(w) {
    const out = {};
    const okId = (x) => typeof x === 'string' && /^[\w\-а-яё]{1,60}$/i.test(x);
    for (const [scope, l] of Object.entries(w).slice(0, 40)) {
      if (!/^(sidebar|analytics):[a-z]{0,20}$/.test(scope) || !l || typeof l !== 'object') continue;
      const one = {};
      for (const k of ['order', 'hidden', 'collapsed', 'pinned']) one[k] = Array.isArray(l[k]) ? [...new Set(l[k].filter(okId))].slice(0, 60) : [];
      if (Object.values(one).some((a) => a.length)) out[scope] = one;
    }
    return Object.keys(out).length ? out : null;
  }

  /** A aparência atual (só as chaves de tema/layout). */
  const pick = (s) => Object.fromEntries(LOOK_SET.filter((k) => k in s).map((k) => [k, s[k]]));

  /** Arquivo de tema para exportar (JSON). */
  function themeFile(s, name, version) {
    return {
      format: 'hiraku-codeforces-theme',
      version: 1,
      name: String(name || 'Hiraku theme').slice(0, 60),
      createdWith: version ? `Hiraku Codeforces ${version}` : 'Hiraku Codeforces',
      settings: pick(s),
    };
  }

  /** Valores padrão de aparência (para "restaurar o padrão"). */
  function defaults(D) {
    return pick(D);
  }

  return { CHOICES, BOOLS, NUMBERS, PAGE_KINDS, LOOK_KEYS: LOOK_SET, pageKind, effectiveStyle, isDark, apply, sanitize, sanitizeWidgets, pick, themeFile, defaults };
});
