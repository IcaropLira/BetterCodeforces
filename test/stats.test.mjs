// Métricas (shared/stats.js): resumo dos envios, sequências, heatmap e sugestões.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const S = createRequire(import.meta.url)('../shared/stats.js');

// datas locais fixas (o resumo usa o fuso do navegador, como o calendário do Codeforces)
const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h).getTime() / 1000;
const NOW = at(2026, 11, 21, 18);

let id = 0;
const sub = (ts, contestId, index, verdict, extra = {}) => ({
  id: ++id,
  creationTimeSeconds: ts,
  problem: { contestId, index, name: `P${contestId}${index}`, rating: extra.rating, tags: extra.tags || [] },
  verdict,
  programmingLanguage: extra.lang || 'GNU G++23 14.2 (64 bit, msys2)',
});

const SUBS = [
  sub(at(2026, 11, 21), 100, 'A', 'OK', { rating: 800, tags: ['math'] }),
  sub(at(2026, 11, 21, 13), 100, 'A', 'OK', { rating: 800, tags: ['math'] }), // AC repetido não conta
  sub(at(2026, 11, 20), 100, 'B', 'WRONG_ANSWER', { rating: 1200 }),
  sub(at(2026, 11, 20, 14), 100, 'B', 'OK', { rating: 1200, tags: ['greedy', 'math'] }),
  sub(at(2026, 11, 19), 101, 'C', 'OK', { rating: 1600, tags: ['dp'], lang: 'Python 3' }),
  sub(at(2026, 11, 17), 102, 'D', 'TIME_LIMIT_EXCEEDED', { rating: 1900 }), // tentando
  sub(at(2026, 11, 17, 15), 102, 'D', 'WRONG_ANSWER', { rating: 1900 }),
  sub(at(2026, 9, 1), 103, 'A', 'OK', { tags: [] }), // sem rating
  sub(at(2026, 6, 1), 104, 'E', 'WRONG_ANSWER', { rating: 2000 }), // tentativa antiga
].reverse(); // a API devolve do mais recente para o mais antigo

test('summarize: resolvidos únicos, taxa de AC, médias e máximos', () => {
  const s = S.summarize(SUBS, NOW);
  assert.equal(s.total, 9);
  assert.equal(s.solved, 4, '100A, 100B, 101C, 103A');
  assert.equal(s.acSubs, 5);
  assert.equal(s.solved30, 3);
  assert.equal(s.solved7, 3);
  assert.equal(s.avg30, Math.round((800 + 1200 + 1600) / 3));
  assert.equal(s.maxRating, 1600);
  assert.deepEqual(s.byRating, { 800: 1, 1200: 1, 1600: 1 });
  assert.equal(s.byTag.math, 2);
  assert.equal(s.verdicts.WRONG_ANSWER, 3);
  assert.equal(s.langs['C++'], 8);
  assert.equal(s.langs.Python, 1);
});

test('summarize: dias, sequências e "tentando agora"', () => {
  const s = S.summarize(SUBS, NOW);
  const d21 = s.byDay['2026-11-21'];
  assert.equal(d21.subs, 2);
  assert.equal(d21.solved, 1, 'só o primeiro AC conta como resolvido');
  assert.deepEqual(s.byDay['2026-11-20'].ratings, [1200]);
  assert.equal(s.streak, 3, '19, 20 e 21 de novembro');
  assert.equal(s.longestStreak, 3);
  assert.deepEqual(s.tryingNow.map((t) => t.key), ['102D'], 'a tentativa de junho é antiga demais');
  assert.equal(s.tryingNow[0].tries, 2);
  assert.equal(s.trying.length, 2);
  assert.equal(s.perMonth['2026-11'], 3);
  assert.equal(Object.keys(s.perMonth).length, 12);
});

test('streak: sequência que parou ontem ainda vale; anteontem zera', () => {
  const day = (k) => ({ [k]: { solved: 1 } });
  assert.equal(S.streaks({ ...day('2026-11-20'), ...day('2026-11-19') }, NOW).streak, 2);
  assert.equal(S.streaks(day('2026-11-19'), NOW).streak, 0);
  assert.equal(S.streaks({}, NOW).longestStreak, 0);
});

test('datas: data-date do Codeforces e virada de mês', () => {
  assert.equal(S.cfDateToKey('11/23/2025'), '2025-11-23');
  assert.equal(S.cfDateToKey('1/5/2026'), '2026-01-05');
  assert.equal(S.cfDateToKey('ontem'), null);
  assert.equal(S.addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(S.addDays('2026-12-31', 1), '2027-01-01');
});

test('rank e cor por rating', () => {
  assert.equal(S.rankOf(1199).key, 'newbie');
  assert.equal(S.rankOf(1200).key, 'pupil');
  assert.equal(S.rankOf(2400).key, 'gm');
  assert.equal(S.rankOf(null), null);
  assert.equal(S.rankColor(1650, false), '#0000ff');
  assert.notEqual(S.rankColor(1650, true), '#0000ff', 'no escuro usa a versão legível');
});

test('heatmap: cores por modo e legenda', () => {
  const s = S.summarize(SUBS, NOW);
  assert.equal(S.heatColor(s.byDay['2026-11-21'], 'cf', true), null, "'cf' mantém a cor original");
  const empty = S.heatColor(undefined, 'solved', true);
  assert.equal(S.heatColor(s.byDay['2026-11-21'], 'solved', true) !== empty, true);
  assert.equal(S.heatColor(s.byDay['2026-11-19'], 'max', false), S.rankColor(1600, false));
  assert.equal(S.dayValue(s.byDay['2026-09-01'], 'max'), -1, 'resolveu, mas sem rating');
  assert.equal(S.heatLegend('solved', true).length, 5);
  assert.deepEqual(S.heatThresholds({ a: { solved: 2, subs: 9, ratings: [] } }, 'solved'), [1, 2, 3, 4], 'máximo pequeno usa a rampa toda');
  assert.deepEqual(S.heatThresholds({ a: { solved: 12, subs: 1, ratings: [] } }, 'solved'), [1, 3, 6, 9]);
  assert.deepEqual(S.heatThresholds({ '2020-01-01': { solved: 50, ratings: [] }, '2026-01-01': { solved: 4, ratings: [] } }, 'solved', '2025-01-01'), [1, 2, 3, 4], 'só o período visível conta');
  const thr = S.heatThresholds(s.byDay, 'solved');
  const lvls = new Set([0, 1, 2, 3, 4].map((n) => S.heatColor({ solved: n, subs: n, ratings: [] }, 'solved', true, [1, 2, 3, 4])));
  assert.equal(lvls.size, 5, 'cada contagem 0..4 cai num tom diferente');
  assert.ok(thr.every((x, i) => i === 0 || x > thr[i - 1]));
  assert.deepEqual(S.heatLegend('solved', false, [1, 3, 6, 9]).map((x) => x.label), ['0', '1–2', '3–5', '6–8', '9+']);
  assert.equal(S.heatLegend('max', true).length, S.RANKS.length);
  assert.deepEqual(S.heatLegend('cf', true), []);
});

test('suggest: perto do nível, sem repetir resolvidos/tentados, mais populares primeiro', () => {
  const s = S.summarize(SUBS, NOW);
  const problems = [
    { contestId: 200, index: 'A', name: 'fácil', rating: 800, tags: [] },
    { contestId: 200, index: 'B', name: 'no nível', rating: 1200, tags: ['dp'] },
    { contestId: 200, index: 'C', name: 'no nível 2', rating: 1300, tags: ['math'] },
    { contestId: 102, index: 'D', name: 'tentado', rating: 1300, tags: [] },
    { contestId: 100, index: 'B', name: 'resolvido', rating: 1200, tags: [] },
    { contestId: 200, index: 'D', name: 'difícil', rating: 2500, tags: [] },
  ];
  const stats = [
    { contestId: 200, index: 'B', solvedCount: 10 },
    { contestId: 200, index: 'C', solvedCount: 50 },
  ];
  const out = S.suggest(problems, stats, s, { count: 5 });
  assert.deepEqual(out.map((p) => p.name), ['no nível 2', 'no nível']);
  assert.deepEqual(S.suggest(problems, stats, s, { tag: 'dp' }).map((p) => p.name), ['no nível']);
  assert.equal(out[0].url, '/problemset/problem/200/C');
});

test('compact: cabe em cache (sem listas grandes)', () => {
  const c = S.compact(S.summarize(SUBS, NOW));
  assert.equal(c.solved, 4);
  assert.ok(!('solvedList' in c) && !('byDay' in c));
  assert.ok(JSON.stringify(c).length < 1000);
});

test('problemUrl: gym e problemset', () => {
  assert.equal(S.problemUrl({ contestId: 104059, index: 'A' }), '/gym/104059/problem/A');
  assert.equal(S.problemUrl({ contestId: 1950, index: 'B' }), '/problemset/problem/1950/B');
  assert.equal(S.problemUrl({ index: 'A' }), null);
});

test('métricas novas: médias diárias, 1ª tentativa, semana, horas, tags, upsolve', () => {
  const contest = (ts, c, i, v, rating) => ({ ...sub(ts, c, i, v, { rating, tags: ['dp'] }), author: { participantType: 'CONTESTANT' } });
  const subs = [
    ...SUBS,
    contest(at(2026, 11, 10), 300, 'A', 'OK', 1000),
    contest(at(2026, 11, 10, 13), 300, 'B', 'WRONG_ANSWER', 1500), // upsolve pendente
  ];
  const s = S.summarize(subs, NOW);
  assert.equal(s.solved30, 4);
  assert.ok(Math.abs(s.perDay.d30 - 4 / 30) < 1e-9);
  assert.equal(s.solvedDays30, 4);
  assert.equal(s.perDay.active30, 1, 'um por dia nos dias em que resolveu');
  assert.equal(s.firstTry, 4, '100A, 101C, 103A e 300A de primeira; 100B precisou de 2');
  assert.equal(s.solvedList.find((p) => p.key === '100B').tries, 2);
  assert.ok(Math.abs(s.triesPerSolved - 6 / 5) < 1e-9);
  assert.equal(s.weekdaySolved.reduce((a, b) => a + b, 0), s.solved);
  assert.equal(s.hours.reduce((a, b) => a + b, 0), s.total);
  assert.deepEqual(s.tagStats.dp, { solved: 2, unsolved: 1 }, '101C e 300A resolvidos; 300B não (102D não tem tags)');
  assert.deepEqual(s.upsolve.map((u) => u.key), ['300B']);
  assert.equal(s.levelByMonth['2026-11'], Math.round((800 + 1200 + 1600 + 1000) / 4));
  assert.equal(s.cumulative['2026-11'], s.solved);
  assert.ok(s.cumulative['2026-10'] <= s.cumulative['2026-11']);
});

test('contestStats: melhor, pior, média e últimos 5', () => {
  const r = (id, o, n, rank) => ({ contestId: id, contestName: `R${id}`, rank, oldRating: o, newRating: n });
  const c = S.contestStats([r(1, 0, 900, 5000), r(2, 900, 1100, 2000), r(3, 1100, 1050, 3000)]);
  assert.equal(c.count, 3);
  assert.equal(c.best.d, 900);
  assert.equal(c.worst.d, -50);
  assert.equal(c.bestRank.rank, 2000);
  assert.equal(c.current, 1050);
  assert.equal(c.max, 1100);
  assert.equal(c.positive, 2);
  assert.equal(c.last5, 1050);
  assert.deepEqual(S.contestStats([]), { count: 0 });
});

test('tagStrength e groupSummary', () => {
  const t = S.tagStrength({ dp: { solved: 1, unsolved: 3 }, math: { solved: 5, unsolved: 0 }, rare: { solved: 1, unsolved: 0 } });
  assert.deepEqual(t.map((x) => x.tag).sort(), ['dp', 'math'], 'tags com menos de 3 tentativas ficam de fora');
  assert.equal(t.find((x) => x.tag === 'dp').rate, 0.25);
  const g = S.groupSummary([
    { handle: 'a', sum: { solved30: 30, solved7: 5, avgRecent: 1500, streak: 2 } },
    { handle: 'b', sum: { solved30: 10, solved7: 0, avgRecent: 1100, streak: 9 } },
    { handle: 'c' },
  ]);
  assert.equal(g.n, 2);
  assert.equal(g.active7, 1);
  assert.equal(g.total30, 40);
  assert.equal(g.avg30, 20);
  assert.equal(g.avgLevel, 1300);
  assert.deepEqual(g.mostActive, { handle: 'a', n: 30 });
  assert.deepEqual(g.longestStreak, { handle: 'b', n: 9 });
  assert.deepEqual(S.groupSummary([]), { n: 0 });
});

test('exportação CSV: escape, BOM e proteção contra fórmulas', () => {
  const csv = S.toCSV(['a', 'b'], [['x,y', 'say "hi"'], ['=HYPERLINK("x")', -5], [null, '\n']]);
  assert.ok(csv.startsWith('\ufeffa,b\r\n'));
  assert.match(csv, /"x,y","say ""hi"""/);
  assert.match(csv, /'=HYPERLINK\(""x""\)/);
  assert.match(csv, /,-5\r\n/, 'números negativos não são tratados como fórmula');
  const s = S.summarize(SUBS, NOW);
  const raw = S.solvedCSV(s);
  assert.ok(raw.startsWith('\ufeffdate,problem,name,rating'), 'BOM + cabeçalho');
  const solved = raw.trim().split('\r\n');
  assert.equal(solved.length, 1 + s.solved);
  assert.match(solved[1], /^2026-09-01,103A,/);
  const group = S.groupCSV([{ handle: 'tester', rating: 1350, sum: S.compact(s) }]).trim().split('\r\n');
  assert.equal(group.length, 2);
  assert.match(group[1], /^tester,1350,4,3,3,/);
});

test('solvedIndex e problemKeyFromPath (página do problema)', () => {
  const idx = S.solvedIndex(S.summarize(SUBS, NOW));
  assert.ok(idx['100A'] > 0, 'resolvido: ts positivo');
  assert.ok(idx['102D'] < 0, 'só tentou: ts negativo');
  assert.equal(idx['999Z'], undefined);
  assert.equal(S.problemKeyFromPath('/contest/1950/problem/A'), '1950A');
  assert.equal(S.problemKeyFromPath('/problemset/problem/1950/b1'), '1950B1');
  assert.equal(S.problemKeyFromPath('/gym/105020/problem/B'), '105020B');
  assert.equal(S.problemKeyFromPath('/group/abc/contest/123/problem/C'), '123C');
  assert.equal(S.problemKeyFromPath('/contest/1950/standings'), null);
});

/* ------------------------------ insights (0.7.0) ------------------------------ */

const ins = (() => {
  const L = [];
  const add = (d, h, c, i, v, rating, tags = ['dp']) => L.push(sub(at(2026, 11, d, h), c, i, v, { rating, tags }));
  // 1200: 4 tentados, 3 resolvidos (75%) · 1400: 4 tentados, 1 resolvido (25%)
  add(1, 10, 500, 'A', 'OK', 1200);
  add(1, 10, 501, 'A', 'OK', 1200);
  add(2, 10, 502, 'A', 'WRONG_ANSWER', 1200);
  add(2, 11, 502, 'A', 'TIME_LIMIT_EXCEEDED', 1200);
  add(4, 10, 502, 'A', 'OK', 1200); // voltou 2 dias depois, depois de WA e TLE
  add(3, 10, 503, 'A', 'WRONG_ANSWER', 1200);
  add(5, 14, 600, 'B', 'OK', 1400, ['greedy']);
  add(5, 14, 601, 'B', 'WRONG_ANSWER', 1400, ['greedy']);
  add(5, 14, 602, 'B', 'WRONG_ANSWER', 1400, ['greedy']);
  add(5, 14, 603, 'B', 'RUNTIME_ERROR', 1400, ['greedy']);
  return S.summarize(L.reverse(), NOW);
})();

test('curva de aproveitamento e teto de dificuldade', () => {
  const c = S.difficultyCurve(ins);
  assert.deepEqual(c.rows.map((r) => [r.rating, r.attempted, r.solved]), [[1200, 4, 3], [1400, 4, 1]]);
  assert.equal(c.ceiling, 1200, 'maior faixa com 3+ tentados e ≥ 50%');
  assert.equal(c.dropAt, 1400);
});

test('depuração: tempo até o AC, voltou outro dia, abandono e veredicto antes do AC', () => {
  const d = S.debugging(ins);
  assert.equal(d.retried, 1);
  assert.equal(d.cameBack, 1);
  assert.equal(d.medianToAC, 2 * S.DAY);
  assert.deepEqual(d.lastBefore, { TIME_LIMIT_EXCEEDED: 1 });
  assert.deepEqual(d.recoveredAfter, { WRONG_ANSWER: 1, TIME_LIMIT_EXCEEDED: 1 });
  assert.equal(d.unsolved, 4);
  assert.equal(d.abandonRate, 4 / 8);
  assert.equal(d.mostAttempted[0].key, '502A');
});

test('períodos do dia, linguagens, recordes e comparação de períodos', () => {
  const p = Object.fromEntries(S.periods(ins).map((x) => [x.id, x]));
  assert.equal(p.morning.subs, 6);
  assert.equal(p.afternoon.subs, 4);
  assert.equal(p.afternoon.ac, 1);
  const l = S.languages(ins);
  assert.equal(l[0].lang, 'C++');
  assert.equal(l[0].solved, 4);
  const r = S.records(ins);
  assert.deepEqual(r.bestDay, { date: '2026-11-01', n: 2 });
  assert.equal(r.hardest.rating, 1400);
  const cmp = S.comparePeriods(ins, NOW, 30);
  assert.equal(cmp.current.solved, 4);
  assert.equal(cmp.previous.solved, 0);
  assert.equal(cmp.current.activeDays, 5);
});

test('sessões: envios separados por mais de 45 min viram outra sessão', () => {
  const ss = S.sessions(ins);
  assert.equal(ss.count, 6, 'dias 1, 3, 4 e 5, e duas no dia 2 (10h e 11h: 60 min > 45)');
  assert.equal(ss.best.solved, 2);
});

test('nível por mês, velocidade de aprendizado e regularidade', () => {
  const lr = S.learning(ins);
  assert.equal(lr.medianByMonth['2026-11'], 1200);
  assert.equal(lr.velocity, null, 'um mês só não dá tendência');
  assert.equal(Math.round(S.slope([{ x: 0, y: 1000 }, { x: 1, y: 1100 }, { x: 2, y: 1200 }])), 100);
  const c = S.consistency(ins, NOW, 4);
  assert.equal(c.weeks, 4);
  assert.ok(c.activeWeeks >= 1 && c.index > 0 && c.index <= 100);
});

test('habilidades: amostra pequena não vira domínio; diagnóstico e plano de treino', () => {
  const sk = Object.fromEntries(S.skills(ins).map((x) => [x.id, x]));
  assert.equal(sk.dp.attempted, 4);
  assert.equal(sk.dp.solved, 3);
  assert.equal(sk.greedy.status, 'weak', '1 de 4');
  assert.equal(sk.graphs.status, 'nodata');
  assert.ok(sk.dp.score < 60, '3 resolvidos ainda não é "forte"');
  const problems = [
    { contestId: 900, index: 'A', name: 'greedy 1300', rating: 1300, tags: ['greedy'] },
    { contestId: 900, index: 'B', name: 'dp 1300', rating: 1300, tags: ['dp'] },
    { contestId: 601, index: 'B', name: 'já tentado', rating: 1300, tags: ['greedy'] },
  ];
  const plan = S.trainingPlan(ins, problems, [{ contestId: 900, index: 'A', solvedCount: 9 }]);
  assert.equal(plan.target, 1300, 'teto 1200 + 100');
  assert.equal(plan.focus[0], 'greedy');
  assert.deepEqual(plan.picks.map((p) => p.name).sort(), ['dp 1300', 'greedy 1300'].filter((n) => plan.focus.some((f) => S.SKILLS[f].some((t) => n.startsWith(t)))).sort());
  assert.ok(plan.daily >= 1);
});

test('contests: divisão, sequências, desvio e projeção (estimativa)', () => {
  assert.equal(S.division('Codeforces Round 937 (Div. 4)'), 'Div. 4');
  assert.equal(S.division('Educational Codeforces Round 194 (Rated for Div. 2)'), 'Educational');
  assert.equal(S.division('Codeforces Round 1000 (Div. 1 + Div. 2)'), 'Div. 1+2');
  assert.equal(S.division('Good Bye 2025'), 'other');
  const r = (i, o, n, rank, name) => ({ contestId: i, contestName: name, rank, oldRating: o, newRating: n, ratingUpdateTimeSeconds: NOW - (10 - i) * 15 * S.DAY });
  const hist = [r(1, 0, 900, 900, 'R (Div. 3)'), r(2, 900, 1000, 800, 'R (Div. 3)'), r(3, 1000, 1080, 700, 'R (Div. 2)'), r(4, 1080, 1150, 600, 'R (Div. 2)'), r(5, 1150, 1120, 650, 'R (Div. 2)')];
  const c = S.contestInsights(hist, NOW);
  assert.equal(c.bestUpStreak, 4);
  assert.equal(c.worstDownStreak, 1);
  assert.deepEqual(c.byDivision.map((x) => [x.div, x.count]), [['Div. 2', 3], ['Div. 3', 2]]);
  assert.ok(c.projection.perContest > 0);
  assert.equal(c.projection.nextAt, 1200);
  assert.ok(c.projection.contestsToNext >= 1);
  const st = S.stagnation(ins, hist, NOW);
  assert.ok(Array.isArray(st));
});
