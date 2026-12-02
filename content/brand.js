// Logo do Codeforces e selo do patrocinador (Telegram), nos dois temas.
// No claro também: a logo vem num quadro branco que aparece sobre fundos creme, lilás
// ou cinza; aqui o branco vira transparente e as cores ficam como estão.
//
// Em vez de aplicar filtros CSS (que distorcem as cores), o background baixa a
// imagem, tira o fundo branco e clareia só a tinta escura (shared/color.js →
// recolorBrand), na cor de texto da paleta. Aqui só achamos as <img>, pedimos a
// versão tratada e trocamos o src; ao sair do tema escuro o original é restaurado.
//
// Sem piscar: o CSS esconde a logo desde o primeiro quadro (theme.css), o observador
// começa no document_start e a versão tratada fica guardada no localStorage — na
// próxima página ela entra no lugar assim que a <img> é lida, antes de pintar.
(() => {
  'use strict';
  if (globalThis.CFM_BRAND) return;
  const ext = globalThis.browser ?? globalThis.chrome;

  const LOGO = '#header a[href="/"] img, #header .logo img';
  const BADGE = '#footer img, .sponsor img, a[href*="telegram" i] img, a[href*="t.me/" i] img';
  const HOSTS = /(^|\.)(codeforces\.(org|com)|codeforc\.es)$/i;
  const CACHE = 'hiraku:brand';
  const CACHE_MAX = 6;

  let active = false;
  let observer = null;
  let ink = '';
  let tone = 'dark';
  const currentTone = () => (document.documentElement.getAttribute('data-cfm-theme') === 'light' ? 'light' : 'dark');

  /** Cor de texto da paleta atual (#rrggbb), usada como tinta da logo. */
  function currentInk() {
    const v = document.documentElement.style.getPropertyValue('--text').trim();
    return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : '';
  }
  const toRgb = (h) => {
    const n = parseInt(h.slice(1), 16);
    return { r: n >> 16, g: (n >> 8) & 255, b: n & 255 };
  };

  function cacheGet(key) {
    try {
      const all = JSON.parse(localStorage.getItem(CACHE) || '{}');
      return all[key] || null;
    } catch (e) {
      return null;
    }
  }
  function cacheSet(key, dataUrl) {
    try {
      const all = JSON.parse(localStorage.getItem(CACHE) || '{}');
      delete all[key];
      all[key] = dataUrl;
      const keys = Object.keys(all);
      for (const k of keys.slice(0, Math.max(0, keys.length - CACHE_MAX))) delete all[k];
      localStorage.setItem(CACHE, JSON.stringify(all));
    } catch (e) {
      /* cota cheia: só não guarda */
    }
  }

  function swap(img, dataUrl) {
    img.removeAttribute('srcset');
    img.src = dataUrl;
    img.dataset.cfmReady = 'ok';
  }

  async function treat(img, mode) {
    const src = img.dataset.cfmOrigSrc || img.currentSrc || img.getAttribute('src') || '';
    let abs;
    try {
      abs = new URL(src, location.href);
    } catch (e) {
      abs = null;
    }
    if (!abs || abs.protocol !== 'https:' || !HOSTS.test(abs.hostname)) {
      // não dá para tratar: mostra (com o filtro de reserva) em vez de deixar escondida
      if (mode === 'logo') {
        img.dataset.cfmBrand = mode;
        img.dataset.cfmReady = 'fail';
      }
      return;
    }

    img.dataset.cfmBrand = mode; // já marca: o motor de ícones não mexe nesta imagem
    img.dataset.cfmOrigSrc = abs.href;
    if (img.hasAttribute('srcset') && !img.dataset.cfmOrigSrcset) img.dataset.cfmOrigSrcset = img.getAttribute('srcset');

    const key = `${mode}|${tone}|${ink}|${abs.href}`;
    const hit = cacheGet(key);
    if (hit) return swap(img, hit); // síncrono: entra antes do primeiro quadro

    let res = null;
    try {
      res = await Promise.race([
        ext.runtime.sendMessage({ type: 'cfm-brand', url: abs.href, mode, ink: ink ? toRgb(ink) : null, light: tone === 'light' }),
        new Promise((resolve) => setTimeout(resolve, 5000)), // não deixa a imagem escondida para sempre
      ]);
    } catch (e) {
      /* cai no plano B */
    }
    if (!active || !img.isConnected || img.dataset.cfmBrand !== mode) return;
    if (res && res.ok && res.dataUrl) {
      cacheSet(key, res.dataUrl);
      swap(img, res.dataUrl);
    } else {
      img.dataset.cfmReady = 'fail'; // o CSS usa um filtro simples como reserva
    }
  }

  function scan(root) {
    if (!active || !root || root.nodeType !== 1) return;
    const pick = (sel) => (root.matches(sel) ? [root] : []).concat(Array.from(root.querySelectorAll(sel)));
    const logos = new Set(pick(LOGO));
    const badges = pick(BADGE).filter((img) => !logos.has(img));
    for (const img of logos) if (img.dataset.cfmBrand === undefined) treat(img, 'logo');
    for (const img of badges) if (img.dataset.cfmBrand === undefined) treat(img, 'badge');
  }

  function restore() {
    for (const img of document.querySelectorAll('img[data-cfm-brand]')) {
      if (img.dataset.cfmOrigSrcset) img.setAttribute('srcset', img.dataset.cfmOrigSrcset);
      if (img.dataset.cfmOrigSrc && img.src !== img.dataset.cfmOrigSrc) img.src = img.dataset.cfmOrigSrc;
      for (const k of ['cfmBrand', 'cfmReady', 'cfmOrigSrc', 'cfmOrigSrcset']) delete img.dataset[k];
    }
  }

  globalThis.CFM_BRAND = {
    start() {
      if (active) return;
      active = true;
      ink = currentInk();
      tone = currentTone();
      // document_start: o <html> já existe; observa enquanto o HTML é lido
      scan(document.documentElement);
      observer = new MutationObserver((records) => {
        for (const rec of records) for (const n of rec.addedNodes) scan(n);
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    },
    stop() {
      active = false;
      if (observer) observer.disconnect();
      observer = null;
      restore();
    },
    /** A paleta mudou: refaz com a nova cor de texto. */
    refresh() {
      if (!active || (currentInk() === ink && currentTone() === tone)) return;
      ink = currentInk();
      tone = currentTone();
      restore();
      scan(document.documentElement);
    },
  };
})();
