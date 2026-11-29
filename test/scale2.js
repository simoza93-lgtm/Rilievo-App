const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const { chromium } = require('playwright');
// scale su più piani: (1) «Riporta su tutti i piani sopra» di una scala attorno all'ascensore con le alzate per rampa scritte:
// la rampa che arriva al piano intermedio ha le stesse alzate per rampa (naA); (2) i due tratti di un piano intermedio con alzate diverse
// partono dallo stesso punto, anche con la scala ruotata
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1400,height:950}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(process.argv[2] || APP); await p.evaluate(()=>localStorage.clear()); await p.reload();
  await p.evaluate(()=>{ R = blank(); R.id='s2'; tab='pianta'; render(); ui.view={x:-1,y:-1,s:60}; G = geometry(piano()); const pl = piano();
    ui.newType = 'P'; const sp = []; const pts = [[0,0],[8,0],[8,6],[0,6],[0,0]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i+1]; for (let k = 0; k < 8; k++) sp.push([SX(a[0] + (c[0]-a[0])*k/8), SY(a[1] + (c[1]-a[1])*k/8)]); } sp.push([SX(0), SY(0)]); finishStroke(sp); update(true);
    R.piani.push({id:uid(), nome:'Piano primo', ver:0, nodes:[], walls:[], rooms:[]}); R.piani.push({id:uid(), nome:'Piano secondo', ver:0, nodes:[], walls:[], rooms:[]});
    const s = newStair('asc', 4, 3); s.na = '5,6,7'; s.n = '18'; pl.stairs = [s]; ui.sel = {k:'s', id:s.id}; update(true); renderSide(); });
  await p.click('#bLinkAll'); await p.waitForTimeout(100);
  const out = await p.evaluate(() => { const s1 = R.piani[1].stairs[0], s2 = R.piani[2].stairs[0];
    const arr = Object.assign({}, s1, {n:s1.nA || s1.n, a:s1.aA || s1.a, n1:s1.n1A || s1.n1, na:s1.naA || ''});
    const o = {piano1:{dir:s1.dir, na:s1.na, naA:s1.naA, rampeAlzate:stP(s1).ms, rampeArrivo:stP(arr).ms}, piano2:{dir:s2.dir, na:s2.na}};
    // piano intermedio con due tratti di alzate diverse: la prima alzata dei due tratti nello stesso punto, per ogni rotazione
    o.allineati = {};
    [0, 90, 180, 270].forEach(rot => { const t = newStair('dritta', 3, 2); Object.assign(t, {n:'16', dir:'inter', nA:'10', aA:'0,18', rot, x:2, y:1});
      // l'ultima alzata del tratto che arriva (la 10) deve stare a 9 pedate dalla prima del tratto che parte, lungo la scala
      const P = stairPrims(t), dep = stairRaw(t, true), f = dep.ris[0], n10 = P.nums.find(x => x.t === '10').p, u = f.uw;
      o.allineati['rot' + rot] = {primaAlzata:f.a.map(v => +v.toFixed(2)), dallaPrima:+(((n10[0] - f.a[0]) * u[0] + (n10[1] - f.a[1]) * u[1])).toFixed(2)}; });
    return o; });
  console.log(JSON.stringify(out)); console.log('errors', errs); await b.close();
})();
