// Service worker: se per un momento il sito risponde con un errore (o con la pagina di accesso di un wi-fi), la copia salvata dell'app non deve essere rovinata: senza rete l'app deve aprirsi lo stesso.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), TIPI = {'.html':'text/html', '.js':'text/javascript', '.webmanifest':'application/manifest+json', '.png':'image/png'};
const { chromium } = require('playwright');
let guasto = null;   // null = tutto bene, altrimenti [stato, testo]
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (guasto && guasto[0] === 0 && (u === '/' || u === '/index.html')) return setTimeout(() => { r.writeHead(200, {'content-type':'text/html'}); r.end(fs.readFileSync(path.join(ROOT, 'index.html'))); }, 12000);
  if (guasto && (u === '/' || u === '/index.html')) { r.writeHead(guasto[0], {'content-type':'text/html'}); return r.end(guasto[1]); }
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('no'); }
  r.writeHead(200, {'content-type':TIPI[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise(s => srv.listen(0, '127.0.0.1', s)); const url = 'http://localhost:' + srv.address().port + '/';
  process.on('exit', () => {}); const b = await chromium.launch(), ctx = await b.newContext(), p = await ctx.newPage();
  await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(800); await p.reload(); await p.waitForTimeout(500);
  console.log('app aperta con rete:', await p.evaluate(() => typeof render === 'function'));
  await ctx.setOffline(true); await p.goto(url).catch(() => {}); await p.waitForTimeout(400); console.log('controllo: senza rete, copia buona, l\'app si apre:', await p.evaluate(() => typeof render === 'function').catch(() => false)); await ctx.setOffline(false);
  for (const [nome, g] of [['errore 500', [500, '<h1>Errore del server</h1>']]]) {
    // nuova pagina pulita a ogni giro: rimette la copia buona
    guasto = null; await p.goto(url); await p.waitForTimeout(500);
    guasto = g; await p.goto(url); await p.waitForTimeout(500);
    guasto = null; await ctx.setOffline(true);
    await p.goto(url).catch(() => {}); await p.waitForTimeout(500);
    console.log(nome + ': dopo, senza rete, l\'app si apre:', await p.evaluate(() => typeof render === 'function').catch(() => false));
    await ctx.setOffline(false);
  }
  // rete lentissima (campagna, una tacca): l'app deve aprirsi dalla copia salvata entro pochi secondi, non dopo mezzo minuto
  guasto = null; await p.goto(url); await p.waitForTimeout(500); guasto = [0]; const t0 = Date.now();
  await p.goto(url, {timeout:40000}).catch(() => {}); const sec = (Date.now() - t0) / 1000;
  console.log('rete lenta: app aperta in meno di 8 secondi:', sec < 8 && await p.evaluate(() => typeof render === 'function').catch(() => false));
  await b.close(); srv.close(); process.exit(0);
})();
