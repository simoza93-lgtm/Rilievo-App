// Misure libere (tappa 1): una misura che non torna solo perché lo schizzo teneva due muri in linea crea un dente da sola.
// Due stanze una sopra l'altra: sotto 9,40 m, sopra 9,55 m. Con le misure libere accese la seconda vale (dente di 0,15 m);
// spente (Impostazioni) resta NON APPLICATA come prima; sopra 0,50 m il dente si crea lo stesso ma l'avviso dice di ricontrollare; si toglie la misura e il dente sparisce.
const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1400,height:950}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || APP); await p.evaluate(() => localStorage.clear()); await p.reload();
  const r = await p.evaluate(() => { R = blank(); R.id = 'da'; tab = 'pianta'; render(); const pl = piano(); ui.view = {x:-4, y:-4, s:60}; G = geometry(pl);
    const st = (pts, tipo) => { ui.newType = tipo; const sp = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; for (let k = 0; k < 6; k++) sp.push([SX(a[0] + (c[0] - a[0]) * k / 6), SY(a[1] + (c[1] - a[1]) * k / 6)]); } sp.push([SX(pts[pts.length - 1][0]), SY(pts[pts.length - 1][1])]); finishStroke(sp); };
    ui.mode = 'select'; st([[0,0],[10,0],[10,8],[0,8],[0,0]], 'P'); st([[0,4],[10,4]], 'T'); update(true);
    const hs = G.runs.filter(x => x.H && !x.ext), out = {};
    const stato = () => ({rifiutate:REJ.size, denti:pl.walls.filter(w => w.dma).map(w => w.dm), facce:G.runs.filter(x => x.H && !x.ext && x.mis > 0).map(x => ({mis:x.mis, face:+x.face.toFixed(3), diff:+(x.diff || 0).toFixed(3)})), avvisi:G.warns.map(w => w.t.slice(0, 40))});
    setMeasure(pl, 'r', hs[0].key, '9,40'); update(true); setMeasure(pl, 'r', hs[2].key, '9,55'); update(true); out.accese = stato();
    ui.mlib = false; update(true); out.spente = stato(); ui.mlib = true;
    update(true); setMeasure(pl, 'r', hs[2].key, '9,95'); update(true); out.oltre_mezzo_metro = stato();
    setMeasure(pl, 'r', hs[2].key, '9,55'); update(true); setMeasure(pl, 'r', hs[2].key, ''); update(true); out.misura_tolta = stato();
    setMeasure(pl, 'r', hs[2].key, '9,41'); update(true); out.un_centimetro = stato();
    return out; });
  // il caso di Simone: sotto 7,50 m, sopra 8,00 m misurato sia sul muro in alto sia sul tramezzo (dente di 0,50 m)
  const r2 = await p.evaluate(() => { R = blank(); R.id = 'db'; tab = 'pianta'; render(); const pl = piano(); ui.view = {x:-4, y:-4, s:60}; G = geometry(pl);
    const st = (pts, tipo) => { ui.newType = tipo; const sp = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; for (let k = 0; k < 6; k++) sp.push([SX(a[0] + (c[0] - a[0]) * k / 6), SY(a[1] + (c[1] - a[1]) * k / 6)]); } sp.push([SX(pts[pts.length - 1][0]), SY(pts[pts.length - 1][1])]); finishStroke(sp); };
    ui.mode = 'select'; st([[0,0],[8,0],[8,9],[0,9],[0,0]], 'P'); st([[0,6],[8,6]], 'T'); update(true);
    const hs = G.runs.filter(x => x.H && !x.ext);
    setMeasure(pl, 'r', hs[0].key, '7,50'); update(true); setMeasure(pl, 'r', hs[2].key, '8,00'); update(true); setMeasure(pl, 'r', hs[1].key, '8,00'); update(true);
    return {rifiutate:REJ.size, denti:pl.walls.filter(w => w.dma).map(w => w.dm), misure:Object.values(pl.fm), tutteVisibili:Object.keys(pl.fm).every(k => G.runs.some(x => x.key === k)), facce:G.runs.filter(x => x.H && !x.ext && x.mis > 0).map(x => ({mis:x.mis, face:+x.face.toFixed(3), diff:+(x.diff || 0).toFixed(3)})), avvisi:G.warns.map(w => w.t.slice(0, 40))}; });
  console.log('caso_tramezzo', JSON.stringify(r2));
  for (const [k, v] of Object.entries(r)) console.log(k, JSON.stringify(v));
  console.log('errors', errs); await b.close();
})();
