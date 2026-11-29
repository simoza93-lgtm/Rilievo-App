// Una seconda misura che differisce di 1 cm dalla prima non la sposta: la prima resta bloccata (prima si dividevano i 5 mm e usciva 9,405).
const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1400,height:950}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(process.argv[2] || APP); await p.evaluate(()=>localStorage.clear()); await p.reload();
  const r = await p.evaluate(()=>{ R = blank(); R.id='bl'; tab='pianta'; render(); const pl = piano(); ui.view={x:-4,y:-4,s:60}; G = geometry(pl);
    const st = (pts, tipo) => { ui.newType = tipo; const sp = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i+1]; for (let k = 0; k < 6; k++) sp.push([SX(a[0] + (c[0]-a[0])*k/6), SY(a[1] + (c[1]-a[1])*k/6)]); } sp.push([SX(pts[pts.length-1][0]), SY(pts[pts.length-1][1])]); finishStroke(sp); };
    ui.mode='select'; st([[0,0],[10,0],[10,4],[0,4],[0,0]],'P'); update(true);
    const hs = G.runs.filter(r => !r.ext && r.H), out = [];
    setMeasure(pl,'r',hs[0].key,'9,40'); update(true);
    for (const v of ['9,41','9,42']) { setMeasure(pl,'r',hs[1].key,v); update(true); out.push({v, prima:+G.runs.find(x => x.key === hs[0].key).face.toFixed(4), seconda:+G.runs.find(x => x.key === hs[1].key).face.toFixed(4)}); }
    return out; });
  console.log(JSON.stringify(r)); console.log('errors', errs); await b.close();
})();
