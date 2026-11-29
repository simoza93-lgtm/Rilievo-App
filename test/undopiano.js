// «Annulla» dopo «Mostra in pianta» da una foto di un altro piano: non deve sovrascrivere quel piano con il disegno dell'altro.
const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport:{width:1280, height:854}}), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(process.argv[2] || APP); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(async () => {
    R = demo(); R.demo = false; R.id = 'u1'; R.nome = 'Due piani';
    const p2 = JSON.parse(JSON.stringify(R.piani[0])); p2.id = 'p2'; p2.nome = 'Piano primo'; p2.walls = p2.walls.slice(0, 3); R.piani.push(p2);
    R.cur = 0; arcPut(R); tab = 'pianta'; render();
    // una modifica sul piano terra: entra nella pila di «Annulla»
    pushUndo(); (piano().notes = piano().notes || []).push({id:'nn', x:1, y:1, t:'prova'}); update(true);
    await fPut({id:'f1', ril:R.id, piano:'p2', data:'2026-11-28T10:01', nome:'', blob:new Blob(['x'], {type:'image/jpeg'}), type:'image/jpeg', size:1, fname:'a.jpg', thumb:'data:image/jpeg;base64,AAAA', w:10, h:10, x:1, y:1});
    ui.fotos = null; tab = 'foto'; render(); await loadFotos(true);
  });
  console.log('prima:', await p.evaluate(() => R.piani.map(x => x.id + ' ' + x.nome + (x.walls.length > 10 ? ' (piano grande)' : ' (piano piccolo)')).join(' | ')));
  await p.evaluate(() => openFoto('f1')); await p.waitForTimeout(300); await p.click('#fvPlan'); await p.waitForTimeout(400);
  console.log('aperto:', await p.evaluate(() => 'tab ' + tab + ', piano ' + piano().nome));
  await p.evaluate(() => undo());
  console.log('dopo annulla:', await p.evaluate(() => R.piani.map(x => x.id + ' ' + x.nome + (x.walls.length > 10 ? ' (piano grande)' : ' (piano piccolo)')).join(' | ')));
  console.log('errori:', errs.length);
  await b.close();
})();
