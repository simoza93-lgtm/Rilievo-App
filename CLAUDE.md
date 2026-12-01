# Rilievo sopralluogo — istruzioni per Claude

App per i rilievi sul campo dello studio tecnico di Simone (geometra, Tortoreto, studio di 2 persone).
Si usa sul tablet Xiaomi Pad 8, con la penna o il dito, installata come PWA da GitHub Pages:
https://simoza93-lgtm.github.io/Rilievo-App/

Simone non è un programmatore. Parla e scrivi sempre in **italiano semplice**, con parole da cantiere e da
studio tecnico, non da informatico. Misure sempre in **metri con due decimali** (es. 1,20 m).

## Come lavorare con Simone

- **Usa sempre la skill `ponytail`** (in `.claude/skills/ponytail/`, livello `full`) quando scrivi o modifichi l'app: la modifica più piccola che risolve davvero il problema, niente funzioni in più. Non vale per le regole di questo file: prove, `REGISTRO.md`, italiano semplice e le regole del rilievo restano obbligatorie. Niente livello `ultra`.
- **Usa sempre `graphify`** (`.claude/skills/graphify/`): per le domande sul codice prima `graphify query "..."`, poi i file; dopo ogni modifica `npm run grafo`. Se il comando manca (sessione nuova): `uv tool install graphifyy`.
- Prima di un lavoro grande fai **tutte le domande insieme, all'inizio**. Poi lavora a tappe e fagli vedere
  il risultato a ogni tappa.
- Quando fa domande («si può fare…?», «conviene…?») cerca online prima di rispondere e cita le fonti.
- Bug trovati sul campo: rifai il caso con una prova in `test/`, correggi e verifica che la prova passi.
- A fine lavoro: lancia le prove, fai il commit con un messaggio in italiano e il push su `main`
  (GitHub Pages pubblica da `main`, cartella principale). Dopo il push l'app sul tablet si aggiorna
  riaprendola con internet attivo.
- Annota ogni modifica in `REGISTRO.md` (in cima, con la data): cosa cambia per chi usa l'app e i valori nuovi.
  Il registro storico fino al 9 novembre 2026 è qui: https://claude.ai/artifact/KUbyUVj8aMznhWUcgayYdo

## File

- `index.html` — **tutta l'app** in un solo file (HTML, CSS e JavaScript, senza build). L'unica libreria, incollata dentro, è polygon-clipping 0.15.7 (MIT):
  serve solo quando nel piano c'è un muro obliquo (ambienti e contorni a poligoni); i rilievi tutti dritti usano la griglia.
  Contiene anche il collegamento al manifest e la registrazione del service worker (attiva solo in https o localhost).
- `sw.js` — service worker: l'app funziona anche offline. Per la pagina usa `fetch(..., {cache:'no-cache'})`,
  quindi un nuovo `index.html` arriva da solo. Cambia `CACHE` (oggi `rilievo-v2`) solo se cambiano icone o manifest.
- `manifest.webmanifest`, `icons/` — installazione come app (nome «Rilievo sopralluogo», colore #1f5fbf).
- `_config.yml`, `.nojekyll` — impostazioni di GitHub Pages.
- `test/` — prove automatiche (vedi sotto).

## Pagine dell'app

L'app si apre sul menu (`tab = 'home'`). Da lì: `prj` (pagina del rilievo), `nuovo`, `cfg` (ingranaggio). Dal rilievo: `pianta` (disegno),
`calc`, `foto`, `set` (dati del rilievo). `vai(tab)` cambia pagina, `GENITORE` dice dove porta «indietro» (anche il tasto di Android).
Le prove che lavorano sul disegno, dopo `reload()`, fanno `tab = 'pianta'; render();`. La prova del menu è `test/home.js`. Quella di «Esporta»/«Importa» è `test/pacchetto.js`: la scheda del pacchetto usa solo le regole CSS di stampa che cominciano con `#scheda`. La posizione del sopralluogo si prova con `test/posizione.js` (servizio finto).

## Prove automatiche

    npm install
    npx playwright install chromium
    npm test                      # tutte le prove (2-3 minuti)
    node test/run.js p1 rot       # solo alcune

Ogni prova apre `index.html` in Chromium, fa delle azioni e stampa dei risultati. `test/run.js` confronta
l'uscita con `test/attesi/<nome>.txt`; gli id casuali vengono normalizzati. Immagini e script di prova
finiscono in `test/out/` (non va nel repository).

- **Prima di ogni commit tutte le prove devono risultare «ok».**
- Se una prova cambia perché il comportamento è cambiato **di proposito**, controlla la differenza, spiegala
  a Simone e solo dopo aggiorna gli attesi con `node test/run.js --aggiorna <nome>`.
- Per ogni funzione nuova o bug corretto aggiungi una prova nuova (copia lo schema di `split.js` o `apfit.js`).
- Le prove `shot35`–`shot41` riguardano le scale, `p1`–`p5` le parziali, `ang*` gli angoli disegnati in due
  tratti, `balc*` i balconi e i parapetti a filo, `rot` la rotazione della vista, `mano` le note a mano, `orto` le linee a mano raddrizzate (si agganciano alle altre linee come «Linea», `inkDritta`; i tratti a mano libera no, scelta di Simone),
  `scp` le parziali delle scale, `split*` i muri divisi, `incrocio` i tramezzi attaccati a un incrocio, `nodi` gli incroci doppi, `linea` la posizione dei muri dritti, `spessore` i muri resi di un altro spessore, `incassata` le finestre incassate, `linee` Linea e Costruzione, `paral` la Parallela, `taglia` Taglia ed Estendi, `obliqui` i muri obliqui, `gradini` i tratti obliqui senza gradini, `diagonali` diagonali, rientro e fuori squadra, `apobl` porte e finestre sui muri obliqui, `scrobl` le quote allineate dei muri obliqui nello script, `porte` i tipi di porta e i pannelli Porte/Finestre, `scalepan` il pannello Scale, `scasc` la scala attorno all'ascensore, `lift` l'ascensore da solo, `scalegr` i gradini ritoccati a mano, `layer` i layer (acceso, spento, bloccato), `apfit` le aperture che non entrano nel muro, `inclina` la diagonale sistemata inclinando un muro, `pianer` rampe di larghezza diversa e pianerottoli su misura, `sagoma` la sagoma di un altro piano e l'allineamento dei piani, `scheda` e `scheda2` la scheda del rilievo (dati catastali, intestazione, pagine A4 con piante, tabelle di ambienti e aperture, note e foto), `solai` il solaio di calpestio dei piani e l'altezza di tutti i vani, `dxf` l'importazione di un DXF (layer, unità, muri e tramezzi riconosciuti, porte, finestre, porte-finestre e varchi, rilievo nuovo senza misure; file inventato `test/casa-finta.dxf`), `dxf2` le correzioni dell'importazione (nomi dei layer, più piante nello stesso file, avvisi, velocità, scale di righe), `grafica` la grafica «muri neri» scelta dalle Impostazioni (preferenza `rilievo-pstile`; non entra nella scheda), `totali` il totale del lato sui muri con vani, `quotefuori` niente quota esterna sui muri interni e quote esterne a 1 m (`quoteFuori`, `fc.interno`), e facciata spezzata da una ringhiera: allineata e con totale esterno scrivibile (`runIntero`, `pl.fx`), `eliminaambiente` il tasto «Elimina ambiente» (`muriSoli`: solo i muri non in comune con altre stanze), `zoom` la lente sul disegno che apre lo slider dello zoom (`tastoZoom`, `#zrange`), `allinealinee` gli allineamenti dei muri anche con Linea e Costruzione (`lnTira`, `track`), `piani` il tasto dei piani in basso a sinistra (`apriPiani`, `aggiungiPiano`: `R.piani` è in ordine dal basso), `pilastro` il pilastro pieno (`pl.pil`, `pilBox`, `pilLato`).

## Regole del rilievo (non cambiarle senza chiedere)

- **Lo schizzo dà solo la forma**: quali muri, come sono collegati, da che parte stanno. Le lunghezze disegnate
  non diventano mai numeri: i numeri vengono solo dalle misure scritte.
- **Le misure interne comandano** sempre su quelle esterne; le esterne servono solo da verifica
  (avviso «Verifica esterna»).
- Le misure già inserite restano bloccate nell'ordine di inserimento; una nuova misura che non torna con le
  precedenti non sposta niente e compare in rosso «NON APPLICATA».
- Tolleranza perché una misura «torni»: **0,03 m** (`TOL`); sotto è fuori squadra accettato.
- Sui lati interni con porte o finestre si scrivono le **parziali** (spigolo → vano → vano → spigolo) e, in pianta,
  anche il **totale del lato** (tratto `tot` di `measItems`, misura `r:`); nello script il totale va solo se messo con «Quota». Una scala accostata a un lato lo divide allo stesso modo.
- Posizione e larghezza di un'apertura appena posata sono **proposte** (`ap.dp`, `ap.lp`) finché non si
  scrivono le misure; le proposte possono essere spostate dall'app, le misure no.
- Spessori predefiniti: perimetrali 0,30 m, tramezzi 0,10 m.

## Regole dello script AutoCAD (.scr per AutoCAD LT 2022, niente AutoLISP, niente DXF)

- Unità metri, stampa 1:100. Layer `PLAN_MURI_PERIM` (colore 7, 0,30), `PLAN_MURI_INT` (colore 2, 0,13),
  `PLAN_INFISSI_TESTI` (colore 1, 0,05). Stile di testo e di quota `STUDIO` (Arial).
- Quote: testo 0,17, freccia 0,13, offset testo 0,09, estensione 0,18 e 0,06, linee di estensione soppresse,
  2 decimali. Parziali a 0,40 m dentro l'ambiente; quote esterne d'ingombro a 1,00 m.
- Infissi: finestra = due linee sui fili + linee a 0,125 verso il centro; porta-finestra = linea esterna,
  linea centrale, offset 0,125 e linea perpendicolare lunga 1,00 a metà vano; ingresso = linea esterna +
  triangolo d'entrata; porta = anta 0,06 e arco a 90°, girate come in pianta (opzione nelle Impostazioni).
- Scale: oltre 1,40 m dal pavimento tratteggiate; numeri dei gradini solo nello schizzo, mai nello script.
- In chiusura lo script riattiva gli osnap dello studio (OSMODE 1703, AUTOSNAP 63).

## Come è fatto il codice (in `index.html`)

Lo stato è nell'oggetto `R` (il rilievo, con `R.piani`) e `ui` (la vista). `piano()` è il piano aperto.
Muri `pl.walls` (nodi `a`/`b`, `tipo` P/T/X, `sp`, `filo`, aperture `ap`), nodi `pl.nodes`, scale
`pl.stairs`, quote libere `pl.dims`, note `pl.notes`, note a mano `pl.ink`, Nord `pl.nord`, sfondo `pl.bg`.
Tutti i muri sono orizzontali o verticali (le coordinate del mondo hanno la y verso l'alto).

- `topo(pl)` — collegamenti tra muri, spostamento dei muri a filo (`offs`), estensioni agli spigoli (`da`/`db`).
- `runsOf(pl, T)` — i «lati»: file di muri allineati misurate da un muro all'altro, per ciascuna faccia.
- `solve(pl, ext)` — minimi quadrati per asse con le misure in ordine (`mord`, `REJ`, `detD`).
- `apAnchors` / `placeAps` — posizione delle aperture da parziali (`ap.pos`), dalla fine del lato (`pl.fl`)
  o proposta (`ap.d`); `placeAps` riporta dentro il muro le aperture proposte che non ci stanno più.
- `geometry(pl)` → `G` — rettangoli dei muri, aperture (`G.ops`), lati con parziali (`r.chain.pcs`),
  ambienti (`G.comps`), avvisi (`G.warns`, `G.errs`). `update(true)` ricalcola tutto e ridisegna.
- `draw()` — disegna l'SVG dentro il gruppo `#vg` (ruotato con `rotT()` se la vista è girata);
  `pos(e)` riporta i tocchi nelle coordinate della vista con `rotPt`. `SX/SY/WX/WY` convertono mondo ↔ vista.
- `mbox` / `freeAt` — caselle delle misure (scala `ui.bk` legata allo zoom); `openInline(hb)` — finestra
  «Modifica misura» con tastierino.
- `finishStroke` — trasforma il tratto disegnato in muri (agganci, `autoFilo`, `splitWall`, `fixCapGlue`).
- `stairPrims`, `anchorStair`, `applyAnchor`, `stairHits` — scale, aggancio ai muri e parziali delle scale.
- `measItems()` — tutti i tratti interni da quotare (lati, parziali, larghezze) con stato `m` misurato,
  `d` ricavato, `x` da misurare; li usano la grafica nuova delle misure (`ui.mnew`, preferenza
  `rilievo-mstile` nel localStorage, «classico» per la grafica a caselle) e la misura guidata
  (`startGuide`, `guideNext`, `ui.guide`). `focusComps()` dice quali stanze mostrano anche ricavate e caselle.
- `genScript(pl)` — lo script `.scr`. `genScriptSez(d, nome)` — lo script `.scr` di una sezione (layer esistenti, tagli pieni, solo quote misurate); le sezioni (`sezioneDati`, `sezioneSvg`) entrano anche nella scheda PDF e nel pacchetto. Prove `sezione`–`sezione5`.

Salvataggio: `localStorage` per i rilievi, IndexedDB `rilievo-foto` (store foto e `sfondi`) per foto e
planimetrie di sfondo. Non cambiare i formati dei dati senza una conversione per i rilievi già salvati:
sul tablet ci sono rilievi veri.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `npm run grafo` to keep the graph current (AST-only, no API cost). graphify cannot read .html: the app code reaches the graph through `grafo/app.js`, generated from `index.html` with the same line numbers. Never edit or read it instead of `index.html`: edit `index.html`.
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
