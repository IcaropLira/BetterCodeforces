// Página de Aparência: tudo o que muda o visual do Codeforces, com prévia ao vivo.
// Cada mudança é salva na hora (storage.local) e vale para as abas abertas.
(() => {
  'use strict';
  const ext = globalThis.browser ?? globalThis.chrome;
  const D = globalThis.CFM_DEFAULTS;
  const I18N = globalThis.CFM_I18N;
  const PAL = globalThis.CFM_PALETTES;
  const LOOKS = globalThis.CFM_LOOKS;
  const APP = globalThis.CFM_APPEARANCE;
  const $ = (id) => document.getElementById(id);
  const mq = matchMedia('(prefers-color-scheme: dark)');

  let s = { ...D };
  let T = I18N.make(s.uiLang);
  const lang = () => I18N.resolve(s.uiLang);
  const dark = () => APP.isDark(s, mq.matches, PAL);
  const ACCENTS = ['#ee3d8b', '#a77bdb', '#5b7cfa', '#1fb8a6', '#2ea043', '#f59e0b', '#e5484d'];

  /* ------------------------------ util ------------------------------ */

  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid);
    return el;
  }

  let toastTimer = 0;
  function toast(text) {
    const el = $('toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 2600);
  }

  function save(patch, { rerender = true } = {}) {
    Object.assign(s, patch);
    ext.storage.local.set(patch);
    if (rerender) render();
  }

  const fontLabel = (id) => (lang() === 'pt' ? LOOKS.FONTS[id].label : LOOKS.FONTS[id].en || LOOKS.FONTS[id].label);
  const opt = (key, v) => T(`opt_${key}_${v}`);

  /* ------------------------------ controles ------------------------------ */

  function row(label, control, hint) {
    return h('div', { class: 'ap-row' },
      h('div', { class: 'ap-row-l' }, h('span', { class: 'ap-label' }, label), hint ? h('small', { class: 'ap-hint' }, hint) : null),
      h('div', { class: 'ap-row-c' }, control));
  }

  function seg(key, values, label = (v) => opt(key, v)) {
    return h('div', { class: 'seg', role: 'radiogroup' },
      values.map((v) => h('button', {
        type: 'button', role: 'radio', 'data-fk': `${key}-${v}`, 'aria-checked': String(s[key] === v), class: s[key] === v ? 'on' : '',
        onclick: () => save({ [key]: v }),
      }, label(v))));
  }

  function toggle(key, { invert = false } = {}) {
    const input = h('input', { type: 'checkbox', 'data-fk': key, onchange: (e) => save({ [key]: invert ? !e.target.checked : e.target.checked }) });
    input.checked = invert ? !s[key] : !!s[key];
    return h('label', { class: 'switch' }, input, h('span'));
  }

  function range(key, min, max, step, fmt) {
    const out = h('output', { class: 'ap-range-v' }, fmt(Number(s[key])));
    const input = h('input', {
      type: 'range', min, max, step, value: String(s[key]),
      oninput: (e) => {
        out.textContent = fmt(Number(e.target.value));
        save({ [key]: Number(e.target.value) }, { rerender: false });
      },
    });
    return h('div', { class: 'ap-range' }, input, out);
  }

  function select(key, items, { onchange } = {}) {
    const el = h('select', { 'data-fk': key, onchange: (e) => (onchange ? onchange(e.target.value) : save({ [key]: e.target.value })) },
      items.map((it) => (it.group
        ? h('optgroup', { label: it.group }, it.items.map(([v, l]) => h('option', { value: v }, l)))
        : h('option', { value: it[0] }, it[1]))));
    el.value = s[key] ?? '';
    return el;
  }

  /** Miniatura de uma interface (raios, bordas e cores da paleta sugerida). */
  function mini(id, palette) {
    const tr = LOOKS.TRAITS[id] || LOOKS.TRAITS.hiraku;
    const t = PAL.tokens(palette, dark(), '', { variant: s.variant });
    const card = (w) => h('i', {
      class: 'mini-card',
      style: `width:${w};background:${t['--surface']};border:${Math.min(tr.bw, 2)}px solid ${tr.heavy || tr.shadow === 'hard' ? t['--text'] : t['--border']};border-radius:${Math.min(tr.r, 10)}px;${tr.shadow === 'hard' || tr.heavy ? `box-shadow:2px 2px 0 ${t['--text']}` : tr.shadow === 'neon' ? `box-shadow:0 0 6px ${t['--cfm-accent']}` : tr.shadow === 'soft' ? 'box-shadow:0 2px 6px rgba(0,0,0,.12)' : ''}`,
    }, h('b', { style: `background:${tr.win ? 'linear-gradient(90deg,#0a3fbf,#3a8ee6)' : t['--surface-2']}` }), h('u', { style: `background:${t['--muted']}` }), h('u', { style: `background:${t['--muted']};width:60%` }));
    return h('span', { class: 'mini', style: `background:${t['--bg']};${t['--cfm-bg-image'] !== 'none' ? `background-image:${t['--cfm-bg-image']}` : ''}` },
      card('62%'), h('span', { class: 'mini-side' }, card('100%')),
      h('em', { style: `background:${t['--cfm-accent']};border-radius:${tr.pill ? 99 : Math.min(tr.r, 6)}px` }));
  }

  /* ------------------------------ seções ------------------------------ */

  function secThemes() {
    const groups = {};
    for (const id of LOOKS.styleIds) (groups[LOOKS.STYLES[id].group] ||= []).push(id);
    return [
      h('p', { class: 'ap-lead' }, T('apThemesLead')),
      Object.entries(LOOKS.GROUPS).filter(([g]) => groups[g]).map(([g, name]) => h('div', { class: 'ap-group' },
        h('h3', {}, name[lang() === 'pt' ? 'pt' : 'en']),
        h('div', { class: 'ap-tiles' }, groups[g].map((id) => {
          const st = LOOKS.STYLES[id];
          const on = s.style === id;
          return h('button', {
            type: 'button', role: 'radio', 'aria-checked': String(on), class: `ap-tile${on ? ' on' : ''}`, 'data-fk': `style-${id}`,
            onclick: () => save({ style: id, palette: st.palette, font: st.font, codeFont: st.code }),
          }, mini(id, st.palette), h('span', { class: 'ap-tile-name' }, LOOKS.styleName(id, lang())), h('span', { class: 'ap-tile-desc' }, LOOKS.styleDesc(id, lang())));
        })))),
      h('p', { class: 'ap-hint' }, T('apThemesHint')),
    ];
  }

  function secColors() {
    const ids = PAL.ids;
    const palCard = (id) => {
      const t = id === 'custom'
        ? PAL.tokens('custom', dark(), '', { custom: s.custom || {} })
        : PAL.tokens(id, dark(), '', { variant: s.variant });
      const on = s.palette === id;
      return h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(on), class: `ap-pal${on ? ' on' : ''}`, 'data-fk': `pal-${id}`,
        onclick: () => (id === 'custom' && !s.custom ? studioFromCurrent() : save({ palette: id })),
      },
      h('span', { class: 'ap-pal-sw', style: `background:${t['--bg']}` },
        h('i', { style: `background:${t['--surface']};border-color:${t['--border']}` }, h('b', { style: `background:${t['--text']}` }), h('b', { style: `background:${t['--muted']};width:55%` })),
        h('em', { style: `background:${t['--cfm-accent']}` })),
      h('span', { class: 'ap-pal-name' }, id === 'custom' ? T('apCustomPalette') : PAL.paletteName(id, lang())));
    };

    // destaque
    const pal = PAL.tokens(s.palette, dark(), '', { variant: s.variant, custom: s.custom })['--cfm-accent'];
    const swatches = h('div', { class: 'swatches' },
      h('button', { type: 'button', class: `swatch is-auto${!s.accent ? ' on' : ''}`, style: `--c:${pal}`, title: T('accentPalette'), onclick: () => save({ accent: '' }) }),
      ACCENTS.map((c) => h('button', { type: 'button', class: `swatch${c === (s.accent || '').toLowerCase() ? ' on' : ''}`, style: `--c:${c}`, title: c, onclick: () => save({ accent: c }) })),
      (() => {
        const inp = h('input', { type: 'color', title: T('accentCustom'), value: /^#[0-9a-f]{6}$/i.test(s.accent) ? s.accent : pal });
        inp.addEventListener('input', () => save({ accent: inp.value }, { rerender: false }));
        inp.addEventListener('change', () => render());
        return inp;
      })());

    // estúdio: paleta personalizada
    const c = s.custom || {};
    // sem paleta personalizada ainda: os campos começam nas cores em uso
    const base = PAL.tokens(s.palette === 'custom' ? 'hiraku' : s.palette, dark(), s.accent, { variant: s.variant });
    const start = { bg: base['--bg'], surface: base['--surface'], text: base['--text'], accent: base['--cfm-accent'] };
    const studioField = (k) => {
      const inp = h('input', { type: 'color', value: c[k] || start[k], 'aria-label': T(`apStudio_${k}`), 'data-fk': `studio-${k}` });
      inp.addEventListener('input', () => save({ custom: { ...start, ...(s.custom || {}), [k]: inp.value }, palette: 'custom' }, { rerender: false }));
      inp.addEventListener('change', () => render());
      return h('label', { class: 'ap-studio-f' }, inp, h('span', {}, T(`apStudio_${k}`)));
    };

    return [
      row(T('theme'), seg('theme', APP.CHOICES.theme, (v) => T({ auto: 'themeAuto', light: 'themeLight', dark: 'themeDark' }[v])), s.palette === 'custom' ? T('apCustomThemeNote') : null),
      row(T('apVariant'), seg('variant', APP.CHOICES.variant), T('apVariantHint')),
      h('div', { class: 'ap-pals', role: 'radiogroup' }, ids.map(palCard), palCard('custom')),
      row(T('accent'), swatches),
      h('div', { class: 'ap-studio' },
        h('h3', {}, T('apStudio')),
        h('p', { class: 'ap-hint' }, T('apStudioHint')),
        h('div', { class: 'ap-studio-row' }, ['bg', 'surface', 'text', 'accent'].map(studioField)),
        h('div', { class: 'ap-actions' },
          h('button', { type: 'button', class: 'ghost', onclick: studioFromCurrent }, T('apStudioFromCurrent')),
          s.palette === 'custom' ? h('button', { type: 'button', class: 'ghost', onclick: () => save({ palette: 'hiraku' }) }, T('apStudioLeave')) : null)),
    ];
  }

  /** Começa a paleta personalizada a partir das cores em uso. */
  function studioFromCurrent() {
    const t = PAL.tokens(s.palette === 'custom' ? 'hiraku' : s.palette, dark(), s.accent, { variant: s.variant });
    save({ palette: 'custom', custom: { bg: t['--bg'], surface: t['--surface'], text: t['--text'], accent: t['--cfm-accent'] } });
  }

  function fontItems(includeSame) {
    const ui = Object.keys(LOOKS.FONTS).filter((id) => !LOOKS.CODE_FONTS.includes(id) || id === 'jetbrains' || id === 'plexmono');
    return [...(includeSame ? [['', T('apSameFont')]] : []), ...ui.map((id) => [id, fontLabel(id)])];
  }

  function secType() {
    const sample = h('div', { class: 'ap-fontsample', style: `font-family:${(LOOKS.FONTS[s.font] || LOOKS.FONTS.system).stack}` },
      h('b', { style: `font-family:${(LOOKS.FONTS[s.headFont] || LOOKS.FONTS[s.font] || LOOKS.FONTS.system).stack}` }, 'A. Stair, Peak, or Neither?'),
      h('span', {}, 'Given a, b and c (1 ≤ a, b, c ≤ 9), print STAIR or PEAK.'),
      h('code', { style: `font-family:${(LOOKS.FONTS[s.codeFont] || LOOKS.FONTS.mono).stack}` }, 'for (int i = 0; i < n; ++i) ans += a[i];'));
    return [
      sample,
      row(T('font'), select('font', fontItems(false))),
      row(T('apHeadFont'), select('headFont', fontItems(true))),
      row(T('codeFont'), select('codeFont', LOOKS.CODE_FONTS.map((id) => [id, fontLabel(id)]))),
      row(T('statementSize'), range('fontSize', 12, 24, 1, (v) => `${v}px`)),
      row(T('apLineHeight'), range('lineHeight', 0, 2.4, 0.05, (v) => (v < 1.1 ? T('apFromStyle') : v.toFixed(2))), T('apZeroStyle')),
      row(T('apParaSpacing'), range('paraSpacing', 0, 2.5, 0.1, (v) => (v < 0.2 ? T('apFromStyle') : `${v.toFixed(1)}em`))),
      row(T('apMathScale'), range('mathScale', 70, 160, 5, (v) => `${v}%`)),
      row(T('apStatementWidth'), seg('statementWidth', APP.CHOICES.statementWidth)),
    ];
  }

  function secComponents() {
    return [
      row(T('apDensity'), seg('density', APP.CHOICES.density)),
      row(T('apCards'), seg('cards', APP.CHOICES.cards)),
      row(T('apCorners'), seg('corners', APP.CHOICES.corners)),
      row(T('apButtons'), seg('buttons', APP.CHOICES.buttons)),
      row(T('apTags'), seg('tags', APP.CHOICES.tags)),
      row(T('apTables'), seg('tables', APP.CHOICES.tables)),
      row(T('apStickyHead'), toggle('stickyHead'), T('apStickyHeadHint')),
      h('p', { class: 'ap-hint' }, T('apStyleMeans')),
    ];
  }

  function secLayout() {
    return [
      row(T('apSidebar'), seg('sidebar', APP.CHOICES.sidebar)),
      row(T('apPageWidth'), seg('pageWidth', APP.CHOICES.pageWidth)),
      row(T('apStickyNav'), toggle('stickyNav')),
      row(T('apZen'), toggle('zen'), T('apZenHint')),
      row(T('apReading'), toggle('readingAuto'), T('apReadingHint')),
    ];
  }

  function secEffects() {
    return [
      row(T('apMotion'), toggle('motion'), T('apMotionHint')),
      row(T('apBlur'), toggle('blur'), T('apBlurHint')),
      row(T('apBgEffects'), toggle('bgEffects'), T('apBgEffectsHint')),
    ];
  }

  function secPages() {
    const groups = {};
    for (const id of LOOKS.styleIds) (groups[LOOKS.STYLES[id].group] ||= []).push(id);
    const items = [['', T('apSameAsGeneral')], ...Object.entries(LOOKS.GROUPS).filter(([g]) => groups[g]).map(([g, n]) => ({
      group: n[lang() === 'pt' ? 'pt' : 'en'], items: groups[g].map((id) => [id, LOOKS.styleName(id, lang())]),
    }))];
    const ps = s.pageStyles && typeof s.pageStyles === 'object' ? s.pageStyles : {};
    return [
      h('p', { class: 'ap-lead' }, T('apPagesLead')),
      APP.PAGE_KINDS.map((k) => {
        const el = select(`page_${k}`, items, { onchange: (v) => save({ pageStyles: { ...ps, [k]: v } }) });
        el.value = ps[k] || '';
        return row(T(`apPage_${k}`), el);
      }),
    ];
  }

  function secShortcuts() {
    const keys = [['Alt+Shift+Z', 'apKeyZen'], ['Alt+Shift+R', 'apKeyReading'], ['Alt+Shift+D', 'apKeyTheme'], ['Alt+Shift+P', 'apKeyProblemset'], ['Alt+Shift+A', 'apKeyAnalytics'], ['Alt+Shift+O', 'apKeyAppearance'], ['Alt+Shift+T', 'apKeyTranslate']];
    return [
      row(T('apShortcutsOn'), toggle('shortcuts')),
      h('table', { class: 'ap-keys' }, h('tbody', {}, keys.map(([k, l]) => h('tr', {}, h('td', {}, k.split('+').map((x, i) => [i ? '+' : null, h('kbd', {}, x)])), h('td', {}, T(l)))))),
      h('p', { class: 'ap-hint' }, T('apShortcutsHint')),
    ];
  }

  function secProfiles() {
    const profiles = s.profiles && typeof s.profiles === 'object' ? s.profiles : {};
    const name = h('input', { type: 'text', maxlength: 40, placeholder: T('apProfileName'), 'aria-label': T('apProfileName') });
    const saveProfile = () => {
      const n = name.value.trim();
      if (!n) return name.focus();
      save({ profiles: { ...profiles, [n]: APP.pick(s) } });
      toast(T('apProfileSaved', { n }));
    };
    name.addEventListener('keydown', (e) => e.key === 'Enter' && saveProfile());
    const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: (e) => importFile(e.target.files[0]) });
    return [
      h('h3', {}, T('apProfiles')),
      h('p', { class: 'ap-hint' }, T('apProfilesHint')),
      h('div', { class: 'ap-inline' }, name, h('button', { type: 'button', class: 'primary', onclick: saveProfile }, T('apProfileSave'))),
      Object.keys(profiles).length
        ? h('ul', { class: 'ap-profiles' }, Object.entries(profiles).map(([n, look]) => h('li', {},
            mini((look && LOOKS.STYLES[look.style]) ? look.style : 'hiraku', (look && PAL.PALETTES[look.palette]) ? look.palette : 'hiraku'),
            h('span', { class: 'ap-prof-name' }, n),
            h('button', { type: 'button', class: 'ghost', onclick: () => { save(APP.sanitize(look, { PAL, LOOKS })); toast(T('lookApplied')); } }, T('apApply')),
            h('button', { type: 'button', class: 'ghost danger', 'aria-label': T('apDelete'), onclick: () => { const p = { ...profiles }; delete p[n]; save({ profiles: p }); } }, T('apDelete')))))
        : h('p', { class: 'ap-empty' }, T('apNoProfiles')),

      h('h3', {}, T('apFiles')),
      h('p', { class: 'ap-hint' }, T('apFilesHint')),
      h('div', { class: 'ap-actions' },
        h('button', { type: 'button', class: 'ghost', onclick: exportFile }, T('apExport')),
        h('button', { type: 'button', class: 'ghost', onclick: () => file.click() }, T('apImport')), file,
        h('button', { type: 'button', class: 'ghost', onclick: copyLook }, T('copyLook')),
        h('button', { type: 'button', class: 'ghost', onclick: pasteLook }, T('pasteLook'))),

      h('h3', {}, T('apReset')),
      h('div', { class: 'ap-actions' },
        h('button', { type: 'button', class: 'ghost danger', onclick: () => { save(APP.defaults(D)); toast(T('apResetDone')); } }, T('apResetBtn'))),
    ];
  }

  function exportFile() {
    const v = ext.runtime.getManifest ? ext.runtime.getManifest().version : '';
    const name = `${LOOKS.styleName(s.style, 'en')} + ${s.palette === 'custom' ? 'custom' : PAL.paletteName(s.palette, 'en')}`;
    const blob = new Blob([JSON.stringify(APP.themeFile(s, name, v), null, 2)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `hiraku-theme-${s.style}-${s.palette}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function applyLook(obj) {
    const patch = APP.sanitize(obj, { PAL, LOOKS });
    if (!Object.keys(patch).length) return toast(T('lookInvalid'));
    save(patch);
    toast(T('lookApplied'));
  }

  async function importFile(f) {
    if (!f) return;
    if (f.size > 100_000) return toast(T('lookInvalid'));
    try {
      applyLook(JSON.parse(await f.text()));
    } catch (e) {
      toast(T('lookInvalid'));
    }
  }

  async function copyLook() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(APP.pick(s)));
      toast(T('lookCopied'));
    } catch (e) {
      toast(e.message);
    }
  }

  async function pasteLook() {
    let text = '';
    try {
      text = await navigator.clipboard.readText();
    } catch (e) {
      text = prompt(T('pasteLook')) || ''; // sem permissão de leitura: pede para colar
    }
    try {
      applyLook(JSON.parse(text));
    } catch (e) {
      toast(T('lookInvalid'));
    }
  }

  const SECTIONS = [
    ['themes', 'apSecThemes', secThemes],
    ['colors', 'apSecColors', secColors],
    ['type', 'apSecType', secType],
    ['components', 'apSecComponents', secComponents],
    ['layout', 'apSecLayout', secLayout],
    ['effects', 'apSecEffects', secEffects],
    ['pages', 'apSecPages', secPages],
    ['shortcuts', 'apSecShortcuts', secShortcuts],
    ['profiles', 'apSecProfiles', secProfiles],
  ];

  /* ------------------------------ página ------------------------------ */

  function renderTop() {
    const box = $('topTheme');
    box.textContent = '';
    box.setAttribute('aria-label', T('theme'));
    for (const v of APP.CHOICES.theme) {
      box.append(h('button', { type: 'button', class: s.theme === v ? 'on' : '', 'aria-pressed': String(s.theme === v), onclick: () => save({ theme: v }) },
        T({ auto: 'themeAuto', light: 'themeLight', dark: 'themeDark' }[v])));
    }
    $('enabled').checked = !!s.enabled;
  }

  let navBuilt = false;
  function render() {
    T = I18N.make(s.uiLang);
    document.documentElement.lang = lang();
    document.title = `Hiraku Codeforces — ${T('apTitle')}`;
    for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = T(el.dataset.i18n);
    for (const el of document.querySelectorAll('[data-i18n-title]')) el.title = T(el.dataset.i18nTitle);
    // a página também segue o claro/escuro escolhido (e a cor de destaque)
    const t = PAL.tokens(s.palette, dark(), s.accent, { variant: s.variant, custom: s.custom });
    document.documentElement.dataset.dark = String(dark());
    document.documentElement.style.setProperty('--accent', t['--cfm-accent']);
    document.documentElement.style.setProperty('--on-accent', t['--cfm-on-accent']);
    renderTop();

    const main = $('main');
    const y = scrollY;
    const fk = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fk : null;
    main.textContent = '';
    for (const [id, title, fn] of SECTIONS) {
      main.append(h('section', { class: 'ap-sec', id: `sec-${id}`, 'aria-labelledby': `h-${id}` },
        h('h2', { id: `h-${id}` }, T(title)), fn()));
    }
    scrollTo(0, y);
    if (fk) document.querySelector(`[data-fk="${CSS.escape(fk)}"]`)?.focus({ preventScroll: true });

    const nav = $('nav');
    nav.textContent = '';
    for (const [id, title] of SECTIONS) nav.append(h('a', { href: `#sec-${id}`, 'data-sec': id }, T(title)));
    if (!navBuilt) {
      navBuilt = true;
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const id = e.target.id.replace('sec-', '');
          for (const a of $('nav').querySelectorAll('a')) a.classList.toggle('on', a.dataset.sec === id);
        }
      }, { rootMargin: '-30% 0px -60% 0px' });
      new MutationObserver(() => { io.disconnect(); for (const sec of document.querySelectorAll('.ap-sec')) io.observe(sec); }).observe(main, { childList: true });
      for (const sec of document.querySelectorAll('.ap-sec')) io.observe(sec);
    }

    const pv = $('pvPage');
    pv.textContent = '';
    for (const p of ['problem', 'problemset', 'contest']) {
      pv.append(h('button', { type: 'button', class: pvPage === p ? 'on' : '', onclick: () => { pvPage = p; $('pv').contentWindow.postMessage({ type: 'cfm-preview-page', page: p }, '*'); render(); } }, T(`apPv_${p}`)));
    }
    fitPreview();
  }
  let pvPage = 'problem';

  // a prévia é uma página de 1240px reduzida para caber na coluna
  function fitPreview() {
    const box = $('pvFrame');
    const f = $('pv');
    const scale = Math.min(1, box.clientWidth / 1240);
    f.style.transform = `scale(${scale})`;
    box.style.height = `${Math.round(Math.min(innerHeight - 170, 1400 * scale))}px`;
    f.style.height = `${Math.round((Math.min(innerHeight - 170, 1400 * scale)) / scale)}px`;
  }
  addEventListener('resize', fitPreview);

  async function init() {
    try {
      s = { ...D, ...(await ext.storage.local.get(D)) };
    } catch (e) {
      /* padrões */
    }
    const fonts = document.createElement('style');
    fonts.textContent = LOOKS.fontFaceCSS(Object.keys(LOOKS.FONTS), (p) => `../${p}`);
    document.head.append(fonts);
    $('enabled').addEventListener('change', (e) => save({ enabled: e.target.checked }));
    render();
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
    ext.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      let touched = false;
      for (const [k, v] of Object.entries(changes)) {
        if (!(k in D)) continue;
        const nv = v.newValue ?? D[k];
        if (JSON.stringify(s[k]) === JSON.stringify(nv)) continue;
        s[k] = nv;
        touched = true;
      }
      // mudança vinda de fora (atalho, popup): redesenha, menos durante um arraste
      if (touched && !(document.activeElement && document.activeElement.type === 'range')) render();
    });
    mq.addEventListener('change', render);
  }

  init();
})();
