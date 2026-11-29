const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const { chromium } = require('playwright');
// Sezione a metà: il primo punto toccato (ui.sezA) non deve restare se cambio strumento o apro un altro rilievo
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1300,height:900}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || APP); await p.evaluate(() => localStorage.clear()); await p.reload();
  const nuovo = id => p.evaluate(id => { R = blank(); R.id = id; ui.undo = []; ui.redo = []; tab = 'pianta'; render(); ui.view = {x:-3, y:-6, s:55}; update(true); }, id);
  await nuovo('a');
  const box = await p.evaluate(() => { const r = $('#svg').getBoundingClientRect(); return [r.left, r.top]; });
  const tap = async (x, y) => { const s = await p.evaluate(([x, y]) => [SX(x), SY(y)], [x, y]); await p.mouse.click(box[0] + s[0], box[1] + s[1]); await p.waitForTimeout(60); };
  const out = {};
  await p.click('[data-fly="quota"]'); await p.click('[data-mode="sez"]'); await tap(1, 1);
  out.primoPunto = await p.evaluate(() => ui.sezA);
  await p.click('[data-fly="sel"]'); await p.click('[data-mode="select"]');
  out.dopoSeleziona = await p.evaluate(() => ui.sezA);
  await p.click('[data-fly="quota"]'); await p.click('[data-mode="sez"]'); await tap(6, 4);   // deve essere un primo punto nuovo, non la fine della sezione di prima
  out.sezioniDopoSeleziona = await p.evaluate(() => ({n:(R.sez || []).length, sezA:ui.sezA}));
  await p.evaluate(() => { const r = blank(); r.id = 'b'; openRilievo(r); tab = 'pianta'; render(); ui.view = {x:-3, y:-6, s:55}; update(true); });
  out.altroRilievo = await p.evaluate(() => ui.sezA);
  await p.click('[data-fly="quota"]'); await p.click('[data-mode="sez"]'); await tap(6, 4);
  out.sezioniAltroRilievo = await p.evaluate(() => (R.sez || []).length);
  console.log(JSON.stringify(out)); console.log('errors', errs); await b.close();
})();
