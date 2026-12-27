'use strict';

const MEMORIA = 'identita-di-colore.risposte';
const app = document.getElementById('app');
const avviso = document.getElementById('avviso');
const nativa = window.Capacitor?.isNativePlatform?.() ? window.Capacitor : null;

/* ---------- risposte salvate ---------- */

let risposte = leggi();
let indice = primaVuota();
let appenaFinito = false;

function leggi() {
  try {
    const r = JSON.parse(localStorage.getItem(MEMORIA));
    if (Array.isArray(r) && r.length <= SITUAZIONI.length && r.every(v => [3, 1, -1, -3].includes(v))) return r;
  } catch { /* memoria assente o illeggibile: si parte da capo */ }
  return [];
}
function salva() {
  try { localStorage.setItem(MEMORIA, JSON.stringify(risposte)); } catch { /* navigazione privata */ }
}
function primaVuota() { return Math.min(risposte.length, SITUAZIONI.length - 1); }
function completo() { return risposte.length === SITUAZIONI.length; }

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

/* ---------- schermate ---------- */

function inizio() {
  const fatte = risposte.length;
  indice = primaVuota();
  let comandi;
  if (completo()) {
    const { chiave } = calcola(risposte);
    comandi = `<a class="comando primo" href="#/risultato">Rivedi il risultato: ${COMBINAZIONI[chiave].n}</a>
      <button class="comando" data-azione="ricomincia">Rifai il test</button>`;
  } else if (fatte) {
    comandi = `<a class="comando primo" href="#/test">Riprendi dalla situazione ${fatte + 1}</a>
      <button class="comando" data-azione="ricomincia">Ricomincia il test</button>`;
  } else {
    comandi = '<a class="comando primo" href="#/test">Inizia il test</a>';
  }
  app.innerHTML = `<div class="inizio">
    ${sigillo('WUBRG')}
    <h1 tabindex="-1">Identità di colore</h1>
    <p class="sotto">25 situazioni, circa quattro minuti. Alla fine sai quale delle 32 combinazioni di Magic ti somiglia.</p>
    <div class="pila">${comandi}<a class="comando" href="#/combinazioni">Sfoglia le 32 combinazioni</a></div>
    <p class="nota">Gioco amatoriale, non affiliato a Wizards of the Coast.</p>
  </div>`;
}

function situazione() {
  const q = SITUAZIONI[indice];
  const data = risposte[indice];
  const ordine = q.alto === 'si' ? ['si', 'no'] : ['no', 'si'];
  const carte = ordine.map(lato => {
    const s = lato === 'si' ? 1 : -1;
    const tasto = (v, testo) =>
      `<button data-valore="${v}" aria-pressed="${data === v}" aria-label="${testo}: ${q[lato]}">${testo}</button>`;
    return `<div class="risposta"><p>${q[lato]}</p><div class="gradi">${tasto(s, 'Più questa')}${tasto(3 * s, 'Senza dubbio')}</div></div>`;
  }).join('');
  app.innerHTML = `<div class="situazione">
    <div class="testata">
      <button class="testuale" data-azione="indietro">${indice ? 'Situazione precedente' : 'Torna all’inizio'}</button>
      <span class="conto">${indice + 1} di ${SITUAZIONI.length}</span>
    </div>
    <div class="avanzamento" aria-hidden="true"><i style="width:${indice / SITUAZIONI.length * 100}%"></i></div>
    <h1 tabindex="-1">${q.s}</h1>
    <div class="risposte">${carte}</div>
  </div>`;
}

function ritratto(chiave, classe = '') {
  const p = COMBINAZIONI[chiave];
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
  if (!completo()) return vai(risposte.length ? '#/test' : '#/');
  const esito = calcola(risposte);
  const barre = [...ORDINE].map(c => {
    const v = esito.punti[c];
    const largo = Math.abs(v) / 15 * 50;
    return `<li class="${v > 0 ? '' : 'fuori'}"><span>${COLORI[c].nome[0].toUpperCase() + COLORI[c].nome.slice(1)}</span>
      <span class="pista"><i style="background:var(--${c});width:${largo}%;left:${v > 0 ? 50 : 50 - largo}%"></i></span>
      <b>${v > 0 ? '+' : '−'}${Math.abs(v)}</b></li>`;
  }).join('');
  const v = vicina(esito);
  const dentro = esito.chiave.includes(v.colore);
  const incerto = v.distanza <= 5
    ? `<p class="incerto">Il colore più in bilico è ${COLORI[v.colore].con}. ${dentro ? 'Senza' : 'Con quello in più'}, la tua combinazione sarebbe <a href="#/combinazioni/${v.chiave}">${COMBINAZIONI[v.chiave].n}</a>.</p>`
    : '';
  app.innerHTML = `<article class="scheda">
    ${ritratto(esito.chiave, appenaFinito ? 'rivela' : '')}
    <section class="sezione"><h2>I tuoi cinque colori</h2>
      <ul class="barre">${barre}</ul>
      <p class="nota">A destra della linea il colore fa parte di te. Si va da −15 a +15.</p>
      ${incerto}
    </section>
    <div class="pila">
      <button class="comando primo" data-azione="condividi" data-chiave="${esito.chiave}">Condividi il risultato</button>
      <a class="comando" href="#/combinazioni">Sfoglia le 32 combinazioni</a>
      <button class="comando" data-azione="ricomincia">Rifai il test</button>
    </div>
  </article>`;
  appenaFinito = false;
}

function elenco() {
  const tua = completo() ? calcola(risposte).chiave : null;
  app.innerHTML = `<div class="elenco">
    <a class="testuale" href="${tua ? '#/risultato' : '#/'}">${tua ? 'Torna al risultato' : 'Torna all’inizio'}</a>
    <h1 tabindex="-1">Le 32 combinazioni</h1>
    ${GRUPPI.map(g => `<h2>${g.t}</h2><div class="griglia">${g.k.map(k =>
      `<a class="voce ${k === tua ? 'tua' : ''}" href="#/combinazioni/${k}">${sigillo(k, { piccolo: true })}<span>${COMBINAZIONI[k].n}</span>${k === tua ? '<small>La tua</small>' : ''}</a>`).join('')}</div>`).join('')}
  </div>`;
}

function scheda(chiave) {
  if (!Object.hasOwn(COMBINAZIONI, chiave)) return vai('#/combinazioni');
  app.innerHTML = `<article class="scheda">
    <a class="testuale" href="#/combinazioni">Tutte le combinazioni</a>
    ${ritratto(chiave)}
    ${completo() ? '' : `<div class="pila"><a class="comando primo" href="#/test">${risposte.length ? 'Riprendi il test' : 'Inizia il test'}</a></div>`}
  </article>`;
}

/* ---------- navigazione ---------- */

function vai(dove) { location.replace(dove); }

function mostra() {
  const [, pagina = '', chiave] = location.hash.split('/');
  if (pagina === 'test') {
    if (completo() && !appenaFinito) return vai('#/risultato');
    situazione();
  } else if (pagina === 'risultato') risultato();
  else if (pagina === 'combinazioni') chiave ? scheda(chiave) : elenco();
  else inizio();
  scrollTo(0, 0);
  app.querySelector('h1')?.focus({ preventScroll: true });
}

let bloccato = false;
function rispondi(valore, tasto) {
  if (bloccato) return;
  bloccato = true;
  risposte[indice] = valore;
  salva();
  tasto.closest('.risposte').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === tasto));
  setTimeout(() => {
    bloccato = false;
    if (!location.hash.startsWith('#/test')) return;
    if (indice < SITUAZIONI.length - 1) { indice++; mostra(); return; }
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

async function condividi(chiave) {
  const p = COMBINAZIONI[chiave];
  const testo = `Il mio risultato è ${p.n} (${nomiColori(chiave)}). E il tuo?`;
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
  if (b.dataset.valore) return rispondi(Number(b.dataset.valore), b);
  switch (b.dataset.azione) {
    case 'indietro':
      if (bloccato) return;
      if (indice) { indice--; mostra(); } else location.hash = '#/';
      break;
    case 'ricomincia':
      risposte = []; indice = 0; salva();
      location.hash = '#/test';
      break;
    case 'condividi': condividi(b.dataset.chiave);
  }
});

// Da tastiera: 1-4 scelgono la risposta, dall'alto in basso.
addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || !/^[1-4]$/.test(e.key)) return;
  app.querySelectorAll('.gradi button')[e.key - 1]?.click();
});

addEventListener('hashchange', () => {
  if (!bloccato) indice = Math.min(indice, primaVuota());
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
