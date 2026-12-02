(() => {
  'use strict';
  const ext = globalThis.browser ?? globalThis.chrome;
  const D = globalThis.CFM_DEFAULTS;
  const LANGS = globalThis.CFM_LANGS;
  const I18N = globalThis.CFM_I18N;
  const $ = (id) => document.getElementById(id);

  const PAL = globalThis.CFM_PALETTES;
  const LOOKS = globalThis.CFM_LOOKS;
  const ACCENTS = ['#ee3d8b', '#a77bdb', '#5b7cfa', '#14b8a6', '#22c55e', '#f59e0b', '#ef4444'];
  const APP = globalThis.CFM_APPEARANCE;

  const TRAITS = globalThis.CFM_LOOKS ? globalThis.CFM_LOOKS.TRAITS : {};


  const isDark = () => APP.isDark(s, matchMedia('(prefers-color-scheme: dark)').matches, PAL);
  const tokensNow = (accent) => PAL.tokens(s.palette, isDark(), accent, { variant: s.variant, custom: s.custom });
  const lang = () => I18N.resolve(s.uiLang);
  const fontLabel = (id) => (lang() === 'pt' ? LOOKS.FONTS[id].label : LOOKS.FONTS[id].en || LOOKS.FONTS[id].label);
  let s = { ...D };
  let T = I18N.make(s.uiLang);

  const save = (patch) => {
    Object.assign(s, patch);
    ext.storage.local.set(patch);
  };

  function setStatus(text, kind = '') {
    const el = $('status');
    el.textContent = text;
    el.className = 'status ' + kind;
  }

  /** Troca todos os textos marcados com data-i18n pelo idioma atual. */
  function applyI18n() {
    T = I18N.make(s.uiLang);
    document.documentElement.lang = I18N.resolve(s.uiLang);
    for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = T(el.dataset.i18n);
    for (const el of document.querySelectorAll('[data-i18n-title]')) el.title = T(el.dataset.i18nTitle);
    renderSwatches(); // o título da cor personalizada também muda
    renderLooks();
  }

  /* ---------- interface, paleta, fontes ---------- */

  function fillSelect(sel, items, value) {
    sel.textContent = '';
    for (const [v, label] of items) {
      const o = document.createElement('option');
      o.value = v;
      o.textContent = label;
      sel.append(o);
    }
    sel.value = value;
  }

  function renderStyles() {
    // a grade completa fica na página de Aparência; aqui, uma lista por grupos
    const sel = $('styleSel');
    sel.textContent = '';
    const groups = {};
    for (const id of LOOKS.styleIds) (groups[LOOKS.STYLES[id].group] ||= []).push(id);
    for (const [g, name] of Object.entries(LOOKS.GROUPS)) {
      if (!groups[g]) continue;
      const og = document.createElement('optgroup');
      og.label = name[lang() === 'pt' ? 'pt' : 'en'];
      for (const id of groups[g]) {
        const o = document.createElement('option');
        o.value = id;
        o.textContent = LOOKS.styleName(id, lang());
        og.append(o);
      }
      sel.append(og);
    }
    sel.value = s.style;
    $('styleDesc').textContent = LOOKS.styleDesc(s.style, lang());
  }

  function renderPreview() {
    const el = $('preview');
    const t = tokensNow(s.accent);
    const tr = TRAITS[s.style] || TRAITS.hiraku;
    for (const [k, v] of Object.entries(t)) el.style.setProperty(k, v);
    const ui = LOOKS.FONTS[s.font] || LOOKS.FONTS.system;
    const code = LOOKS.FONTS[s.codeFont] || LOOKS.FONTS.mono;
    el.style.setProperty('--pv-font', ui.stack);
    el.style.setProperty('--pv-mono', code.stack);
    el.style.setProperty('--pv-r', `${tr.r}px`);
    el.style.setProperty('--pv-bw', `${tr.bw}px`);
    el.dataset.shadow = tr.shadow;
    el.dataset.style = s.style;
    el.classList.toggle('is-dark', isDark());
    for (const k of ['flat', 'dense', 'pill', 'glass', 'prompt', 'upper', 'win', 'heavy', 'rule', 'caps']) el.classList.toggle(`t-${k}`, !!tr[k]);
    $('pvCap').textContent = tr.prompt ? '$ problem 2132a' : 'Problem 2132A';
  }

  function renderLooks() {
    if (!PAL || !LOOKS) return;
    renderStyles();
    fillSelect($('palette'), [...PAL.ids.map((id) => [id, PAL.paletteName(id, lang())]), ...(s.custom ? [['custom', T('apCustomPalette')]] : [])], s.palette);
    const ui = Object.keys(LOOKS.FONTS).filter((id) => !LOOKS.CODE_FONTS.includes(id) || id === 'jetbrains' || id === 'plexmono');
    fillSelect($('font'), ui.map((id) => [id, fontLabel(id)]), s.font);
    fillSelect($('codeFont'), LOOKS.CODE_FONTS.map((id) => [id, fontLabel(id)]), s.codeFont);
    renderPreview();
  }

  // fontes empacotadas também na prévia do popup
  (function loadFonts() {
    if (!LOOKS) return;
    const st = document.createElement('style');
    st.textContent = LOOKS.fontFaceCSS(Object.keys(LOOKS.FONTS), (path) => `../${path}`);
    document.head.append(st);
  })();

  /* ---------- aparência ---------- */

  function renderTheme() {
    for (const b of $('theme').querySelectorAll('button')) b.classList.toggle('on', b.dataset.v === s.theme);
  }

  function renderSwatches() {
    const box = $('swatches');
    box.textContent = '';
    // primeira opção: a cor da própria paleta
    const pal = PAL ? tokensNow('')['--cfm-accent'] : '#ee3d8b';
    const auto = document.createElement('button');
    auto.type = 'button';
    auto.className = 'swatch is-auto' + (!s.accent ? ' on' : '');
    auto.style.setProperty('--c', pal);
    auto.title = T('accentPalette');
    auto.addEventListener('click', () => {
      save({ accent: '' });
      renderSwatches();
      renderPreview();
    });
    box.append(auto);
    for (const c of ACCENTS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch' + (c.toLowerCase() === (s.accent || '').toLowerCase() ? ' on' : '');
      b.style.setProperty('--c', c);
      b.title = c;
      b.addEventListener('click', () => {
        save({ accent: c });
        renderSwatches();
        renderPreview();
      });
      box.append(b);
    }
    const custom = document.createElement('input');
    custom.type = 'color';
    custom.value = /^#[0-9a-f]{6}$/i.test(s.accent) ? s.accent : pal;
    custom.title = T('accentCustom');
    custom.addEventListener('input', () => {
      save({ accent: custom.value });
      renderPreview();
    });
    custom.addEventListener('change', renderSwatches);
    box.append(custom);
  }

  /** Atalho de tradução na página (configurável na página de Aparência). */
  function renderKey() {
    const K = globalThis.CFM_KEYS;
    const b = K && s.shortcuts !== false ? K.bindings(s.keys).translate : '';
    $('tkeyRow').hidden = !b;
    const box = $('tkey');
    box.textContent = '';
    K && K.parts(b).forEach((step, i) => {
      if (i) box.append(' → ');
      step.forEach((k, j) => {
        if (j) box.append('+');
        const kb = document.createElement('kbd');
        kb.textContent = k;
        box.append(kb);
      });
    });
  }

  function renderEngine() {
    $('deeplRow').hidden = s.engine !== 'deepl';
  }

  /* ---------- inicialização ---------- */

  async function init() {
    try {
      s = { ...D, ...(await ext.storage.local.get(D)) };
    } catch (e) {
      /* padrões */
    }

    renderKey();
    $('enabled').checked = s.enabled;
    $('enabled').addEventListener('change', (e) => save({ enabled: e.target.checked }));

    renderTheme();
    for (const b of $('theme').querySelectorAll('button')) {
      b.addEventListener('click', () => {
        save({ theme: b.dataset.v });
        renderTheme();
        renderLooks(); // as miniaturas e a prévia seguem o claro/escuro
        renderSwatches();
      });
    }

    $('styleSel').addEventListener('change', (e) => {
      const st = LOOKS.STYLES[e.target.value];
      if (!st) return;
      // escolher a interface aplica a paleta e as fontes sugeridas (dá para trocar depois)
      save({ style: e.target.value, palette: st.palette, font: st.font, codeFont: st.code });
      renderLooks();
      renderSwatches();
    });
    $('openAppearance').addEventListener('click', () => {
      ext.runtime.openOptionsPage();
      window.close();
    });
    $('palette').addEventListener('change', (e) => {
      save({ palette: e.target.value });
      renderSwatches();
      renderPreview();
    });
    $('font').addEventListener('change', (e) => {
      save({ font: e.target.value });
      renderPreview();
    });
    $('codeFont').addEventListener('change', (e) => {
      save({ codeFont: e.target.value });
      renderPreview();
    });

    // copiar/colar a aparência (para compartilhar um tema)
    $('copyLook').addEventListener('click', async () => {
      const look = APP.pick(s);
      try {
        await navigator.clipboard.writeText(JSON.stringify(look));
        setStatus(T('lookCopied'), 'ok');
      } catch (e) {
        $('pasteRow').hidden = false;
        $('pasteBox').value = JSON.stringify(look);
      }
    });
    $('pasteLook').addEventListener('click', () => {
      $('pasteRow').hidden = !$('pasteRow').hidden;
      if (!$('pasteRow').hidden) $('pasteBox').focus();
    });
    $('applyLook').addEventListener('click', () => {
      let look;
      try {
        look = JSON.parse($('pasteBox').value);
      } catch (e) {
        setStatus(T('lookInvalid'), 'err');
        return;
      }
      const patch = APP.sanitize(look, { PAL, LOOKS });
      if (!Object.keys(patch).length) {
        setStatus(T('lookInvalid'), 'err');
        return;
      }
      save(patch);
      renderTheme();
      renderSwatches();
      renderLooks();
      $('pasteRow').hidden = true;
      setStatus(T('lookApplied'), 'ok');
    });

    $('fontSize').value = s.fontSize;
    $('fontSizeVal').textContent = `${s.fontSize}px`;
    $('fontSize').addEventListener('input', (e) => {
      $('fontSizeVal').textContent = `${e.target.value}px`;
      save({ fontSize: Number(e.target.value) });
    });

    for (const l of LANGS) {
      const o = document.createElement('option');
      o.value = l.code;
      o.textContent = l.name;
      $('targetLang').append(o);
    }
    $('targetLang').value = s.targetLang;
    $('targetLang').addEventListener('change', (e) => save({ targetLang: e.target.value }));

    $('engine').value = s.engine;
    renderEngine();
    $('engine').addEventListener('change', (e) => {
      save({ engine: e.target.value });
      renderEngine();
    });

    $('deeplKey').value = s.deeplKey;
    $('deeplKey').addEventListener('change', (e) => save({ deeplKey: e.target.value.trim() }));

    $('autoTranslate').checked = s.autoTranslate;
    $('autoTranslate').addEventListener('change', (e) => save({ autoTranslate: e.target.checked }));

    for (const id of ['hideTags', 'hideSolved', 'collegeDefault', 'solvedBy', 'solvedByOrg']) {
      $(id).checked = !!s[id];
      $(id).addEventListener('change', (e) => save({ [id]: e.target.checked }));
    }
    $('heatmapMode').value = s.heatmapMode;
    $('heatmapMode').addEventListener('change', (e) => save({ heatmapMode: e.target.value }));
    $('openAnalytics').addEventListener('click', async () => {
      const me = (await ext.storage.local.get('an:me'))['an:me'];
      const url = me ? `https://codeforces.com/profile/${encodeURIComponent(me)}#hiraku` : 'https://codeforces.com/#hiraku';
      await ext.tabs.create({ url });
      window.close();
    });
    $('orgId').value = s.orgId;
    $('orgId').addEventListener('change', (e) => save({ orgId: e.target.value.trim() }));

    $('uiLang').value = s.uiLang;
    $('uiLang').addEventListener('change', (e) => {
      save({ uiLang: e.target.value });
      applyI18n();
      checkTab();
    });

    $('test').addEventListener('click', testEngine);
    $('translateNow').addEventListener('click', translateNow);

    applyI18n();
    checkTab();
  }

  /* ---------- ações ---------- */

  async function activeTab() {
    const [tab] = await ext.tabs.query({ active: true, currentWindow: true });
    return tab;
  }

  async function checkTab() {
    const btn = $('translateNow');
    btn.disabled = true;
    btn.textContent = T('translateNow');
    try {
      const tab = await activeTab();
      const r = await ext.tabs.sendMessage(tab.id, { type: 'cfm-ping' });
      if (r?.hasStatement) {
        btn.disabled = false;
        btn.textContent = r.mode === 'trans' ? T('showOriginal') : T('translateNow');
        setStatus('');
      } else {
        setStatus(T('openProblem'));
      }
    } catch (e) {
      setStatus(T('openProblem'));
    }
  }

  async function translateNow() {
    try {
      const tab = await activeTab();
      await ext.tabs.sendMessage(tab.id, { type: 'cfm-toggle' });
      window.close();
    } catch (e) {
      setStatus(T('noReach'), 'err');
    }
  }

  async function testEngine() {
    // Mesmo formato que a tradução real usa: se isto passar, a chave/serviço estão ok.
    const xml = s.engine === 'deepl';
    const text = xml ? 'Hello, <x i="0"/> and <g i="1">world</g>!' : 'Hello, ⟦0⟧ and ⟦1⟧world⟦/1⟧!';
    setStatus(T('testing'));
    try {
      const r = await ext.runtime.sendMessage({
        type: 'translate',
        engine: s.engine,
        lang: s.targetLang,
        text,
        tags: xml ? 'xml' : 'none',
      });
      if (!r?.ok) setStatus(r?.error || T('testFail'), 'err');
      else setStatus(T('testOk', { text: r.text }), 'ok');
    } catch (e) {
      setStatus(e.message || String(e), 'err');
    }
  }

  init();
})();
