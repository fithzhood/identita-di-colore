# DESIGN.md: Identità di colore

## Soggetto e persone
Giocatori di Magic e amici trascinati al tavolo, sul telefono, quattro minuti tra una partita e l'altra.
Devono riconoscersi nel risultato e volerlo confrontare con quello degli altri.

## Punteggio
Ogni colore è una domanda a sé: "ce l'hai o no?". Cinque sì/no danno 2^5 = 32 combinazioni.
- 25 situazioni, 5 per colore. Una risposta esprime il colore, l'altra la sua assenza.
- Ogni colore ha 5 aspetti (es. bianco: parola data, regole, imparzialità, ordine nel gruppo, gruppo prima
  di sé). Ogni aspetto ha 4 varianti intercambiabili: il test ne pesca una per aspetto, quindi misura
  sempre le stesse 25 cose. 100 situazioni in tutto, più 3 domande finali per ognuna delle 20 coppie di fazioni.
- Ordine e posizione delle risposte cambiano a ogni test. Mai due situazioni di fila sullo stesso colore.
- Le varianti già viste si evitano finché non sono finite: quattro test di fila senza ripetizioni.
- Ogni risposta vale ±1 (Più questa) o ±3 (Senza dubbio). Cinque numeri dispari fanno sempre
  una somma dispari: lo zero non esce mai, quindi non servono spareggi.
- Somma positiva: il colore è nell'identità. A caso, ogni combinazione esce 1 volta su 32.
- Le due risposte devono essere ugualmente rispettabili, altrimenti la domanda non misura niente.

## Dalla combinazione alla fazione (52 risultati)
Coppie e terzetti hanno due fazioni con gli stessi colori: COMBINAZIONI e GEMELLE (id con il 2 finale).
- Coppie (gilda o collegio) e frammenti (Alara o New Capenna): una domanda finale su misura.
- Cunei: decide il più forte fra due colori. Tarkir ha al centro un alleato, Ikoria il nemico comune.
  A parità di punti compare una domanda di spareggio fra quei due colori.
- Cambiare una risposta precedente azzera la domanda finale.
- Il risultato spiega sé stesso: perché questa fazione e non la gemella (risposta o colore decisivo),
  e fino a tre alternative a un colore di distanza, ognuna con la risposta che ha pesato di più.

## Colori
- Cuoio #2A1C14: fondo, dal marrone del dorso delle carte
- Cuoio chiaro #3B291E: superfici
- Pergamena #EBDDCB: testo. Pergamena spenta #BFA994: testo secondario
- Oro #D6A84F: azioni. In Magic l'oro è la cornice delle carte multicolore
- I cinque mana (bianco, blu, nero, rosso, verde): solo per indicare quel colore, mai per decorare

## Tipografia
Alegreya per nomi e situazioni (calligrafico, da libro di ambientazione), Alegreya Sans per comandi e testo.

## Dettaglio caratterizzante
Il sigillo: il pentagono del dorso delle carte con accesi i colori della combinazione, uniti da linee.
Lati = colori alleati, diagonali = colori nemici. Ognuna delle 32 combinazioni ha il suo, condiviso dalle fazioni gemelle.

## Glossario
combinazione (i colori), fazione (gilda, collegio, clan...), risultato, situazione, domanda finale, test.
Termini di gioco nella traduzione italiana ufficiale: pedine, segnalini, grimorio, stappare.

## Tono
"Tu", senza aggettivi che assegnino un genere a chi legge. Ironia ammessa nei profili, non nei comandi.

## Stati
Inizio (nuovo, test a metà, manca la finale, risultato già ottenuto), situazione, domanda finale, risultato, elenco, scheda singola,
collegamento a una combinazione inesistente (torna all'elenco).

## Versione
VERSIONE in identita-di-colore-dati.js, uguale ai ?v= della pagina (prova.js lo controlla). Compare all'inizio.
