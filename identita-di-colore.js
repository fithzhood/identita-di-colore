'use strict';

const MEMORIA = 'identita-di-colore.risposte';
const app = document.getElementById('app');
const avviso = document.getElementById('avviso');
const nativa = window.Capacitor?.isNativePlatform?.() ? window.Capacitor : null;

/* ---------- prova salvata ---------- */

const TOTALE = QUANTE;
// prova: le situazioni pescate, in ordine. sorte: la domanda finale pescata. viste: gli id già usciti.
let { prova, risposte, sorte, finale, viste } = leggi();
let indice = daRispondere();
let appenaFinito = false;

function leggi() {
  try {
    const m = JSON.parse(localStorage.getItem(MEMORIA));
    if (m) {
      // Fino alla versione 4 le situazioni erano fisse e si salvavano solo le risposte.
      const vecchia = !m.prova;
      const r = Array.isArray(m) ? m : m.risposte;
      const p = vecchia ? PRIMA_PROVA : m.prova;
      const buone = p.length === TOTALE && p.every(q => SITUAZIONI[q.id])
        && r.length <= TOTALE && r.every(v => [3, 1, -1, -3].includes(v));
      if (buone) {
        const v = new Set(vecchia ? p.map(q => q.id) : m.viste);
        const f = ['uno', 'due'].includes(m.finale) ? m.finale : null;
        let s = m.sorte && domandaDi(m.sorte.id) ? m.sorte : null;
        if (vecchia && f) s = { id: `${calcola(p, r).chiave}:0`, alto: 'uno' };
        return { prova: p, risposte: r, sorte: s, finale: s ? f : null, viste: v };
      }
    }
  } catch { /* memoria assente o illeggibile: si parte da capo */ }
  const v = new Set();
  return { prova: creaProva(v), risposte: [], sorte: null, finale: null, viste: v };
}
function salva() {
  try { localStorage.setItem(MEMORIA, JSON.stringify({ prova, risposte, sorte, finale, viste: [...viste] })); }
  catch { /* navigazione privata */ }
}
function nuovaProva() {
  prova = creaProva(viste);
  risposte = []; sorte = null; finale = null; indice = 0;
  salva();
}
// Indice della prossima situazione. Dopo l'ultima, TOTALE indica la domanda finale.
function daRispondere() { return Math.min(risposte.length, TOTALE); }
function mioEsito() { return risposte.length === TOTALE ? esamina(prova, risposte, finale) : null; }
function mioId() { return mioEsito()?.id ?? null; }

/* ---------- sigillo ---------- */

const SEGNI = {
  W: '<circle cx="12" cy="12" r="4.4" stroke="none"/><path d="M12 2.5v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100" stroke-width="2.200" stroke-linecap="round"/>',
  U: '<path stroke="none" d="M12 2.500S5.500 10.700 5.500 15a6.500 6.500 0 0 0 13 0C18.500 10.700 12 2.500 12 2.500z"/>',
  B: '<path stroke="none" fill-rule="evenodd" d="M12 3c-4.800 0-8.200 3-8.200 7.300 0 2.600 1.300 4.400 3.200 5.400V20h2.600v-2h1.300v2h2.200v-2h1.300v2H17v-4.300c1.900-1 3.200-2.800 3.200-5.400C20.200 6 16.800 3 12 3zM8.600 9a2.100 2.100 0 1 1 0 4.200 2.100 2.100 0 0 1 0-4.200zm6.800 0a2.100 2.100 0 1 1 0 4.200 2.100 2.100 0 0 1 0-4.200z"/>',
  R: '<path stroke="none" d="M12.600 2c1 4.600-6.800 7-6.800 12.800A6.200 6.200 0 0 0 12 21.300a6.200 6.200 0 0 0 6.200-6.500c0-2.700-1.300-4.500-2.400-5.800-.2 1.700-.9 2.700-2 3.200C14.500 8.600 13.900 4.600 12.600 2z"/>',
  G: '<path stroke="none" d="M12 2.500a5 5 0 0 0-4.800 3.800A4.700 4.700 0 0 0 7.500 15.600h3.200v5.900h2.600v-5.900h3.200a4.700 4.700 0 0 0 .3-9.300A5 5 0 0 0 12 2.500z"/>',
};
const PUNTI = Object.fromEntries([...ORDINE].map((c, i) => {
  const a = (-90 + 72 * i) * Math.PI / 180;
  return [c, [60 + 42 * Math.cos(a), 63 + 42 * Math.sin(a)]];
}));

function nomiColori(chiave) {
  if (chiave === 'C') return 'nessun colore';
  const n = [...chiave].map(c => COLORI[c].nome);
  return n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' e ' + n.at(-1);
}

function sigillo(chiave, { piccolo = false, classe = '' } = {}) {
  const accesi = chiave === 'C' ? [] : [...chiave];
  const orlo = [...ORDINE].map(c => PUNTI[c].map(v => v.toFixed(1)).join(',')).join(' ');
  let fili = '';
  accesi.forEach((a, i) => accesi.slice(i + 1).forEach(b => {
    const [x1, y1] = PUNTI[a], [x2, y2] = PUNTI[b];
    fili += `<line class="filo" pathLength="100" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }));
  const dischi = [...ORDINE].map(c => {
    const [x, y] = PUNTI[c];
    const n = accesi.indexOf(c);
    const acceso = n >= 0;
    const r = piccolo ? (acceso ? 13 : 5) : 15;
    const segno = piccolo ? '' :
      `<g class="${acceso ? 'segno' : 'segno-spento'}" transform="translate(${x - 9.6} ${y - 9.6}) scale(.8)">${SEGNI[c]}</g>`;
    return `<g class="${acceso ? 'acceso' : ''}" style="--n:${n}"><circle cx="${x}" cy="${y}" r="${r}" ${acceso ? `fill="var(--${c})"` : 'class="spento"'}/>${segno}</g>`;
  }).join('');
  const nome = piccolo ? 'aria-hidden="true"' : `role="img" aria-label="Sigillo: ${nomiColori(chiave)}"`;
  return `<svg class="sigillo ${classe}" viewBox="0 0 120 120" ${nome}><polygon class="orlo" points="${orlo}"/>${fili}${dischi}</svg>`;
}

/* ---------- il perché del risultato ---------- */

const segno = v => (v > 0 ? '+' : '−') + Math.abs(v);
const maiuscola = t => t[0].toUpperCase() + t.slice(1);
const collega = id => `<a href="#/combinazioni/${id}">${fazione(id).n}</a>`;

// Le combinazioni con una fazione gemella possono portare a due nomi.
const nomiPossibili = chiave => [chiave, gemella(chiave)].filter(Boolean).map(collega).join(' o ');

function perche({ id, chiave, punti, dominante }) {
  const altra = gemella(id);
  if (!altra) return '';
  const scelta = dominante ? '' : `«${domandaDi(sorte.id)[finale]}»`;
  let motivo;
  if (DOMINANTI[chiave]) {
    const [a, b] = DOMINANTI[chiave];
    const [forte, debole] = id.endsWith('2') ? [b, a] : [a, b];
    motivo = dominante
      ? `Hai gli stessi colori di ${collega(altra)}, ma ${COLORI[forte].con} (${segno(punti[forte])}) pesa più del ${COLORI[debole].nome} (${segno(punti[debole])}).`
      : `Hai gli stessi colori di ${collega(altra)}, con ${COLORI[a].con} e ${COLORI[b].con} pari a ${segno(punti[a])}. Ha deciso la domanda finale: ${scelta}`;
  } else motivo = `Hai gli stessi colori di ${collega(altra)}. Ha deciso la domanda finale: ${scelta}`;
  return `<section class="sezione"><h2>Perché ${fazione(id).n} e non ${fazione(altra).n}</h2>
      <p>${motivo}</p><p class="stacco">${CONFRONTI[chiave]}</p></section>`;
}

function altrePossibilita(esito) {
  const voci = alternative(esito, prova, risposte).map(v => {
    const q = SITUAZIONI[prova[v.risposta].id];
    const { con } = COLORI[v.colore];
    return `<li><p>${nomiPossibili(v.chiave)}, ${v.dentro ? 'senza' : 'con'} ${con}${v.dentro ? '' : ' in più'}</p>
      <p class="motivo">${maiuscola(con)} è a ${segno(esito.punti[v.colore])}. ${v.dentro ? 'Lo tiene dentro' : 'Lo tiene fuori'} soprattutto questa risposta. ${q.s} «${risposte[v.risposta] > 0 ? q.si : q.no}»</p></li>`;
  }).join('');
  return `<section class="sezione"><h2>Le alternative più vicine</h2><ul class="alternative">${voci}</ul></section>`;
}

/* ---------- schermate ---------- */

function inizio() {
  const fatte = risposte.length;
  indice = daRispondere();
  let comandi;
  const id = mioId();
  if (id) {
    comandi = `<a class="comando primo" href="#/risultato">Rivedi il risultato: ${fazione(id).n}</a>
      <button class="comando" data-azione="ricomincia">Rifai il test</button>`;
  } else if (fatte) {
    comandi = `<a class="comando primo" href="#/test">${fatte < TOTALE ? `Riprendi dalla situazione ${fatte + 1}` : 'Rispondi alla domanda finale'}</a>
      <button class="comando" data-azione="ricomincia">Ricomincia il test</button>`;
  } else {
    comandi = '<a class="comando primo" href="#/test">Inizia il test</a>';
  }
  app.innerHTML = `<div class="inizio">
    ${sigillo('WUBRG')}
    <h1 tabindex="-1">Identità di colore</h1>
    <p class="sotto">25 situazioni pescate fra ${Object.keys(SITUAZIONI).length}, circa quattro minuti. Alla fine sai quale dei 52 risultati ti somiglia.</p>
    <div class="pila">${comandi}<a class="comando" href="#/combinazioni">Sfoglia i 52 risultati</a></div>
    <p class="nota">Versione ${VERSIONE}. Gioco amatoriale, non affiliato a Wizards of the Coast.</p>
  </div>`;
}

function testata() {
  const conto = indice < TOTALE ? `${indice + 1} di ${TOTALE}` : 'Domanda finale';
  return `<div class="testata">
      <button class="testuale" data-azione="indietro">${indice ? 'Situazione precedente' : 'Torna all’inizio'}</button>
      <span class="conto">${conto}</span>
    </div>
    <div class="avanzamento" aria-hidden="true"><i style="width:${indice / TOTALE * 100}%"></i></div>`;
}

function domandaFinale() {
  const { chiave } = mioEsito();
  // Resta la stessa finché i colori non cambiano, anche andando avanti e indietro.
  if (sorte?.id.split(':')[0] !== chiave) { sorte = pescaFinale(chiave, viste); salva(); }
  const q = domandaDi(sorte.id);
  const carte = (sorte.alto === 'uno' ? ['uno', 'due'] : ['due', 'uno']).map(k =>
    `<div class="risposta"><p>${q[k]}</p><div class="gradi unico"><button data-finale="${k}" aria-pressed="${finale === k}" aria-label="Scelgo questa: ${q[k]}">Scelgo questa</button></div></div>`).join('');
  app.innerHTML = `<div class="situazione">
    ${testata()}
    <h1 tabindex="-1">${q.s}</h1>
    <p class="spiega">I tuoi colori sono decisi. Questa risposta sceglie la fazione.</p>
    <div class="risposte">${carte}</div>
  </div>`;
}

function situazione() {
  if (indice === TOTALE) return domandaFinale();
  const q = SITUAZIONI[prova[indice].id];
  const data = risposte[indice];
  const ordine = prova[indice].alto === 'si' ? ['si', 'no'] : ['no', 'si'];
  const carte = ordine.map(lato => {
    const s = lato === 'si' ? 1 : -1;
    const tasto = (v, testo) =>
      `<button data-valore="${v}" aria-pressed="${data === v}" aria-label="${testo}: ${q[lato]}">${testo}</button>`;
    return `<div class="risposta"><p>${q[lato]}</p><div class="gradi">${tasto(s, 'Più questa')}${tasto(3 * s, 'Senza dubbio')}</div></div>`;
  }).join('');
  app.innerHTML = `<div class="situazione">
    ${testata()}
    <h1 tabindex="-1">${q.s}</h1>
    <div class="risposte">${carte}</div>
  </div>`;
}

function ritratto(id, classe = '') {
  const p = fazione(id);
  const chiave = coloriDi(id);
  const colori = [2, 3].includes(chiave.length) ? `: ${nomiColori(chiave)}` : '';
  return `${sigillo(chiave, { classe })}
    <h1 tabindex="-1">${p.n}</h1>
    <p class="origine">${p.o}${colori}</p>
    <p class="ritratto">${p.t}</p>
    <dl class="tratti">
      <div><dt>Ti riesce</dt><dd>${p.si}</dd></div>
      <div><dt>Ti frega</dt><dd>${p.no}</dd></div>
      <div><dt>Al tavolo</dt><dd>${p.m}</dd></div>
    </dl>`;
}

function risultato() {
  const esito = mioEsito();
  if (!esito?.id) return vai(risposte.length ? '#/test' : '#/');
  const barre = [...ORDINE].map(c => {
    const v = esito.punti[c];
    const largo = Math.abs(v) / 15 * 50;
    return `<li class="${v > 0 ? '' : 'fuori'}"><span>${maiuscola(COLORI[c].nome)}</span>
      <span class="pista"><i style="background:var(--${c});width:${largo}%;left:${v > 0 ? 50 : 50 - largo}%"></i></span>
      <b>${segno(v)}</b></li>`;
  }).join('');
  app.innerHTML = `<article class="scheda">
    ${ritratto(esito.id, appenaFinito ? 'rivela' : '')}
    ${perche(esito)}
    <section class="sezione"><h2>I tuoi cinque colori</h2>
      <ul class="barre">${barre}</ul>
      <p class="nota">A destra della linea il colore fa parte di te. Si va da −15 a +15.</p>
    </section>
    ${altrePossibilita(esito)}
    <div class="pila">
      <button class="comando primo" data-azione="condividi" data-id="${esito.id}">Condividi il risultato</button>
      <a class="comando" href="#/combinazioni">Sfoglia i 52 risultati</a>
      <button class="comando" data-azione="ricomincia">Rifai il test</button>
    </div>
  </article>`;
  appenaFinito = false;
}

function elenco() {
  const tua = mioId();
  app.innerHTML = `<div class="elenco">
    <a class="testuale" href="${tua ? '#/risultato' : '#/'}">${tua ? 'Torna al risultato' : 'Torna all’inizio'}</a>
    <h1 tabindex="-1">I 52 risultati</h1>
    ${GRUPPI.map(g => `<h2>${g.t}</h2><div class="griglia">${g.k.map(k =>
      `<a class="voce ${k === tua ? 'tua' : ''}" href="#/combinazioni/${k}">${sigillo(coloriDi(k), { piccolo: true })}<span>${fazione(k).n}</span>${k === tua ? '<small>La tua</small>' : ''}</a>`).join('')}</div>`).join('')}
  </div>`;
}

function scheda(id) {
  if (!GRUPPI.some(g => g.k.includes(id))) return vai('#/combinazioni');
  const altra = gemella(id);
  app.innerHTML = `<article class="scheda">
    <a class="testuale" href="#/combinazioni">Tutti i risultati</a>
    ${ritratto(id)}
    ${altra ? `<section class="sezione"><h2>${fazione(id).n} o ${fazione(altra).n}</h2>
      <p>${CONFRONTI[coloriDi(id)]}</p><p class="stacco">Stessi colori, ${LUOGHI[fazione(altra).o]}: ${collega(altra)}.</p></section>` : ''}
    ${mioId() ? '' : `<div class="pila"><a class="comando primo" href="#/test">${risposte.length ? 'Riprendi il test' : 'Inizia il test'}</a></div>`}
  </article>`;
}

/* ---------- navigazione ---------- */

function vai(dove) { location.replace(dove); }

// dentro = ci si sta muovendo fra le situazioni, anche con le risposte già complete
function mostra(dentro = false) {
  const [, pagina = '', chiave] = location.hash.split('/');
  if (pagina === 'test') {
    if (mioId() && !dentro) return vai('#/risultato');
    situazione();
  } else if (pagina === 'risultato') risultato();
  else if (pagina === 'combinazioni') chiave ? scheda(chiave) : elenco();
  else inizio();
  scrollTo(0, 0);
  app.querySelector('h1')?.focus({ preventScroll: true });
}

let bloccato = false;
function rispondi(tasto) {
  if (bloccato) return;
  bloccato = true;
  if (tasto.dataset.finale) finale = tasto.dataset.finale;
  else {
    risposte[indice] = Number(tasto.dataset.valore);
    finale = null; // i colori possono cambiare, e con loro la domanda finale
  }
  salva();
  tasto.closest('.risposte').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === tasto));
  setTimeout(() => {
    bloccato = false;
    if (!location.hash.startsWith('#/test')) return;
    // Tornando indietro da una domanda finale si ripassa da tutte le situazioni successive.
    if (indice < TOTALE - 1 || (indice === TOTALE - 1 && !mioId())) { indice++; mostra(true); return; }
    appenaFinito = true;
    vai('#/risultato');
  }, 200);
}

let spegni;
function avvisa(testo) {
  avviso.textContent = testo;
  avviso.classList.add('visibile');
  clearTimeout(spegni);
  spegni = setTimeout(() => avviso.classList.remove('visibile'), 2600);
}

async function condividi(id) {
  const p = fazione(id);
  const testo = `Il mio risultato è ${p.n} (${nomiColori(coloriDi(id))}). E il tuo?`;
  const url = location.protocol.startsWith('http') ? location.href.split('#')[0] : '';
  // La WebView di Android non ha navigator.share: nell'APK ci pensa il plugin.
  if (nativa?.Plugins.Share) {
    try { await nativa.Plugins.Share.share({ text: testo, url }); } catch { /* condivisione annullata */ }
    return;
  }
  if (navigator.share) {
    try { await navigator.share(url ? { text: testo, url } : { text: testo }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(url ? `${testo} ${url}` : testo);
    avvisa('Risultato copiato negli appunti');
  } catch {
    avvisa('Copia non riuscita: il browser blocca gli appunti');
  }
}

app.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.valore || b.dataset.finale) return rispondi(b);
  switch (b.dataset.azione) {
    case 'indietro':
      if (bloccato) return;
      if (indice) { indice--; mostra(true); } else location.hash = '#/';
      break;
    case 'ricomincia':
      nuovaProva();
      location.hash = '#/test';
      break;
    case 'condividi': condividi(b.dataset.id);
  }
});

// Da tastiera: 1-4 scelgono la risposta, dall'alto in basso.
addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || !/^[1-4]$/.test(e.key)) return;
  app.querySelectorAll('.gradi button')[e.key - 1]?.click();
});

addEventListener('hashchange', () => {
  if (!bloccato) indice = Math.min(indice, daRispondere());
  mostra();
});

// Nell'APK il tasto Indietro torna alla situazione precedente, poi alla schermata prima, poi esce.
if (nativa) {
  document.body.classList.add('capacitor');
  nativa.Plugins.App?.addListener('backButton', ({ canGoBack }) => {
    if (location.hash === '#/test' && indice) app.querySelector('[data-azione=indietro]').click();
    else if (canGoBack && location.hash.length > 2) history.back();
    else nativa.Plugins.App.exitApp();
  });
}
mostra();
