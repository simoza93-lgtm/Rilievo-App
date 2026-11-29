// Sezioni 9: le quote orizzontali dell'ambiente (e il totale) escono solo se l'ambiente è chiuso dalle misure; le lunghezze dello schizzo non diventano numeri.
const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1400,height:950}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || APP); await p.evaluate(() => localStorage.clear()); await p.reload();
  const r = await p.evaluate(() => { R = blank(); R.id = 's9'; tab = 'pianta'; render(); const pl = piano(); ui.view = {x:-1, y:-1, s:60}; G = geometry(pl);
    const st = (pts, tipo) => { ui.newType = tipo; const sp = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; for (let k = 0; k < 6; k++) sp.push([SX(a[0] + (c[0] - a[0]) * k / 6), SY(a[1] + (c[1] - a[1]) * k / 6)]); } sp.push([SX(pts[pts.length - 1][0]), SY(pts[pts.length - 1][1])]); finishStroke(sp); };
    ui.mode = 'select'; st([[0,0],[10,0],[10,4],[0,4],[0,0]], 'P'); pl.nome = 'Piano terra'; pl.sol = '0,30'; R.solC = '0,25'; pl.rooms.forEach(q => q.H = '2,70'); update(true);
    const s = {id:uid(), a:[-1, 2], b:[11, 2], v:1}, stato = () => { const d = sezioneDati(s), q = d.piani[0], sc = genScriptSez(d, 'A-A'); return {det:q.amb.map(a => a.det), righe:sezRighe(d.piani).map(r => r.seg.map(x => x[2])), dim:sc.split('\r\n').filter(l => l === '_.DIMLINEAR').length}; };
    const out = {senza_misure:stato()};
    const hs = G.runs.filter(x => !x.ext && x.H), vs = G.runs.filter(x => !x.ext && !x.H);
    setMeasure(pl, 'r', hs[0].key, '9,40'); update(true); out.solo_orizzontale = stato();
    setMeasure(pl, 'r', vs[0].key, '3,70'); update(true); out.chiuso_dalle_misure = stato();
    return out; });
  console.log(JSON.stringify(r)); console.log('errors', errs); await b.close();
})();
