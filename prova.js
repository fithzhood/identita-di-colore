// node prova.js: controlla dati, regole di scelta e distribuzione dei 52 risultati.
const d = require('./identita-di-colore-dati.js'), A = require('assert');
const { ORDINE, SITUAZIONI, COMBINAZIONI, GEMELLE, DOMINANTI, FINALI, LUOGHI, GRUPPI } = d;
const chiavi = Array.from({ length: 32 }, (_, m) => [...ORDINE].filter((_, i) => m >> i & 1).join('') || 'C');
const doppie = chiavi.filter(k => k !== 'C' && [2, 3].includes(k.length));
A.equal(SITUAZIONI.length, 25);
for (const c of ORDINE) A.equal(SITUAZIONI.filter(q => q.c === c).length, 5);
A.deepEqual(Object.keys(COMBINAZIONI).sort(), [...chiavi].sort());
A.deepEqual(Object.keys(GEMELLE).sort(), [...doppie].sort());
A.deepEqual(Object.keys(FINALI).sort(), [...doppie].sort());
const ids = GRUPPI.flatMap(g => g.k);
A.deepEqual([...ids].sort(), [...chiavi, ...doppie.map(k => k + '2')].sort());
A.equal(new Set(ids.map(i => d.fazione(i).n)).size, 52);
for (const i of ids) { const g = d.gemella(i); if (g) { A.equal(d.gemella(g), i); A(LUOGHI[d.fazione(i).o], i); } for (const c of ['n', 'o', 't', 'si', 'no', 'm']) A(d.fazione(i)[c]); }
// Cunei: tre colori di cui uno nemico degli altri due. Il secondo dominante deve essere il nemico comune.
const nemici = { W: 'BR', U: 'RG', B: 'WG', R: 'WU', G: 'UB' };
for (const k of doppie.filter(k => k.length === 3)) {
  const comune = [...k].find(c => [...k].every(x => x === c || nemici[c].includes(x)));
  A.equal(!!comune, !!DOMINANTI[k], k);
  if (comune) { A.equal(DOMINANTI[k][1], comune); A(k.includes(DOMINANTI[k][0])); }
}
A.deepEqual(Object.keys(d.CONFRONTI).sort(), [...doppie].sort());
for (const k of doppie) for (const i of [k, k + '2']) A(d.CONFRONTI[k].includes(d.fazione(i).n), i);
const V = [3, 1, -1, -3], n = {}, T = 300000; let pari = 0, cunei = 0, finali = 0;
for (let i = 0; i < T; i++) {
  const r = SITUAZIONI.map(() => V[Math.random() * 4 | 0]);
  let e = d.esamina(r, null);
  if (DOMINANTI[e.chiave]) { cunei++; if (!e.id) pari++; }
  if (!e.id) { finali++; e = d.esamina(r, Math.random() < .5 ? 'uno' : 'due'); }
  A(ids.includes(e.id) && d.coloriDi(e.id) === e.chiave);
  n[e.id] = (n[e.id] || 0) + 1;
  if (i % 10 === 0) {
    const alt = d.alternative(e, r);
    A(alt.length >= 1 && alt.length <= 3);
    for (const v of alt) {
      A(COMBINAZIONI[v.chiave] && v.chiave !== e.chiave && v.dentro === e.chiave.includes(v.colore));
      A.equal(SITUAZIONI[v.risposta].c, v.colore); A.equal(r[v.risposta] > 0, v.dentro);
    }
  }
}
const f = Object.entries(n).map(([k, v]) => [k, +(100 * v / T).toFixed(2)]).sort((a, b) => a[1] - b[1]);
A.equal(f.length, 52);
console.log('52 risultati raggiunti. Meno frequente', f[0], '- più frequente', f.at(-1));
console.log(`domanda finale nel ${(100 * finali / T).toFixed(0)}% dei test, spareggi nel ${(100 * pari / cunei).toFixed(0)}% dei cunei`);
