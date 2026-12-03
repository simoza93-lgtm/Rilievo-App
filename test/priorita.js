// Misure respinte: spiegazione del conflitto e tasto «Dai priorità a questa misura».
// Rettangolo 10 x 8: sopra 9,40 m e sotto 9,55 m non possono valere tutti e due (stesso tratto). La seconda resta NON APPLICATA e la spiegazione dice con quale misura è in contrasto.
// Il tasto «Dai priorità a questa misura» (nei Controlli e nella finestra «Modifica misura») la porta in cima: allora cede l'altra. Annulla ripristina.
// Il caso a catena (tramezzo: 3,40 + 5,50 contro un totale 9,40) prova la spiegazione con due misure.
const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1400,height:950}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || APP); await p.evaluate(() => localStorage.clear()); await p.reload();
  // due misure sullo stesso lato (rettangolo semplice): sopra 9,40 e sotto 9,55
  const r1 = await p.evaluate(() => { R = blank(); R.id = 'pa'; tab = 'pianta'; render(); const pl = piano(); ui.view = {x:-4, y:-4, s:60}; G = geometry(pl);
    const st = (pts, tipo) => { ui.newType = tipo; const sp = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; for (let k = 0; k < 6; k++) sp.push([SX(a[0] + (c[0] - a[0]) * k / 6), SY(a[1] + (c[1] - a[1]) * k / 6)]); } sp.push([SX(pts[pts.length - 1][0]), SY(pts[pts.length - 1][1])]); finishStroke(sp); };
    ui.mode = 'select'; st([[0,0],[10,0],[10,8],[0,8],[0,0]], 'P'); update(true);
    const hs = G.runs.filter(x => x.H && !x.ext), out = {};
    setMeasure(pl, 'r', hs[0].key, '9,40'); update(true); setMeasure(pl, 'r', hs[1].key, '9,55'); update(true);
    const k2 = 'r:' + hs[1].key, k1 = 'r:' + hs[0].key;
    out.prima = {rifiutate:[...REJ].map(k => k === k1 ? 'prima' : k === k2 ? 'seconda' : k), ordine:measureOrder(pl).map(k => k === k1 ? 'prima' : 'seconda')};
    out.spiegazione = spiegaConflitto(pl, k2);
    out.nei_controlli = document.querySelector('#msgs').innerText.includes('Dai priorità a questa misura') && !!document.querySelector('#msgs [data-prio]');
    out.tasto_sulla_prima = prioHtml(pl, k1) === '';
    window._k = [k1, k2]; return out; });
  console.log('due_misure', JSON.stringify(r1));
  await p.screenshot({path:'test/out/priorita.png'});
  // il tasto nei Controlli
  await p.click('#msgs [data-prio]');
  const r2 = await p.evaluate(() => { const pl = piano(), [k1, k2] = window._k;
    return {rifiutate:[...REJ].map(k => k === k1 ? 'prima' : k === k2 ? 'seconda' : k), ordine:measureOrder(pl).map(k => k === k1 ? 'prima' : 'seconda'), messaggio:ui.prioMsg, nei_controlli:document.querySelector('#msgs .msg.o').innerText, spiegazione_ora:spiegaConflitto(pl, k1)}; });
  console.log('dopo_il_tasto', JSON.stringify(r2));
  await p.screenshot({path:'test/out/priorita2.png'});
  await p.click('#bUndo');
  const r3 = await p.evaluate(() => { const pl = piano(), [k1, k2] = window._k;
    return {rifiutate:[...REJ].map(k => k === k1 ? 'prima' : k === k2 ? 'seconda' : k), ordine:measureOrder(pl).map(k => k === k1 ? 'prima' : 'seconda'), messaggio:ui.prioMsg || null}; });
  console.log('dopo_annulla', JSON.stringify(r3));
  // dalla finestra «Modifica misura» della casella rossa
  const r4 = await p.evaluate(() => { const pl = piano(), [k1, k2] = window._k, key = k2.slice(2);
    openInline({kind:'r', key, box:{x:300, y:300, w:60, h:20}}); const pop = document.querySelector('#inl'); return {testo:pop.querySelector('.mconf') ? pop.querySelector('.mconf').innerText : null}; });
  console.log('finestra', JSON.stringify(r4));
  await p.screenshot({path:'test/out/priorita3.png'});
  await p.click('#inl [data-k="prio"]');
  const r5 = await p.evaluate(() => { const pl = piano(), [k1, k2] = window._k;
    return {finestra_chiusa:!document.querySelector('#inl'), rifiutate:[...REJ].map(k => k === k1 ? 'prima' : k === k2 ? 'seconda' : k), ordine:measureOrder(pl).map(k => k === k1 ? 'prima' : 'seconda')}; });
  console.log('dopo_finestra', JSON.stringify(r5));
  // senza conflitti niente cambia: nessun tasto, nessun blocco
  const r6 = await p.evaluate(() => { const pl = piano(), [k1, k2] = window._k; setMeasure(pl, 'r', k2.slice(2), ''); update(true);
    return {rifiutate:REJ.size, tasti:document.querySelectorAll('#msgs [data-prio]').length}; });
  console.log('senza_conflitti', JSON.stringify(r6));
  // catena: con un tramezzo, sopra 3,40 m a sinistra e 5,50 m a destra; una misura sul totale (simulata, non esiste ancora come casella) non torna di 0,40 m
  const r7 = await p.evaluate(() => { R = blank(); R.id = 'pc'; tab = 'pianta'; render(); const pl = piano(); ui.view = {x:-4, y:-4, s:60}; G = geometry(pl);
    const st = (pts, tipo) => { ui.newType = tipo; const sp = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; for (let k = 0; k < 6; k++) sp.push([SX(a[0] + (c[0] - a[0]) * k / 6), SY(a[1] + (c[1] - a[1]) * k / 6)]); } sp.push([SX(pts[pts.length - 1][0]), SY(pts[pts.length - 1][1])]); finishStroke(sp); };
    ui.mode = 'select'; st([[0,0],[10,0],[10,8],[0,8],[0,0]], 'P'); st([[4,0],[4,8]], 'T'); update(true);
    const hs = G.runs.filter(x => x.H && !x.ext).sort((a, b) => b.sg - a.sg || a.P.x - b.P.x);
    setMeasure(pl, 'r', hs[0].key, '3,40'); update(true); setMeasure(pl, 'r', hs[1].key, '5,50'); update(true);
    const i = pl.nodes.findIndex(n => n.id === hs[0].p), j = pl.nodes.findIndex(n => n.id === hs[1].q), fk = 'r:finta';
    LASTCONS.all.push({k:fk, X:true, i, j, val:pl.nodes[j].x - pl.nodes[i].x + 0.40}); REJ.add(fk); (pl.fm || (pl.fm = {})).finta = '9,40';
    const t = spiegaConflitto(pl, fk); delete pl.fm.finta; return {rifiutate:REJ.size - 1, testo:t}; });
  console.log('catena', JSON.stringify(r7));
  console.log('errors', errs); await b.close();
})();
