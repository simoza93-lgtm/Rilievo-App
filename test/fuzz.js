const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const { chromium } = require('playwright');
// Prova «a caso» con seme fisso: sequenze di azioni sul disegno (tratti, Linea, Costruzione, Parallela, Taglia, Estendi,
// annulla/ripeti, rotazione, zoom, piani, sezioni, impostazioni). Cerca errori JavaScript, NaN a schermo, pagina bianca.
//   node test/fuzz.js [seme] [giri] [passi]      (nel test generale gira con pochi giri: l'uscita è sempre uguale)
const SEME = +(process.argv[2] || 1), GIRI = +(process.argv[3] || 3), PASSI = +(process.argv[4] || 40), LUNGA = process.argv.length > 2;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
(async () => {
  const b = await chromium.launch();
  const trovati = [];
  for (let g = 0; g < GIRI; g++) {
    const rnd = mulberry(SEME * 1000 + g), ri = n => Math.floor(rnd() * n), pick = a => a[ri(a.length)];
    const p = await b.newPage({viewport:{width:1300,height:900}});
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(APP); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.evaluate(() => { R = blank(); R.id = 'fz'; tab = 'pianta'; render(); ui.view = {x:-3, y:-6, s:55}; 
      const pl = piano(), st = (pts, tipo) => { ui.newType = tipo; const sp = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i+1]; for (let k = 0; k < 6; k++) sp.push([SX(a[0] + (c[0]-a[0])*k/6), SY(a[1] + (c[1]-a[1])*k/6)]); } sp.push([SX(pts[pts.length-1][0]), SY(pts[pts.length-1][1])]); finishStroke(sp); };
      st([[0,0],[8,0],[8,6],[0,6],[0,0]], 'P'); st([[4,0],[4,6]], 'T'); G = geometry(pl);
      const wh = pl.walls.filter(w => isH(nd(pl,w.a), nd(pl,w.b)))[0]; wh.ap = [{id:uid(), tipo:'finestra', d:'1,00', l:'1,20', h:'1,40', dav:'0,90', inv:false, dp:true, lp:true}, {id:uid(), tipo:'porta', d:'5,00', l:'0,90', h:'2,10', dav:'0', inv:false, dp:true, lp:true}];
      update(true); const t = document.querySelector('#toast'); if (t) t.style.pointerEvents = 'none'; });
    const log = [];
    const box = async () => p.evaluate(() => { const r = $('#svg').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    const pt = () => [Math.round(rnd() * 100) / 10 - 1, Math.round(rnd() * 70) / 10 - 1];   // metri, griglia 0,1
    const sch = async (x, y) => { const s = await p.evaluate(([x, y]) => [SX(x), SY(y)], [x, y]); const bx = await box(); return [bx[0] + s[0], bx[1] + s[1]]; };
    const clic = async sel => p.evaluate(s => { const e = document.querySelector(s); if (e && !e.disabled) { e.click(); return true; } return false; }, sel);
    const modo = async m => { const grp = ['costr','linea','paral','taglia','estendi'].includes(m) ? 'disegno' : null;
      if (grp && !(await p.evaluate(s => !!document.querySelector(s), `[data-mode="${m}"]`))) await clic(`[data-fly="${grp}"]`);
      return clic(`[data-mode="${m}"]`); };
    const drag = async (a, c) => { const A = await sch(...a), C = await sch(...c); await p.mouse.move(...A); await p.mouse.down(); for (let k = 1; k <= 5; k++) await p.mouse.move(A[0] + (C[0] - A[0]) * k / 5, A[1] + (C[1] - A[1]) * k / 5); await p.mouse.up(); };
    const tap = async a => { const A = await sch(...a); await p.mouse.click(...A); };
    const azioni = [
      async () => { await modo('draw'); await p.evaluate(t => { ui.newType = t; }, pick(['P','T'])); const a = pt(), c = pt(); log.push('tratto ' + a + ' > ' + c); await drag(a, c); },
      async () => { await modo('draw'); const a = pt(); const pts = [a, [a[0] + 4, a[1]], [a[0] + 4, a[1] + 3], [a[0], a[1] + 3], a]; log.push('stanza ' + a); for (let i = 0; i < 4; i++) await drag(pts[i], pts[i + 1]); },
      async () => { const m = pick(['linea','costr']); await modo(m); const a = pt(), c = pt(); log.push(m + ' ' + a + ' > ' + c); await drag(a, c); },
      async () => { await modo('paral'); const a = pt(), c = pt(); log.push('paral ' + a + ' ' + c); await tap(a); await tap(c); },
      async () => { const m = pick(['taglia','estendi']); await modo(m); const a = pt(); log.push(m + ' ' + a); await tap(a); },
      async () => { await modo('select'); const a = pt(); log.push('seleziona ' + a); await tap(a); },
      async () => { await modo('gomma'); const a = pt(); log.push('gomma ' + a); await tap(a); },
      async () => { await modo('ink'); const a = pt(), c = pt(); log.push('ink ' + a + ' > ' + c); await drag(a, c); },
      async () => { log.push('annulla'); await clic('#bUndo'); },
      async () => { log.push('ripeti'); await clic('#bRedo'); },
      async () => { log.push('annulla+ripeti uguali'); const r = await p.evaluate(() => { const J = () => JSON.stringify(piano()).replace(/"_new":true,/g, ''); const a = J(); undo(); const m = J(); redo(); const c = J(); let d = ''; if (a !== c) { const A = JSON.parse(a), C = JSON.parse(c); for (const k of new Set([...Object.keys(A), ...Object.keys(C)])) if (JSON.stringify(A[k]) !== JSON.stringify(C[k])) d += k + ': ' + String(JSON.stringify(A[k])).slice(0, 200) + ' => ' + String(JSON.stringify(C[k])).slice(0, 200) + ' | '; } return {a, c, d, mid: m === a}; }); if (r.a !== r.c && !r.mid) throw new Error('UNDOREDO ' + r.d); },
      async () => { log.push('ruota'); await clic(pick(['#bRotL','#bRotR','#bRot0'])); },
      async () => { const a = await box(); log.push('zoom'); await p.mouse.move(a[0] + a[2] / 2, a[1] + a[3] / 2); await p.mouse.wheel(0, pick([-300, 300, -900, 900])); },
      async () => { log.push('adatta'); await clic('#bFit'); },
      async () => { const n = pick(['Piano terra','Piano primo','Interrato','Piano secondo','Sottotetto']); log.push('piano+ ' + n); await p.evaluate(n => { if (R.piani.length < 5) aggiungiPiano(n); }, n); },
      async () => { const i = ri(3); log.push('cambiaPiano ' + i); await p.evaluate(i => { if (i < R.piani.length) cambiaPiano(i); }, i); },
      async () => { if (ri(4)) return; log.push('eliminaPiano'); await p.evaluate(i => { if (R.piani.length > 1) eliminaPiano(i % R.piani.length); }, ri(5)); },
      async () => { const d = pick([-1, 1]); log.push('spostaPiano ' + d); await p.evaluate(([i, d]) => spostaPiano(i % R.piani.length, d), [ri(5), d]); },
      async () => { await modo('sez'); const a = pt(), c = pt(); log.push('sezione ' + a + ' ' + c); await tap(a); await tap(c); },
      async () => { log.push('sezione elimina'); await modo('select'); const q = await p.evaluate(() => (R.sez || [])[0] && piano() && [R.sez[0].a, R.sez[0].b]); if (q) { await tap([(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2]); await clic('[data-sezdel]'); } },
      async () => { log.push('sezione vedi'); const i = await p.evaluate(() => (R.sez || []).length ? 0 : -1); if (i >= 0) { await p.evaluate(() => { ui.sel = {k:'sez', id:R.sez[0].id}; renderSide(); }); await clic('[data-sezgo]'); await p.waitForTimeout(30); await p.evaluate(() => { vai('pianta'); }); } },
      async () => { log.push('sezione gira'); await p.evaluate(() => { if ((R.sez || [])[0]) { ui.sel = {k:'sez', id:R.sez[0].id}; renderSide(); } }); await clic('[data-sezgira]'); },
      async () => { log.push('elimina ambiente'); await clic('#bDelAmb'); },
      async () => { const t = pick(['cfg','calc','set','foto','pianta']); log.push('pagina ' + t); await p.evaluate(t => vai(t), t); await p.waitForTimeout(20); await p.evaluate(() => vai('pianta')); },
      async () => { log.push('piani dialogo'); await clic('#bPiani'); await p.evaluate(() => { const d = $('#dPiani'); if (d && d.open) d.close(); }); },
      async () => { log.push('script e sezioni'); const r = await p.evaluate(() => { const o = []; try { R.piani.forEach((pl, i) => { const t = genScript(pl); if (/NaN|undefined|Infinity/.test(t)) o.push('script piano ' + i + ': ' + (t.match(/.{0,40}(NaN|undefined|Infinity).{0,20}/) || [''])[0]); });
          (R.sez || []).forEach((q, i) => { const d = sezDati(i), sv = sezioneSvg(d), sc = genScriptSez(d, d.nome); if (/NaN|undefined|Infinity/.test(sv)) o.push('svg sez ' + i + ': ' + (sv.match(/.{0,40}(NaN|undefined|Infinity).{0,20}/) || [''])[0]); if (/NaN|undefined|Infinity/.test(sc)) o.push('script sez ' + i + ': ' + (sc.match(/.{0,40}(NaN|undefined|Infinity).{0,20}/) || [''])[0]); }); } catch (e) { o.push('ECCEZIONE ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } return o; }); if (r.length) throw new Error('ESPORTA ' + r.join(' | ')); },
      async () => { const v = pick(['1,00','2,35','3,90','0,05','7,50','12,00','4,00','0','-1','abc']); log.push('misura ' + v); await p.evaluate(([k, v]) => { const pl = piano(); G = geometry(pl); const rs = G.runs || []; if (!rs.length) return; const r = rs[k % rs.length]; setMeasure(pl, 'r', r.key, v); update(true); }, [ri(99), v]); },
      async () => { const t = pick(['finestra','porta','uscita','ingresso','varco']); log.push('apertura ' + t); await p.evaluate(([k, t, d, l]) => { const pl = piano(); if (!pl.walls.length) return; pushUndo(); const w = pl.walls[k % pl.walls.length]; (w.ap = w.ap || []).push({id:uid(), tipo:t, d, l, h:'1,40', dav:'0,90', inv:false, dp:true, lp:true}); update(true); }, [ri(99), t, pick(['0,20','1,50','3,00','9,00']), pick(['0,80','1,20','2,50','6,00'])]); },
      async () => { const t = pick(['dritta','L','U','chiocciola','asc','lift']); log.push('scala ' + t); await clic('[data-cat="scale"]'); if (!(await clic(`#appan [data-ap="sc:${t}"]`))) return; const a = pt(), c = [a[0] + 0.5, a[1]]; await drag(a, c); await p.evaluate(() => { const pl = piano(); if (pl.stairs && pl.stairs.length) { ui.sel = {k:'s', id:pl.stairs[pl.stairs.length - 1].id}; renderSide(); } }); },
      async () => { const v = pick(['2','0','-3','abc','1,20','99','']), r1 = rnd(), r2 = rnd(); log.push('campo scala ' + v); await p.evaluate(([v, r1, r2]) => { const es = [...document.querySelectorAll('#side [data-st]')]; if (!es.length) return; const e = es[Math.floor(r1 * es.length)]; if (e.tagName === 'SELECT') e.selectedIndex = Math.floor(r2 * e.options.length); else if (e.type === 'checkbox') e.checked = !e.checked; else e.value = v; e.dispatchEvent(new Event('input', {bubbles:true})); e.dispatchEvent(new Event('change', {bubbles:true})); }, [v, r1, r2]); },
      async () => { log.push('tasto Canc'); await p.keyboard.press(pick(['Delete','Backspace','Escape'])); },
    ];
    let ultimo = '';
    for (let i = 0; i < PASSI; i++) {
      const n0 = errs.length;
      try { await p.evaluate(() => { if (tab !== 'pianta') vai('pianta'); }); await pick(azioni)(); } catch (e) { errs.push('PLAYWRIGHT ' + e.message.split('\n')[0]); }
      await p.waitForTimeout(15);
      // controlli: niente NaN nel disegno e nella pagina, pagina non bianca, piano corrente valido
      const st = await p.evaluate(() => {
        const o = {}; try { const s = document.querySelector('#svg'); o.nan = !!s && /NaN|undefined|Infinity/.test(s.innerHTML.replace(/<text[^>]*>[^<]*<\/text>/g, t => /NaN|undefined|Infinity/.test(t) ? t : '')); const tx = document.body.innerText; o.nanTxt = /\bNaN\b|undefined|Infinity/.test(tx) ? (tx.match(/.{0,30}(\bNaN\b|undefined|Infinity).{0,30}/) || [''])[0] : '';
          o.vuota = !document.querySelector('#cv') && !document.querySelector('#home') && document.body.innerText.length < 20;
          o.cur = R.cur >= 0 && R.cur < R.piani.length; o.tab = tab;
          const pl = piano(); o.nodiOk = pl.walls.every(w => pl.nodes.some(n => n.id === w.a) && pl.nodes.some(n => n.id === w.b));
          o.coordNaN = pl.nodes.some(n => !isFinite(n.x) || !isFinite(n.y)) || pl.walls.some(w => w.sp != null && !isFinite(w.sp));
          o.sezNaN = (R.sez || []).some(q => q.a.concat(q.b).some(v => !isFinite(v)));
          o.view = !isFinite(ui.view.x) || !isFinite(ui.view.y) || !isFinite(ui.view.s) || ui.view.s <= 0;
        } catch (e) { o.exc = e.message; } return o; });
      if (st.exc || st.nan || st.nanTxt || st.vuota || st.cur === false || st.nodiOk === false || st.coordNaN || st.sezNaN || st.view) errs.push('STATO ' + JSON.stringify(st));
      ultimo = log[log.length - 1] || ultimo;
      if (errs.length > n0) { trovati.push({giro:g, passo:i, azione:ultimo, errori:errs.slice(n0), sequenza:log.slice(-12)}); break; }
    }
    if (!errs.length) { const pre = await p.evaluate(() => { save(false); return [R.id, R.piani.length, R.piani.map(q => q.walls.length).join(','), (R.sez || []).length]; }); await p.waitForTimeout(80); await p.reload(); await p.waitForTimeout(300);
      const post = await p.evaluate(() => { try { if (typeof R === 'undefined' || !R) return 'R vuoto'; const id = R.id; return [id, R.piani.length, R.piani.map(q => q.walls.length).join(','), (R.sez || []).length, document.body.innerText.length > 20 ? 'ok' : 'bianca']; } catch (e) { return 'ECC ' + e.message; } });
      if (errs.length || JSON.stringify(pre.slice(0, 4)) !== JSON.stringify(post.slice ? post.slice(0, 4) : post)) trovati.push({giro:g, azione:'salva e riapri', pre, post, errori:errs}); }
    if (process.env.FZ_STAT) console.log('fine giro', g, JSON.stringify(await p.evaluate(() => ({piani:R.piani.map(q => [q.walls.length, (q.rooms||[]).length, (q.stairs||[]).length, (q.ink||[]).length]), sez:(R.sez||[]).length, undo:ui.undo.length})))); 
    await p.close();
  }
  if (LUNGA) console.log(JSON.stringify(trovati, null, 1));
  console.log('errori trovati', trovati.length);
  await b.close();
})();
