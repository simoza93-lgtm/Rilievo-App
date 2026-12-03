# Graph Report - Rilievo-App  (2026-12-03)

## Corpus Check
- 125 files · ~280,240 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .webmanifest 1, .dxf 1)

## Summary
- 958 nodes · 2490 edges · 122 communities (36 shown, 86 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c435bb11`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sezione.js
- playwright
- Prodotto, DXF e pubblicazione
- toast
- Configurazione npm e test
- Gruppo 5
- Gruppo 6
- impostazionipiani.js
- Ponytail
- ext3.js
- anta3.js
- Prova apfit.js
- anta.js
- bindCanvas
- filo3.js
- Prova balc3.js
- run.js
- Prova boxporta.js
- dxf2.js
- mano.js
- obliqui.js
- Prova ext1.js
- Prova ext2.js
- bg.js
- incassata.js
- full.js
- incrocio.js
- orto.js
- Prova layer.js
- Prova lift.js
- pianer.js
- sezione2.js
- linea.js
- balc2.js
- inclina.js
- split2.js
- nodi.js
- Prova p4.js
- Prova p5.js
- Prova paral.js
- allinea.js
- mn.js
- ang2.js
- apobl.js
- piani.js
- dx.js
- pilastro.js
- Prova scasc.js
- scheda.js
- quotefuori.js
- pop.js
- scalepan.js
- sagoma.js
- scheda2.js
- stairPrims
- eliminaambiente.js
- Prova taglia.js
- scp.js
- Prova win4.js
- Gruppo 59
- Gruppo 60
- Prova sw.js
- totali.js
- draw
- gradini.js
- WX
- shot41.js
- shot35.js
- shot39.js
- split.js
- zoom.js
- ang.js
- bk.js
- diagonali.js
- sezTap
- linee.js
- grafica.js
- porte.js
- scalegr.js
- selsing.js
- zoomambiente.js
- rot.js
- pacchetto.js
- spessore.js
- gnporta.js
- CLAUDE.md
- spostapiani.js
- spostasel.js
- sezione3.js
- sezione6.js
- layPanHtml
- sezione7.js
- oblconv.js
- num
- run.js
- ringhiera.js
- render
- multi.js
- arcPut
- piano
- salvaPosizione
- renderCfg
- undopiano.js
- shot35.js
- fuzz.js
- sezione10.js
- sezpendente.js
- sezione8.js
- spuntiobl.js
- posizione.js
- home.js
- importmalato.js
- p1.js
- shot36.js
- shot40.js
- shot38.js
- dxfPasso1
- shot37.js
- sezione4.js
- ang2.js
- balc.js
- tbar.js

## God Nodes (most connected - your core abstractions)
1. `playwright` - 116 edges
2. `draw()` - 74 edges
3. `piano()` - 70 edges
4. `bindCanvas()` - 70 edges
5. `num()` - 65 edges
6. `renderSide()` - 48 edges
7. `toast()` - 44 edges
8. `esc()` - 42 edges
9. `r4()` - 42 edges
10. `geometry()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `Rotazione della vista a 90 gradi` --references--> `Architettura del codice in index.html`  [INFERRED]
  REGISTRO.md → CLAUDE.md
- `Muri obliqui (tappe 1-4)` --references--> `polygon-clipping 0.15.7`  [EXTRACTED]
  REGISTRO.md → CLAUDE.md
- `Importa DXF (tappe 1-3 e scale a righe singole)` --conceptually_related_to--> `Regole dello script AutoCAD (.scr)`  [INFERRED]
  REGISTRO.md → CLAUDE.md
- `Nuova grafica delle misure e Prossima (misura guidata)` --references--> `measItems() / misura guidata`  [EXTRACTED]
  REGISTRO.md → CLAUDE.md
- `Quote allineate dei muri obliqui nello script` --references--> `Regole dello script AutoCAD (.scr)`  [EXTRACTED]
  REGISTRO.md → CLAUDE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Flusso Importa DXF** — registro_importa_dxf, registro_dxf_unita_layer, registro_dxf_aperture, registro_dxf_scale [EXTRACTED 0.95]
- **Muri obliqui e correzioni collegate** — registro_muri_obliqui, registro_diagonali_fuori_squadra, registro_sistema_inclinando, registro_script_quote_obliqui [INFERRED 0.85]
- **Famiglia scale e ascensore** — registro_scale_ascensore, registro_scale_pianerottoli, registro_gradini_ritoccati [INFERRED 0.85]

## Communities (122 total, 86 thin omitted)

### Community 1 - "playwright"
Cohesion: 0.04
Nodes (25): playwright, { chromium }, { chromium }, { chromium }, { chromium }, { chromium }, { chromium }, { chromium } (+17 more)

### Community 2 - "Prodotto, DXF e pubblicazione"
Cohesion: 0.05
Nodes (34): Architettura del codice in index.html, finishStroke, genScript(pl), measItems() / misura guidata, solve() minimi quadrati, Pubblicazione GitHub Pages da main, index.html (tutta l'app in un file), Come lavorare con Simone (+26 more)

### Community 3 - "toast"
Cohesion: 0.14
Nodes (35): addFotos(), bgCalTap(), bgLoad(), bussola(), daPriorita(), delMulti(), dimAp(), dropGhost() (+27 more)

### Community 4 - "Configurazione npm e test"
Cohesion: 0.18
Nodes (10): description, devDependencies, playwright@^1.48.0, name, private, scripts, grafo, test (+2 more)

### Community 6 - "Gruppo 6"
Cohesion: 0.67
Nodes (3): Layer fissi (accendi, spegni, blocca), Sagoma di un altro piano e allineamento, Gruppo Disegno: Linea, Costruzione, Parallela, Taglia, Estendi

### Community 8 - "Ponytail"
Cohesion: 0.40
Nodes (4): Before you write, Levels, Ponytail, The smallest complete change

### Community 13 - "bindCanvas"
Cohesion: 0.18
Nodes (16): bindCanvas(), boxAt(), inkDritta(), inkHold(), inkLive(), inkSave(), inkW(), lnLive() (+8 more)

### Community 16 - "run.js"
Cohesion: 0.22
Nodes (6): { chromium }, fs, OUT, { chromium }, fs, OUT

### Community 18 - "dxf2.js"
Cohesion: 0.28
Nodes (5): casa(), { chromium }, LW(), LY, rc()

### Community 42 - "ang2.js"
Cohesion: 0.21
Nodes (13): diagItems(), focusComps(), guideCount(), guideEtichetta(), guideList(), guideNext(), hbKey(), stanzaChiude() (+5 more)

### Community 54 - "stairPrims"
Cohesion: 0.20
Nodes (11): arcPts(), clipPath(), mkArrow(), noEd(), quoteFuori(), stairHits(), stairPrims(), stairSvg() (+3 more)

### Community 63 - "draw"
Cohesion: 0.13
Nodes (29): bgSvg(), dimAt(), draw(), edHandleAt(), edSnapPt(), estendiTap(), flipAt(), flipBtns() (+21 more)

### Community 65 - "WX"
Cohesion: 0.20
Nodes (19): alliPick(), closeInline(), doorAt(), edMove(), ghostAt(), hit(), inclPick(), newNote() (+11 more)

### Community 67 - "shot35.js"
Cohesion: 0.04
Nodes (63): adj(), ambFuori(), AP_ICO, AP_KIND, AP_SHORT, apriPacchetto(), ASC_PS, bgC() (+55 more)

### Community 74 - "sezTap"
Cohesion: 0.23
Nodes (12): csHidden(), dimSnap(), inkEnd(), inkSnapPt(), lnEnd(), lnSegs(), lnSnap(), segNear() (+4 more)

### Community 82 - "pacchetto.js"
Cohesion: 0.20
Nodes (5): { chromium }, fs, OUT, path, zlib

### Community 90 - "layPanHtml"
Cohesion: 0.19
Nodes (13): apPanHtml(), layPanHtml(), lLk(), lOff(), lSt(), LY_EYE(), LY_LK(), panItems() (+5 more)

### Community 93 - "num"
Cohesion: 0.06
Nodes (112): addSegment(), anchorStair(), apAnchors(), apFace(), applyAnchor(), applyDm(), apPt(), attachEnds() (+104 more)

### Community 94 - "run.js"
Cohesion: 0.18
Nodes (8): all, args, ATT, fs, only, path, { spawnSync }, upd

### Community 95 - "ringhiera.js"
Cohesion: 0.08
Nodes (44): altPiano(), apFields(), apLab(), apriPiani(), calcoli(), campo(), cArea(), dimTxt() (+36 more)

### Community 96 - "render"
Cohesion: 0.09
Nodes (25): apriMappe(), cambiaPiano(), chiediOSM(), datiRilievo(), eliminaPiano(), livPag(), nomeVia(), posOk() (+17 more)

### Community 97 - "multi.js"
Cohesion: 0.10
Nodes (39): ascii(), chiediScript(), controlliPiani(), crc32(), creaPacchetto(), download(), exportZip(), faiScript() (+31 more)

### Community 98 - "arcPut"
Cohesion: 0.17
Nodes (21): apriDisegno(), arcDel(), arcGet(), arcIndex(), arcPut(), arcWriteIndex(), blank(), closeFly() (+13 more)

### Community 99 - "piano"
Cohesion: 0.33
Nodes (12): gomAt(), inkAt(), inkDist(), inkLay(), lUse(), nordAt(), noteAt(), piano() (+4 more)

### Community 100 - "salvaPosizione"
Cohesion: 0.17
Nodes (13): aggiungiPiano(), liftShape(), livello(), sezApertura(), sezAsse(), sezInc(), sezioneDati(), sezMerge() (+5 more)

### Community 101 - "renderCfg"
Cohesion: 0.33
Nodes (7): applicaDef(), applicaTema(), defApp(), renderCfg(), setDef(), studioTxt(), temaScelto()

### Community 102 - "undopiano.js"
Cohesion: 0.19
Nodes (13): cross2(), dxfDisegna(), dxfGrp(), dxfGruppi(), dxfInfissi(), dxfMuri(), dxfPasso2(), dxfProposta() (+5 more)

### Community 106 - "sezpendente.js"
Cohesion: 0.22
Nodes (11): bgDel(), bgGet(), bgPut(), bgUrl(), fdb(), fDel(), fDelRil(), fList() (+3 more)

### Community 107 - "sezione8.js"
Cohesion: 0.22
Nodes (7): { chromium }, fs, http, path, ROOT, srv, TIPI

### Community 108 - "spuntiobl.js"
Cohesion: 0.33
Nodes (4): fs, out, path, righe

### Community 109 - "posizione.js"
Cohesion: 0.33
Nodes (4): { chromium }, fs, OUT, path

### Community 110 - "home.js"
Cohesion: 0.40
Nodes (4): { chromium }, fs, OUT, path

### Community 111 - "importmalato.js"
Cohesion: 0.40
Nodes (4): { chromium }, fs, OUT, path

### Community 112 - "p1.js"
Cohesion: 0.50
Nodes (3): { chromium }, fs, OUT

### Community 113 - "shot36.js"
Cohesion: 0.50
Nodes (3): { chromium }, fs, OUT

### Community 114 - "shot40.js"
Cohesion: 0.50
Nodes (3): { chromium }, fs, OUT

## Knowledge Gaps
- **19 isolated node(s):** `finishStroke`, `sw.js service worker`, `Pubblicazione GitHub Pages da main`, `Parziali (spigolo-vano-spigolo)`, `Salvataggio localStorage e IndexedDB` (+14 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 332 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **86 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `playwright` connect `playwright` to `sezione.js`, `Configurazione npm e test`, `impostazionipiani.js`, `ext3.js`, `anta3.js`, `Prova apfit.js`, `anta.js`, `filo3.js`, `Prova balc3.js`, `run.js`, `Prova boxporta.js`, `dxf2.js`, `mano.js`, `obliqui.js`, `Prova ext1.js`, `Prova ext2.js`, `bg.js`, `incassata.js`, `full.js`, `incrocio.js`, `orto.js`, `Prova layer.js`, `Prova lift.js`, `pianer.js`, `sezione2.js`, `linea.js`, `balc2.js`, `inclina.js`, `split2.js`, `nodi.js`, `Prova p4.js`, `Prova p5.js`, `Prova paral.js`, `allinea.js`, `mn.js`, `apobl.js`, `piani.js`, `dx.js`, `pilastro.js`, `Prova scasc.js`, `scheda.js`, `quotefuori.js`, `pop.js`, `scalepan.js`, `sagoma.js`, `scheda2.js`, `eliminaambiente.js`, `Prova taglia.js`, `scp.js`, `Prova win4.js`, `totali.js`, `gradini.js`, `shot41.js`, `shot39.js`, `split.js`, `zoom.js`, `ang.js`, `bk.js`, `diagonali.js`, `linee.js`, `grafica.js`, `porte.js`, `scalegr.js`, `selsing.js`, `zoomambiente.js`, `rot.js`, `pacchetto.js`, `spessore.js`, `gnporta.js`, `spostapiani.js`, `spostasel.js`, `sezione3.js`, `sezione6.js`, `sezione7.js`, `oblconv.js`, `shot35.js`, `fuzz.js`, `sezione10.js`, `sezione8.js`, `posizione.js`, `home.js`, `importmalato.js`, `p1.js`, `shot36.js`, `shot40.js`, `shot38.js`, `dxfPasso1`, `shot37.js`, `sezione4.js`, `ang2.js`, `balc.js`, `tbar.js`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **What connects `finishStroke`, `sw.js service worker`, `Pubblicazione GitHub Pages da main` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `playwright` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._
- **Why does `draw()` connect `draw` to `render`, `WX`, `multi.js`, `toast`, `shot35.js`, `piano`, `sezpendente.js`, `ang2.js`, `sezTap`, `bindCanvas`, `stairPrims`, `layPanHtml`, `num`, `ringhiera.js`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Should `Prodotto, DXF e pubblicazione` be split into smaller, more focused modules?**
  _Cohesion score 0.052564102564102565 - nodes in this community are weakly interconnected._
- **Should `toast` be split into smaller, more focused modules?**
  _Cohesion score 0.1411764705882353 - nodes in this community are weakly interconnected._
- **Should `draw` be split into smaller, more focused modules?**
  _Cohesion score 0.1330049261083744 - nodes in this community are weakly interconnected._