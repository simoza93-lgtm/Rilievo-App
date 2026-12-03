// Misura guidata stanza per stanza: «Prossima» finisce tutte le misure di una stanza prima di passare alla successiva,
// il tasto dice «Ambiente N: x di y», e a fine stanza compare l'avviso «chiude» / «non chiude» (dalle sole misure scritte).
// Piante: tre stanze in fila (4,00 x 3,00 m); due stanze una sopra l'altra con il lato in alto di 9,55 m contro 9,40 m (dente automatico); una stanza con una diagonale vuota.
const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const OUT = require('path').resolve(__dirname, 'out'); require('fs').mkdirSync(OUT, {recursive:true});
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1400,height:950}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || APP); await p.evaluate(() => localStorage.clear()); await p.reload();
  const nuovo = (id, piano_, pre) => p.evaluate(([id, tipo, pre]) => { R = blank(); R.id = id; tab = 'pianta'; render(); const pl = piano(); ui.view = {x:-1, y:-1, s:60}; G = geometry(pl);
    const st = (pts, t) => { ui.newType = t; const sp = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; for (let k = 0; k < 6; k++) sp.push([SX(a[0] + (c[0] - a[0]) * k / 6), SY(a[1] + (c[1] - a[1]) * k / 6)]); } sp.push([SX(pts[pts.length - 1][0]), SY(pts[pts.length - 1][1])]); finishStroke(sp); };
    ui.mode = 'select';
    if (tipo === 'tre') { st([[0,0],[12,0],[12,3],[0,3],[0,0]], 'P'); st([[4,0],[4,3]], 'T'); st([[8,0],[8,3]], 'T'); }
    else if (tipo === 'due') { st([[0,0],[10,0],[10,8],[0,8],[0,0]], 'P'); st([[0,4],[10,4]], 'T'); }
    else { st([[0,0],[4,0],[4,3],[0,3],[0,0]], 'P'); }
    update(true);
    if (tipo === 'due' && pre) { const hs = G.runs.filter(x => x.H && !x.ext); setMeasure(pl, 'r', hs[0].key, '9,40'); update(true); setMeasure(pl, 'r', hs[2].key, '9,55'); update(true); }
    if (tipo === 'diag') { const n = (x, y) => pl.nodes.find(k => Math.abs(k.x - x) < 0.01 && Math.abs(k.y - y) < 0.01); pl.dims = pl.dims || []; pl.dims.push({id:uid(), dg:true, a:{n:n(0.15, 0.15).id, dx:0, dy:0, x:0.15, y:0.15}, b:{n:n(4.15, 3.15).id, dx:0, dy:0, x:4.15, y:3.15}, H:true, o:0, v:''}); update(true); }
    return G.comps.map(c => c.rec && c.rec.nome); }, [id, piano_, !!pre]);
  const stato = () => p.evaluate(() => { const g = ui.guide; if (!g) return null; const it = guideList().find(x => x.k === g.cur) || {hb:{}, H:true};
    return {stanza:stanzaNome(g.room), tasto:document.querySelector('[data-guide] span').textContent, sub:(document.querySelector('#inl .ms') || {}).textContent.replace('Misura guidata · ', ''), kind:it.hb.kind, vert:!it.H, alto:it.face > 4}; });
  const scrivi = async v => { await p.keyboard.type(v); await p.keyboard.press('Enter'); await p.waitForTimeout(150); };
  const toast = () => p.evaluate(() => document.querySelector('#toast').textContent);
  async function giro(nome, piano_, opz = {}) {
    console.log('==', nome, JSON.stringify(await nuovo('g' + nome, piano_, opz.pre)));
    if (opz.parte) await p.evaluate(() => { ui.sel = {k:'r', id:G.comps[1].rec.id}; });
    await p.click('[data-guide]'); await p.waitForTimeout(250);
    const seq = [], avvisi = []; let saltata = false;
    for (let n = 0; n < 40; n++) {
      const s = await stato(); if (!s) break; seq.push(`${s.tasto} | ${s.sub}`);
      if (opz.foto && n === 1) await p.screenshot({path:require('path').join(OUT, 'guidastanza.png')});
      await p.evaluate(() => { document.querySelector('#toast').textContent = ''; });
      if (opz.salta && !saltata && s.stanza === opz.salta) { saltata = true; await p.click('#inl [data-k="skip"]'); await p.waitForTimeout(200); }
      else await scrivi(s.kind === 'q' ? (opz.diag || '5,42') : s.vert ? (piano_ === 'due' ? '4,00' : '3,00') : piano_ === 'due' ? (s.alto ? '9,55' : '9,40') : '4,00');
      const t = await toast(); if (/chiude/.test(t)) avvisi.push(t);
    }
    console.log('sequenza', JSON.stringify(seq)); console.log('avvisi', JSON.stringify(avvisi)); console.log('fine', JSON.stringify(await stato()), await toast());
  }
  await giro('tre_stanze', 'tre', {foto:true});
  await giro('parte_dalla_selezionata', 'tre', {parte:true});
  await giro('con_una_saltata', 'tre', {salta:'Ambiente 2'});
  await giro('con_dente', 'due', {pre:true});
  await giro('diagonale_giusta', 'diag');
  await giro('diagonale_storta', 'diag', {diag:'5,00'});
  console.log('errors', errs); await b.close();
})();
