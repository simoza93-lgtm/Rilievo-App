const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const { chromium } = require('playwright');
// aperture e varchi: (1) la distanza scritta di un varco di scala non viene più rimessa dalla scala (è la scala che si sposta);
// (2) portando un'incassata su un altro muro la parte larga resta verso la stanza; (3) portando via un vano che fa da «prima» a un altro,
// l'altro non salta (la parziale non vale più); (4) incassata proposta in fondo a un muro obliquo: rientra, niente errore
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1400,height:950}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(process.argv[2] || APP); await p.evaluate(()=>localStorage.clear()); await p.reload();
  const r = await p.evaluate(()=>{
    const out = {};
    const st = (pts, tipo) => { ui.newType = tipo; const sp = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i+1]; for (let k = 0; k < 8; k++) sp.push([SX(a[0] + (c[0]-a[0])*k/8), SY(a[1] + (c[1]-a[1])*k/8)]); } sp.push([SX(pts[pts.length-1][0]), SY(pts[pts.length-1][1])]); finishStroke(sp); };
    const nuovo = pts => { R = blank(); R.id='am'; tab='pianta'; render(); ui.view={x:-1,y:-1,s:60}; G = geometry(piano()); st(pts, 'P'); update(true); return piano(); };
    const drop = (wx, wy, tipo, ap) => { const df = AP_KIND[tipo] || DEF_AP[tipo]; return dropGhost(ghostAt([SX(wx), SY(wy)], tipo, num(ap ? ap.l : df.l), ap)); };
    const orizz = pl => pl.walls.filter(w => { const a = nd(pl, w.a), c = nd(pl, w.b); return Math.abs(a.y - c.y) < 1e-6; }).sort((u, v) => nd(pl, u.a).y - nd(pl, v.a).y);
    // 1) varco della scala: distanza scritta
    { const pl = nuovo([[0,0],[6,0],[6,4],[0,4],[0,0]]); const s = newStair('dritta', 3, 2); s.n = '7'; s.x = 2; s.y = 2.1; snapStair(s); anchorStair(pl, s); pl.stairs = [s]; update(true);
      const find = () => { for (const w of pl.walls) { const ap = (w.ap || []).find(x => x.sc === s.id); if (ap) return {w, ap}; } return null; };
      let f = find(); out.varco = {d:f.ap.d, x:s.x};
      setW(f.w, 'ap.' + f.ap.id + '.d', '0,50'); update(true); f = find(); out.varcoScritto = {d:f.ap.d, x:s.x}; }
    // 2) incassata portata sul muro di fronte
    { const pl = nuovo([[0,0],[6,0],[6,4],[0,4],[0,0]]); const [bas, alto] = orizz(pl);
      drop(3, 0, 'incassata'); update(true); const ap = bas.ap[0]; const o1 = G.ops.find(o => o.ap === ap); out.incassata = {lwPrima:ap.lw, stanza:o1.side};
      drop(3, 4, 'incassata', ap); update(true); const o2 = G.ops.find(o => o.ap === ap); out.incassata.sulMuroAlto = alto.ap.includes(ap); out.incassata.lwDopo = ap.lw; out.incassata.stanzaDopo = o2.side; out.incassata.largaVersoStanza = o2.inc.lw === o2.side; }
    // 3) due finestre con parziali, la prima portata sull'altro muro
    { const pl = nuovo([[0,0],[6,0],[6,4],[0,4],[0,0]]); const [bas, alto] = orizz(pl);
      drop(1.5, 0, 'finestra'); drop(4, 0, 'finestra'); update(true);
      const [a1, a2] = bas.ap.slice().sort((u, v) => num(u.d) - num(v.d)), r = G.runs.find(r => r.walls.includes(bas) && r.comp0 >= 0 && !r.ext);
      a1.pos = {k:r.key, v:'0,80', prev:''}; delete a1.dp; a2.pos = {k:r.key, v:'1,00', prev:a1.id}; delete a2.dp; update(true);
      out.parziali = {a1:a1.d, a2:a2.d}; drop(3, 4, 'finestra', a1); update(true);
      out.parziali.dopo = {a1sulMuroAlto:alto.ap.includes(a1), a2:a2.d, a2Pos:!!a2.pos}; }
    // 4) trapezio: incassata posata in fondo al muro obliquo
    { const pl = nuovo([[0,0],[6,0],[5,4],[0,4],[0,0]]); const w = pl.walls.find(w => w.obl);
      drop(5.88, 0.5, 'incassata'); update(true); const ap = (w.ap || [])[0]; out.obliquo = {sulObliquo:!!ap, d:ap && ap.d, errori:G.errs.map(e => e.t)}; }
    return out; });
  console.log(JSON.stringify(r)); console.log('errors', errs); await b.close();
})();
