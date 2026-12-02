// Atalhos de teclado configuráveis, sem brigar com o navegador nem com o sistema.
//
// Só aceitamos teclas "de página": uma letra, número ou pontuação, com ou sem Shift,
// ou uma sequência de duas teclas ("g p", como no GitHub/Gmail). Ctrl, Alt e ⌘ ficam
// de fora de propósito: quase todas as combinações já são do Chrome/Firefox (Ctrl+T,
// Alt+Shift+T foca a barra de ferramentas, Alt+letra abre menus no Firefox) ou do
// sistema (Alt+Shift troca o layout do teclado no Windows). F1–F12, setas, Espaço,
// "/" e "'" (busca rápida do Firefox) também são reservadas.
// Os atalhos não funcionam enquanto se digita num campo.
(function (root, factory) {
  const lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;
  else root.CFM_KEYS = lib;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // ação → atalho padrão ('' = sem atalho)
  const ACTIONS = {
    translate: 'Shift+T',
    zen: 'Shift+Z',
    reading: 'Shift+R',
    theme: 'Shift+D',
    widgets: 'Shift+E',
    problemset: 'G P',
    analytics: 'G A',
    appearance: 'G O',
  };
  const SEQ_TIMEOUT = 1200; // ms entre as duas teclas de uma sequência

  // e.code → nome da tecla (independe do layout e do Shift)
  const NAMED = {
    Period: '.', Comma: ',', Semicolon: ';', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', Backslash: '\\',
  };
  // reservadas pelo navegador/sistema ou pela navegação da página
  const RESERVED_CODES = /^(F\d+|Arrow\w+|Space|Enter|NumpadEnter|Tab|Escape|Backspace|Delete|Insert|Home|End|PageUp|PageDown|Slash|Quote|ContextMenu|CapsLock|NumLock|ScrollLock|Pause|PrintScreen|Meta\w*|OS\w*|Alt\w*|Control\w*|Shift\w*)$/;

  /** Nome da tecla a partir do e.code (null = não serve para atalho). */
  function keyName(code) {
    if (!code || RESERVED_CODES.test(code)) return null;
    let m = /^Key([A-Z])$/.exec(code);
    if (m) return m[1];
    m = /^(?:Digit|Numpad)(\d)$/.exec(code);
    if (m) return m[1];
    return NAMED[code] || null;
  }

  /**
   * Um passo do atalho a partir de um KeyboardEvent.
   * { token: 'Shift+Z' } · { mod: true } (só modificador, espere a próxima) · { error: 'modifier'|'reserved' }
   */
  function fromEvent(e) {
    if (/^(Shift|Control|Alt|Meta|OS)/.test(e.code || '') || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return { mod: true };
    if (e.ctrlKey || e.altKey || e.metaKey || (e.getModifierState && e.getModifierState('AltGraph'))) return { error: 'modifier' };
    const k = keyName(e.code);
    if (!k) return { error: 'reserved' };
    return { token: (e.shiftKey ? 'Shift+' : '') + k };
  }

  /** Normaliza o texto de um atalho ("shift+z", "g  p" → "Shift+Z", "G P"). '' = desligado. */
  function normalize(b) {
    if (typeof b !== 'string') return null;
    const steps = b.trim().split(/\s+/).filter(Boolean);
    if (!steps.length) return '';
    if (steps.length > 2) return null;
    const out = [];
    for (const st of steps) {
      const m = /^(shift\+)?(.)$/i.exec(st);
      if (!m) return null;
      const key = m[2].toUpperCase();
      if (!/^[A-Z0-9.,;[\]\-=`\\]$/.test(key)) return null;
      out.push((m[1] ? 'Shift+' : '') + key);
    }
    return out.join(' ');
  }

  /**
   * Confere um conjunto de atalhos: devolve { acao: erro } para os inválidos.
   * Erros: 'invalid', 'duplicate' (mesmo atalho em duas ações), 'prefix' (uma tecla solta
   * que também começa uma sequência — a sequência nunca dispararia).
   */
  function validate(map) {
    const errs = {};
    const norm = {};
    for (const [a, b] of Object.entries(map)) {
      const n = normalize(b);
      if (n === null) errs[a] = 'invalid';
      else norm[a] = n;
    }
    const seen = {};
    for (const [a, n] of Object.entries(norm)) {
      if (!n) continue;
      if (seen[n]) {
        errs[a] = 'duplicate';
        errs[seen[n]] = errs[seen[n]] || 'duplicate';
      } else seen[n] = a;
    }
    for (const [a, n] of Object.entries(norm)) {
      if (!n || n.includes(' ')) continue;
      for (const [b, m] of Object.entries(norm)) if (b !== a && m && m.split(' ')[0] === n && m.includes(' ')) errs[a] = errs[a] || 'prefix';
    }
    return errs;
  }

  /** Atalhos efetivos (os salvos por cima dos padrões, ignorando os inválidos). */
  function bindings(saved) {
    const out = {};
    const src = saved && typeof saved === 'object' ? saved : {};
    for (const [a, def] of Object.entries(ACTIONS)) {
      const n = a in src ? normalize(src[a]) : def;
      out[a] = n === null ? def : n;
    }
    const errs = validate(out);
    for (const a of Object.keys(errs)) if (errs[a] !== 'invalid') out[a] = ''; // conflito: nenhum dos dois dispara
    return out;
  }

  /** Texto para mostrar ("Shift+Z" → ["Shift", "Z"]; "G P" → ["G", "then", "P"]). */
  function parts(b) {
    return (b || '').split(' ').filter(Boolean).map((st) => st.split('+'));
  }

  /**
   * Casa eventos de teclado com as ações. matcher(e) → nome da ação | 'pending' | null.
   * Uma sequência começa na primeira tecla e espera a segunda por SEQ_TIMEOUT ms.
   */
  function createMatcher(getBindings, now = () => Date.now()) {
    let first = null;
    let at = 0;
    return function match(e) {
      const r = fromEvent(e);
      if (r.mod) return null;
      if (!r.token) {
        first = null;
        return null;
      }
      const map = getBindings();
      if (first && now() - at <= SEQ_TIMEOUT) {
        const seq = `${first} ${r.token}`;
        first = null;
        for (const [a, b] of Object.entries(map)) if (b === seq) return a;
      }
      first = null;
      for (const [a, b] of Object.entries(map)) if (b === r.token) return a;
      if (Object.values(map).some((b) => b && b.split(' ')[0] === r.token && b.includes(' '))) {
        first = r.token;
        at = now();
        return 'pending';
      }
      return null;
    };
  }

  return { ACTIONS, SEQ_TIMEOUT, keyName, fromEvent, normalize, validate, bindings, parts, createMatcher };
});
