// Sezioni 8: la copertura cambiata dopo si vede subito (cache), la linea fuori dall'edificio non scrive quote nel vuoto, nome «A-A» nello script.
const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1400, height:950}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || APP); await p.evaluate(() => localStorage.clear()); await p.reload();
  const r = await p.evaluate(() => { R = blank(); R.id = 's8'; R.nome = 'Sezione 7'; tab = 'pianta'; render(); let pl = piano(); ui.view = {x:-1, y:-1, s:60}; G = geometry(pl);
    const st = (pts, tipo) => { ui.newType = tipo; const sp = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; for (let k = 0; k < 8; k++) sp.push([SX(a[0] + (c[0] - a[0]) * k / 8), SY(a[1] + (c[1] - a[1]) * k / 8)]); } sp.push([SX(pts[pts.length - 1][0]), SY(pts[pts.length - 1][1])]); finishStroke(sp); };
    const out = {}, dimNulle = t => { const L = t.split('\r\n'); let n = 0; L.forEach((l, i) => { if (l === '_.DIMLINEAR' && L[i + 1] === L[i + 2]) n++; }); return n; };
    // nessun piano disegnato: lo script non ha quote di lunghezza zero
    R.sez = [{id:uid(), a:[-1, 0.5], b:[11, 0.5], v:1}]; update(true);
    let d = sezDati(0), t = genScriptSez(d, d.nome); out.nessunPiano = {piani:d.piani.length, dimNulle:dimNulle(t), dim:t.split('\r\n').filter(l => l === '_.DIMLINEAR').length};
    ui.mode = 'select'; st([[0,0],[10,0],[10,4],[0,4],[0,0]], 'P'); pl.nome = 'Piano terra'; pl.sol = '0,30'; R.solC = '0,25'; update(true);
    // linea dietro l'edificio (guarda lontano): non taglia e non vede niente
    R.sez = [{id:uid(), a:[-1, 20], b:[11, 20], v:1}]; update(true);
    d = sezDati(0); t = genScriptSez(d, d.nome); out.fuori = {piani:d.piani.length, dim:t.split('\r\n').filter(l => l === '_.DIMLINEAR').length, solid:t.split('\r\n').filter(l => l === '_.SOLID').length};
    // linea normale: la copertura cambiata dopo si vede
    R.sez = [{id:uid(), a:[-1, 2], b:[11, 2], v:1}]; update(true);
    d = sezDati(0); out.cop1 = d.cop.sol; R.solC = '0,40'; d = sezDati(0); out.cop2 = d.cop.sol; out.zmax = +d.zmax.toFixed(2);
    out.nome = genScriptSez(d, d.nome).split('\r\n')[1];
    return out; });
  console.log(JSON.stringify(r)); console.log('errors', errs); await b.close();
})();
