// Prévia da página de Aparência: aplica as configurações salvas a uma página de mentira
// com o mesmo CSS do Codeforces. A página-mãe só diz qual página mostrar.
(() => {
  'use strict';
  const ext = globalThis.browser ?? globalThis.chrome;
  const D = globalThis.CFM_DEFAULTS;
  const PAL = globalThis.CFM_PALETTES;
  const LOOKS = globalThis.CFM_LOOKS;
  const APP = globalThis.CFM_APPEARANCE;
  const html = document.documentElement;
  const mq = matchMedia('(prefers-color-scheme: dark)');

  let s = { ...D };
  let page = new URLSearchParams(location.search).get('page') || 'problem';

  // todas as fontes empacotadas (a prévia troca de fonte sem recarregar)
  const fonts = document.createElement('style');
  fonts.textContent = LOOKS.fontFaceCSS(Object.keys(LOOKS.FONTS), (p) => `../${p}`);
  document.head.append(fonts);

  function render() {
    for (const el of document.querySelectorAll('.pv-page')) el.hidden = el.dataset.page !== page;
    const dark = APP.isDark(s, mq.matches, PAL);
    APP.apply(html, s, { dark, kind: page, reading: !!s.readingAuto, PAL, LOOKS });
  }

  async function load() {
    try {
      s = { ...D, ...(await ext.storage.local.get(D)) };
    } catch (e) {
      /* padrões */
    }
    render();
  }

  ext.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const [k, v] of Object.entries(changes)) if (k in D) s[k] = v.newValue ?? D[k];
    render();
  });
  mq.addEventListener('change', render);
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data || e.data.type !== 'cfm-preview-page') return;
    if (['problem', 'problemset', 'contest'].includes(e.data.page)) page = e.data.page;
    render();
  });
  // links e botões da página de mentira não fazem nada
  document.addEventListener('click', (e) => e.preventDefault(), true);

  load();
})();
