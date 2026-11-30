// Sezioni 10: quote e scritte stanno a distanza fissa dall'ingombro vero del disegno (anche se una scala o un pezzo sporge oltre i muri).
const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const OUT = require('path').join(__dirname, 'out'); require('fs').mkdirSync(OUT, {recursive: true});
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1400, height:950}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || APP); await p.evaluate(() => localStorage.clear()); await p.reload();
  const r = await p.evaluate(() => {
    const f = v => +v.toFixed(2);
    const base = {zmin:-0.3, zmax:6, L:10, cop:null, piani:[{e:[0, 10], muri:[[0, 10]], rail:[], ext:[], prj:[], pezzi:[]}]};
    const a = sezBox(base);
    const sp = JSON.parse(JSON.stringify(base)); sp.piani[0].pezzi = [[[-1.5, -0.3], [-1.5, 1], [0, 1]]]; sp.piani[0].prj = [{k:'o', t0:10.5, t1:11.2, z0:0, z1:1}]; sp.piani[0].zf = 0; sp.piani[0].zc = 3; sp.piani[0].sol = 0.3; sp.cop = {e:[0, 10], z0:3, sol:0.25};
    const b = sezBox(sp);
    return {solo_muri:[a.t0, a.t1, f(a.z0), f(a.z1)], con_scala_e_proiezione:[b.t0, b.t1, f(b.z0), f(b.z1)]}; });
  console.log('ingombro', JSON.stringify(r));
  console.log('errors', errs); await b.close();
})();
