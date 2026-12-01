// graphify non legge i .html: copia il codice dell'app in grafo/app.js, con gli stessi numeri di riga di index.html.
// Serve solo al grafo: l'app non lo usa. Si rigenera con «npm run grafo».
const fs = require('fs'), path = require('path');
const righe = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').split(/\r?\n/);
// il blocco dell'app è il <script> senza attributi più lungo (così restano fuori le librerie incollate)
let best = null, da = -1;
righe.forEach((r, i) => {
  if (r.trim() === '<script>') da = i;
  else if (da >= 0 && r.trim() === '</script>') { if (!best || i - da > best[1] - best[0]) best = [da, i]; da = -1; }
});
if (!best) throw new Error('blocco <script> dell\'app non trovato in index.html');
const out = righe.map((r, i) => i > best[0] && i < best[1] ? r : '');
out[0] = '// FILE GENERATO da grafo/estrai.js: non modificare. Le righe corrispondono a index.html.';
if (out.length !== righe.length) throw new Error('numero di righe diverso');
new (require('vm').Script)(out.join('\n'));   // controllo: il codice estratto è JavaScript valido
fs.writeFileSync(path.join(__dirname, 'app.js'), out.join('\n'));
console.log(`grafo/app.js: righe ${best[0] + 2}-${best[1]} di index.html`);
