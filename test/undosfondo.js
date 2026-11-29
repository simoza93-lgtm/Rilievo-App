// «Elimina» la planimetria di sfondo e poi «Annulla»: l'immagine deve tornare davvero (anche dopo aver chiuso e riaperto l'app).
const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport:{width:1280, height:854}}), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(process.argv[2] || APP); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(async () => {
    R = demo(); R.demo = false; R.id = 'sf1'; R.nome = 'Con sfondo'; arcPut(R); tab = 'pianta'; render();
    const c = document.createElement('canvas'); c.width = 400; c.height = 300; c.getContext('2d').fillRect(0, 0, 400, 300);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.8));
    await bgPut({id:'sfondoA', ril:R.id, blob}); piano().bg = {id:'sfondoA', pw:400, ph:300, ox:-1, oy:9, m:0.01, rot:0, op:0.35, hide:false, lock:false}; save(); draw();
    ui.sel = {k:'bg'}; renderSide();
  });
  const stato = () => p.evaluate(async () => 'sfondo nel piano: ' + !!piano().bg + ' | immagine salvata: ' + (piano().bg ? !!(await bgGet(piano().bg.id)) : '-'));
  console.log('prima:', await stato());
  await p.click('#bBgDel'); await p.waitForTimeout(300); console.log('eliminato:', await stato());
  await p.evaluate(() => undo()); await p.waitForTimeout(300); console.log('dopo annulla:', await stato());
  console.log('errori:', errs.length);
  await b.close();
})();
