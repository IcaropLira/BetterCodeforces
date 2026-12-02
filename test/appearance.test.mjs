// Aparência: tipo de página, validação de temas importados e aplicação no <html>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const APP = require('../shared/appearance.js');
const PAL = require('../shared/palettes.js');
const LOOKS = require('../shared/looks.js');
globalThis.self = globalThis;
require('../shared/defaults.js');
const D = globalThis.CFM_DEFAULTS;

test('pageKind: problema, lista, contest, perfil, analytics, blog', () => {
  assert.equal(APP.pageKind('/problemset/problem/2132/A'), 'problem');
  assert.equal(APP.pageKind('/contest/2132/problem/B'), 'problem');
  assert.equal(APP.pageKind('/gym/104500/problem/C'), 'problem');
  assert.equal(APP.pageKind('/problemset'), 'problemset');
  assert.equal(APP.pageKind('/problemset/page/3'), 'problemset');
  assert.equal(APP.pageKind('/contest/2132/standings'), 'contest');
  assert.equal(APP.pageKind('/contests'), 'contest');
  assert.equal(APP.pageKind('/profile/tourist'), 'profile');
  assert.equal(APP.pageKind('/profile/tourist', '#hiraku'), 'analytics');
  assert.equal(APP.pageKind('/'), 'blog');
  assert.equal(APP.pageKind('/blog/entry/1'), 'blog');
  assert.equal(APP.pageKind('/settings/general'), '');
});

test('interface por página cai na geral quando vazia ou inválida', () => {
  const s = { style: 'compact', pageStyles: { problem: 'zen', problemset: 'nope' } };
  assert.equal(APP.effectiveStyle(s, 'problem', LOOKS.STYLES), 'zen');
  assert.equal(APP.effectiveStyle(s, 'problemset', LOOKS.STYLES), 'compact');
  assert.equal(APP.effectiveStyle({ style: 'xx' }, '', LOOKS.STYLES), 'hiraku');
});

test('sanitize: só chaves e valores conhecidos passam (tema importado não injeta nada)', () => {
  const evil = {
    format: 'hiraku-codeforces-theme',
    settings: {
      style: 'luna', palette: 'dracula', accent: 'red;}body{display:none', font: '../../x', density: 'compact',
      cards: 'ultra', zen: 'yes', mathScale: 9999, lineHeight: 1.6, deeplKey: 'abc', enabled: false,
      custom: { bg: '#000000', text: '#ffffff', surface: 'url(x)' },
      pageStyles: { problem: 'zen', analytics: 'evil', __proto__: { x: 1 } },
    },
  };
  const out = APP.sanitize(evil, { PAL, LOOKS });
  assert.deepEqual(Object.keys(out).sort(), ['custom', 'density', 'lineHeight', 'mathScale', 'pageStyles', 'palette', 'style'].sort());
  assert.equal(out.mathScale, 160, 'limitado');
  assert.deepEqual(out.custom, { bg: '#000000', text: '#ffffff' });
  assert.deepEqual(out.pageStyles, { problem: 'zen' });
  assert.deepEqual(APP.sanitize(null, { PAL, LOOKS }), {});
  assert.deepEqual(APP.sanitize({ palette: 'custom' }, { PAL, LOOKS }), {}, 'paleta personalizada sem cores é descartada');
});

test('arquivo de tema: formato, nome e ida-e-volta', () => {
  const s = { ...D, style: 'gnome', palette: 'adwaita', density: 'comfortable', deeplKey: 'segredo', profiles: { a: {} } };
  const f = APP.themeFile(s, 'Meu tema', '0.8.0');
  assert.equal(f.format, 'hiraku-codeforces-theme');
  assert.equal(f.settings.deeplKey, undefined, 'nunca exporta chaves');
  assert.equal(f.settings.profiles, undefined);
  const back = APP.sanitize(JSON.parse(JSON.stringify(f)), { PAL, LOOKS });
  assert.equal(back.style, 'gnome');
  assert.equal(back.density, 'comfortable');
});

test('apply: atributos e variáveis no <html>', () => {
  const { document } = new JSDOM('<!doctype html><html><body></body></html>').window;
  const el = document.documentElement;
  const s = { ...D, style: 'hiraku', palette: 'nord', density: 'compact', sidebar: 'left', zen: true, motion: false, mathScale: 120, headFont: 'sourceserif', pageStyles: { problem: 'zen' } };
  const r = APP.apply(el, s, { dark: true, kind: 'problem', reading: true, PAL, LOOKS });
  assert.equal(r.style, 'zen');
  assert.equal(el.getAttribute('data-cfm-style'), 'zen');
  assert.equal(el.getAttribute('data-cfm-density'), 'compact');
  assert.equal(el.getAttribute('data-cfm-sidebar'), 'left');
  assert.ok(el.hasAttribute('data-cfm-zen'));
  assert.ok(el.hasAttribute('data-cfm-reading'));
  assert.ok(el.hasAttribute('data-cfm-no-motion'));
  assert.equal(el.style.getPropertyValue('--cfm-math'), '120%');
  assert.equal(el.style.getPropertyValue('--bg'), PAL.PALETTES.nord.dark.bg);
  assert.match(el.style.getPropertyValue('--cfm-head-font'), /Source Serif/);
  // de volta ao padrão: os atributos somem
  APP.apply(el, { ...D }, { dark: false, kind: 'problemset', reading: true, PAL, LOOKS });
  for (const a of ['data-cfm-density', 'data-cfm-sidebar', 'data-cfm-zen', 'data-cfm-reading', 'data-cfm-no-motion', 'data-cfm-math', 'data-cfm-headfont']) {
    assert.equal(el.hasAttribute(a), false, a);
  }
  assert.equal(el.style.getPropertyValue('--cfm-math'), '');
});

test('"Codeforces original" no claro desliga o visual; paleta personalizada decide o escuro', () => {
  const { document } = new JSDOM('<!doctype html><html></html>').window;
  const el = document.documentElement;
  assert.equal(APP.apply(el, { ...D, style: 'original' }, { dark: false, PAL, LOOKS }).visual, false);
  assert.equal(APP.apply(el, { ...D, style: 'original' }, { dark: true, PAL, LOOKS }).visual, true);
  assert.equal(APP.isDark({ theme: 'light', palette: 'custom', custom: { bg: '#000000', surface: '#111111', text: '#ffffff' } }, false, PAL), true);
  assert.equal(APP.isDark({ theme: 'auto', palette: 'nord' }, true, PAL), true);
});

test('sanitize: organização dos blocos só com escopos e ids válidos', () => {
  const out = APP.sanitize({ widgets: { 'sidebar:problem': { order: ['people', 'c-problem-tags', '<img src=x>'], hidden: ['contest'] }, evil: { order: ['x'] }, 'analytics:overview': { pinned: 'no' } } }, { PAL, LOOKS });
  assert.deepEqual(out.widgets, { 'sidebar:problem': { order: ['people', 'c-problem-tags'], hidden: ['contest'], collapsed: [], pinned: [] } });
  assert.equal(APP.sanitize({ widgets: null }, { PAL, LOOKS }).widgets, null);
  assert.ok(APP.LOOK_KEYS.includes('widgets'), 'vai junto nos temas e perfis');
  assert.ok(!APP.LOOK_KEYS.includes('keys'), 'atalhos não viajam nos temas');
});
