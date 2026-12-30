'use strict';

// Va alzata a ogni pubblicazione, insieme ai ?v= della pagina: compare nella schermata iniziale.
const VERSIONE = 5;

const ORDINE = 'WUBRG';

const COLORI = {
  W: { nome: 'bianco', con: 'il bianco' },
  U: { nome: 'blu', con: 'il blu' },
  B: { nome: 'nero', con: 'il nero' },
  R: { nome: 'rosso', con: 'il rosso' },
  G: { nome: 'verde', con: 'il verde' },
};

// Riserva delle situazioni. Ogni colore ha cinque aspetti, e ogni aspetto quattro varianti che misurano
// la stessa cosa: un test pesca una variante per aspetto, quindi vale quanto un altro.
// Variante: [situazione, risposta che esprime il colore, risposta che lo esclude].
// L'id è colore + aspetto + variante (W02). Gli id finiscono nella memoria del telefono:
// le varianti nuove vanno aggiunte in coda, senza spostare le altre.
const RISERVA = {
  W: [
    { aspetto: 'parola data', varianti: [
      ['Sabato hai promesso di dare una mano a qualcuno. Poi arriva un invito molto migliore.', 'La parola data viene prima.', 'Mi scuso, rimando l’aiuto e vado all’invito.'],
      ['Hai promesso a un’amica di accompagnarla in aeroporto alle cinque del mattino. La sera prima fai tardi.', 'Alle cinque sono sotto casa sua.', 'Le prenoto un taxi e lo pago io.'],
      ['Hai venduto la bici, solo a voce. Il giorno dopo qualcuno offre cento euro in più.', 'La bici va alla prima persona. Eravamo d’accordo.', 'La do a chi offre di più. Non c’era niente di firmato.'],
      ['Un anno fa hai promesso a un conoscente di leggere il suo romanzo. Sono seicento pagine.', 'Lo leggo tutto, gliel’avevo detto.', 'Leggo qualche capitolo e gli dico che cosa ne penso.'],
    ] },
    { aspetto: 'regole', varianti: [
      ['Nel posto dove lavori o studi c’è una regola che trovi stupida.', 'La rispetto finché non riusciamo a cambiarla.', 'La ignoro. Se è stupida, è stupida.'],
      ['Mezzanotte, strada deserta, semaforo pedonale rosso.', 'Aspetto il verde.', 'Attraverso.'],
      ['In biblioteca è vietato mangiare. Hai fame, e la sala è vuota.', 'Esco, mangio e rientro.', 'Mangio al mio posto, senza fare briciole.'],
      ['A metà di un gioco di società scopri che una regola è stata applicata male, a tuo favore.', 'Lo dico, e si rifà il conto.', 'Da adesso la applichiamo giusta. Il resto è andato così.'],
    ] },
    { aspetto: 'imparzialità', varianti: [
      ['Un tuo amico litiga con uno sconosciuto, e ha torto marcio.', 'Do ragione allo sconosciuto.', 'Sto con il mio amico. Gliene parlo dopo.'],
      ['Tocca a te assegnare un premio, e in gara c’è anche tua cugina.', 'Vince il lavoro migliore, di chiunque sia.', 'Se è fra i migliori, scelgo il suo.'],
      ['Una torta, otto persone, e il coltello ce l’hai tu.', 'Otto fette uguali.', 'Vado a occhio. Chi ha più fame prende la più grande.'],
      ['Una persona della tua famiglia prende una multa meritata, e si lamenta.', 'Le dico che la multa è giusta.', 'Mi lamento insieme a lei.'],
    ] },
    { aspetto: 'ordine nel gruppo', varianti: [
      ['In dieci aiutate un amico a traslocare.', 'Divido i compiti, così nessuno lavora il doppio.', 'Ognuno prende lo scatolone che vede, e si va.'],
      ['Siete in dodici a cena e arriva il conto.', 'Raccolgo le quote e controllo che tornino.', 'Metto una banconota e lascio fare agli altri.'],
      ['Nella casa che dividi con altre persone i piatti sporchi si accumulano.', 'Propongo dei turni.', 'Lavo i miei e non ci penso.'],
      ['La gita con gli amici rischia di saltare, perché nessuno decide.', 'Scrivo un programma con orari e ritrovo.', 'Vediamo quella mattina chi c’è.'],
    ] },
    { aspetto: 'gruppo prima di sé', varianti: [
      ['Per le vacanze il gruppo sceglie un posto che non ti piace.', 'Ci vado, e faccio in modo che funzioni per tutti.', 'Quest’anno vado per conto mio.'],
      ['Il condominio cerca qualcuno che si occupi del giardino comune.', 'Mi offro. È di tutti, quindi anche mio.', 'Preferisco occuparmi del mio balcone.'],
      ['In squadra ti chiedono di giocare in un ruolo che non ti piace.', 'Se serve alla squadra, lo faccio.', 'Chiedo di tornare nel mio, lì rendo di più.'],
      ['Il gruppo sceglie un film che hai già visto e che non ti era piaciuto.', 'Lo rivedo. Conta stare insieme.', 'Salto il film e li raggiungo dopo.'],
    ] },
  ],
  U: [
    { aspetto: 'studiare prima di fare', varianti: [
      ['Hai appena comprato un gioco da tavolo nuovo.', 'Prima leggo il regolamento da cima a fondo.', 'Si comincia, le regole si imparano giocando.'],
      ['Vuoi fare il pane per la prima volta.', 'Studio farine, lieviti e temperature.', 'Mescolo farina e acqua e vedo che cosa succede.'],
      ['Stai per partire per una città che non conosci.', 'Leggo la sua storia e studio la mappa.', 'La scopro quando ci arrivo.'],
      ['Ti regalano uno strumento che non hai mai suonato.', 'Comincio dalla teoria e dalla posizione delle mani.', 'Provo a tirarne fuori una melodia.'],
    ] },
    { aspetto: 'scelta ragionata', varianti: [
      ['Ti serve un paio di cuffie.', 'Confronto modelli e recensioni per qualche giorno.', 'Prendo le prime che mi sembrano buone.'],
      ['Devi scegliere un nuovo contratto per la luce.', 'Metto le tariffe in una tabella.', 'Chiedo a qualcuno come si trova e prendo lo stesso.'],
      ['Il menu del ristorante ha quaranta piatti.', 'Lo leggo tutto, poi scelgo.', 'Prendo il primo che mi fa gola.'],
      ['Cerchi un film per la serata.', 'Guardo regista, trama e giudizi.', 'Faccio partire quello con la locandina più bella.'],
    ] },
    { aspetto: 'cambiare idea davanti ai dati', varianti: [
      ['In una discussione chi hai davanti porta dati migliori dei tuoi.', 'Cambio idea sul momento.', 'Ascolto, ma mi fido di quello che ho visto io.'],
      ['Uno studio serio smentisce una cosa che ripeti da anni.', 'Leggo lo studio e smetto di ripeterla.', 'Sarà, ma la mia esperienza dice altro.'],
      ['Mentre spieghi una cosa che conosci bene, qualcuno ti corregge.', 'Mi fermo e controllo chi ha ragione.', 'Finisco il discorso. So di che cosa parlo.'],
      ['Il navigatore propone una strada diversa da quella che fai sempre.', 'La provo e confronto i tempi.', 'Faccio la mia, la conosco.'],
    ] },
    { aspetto: 'capire il meccanismo', varianti: [
      ['Un piccolo elettrodomestico smette di funzionare.', 'Lo smonto, voglio capire che cosa è successo.', 'Lo faccio riparare o ne prendo un altro.'],
      ['Assisti a un trucco di magia riuscitissimo.', 'Passo la serata a cercare di capire come ha fatto.', 'Me lo godo. Saperlo lo rovinerebbe.'],
      ['Un’app del telefono si comporta in modo strano.', 'Cerco la causa, anche se ci metto un’ora.', 'La chiudo, la riapro e vado avanti.'],
      ['In una vetrina c’è un orologio antico con gli ingranaggi a vista.', 'Seguo gli ingranaggi per capire che cosa muove che cosa.', 'Lo guardo nell’insieme. È bello così.'],
    ] },
    { aspetto: 'migliorarsi con metodo', varianti: [
      ['Qualcuno sostiene che le persone non cambiano.', 'Con il metodo giusto si impara a essere quasi chiunque.', 'Ha ragione. Meglio andare d’accordo con il proprio carattere.'],
      ['Ti dicono che per disegnare bene ci vuole talento.', 'Per me si impara, con gli esercizi giusti.', 'È vero, e io punto su quello che mi riesce già.'],
      ['Dormi male da settimane.', 'Annoto orari e abitudini, e cambio una cosa alla volta.', 'Aspetto. Prima o poi mi regolo.'],
      ['Devi parlare in pubblico, e non ti viene naturale.', 'Mi registro, correggo e riprovo.', 'Ci vado come sono. Si capirà lo stesso.'],
    ] },
  ],
  B: [
    { aspetto: 'ambizione', varianti: [
      ['C’è un solo posto da responsabile e lo vuole anche una persona brava quanto te.', 'Uso tutte le carte che ho per averlo io.', 'Se scelgono l’altra persona mi va bene lo stesso.'],
      ['Partita a carte tra amici, senza niente in palio.', 'Gioco per vincere.', 'Gioco per la compagnia.'],
      ['Ti offrono un incarico più importante: più soldi, meno tempo libero.', 'Accetto.', 'Resto dove sono. Il tempo libero mi serve.'],
      ['In una riunione nessuno prende il comando.', 'Lo prendo io. Mi ci trovo bene.', 'Lo lascio volentieri a qualcun altro.'],
    ] },
    { aspetto: 'dare per avere', varianti: [
      ['Ti chiedono un favore che ti costerà un pomeriggio intero.', 'Lo faccio, e so già che cosa chiederò in cambio.', 'Lo faccio e finisce lì.'],
      ['Per la terza volta ti chiedono in prestito il trapano.', 'Va bene, ma stavolta mi serve la vostra scala.', 'Va bene. Tanto a me non serve.'],
      ['Fai conoscere due persone, e insieme concludono un buon affare.', 'Mi aspetto che se ne ricordino.', 'Mi basta che sia andata bene a loro.'],
      ['Ti chiedono consigli su una cosa che sai fare di mestiere.', 'Un’idea la do gratis, il resto si paga.', 'Spiego tutto. Mi fa piacere.'],
    ] },
    { aspetto: 'memoria dei torti', varianti: [
      ['Qualcuno si prende il merito di un lavoro che hai fatto tu.', 'Me lo segno. Arriverà il momento di ricordarglielo.', 'Lascio correre. Chi conta sa com’è andata.'],
      ['Una persona che anni fa si era comportata male con te ora ha bisogno di aiuto.', 'Prima voglio delle scuse.', 'La aiuto. È acqua passata.'],
      ['Un collega ti nega un favore da poco. Il mese dopo lo chiede lui a te.', 'Gli ricordo com’era andata l’altra volta.', 'Glielo faccio.'],
      ['Scopri che un amico ha parlato male di te.', 'Non dico niente, ma da oggi ne tengo conto.', 'Avrà avuto una brutta giornata.'],
    ] },
    { aspetto: 'scappatoie', varianti: [
      ['Scopri una scappatoia del tutto legale che ti fa pagare la metà.', 'La uso e me la tengo per me.', 'Pago il prezzo intero, mi sembra più pulito.'],
      ['Alla cassa ti applicano lo stesso sconto due volte, per errore.', 'Pago e me ne vado contando il resto.', 'Lo faccio notare.'],
      ['Per un documento ci vogliono tre settimane. In quell’ufficio conosci qualcuno.', 'Faccio una telefonata.', 'Aspetto il mio turno.'],
      ['In un gioco trovi una mossa permessa, ma così forte da rovinare la partita agli altri.', 'È permessa, quindi la uso.', 'La lascio stare, così ci divertiamo tutti.'],
    ] },
    { aspetto: 'pagare il prezzo', varianti: [
      ['Per arrivare dove vuoi dovresti rinunciare a una cosa che ami.', 'Se il prezzo è quello, lo pago.', 'Cambio destinazione.'],
      ['Un lavoro pagato benissimo ti porterebbe per due anni lontano da tutti.', 'Due anni passano. Accetto.', 'Due anni lontano da tutti sono troppi.'],
      ['Per salvare un tuo progetto bisogna tagliare la parte a cui tieni di più.', 'La taglio.', 'Senza quella parte, il progetto non mi interessa più.'],
      ['Per arrivare a un traguardo devi saltare una festa che aspetti da mesi.', 'Salto la festa.', 'Vado alla festa. Al traguardo arriverò dopo.'],
    ] },
  ],
  R: [
    { aspetto: 'partire subito', varianti: [
      ['Venerdì sera ti scrivono: «Partiamo tra un’ora, si dorme dove capita».', 'Preparo lo zaino.', 'Passo. Un viaggio mi piace organizzarlo.'],
      ['C’è un biglietto in più per un concerto, e comincia fra un’ora.', 'Arrivo.', 'Grazie, ma per stasera avevo altri programmi.'],
      ['Spiaggia vuota a novembre, e in macchina hai il costume.', 'Mi tuffo.', 'Passeggio lungo la riva.'],
      ['Passi davanti a una scuola di ballo con un cartello: «Entra e prova».', 'Entro.', 'Prendo il volantino e ci penso.'],
    ] },
    { aspetto: 'emozioni a voce alta', varianti: [
      ['Durante una cena qualcuno dice una cosa che ti fa arrabbiare.', 'Glielo dico subito, davanti a tutti.', 'Ne parlo a quattr’occhi quando mi è passata.'],
      ['Al ristorante ti servono con maleducazione.', 'Protesto sul momento.', 'Non dico niente, e la prossima volta vado altrove.'],
      ['Un amico arriva con un’ora di ritardo, senza avvisare.', 'Appena arriva mi sente.', 'Gli chiedo se va tutto bene. Il resto, un altro giorno.'],
      ['Un film ti commuove, e in sala sono tutti seri.', 'Piango, e pazienza se si sente.', 'Mi trattengo fino ai titoli di coda.'],
    ] },
    { aspetto: 'decidere di pancia', varianti: [
      ['Hai tempo fino a domani per accettare o rifiutare una proposta importante.', 'In cinque minuti so già che cosa rispondere.', 'Uso tutto il tempo che mi hanno dato.'],
      ['Visiti una casa in affitto e ti piace già dalla porta.', 'La prendo.', 'Prima ne vedo almeno altre tre.'],
      ['Al mercatino c’è una giacca assurda che sembra fatta per te.', 'La compro.', 'Faccio un giro. Se ci penso ancora, torno.'],
      ['Arriva in casa un gatto, e gli serve un nome.', 'Il primo che mi viene guardandolo.', 'Lo osservo qualche giorno, poi scelgo.'],
    ] },
    { aspetto: 'voglia di nuovo', varianti: [
      ['Un progetto che un mese fa ti entusiasmava ora ti annoia.', 'Lo mollo e mi butto su quello nuovo.', 'Lo finisco, anche senza voglia.'],
      ['A metà di un libro ti accorgi che non ti prende più.', 'Lo chiudo e ne apro un altro.', 'Arrivo in fondo.'],
      ['Da un anno fai la stessa strada, alla stessa ora, con lo stesso caffè.', 'Mi manca l’aria. Domani cambio.', 'Mi ci trovo bene.'],
      ['Ti sei appena abbonato a un corso, e scopri uno sport che ti attira di più.', 'Cambio sport.', 'Finisco il corso, poi vedo.'],
    ] },
    { aspetto: 'esporsi', varianti: [
      ['Per strada parte la tua canzone preferita.', 'La canto. Chi vuole guardare, guardi.', 'Me la godo in silenzio.'],
      ['A una festa c’è la musica giusta, ma la pista è vuota.', 'Comincio a ballare io.', 'Aspetto che si riempia.'],
      ['In treno ricevi una notizia bellissima.', 'Esulto, e mi sentono in tutto il vagone.', 'Sorrido e la scrivo a chi mi vuole bene.'],
      ['Ti piace una persona che conosci da poco.', 'Glielo dico.', 'Aspetto di capire se è reciproco.'],
    ] },
  ],
  G: [
    { aspetto: 'tradizione', varianti: [
      ['In famiglia c’è una ricetta che si tramanda da generazioni.', 'Si fa come si è sempre fatta.', 'Se cambiando qualcosa viene meglio, la cambio.'],
      ['Qualcuno propone di cambiare il menu di Natale, uguale da vent’anni.', 'Quello di sempre va benissimo.', 'Volentieri. Proviamo altro.'],
      ['Ti lasciano un vecchio tavolo di famiglia, pieno di graffi.', 'Lo tengo com’è, con i suoi segni.', 'Lo carteggio e lo dipingo.'],
      ['In un paese la stessa festa si fa allo stesso modo da duecento anni.', 'Spero che duri altri duecento.', 'Un po’ di novità le farebbe bene.'],
    ] },
    { aspetto: 'accettazione', varianti: [
      ['Una cosa a cui tenevi va storta, e non per colpa tua.', 'Doveva andare così. Riparto da dove sono.', 'Continuo a chiedermi che cosa avrei potuto cambiare.'],
      ['Piove nel giorno del picnic.', 'Piove. Si mangia in casa.', 'Cerco dove c’è il sole, e ci spostiamo lì.'],
      ['Allo specchio trovi il primo capello bianco, o l’ennesimo.', 'Era ora che arrivasse.', 'Penso a che cosa si può fare.'],
      ['Un’amicizia si allontana piano, senza litigi.', 'Succede. Le cose hanno le loro stagioni.', 'Faccio di tutto per recuperarla.'],
    ] },
    { aspetto: 'istinto', varianti: [
      ['Hai il telefono scarico in un quartiere che non conosci.', 'Vado a naso, di solito ci prendo.', 'Chiedo indicazioni o cerco una mappa.'],
      ['Devi preparare una cena con quello che c’è.', 'Assaggio e vado a sentimento.', 'Cerco una ricetta e seguo le dosi.'],
      ['Una persona appena conosciuta non ti convince, e non sai dire perché.', 'Mi fido di quella sensazione.', 'La metto da parte finché non la conosco meglio.'],
      ['Domani devi alzarti prestissimo.', 'Mi sveglio da me. Il corpo lo sa.', 'Due sveglie, per sicurezza.'],
    ] },
    { aspetto: 'natura', varianti: [
      ['Domenica libera, c’è il sole.', 'Bosco, sentiero, si torna quando fa buio.', 'Città, gente, un posto nuovo dove mangiare.'],
      ['Puoi scegliere dove abitare.', 'Una casa con il bosco dietro.', 'Un appartamento in centro.'],
      ['In un angolo del soffitto c’è un ragno.', 'Resta lì. Fa il suo lavoro.', 'Lo porto fuori.'],
      ['Hai un’ora libera in pausa pranzo.', 'La passo al parco, sull’erba.', 'La passo in un locale, con qualcuno.'],
    ] },
    { aspetto: 'tempi della crescita', varianti: [
      ['Una pianta che hai in casa da anni sta perdendo le foglie.', 'Acqua, luce e pazienza. Si riprenderà con i suoi tempi.', 'Ha fatto la sua parte, la cambio con una sana.'],
      ['Siete in ritardo, e un bambino vuole allacciarsi le scarpe da solo.', 'Aspetto che ci riesca.', 'Gliele allaccio io, domani riproverà.'],
      ['Vorresti un albero da frutto in giardino.', 'Lo pianto piccolo e aspetto gli anni che servono.', 'Ne compro uno già grande.'],
      ['Un gruppo appena formato lavora ancora a rilento.', 'Gli do tempo. Si deve ambientare.', 'Fisso degli obiettivi per la prima settimana.'],
    ] },
  ],
};

const SITUAZIONI = {};
for (const c of ORDINE) RISERVA[c].forEach(({ varianti }, a) => varianti.forEach(([s, si, no], v) => {
  SITUAZIONI[`${c}${a}${v}`] = { c, a, s, si, no };
}));
const QUANTE = 25;

// Il test di prima della riserva, nel suo ordine: serve a rileggere i risultati già salvati.
const PRIMA_PROVA = 'U00 R00 W00 G00 B00 R10 U30 G10 W10 B10 U10 G30 R20 W30 B20 G20 U20 W20 R30 B30 G40 U40 B40 R40 W40'
  .split(' ').map(id => ({ id, alto: 'si' }));

// n = nome, o = origine, t = ritratto, si = ti riesce, no = ti frega, m = al tavolo
const COMBINAZIONI = {
  C: { n: 'Incolore', o: 'Nessun colore',
    t: 'Nessuno dei cinque colori ti ha convinto abbastanza. Guardi le passioni degli altri con curiosità e poca invidia, e decidi caso per caso, senza una bandiera a cui rendere conto.',
    si: 'Restare in buoni rapporti con fazioni che tra loro non si parlano.',
    no: 'Quando ti chiedono da che parte stai, la risposta tarda e qualcuno ci resta male.',
    m: 'Artefatti ed Eldrazi. Va bene qualunque terra, purché siano tante.' },

  W: { n: 'Monobianco', o: 'Un colore',
    t: 'Quando pensi a una decisione, parti dal gruppo. Una regola giusta per te vale anche il giorno in cui ti danneggia, e una promessa la mantieni pure a distanza di anni.',
    si: 'Far funzionare un gruppo in cui ognuno tirava dalla sua parte.',
    no: 'Chi sgarra una volta resta a lungo nella tua lista.',
    m: 'Tante creature piccole che insieme diventano un problema, e un’Ira di Dio per le giornate storte.' },
  U: { n: 'Monoblu', o: 'Un colore',
    t: 'Prima di muoverti vuoi sapere come funziona. Ti fidi dei dati più che delle impressioni, comprese le tue, e una domanda interessante può costarti una notte di sonno.',
    si: 'Trovare l’errore che tutti avevano sotto gli occhi.',
    no: 'Mentre raccogli l’ultima informazione, l’occasione passa.',
    m: 'Contromagie, mano piena e turni lasciati passare con tutte le terre stappate.' },
  B: { n: 'Mononero', o: 'Un colore',
    t: 'Sai che cosa vuoi e lo ammetti. Di ogni scelta metti in conto il prezzo, compresa la parte che gli altri preferiscono non nominare, e poi lo paghi.',
    si: 'Negoziare quando la posta è alta.',
    no: 'Ti aspetti un secondo fine anche da chi non ce l’ha.',
    m: 'Rimozioni, scarti e punti vita spesi come monete. Finché ne resta uno, stai vincendo.' },
  R: { n: 'Monorosso', o: 'Un colore',
    t: 'Quello che provi si vede da lontano. Decidi in fretta, ti appassioni a cose nuove ogni settimana, e una giornata prudente ti sembra una giornata buttata.',
    si: 'Dare il via a cose che gli altri rimandavano da mesi.',
    no: 'Le scuse del giorno dopo.',
    m: 'Fulmini in faccia e creature con rapidità. Al quarto turno la partita è finita, in un modo o nell’altro.' },
  G: { n: 'Monoverde', o: 'Un colore',
    t: 'Hai fiducia nei tempi lunghi. Preferisci far crescere le cose che forzarle, e negli anni l’istinto ti ha dato ragione più spesso dei ragionamenti.',
    si: 'Tenere duro su progetti che danno frutti dopo anni.',
    no: 'Difendi certe abitudini solo perché ci sono sempre state.',
    m: 'Un elfo che produce mana al primo turno e una bestia enorme al terzo.' },

  WU: { n: 'Azorius', o: 'Gilda di Ravnica',
    t: 'Per te un mondo giusto si può progettare. Ami le procedure scritte bene, i calendari condivisi e le riunioni che finiscono all’ora stabilita.',
    si: 'Trasformare il disordine in un sistema che regge anche senza di te.',
    no: 'Hai un modulo pure per gli imprevisti.',
    m: 'Controllo: contromagie, una spazzata, e un solo modo di vincere, al ventesimo turno.' },
  UB: { n: 'Dimir', o: 'Gilda di Ravnica',
    t: 'Raccogli informazioni e le distribuisci con il contagocce. Chi ti conosce da anni scopre ancora cose nuove su di te, di solito da qualcun altro.',
    si: 'Sapere come finirà una riunione prima che cominci.',
    no: 'Tieni segrete anche cose che nessuno ti avrebbe rinfacciato.',
    m: 'Macini il grimorio altrui, rubi qualche carta e vinci mentre guardavano da un’altra parte.' },
  BR: { n: 'Rakdos', o: 'Gilda di Ravnica',
    t: 'Vuoi tanto, lo vuoi stasera, e accetti il conto che arriverà domattina. In tua compagnia ci si diverte parecchio, a patto di reggere il ritmo.',
    si: 'Dire ad alta voce quello che tutti stavano pensando.',
    no: 'Ogni tanto bruci un ponte per vedere le fiamme.',
    m: 'Sacrifici, danni diretti e mano vuota. Se perdi punti vita, vuol dire che il mazzo sta girando.' },
  RG: { n: 'Gruul', o: 'Gilda di Ravnica',
    t: 'Le cose complicate ti stancano, quelle finte ancora di più. Vai dritto al punto, mangi quando hai fame, e se un muro è di troppo lo butti giù.',
    si: 'Sbloccare una situazione a cui tutti giravano intorno.',
    no: 'Qualcuno di quei muri reggeva il tetto.',
    m: 'Creature grosse con travolgere. Attaccare a ogni turno è già un piano.' },
  WG: { n: 'Selesnya', o: 'Gilda di Ravnica',
    t: 'La tua gente viene prima, ed è un elenco lungo. Coltivi i legami con pazienza, ricordi le allergie di tutti, e alla tua tavola si trova sempre un posto in più.',
    si: 'Far sentire a casa chi è arrivato ieri.',
    no: 'Se qualcuno vuole stare per conto suo, pensi che stia male.',
    m: 'Pedine, potenziamenti, altre pedine. Al settimo turno non bastano i dadi per contarle.' },
  WB: { n: 'Orzhov', o: 'Gilda di Ravnica',
    t: 'Credi nelle istituzioni, soprattutto in quelle di cui hai le chiavi. Rispetti i patti alla lettera, e di solito la lettera l’hai scritta tu.',
    si: 'Costruire cose che durano e che rendono.',
    no: 'Dei debiti altrui ricordi anche gli interessi.',
    m: 'Porti via un punto vita alla volta. Nessuno ci fa caso finché non è ora di fare la somma.' },
  UR: { n: 'Izzet', o: 'Gilda di Ravnica',
    t: 'Hai un’idea ogni dieci minuti e la provi subito, spesso montandola sopra quella di prima. Vuoi capire come funziona, e vuoi anche che faccia scintille.',
    si: 'Risolvere un problema con un pezzo che apparteneva a un altro problema.',
    no: 'Undici progetti aperti, tutti al sessanta per cento.',
    m: 'Istantanei, stregonerie e copie di copie. Il tuo turno buono dura un quarto d’ora.' },
  BG: { n: 'Golgari', o: 'Gilda di Ravnica',
    t: 'Una fine per te è materiale da cui ripartire. Butti via poco, impari dagli errori con una certa golosità e ti trovi bene in posti dove altri non metterebbero piede.',
    si: 'Ricominciare dagli avanzi.',
    no: 'Tieni in vita cose che andavano seppellite.',
    m: 'Il cimitero è la tua seconda mano, e di solito è la migliore delle due.' },
  WR: { n: 'Boros', o: 'Gilda di Ravnica',
    t: 'Davanti a un’ingiustizia sei già in piedi. Ti scaldi per le cause degli altri come se fossero tue, e ti porti dietro gente che contava di restare seduta.',
    si: 'Passare dall’indignazione ai fatti nello stesso pomeriggio.',
    no: 'Parti alla carica prima di aver sentito l’altra campana.',
    m: 'Attacchi in gruppo dal secondo turno. Se la partita si allunga, cominciano i guai.' },
  UG: { n: 'Simic', o: 'Gilda di Ravnica',
    t: 'Guardi una cosa viva e pensi alla sua versione successiva. Ti affascina come cresce, e ancora di più come potrebbe crescere con un piccolo aiuto.',
    si: 'Migliorare un po’ alla volta senza stancarti.',
    no: 'Aggiusti anche quello che andava già bene.',
    m: 'Terre in più, carte in più, segnalini +1/+1. Ti manca solo un piano per vincere.' },

  WUG: { n: 'Bant', o: 'Frammento di Alara',
    t: 'Ti comporti bene anche quando nessuno controlla, e dai per scontato che gli altri facciano lo stesso. Prepari le cose con cura e poi lasci loro il tempo di crescere.',
    si: 'Ricevere le chiavi di casa altrui dopo due settimane.',
    no: 'Con chi gioca sporco parti in svantaggio.',
    m: 'Una sola creatura in attacco, e tutte le altre che fanno il tifo.' },
  WUB: { n: 'Esper', o: 'Frammento di Alara',
    t: 'Ogni cosa ha il suo posto, e il posto lo decidi tu. Lavori sui dettagli finché spariscono gli spigoli, compresi quelli del tuo carattere.',
    si: 'Portare a termine piani lunghi senza far vedere la fatica.',
    no: 'Delegare ti costa più che fare tutto in prima persona.',
    m: 'Contromagie, rimozioni, artefatti. La partita finisce quando hai deciso che può finire.' },
  UBR: { n: 'Grixis', o: 'Frammento di Alara',
    t: 'Hai talento, ambizione e poca pazienza con chi ti rallenta. Studi le regole per sapere dove si piegano, e quando una cosa ti prende vai avanti senza chiedere il permesso.',
    si: 'Uscire da situazioni in cui altri avrebbero chiamato aiuto.',
    no: 'Chiamare aiuto, appunto.',
    m: 'Rimozioni, danni e magie rigiocate dal cimitero. Per ogni minaccia hai già una risposta.' },
  BRG: { n: 'Jund', o: 'Frammento di Alara',
    t: 'Prendi la vita a morsi e non ti scandalizza che gli altri facciano lo stesso. Rispetti chi sa difendersi, le teorie ti annoiano e la notte dormi benissimo.',
    si: 'Reggere la pressione quando le cose si mettono male.',
    no: 'Tratti una cena tra amici come una gara.',
    m: 'Ogni tua carta ne porta via una e mezza delle loro. Vinci per logoramento.' },
  WRG: { n: 'Naya', o: 'Frammento di Alara',
    t: 'Vivi di slanci, possibilmente all’aperto. Ti entusiasmano le cose grandi, vuoi bene senza fare calcoli, e sei dell’idea che quasi tutto si risolva mangiando insieme.',
    si: 'Mettere allegria a gente che non si conosce.',
    no: 'Al piano B cominci a pensare quando il piano A è già crollato.',
    m: 'Creature con forza 5 o superiore, una dietro l’altra. Se ne cade una, ne hai un’altra in mano.' },

  WBG: { n: 'Abzan', o: 'Clan di Tarkir',
    t: 'Per te è famiglia chi è rimasto nei momenti brutti. Resisti più a lungo di quasi chiunque, e nelle tue decisioni pesa anche la memoria di chi è venuto prima.',
    si: 'Restare al tuo posto quando gli altri hanno già mollato.',
    no: 'Un torto fatto ai tuoi non va mai in prescrizione.',
    m: 'Creature piene di segnalini e partite lunghe. Per toglierti dal tavolo devono riuscirci tre volte.' },
  WUR: { n: 'Jeskai', o: 'Clan di Tarkir',
    t: 'Ti alleni con costanza e poi, al momento buono, improvvisi. Cerchi la mossa elegante, quella che agli altri sembra facile finché non ci provano.',
    si: 'Avere la battuta pronta, con un ragionamento dietro.',
    no: 'Ci tieni che gli altri notino l’eleganza.',
    m: 'Creature agili e magie nel turno altrui. Il trucco che hai in mano fa paura anche quando è una terra.' },
  UBG: { n: 'Sultai', o: 'Clan di Tarkir',
    t: 'Metti da parte conoscenze, contatti e favori. Hai la pazienza di chi coltiva e l’occhio di chi commercia, e sai che prima o poi quasi tutto torna utile.',
    si: 'Ricavare un vantaggio da quello che altri hanno scartato.',
    no: 'Lasciar andare qualcosa, qualunque cosa.',
    m: 'Riempi il cimitero, lo usi come dispensa e intanto peschi.' },
  WBR: { n: 'Mardu', o: 'Clan di Tarkir',
    t: 'Hai un codice tutto tuo e lo segui ad alta velocità. Per i tuoi faresti qualunque cosa, e un paio di volte è già successo.',
    si: 'Prendere in mano la situazione quando manca chi comanda.',
    no: 'Una settimana senza battaglie ti rende intrattabile.',
    m: 'Assalto continuo. Le pedine che restano indietro si sacrificano per quelle davanti.' },
  URG: { n: 'Temur', o: 'Clan di Tarkir',
    t: 'Le cose vai a vederle di persona, meglio se il posto è lontano e scomodo. Impari facendo, ti fidi del corpo, e ti entusiasmi per argomenti che altri trovano strani.',
    si: 'Adattarti a un ambiente nuovo in un giorno.',
    no: 'Le scadenze, i moduli e chi te li manda.',
    m: 'Mana in abbondanza, una creatura fuori misura e una contromagia per difenderla.' },

  WUBR: { n: 'Yore-Tiller', o: 'Nephilim, senza verde',
    t: 'Ti manca il verde, cioè la pazienza di lasciare che le cose vadano per conto loro. Hai metodo, ambizione, fuoco e senso del giusto, e li usi per rifare meglio quello che trovi.',
    si: 'Costruire dal niente.',
    no: 'Riposare senza sentirti in colpa.',
    m: 'Artefatti e magie di ogni tipo. Le creature, se avanza spazio.' },
  UBRG: { n: 'Glint-Eye', o: 'Nephilim, senza bianco',
    t: 'Ti manca il bianco: le regole di gruppo ti stanno strette e lo dici. Segui la curiosità, la voglia e l’istinto dove capita, e hai parecchie storie da raccontare.',
    si: 'Inventare una strada che il regolamento non prevedeva.',
    no: 'Le assemblee di condominio.',
    m: 'Combinazioni assurde e turni caotici. Nemmeno tu sai di preciso come andrà a finire.' },
  WBRG: { n: 'Dune-Brood', o: 'Nephilim, senza blu',
    t: 'Ti manca il blu, e la cosa non ti toglie il sonno. Agisci, difendi i tuoi, pretendi la tua parte; le analisi le lasci a chi ha tempo.',
    si: 'Decidere mentre gli altri stanno ancora guardando il grafico.',
    no: 'Rifai lo stesso errore con più convinzione.',
    m: 'Creature in campo e attacco. Se ti annullano la prima minaccia, giochi la seconda.' },
  WURG: { n: 'Ink-Treader', o: 'Nephilim, senza nero',
    t: 'Ti manca il nero: il tuo interesse è l’ultima voce della lista, e a volte la salti. In quello che fai metti curiosità e calore, e il merito lo dividi volentieri.',
    si: 'Far lavorare insieme persone che non si sarebbero mai cercate.',
    no: 'Chiedere un aumento.',
    m: 'Magie che aiutano tutto il tavolo. In multigiocatore ti lasciano in pace fino alla fine, ed è un errore.' },
  WUBG: { n: 'Witch-Maw', o: 'Nephilim, senza rosso',
    t: 'Ti manca il rosso, quindi le scenate. Valuti, coltivi, proteggi e aspetti. Le emozioni ci sono, ma prima di uscire passano dall’ufficio protocollo.',
    si: 'Mantenere la calma mentre intorno volano i piatti.',
    no: 'Se ce l’hai con qualcuno, lo viene a sapere un anno dopo.',
    m: 'Partite lunghe, una risposta per tutto e un vantaggio messo insieme a cucchiaini.' },

  WUBRG: { n: 'Cinque colori', o: 'Tutti i colori',
    t: 'Ti riconosci in tutti e cinque i colori, contraddizioni comprese. La mattina fai tabelle, la sera segui l’istinto, e chi ti frequenta ha imparato a chiederti che giornata è.',
    si: 'Capire le ragioni di tutti, anche mentre litigano tra loro.',
    no: 'Scegliere il gusto del gelato.',
    m: 'Tramutanti, draghi e una base di mana che costa quanto un’auto usata.' },
};

// Seconda fazione con gli stessi colori. Il suo id è la chiave dei colori seguita da 2 (WU2 = Fatehold).
const GEMELLE = {
  WU: { n: 'Fatehold', o: 'Collegio di Hexhaven',
    t: 'Parti da come dovrebbe andare a finire e torni indietro, un passo alla volta, fino a che cosa fare stamattina. Il futuro ti sembra una faccenda da organizzare.',
    si: 'Accorgerti di un problema due anni prima degli altri.',
    no: 'Se la giornata prende un’altra piega, la vivi come un torto.',
    m: 'Guardi le prime carte del grimorio, le metti in ordine e attacchi quando sai già che cosa pescherai.' },
  UB: { n: 'Theorix', o: 'Collegio di Hexhaven',
    t: 'Ti attirano le domande che gli altri hanno lasciato perdere perché i conti non tornavano. Ci giri intorno per settimane, di solito senza dirlo a nessuno, finché una regola cede.',
    si: 'Trovare la falla in un ragionamento che reggeva da anni.',
    no: 'Quando finalmente lo spieghi, cominci dal passaggio sette.',
    m: 'Riempi il tuo cimitero, conti fino a sette, e da lì le carte fanno cose che prima non facevano.' },
  BR: { n: 'Stingerquill', o: 'Collegio di Hexhaven',
    t: 'Hai la lingua affilata e la usi. Capisci in fretta che cosa brucia a chi ti sta davanti, e l’ultima parola la vuoi tu.',
    si: 'Rispondere sul momento quello che agli altri viene in mente sotto la doccia.',
    no: 'Un paio di volte l’ultima parola è costata un’amicizia.',
    m: 'Ogni magia ne approfitta per fare un danno in faccia. Le partite durano poco, le offese di più.' },
  RG: { n: 'Konstrari', o: 'Collegio di Hexhaven',
    t: 'Pensi con le mani. Se una cosa ti serve la costruisci, più grande del necessario, con il materiale che trovi e senza fare troppi disegni prima.',
    si: 'Far stare in piedi una cosa che sulla carta non reggeva.',
    no: 'Il soggiorno è un’officina da quando ci abiti.',
    m: 'Prima gli artefatti che danno mana, poi i bestioni di legno e pietra. Si attacca con quelli.' },
  WG: { n: 'Vigorbloom', o: 'Collegio di Hexhaven',
    t: 'Ti prendi cura degli altri, che lo abbiano chiesto o no. Hai energie per tre persone, un rimedio per ogni cosa, e un rifiuto per te è soltanto una fase.',
    si: 'Rimettere in piedi qualcuno che si era arreso.',
    no: 'Dopo un po’ i pazienti scappano.',
    m: 'Guadagni punti vita a ogni turno, e le creature ne approfittano per crescere.' },

  WB: { n: 'Silverquill', o: 'Collegio di Strixhaven',
    t: 'Sai che una frase detta al momento giusto sposta più di uno spintone. Scegli le parole con cura, sia quando incoraggi qualcuno sia quando lo smonti.',
    si: 'Vincere una discussione senza alzare la voce.',
    no: 'La battuta cattiva ti viene meglio del complimento.',
    m: 'Creature piccole che crescono a forza di incoraggiamenti, e rimozioni in bella calligrafia.' },
  UR: { n: 'Prismari', o: 'Collegio di Strixhaven',
    t: 'Per te un lavoro ben fatto deve anche farsi guardare. Studi la tecnica a fondo, poi ci metti dentro quello che provi, e quando lo presenti la stanza se ne accorge.',
    si: 'Rendere memorabile anche un compito noioso.',
    no: 'Preferisci consegnare tardi che consegnare qualcosa di normale.',
    m: 'Magie enormi che costano tantissimo. Ne basta una, se arrivi a lanciarla.' },
  BG: { n: 'Witherbloom', o: 'Collegio di Strixhaven',
    t: 'Delle cose vive ti interessano i lati meno fotogenici. Mescoli, provi, assaggi, e accetti che per ottenere qualcosa si debba consumare qualcos’altro.',
    si: 'Trovare un rimedio con quello che c’è in dispensa.',
    no: 'Di certi esperimenti avverti gli altri soltanto dopo.',
    m: 'Punti vita guadagnati, spesi e guadagnati di nuovo. Le creaturine sacrificate non si lamentano.' },
  WR: { n: 'Lorehold', o: 'Collegio di Strixhaven',
    t: 'Per capire il presente vai a vedere chi c’era prima. La storia ti appassiona quando ha facce, litigi e polvere addosso, e la racconti agitando le mani.',
    si: 'Far appassionare qualcuno a un fatto di tre secoli fa.',
    no: 'Riapri discussioni che erano chiuse da anni.',
    m: 'Spiriti, reliquie e carte che tornano dal cimitero per dire ancora la loro.' },
  UG: { n: 'Quandrix', o: 'Collegio di Strixhaven',
    t: 'Vedi schemi dappertutto: nelle felci, nel traffico, nel modo in cui litigano i tuoi parenti. Un problema ti piace di più se crescendo diventa bello da guardare.',
    si: 'Capire dove andrà a finire una cosa quando è ancora minuscola.',
    no: 'Spieghi con una formula quello che bastava indicare col dito.',
    m: 'Raddoppi le terre, raddoppi i segnalini, poi raddoppi di nuovo. Al decimo turno serve una calcolatrice.' },

  WUG: { n: 'Brokers', o: 'Famiglia di New Capenna',
    t: 'Se prendi un impegno lo rispetti, ma prima lo leggi tutto, note comprese. Proteggi chi si affida a te, con garanzie chiare per entrambe le parti.',
    si: 'Trovare la clausola che salva la giornata.',
    no: 'Chiedi una firma anche agli amici.',
    m: 'Segnalini scudo sulle creature, e avvocati al posto dei cavalieri. Per toccarti devono insistere.' },
  WUB: { n: 'Obscura', o: 'Famiglia di New Capenna',
    t: 'Ascolti molto, parli poco e ricordi tutto. Sai che un’informazione cambia valore a seconda di chi la riceve e di quando.',
    si: 'Farti raccontare le cose senza fare domande.',
    no: 'Chi ti confida qualcosa poi ci ripensa la notte.',
    m: 'Peschi, scarti quello che non serve, e intanto che scegli le tue creature crescono.' },
  UBR: { n: 'Maestros', o: 'Famiglia di New Capenna',
    t: 'Hai gusto, memoria lunga e un’idea precisa di come vanno fatte le cose. Quando devi colpire lo fai una volta sola, con eleganza, poi torni a parlare del quadro alla parete.',
    si: 'Far sembrare inevitabile una cosa che preparavi da mesi.',
    no: 'Chi ha cattivo gusto parte già con un punto in meno.',
    m: 'Sacrifichi una creatura e la magia si copia da sola. Due piccioni, un omicidio.' },
  BRG: { n: 'Riveteers', o: 'Famiglia di New Capenna',
    t: 'Lavori sodo, parli chiaro, e i tuoi non si toccano. Le cose sai costruirle, quindi sai anche da che parte si comincia a smontarle.',
    si: 'Tenere insieme una squadra sotto pressione.',
    no: 'In mano tua le cose delicate durano poco.',
    m: 'Creature che entrano di corsa, picchiano e a fine turno lasciano il posto a una carta.' },
  WRG: { n: 'Cabaretti', o: 'Famiglia di New Capenna',
    t: 'Riesci a trasformare un martedì in un’occasione. Conosci tutti, presenti chi non si conosce, e quando arrivi tu qualcuno alza la musica.',
    si: 'Riempire una stanza con tre telefonate.',
    no: 'Una serata senza programmi ti mette in agitazione.',
    m: 'Tante creature. Ogni nuovo arrivo dà qualcosa in più a quelle già in campo.' },

  WBG: { n: 'Indatha', o: 'Regione di Ikoria',
    t: 'Fra i tuoi tre colori comanda il nero. Vuoi bene alla tua gente, ma sai anche di che cosa ha paura, e scendi volentieri dove gli altri si fermano.',
    si: 'Ragionare con calma in una situazione da incubo.',
    no: 'A chi proteggi non sempre dici da che cosa.',
    m: 'Incubi, paludi e una bestia mutata che dal cimitero si riporta dietro tutte le altre.' },
  WUR: { n: 'Raugrin', o: 'Regione di Ikoria',
    t: 'Fra i tuoi tre colori comanda il rosso. Hai metodo e buone intenzioni, però l’entusiasmo parte per primo, e il piano lo completi mentre corri.',
    si: 'Prendere la decisione giusta in tre secondi.',
    no: 'I dettagli ti vengono in mente a cose avviate.',
    m: 'Cicli le carte finché trovi quelle giuste, poi le lanci tutte nello stesso turno.' },
  UBG: { n: 'Zagoth', o: 'Regione di Ikoria',
    t: 'Fra i tuoi tre colori comanda il verde. Curiosità e ambizione ti servono a nutrire qualcosa di vivo, che cresca a modo suo e che duri.',
    si: 'Dare a un’idea il tempo di diventare enorme.',
    no: 'Quando è diventata enorme, non sai più come fermarla.',
    m: 'Una bestia che muta a ogni turno. Se la eliminano, torna dal cimitero e riprende da dove era rimasta.' },
  WBR: { n: 'Savai', o: 'Regione di Ikoria',
    t: 'Fra i tuoi tre colori comanda il bianco. Hai artigli e temperamento, ma li metti al servizio del branco, e un limite che hai fissato non lo superi.',
    si: 'Usare la forza quanto basta.',
    no: 'Chi sta fuori dal branco deve guadagnarsi ogni parola.',
    m: 'Felini veloci, e punti vita recuperati a ogni colpo. La creatura più grossa del tavolo di solito è la tua.' },
  URG: { n: 'Ketria', o: 'Regione di Ikoria',
    t: 'Fra i tuoi tre colori comanda il blu. La natura ti piace soprattutto quando fa cose che non sai spiegare, e ci torni ogni giorno finché non le hai capite.',
    si: 'Notare lo schema in mezzo alla confusione.',
    no: 'Davanti a un tramonto prendi appunti.',
    m: 'Elementali e mutazioni a catena: ogni volta che la creatura cambia, succede qualcosa.' },
};

// Nei cunei decide il colore più forte: il primo porta a Tarkir, il secondo a Ikoria.
const DOMINANTI = { WBG: 'WB', WUR: 'UR', UBG: 'BG', WBR: 'RW', URG: 'GU' };

// Domande che scelgono tra le due fazioni: uno = COMBINAZIONI, due = GEMELLE. Tre varianti per ciascuna.
// Per i cunei è lo spareggio, e compare solo se i due colori decisivi hanno gli stessi punti.
// Variante: [situazione, uno, due].
const FINALI = Object.fromEntries(Object.entries({
  WU: [
    ['Un errore grave non deve ripetersi.', 'Scrivo una regola chiara e la faccio rispettare.', 'Decido come dovrà andare fra dieci anni, e da lì ricavo che cosa fare oggi.'],
    ['Ti affidano una scuola da rimettere in piedi.', 'Comincio dal regolamento e dagli orari.', 'Comincio da che cosa dovranno saper fare gli studenti fra vent’anni.'],
    ['Due persone ti chiedono di risolvere la loro lite.', 'Cerco la norma che vale per entrambe.', 'Cerco la soluzione che reggerà più a lungo.'],
  ],
  UB: [
    ['Hai accesso a un archivio che nessuno consulta.', 'Cerco che cosa nascondono le persone.', 'Cerco le teorie che tutti davano per impossibili.'],
    ['Puoi fare una sola domanda e avere la verità.', 'Chiedo il segreto di qualcuno.', 'Chiedo che cosa c’era prima dell’inizio di tutto.'],
    ['Trovi una porta che sulla pianta dell’edificio non c’è.', 'Voglio sapere chi la usa.', 'Voglio sapere come può esistere.'],
  ],
  BR: [
    ['Qualcuno ti prende in giro davanti a tutti.', 'Rido più forte e trasformo la serata in uno spettacolo.', 'Rispondo con una frase che ricorderà per anni.'],
    ['Devi svegliare una sala che si annoia.', 'Faccio un numero che nessuno farebbe.', 'Prendo di mira la prima fila, a parole.'],
    ['Hai litigato e te ne stai andando.', 'Esco facendo più rumore possibile.', 'Mi fermo sulla porta e dico l’ultima cosa.'],
  ],
  RG: [
    ['In fondo al prato c’è un vecchio capanno pericolante.', 'Lo butto giù a mano.', 'Con quel legno ci costruisco qualcosa di enorme.'],
    ['Ha nevicato tutta la notte.', 'Battaglia a palle di neve.', 'Un pupazzo di tre metri.'],
    ['Ti mettono in mano un martello.', 'Cerco qualcosa da demolire.', 'Cerco dei chiodi.'],
  ],
  WG: [
    ['Una persona a cui vuoi bene sta male e rifiuta ogni aiuto.', 'Le resto accanto, senza insistere.', 'La aiuto lo stesso. Mi ringrazierà.'],
    ['Trovi un uccellino caduto dal nido.', 'Lo metto al riparo e aspetto che torni la madre.', 'Lo porto a casa e lo curo io.'],
    ['Un amico giura che se la cava benissimo da solo.', 'Gli ricordo che da me la porta è aperta.', 'Mi presento a casa sua con la spesa.'],
  ],
  WB: [
    ['Vuoi che una tua proposta venga approvata.', 'Mi assicuro che chi vota mi debba un favore.', 'Preparo un discorso a cui è difficile dire di no.'],
    ['Il ristorante è pieno e tu vuoi un tavolo.', 'Faccio il nome della persona giusta.', 'Parlo con chi sta all’ingresso finché si convince.'],
    ['Qualcuno ti deve dei soldi e continua a rimandare.', 'Aggiorno il conto, interessi compresi.', 'Gli scrivo due righe che lo faranno vergognare.'],
  ],
  UR: [
    ['Hai passato la notte in bianco su un progetto tuo.', 'Volevo vedere se funzionava.', 'Volevo che si capisse che cosa provavo.'],
    ['Hai fili, lampadine e un pomeriggio libero.', 'Costruisco un aggeggio e vedo che cosa fa.', 'Riempio la stanza di luci e invito qualcuno a guardare.'],
    ['Un tuo esperimento finisce in una nuvola di fumo colorato.', 'Rivedo i calcoli e lo rifaccio.', 'Bellissimo. Lo rifaccio uguale, davanti a un pubblico.'],
  ],
  BG: [
    ['Nel bosco trovi un fungo mai visto.', 'Guardo su che cosa sta crescendo.', 'Lo raccolgo. Può essere una cura, o un veleno.'],
    ['In fondo al frigo c’è un barattolo dimenticato da mesi.', 'Finisce nel compost. Lì sarà utile.', 'Lo apro e prendo nota di che cosa è diventato.'],
    ['Nel bosco è caduto un albero enorme.', 'Lo lascio lì. Nutrirà tutto quello che ha intorno.', 'Corteccia e radici mi servono. Ne prendo un po’.'],
  ],
  WR: [
    ['Passi accanto a un monumento con dei nomi che nessuno ricorda.', 'Penso a chi oggi ha bisogno che qualcuno si batta.', 'Voglio sapere chi erano e che cosa hanno fatto.'],
    ['Ti regalano una spada antica.', 'Imparo a usarla.', 'Cerco di scoprire di chi era.'],
    ['In un vecchio libro leggi di un’ingiustizia mai riparata.', 'Cerco dove succede ancora, e mi do da fare.', 'Cerco i documenti, per raccontarla com’è andata.'],
  ],
  UG: [
    ['Ti fermi a osservare una chiocciola.', 'Penso a come si potrebbe migliorare.', 'Penso alla formula della sua spirale.'],
    ['Ti regalano una pianta rara.', 'Provo a incrociarla con un’altra.', 'Misuro quanto cresce ogni giorno.'],
    ['Guardi un banco di pesci che gira tutto insieme.', 'Mi chiedo che cosa farebbero con le zampe.', 'Mi chiedo che regola seguono per non scontrarsi.'],
  ],

  WUG: [
    ['Qualcuno ti chiede protezione.', 'Ha la mia parola.', 'Volentieri. Mettiamolo per iscritto.'],
    ['Un amico ti presta la sua casa al mare.', 'Gliela lascio meglio di come l’ho trovata.', 'Prima ci accordiamo su chi paga se si rompe qualcosa.'],
    ['Per strada qualcuno viene trattato ingiustamente.', 'Mi metto in mezzo.', 'Prendo nota di tutto. Servirà un testimone.'],
  ],
  WUB: [
    ['Scopri una cosa che nessun altro sa.', 'La uso per perfezionare il mio lavoro.', 'Aspetto il momento in cui varrà di più.'],
    ['Ti accorgi di avere un talento raro.', 'Lo affino finché non ha più difetti.', 'Ne faccio sapere in giro solo quanto basta.'],
    ['Per errore ti consegnano una lettera destinata a un’altra persona.', 'La restituisco e torno a quello che stavo facendo.', 'La restituisco, ma il nome del mittente me lo ricordo.'],
  ],
  UBR: [
    ['C’è qualcuno più avanti di te, e vuoi il sorpasso.', 'Con ogni mezzo, anche se non sarà un bello spettacolo.', 'Con stile, altrimenti non vale la pena.'],
    ['Devi chiudere i conti con qualcuno.', 'Subito, con quello che ho sottomano.', 'Quando sarà il momento, e con un certo gusto.'],
    ['Arredi la stanza dove lavori.', 'Quello che serve, ammucchiato dove serve.', 'Pochi pezzi, scelti uno per uno.'],
  ],
  BRG: [
    ['Ti portano via una cosa tua.', 'Vado a riprendermela, subito.', 'Chiamo la squadra e ci andiamo insieme.'],
    ['Un masso blocca la strada.', 'Mi arrampico e vado avanti.', 'Raduno un po’ di gente e lo spostiamo.'],
    ['Hai vinto una gara durissima.', 'La vittoria è mia, e me la godo.', 'Offro da bere a chi mi ha dato una mano.'],
  ],
  WRG: [
    ['Hai davanti una giornata perfetta.', 'La passo all’aperto, lontano da tutto.', 'Organizzo una festa e chiamo gente.'],
    ['È l’ultima sera di vacanza.', 'Guardo le stelle da un prato.', 'Vado dove c’è musica.'],
    ['È il tuo compleanno.', 'Una camminata con le persone di sempre.', 'Una serata di cui si parlerà per mesi.'],
  ],

  WBG: [
    ['Puoi difendere la tua squadra o assicurarti il posto di chi decide.', 'La squadra. Al posto penserò dopo.', 'Il posto. Da lì potrò fare molto di più.'],
    ['Le provviste non bastano per tutti.', 'Si divide in parti uguali lo stesso.', 'Prima chi può andare a cercarne altre.'],
    ['Scopri che un tuo antenato aveva fatto una cosa terribile.', 'Cerco di rimediare a nome della famiglia.', 'Voglio capire come ci era riuscito.'],
  ],
  WUR: [
    ['Ti viene una grande idea alle due di notte.', 'La scrivo bene, e domani la controllo.', 'Mi alzo e comincio.'],
    ['Stai per tuffarti da uno scoglio.', 'Prima guardo quanto è profondo.', 'Se ci penso troppo non mi tuffo più.'],
    ['Una discussione si scalda.', 'Rallento e cerco l’argomento giusto.', 'Mi scaldo anch’io. È lì che escono le cose vere.'],
  ],
  UBG: [
    ['Erediti un terreno abbandonato.', 'Calcolo quanto può rendere.', 'Lo lascio crescere e vedo che cosa ne esce.'],
    ['Nel bosco scopri una sorgente nascosta.', 'Per ora non lo dico a nessuno. Può servirmi.', 'Ci torno ogni anno, a vedere come cambia.'],
    ['Un animale selvatico comincia a fidarsi di te.', 'Gli insegno a fare qualcosa di utile.', 'Lo lascio venire quando vuole.'],
  ],
  WBR: [
    ['Un amico si è messo nei guai per colpa sua.', 'Parto subito, le spiegazioni dopo.', 'Lo aiuto, ma prima mi dice la verità.'],
    ['La tua squadra sta perdendo.', 'Tutti all’attacco.', 'Si torna in posizione e si gioca con ordine.'],
    ['Qualcuno insulta una persona a cui vuoi bene.', 'Scatto senza pensarci.', 'Mi metto davanti e pretendo delle scuse.'],
  ],
  URG: [
    ['Trovi un sentiero che sulla mappa non c’è.', 'Lo seguo.', 'Lo aggiungo alla mappa, poi lo seguo.'],
    ['Di notte, in tenda, senti un verso che non conosci.', 'Resto in ascolto, al buio.', 'Lo registro, per scoprire che animale è.'],
    ['Arrivi in cima a una montagna.', 'Mi siedo e respiro.', 'Cerco di riconoscere le cime intorno.'],
  ],
}).map(([k, varianti]) => [k, varianti.map(([s, uno, due]) => ({ s, uno, due }))]));

// Che cosa hanno in comune le due fazioni e che cosa le separa.
const CONFRONTI = {
  WU: 'Entrambi vogliono un mondo ordinato. Azorius lo ottiene con le leggi di oggi, Fatehold sceglie il futuro migliore e piega il presente perché ci arrivi.',
  UB: 'In comune hanno il gusto per ciò che è nascosto. A Dimir interessano i segreti delle persone, a Theorix quelli della realtà, compresa la matematica che non dovrebbe funzionare.',
  BR: 'Entrambi vanno a toccare dove fa male. Rakdos lo fa per lo spettacolo, Stingerquill per avere l’ultima parola.',
  RG: 'Hanno la stessa forza e la stessa insofferenza per le cose delicate. Gruul la usa per buttare giù, Konstrari per costruire bestioni da mandare avanti.',
  WG: 'Per entrambi la vita degli altri viene prima di tutto. Selesnya offre un posto nella comunità e aspetta, Vigorbloom cura anche chi ha detto di no.',
  WB: 'Entrambi sanno ottenere dagli altri quello che vogliono. Orzhov usa debiti e gerarchie, Silverquill trova le parole giuste.',
  UR: 'Idee e passione ci sono in entrambi. Izzet vuole scoprire se una cosa funziona, Prismari vuole che esprima qualcosa.',
  BG: 'Per entrambi vita e morte fanno parte dello stesso giro. Golgari si fida del ciclo e lo lascia lavorare, Witherbloom lo studia e ne ricava pozioni.',
  WR: 'In comune hanno le convinzioni forti. Boros le porta in battaglia adesso, Lorehold le cerca nelle vite di chi è venuto prima.',
  UG: 'Entrambi osservano come crescono le cose. Simic ci mette le mani per migliorarle, Quandrix cerca la formula che c’è sotto.',
  WUG: 'Per entrambi proteggere gli altri è un dovere. A Bant basta l’onore, i Brokers preferiscono un contratto.',
  WUB: 'Controllo e conoscenza contano per entrambi. Esper li usa per perfezionare le proprie opere, Obscura per sapere una cosa in più degli altri al momento buono.',
  UBR: 'Entrambi arrivano dove vogliono senza troppi scrupoli. Grixis bada al risultato, per i Maestros conta anche il modo.',
  BRG: 'Con entrambi è meglio non litigare. Jund se la cava per conto suo, come un predatore, i Riveteers si muovono in squadra.',
  WRG: 'Entrambi vivono di entusiasmo. Naya lo trova nella natura, lontano dal rumore, i Cabaretti in mezzo alla gente.',
  WBG: 'Entrambi resistono a lungo. In Abzan comanda il bianco, e si resiste per la famiglia. In Indatha comanda il nero, e si fa quello che serve per sopravvivere.',
  WUR: 'Disciplina e slancio ci sono in entrambi. In Jeskai comanda il blu, e lo slancio aspetta il momento giusto. In Raugrin comanda il rosso, e il momento giusto è adesso.',
  UBG: 'Entrambi accumulano. In Sultai comanda il nero, e ogni risorsa ha uno scopo. In Zagoth comanda il verde, e alle cose si lascia il tempo di crescere.',
  WBR: 'Entrambi combattono per la propria gente. In Mardu comanda il rosso, e si parte subito. In Savai comanda il bianco, e prima vengono i limiti da rispettare.',
  URG: 'La natura attira entrambi. In Temur comanda il verde, e la natura si vive. In Ketria comanda il blu, e la natura si studia.',
};

const LUOGHI = {
  'Gilda di Ravnica': 'a Ravnica', 'Collegio di Strixhaven': 'a Strixhaven', 'Collegio di Hexhaven': 'a Hexhaven',
  'Frammento di Alara': 'su Alara', 'Famiglia di New Capenna': 'a New Capenna',
  'Clan di Tarkir': 'su Tarkir', 'Regione di Ikoria': 'su Ikoria',
};

const GRUPPI = [
  { t: 'Un colore', k: ['W', 'U', 'B', 'R', 'G'] },
  { t: 'Due colori: le gilde di Ravnica', k: ['WU', 'UB', 'BR', 'RG', 'WG', 'WB', 'UR', 'BG', 'WR', 'UG'] },
  { t: 'Due colori nemici: i collegi di Strixhaven', k: ['WB2', 'UR2', 'BG2', 'WR2', 'UG2'] },
  { t: 'Due colori alleati: i collegi di Hexhaven', k: ['WU2', 'UB2', 'BR2', 'RG2', 'WG2'] },
  { t: 'Tre colori: i frammenti di Alara', k: ['WUG', 'WUB', 'UBR', 'BRG', 'WRG'] },
  { t: 'Tre colori: le famiglie di New Capenna', k: ['WUG2', 'WUB2', 'UBR2', 'BRG2', 'WRG2'] },
  { t: 'Tre colori: i clan di Tarkir', k: ['WBG', 'WUR', 'UBG', 'WBR', 'URG'] },
  { t: 'Tre colori: le regioni di Ikoria', k: ['WBG2', 'WUR2', 'UBG2', 'WBR2', 'URG2'] },
  { t: 'Quattro colori: i Nephilim', k: ['WUBR', 'UBRG', 'WBRG', 'WURG', 'WUBG'] },
  { t: 'Tutti e nessuno', k: ['WUBRG', 'C'] },
];

const coloriDi = id => id.replace('2', '');
const fazione = id => (id.endsWith('2') ? GEMELLE : COMBINAZIONI)[coloriDi(id)];
const gemella = id => !GEMELLE[coloriDi(id)] ? null : id.endsWith('2') ? coloriDi(id) : id + '2';

/* ---------- pesca ---------- */

const mescola = lista => {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
};

// Pesca fra le varianti non ancora viste. Quando sono finite ricomincia, escludendo solo l'ultima uscita.
// viste è un Set di id in ordine di uscita, e viene aggiornato.
function pesca(ids, viste) {
  let libere = ids.filter(id => !viste.has(id));
  if (!libere.length) {
    const ultima = [...viste].filter(id => ids.includes(id)).at(-1);
    ids.forEach(id => viste.delete(id));
    viste.add(ultima);
    libere = ids.filter(id => id !== ultima);
  }
  const id = mescola(libere)[0];
  viste.add(id);
  return id;
}

// Un test: una variante per ognuno dei 25 aspetti. Cinque giri con tutti i colori, mai due volte lo stesso
// di fila. In ogni colore la risposta che lo esprime sta sopra due o tre volte su cinque.
function creaProva(viste) {
  const mazzi = {};
  for (const c of ORDINE) {
    const lati = mescola(['si', 'si', 'no', 'no', Math.random() < .5 ? 'si' : 'no']);
    mazzi[c] = mescola(RISERVA[c].map(({ varianti }, a) =>
      ({ id: pesca(varianti.map((_, v) => `${c}${a}${v}`), viste), alto: lati[a] })));
  }
  const prova = [];
  while (prova.length < QUANTE) {
    const giro = mescola(ORDINE);
    if (prova.length && giro[0] === prova.at(-1).id[0]) continue;
    giro.forEach(c => prova.push(mazzi[c].pop()));
  }
  return prova;
}

function pescaFinale(chiave, viste) {
  const id = pesca(FINALI[chiave].map((_, v) => `${chiave}:${v}`), viste);
  return { id, alto: Math.random() < .5 ? 'uno' : 'due' };
}
const domandaDi = id => { const [chiave, v] = id.split(':'); return FINALI[chiave]?.[v]; };

/* ---------- punteggio ---------- */

// risposte: per ogni situazione della prova +3, +1, -1, -3 (positivo = esprime il colore)
function calcola(prova, risposte) {
  const punti = { W: 0, U: 0, B: 0, R: 0, G: 0 };
  prova.forEach(({ id }, i) => { punti[SITUAZIONI[id].c] += risposte[i]; });
  const chiave = [...ORDINE].filter(c => punti[c] > 0).join('') || 'C';
  return { punti, chiave };
}

// Risultato completo. id resta null finché manca la risposta finale ('uno' o 'due').
function esamina(prova, risposte, finale) {
  const esito = calcola(prova, risposte);
  const { punti, chiave } = esito;
  if (!GEMELLE[chiave]) return { ...esito, id: chiave };
  if (DOMINANTI[chiave]) {
    const [a, b] = DOMINANTI[chiave];
    if (punti[a] !== punti[b]) return { ...esito, id: punti[a] > punti[b] ? chiave : chiave + '2', dominante: true };
  }
  return { ...esito, id: finale === 'uno' ? chiave : finale === 'due' ? chiave + '2' : null };
}

// Le combinazioni a un colore di distanza, dalla più vicina: al massimo tre, e almeno una.
// risposta è l'indice, nella prova, della situazione che ha pesato di più nel verso in cui sta il colore.
function alternative({ punti, chiave }, prova, risposte) {
  return [...ORDINE]
    .sort((a, b) => Math.abs(punti[a]) - Math.abs(punti[b]))
    .filter((c, i) => i === 0 || (i < 3 && Math.abs(punti[c]) <= 5))
    .map(c => {
      const verso = Math.sign(punti[c]);
      const pesate = prova.map((q, i) => i).filter(i => SITUAZIONI[prova[i].id].c === c)
        .sort((a, b) => (risposte[b] - risposte[a]) * verso);
      return {
        colore: c, dentro: verso > 0, risposta: pesate[0],
        chiave: [...ORDINE].filter(x => (x === c ? verso < 0 : chiave.includes(x))).join('') || 'C',
      };
    });
}

if (typeof module !== 'undefined') {
  module.exports = { VERSIONE, ORDINE, COLORI, RISERVA, SITUAZIONI, QUANTE, PRIMA_PROVA, COMBINAZIONI, GEMELLE, DOMINANTI, FINALI, CONFRONTI, LUOGHI, GRUPPI,
    coloriDi, fazione, gemella, pesca, creaProva, pescaFinale, domandaDi, calcola, esamina, alternative };
}
