// Paletas: todas legíveis (WCAG) nas duas variantes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const P = createRequire(import.meta.url)('../shared/palettes.js');

for (const id of P.ids) {
  for (const dark of [false, true]) {
    const mode = dark ? 'escuro' : 'claro';
    test(`paleta ${id} (${mode}): texto, secundário, link e botão legíveis`, () => {
      const p = P.PALETTES[id][dark ? 'dark' : 'light'];
      const t = P.tokens(id, dark, '');
      // cartões e campos: AAA (7:1); fundo da página: AA (4.5:1) — quase nenhum texto fica direto nele
      for (const bg of [p.surface, p.surface2]) {
        assert.ok(P.contrast(p.text, bg) >= 7, `texto ${p.text} sobre ${bg}: ${P.contrast(p.text, bg).toFixed(2)}`);
      }
      assert.ok(P.contrast(p.text, p.bg) >= 4.5, `texto ${p.text} sobre o fundo ${p.bg}: ${P.contrast(p.text, p.bg).toFixed(2)}`);
      assert.ok(P.contrast(p.muted, p.surface) >= 4.5, `secundário ${p.muted} sobre ${p.surface}: ${P.contrast(p.muted, p.surface).toFixed(2)}`);
      assert.ok(P.contrast(t['--link'], p.surface) >= 4.5, `link ${t['--link']}`);
      assert.ok(P.contrast(t['--cfm-on-accent'], t['--cfm-accent']) >= 4.5 || P.contrast(t['--cfm-on-accent'], t['--cfm-accent']) >= 3, `botão ${t['--cfm-accent']}`);
      for (const k of ['--bg', '--surface', '--text', '--ok-bg', '--sample-bg']) assert.match(t[k], /^#[0-9a-f]{6}$/i, k);
    });
  }
}

test('tokens: destaque escolhido pelo usuário substitui o da paleta', () => {
  assert.equal(P.tokens('nord', true, '#ff0000')['--cfm-accent'], '#ff0000');
  assert.equal(P.tokens('nord', true, '')['--cfm-accent'], P.PALETTES.nord.dark.accent);
  assert.equal(P.tokens('inexistente', false, '')['--bg'], P.PALETTES.hiraku.light.bg, 'id desconhecido cai na Hiraku');
  assert.equal(P.tokens('codeforces', false, '')['--cfm-bg-image'], 'none', 'sem brilho no fundo');
});

test('linkFor: escurece no claro e clareia no escuro até contraste 4.5', () => {
  const l = P.linkFor('#ffd400', '#ffffff', false);
  assert.ok(P.contrast(l, '#ffffff') >= 4.5);
  const d = P.linkFor('#1a1a9a', '#0a0a0a', true);
  assert.ok(P.contrast(d, '#0a0a0a') >= 4.5);
});

test('variantes: AMOLED é preto, suave clareia, contraste deixa o texto puro — e tudo continua legível', () => {
  for (const id of P.ids) {
    for (const v of ['amoled', 'dimmed', 'contrast']) {
      for (const dark of [true, false]) {
        const t = P.tokens(id, dark, '', { variant: v });
        assert.ok(P.contrast(t['--text'], t['--surface']) >= 7, `${id}/${v}/${dark}: texto ${P.contrast(t['--text'], t['--surface']).toFixed(2)}`);
        assert.ok(P.contrast(t['--muted'], t['--surface']) >= 4.5, `${id}/${v}/${dark}: secundário`);
        assert.ok(P.contrast(t['--link'], t['--surface']) >= 4.5, `${id}/${v}/${dark}: link`);
      }
    }
  }
  assert.equal(P.tokens('hiraku', true, '', { variant: 'amoled' })['--bg'], '#000000');
  assert.equal(P.tokens('hiraku', false, '', { variant: 'amoled' })['--bg'], P.PALETTES.hiraku.light.bg, 'AMOLED não mexe no claro');
  assert.equal(P.tokens('nord', true, '', { variant: 'contrast' })['--text'], '#ffffff');
});

test('paleta personalizada: deriva o resto e corrige texto ilegível', () => {
  const t = P.tokens('custom', false, '', { custom: { bg: '#fdf6e3', surface: '#ffffff', text: '#eeeeee', accent: '#268bd2' } });
  assert.equal(t['--bg'], '#fdf6e3');
  assert.ok(P.contrast(t['--text'], '#ffffff') >= 7, 'texto claro demais foi escurecido');
  assert.ok(P.contrast(t['--muted'], '#ffffff') >= 4.5);
  assert.equal(t['--cfm-accent'], '#268bd2');
  assert.equal(P.customIsDark({ bg: '#000', surface: '#101010', text: '#fff' }), true);
  assert.equal(P.tokens('custom', false, '', { custom: { bg: 'lixo' } })['--bg'], '#f6f3fa', 'valores inválidos caem no padrão');
});
