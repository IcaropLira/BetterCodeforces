// Blocos arrastáveis: organize as caixas da barra lateral do Codeforces e os cartões do
// Hiraku Analytics — mudar a ordem (arrastando ou com ↑/↓), recolher, fixar ao rolar e
// esconder. Cada tipo de página guarda a sua organização (settings.widgets[escopo]).
//
// A ordem usa a propriedade CSS `order` (o contêiner vira flex/grid): nada sai do lugar no
// DOM, então os scripts do Codeforces continuam achando o que procuram. Esconder e recolher
// são atributos, aplicados assim que cada caixa aparece (sem piscar).
(() => {
  'use strict';
  if (globalThis.CFM_WIDGETS) return;
  const ext = globalThis.browser ?? globalThis.chrome;
  const APP = () => globalThis.CFM_APPEARANCE;
  const html = document.documentElement;

  let settings = {};
  let T = (k) => k;
  let editing = false;
  const scopes = new Map(); // escopo → { container, item, idOf, label }
  let sideObserver = null;

  const slug = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9а-яё]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 48);
  const COMMON = new Set(['roundbox', 'sidebox', 'borderTopRound', 'borderBottomRound', 'top-links']);

  /** Identidade estável de uma caixa da barra lateral (null = não organizável). */
  function sideId(el) {
    if (!el || el.nodeType !== 1 || !el.classList.contains('roundbox')) return null;
    if (el.classList.contains('cfm-sb')) return 'people';
    const special = [...el.classList].find((c) => !COMMON.has(c) && !c.startsWith('cfm-'));
    if (special) return special;
    const cap = el.querySelector(':scope > .caption, :scope > .titled, .caption.titled');
    const txt = (cap ? cap.textContent : '').replace(/^[\s→]+/, '').trim();
    if (txt) return `c-${slug(txt)}`;
    if (el.querySelector('.avatar, .personal-sidebar, img.avatar')) return 'user';
    if (el.querySelector('table, .rtable')) return 'contest';
    return null;
  }
  const cardId = (el) => {
    const t = el.querySelector(':scope > header h3');
    return t ? `a-${slug(t.textContent)}` : null;
  };

  const layoutOf = (scope) => {
    const all = settings.widgets && typeof settings.widgets === 'object' ? settings.widgets : {};
    const l = all[scope] && typeof all[scope] === 'object' ? all[scope] : {};
    const arr = (x) => (Array.isArray(x) ? x.filter((v) => typeof v === 'string') : []);
    return { order: arr(l.order), hidden: arr(l.hidden), collapsed: arr(l.collapsed), pinned: arr(l.pinned) };
  };
  const isEmpty = (l) => !l.order.length && !l.hidden.length && !l.collapsed.length && !l.pinned.length;

  function save(scope, layout) {
    const all = { ...(settings.widgets && typeof settings.widgets === 'object' ? settings.widgets : {}) };
    if (layout && !isEmpty(layout)) all[scope] = layout;
    else delete all[scope];
    settings.widgets = Object.keys(all).length ? all : null;
    ext.storage.local.set({ widgets: settings.widgets });
    applyScope(scope);
  }

  /* ------------------------------ aplicar ------------------------------ */

  function itemsOf(sc) {
    return [...sc.container.children].filter((el) => el.matches(sc.item));
  }

  function idsOf(sc) {
    const seen = {};
    const out = [];
    for (const el of itemsOf(sc)) {
      let id = el.dataset.cfmW;
      if (!id) {
        const base = sc.idOf(el);
        if (!base) continue;
        seen[base] = (seen[base] || 0) + 1;
        id = seen[base] > 1 ? `${base}-${seen[base]}` : base;
        el.dataset.cfmW = id;
      } else seen[id] = (seen[id] || 0) + 1;
      out.push([id, el]);
    }
    return out;
  }

  function applyScope(scope) {
    const sc = scopes.get(scope);
    if (!sc || !sc.container.isConnected) return;
    const l = layoutOf(scope);
    const on = !!settings.enabled;
    sc.container.toggleAttribute('data-cfm-w-scope', on);
    const items = idsOf(sc);
    items.forEach(([id, el], i) => {
      const k = l.order.indexOf(id);
      el.style.order = on ? String(k >= 0 ? k : l.order.length + i) : '';
      el.toggleAttribute('data-cfm-w-hidden', on && l.hidden.includes(id));
      el.toggleAttribute('data-cfm-w-collapsed', on && l.collapsed.includes(id));
      el.toggleAttribute('data-cfm-w-pinned', on && l.pinned.includes(id));
    });
    if (editing) decorate(scope);
  }

  /** Começa a cuidar de um contêiner (barra lateral, grade do Analytics). */
  function attach(container, scope, { item, idOf, label }) {
    if (!container) return;
    const prev = scopes.get(scope);
    if (prev && prev.container !== container) for (const el of prev.container.querySelectorAll(':scope > .cfm-w-bar')) el.remove();
    // escopos de Analytics trocam de contêiner a cada aba: solta os antigos que saíram da página
    for (const [k, v] of scopes) if (!v.container.isConnected) scopes.delete(k);
    scopes.set(scope, { container, item, idOf, label });
    applyScope(scope);
  }

  /* ---------- barra lateral: desde o document_start ---------- */

  function sideScope() {
    const kind = APP() ? APP().pageKind(location.pathname, location.hash) : '';
    return `sidebar:${kind || 'other'}`;
  }

  function watchSidebar() {
    const hook = () => {
      const sb = document.getElementById('sidebar');
      if (!sb) return false;
      const scope = sideScope();
      if (scopes.get(scope)?.container !== sb) attach(sb, scope, { item: '.roundbox', idOf: sideId, label: 'sidebar' });
      if (!sideObserver) {
        // caixas que chegam depois (a "Quem você conhece", conteúdo de scripts) também entram
        sideObserver = new MutationObserver(() => applyScope(sideScope()));
        sideObserver.observe(sb, { childList: true });
      }
      return true;
    };
    if (hook()) return;
    const mo = new MutationObserver(() => {
      if (hook()) mo.disconnect();
    });
    mo.observe(html, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', () => {
      mo.disconnect();
      hook();
      // o #sidebar já veio inteiro: aplica de novo com todas as caixas
      applyScope(sideScope());
    }, { once: true });
  }

  /* ------------------------------ edição ------------------------------ */

  const btn = (label, title, onclick, extra = {}) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cfm-w-b';
    b.textContent = label;
    b.title = title;
    b.setAttribute('aria-label', title);
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onclick();
    });
    for (const [k, v] of Object.entries(extra)) {
      if (k === 'class') b.classList.add(...v.split(' ').filter(Boolean));
      else b.setAttribute(k, v);
    }
    return b;
  };

  function currentOrder(scope) {
    const sc = scopes.get(scope);
    return idsOf(sc).sort((a, b) => Number(a[1].style.order || 0) - Number(b[1].style.order || 0)).map(([id]) => id);
  }

  function toggleIn(scope, list, id) {
    const l = layoutOf(scope);
    l[list] = l[list].includes(id) ? l[list].filter((x) => x !== id) : [...l[list], id];
    save(scope, l);
  }

  function move(scope, id, to) {
    const ids = currentOrder(scope);
    const from = ids.indexOf(id);
    if (from < 0) return;
    ids.splice(from, 1);
    ids.splice(Math.max(0, Math.min(ids.length, to)), 0, id);
    save(scope, { ...layoutOf(scope), order: ids });
  }

  let drag = null; // { scope, id }

  function decorate(scope) {
    const sc = scopes.get(scope);
    if (!sc) return;
    const l = layoutOf(scope);
    const ids = currentOrder(scope);
    for (const [id, el] of idsOf(sc)) {
      let bar = el.querySelector(':scope > .cfm-w-bar');
      if (!bar) {
        bar = document.createElement('div');
        bar.className = 'cfm-w-bar';
        bar.setAttribute('translate', 'no');
        bar.dataset.cfmSkip = '';
        el.prepend(bar);
      }
      const pos = ids.indexOf(id);
      const hidden = l.hidden.includes(id);
      const handle = btn('⠿', T('wDrag'), () => {}, { class: 'cfm-w-handle', draggable: 'true' });
      handle.addEventListener('dragstart', (e) => {
        drag = { scope, id };
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', id);
        el.classList.add('cfm-w-dragging');
      });
      handle.addEventListener('dragend', () => {
        drag = null;
        el.classList.remove('cfm-w-dragging');
        for (const x of document.querySelectorAll('.cfm-w-drop-before, .cfm-w-drop-after')) x.classList.remove('cfm-w-drop-before', 'cfm-w-drop-after');
      });
      const hasHead = !!el.querySelector(':scope > :is(.caption, .titled, header, .cfm-sb-title)');
      bar.replaceChildren(...[
        handle,
        btn('↑', T('wUp'), () => move(scope, id, pos - 1), pos <= 0 ? { disabled: '' } : {}),
        btn('↓', T('wDown'), () => move(scope, id, pos + 1), pos >= ids.length - 1 ? { disabled: '' } : {}),
        hasHead ? btn(l.collapsed.includes(id) ? '▸' : '▾', l.collapsed.includes(id) ? T('wExpand') : T('wCollapse'), () => toggleIn(scope, 'collapsed', id), { 'aria-pressed': String(l.collapsed.includes(id)) }) : null,
        sc.label === 'sidebar' ? btn('📌', T('wPin'), () => toggleIn(scope, 'pinned', id), { 'aria-pressed': String(l.pinned.includes(id)), class: l.pinned.includes(id) ? 'on' : '' }) : null,
        btn(hidden ? T('wShow') : T('wHide'), hidden ? T('wShow') : T('wHide'), () => toggleIn(scope, 'hidden', id), { class: 'cfm-w-vis' }),
      ].filter(Boolean));
      if (!el.dataset.cfmWDnd) {
        el.dataset.cfmWDnd = '1';
        el.addEventListener('dragover', (e) => {
          if (!drag || drag.scope !== scope || drag.id === el.dataset.cfmW) return;
          e.preventDefault();
          const after = isAfter(el, e, sc);
          el.classList.toggle('cfm-w-drop-after', after);
          el.classList.toggle('cfm-w-drop-before', !after);
        });
        el.addEventListener('dragleave', () => el.classList.remove('cfm-w-drop-before', 'cfm-w-drop-after'));
        el.addEventListener('drop', (e) => {
          if (!drag || drag.scope !== scope) return;
          e.preventDefault();
          const target = el.dataset.cfmW;
          const after = isAfter(el, e, sc);
          const order = currentOrder(scope).filter((x) => x !== drag.id);
          const at = order.indexOf(target) + (after ? 1 : 0);
          order.splice(at, 0, drag.id);
          el.classList.remove('cfm-w-drop-before', 'cfm-w-drop-after');
          save(scope, { ...layoutOf(scope), order });
        });
      }
    }
  }

  /** Soltar depois do alvo? Coluna: metade de baixo; grade: metade da direita (ou de baixo). */
  function isAfter(el, e, sc) {
    const r = el.getBoundingClientRect();
    if (sc.label === 'sidebar') return e.clientY > r.top + r.height / 2;
    return e.clientX > r.left + r.width / 2 || e.clientY > r.bottom - 8;
  }

  function undecorate() {
    for (const el of document.querySelectorAll('.cfm-w-bar')) el.remove();
  }

  let banner = null;
  let barKeeper = null;
  function setEdit(on) {
    editing = on && !!settings.enabled;
    html.toggleAttribute('data-cfm-w-edit', editing);
    if (barKeeper) barKeeper.disconnect();
    barKeeper = null;
    if (!editing) {
      undecorate();
      banner?.remove();
      banner = null;
      return;
    }
    for (const k of scopes.keys()) decorate(k);
    // caixas que redesenham o próprio conteúdo (a "Quem você conhece") perdem a barra: repõe
    let raf = 0;
    barKeeper = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        for (const [k, sc] of scopes) if (idsOf(sc).some(([, el]) => !el.querySelector(':scope > .cfm-w-bar'))) decorate(k);
      });
    });
    for (const sc of scopes.values()) barKeeper.observe(sc.container, { childList: true, subtree: true });
    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'cfm-w-banner';
      banner.setAttribute('role', 'region');
      banner.setAttribute('translate', 'no');
      document.body.append(banner);
    }
    const reset = btn(T('wReset'), T('wReset'), () => {
      for (const k of scopes.keys()) save(k, null);
    });
    const done = btn(T('wDone'), T('wDone'), () => setEdit(false), { class: 'primary' });
    const txt = document.createElement('span');
    txt.textContent = T('wEditing');
    banner.replaceChildren(txt, reset, done);
  }

  /* ------------------------------ entrada ------------------------------ */

  // botão discreto no fim da barra lateral para entrar no modo de organizar
  function syncButton() {
    const sb = document.getElementById('sidebar');
    let b = document.getElementById('cfm-w-open');
    const want = sb && settings.enabled && settings.widgetsButton !== false && !editing;
    if (!want) {
      b?.remove();
      return;
    }
    if (!b) {
      b = btn('', '', () => setEdit(true), { id: 'cfm-w-open', class: 'cfm-w-open' });
      sb.append(b);
    }
    b.textContent = `⠿ ${T('wOrganize')}`;
    b.title = T('wOrganizeTip');
  }

  globalThis.CFM_WIDGETS = {
    update(s, t) {
      settings = s;
      T = t;
      if (!s.enabled && editing) setEdit(false);
      for (const k of scopes.keys()) applyScope(k);
      if (editing) setEdit(true); // textos no idioma novo
      if (document.readyState !== 'loading') syncButton();
    },
    toggleEdit() {
      setEdit(!editing);
      syncButton();
    },
    attach,
    cardId,
    get editing() {
      return editing;
    },
  };

  watchSidebar();
  document.addEventListener('DOMContentLoaded', syncButton);
  addEventListener('keydown', (e) => {
    if (editing && e.key === 'Escape') {
      setEdit(false);
      syncButton();
    }
  });
})();
