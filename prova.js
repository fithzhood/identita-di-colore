const d=require('./identita-di-colore-dati.js'),A=require('assert');
const N=d.SITUAZIONI.length;A.equal(N,25);
for(const c of d.ORDINE){const q=d.SITUAZIONI.filter(x=>x.c===c);A.equal(q.length,5);console.log(c,'colore in alto:',q.filter(x=>x.alto==='si').length,'su 5')}
for(let i=1;i<N;i++)A.notEqual(d.SITUAZIONI[i].c,d.SITUAZIONI[i-1].c);
const tutte=new Set();for(let m=0;m<32;m++)tutte.add([...d.ORDINE].filter((_,i)=>m>>i&1).join('')||'C');
A.deepEqual(new Set(Object.keys(d.COMBINAZIONI)),tutte);
A.deepEqual(new Set(d.GRUPPI.flatMap(g=>g.k)),tutte);A.equal(d.GRUPPI.flatMap(g=>g.k).length,32);
A.equal(new Set(Object.values(d.COMBINAZIONI).map(p=>p.n)).size,32);
const V=[3,1,-1,-3],n={};const T=320000;
for(let i=0;i<T;i++){const r=d.calcola(d.SITUAZIONI.map(()=>V[Math.random()*4|0]));for(const c in r.punti)A(r.punti[c]%2);n[r.chiave]=(n[r.chiave]||0)+1;const v=d.vicina(r);A(d.COMBINAZIONI[v.chiave]&&v.chiave!==r.chiave)}
const f=Object.values(n);console.log('esiti',f.length,'min',Math.min(...f)/T,'max',Math.max(...f)/T,'atteso',1/32);
for(const k of tutte){const r=d.calcola(d.SITUAZIONI.map(q=>k.includes(q.c)?1:-1));A.equal(r.chiave,k)}
console.log('ok');
