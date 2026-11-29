// Muro obliquo + misura su un lato dritto: il calcolo si ripete finché i nodi si fermano, così dopo UN solo aggiornamento la misura torna (prima restava 5 cm fuori e compariva un avviso falso).
const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const OUT = require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT, {recursive: true});
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1400,height:950}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(process.argv[2] || APP); await p.evaluate(()=>localStorage.clear()); await p.reload();
  const r = await p.evaluate(()=>{ R = blank(); R.id='oc'; tab='pianta'; render(); ui.view={x:-2,y:-2,s:60}; G = geometry(piano());
    const st = (pts, tipo) => { ui.newType = tipo; const sp = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i+1]; for (let k = 0; k < 6; k++) sp.push([SX(a[0] + (c[0]-a[0])*k/6), SY(a[1] + (c[1]-a[1])*k/6)]); } sp.push([SX(pts[pts.length-1][0]), SY(pts[pts.length-1][1])]); finishStroke(sp); };
    ui.mode='select'; st([[0,0],[10,0],[10,6],[0,6],[0,0]], 'P'); update(true);
    let pl = piano(); const br = pl.nodes.find(n => n.x > 5 && n.y < 1), tl = pl.nodes.find(n => n.x < 1 && n.y > 5);
    st([[br.x, br.y], [tl.x, tl.y]], 'T'); update(true); pl = piano();
    const run = () => G.runs.find(r => r.H && !r.ext && r.P.y < 1 && r.sg === 1);
    setMeasure(pl, 'r', run().key, '7,91'); update(true);   // un solo aggiornamento
    const r1 = run(), uno = {misura:r1.mis, viene:+r1.face.toFixed(3), avvisi:G.warns.map(w => w.t)};
    update(true); const r2 = run();
    return {dopoUnAggiornamento:uno, dopoDue:{viene:+r2.face.toFixed(3), avvisi:G.warns.map(w => w.t)}}; });
  console.log(JSON.stringify(r)); console.log('errors', errs); await b.close();
})();
