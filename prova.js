// node prova.js: controlla dati, pesca, regole di scelta e distribuzione dei 52 risultati.
const d = require('./identita-di-colore-dati.js'), A = require('assert'), fs = require('fs');
const { ORDINE, RISERVA, SITUAZIONI, QUANTE, PRIMA_PROVA, COMBINAZIONI, GEMELLE, DOMINANTI, FINALI, LUOGHI, GRUPPI } = d;
const html = fs.readFileSync(__dirname + '/identita-di-colore.html', 'utf8');
A.deepEqual([...html.matchAll(/\?v=(\d+)"/g)].map(m => +m[1]), [d.VERSIONE, d.VERSIONE, d.VERSIONE], 'versione della pagina');

const chiavi = Array.from({ length: 32 }, (_, m) => [...ORDINE].filter((_, i) => m >> i & 1).join('') || 'C');
const doppie = chiavi.filter(k => k !== 'C' && [2, 3].includes(k.length));
for (const c of ORDINE) { A.equal(RISERVA[c].length, 5); for (const a of RISERVA[c]) A.equal(a.varianti.length, 4, a.aspetto); }
const testi = Object.values(SITUAZIONI).flatMap(q => [q.s, q.si, q.no]);
A(testi.every(Boolean)); A.equal(Object.keys(SITUAZIONI).length, 100);
A.equal(new Set(Object.values(SITUAZIONI).map(q => q.s)).size, 100);
for (const k of doppie) { A.equal(FINALI[k].length, 3); for (const q of FINALI[k]) A(q.s && q.uno && q.due); }
A(![...testi, ...Object.values(FINALI).flat().flatMap(Object.values)].some(t => /['"]|\s\s|^\s|\s$/.test(t)), 'apostrofi e spazi');

A.deepEqual(Object.keys(COMBINAZIONI).sort(), [...chiavi].sort());
for (const o of [GEMELLE, FINALI, d.CONFRONTI]) A.deepEqual(Object.keys(o).sort(), [...doppie].sort());
const ids = GRUPPI.flatMap(g => g.k);
A.deepEqual([...ids].sort(), [...chiavi, ...doppie.map(k => k + '2')].sort());
A.equal(new Set(ids.map(i => d.fazione(i).n)).size, 52);
for (const i of ids) { const g = d.gemella(i); if (g) { A.equal(d.gemella(g), i); A(LUOGHI[d.fazione(i).o], i); } for (const c of ['n', 'o', 't', 'si', 'no', 'm']) A(d.fazione(i)[c]); }
for (const k of doppie) for (const i of [k, k + '2']) A(d.CONFRONTI[k].includes(d.fazione(i).n), i);
// Cunei: tre colori di cui uno nemico degli altri due. Il secondo dominante deve essere il nemico comune.
const nemici = { W: 'BR', U: 'RG', B: 'WG', R: 'WU', G: 'UB' };
for (const k of doppie.filter(k => k.length === 3)) {
  const comune = [...k].find(c => [...k].every(x => x === c || nemici[c].includes(x)));
  A.equal(!!comune, !!DOMINANTI[k], k);
  if (comune) { A.equal(DOMINANTI[k][1], comune); A(k.includes(DOMINANTI[k][0])); }
}

// Ogni prova misura i 25 aspetti una volta sola, senza due colori uguali di fila.
const aspetti = p => p.map(q => q.id.slice(0, 2)).sort().join();
const attesi = aspetti(PRIMA_PROVA), uscite = {}, sopra = {}, posto = {}; let ordini = new Set();
for (let g = 0; g < 1500; g++) {
  const viste = new Set(), quattro = [];
  for (let t = 0; t < 5; t++) {
    const p = d.creaProva(viste);
    A.equal(p.length, QUANTE); A.equal(aspetti(p), attesi);
    p.forEach((q, i) => {
      if (i) A.notEqual(q.id[0], p[i - 1].id[0]);
      uscite[q.id] = (uscite[q.id] || 0) + 1; if (q.alto === 'si') sopra[q.id[0]] = (sopra[q.id[0]] || 0) + 1;
      if (!i) posto[q.id[0]] = (posto[q.id[0]] || 0) + 1;
    });
    for (const c of ORDINE) A([2, 3].includes(p.filter(q => q.id[0] === c && q.alto === 'si').length));
    ordini.add(p.map(q => q.id).join());
    if (t < 4) quattro.push(...p.map(q => q.id));
    else p.forEach(q => A.notEqual(q.id, quattro.slice(75).find(x => x.slice(0, 2) === q.id.slice(0, 2)), 'ripetuta subito'));
  }
  A.equal(new Set(quattro).size, 100, 'quattro prove senza ripetizioni');
}
const u = Object.values(uscite); A.equal(u.length, 100); A.equal(ordini.size, 7500);
console.log(`pesca: ogni situazione esce fra ${(100 * Math.min(...u) / 7500).toFixed(1)}% e ${(100 * Math.max(...u) / 7500).toFixed(1)}% dei test (atteso 25%), 7500 prove tutte diverse`);
{ const v = new Set(), f = [0, 1, 2].map(() => d.pescaFinale('UG', v).id); A.equal(new Set(f).size, 3); A.notEqual(d.pescaFinale('UG', v).id, f[2]); }

const V = [3, 1, -1, -3], n = {}, T = 200000; let pari = 0, cunei = 0, finali = 0, p;
for (let i = 0; i < T; i++) {
  if (i % 20 === 0) p = d.creaProva(new Set());
  const r = p.map(() => V[Math.random() * 4 | 0]);
  let e = d.esamina(p, r, null);
  if (DOMINANTI[e.chiave]) { cunei++; if (!e.id) pari++; }
  if (!e.id) { finali++; e = d.esamina(p, r, Math.random() < .5 ? 'uno' : 'due'); }
  A(ids.includes(e.id) && d.coloriDi(e.id) === e.chiave);
  n[e.id] = (n[e.id] || 0) + 1;
  if (i % 10 === 0) {
    const alt = d.alternative(e, p, r);
    A(alt.length >= 1 && alt.length <= 3);
    for (const v of alt) {
      A(COMBINAZIONI[v.chiave] && v.chiave !== e.chiave && v.dentro === e.chiave.includes(v.colore));
      A.equal(SITUAZIONI[p[v.risposta].id].c, v.colore); A.equal(r[v.risposta] > 0, v.dentro);
    }
  }
}
const f = Object.entries(n).map(([k, v]) => [k, +(100 * v / T).toFixed(2)]).sort((a, b) => a[1] - b[1]);
A.equal(f.length, 52);
console.log('52 risultati raggiunti. Meno frequente', f[0], '- più frequente', f.at(-1));
console.log(`domanda finale nel ${(100 * finali / T).toFixed(0)}% dei test, spareggi nel ${(100 * pari / cunei).toFixed(0)}% dei cunei`);
