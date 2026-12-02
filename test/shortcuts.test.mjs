// Atalhos: só teclas que não são do navegador nem do sistema, sem conflitos entre si.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const K = createRequire(import.meta.url)('../shared/shortcuts.js');
const ev = (code, mods = {}) => ({ code, key: code.replace(/^Key/, '').toLowerCase(), shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, ...mods });

test('padrões: nenhum usa Ctrl, Alt ou ⌘ e não há conflito', () => {
  for (const b of Object.values(K.ACTIONS)) assert.doesNotMatch(b, /Ctrl|Alt|Meta|Cmd/);
  assert.deepEqual(K.validate(K.ACTIONS), {});
});

test('fromEvent: recusa Ctrl/Alt/⌘ e teclas do navegador', () => {
  assert.deepEqual(K.fromEvent(ev('KeyT', { altKey: true, shiftKey: true })), { error: 'modifier' }, 'Alt+Shift+T é do Chrome');
  assert.deepEqual(K.fromEvent(ev('KeyT', { ctrlKey: true })), { error: 'modifier' });
  assert.deepEqual(K.fromEvent(ev('KeyK', { metaKey: true })), { error: 'modifier' });
  for (const c of ['F5', 'F12', 'Space', 'ArrowDown', 'Slash', 'Quote', 'Tab', 'Enter', 'Escape', 'Backspace', 'PageDown']) {
    assert.deepEqual(K.fromEvent(ev(c)), { error: 'reserved' }, c);
  }
  assert.deepEqual(K.fromEvent({ ...ev('ShiftLeft'), key: 'Shift' }), { mod: true });
  assert.deepEqual(K.fromEvent(ev('KeyZ', { shiftKey: true })), { token: 'Shift+Z' });
  assert.deepEqual(K.fromEvent(ev('Digit3')), { token: '3' });
  assert.deepEqual(K.fromEvent(ev('Period')), { token: '.' });
});

test('normalize e validate: duplicados e prefixos', () => {
  assert.equal(K.normalize('shift+z'), 'Shift+Z');
  assert.equal(K.normalize(' g  p '), 'G P');
  assert.equal(K.normalize(''), '');
  assert.equal(K.normalize('Ctrl+T'), null);
  assert.equal(K.normalize('a b c'), null);
  assert.deepEqual(K.validate({ zen: 'Z', theme: 'Z' }), { zen: 'duplicate', theme: 'duplicate' });
  assert.deepEqual(K.validate({ zen: 'G', problemset: 'G P' }), { zen: 'prefix' });
  assert.deepEqual(K.validate({ zen: 'Alt+Z' }), { zen: 'invalid' });
});

test('bindings: salvos por cima dos padrões; conflito desliga os dois; inválido volta ao padrão', () => {
  const b = K.bindings({ zen: 'Q', theme: '' });
  assert.equal(b.zen, 'Q');
  assert.equal(b.theme, '');
  assert.equal(b.reading, K.ACTIONS.reading);
  const c = K.bindings({ zen: 'Shift+R' });
  assert.equal(c.zen, '');
  assert.equal(c.reading, '');
  assert.equal(K.bindings({ zen: 'Alt+Shift+Z' }).zen, K.ACTIONS.zen);
});

test('createMatcher: tecla simples, sequência com tempo limite e teclas soltas', () => {
  let t = 0;
  const m = K.createMatcher(() => ({ zen: 'Shift+Z', problemset: 'G P', analytics: 'G A' }), () => t);
  assert.equal(m(ev('KeyZ', { shiftKey: true })), 'zen');
  assert.equal(m(ev('KeyZ')), null, 'sem Shift não é o mesmo atalho');
  assert.equal(m(ev('KeyG')), 'pending');
  t += 300;
  assert.equal(m(ev('KeyA')), 'analytics');
  assert.equal(m(ev('KeyG')), 'pending');
  t += K.SEQ_TIMEOUT + 1;
  assert.equal(m(ev('KeyP')), null, 'passou do tempo');
  assert.equal(m(ev('KeyX')), null);
  assert.equal(m(ev('KeyT', { altKey: true, shiftKey: true })), null, 'Alt+Shift+T fica para o Chrome');
});
