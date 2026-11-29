// «Importa» un .json con campi mancanti (piano senza muri, opzioni nulle, nessun piano valido): l'app non deve bloccarsi, neanche alla riapertura.
const APP = require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href;
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, {recursive: true});
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const casi = {
    'opzioni nulle': d => { d.opt = null; },
    'secondo piano senza muri': d => { d.piani.push({id:'p9', nome:'Piano primo', ver:0}); },
    'secondo piano vuoto': d => { d.piani.push(null); },
    'cur fuori': d => { d.cur = 7; },
  };
  for (const [nome, f] of Object.entries(casi)) {
    const p = await b.newPage({viewport:{width:1280, height:854}}), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { console.log('   finestrella:', d.message().slice(0, 100)); d.accept(); });
    await p.goto(process.argv[2] || APP); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
    const d = await p.evaluate(() => { const r = demo(); r.demo = false; r.id = 'imp1'; r.nome = 'Da importare'; return r; }); f(d);
    const file = path.join(OUT, 'importmalato.json'); fs.writeFileSync(file, JSON.stringify(d));
    await p.setInputFiles('#fImp', file); await p.waitForTimeout(800);
    const e1 = errs.length;
    const salvati = await p.evaluate(() => arcIndex().length); await p.reload(); await p.waitForTimeout(500);
    const home = await p.evaluate(() => (document.querySelector('#main') || {innerText:''}).innerText.length > 0).catch(() => false);
    console.log(nome + ': rilievi salvati nel menu', salvati, '| errori all\'importazione', e1, '| dopo riapertura: errori', errs.length - e1, '| menu visibile', home);
    await p.close();
  }
  await b.close();
})();
