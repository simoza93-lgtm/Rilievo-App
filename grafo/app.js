// FILE GENERATO da grafo/estrai.js: non modificare. Le righe corrispondono a index.html.















































































































































































































































































































































"use strict";
/* ================= utilità ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const num = v => { if (typeof v === 'number') return v; const n = parseFloat(String(v ?? '').replace(',', '.').trim()); return isFinite(n) ? n : NaN; };
const f2 = n => isFinite(n) ? n.toFixed(2).replace('.', ',') : '—';
const fN = v => String(+(+v).toFixed(3)).replace('.', ',');
const r4 = v => Math.round(v * 10000) / 10000;
const EPS = 0.0005;
const today = () => new Date().toISOString().slice(0, 10);
const ascii = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7E]/g, '').trim();

const DEST = {'Marciapiede':'E','Terrazzo':'E','Balcone':'E','Soggiorno':'A','Cucina':'A','Soggiorno-cucina':'A','Camera':'A','Studio':'A','Bagno':'C','Disimpegno':'C','Corridoio':'C','Ripostiglio':'C','Lavanderia':'C','Cantina':'C','Garage':'C','Altro':'C'};
const TIPI_AP = {finestra:'Finestra', uscita:'Porta-finestra', porta:'Porta', ingresso:'Ingresso', varco:'Varco (senza infisso)'};
// «Incassata» tra le aperture: si posa come una finestra con la parte larga (a scalino; strombata si sceglie nel pannello)
// tipi di porta (ap.pt): '' battente a un'anta, 2a doppia anta, am anta e mezza, sce scorrevole esterna, sco a scomparsa, lib a libro
const PORTE_T = {'':'Battente', '2a':'Doppia anta', am:'Anta e mezza', sce:'Scorrevole esterna', sco:'A scomparsa', lib:'A libro'};
// voci dei pannelli Porte e Finestre (a destra): chiave = ui.place
const AP_KIND = {
  porta:{cat:'porte', lab:'Porta battente', tipo:'porta', pt:'', l:'0,80'}, 'porta:2a':{cat:'porte', lab:'Porta a doppia anta', tipo:'porta', pt:'2a', l:'1,20'},
  'porta:am':{cat:'porte', lab:'Porta anta e mezza', tipo:'porta', pt:'am', l:'1,20'}, 'porta:sce':{cat:'porte', lab:'Porta scorrevole esterna', tipo:'porta', pt:'sce', l:'0,80'},
  'porta:sco':{cat:'porte', lab:'Porta a scomparsa', tipo:'porta', pt:'sco', l:'0,80'}, 'porta:lib':{cat:'porte', lab:'Porta a libro', tipo:'porta', pt:'lib', l:'0,80'}, 'porta:strom':{cat:'porte', lab:'Porta strombata', tipo:'porta', pt:'', inc:'strom', l:'0,80'},
  ingresso:{cat:'porte', lab:'Ingresso (portoncino)', tipo:'ingresso', l:'1,00', h:'2,10'}, varco:{cat:'porte', lab:'Varco (senza infisso)', tipo:'varco', l:'0,90'},
  finestra:{cat:'finestre', lab:'Finestra', tipo:'finestra', l:'1,20', h:'1,40', dav:'0,90'}, uscita:{cat:'finestre', lab:'Porta-finestra', tipo:'uscita', l:'1,20', h:'2,20'},
  incassata:{cat:'finestre', lab:'Finestra incassata a scalino', tipo:'finestra', inc:'scal', l:'1,20', h:'1,40', dav:'0,90'},
  strombata:{cat:'finestre', lab:'Finestra incassata strombata', tipo:'finestra', inc:'strom', l:'1,20', h:'1,40', dav:'0,90'}};
const apLab = (k, ap) => { if (ap) { if (ap.tipo === 'finestra' && ap.inc) return 'Finestra incassata'; if (ap.tipo === 'porta' && ap.inc) return ap.inc === 'strom' ? 'Porta strombata' : 'Porta a scalino'; if (ap.tipo === 'porta' && ap.pt && PORTE_T[ap.pt]) return 'Porta ' + PORTE_T[ap.pt].toLowerCase(); return TIPI_AP[ap.tipo] || TIPI_AP[k]; }
  return AP_KIND[k] ? AP_KIND[k].lab : TIPI_AP[k]; };
// misure proposte quando si posa un'apertura con i tasti rapidi (poi si correggono con il laser)
const DEF_AP = {finestra:{l:'1,20', h:'1,40', dav:'0,90'}, incassata:{l:'1,20', h:'1,40', dav:'0,90'}, uscita:{l:'1,20', h:'2,20', dav:''}, porta:{l:'0,80', h:'', dav:''}, ingresso:{l:'1,00', h:'2,10', dav:''}};

/* ================= stato ================= */
let R, G = null, tab = 'pianta';
const ui = {sezT:(() => { try { return localStorage.getItem('rilievo-stema') || null; } catch (e) { return null; } })(), pamb:(() => { try { return localStorage.getItem('rilievo-pamb') !== '0'; } catch (e) { return true; } })(), pnew:(() => { try { return localStorage.getItem('rilievo-pstile') === 'nuova'; } catch (e) { return false; } })(), mlib:(() => { try { return localStorage.getItem('rilievo-mlib') !== '0'; } catch (e) { return true; } })(), mnew:(() => { try { return localStorage.getItem('rilievo-mstile') !== 'classico'; } catch (e) { return true; } })(), labels:(() => { try { return localStorage.getItem('rilievo-etichette') !== '0'; } catch (e) { return true; } })(), mode:'draw', newType:'P', view:{x:-2, y:-2, s:45}, sel:null, W:800, H:560, undo:[], nbb:new Map()};

function blank() {
  return {nome:'', indirizzo:'', data:today(), fg:'', pla:'', sub:'', P:'0,30', T:'0,10', incP:'0,15', rai:'8', hA:'2,70', hC:'2,40',
    opt:{qInt:true, qExt:true, testi:true, porte:true, note:false, vani:true},
    piani:[{id:uid(), nome:'Piano terra', ver:0, nodes:[], walls:[], rooms:[]}], cur:0, demo:false};
}
const STUDIO0 = 'Studio Tecnico Geom. Cosenza Franco\nvia Sicilia 8, Tortoreto\ngeom.cosenzafranco@gmail.com\n+39 3472537595';
function studioTxt() { try { const v = localStorage.getItem('rilievo-studio'); return v === null ? STUDIO0 : v; } catch (e) { return STUDIO0; } }
const piano = () => R.piani[R.cur] || R.piani[0];
const P_ = () => num(R.P), T_ = () => num(R.T);
/* ---- finestre incassate (palazzi antichi): luce stretta da una faccia (ap.l, è l'infisso), parte larga dall'altra (ap.l2).
   ap.inc = 'scal' (a scalino) o 'strom' (strombata, fianchi obliqui); ap.lw = faccia larga (+1/-1, verso della normale del muro);
   ap.ris = risega dall'inizio del muro (dal bordo largo al bordo della luce), vuota = luce centrata; ap.l2p = larghezza larga proposta.
   La parte stretta è profonda incP() dalla sua faccia (Impostazioni). ---- */
const incP = () => { const v = num(R.incP); return v > 0 ? v : 0.15; };
const incTipo = t => t === 'finestra' || t === 'porta' || t === 'ingresso' || t === 'varco';   // porte comprese: anta e infisso stanno nella parte stretta
const incOk = (ap, t) => incTipo(ap.tipo) && (ap.inc === 'scal' || ap.inc === 'strom') && (ap.lw === 1 || ap.lw === -1) && num(ap.l2) > num(ap.l) + 0.005 && num(ap.l) > 0 && t > incP() + 0.02;
const risMis = ap => String(ap.ris ?? '').trim() !== '' && num(ap.ris) >= 0;
const risOf = ap => risMis(ap) ? num(ap.ris) : (num(ap.l2) - num(ap.l)) / 2;
const risOk = ap => risMis(ap) || (!ap.lp && !ap.l2p);
// come si vede il vano da una faccia del muro (lato r, segno sg): d0 = inizio rispetto alla luce, w = larghezza, prop = larghezza solo proposta
const apFace = (ap, t, sg) => incOk(ap, t) && ap.lw === sg ? {d0:-risOf(ap), w:num(ap.l2), prop:!!ap.l2p, wide:true, rok:risOk(ap)} : {d0:0, w:num(ap.l), prop:!!ap.lp, wide:false, rok:true};

/* ================= topologia ================= */
const nd = (pl, id) => pl.nodes.find(n => n.id === id);
const isH = (a, b) => Math.abs(b.x - a.x) >= Math.abs(b.y - a.y);
// muro obliquo (w.obl): né orizzontale né verticale. Il motore dei muri dritti (topo, lati, vani, griglia) non lo vede:
// ha un suo calcolo (T.oinfo) e, se nel piano ce n'è almeno uno, gli ambienti e i contorni si calcolano a poligoni.
const isObl = w => !!(w && w.obl);
const thick = w => { if (w.tipo === 'P') return P_(); if (w.tipo === 'T') return T_(); const s = num(w.sp); if (w.tipo === 'W') return s > 0.005 ? s : 0.05; /* ringhiera: 5 cm se non scritto */ if (w.tipo === 'S') return 0.02; /* superficie esterna: linea sottile */ return s > 0.02 ? s : T_(); };   // «Altro spessore» ancora vuoto o a metà (0, 0,…): vale come tramezzo
const layerOf = w => w.tipo === 'W' ? 'W' : w.tipo === 'S' ? 'E' : (w.tipo === 'P' || (w.tipo === 'X' && thick(w) >= P_() - EPS)) ? 'P' : 'I';
/* ---- layer dell'app: acceso/spento (👁) e bloccato (🔒), salvati nel rilievo (R.lay). Spento = non si vede e non si tocca;
   bloccato = si vede e gli snap lo agganciano, ma non si seleziona, non si sposta, non si cancella. Lo script esce sempre completo. ---- */
const LAYS = [['P', 'Muri perimetrali'], ['I', 'Tramezzi'], ['R', 'Porte e finestre'], ['E', 'Superfici esterne'], ['S', 'Scale e ascensore'], ['Q', 'Quote e misure'], ['N', 'Nomi e m²'],
  ['H', 'Note a mano'], ['D', 'Disegno (linee)'], ['C', 'Linee di costruzione'], ['F', 'Foto'], ['B', 'Sfondo'], ['G', 'Sagoma altro piano'], ['O', 'Nord']];
const lSt = id => ((typeof R !== 'undefined' && R && R.lay) || {})[id === 'W' ? 'R' : id] || {};   // le ringhiere stanno nel layer delle porte e finestre
const lOff = id => id === 'N' ? !ui.labels : id === 'C' ? !!(lSt('C').off || (R.opt && R.opt.csHide)) : !!lSt(id).off;
const lLk = id => !!lSt(id).lk;
const lUse = id => !lOff(id) && !lLk(id);   // si può selezionare e modificare
const inkLay = k => k.cs ? 'C' : k.lin ? 'D' : 'H';
const lSet = (id, f, v) => { R.lay = R.lay || {}; R.lay[id] = Object.assign({}, R.lay[id], {[f]:v}); if (id === 'C' && f === 'off') { R.opt = R.opt || {}; R.opt.csHide = v; } };
const tipoNome = w => w.tipo === 'P' ? 'perimetrale' : w.tipo === 'T' ? 'tramezzo' : w.tipo === 'W' ? 'ringhiera' : w.tipo === 'S' ? 'superficie esterna' : 'muro da ' + f2(thick(w)) + ' m';

function topo(pl) {
  const N = new Map(pl.nodes.map(n => [n.id, n])), at = new Map(), atO = new Map(), oinfo = new Map();
  pl.walls.forEach(w => { const m = isObl(w) ? atO : at; [w.a, w.b].forEach(id => { if (!m.has(id)) m.set(id, []); m.get(id).push(w); }); });
  pl.walls.forEach(w => { if (!isObl(w)) return; const a = N.get(w.a), b = N.get(w.b); if (!a || !b) return; const len = Math.hypot(b.x - a.x, b.y - a.y) || 1e-9, u = [(b.x - a.x) / len, (b.y - a.y) / len];
    oinfo.set(w.id, {w, a, b, t:thick(w), len, u, n:[-u[1], u[0]], o:0, obl:true}); });
  const info = new Map(), offs = new Map();
  pl.walls.forEach(w => {
    const a = N.get(w.a), b = N.get(w.b); if (!a || !b || isObl(w)) return;
    const H = isH(a, b), t = thick(w); let o = 0;
    if (w.filo === '+' || w.filo === '-') {
      // muro più spesso in linea: si cerca anche oltre i tratti dello stesso muro (stesso spessore e stesso filo), così un muro diviso da un tramezzo resta allineato
      let ref = 0; const seen = new Set([w]), q = [w];
      while (q.length) { const c = q.pop(); [c.a, c.b].forEach(id => (at.get(id) || []).forEach(x => { if (seen.has(x)) return; const xa = N.get(x.a), xb = N.get(x.b); if (!xa || !xb || isH(xa, xb) !== H) return; const tx = thick(x) || 0;
        if (tx > t + 1e-6) ref = Math.max(ref, tx); else if (Math.abs(tx - t) < 1e-6 && x.filo === w.filo) { seen.add(x); q.push(x); } })); }
      if (!(ref > t)) ref = t;   // nessun muro più spesso in linea (per esempio cambiato in tramezzo o cancellato): il muro torna centrato
      o = (w.filo === '+' ? 1 : -1) * (ref - t) / 2;
    }
    offs.set(w.id, o);
  });
  pl.walls.forEach(w => {
    const a = N.get(w.a), b = N.get(w.b); if (!a || !b || isObl(w)) return;
    const H = isH(a, b), t = thick(w);
    // estensione oltre il nodo fino alla faccia lontana dei muri perpendicolari (tiene conto di quelli a filo)
    const ded = (id, start) => { let m = -Infinity; (at.get(id) || []).forEach(x => { if (x === w) return; const xa = N.get(x.a), xb = N.get(x.b); if (xa && xb && isH(xa, xb) !== H) { const ox = offs.get(x.id) || 0, tx = thick(x) || 0; m = Math.max(m, start ? tx / 2 - ox : tx / 2 + ox); } }); return isFinite(m) ? m : 0; };   // può essere negativo: il muro perpendicolare a filo sta tutto oltre il nodo
    // tipo di attacco a ogni estremo: muro passante (thru), spigolo (corner), muro che prosegue (cont), libero (free)
    const endType = id => { const node = N.get(id); let up = false, dn = false, cont = false;
      (at.get(id) || []).forEach(o => { if (o === w) return; const oa = N.get(o.a), ob = N.get(o.b); if (!oa || !ob) return;
        if (isH(oa, ob) === H) cont = true; else { const other = o.a === id ? ob : oa, d = H ? other.y - node.y : other.x - node.x; if (d > 0) up = true; else dn = true; } });
      return cont ? 'cont' : (up && dn) ? 'thru' : (up || dn) ? 'corner' : 'free'; };
    const o = offs.get(w.id) || 0;
    info.set(w.id, {w, a, b, H, t, o, da:ded(w.a, true), db:ded(w.b, false), ta:endType(w.a), tb:endType(w.b), len:H ? b.x - a.x : b.y - a.y});
  });
  return {N, at, info, atO, oinfo};
}
// facce di un muro obliquo che passano per il nodo id: [{p, d}] (punto e direzione), lato + e lato −
function oblFaces(T, w, id) { const J = T.oinfo.get(w.id), node = T.N.get(id); if (!J || !node) return []; const h = J.t / 2;
  return [1, -1].map(s => ({p:[node.x + J.n[0] * s * h, node.y + J.n[1] * s * h], d:J.u, s})); }
// incrocio di due rette (punto + direzione): parametro lungo la prima, o null se parallele
function lineX(p1, d1, p2, d2) { const den = d1[0] * d2[1] - d1[1] * d2[0]; if (Math.abs(den) < 1e-9) return null; return ((p2[0] - p1[0]) * d2[1] - (p2[1] - p1[1]) * d2[0]) / den; }
// lato esterno: allo spigolo si aggiunge mezzo spessore del muro d'angolo, contro un muro passante si toglie (sporgenza dalla sua faccia)
const adj = (tp, d) => tp === 'thru' ? -d : tp === 'corner' ? d : 0;
const extLen = I => I.len + adj(I.ta, I.da) + adj(I.tb, I.db);
function lax(w, I) {
  const m = num(w.mis); if (!(m > 0)) return null;
  return w.rif === 'asse' ? m : w.rif === 'est' ? m - adj(I.ta, I.da) - adj(I.tb, I.db) : m + I.da + I.db;
}
const luce = I => I.len - I.da - I.db;
// muro obliquo visto dalle aperture: come T.info dei muri dritti (da, db = dove il muro è libero su tutte e due le facce),
// più l'inizio e la fine di ogni faccia (fa, fb: +1 = faccia sinistra andando da a verso b, −1 = destra), misurati lungo l'asse dal nodo a
function oAI(T, J) { const E = oblJ(T).ends, ea = E.get(J.w.id + ':' + J.w.a) || {l:0, r:0}, eb = E.get(J.w.id + ':' + J.w.b) || {l:0, r:0};
  return Object.assign({}, J, {da:Math.max(0, ea.l, ea.r), db:Math.max(0, eb.l, eb.r), fa:{1:ea.l, '-1':ea.r}, fb:{1:J.len - eb.r, '-1':J.len - eb.l}}); }
// punto di un muro: al = lungo il muro dal nodo a, ac = di traverso dall'asse (verso la normale)
const apPt = (I, al, ac) => I.obl ? [I.a.x + I.u[0] * al + I.n[0] * ac, I.a.y + I.u[1] * al + I.n[1] * ac] : I.H ? [I.a.x + al, I.a.y + (I.o || 0) + ac] : [I.a.x + (I.o || 0) + ac, I.a.y + al];
const oKey = (w, sg) => 'o:' + w.id + ':' + (sg > 0 ? '+' : '-');

/* ---- facce: ogni lato di una fila di muri allineati si misura da un muro all'altro di quel lato ---- */
function runsOf(pl, T) {
  const done = new Set(), runs = [];
  const perp = (nid, H, sg) => { let m = 0; const node = T.N.get(nid); (T.at.get(nid) || []).forEach(o => { const I = T.info.get(o.id); if (!I || I.H === H) return; const other = o.a === nid ? I.b : I.a, d = H ? other.y - node.y : other.x - node.x; if (Math.sign(d) === sg) m = Math.max(m, I.t); }); return m; };
  // un muro obliquo attaccato al nodo dal lato sg divide il lato in due
  const oblSide = (nid, H, sg) => { const node = T.N.get(nid); return ((T.atO && T.atO.get(nid)) || []).some(o => { const J = T.oinfo.get(o.id); if (!J) return false; const other = o.a === nid ? J.b : J.a, d = H ? other.y - node.y : other.x - node.x; return Math.sign(d) === sg; }); };
  // un lato prosegue nel muro allineato se la faccia di quel lato è la stessa (stesso spessore, o muro a filo da quel lato)
  const fc = (I, sg) => (I.o || 0) + sg * I.t / 2;
  const cont = (w, nid, sg) => { const I = T.info.get(w.id); return (T.at.get(nid) || []).find(o => { if (o === w) return false; const J = T.info.get(o.id); return J && J.H === I.H && Math.abs(fc(J, sg) - fc(I, sg)) < 1e-6; }); };
  [1, -1].forEach(sg => { const done = new Set();
  pl.walls.forEach(w => {
    if (done.has(w.id) || !T.info.get(w.id)) return;
    const chain = [w]; done.add(w.id);
    let cur = w, nid = w.a; for (;;) { const o = cont(cur, nid, sg); if (!o || done.has(o.id)) break; chain.unshift(o); done.add(o.id); nid = o.a === nid ? o.b : o.a; cur = o; }
    cur = w; nid = w.b; for (;;) { const o = cont(cur, nid, sg); if (!o || done.has(o.id)) break; chain.push(o); done.add(o.id); nid = o.a === nid ? o.b : o.a; cur = o; }
    const I0 = T.info.get(chain[0].id), H = I0.H, t = I0.t, nodes = [chain[0].a, ...chain.map(x => x.b)];
    {
      // start = inizio del lato (estremo a): la faccia comincia dopo il muro perpendicolare; fine = estremo b
      const pw = (id, side) => { const node = T.N.get(id), out = []; (T.at.get(id) || []).forEach(o => { const I = T.info.get(o.id); if (!I || I.H === H) return; const other = o.a === id ? I.b : I.a, d = H ? other.y - node.y : other.x - node.x; if (Math.sign(d) === side) out.push(I); }); return out; };
      // muro obliquo all'estremo: la faccia del lato si ferma dove incontra la faccia dell'obliquo (anche oltre il nodo)
      const oblE = (id, start) => { const ws = (T.atO && T.atO.get(id)) || []; if (!ws.length) return null; const node = T.N.get(id), ad = H ? [1, 0] : [0, 1], dir = start ? ad : [-ad[0], -ad[1]], pp = H ? [0, 1] : [1, 0], off = (I0.o || 0) + sg * t / 2;
        const p0 = [node.x + pp[0] * off, node.y + pp[1] * off]; let e = null;
        ws.forEach(o => { const ss = oblFaces(T, o, id).map(f => lineX(p0, dir, f.p, f.d)).filter(v => v != null && Math.abs(v) < 5); if (ss.length === 2) { const m = Math.max(...ss); e = e == null ? m : Math.max(e, m); } }); return e; };
      const endE = (id, isEnd, start) => {
        const eo = oblE(id, start);
        const on = pw(id, sg); if (on.length) return Math.max(...on.map(I => start ? I.t / 2 + (I.o || 0) : I.t / 2 - (I.o || 0)), eo == null ? -Infinity : eo);
        if (eo != null) return eo;
        if (!isEnd) return 0;
        const ot = pw(id, -sg); return ot.length ? -Math.max(...ot.map(I => start ? I.t / 2 - (I.o || 0) : I.t / 2 + (I.o || 0))) : 0; };
      let start = 0;
      for (let k = 1; k < nodes.length; k++) {
        const last = k === nodes.length - 1; if (!last && perp(nodes[k], H, sg) === 0 && !oblSide(nodes[k], H, sg)) continue;
        const p = nodes[start], q = nodes[k];
        runs.push({key:(sg > 0 ? '+' : '-') + ':' + ((T.N.get(p) || {}).jn || p) + ':' + ((T.N.get(q) || {}).jn || q), sg, H, t, o:I0.o || 0, p, q, walls:chain.slice(start, k), eA:endE(p, start === 0, true), eB:endE(q, last, false)});
        start = k;
      }
    }
  });
  });
  runs.forEach(r => { const P = T.N.get(r.p), Q = T.N.get(r.q); r.P = P; r.Q = Q; r.axis = r.H ? Q.x - P.x : Q.y - P.y; r.face = r.axis - r.eA - r.eB; r.mis = num((pl.fm || {})[r.key]); });
  return runs;
}
// faccia di una facciata spezzata da una ringhiera o da un muro attaccato da quel lato: intera esiste solo per il totale esterno
function runIntero(pl, runs, fc, sg) {
  const pz = runs.filter(r => r.sg === sg && r.walls.every(x => fc.walls.includes(x))).sort((a, b) => axC(a.P, a.H) - axC(b.P, b.H)), a = pz[0], u = pz[pz.length - 1];
  if (!a || a.p !== fc.A.id || u.q !== fc.B.id) return null;
  const key = (sg > 0 ? '+' : '-') + ':' + a.p + ':' + u.q, axis = axC(u.Q, fc.H) - axC(a.P, fc.H);
  return {key, sg, H:fc.H, t:a.t, o:a.o, p:a.p, q:u.q, P:a.P, Q:u.Q, walls:fc.walls, eA:a.eA, eB:u.eB, axis, face:axis - a.eA - u.eB, mis:num((pl.fm || {})[key]), ext:true, intero:true};
}
// i totali esterni scritti (pl.fx) la cui faccia ora è spezzata: restano totali esterni di quella facciata
function totaliSpezzati(pl, runs, facs) {
  return Object.keys(pl.fx || {}).filter(k => !runs.some(r => r.key === k)).map(k => { const [s, a, b] = k.split(':'), fc = facs.find(f => f.A.id === a && f.B.id === b); return fc && runIntero(pl, runs, fc, s === '+' ? 1 : -1); }).filter(Boolean);
}
const latoNome = r => r.H ? (r.sg > 0 ? 'lato sopra' : 'lato sotto') : (r.sg > 0 ? 'lato destro' : 'lato sinistro');

/* ---- vani lungo un lato e quote parziali ----
   la posizione di un vano si misura in pianta: dall'inizio del lato (spigolo interno) o dalla fine del vano prima.
   ap.pos = {k: lato, v: misura, prev: vano prima o ''}; ap.dp = distanza proposta (dallo schizzo); ap.lp = larghezza proposta.
   pl.fl[lato] = ultima parziale (dall'ultimo vano allo spigolo in fondo). */
const axC = (n, H) => H ? n.x : n.y;
function runOps(pl, T, r) {
  const fa = axC(r.P, r.H) + r.eA, fb = axC(r.Q, r.H) - r.eB, ops = [];
  r.walls.forEach(w => { const I = T.info.get(w.id); if (!I) return;
    (w.ap || []).forEach(ap => { const l = num(ap.l), d = num(ap.d); if (!(l > 0) || !isFinite(d)) return; const F = apFace(ap, I.t, r.sg);
      const s = axC(I.a, I.H) + I.da + d + F.d0; if (s < fa - 0.01 || s + F.w > fb + 0.01) return; ops.push({ap, w, I, s, e:s + F.w, F}); }); });
  return {fa, fb, ops:ops.sort((a, b) => a.s - b.s)};
}
// posizione di ogni vano come nodo + distanza lungo il muro; ok = viene tutta da misure prese
function apAnchors(pl, T, runs) {
  const byKey = new Map(runs.map(r => [r.key, r])), all = new Map(), out = new Map(), busy = new Set();
  pl.walls.forEach(w => (w.ap || []).forEach(ap => all.set(ap.id, {ap, w})));
  const fromEnd = new Map();
  Object.keys(pl.fl || {}).forEach(k => { const r = byKey.get(k), L = num(pl.fl[k]); if (!r || !(L >= 0)) return; const ops = runOps(pl, T, r).ops; if (ops.length) fromEnd.set(ops[ops.length - 1].ap.id, {r, L}); });
  const get = id => {
    if (out.has(id)) return out.get(id); const x = all.get(id); if (!x || busy.has(id)) return null; busy.add(id);
    const {ap, w} = x, I = T.info.get(w.id); let A = null;
    const p = ap.pos;
    if (I && p && byKey.has(p.k) && num(p.v) >= 0) { const r = byKey.get(p.k), F = apFace(ap, I.t, r.sg);   // misurata sulla faccia larga: arriva al bordo largo
      if (!p.prev) A = {n:r.p, off:r.eA + num(p.v) - F.d0, ok:F.rok, src:'pos'};
      else { const B = get(p.prev), pa = all.get(p.prev), Ip = pa && T.info.get(pa.w.id); if (B && pa && Ip && num(pa.ap.l) > 0) { const Fp = apFace(pa.ap, Ip.t, r.sg);
        A = {n:B.n, off:B.off + Fp.d0 + Fp.w + num(p.v) - F.d0, ok:B.ok && !Fp.prop && Fp.rok && F.rok, src:'pos'}; } } }
    // posizione ancora proposta ma ultima parziale misurata: il vano si misura dallo spigolo in fondo al lato (da destra o dall'alto)
    if (!A && I && ap.dp && fromEnd.has(ap.id)) { const {r, L} = fromEnd.get(ap.id), F = apFace(ap, I.t, r.sg); A = {n:r.q, off:-(r.eB + L + F.w) - F.d0, ok:!F.prop && F.rok, src:'end'}; }
    if (!A && I && isFinite(num(ap.d))) A = {n:w.a, off:I.da + num(ap.d), ok:!ap.dp, src:'d'};
    busy.delete(id); out.set(id, A); return A; };
  all.forEach((_, id) => get(id));
  return out;
}
// dopo il calcolo: i vani misurati in pianta tornano al loro posto (distanza dal muro)
function placeAps(pl) {
  const T = topo(pl), runs = runsOf(pl, T), keys = new Set(runs.map(r => r.key)), ids = new Set();
  T.oinfo.forEach(J => { keys.add(oKey(J.w, 1)); keys.add(oKey(J.w, -1)); });
  const wOf = new Map(), runK = new Map(runs.map(r => [r.key, r]));
  pl.walls.forEach(w => (w.ap || []).forEach(ap => { ids.add(ap.id); wOf.set(ap.id, w); }));
  let lost = 0;
  // il vano «prima» deve restare sullo stesso lato: se è stato portato su un altro muro la parziale non vale più
  const prevFuori = ap => { const r = ap.pos.prev && runK.get(ap.pos.k); return !!r && !r.walls.includes(wOf.get(ap.pos.prev)); };
  pl.walls.forEach(w => (w.ap || []).forEach(ap => { if (ap.pos && (!keys.has(ap.pos.k) || (ap.pos.prev && !ids.has(ap.pos.prev)) || prevFuori(ap))) { delete ap.pos; lost++; } }));
  const A = apAnchors(pl, T, runs);
  pl.walls.forEach(w => { const I = T.info.get(w.id); if (!I) return;
    (w.ap || []).forEach(ap => { const a = A.get(ap.id); if (!a || a.src === 'd') return; const n = T.N.get(a.n); if (!n) return;
      ap.d = fN(r4(axC(n, I.H) + a.off - axC(I.a, I.H) - I.da)); }); });
  // muri obliqui: la posizione misurata lungo una faccia (dallo spigolo o dal vano prima), oppure dall'ultima parziale se la posizione è solo proposta
  T.oinfo.forEach(J => { const w = J.w, aps = w.ap || []; if (!aps.length) return; const I = oAI(T, J), S = new Map(), busy = new Set();
    aps.forEach(ap => { if (ap.pos && !String(ap.pos.k).startsWith('o:' + w.id + ':')) { delete ap.pos; ap.dp = true; lost++; } });
    const sgOf = k => String(k).endsWith(':+') ? 1 : -1;
    const get = ap => { if (S.has(ap.id)) return S.get(ap.id); if (busy.has(ap.id)) return null; busy.add(ap.id); let v = null; const p = ap.pos;
      if (p && num(p.v) >= 0) { const sg = sgOf(p.k), F = apFace(ap, I.t, sg);
        if (!p.prev) v = I.fa[sg] + num(p.v) - F.d0;
        else { const pa = aps.find(x => x.id === p.prev), sp = pa && num(pa.l) > 0 ? get(pa) : null; if (sp != null) { const Fp = apFace(pa, I.t, sg); v = sp + Fp.d0 + Fp.w + num(p.v) - F.d0; } } }
      busy.delete(ap.id); S.set(ap.id, v); return v; };
    aps.forEach(get);
    [1, -1].forEach(sg => { const L = num((pl.fl || {})[oKey(w, sg)]); if (String((pl.fl || {})[oKey(w, sg)] ?? '').trim() === '' || !(L >= 0)) return;
      const os = aps.filter(ap => num(ap.l) > 0 && isFinite(num(ap.d))).map(ap => { const s0 = S.get(ap.id) != null ? S.get(ap.id) : I.da + num(ap.d); return {ap, s:s0 + apFace(ap, I.t, sg).d0}; }).sort((a, b) => a.s - b.s);
      const lastAp = os.length ? os[os.length - 1].ap : null; if (lastAp && S.get(lastAp.id) == null && lastAp.dp) { const F = apFace(lastAp, I.t, sg); S.set(lastAp.id, I.fb[sg] - L - F.w - F.d0); } });
    aps.forEach(ap => { const v = S.get(ap.id); if (v != null) ap.d = fN(r4(v - I.da)); });
    // posizione solo proposta: se il muro si è accorciato l'apertura rientra
    const Lu = luce(I); aps.forEach(ap => { if (!ap.dp || S.get(ap.id) != null) return; let l = num(ap.l); const d = num(ap.d); if (!(l > 0) || !isFinite(d)) return;
      if (ap.lp && l > Lu && Lu > 0.1) { l = Math.floor(Lu * 100) / 100; ap.l = fN(l); }
      const inc = incOk(ap, I.t), rs = inc ? risOf(ap) : 0, l2 = inc ? num(ap.l2) : l;   // incassata: anche la parte larga deve stare nel muro
      const d2 = inc && l2 <= Lu ? Math.min(Math.max(d, rs), Math.max(rs, Lu - l2 + rs)) : Math.min(Math.max(d, 0), Math.max(0, Lu - l)); if (Math.abs(d2 - d) > 1e-4) ap.d = fN(r4(d2)); }); });
  // posizione (e larghezza) solo proposte: se il muro si è accorciato con le misure, l'apertura rientra nel muro invece di sparire
  let fit = 0;
  pl.walls.forEach(w => { const I = T.info.get(w.id); if (!I) return; const L = I.len - I.da - I.db;
    (w.ap || []).forEach(ap => { const a = A.get(ap.id); if (!ap.dp || (a && a.src !== 'd')) return; let l = num(ap.l); const d = num(ap.d); if (!(l > 0) || !isFinite(d)) return;
      if (ap.lp && l > L && L > 0.1) { l = Math.floor(L * 100) / 100; ap.l = fN(l); fit++; }
      const inc = incOk(ap, I.t), rs = inc ? risOf(ap) : 0, l2 = inc ? num(ap.l2) : l;
      const d2 = inc && l2 <= L ? Math.min(Math.max(d, rs), Math.max(rs, L - l2 + rs)) : Math.min(Math.max(d, 0), Math.max(0, L - l)); if (Math.abs(d2 - d) > 1e-4) { ap.d = fN(r4(d2)); fit++; } }); });
  if (fit) toast('Un\'apertura non entrava più nel muro dopo le misure: l\'ho riportata dentro. La sua posizione è solo proposta finché non scrivi le parziali.');
  Object.keys(pl.fl || {}).forEach(k => { if (!keys.has(k)) { delete pl.fl[k]; pl.mord = (pl.mord || []).filter(x => x !== 'l:' + k); lost++; } });
  if (lost) toast('Un lato è cambiato (muro aggiunto o tolto): ricontrolla le parziali dei vani su quel lato.');
}
/* ---- quote libere: estremi agganciati a uno spigolo (nodo + scostamento), a uno spigolo di un vano, o liberi ---- */
function dimAp(pl, id) { for (const w of pl.walls) { const ap = (w.ap || []).find(x => x.id === id); if (ap) return {w, ap}; } return null; }
function dimPt(pl, T, e) {
  if (e.ap) { const f = dimAp(pl, e.ap), I = f && T.info.get(f.w.id);
    if (I) { const al = axC(I.a, I.H) + I.da + num(f.ap.d) + (e.e ? num(f.ap.l) : 0), pp = (I.H ? I.a.y : I.a.x) + e.dp; return I.H ? [al, pp] : [pp, al]; } }
  if (e.n) { const n = T.N.get(e.n); if (n) return [n.x + e.dx, n.y + e.dy]; }
  return [e.x, e.y];
}
function dimRef(pl, T, A, e, H) {
  if (e.ap) { const f = dimAp(pl, e.ap), I = f && T.info.get(f.w.id); if (!I) return null;
    if (I.H === H) { const a = A.get(f.ap.id); return a ? {n:a.n, off:a.off + (e.e ? num(f.ap.l) : 0), ok:a.ok && !(e.e && f.ap.lp)} : null; }
    return {n:f.w.a, off:e.dp, ok:true}; }
  if (e.n && T.N.get(e.n)) return {n:e.n, off:H ? e.dx : e.dy, ok:true};
  return null;
}

/* ---- vecchie misure per muro e totali esterni: passano sulle facce ---- */
function migrate(pl) {
  const legacy = pl.walls.some(w => String(w.mis || '').trim() && w.rif !== 'asse') || Object.keys(pl.facc || {}).length;
  const T = topo(pl), runs = runsOf(pl, T), keys = new Set(runs.concat(totaliSpezzati(pl, runs, facades(pl, T))).map(r => r.key));
  if (!pl.fm) pl.fm = {};
  if (legacy) {
    pl.walls.forEach(w => { if (!String(w.mis || '').trim() || w.rif === 'asse') return;
      const c = runs.filter(r => r.p === w.a && r.q === w.b); if (!c.length) return;
      const pick = c.reduce((a, b) => w.rif === 'est' ? ((a.eA + a.eB) <= (b.eA + b.eB) ? a : b) : ((a.eA + a.eB) >= (b.eA + b.eB) ? a : b));
      pl.fm[pick.key] = w.mis; w.mis = ''; });
    Object.entries(pl.facc || {}).forEach(([k, v]) => { const [a, b] = k.split('|'), c = runs.filter(r => r.p === a && r.q === b);
      if (c.length) { pl.fm[c.reduce((x, y) => (x.eA + x.eB) <= (y.eA + y.eB) ? x : y).key] = v; delete pl.facc[k]; } });
  }
  // facce che non esistono più (un muro le ha divise): il valore diventa il totale interno della facciata, se c'è
  Object.keys(pl.fm).forEach(k => { if (keys.has(k)) return; const [, a, b] = k.split(':'), v = pl.fm[k]; delete pl.fm[k];
    if (facades(pl, T).some(f => f.A.id === a && f.B.id === b) || facades(pl, topo(pl)).some(f => f.walls[0].a === a || f.walls[f.walls.length - 1].b === b)) { if (!pl.faci) pl.faci = {}; pl.faci[a + '|' + b] = v; toast('Lato diviso da un muro: la misura ' + v + ' resta come totale. Misura i nuovi tratti.'); }
    else toast('La misura ' + v + ' apparteneva a un lato che non esiste più: rimisuralo.'); });
}

/* ---- facciate: tratti perimetrali allineati da spigolo a spigolo ---- */
function facades(pl, T) {
  const isP = w => layerOf(w) === 'P', done = new Set(), out = [];
  const nextAt = (w, nid) => { const I = T.info.get(w.id); return (T.at.get(nid) || []).find(o => o !== w && isP(o) && T.info.get(o.id) && T.info.get(o.id).H === I.H); };
  pl.walls.forEach(w => {
    if (done.has(w.id) || !isP(w) || !T.info.get(w.id)) return;
    const chain = [w]; done.add(w.id);
    let cur = w, nid = w.a; for (;;) { const o = nextAt(cur, nid); if (!o || done.has(o.id)) break; chain.unshift(o); done.add(o.id); nid = o.a === nid ? o.b : o.a; cur = o; }
    cur = w; nid = w.b; for (;;) { const o = nextAt(cur, nid); if (!o || done.has(o.id)) break; chain.push(o); done.add(o.id); nid = o.a === nid ? o.b : o.a; cur = o; }
    const I0 = T.info.get(chain[0].id), I1 = T.info.get(chain[chain.length - 1].id);
    const sum = chain.every(x => lax(x, T.info.get(x.id)) != null) ? chain.reduce((t, x) => t + lax(x, T.info.get(x.id)), 0) + I0.da + I1.db : null;
    const key = chain[0].a + '|' + chain[chain.length - 1].b;
    out.push({key, walls:chain, H:I0.H, t:I0.t, A:I0.a, B:I1.b, dA:I0.da, dB:I1.db,
      axis:I0.H ? I1.b.x - I0.a.x : I1.b.y - I0.a.y, sum, mis:num((pl.facc || {})[key]), mi:num((pl.faci || {})[key]),
      sumInt:sum != null ? sum - 2 * I0.da - 2 * I1.db : null});
  });
  out.forEach(f => { f.tot = f.axis + f.dA + f.dB; f.totInt = f.axis - f.dA - f.dB; });
  return out;
}

/* ---- creazione muri ---- */
function findNode(pl, x, y, eps = 1e-3) { return pl.nodes.find(n => Math.abs(n.x - x) < eps && Math.abs(n.y - y) < eps); }
function getNode(pl, x, y, tNew) {
  let n = findNode(pl, x, y); if (n) return n;
  const wo = pl.walls.find(w => { if (!isObl(w)) return false; const a = nd(pl, w.a), b = nd(pl, w.b), dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy, t = ((x - a.x) * dx + (y - a.y) * dy) / (L2 || 1e-12);
    return t > 1e-3 && t < 1 - 1e-3 && Math.hypot(x - a.x - t * dx, y - a.y - t * dy) < 1e-3; });
  if (wo) { n = {id:uid(), x:r4(x), y:r4(y)}; pl.nodes.push(n); splitObl(pl, wo, n); return n; }
  const w = pl.walls.find(w => { if (isObl(w)) return false; const a = nd(pl, w.a), b = nd(pl, w.b); return isH(a, b) ? Math.abs(y - a.y) < 1e-3 && x > a.x + 1e-3 && x < b.x - 1e-3 : Math.abs(x - a.x) < 1e-3 && y > a.y + 1e-3 && y < b.y - 1e-3; });
  n = {id:uid(), x:r4(x), y:r4(y)}; pl.nodes.push(n);
  if (w) splitWall(pl, w, n, tNew);
  return n;
}
// muro dritto → obliquo (per il fuori squadra): la misura del suo lato passa alla lunghezza del muro obliquo
function makeObl(pl, w) { if (isObl(w)) return 'già';
  const runs = (G.runs || []).filter(r => !r.ext && r.walls.length === 1 && r.walls[0] === w && num((pl.fm || {})[r.key]) > 0);
  // parziali dei vani: passano sulla faccia del muro obliquo se il lato era solo questo muro (dallo stesso spigolo), altrimenti si riscrivono
  const rs = (G.runs || []).filter(r => r.walls.includes(w)), conv = r => r && r.walls.length === 1 && r.p === w.a, sgo = r => r.H ? r.sg : -r.sg;
  let lostP = 0;
  (w.ap || []).forEach(ap => { const p = ap.pos; if (!p) return; const r = rs.find(x => x.key === p.k);
    if (conv(r) && (!p.prev || w.ap.some(x => x.id === p.prev))) ap.pos = {k:oKey(w, sgo(r)), v:p.v, prev:p.prev || ''}; else { delete ap.pos; ap.dp = true; lostP++; } });
  rs.forEach(r => { if (!pl.fl || pl.fl[r.key] == null) return; if (conv(r)) { const k2 = oKey(w, sgo(r)); pl.fl[k2] = pl.fl[r.key]; pl.mord = (pl.mord || []).map(x => x === 'l:' + r.key ? 'l:' + k2 : x); } else lostP++;
    delete pl.fl[r.key]; pl.mord = (pl.mord || []).filter(x => x !== 'l:' + r.key); });
  w.obl = true; w.filo = ''; makeObl.lost = lostP;
  if (runs.length) { const r = runs[0], k = 'r:' + r.key; w.mis = pl.fm[r.key]; w.rif = 'int'; pl.mord = (pl.mord || []).map(x => x === k ? 'o:' + w.id : x); }
  runs.forEach(r => { delete pl.fm[r.key]; if (pl.fl) delete pl.fl[r.key]; pl.mord = (pl.mord || []).filter(x => x !== 'r:' + r.key); });
  return 'ok'; }
function makeStraight(pl, w) { if (!isObl(w)) return; const a = nd(pl, w.a), b = nd(pl, w.b); if (Math.abs(b.x - a.x) >= Math.abs(b.y - a.y)) b.y = a.y; else b.x = a.x;
  w.obl = false; w.mis = ''; delete w.rient; pl.mord = (pl.mord || []).filter(x => x !== 'o:' + w.id && x !== 'e:' + w.id);
  let lostP = 0; (w.ap || []).forEach(ap => { if (ap.pos) { delete ap.pos; ap.dp = true; lostP++; } });
  [1, -1].forEach(sg => { const k = oKey(w, sg); if (pl.fl && pl.fl[k] != null) { delete pl.fl[k]; lostP++; } pl.mord = (pl.mord || []).filter(x => x !== 'l:' + k); });
  return lostP; }
// stanza fuori squadra: tutti i suoi muri diventano obliqui tranne il più lungo, che resta il riferimento dritto
function roomFuoriSquadra(pl, cid) { const ws = new Set(); (G.runs || []).forEach(r => { if (r.comp0 === cid) r.walls.forEach(w => ws.add(w)); });
  const list = [...ws].filter(w => !isObl(w)); if (list.length < 2) return {ok:0, ap:0};
  const len = w => { const a = nd(pl, w.a), b = nd(pl, w.b); return Math.hypot(b.x - a.x, b.y - a.y); }, ref = list.slice().sort((u, v) => len(v) - len(u))[0];
  let ok = 0, lost = 0; list.forEach(w => { if (w === ref) return; const r = makeObl(pl, w); if (r === 'ok') { ok++; lost += makeObl.lost || 0; } }); return {ok, lost, ref}; }
// diagonale rossa → «Sistema inclinando un muro»: scegli tu il muro e l'estremo che si sposta. L'altro estremo resta fermo; quello scelto
// scorre lungo il muro che incontra. Le misure lungo quel muro che finiscono nello spigolo che scorre (anche nelle stanze vicine)
// diventano ricavate: è la diagonale a fissare di quanto scorre. La lunghezza del muro inclinato resta come controllo.
function inclEnds(pl, w) { return [w.a, w.b].map(eid => { const E = nd(pl, eid), P = nd(pl, eid === w.a ? w.b : w.a), wH = Math.abs(E.y - P.y) < 1e-6;
  const at = pl.walls.filter(x => x !== w && (x.a === eid || x.b === eid)); let why = '';
  if (!at.length) why = 'l\'estremo è libero, non incontra un muro su cui scorrere';
  else if (at.some(isObl)) why = 'in quello spigolo arriva un muro obliquo';
  else if (at.some(x => { const o = nd(pl, x.a === eid ? x.b : x.a); return wH ? Math.abs(o.y - E.y) < 1e-6 : Math.abs(o.x - E.x) < 1e-6; })) why = 'il muro prosegue dritto oltre lo spigolo';
  return {eid, pid:P.id, why, sH:!wH}; }); }
function tiltWall(pl, wid, eid, did) { const w = pl.walls.find(x => x.id === wid); if (!w || isObl(w)) return null;
  const E = nd(pl, eid), P = nd(pl, eid === w.a ? w.b : w.a), sH = Math.abs(E.y - P.y) >= 1e-6, lost = [], nm = r => { const c = G.comps && G.comps[r.comp]; return r.ext ? 'esterno' : (c && c.rec && c.rec.nome) || 'ambiente'; };
  (G.runs || []).filter(r => r.H === sH && (r.p === eid || r.q === eid) && !r.walls.includes(w)).forEach(r => {
    if (pl.fm && String(pl.fm[r.key] == null ? '' : pl.fm[r.key]).trim()) { lost.push({k:'r', key:r.key, v:pl.fm[r.key], nm:nm(r)}); delete pl.fm[r.key]; }
    if (pl.fl && pl.fl[r.key] != null) { lost.push({k:'l', key:r.key, v:pl.fl[r.key], nm:nm(r)}); delete pl.fl[r.key]; }
    pl.mord = (pl.mord || []).filter(x => x !== 'r:' + r.key && x !== 'l:' + r.key); });
  (G.facs || []).filter(fc => fc.H === sH && (fc.A.id === eid || fc.B.id === eid)).forEach(fc => {
    [['faci', 'interno'], ['facc', 'esterno']].forEach(([b, t]) => { if (pl[b] && String(pl[b][fc.key] == null ? '' : pl[b][fc.key]).trim()) { lost.push({k:'f', key:fc.key, v:pl[b][fc.key], nm:'facciata (totale ' + t + ')'}); delete pl[b][fc.key]; } });
    pl.mord = (pl.mord || []).filter(x => x !== 'f:' + fc.key); });
  // misure del muro stesso: la prima diventa la lunghezza del muro obliquo, quelle dall'altra faccia si tolgono (un muro obliquo ha una sola lunghezza)
  const own = (G.runs || []).filter(r => !r.ext && r.walls.length === 1 && r.walls[0] === w && num((pl.fm || {})[r.key]) > 0), dup = own.slice(1).map(r => ({v:pl.fm[r.key], nm:nm(r)}));
  if (makeObl(pl, w) !== 'ok') return null;
  // la lunghezza del muro inclinato passa dopo la diagonale (fa da controllo): con lati quasi uguali Pitagora direbbe "dritto"
  const ok = 'o:' + w.id, ord = (pl.mord || []).filter(x => x !== ok), iq = ord.indexOf('q:' + did); if (pl.mord.includes(ok)) { if (iq >= 0) ord.splice(iq + 1, 0, ok); else ord.push(ok); } pl.mord = ord;
  return {lost, dup, lostP:makeObl.lost || 0}; }
// prova le due scelte senza toccare il rilievo: per ciascuna dice se la diagonale torna, cosa cambia e di quanto si sposta lo spigolo
function inclOpts(wid, did) { const pl0 = piano(), w = pl0.walls.find(x => x.id === wid); if (!w) return [];
  const warn0 = new Set((G.warns || []).map(x => x.t)), dkey = 'q:' + did;
  return inclEnds(pl0, w).map(o => { if (o.why) return o;
    const snap = JSON.stringify(piano()), v0 = Object.assign({}, ui.view), G0 = G, rej0 = REJ, pl = piano(), E0 = nd(pl, o.eid), P0 = nd(pl, o.pid), d0 = [E0.x - P0.x, E0.y - P0.y];
    let res = null, out = Object.assign({}, o);
    try { res = tiltWall(pl, wid, o.eid, did); if (!res) { out.why = 'non si riesce a inclinare questo muro'; } else { recompute();
      const pl2 = piano(), E = nd(pl2, o.eid), P = nd(pl2, o.pid), g = (G.dims || []).find(x => x.d && x.d.id === did);
      out.ok = !!(g && g.meas > 0 && Math.abs(g.diff || 0) <= TOL) && !REJ.has(dkey); out.mv = Math.hypot(E.x - P.x - d0[0], E.y - P.y - d0[1]);
      const RK = new Map((G.runs || []).map(r => [r.key, r]));
      out.ch = res.lost.map(x => { const r = x.k === 'r' ? RK.get(x.key) : null; return Object.assign({}, x, {nv:r && isFinite(r.face) ? r.face : null}); });
      out.dup = res.dup; out.lostP = res.lostP;
      out.nw = (G.warns || []).map(x => x.t).filter(t => !warn0.has(t) && !/^Diagonale /.test(t)); } }
    catch (e) { console.warn(e); out.why = 'calcolo non riuscito'; }
    R.piani[R.cur] = JSON.parse(snap); ui.view = v0; G = G0; REJ = rej0; recompute(); return out; }); }
function splitObl(pl, w, n) {
  if (String(w.mis).trim()) toast('Il muro obliquo è stato diviso in due: misura i due tratti.');
  const w2 = {id:uid(), a:n.id, b:w.b, tipo:w.tipo, sp:w.sp, filo:'', mis:'', rif:w.rif, ap:[], obl:true}; w.b = n.id; w.mis = ''; pl.walls.push(w2); }
function splitWall(pl, w, n, tNew) { if (isObl(w)) return splitObl(pl, w, n);
  const T = topo(pl), I = T.info.get(w.id), Ls = I.H ? n.x - I.a.x : n.y - I.a.y;
  const w2 = {id:uid(), a:n.id, b:w.b, tipo:w.tipo, sp:w.sp, filo:w.filo || '', mis:'', rif:w.rif, ap:[]};
  if (String(w.mis).trim()) {
    if (w.tipo === 'P' && w.rif !== 'asse') { const key = w.a + '|' + w.b, k = w.rif === 'est' ? 'facc' : 'faci'; if (!pl[k]) pl[k] = {}; pl[k][key] = w.mis;
      toast('Muro diviso dal tramezzo: la misura ' + w.mis + ' resta come totale ' + (w.rif === 'est' ? 'esterno' : 'interno') + '. Ora misura i tratti.'); }
    else toast('Il muro è stato diviso in due: misura i due tratti.');
  }
  w.b = n.id; w.mis = '';
  const keep = [];
  (w.ap || []).forEach(ap => { const s0 = I.da + num(ap.d); if (s0 + num(ap.l) / 2 >= Ls) { ap.d = fN(Math.max(0, s0 - Ls - tNew / 2)); w2.ap.push(ap); } else keep.push(ap); });
  w.ap = keep; pl.walls.push(w2);
}
// incroci (interni) tra il tratto p-q e i muri obliqui esistenti (o tutti i muri se all = true)
function segCuts(pl, p, q, all) { const out = [], dx = q.x - p.x, dy = q.y - p.y;
  pl.walls.forEach(w => { if (!all && !isObl(w)) return; const a = nd(pl, w.a), b = nd(pl, w.b), ex = b.x - a.x, ey = b.y - a.y, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) return;
    const t = ((a.x - p.x) * ey - (a.y - p.y) * ex) / den, u = ((a.x - p.x) * dy - (a.y - p.y) * dx) / den;
    if (t > 1e-4 && t < 1 - 1e-4 && u > 1e-4 && u < 1 - 1e-4) out.push([p.x + t * dx, p.y + t * dy, t]); });
  return out; }
function addSegment(pl, p, q, tipo) {
  if (Math.hypot(q.x - p.x, q.y - p.y) < 0.05) return;
  if (q.obl) {   // muro obliquo: si divide dove incrocia altri muri o passa su nodi esistenti
    const dx = q.x - p.x, dy = q.y - p.y, L2 = dx * dx + dy * dy, cuts = segCuts(pl, p, q, true);
    pl.nodes.forEach(n => { const t = ((n.x - p.x) * dx + (n.y - p.y) * dy) / L2; if (t > 1e-3 && t < 1 - 1e-3 && Math.hypot(n.x - p.x - t * dx, n.y - p.y - t * dy) < 1e-3) cuts.push([n.x, n.y, t]); });
    cuts.sort((u, v) => u[2] - v[2]); const tNew = tipo === 'P' ? P_() : T_(), ns = [[p.x, p.y], ...cuts, [q.x, q.y]].map(pt => getNode(pl, pt[0], pt[1], tNew));
    for (let i = 0; i < ns.length - 1; i++) { const a = ns[i], b = ns[i + 1]; if (a === b || pl.walls.some(w => (w.a === a.id && w.b === b.id) || (w.a === b.id && w.b === a.id))) continue;
      pl.walls.push({id:uid(), a:a.id, b:b.id, tipo, sp:'', mis:'', rif:'int', ap:[], obl:true}); }
    return; }
  const H = isH(p, q);
  if (H) { q = {x:q.x, y:p.y}; if (q.x < p.x) [p, q] = [q, p]; } else { q = {x:p.x, y:q.y}; if (q.y < p.y) [p, q] = [q, p]; }
  const cuts = [];
  segCuts(pl, p, H ? {x:q.x, y:p.y} : {x:p.x, y:q.y}).forEach(c => cuts.push([c[0], c[1]]));   // incroci con gli obliqui
  pl.walls.forEach(w => {
    const a = nd(pl, w.a), b = nd(pl, w.b); if (isObl(w) || isH(a, b) === H) return;
    if (H) { const x = a.x, y = p.y; if (x > p.x + 1e-3 && x < q.x - 1e-3 && y > a.y + 1e-3 && y < b.y - 1e-3) cuts.push([x, y]); }
    else { const y = a.y, x = p.x; if (y > p.y + 1e-3 && y < q.y - 1e-3 && x > a.x + 1e-3 && x < b.x - 1e-3) cuts.push([x, y]); }
  });
  pl.nodes.forEach(n => { if (H ? Math.abs(n.y - p.y) < 1e-3 && n.x > p.x + 1e-3 && n.x < q.x - 1e-3 : Math.abs(n.x - p.x) < 1e-3 && n.y > p.y + 1e-3 && n.y < q.y - 1e-3) cuts.push([n.x, n.y]); });
  cuts.sort((u, v) => H ? u[0] - v[0] : u[1] - v[1]);
  const pts = [[p.x, p.y], ...cuts, [q.x, q.y]];
  const tNew = tipo === 'P' ? P_() : T_();
  const ns = pts.map(pt => getNode(pl, pt[0], pt[1], tNew));
  for (let i = 0; i < ns.length - 1; i++) {
    const a = ns[i], b = ns[i + 1]; if (a === b) continue;
    if (pl.walls.some(w => (w.a === a.id && w.b === b.id) || (w.a === b.id && w.b === a.id))) continue;
    pl.walls.push({id:uid(), a:a.id, b:b.id, tipo, sp:'', mis:'', rif:'int', ap:[]});
  }
}
function deleteWall(pl, w) {
  pl.walls = pl.walls.filter(x => x !== w);
  [w.a, w.b].forEach(id => mergeAt(pl, id));
  const used = new Set(pl.walls.flatMap(x => [x.a, x.b]));
  pl.nodes = pl.nodes.filter(n => used.has(n.id));
}
// i muri che chiudono solo questo ambiente (quelli in comune con un'altra stanza restano), esclusi i layer spenti o bloccati.
// Se la stanza è interna, balconi e marciapiedi non «tengono» il muro: quelli confinanti con loro finiscono in .fuori e diventano linee «Superficie»
// shortcut: una stanza interna con un lato tutto a ringhiera (soppalco) conta come esterna; se capita, guardare anche la destinazione
function ambFuori(c) { const r = G.comps[c] && G.comps[c].rec, sott = w => w.tipo === 'S' || w.tipo === 'W';
  return !!(r && DEST[r.dest] === 'E') || G.runs.some(x => x.comp0 === c && x.walls.every(sott)) || [...G.oblFace].some(([id, F]) => F.sides.includes(c) && G.T.oinfo.get(id) && sott(G.T.oinfo.get(id).w)); }
function muriSoli(pl, cid) { const mie = new Set(), altre = new Set(), fuori = new Set(), dentro = !ambFuori(cid);
  const segna = (id, c) => { if (c === cid) mie.add(id); else if (G.comps[c] && G.comps[c].room) (dentro && ambFuori(c) ? fuori : altre).add(id); };
  G.runs.forEach(r => r.walls.forEach(w => segna(w.id, r.comp0)));
  G.oblFace.forEach((F, id) => F.sides.forEach(c => segna(id, c)));
  const L = pl.walls.filter(w => mie.has(w.id) && !altre.has(w.id) && !(fuori.has(w.id) && (w.tipo === 'S' || w.tipo === 'W')) && lUse(layerOf(w)));
  L.fuori = new Set(L.filter(w => fuori.has(w.id)).map(w => w.id)); return L; }
function eliminaAmbiente(pl, rec) { const L = muriSoli(pl, rec._c), via = L.map(w => w.id); if (!via.length) return 0;
  // le misure prese da dentro la stanza tolta, sulle facce che diventano linee, se ne vanno con lei
  G.runs.filter(r => r.comp0 === rec._c && r.walls.some(w => L.fuori.has(w.id))).forEach(r => { [pl.fm, pl.fl].forEach(o => { if (o) delete o[r.key]; }); pl.mord = (pl.mord || []).filter(k => k !== 'r:' + r.key && k !== 'l:' + r.key); });
  pl.rooms = pl.rooms.filter(x => x !== rec);   // altrimenti il suo nome passa a un ambiente vicino
  // se le linee «Superficie» tengono chiuso lo spazio, resta un vuoto senza nome né m² (scelta di Simone); in fondo, così non toglie il posto alle altre stanze
  if (L.fuori.size) pl.rooms.push(Object.assign(rec, {vuoto:true, nome:'Vuoto', dest:'Altro'}));
  // estremi liberi di marciapiedi, parapetti e ringhiere appoggiati sulla faccia di un muro che diventa linea: dopo vanno riattaccati
  // shortcut: solo muri dritti (e stacchi di almeno 5 cm, il minimo di addSegment); per gli obliqui, se capita, allungare lungo la faccia
  const capi = [];
  L.forEach(w => { if (!L.fuori.has(w.id) || isObl(w)) return; const a = nd(pl, w.a), b = nd(pl, w.b), H = isH(a, b), al = H ? 'x' : 'y', tr = H ? 'y' : 'x', r = (w.filo ? thick(w) : thick(w) / 2) + 0.03, lo = Math.min(a[al], b[al]), hi = Math.max(a[al], b[al]);
    pl.nodes.forEach(n => { const att = pl.walls.filter(x => x.a === n.id || x.b === n.id); if (att.length !== 1 || (att[0].tipo !== 'S' && att[0].tipo !== 'W') || L.fuori.has(att[0].id)) return;
      const o = nd(pl, att[0].a === n.id ? att[0].b : att[0].a);   // «dritto»: il pezzo che manca continua la linea (si prova per primo)
      if (Math.abs(n[tr] - a[tr]) <= r && n[al] >= lo - r && n[al] <= hi + r) capi.push({id:n.id, al, tr, c:a[tr], lo, hi, dritto:Math.abs(o[al] - n[al]) < 1e-3}); }); });
  L.forEach(w => { if (L.fuori.has(w.id)) Object.assign(w, {tipo:'S', sp:'', filo:'', ap:[]}); });
  via.filter(id => !L.fuori.has(id)).forEach(id => { const w = pl.walls.find(x => x.id === id); if (w) deleteWall(pl, w); });
  capi.sort((u, v) => v.dritto - u.dritto).forEach(k => { const n = pl.nodes.find(x => x.id === k.id); if (!n || pl.walls.filter(x => x.a === n.id || x.b === n.id).length !== 1) return;
    const sul = {x:n.x, y:n.y}; sul[k.tr] = k.c; addSegment(pl, {x:n.x, y:n.y}, sul, 'S');
    const fine = {x:sul.x, y:sul.y}; fine[k.al] = Math.min(k.hi, Math.max(k.lo, sul[k.al]));
    if (Math.abs(sul[k.al] - fine[k.al]) > 1e-3) addSegment(pl, sul, fine, 'S');   // oltre l'angolo: si torna allo spigolo
    mergeAt(pl, n.id); });
  return via.length; }
function mergeAt(pl, id) {
  const ws = pl.walls.filter(w => w.a === id || w.b === id); if (ws.length !== 2 || ws.some(isObl)) return;
  let [w1, w2] = ws; const n = nd(pl, id);
  const H1 = isH(nd(pl, w1.a), nd(pl, w1.b)), H2 = isH(nd(pl, w2.a), nd(pl, w2.b));
  if (H1 !== H2 || w1.tipo !== w2.tipo || (w1.tipo === 'X' && num(w1.sp) !== num(w2.sp))) return;
  if (w1.a === id) [w1, w2] = [w2, w1];           // w1: a..n, w2: n..b
  if (w1.b !== id || w2.a !== id) return;
  const T = topo(pl), I1 = T.info.get(w1.id), I2 = T.info.get(w2.id);
  w2.ap.forEach(ap => { ap.d = fN(I1.len + I2.da + num(ap.d) - I1.da); w1.ap.push(ap); });
  if (String(w1.mis).trim() || String(w2.mis).trim()) toast('Due tratti di muro uniti: rimisura il muro intero.');
  w1.mis = ''; w1.b = w2.b; pl.walls = pl.walls.filter(x => x !== w2);
}

/* ---- estremità libere vicine (entro 20 cm): si uniscono nello spigolo ---- */
function joinEnds(pl) {
  const TOL = 0.20; let joined = 0;
  for (let guard = 0; guard < 100; guard++) {
    const deg = new Map(); pl.walls.forEach(w => [w.a, w.b].forEach(id => deg.set(id, (deg.get(id) || 0) + 1)));
    let act = null;
    for (const n1 of pl.nodes) {
      if (deg.get(n1.id) !== 1 || n1.glue) continue;
      const w1 = pl.walls.find(w => w.a === n1.id || w.b === n1.id), far1 = w1.a === n1.id ? w1.b : w1.a;
      let best = null, bd = TOL;
      pl.nodes.forEach(n2 => { if (n2 === n1 || n2.id === far1 || deg.get(n2.id) !== 1 || n2.glue) return; const d = Math.hypot(n2.x - n1.x, n2.y - n1.y); if (d > 1e-4 && d <= bd) { bd = d; best = n2; } });
      if (best) { act = {n1, w1, n2:best}; break; }
    }
    if (!act) break;
    const {n1, w1, n2} = act, H1 = isH(nd(pl, w1.a), nd(pl, w1.b));
    if (deg.get(n2.id) === 1) {      // due estremità libere: spigolo all'incrocio degli assi
      const w2 = pl.walls.find(w => w.a === n2.id || w.b === n2.id), H2 = isH(nd(pl, w2.a), nd(pl, w2.b));
      if (H1 !== H2) { if (H1) { n2.y = n1.y; } else { n2.x = n1.x; } }
    }
    const far = w1.a === n1.id ? w1.b : w1.a;
    if (pl.walls.some(w => w !== w1 && ((w.a === n2.id && w.b === far) || (w.b === n2.id && w.a === far)))) { pl.walls = pl.walls.filter(w => w !== w1); }
    else { if (w1.a === n1.id) w1.a = n2.id; else w1.b = n2.id;
      const a = nd(pl, w1.a), b = nd(pl, w1.b);   // muro sempre da sinistra/basso
      if ((isH(a, b) && b.x < a.x) || (!isH(a, b) && b.y < a.y)) { const t = w1.a; w1.a = w1.b; w1.b = t; } }
    pl.nodes = pl.nodes.filter(n => n !== n1);
    joined++;
  }
  if (joined) toast(joined === 1 ? 'Muri vicini uniti nello spigolo.' : joined + ' estremità vicine unite.');
}

/* ---- disegni vecchi: un muro messo «a filo» con la testata di un muro libero diventa un angolo vero (L) sul suo nodo ---- */
function fixCapGlue(pl) {
  const deg = new Map(); pl.walls.forEach(w => [w.a, w.b].forEach(id => deg.set(id, (deg.get(id) || 0) + 1)));
  let n = 0;
  pl.nodes.slice().forEach(q => { if (!q.glue || deg.get(q.id) !== 1) return; const h = nd(pl, q.glue.n); if (!h || deg.get(h.id) !== 1) return;
    const wq = pl.walls.find(w => w.a === q.id || w.b === q.id), wh = pl.walls.find(w => w.a === h.id || w.b === h.id); if (!wq || !wh || wq === wh) return;
    if (isH(nd(pl, wq.a), nd(pl, wq.b)) === isH(nd(pl, wh.a), nd(pl, wh.b))) return;
    const far = nd(pl, wq.a === q.id ? wq.b : wq.a), Hq = isH(nd(pl, wq.a), nd(pl, wq.b));
    // il muro spostato non deve finire sopra un altro muro che parte dallo stesso estremo nella stessa direzione
    const sgo = Math.sign(Hq ? h.x - far.x : h.y - far.y); if (pl.walls.some(x => x !== wq && (x.a === far.id || x.b === far.id) && isH(nd(pl, x.a), nd(pl, x.b)) === Hq && (() => { const o = nd(pl, x.a === far.id ? x.b : x.a); return Math.sign(Hq ? o.x - far.x : o.y - far.y) === sgo; })())) return;
    if (Hq) far.y = h.y; else far.x = h.x;
    if (wq.a === q.id) wq.a = h.id; else wq.b = h.id; delete q.glue; pl.nodes = pl.nodes.filter(x => x !== q); n++;
    const a = nd(pl, wq.a), b = nd(pl, wq.b); if ((isH(a, b) && b.x < a.x) || (!isH(a, b) && b.y < a.y)) { const t = wq.a; wq.a = wq.b; wq.b = t; } });
  if (n) toast(n === 1 ? 'Angolo sistemato: i due muri ora si uniscono nello spigolo.' : n + ' angoli sistemati.');
}
/* ---- disegni vecchi: tramezzo messo «a filo» con uno spigolo dentro un incrocio (estremità libera a pochi cm dal nodo):
   diventa attaccato al nodo dell'incrocio. Le misure scritte sui lati restano (le chiavi dei lati passano al nodo dell'incrocio). ---- */
function rekeyNode(pl, oldId, newId) {
  const rk = s => typeof s === 'string' ? s.split(':').map(x => x === oldId ? newId : x).join(':') : s;
  ['fm', 'fl'].forEach(f => { if (!pl[f]) return; const o = {}; Object.keys(pl[f]).forEach(k => { o[rk(k)] = pl[f][k]; }); pl[f] = o; });
  if (pl.mord) pl.mord = pl.mord.map(rk);
  pl.walls.forEach(w => (w.ap || []).forEach(ap => { if (ap.pos && ap.pos.k) ap.pos.k = rk(ap.pos.k); }));
  (pl.stairs || []).concat(pl.pil || []).forEach(st => Object.values(st.anc || {}).forEach(a => { if (!a) return; if (a.n === oldId) a.n = newId; if (a.m && a.m.k) a.m.k = rk(a.m.k); }));
}
const jgSeen = new WeakMap();   // estremità già controllate (muretti esterni): si ricontrolla solo se il disegno cambia
function fixJuncGlue(pl) {
  const sig = pl.walls.length + ':' + pl.nodes.length; const deg = new Map(); pl.walls.forEach(w => [w.a, w.b].forEach(id => deg.set(id, (deg.get(id) || 0) + 1)));
  const cand = pl.nodes.filter(q => { if (!q.glue || deg.get(q.id) !== 1 || jgSeen.get(q) === sig) return false; const h = nd(pl, q.glue.n); if (!h || (deg.get(h.id) || 0) < 2) return false;
    const hm = Math.max(...pl.walls.filter(w => w.a === h.id || w.b === h.id).map(w => thick(w))) / 2 + 0.06; return Math.abs(q.x - h.x) <= hm && Math.abs(q.y - h.y) <= hm; });
  if (!cand.length) return;
  const Gx = geometry(pl); let n = 0;
  cand.forEach(q => { const h = nd(pl, q.glue.n), wq = pl.walls.find(w => w.a === q.id || w.b === q.id); if (!wq) return;
    const fid = wq.a === q.id ? wq.b : wq.a, far = nd(pl, fid), H = isH(nd(pl, wq.a), nd(pl, wq.b));
    // solo dentro l'edificio: ai due lati del muro ci sono ambienti (i muretti a filo all'esterno restano come sono)
    const I = Gx.T.info.get(wq.id); if (!I) return; const mx = (I.a.x + I.b.x) / 2, my = (I.a.y + I.b.y) / 2, o = I.o || 0, d = I.t / 2 + 0.03;
    const sides = H ? [Gx.compAt(mx, my + o + d), Gx.compAt(mx, my + o - d)] : [Gx.compAt(mx + o + d, my), Gx.compAt(mx + o - d, my)]; if (sides.some(c => c < 0)) { jgSeen.set(q, sig); return; }
    // l'altra estremità si sposta solo lungo i muri che ci arrivano di traverso (restano dritti)
    const others = pl.walls.filter(w => w !== wq && (w.a === fid || w.b === fid)); if (others.some(w => isH(nd(pl, w.a), nd(pl, w.b)) === H)) { jgSeen.set(q, sig); return; }
    if (H) far.y = h.y; else far.x = h.x;
    if (wq.a === q.id) wq.a = h.id; else wq.b = h.id; delete q.glue; pl.nodes = pl.nodes.filter(x => x !== q); rekeyNode(pl, q.id, h.id); n++;
    const a = nd(pl, wq.a), b = nd(pl, wq.b); if ((H && b.x < a.x) || (!H && b.y < a.y)) { const t = wq.a; wq.a = wq.b; wq.b = t; } });
  if (n) toast(n === 1 ? 'Tramezzo sistemato: ora si attacca all\'incrocio dei muri.' : n + ' tramezzi sistemati: ora si attaccano agli incroci.');
}
/* ---- due incroci a pochi cm (dentro lo spessore dei muri): sono lo stesso incrocio disegnato due volte, si uniscono.
   Si sposta l'incrocio dei muri più sottili su quello dei muri più spessi; gli altri estremi dei muri spostati scorrono
   lungo i muri di traverso, così tutto resta dritto. Le misure scritte restano. ---- */
function mergeNearNodes(pl) {
  let n = 0;
  for (let guard = 0; guard < 40; guard++) {
    const at = new Map(); pl.walls.forEach(w => [w.a, w.b].forEach(id => { if (!at.has(id)) at.set(id, []); at.get(id).push(w); }));
    const dirOf = (w, id) => { const a = nd(pl, w.a), b = nd(pl, w.b), H = isH(a, b), me = nd(pl, id), o = nd(pl, w.a === id ? w.b : w.a); return {H, s:Math.sign(H ? o.x - me.x : o.y - me.y), o}; };
    let act = null;
    for (const m of pl.nodes) { const wm = at.get(m.id) || []; if (wm.length < 2) continue;
      for (const h of pl.nodes) { if (h === m || (m.mk && h.mk)) continue; const wh = at.get(h.id) || []; if (wh.length < 2 || h.glue) continue;
        const tm = Math.max(...wm.map(thick)), th = Math.max(...wh.map(thick)); if (tm > th + 1e-6 || (Math.abs(tm - th) < 1e-6 && wm.length > wh.length)) continue;
        const lim = Math.min(0.25, Math.max(tm, th) / 2 + 0.06), dx = h.x - m.x, dy = h.y - m.y; if (!(lim > 0) || Math.abs(dx) > lim || Math.abs(dy) > lim || Math.hypot(dx, dy) < 1e-6) continue;
        const direct = wm.filter(w => w.a === h.id || w.b === h.id); if (direct.some(w => (w.ap || []).length)) continue;
        let ok = true;
        for (const w of wm) { if (direct.includes(w)) continue; const d = dirOf(w, m.id);
          if (wh.some(x => !direct.includes(x) && (() => { const e = dirOf(x, h.id); return e.H === d.H && e.s === d.s; })())) { ok = false; break; }   // si sovrapporrebbero
          const sh = d.H ? dy : dx; if (Math.abs(sh) > 1e-6) { if (d.o === h || (at.get(d.o.id) || []).some(x => x !== w && isH(nd(pl, x.a), nd(pl, x.b)) === d.H) || d.o.glue) { ok = false; break; } }
          const len = d.H ? (d.o.x - h.x) * d.s : (d.o.y - h.y) * d.s; if (!(len > 0.05)) { ok = false; break; } }
        if (ok) { act = {m, h, wm, direct}; break; } }
      if (act) break; }
    if (!act) break;
    const {m, h, wm, direct} = act;
    wm.forEach(w => { if (direct.includes(w)) return; const H = isH(nd(pl, w.a), nd(pl, w.b)), o = nd(pl, w.a === m.id ? w.b : w.a); if (H) o.y = h.y; else o.x = h.x;
      if (w.a === m.id) w.a = h.id; else w.b = h.id; const a = nd(pl, w.a), b = nd(pl, w.b); if ((H && b.x < a.x) || (!H && b.y < a.y)) { const t = w.a; w.a = w.b; w.b = t; } });
    delete m.glue; pl.walls = pl.walls.filter(w => !direct.includes(w)); pl.nodes = pl.nodes.filter(x => x !== m);
    pl.nodes.forEach(q => { if (q.glue && q.glue.n === m.id) q.glue.n = h.id; }); rekeyNode(pl, m.id, h.id); n++;
  }
  // incroci già controllati: un muro reso più spesso dopo non li unisce più (deciderebbe l'app al posto tuo)
  const deg = new Map(); pl.walls.forEach(w => [w.a, w.b].forEach(id => deg.set(id, (deg.get(id) || 0) + 1)));
  pl.nodes.forEach(q => { if ((deg.get(q.id) || 0) >= 2) q.mk = 1; });
  if (n) toast(n === 1 ? 'Incrocio sistemato: i muri ora si uniscono in un punto solo.' : n + ' incroci sistemati.');
}
/* ---- tratti minuscoli (sotto 5 cm, residui del disegno): eliminati, i loro nodi fusi ---- */
function cleanTiny(pl) {
  let n = 0;
  for (let guard = 0; guard < 100; guard++) {
    const w = pl.walls.find(x => { const a = nd(pl, x.a), b = nd(pl, x.b); return a && b && Math.hypot(b.x - a.x, b.y - a.y) < 0.05 && !(x.ap || []).length; });
    if (!w) break;
    pl.walls = pl.walls.filter(x => x !== w); n++;
    const keep = w.a, gone = w.b, other = pl.walls.some(x => x.a === gone || x.b === gone);
    if (other && pl.walls.some(x => x.a === keep || x.b === keep)) {
      pl.walls.forEach(x => { if (x.a === gone) x.a = keep; if (x.b === gone) x.b = keep; });
      pl.nodes.forEach(q => { if (q.glue && q.glue.n === gone) q.glue.n = keep; });
      pl.walls = pl.walls.filter((x, i, arr) => x.a !== x.b && arr.findIndex(y => (y.a === x.a && y.b === x.b) || (y.a === x.b && y.b === x.a)) === i);
      pl.walls.forEach(x => { const a = nd(pl, x.a), b = nd(pl, x.b); if ((isH(a, b) && b.x < a.x) || (!isH(a, b) && b.y < a.y)) { const t = x.a; x.a = x.b; x.b = t; } });
    }
    const used = new Set(pl.walls.flatMap(x => [x.a, x.b])); pl.nodes = pl.nodes.filter(q => used.has(q.id));
  }
  return n;
}
/* ---- nodi intermedi tra pezzi allineati dello stesso muro: uniti (il muro torna un pezzo unico) ---- */
function mergeCollinear(pl) {
  const skip = new Set();
  for (let guard = 0; guard < 200; guard++) {
    const cand = pl.nodes.find(q => { if (skip.has(q.id) || q.glue || pl.nodes.some(o => o.glue && o.glue.n === q.id)) return false;
      const ws = pl.walls.filter(w => w.a === q.id || w.b === q.id); if (ws.length !== 2) return false;
      const [u, v] = ws, Hu = isH(nd(pl, u.a), nd(pl, u.b)), Hv = isH(nd(pl, v.a), nd(pl, v.b));
      return Hu === Hv && u.tipo === v.tipo && (u.tipo !== 'X' || num(u.sp) === num(v.sp)); });
    if (!cand) break;
    const before = pl.walls.length; mergeAt(pl, cand.id); if (pl.walls.length === before) { skip.add(cand.id); continue; }
    pl.nodes = pl.nodes.filter(q => q !== cand);
  }
}

/* ---- moncherini: un tratto libero che sporge oltre un incrocio per al massimo 20 cm viene tolto (diventa spigolo) ---- */
function trimStubs(pl) {
  let trimmed = 0;
  for (let guard = 0; guard < 50; guard++) {
    const deg = new Map(); pl.walls.forEach(w => [w.a, w.b].forEach(id => deg.set(id, (deg.get(id) || 0) + 1)));
    const stub = pl.walls.find(w => {
      const freeA = deg.get(w.a) === 1, freeB = deg.get(w.b) === 1; if (freeA === freeB) return false;
      const n = nd(pl, freeA ? w.a : w.b), h = nd(pl, freeA ? w.b : w.a); if (!n || !h || n.glue || (w.ap || []).length) return false;
      const H = isH(nd(pl, w.a), nd(pl, w.b)), others = pl.walls.filter(x => x !== w && (x.a === h.id || x.b === h.id));
      const coll = others.some(x => isH(nd(pl, x.a), nd(pl, x.b)) === H), perp = others.filter(x => isH(nd(pl, x.a), nd(pl, x.b)) !== H);
      if (!perp.length) return false;
      const len = Math.hypot(n.x - h.x, n.y - h.y), tp = Math.max(...perp.map(thick));
      return len - tp / 2 <= 0.20 + 1e-6;
    });
    if (!stub) break;
    deleteWall(pl, stub); trimmed++;
  }
  if (trimmed) toast(trimmed === 1 ? 'Tolto un pezzetto di muro oltre l\'incrocio.' : 'Tolti ' + trimmed + ' pezzetti di muro oltre gli incroci.');
}

/* ---- un muro che finisce dentro lo spessore di un altro si aggancia al suo asse (giunto a T) ---- */
function attachEnds(pl) {
  for (let guard = 0; guard < 50; guard++) {
    const deg = new Map(); pl.walls.forEach(w => [w.a, w.b].forEach(id => deg.set(id, (deg.get(id) || 0) + 1)));
    let done = false;
    for (const w of pl.walls) { for (const end of ['a', 'b']) {
      const n = nd(pl, w[end]); if (!n || deg.get(n.id) !== 1 || n.glue) continue;
      const o = nd(pl, end === 'a' ? w.b : w.a), H = isH(end === 'a' ? n : o, end === 'a' ? o : n);
      // estremità dentro il quadrato d'incrocio di uno spigolo: muro a filo con lo spigolo della faccia da cui esce
      if (G && G.walls && G.walls.length) {
        const dir = H ? [Math.sign(o.x - n.x), 0] : [0, Math.sign(o.y - n.y)], pp = H ? [0, 1] : [1, 0];
        const corners = G.walls.flatMap(wl => wl.pts);
        for (const h of pl.nodes) {
          if (h === n || (deg.get(h.id) || 0) < 2) continue;
          const tm = Math.max(...pl.walls.filter(x => x.a === h.id || x.b === h.id).map(thick));
          if (!(tm > 0) || Math.abs(n.x - h.x) > tm / 2 + 0.01 || Math.abs(n.y - h.y) > tm / 2 + 0.01) continue;
          const face = corners.filter(c => Math.abs((c[0] - h.x) * dir[0] + (c[1] - h.y) * dir[1] - tm / 2) < 0.02 && Math.abs((c[0] - h.x) * pp[0] + (c[1] - h.y) * pp[1]) <= tm / 2 + 0.02);
          if (!face.length) continue;
          const c = face.reduce((u, q) => Math.hypot(q[0] - n.x, q[1] - n.y) < Math.hypot(u[0] - n.x, u[1] - n.y) ? q : u);
          const sg = Math.sign((h.x - c[0]) * pp[0] + (h.y - c[1]) * pp[1]) || 1, tw = thick(w);
          n.x = r4(c[0] + pp[0] * sg * tw / 2); n.y = r4(c[1] + pp[1] * sg * tw / 2);
          n.glue = {n:h.id, dx:r4(n.x - h.x), dy:r4(n.y - h.y)};
          toast('Muro a filo con lo spigolo.'); done = true; break;
        }
        if (done) break;
      }
      // estremità che punta dritta a un incrocio poco più in là (si è fermata prima della faccia): si attacca al nodo dell'incrocio
      for (const h of pl.nodes) {
        if (h === n || h === o) continue; const ws = pl.walls.filter(x => x.a === h.id || x.b === h.id), pw = ws.filter(x => isH(nd(pl, x.a), nd(pl, x.b)) !== H); if (!pw.length) continue;
        const t = Math.max(...pw.map(thick)), along = H ? h.x - n.x : h.y - n.y, across = H ? n.y - h.y : n.x - h.x, go = H ? n.x - o.x : n.y - o.y;
        if (Math.abs(across) > 0.03 || Math.abs(along) > t / 2 + 0.20 || !(Math.sign(along) === Math.sign(go) || Math.abs(along) <= t / 2 + 0.01)) continue;
        // all'incrocio c'è già un muro nella stessa direzione: non si sovrappone
        if (ws.some(x => { if (isH(nd(pl, x.a), nd(pl, x.b)) !== H) return false; const q = nd(pl, x.a === h.id ? x.b : x.a); return Math.sign(H ? q.x - h.x : q.y - h.y) === -Math.sign(go); })) continue;
        if (Math.abs(across) > 1e-6) { if (pl.walls.some(x => x !== w && (x.a === o.id || x.b === o.id) && isH(nd(pl, x.a), nd(pl, x.b)) === H)) continue; if (H) o.y = h.y; else o.x = h.x; }
        w[end] = h.id; pl.nodes = pl.nodes.filter(x => x !== n); rekeyNode(pl, n.id, h.id);
        const a = nd(pl, w.a), b = nd(pl, w.b); if ((H && b.x < a.x) || (!H && b.y < a.y)) { const tt = w.a; w.a = w.b; w.b = tt; }
        done = true; break;
      }
      if (done) break;
      for (const h of pl.walls) {
        if (h === w) continue; const ha = nd(pl, h.a), hb = nd(pl, h.b); if (isH(ha, hb) === H) continue;
        const t = thick(h); if (!(t > 0)) continue;
        const reach = Math.max(t / 2 + 0.01, t / 2 + 0.20);
        // solo se il muro va verso quello perpendicolare (si è fermato prima) o ci finisce dentro
        if (H) { const toward = Math.sign(ha.x - n.x) === Math.sign(n.x - o.x) || Math.abs(n.x - ha.x) <= t / 2 + 0.01;
          if (toward && Math.abs(n.x - ha.x) <= reach && n.y > ha.y + 1e-3 && n.y < hb.y - 1e-3) { n.x = ha.x; splitWall(pl, h, n, thick(w)); done = true; break; } }
        else { const toward = Math.sign(ha.y - n.y) === Math.sign(n.y - o.y) || Math.abs(n.y - ha.y) <= t / 2 + 0.01;
          if (toward && Math.abs(n.y - ha.y) <= reach && n.x > ha.x + 1e-3 && n.x < hb.x - 1e-3) { n.y = ha.y; splitWall(pl, h, n, thick(w)); done = true; break; } }
      }
      if (done) break; } if (done) break; }
    if (!done) return;
  }
}

/* ---- scala che sbarca contro un muro (balcone, piano rialzato): varco nel muro, largo quanto la scala ----
   automatico se tutta la scala sta sotto il piano di taglio (sale fino a 1,40 m); altrimenti con la casella nel pannello della scala */
const varcoOn = st => st.tipo !== 'chiocciola' && (st.varco === true || (st.varco !== false && st.dir === 'sale' && stP(st).n * stP(st).a <= H_TAGLIO + 1e-9));
function varcoWall(pl, st) {
  const A = stairRaw(st, true).arr; if (!A) return null;
  const T = G.T, eH = Math.abs(A.a[1] - A.b[1]) < 1e-6, x0 = eH ? Math.min(A.a[0], A.b[0]) : Math.min(A.a[1], A.b[1]), x1 = eH ? Math.max(A.a[0], A.b[0]) : Math.max(A.a[1], A.b[1]);
  const pe = eH ? A.a[1] : A.a[0], up = eH ? A.u[1] : A.u[0]; let best = null;
  pl.walls.forEach(w => { const I = T.info.get(w.id); if (!I || !(I.t > 0) || I.H !== eH) return;
    const c = (I.H ? I.a.y : I.a.x) + (I.o || 0), face = c - Math.sign(up) * I.t / 2;   // faccia del muro che la scala ha davanti
    if (Math.sign(c - pe) !== Math.sign(up)) return; const d = Math.abs(pe - face); if (d > 0.06) return;
    const lo = axC(I.a, I.H) + I.da, hi = axC(I.b, I.H) - I.db, ov = Math.min(hi, x1) - Math.max(lo, x0); if (ov < (x1 - x0) * 0.5) return;
    if (!best || d < best.d) best = {w, I, d, cx:(x0 + x1) / 2, lo, hi}; });
  return best;
}
function syncVarchi(pl) {
  let ch = false; ui.varcoWarn = [];
  const ids = new Set((pl.stairs || []).map(st => st.id)), find = id => { for (const w of pl.walls) { const ap = (w.ap || []).find(x => x.sc === id); if (ap) return {w, ap}; } return null; };
  const drop = (f, keepMeasured) => { if (keepMeasured && (f.ap.pos || !f.ap.lp)) delete f.ap.sc; else f.w.ap = f.w.ap.filter(x => x !== f.ap); ch = true; };
  // varchi rimasti senza scala: si tolgono, o diventano varchi normali se li hai già misurati
  pl.walls.forEach(w => (w.ap || []).slice().forEach(ap => { if (ap.sc && !ids.has(ap.sc)) drop({w, ap}, true); }));
  (pl.stairs || []).forEach(st => {
    const f = find(st.id); if (!varcoOn(st)) { if (f) drop(f, false); return; }
    const V = varcoWall(pl, st); if (!V) { if (f) drop(f, true); return; }
    const {w, I} = V, b = stP(st).bLast, l = f && !f.ap.lp ? num(f.ap.l) : b;
    if (f && f.w === w && (f.ap.pos || !f.ap.dp)) {   // posizione del varco misurata (parziale o distanza scritta): è la scala che si allinea al varco
      const c = axC(I.a, I.H) + I.da + num(f.ap.d) + l / 2, dl = c - V.cx;
      if (Math.abs(dl) > 1e-4) { if (I.H) st.x = r4(num(st.x) + dl); else st.y = r4(num(st.y) + dl); anchorStair(pl, st); ch = true; }
      return; }
    const d = Math.min(Math.max(V.cx - l / 2 - V.lo, 0), Math.max(0, V.hi - V.lo - l)), ds = fN(r4(d));
    const over = (w.ap || []).some(o => o !== (f && f.ap) && Math.min(num(o.d) + num(o.l), d + l) - Math.max(num(o.d), d) > 0.005);
    if (over) { ui.varcoWarn.push({w:w.id, t:'La scala arriva su un muro dove c\'è già un\'apertura: il varco non è stato aperto. Sposta l\'apertura o usa quella.'}); if (f) drop(f, true); return; }
    if (f && f.w !== w) { f.w.ap = f.w.ap.filter(x => x !== f.ap); delete f.ap.pos; f.ap.dp = true; (w.ap = w.ap || []).push(f.ap); ch = true; }
    const ap = f ? f.ap : null;
    if (!ap) { (w.ap = w.ap || []).push({id:uid(), tipo:'varco', d:ds, l:fN(b), h:'', dav:'', inv:false, dp:true, lp:true, sc:st.id}); ch = true; return; }
    if (ap.d !== ds) { ap.d = ds; ch = true; }
    if (ap.lp && num(ap.l) !== b) { ap.l = fN(b); ch = true; }
  });
  return ch;
}

/* ================= ricalcolo dalle misure ================= */
let REJ = new Set();   // misure non applicate perché in conflitto con quelle inserite prima
const TOL = 0.03;      // differenza tollerata tra due misure dello stesso tratto (fuori squadra)
let DETX = new Map(), DETY = new Map();   // spostamento dei nodi con lo schizzo stravolto: uguale = quota ricavata dalle misure
const detD = (a, b, H) => { const m = H ? DETX : DETY, da = m.get(a), db = m.get(b); return da != null && db != null && Math.abs(da - db) < 0.01; };
const detSet = ids => { const fx = ids.map(i => DETX.get(i)), fy = ids.map(i => DETY.get(i)); if (!ids.length || fx.some(v => v == null) || fy.some(v => v == null)) return false; return Math.max(...fx) - Math.min(...fx) < 0.01 && Math.max(...fy) - Math.min(...fy) < 0.01; };
// ordine di inserimento delle misure interne (le prime comandano)
function measureOrder(pl) {
  const ord = (pl.mord || []).slice(), have = new Set(ord);
  const all = [...Object.keys(pl.fm || {}).map(k => 'r:' + k), ...Object.keys(pl.faci || {}).map(k => 'f:' + k),
    ...Object.keys(pl.fl || {}).map(k => 'l:' + k), ...(pl.dims || []).filter(d => String(d.v || '').trim()).map(d => 'q:' + d.id),
    ...pl.walls.filter(w => isObl(w) && String(w.mis || '').trim()).map(w => 'o:' + w.id), ...pl.walls.filter(w => isObl(w) && String(w.rient || '').trim()).map(w => 'e:' + w.id)];
  const missing = all.filter(k => !have.has(k));   // misure di versioni precedenti: valgono come più vecchie
  const out = missing.concat(ord).filter(k => all.includes(k));
  pl.mord = out; return out;
}
function setMeasure(pl, kind, key, v) {
  const k = kind + ':' + key, on = !!String(v).trim(); measureOrder(pl);
  if (kind === 'q') { const d = (pl.dims || []).find(x => x.id === key); if (!d) return; d.v = on ? v : ''; }
  else if (kind === 'o') { const w = pl.walls.find(x => x.id === key); if (!w) return; w.mis = on ? v : ''; }
  else if (kind === 'e') { const w = pl.walls.find(x => x.id === key); if (!w) return; w.rient = on ? v : '';
    if (on && !w.rax) { const F = G && G.oblFace && G.oblFace.get(w.id), d = F ? F.fd : [nd(pl, w.b).x - nd(pl, w.a).x, nd(pl, w.b).y - nd(pl, w.a).y]; w.rax = Math.abs(d[0]) <= Math.abs(d[1]) ? 'x' : 'y'; }
    if (!on) delete w.rax; }
  else { if (kind === 'r' && on && G && (G.facs || []).some(f => !f.interno && f.ext && f.ext.key === key)) (pl.fx || (pl.fx = {}))[key] = 1;
    const box = {r:'fm', f:'faci', l:'fl'}[kind]; if (!pl[box]) pl[box] = {}; if (on) pl[box][key] = v; else delete pl[box][key]; }
  if (on) { if (!pl.mord.includes(k)) pl.mord.push(k); } else pl.mord = pl.mord.filter(x => x !== k);
}
// Misure respinte: come si chiamano, con quali misure già scritte sono in contrasto, e il tasto «Dai priorità a questa misura».
function misuraNome(pl, k) {
  const kind = k.slice(0, 2), key = k.slice(2), r = (G.runs || []).find(x => x.key === key), dove = r ? ` (${tipoNome(r.walls[0])}, ${latoNome(r)})` : '';
  if (kind === 'r:') return `${f2(num((pl.fm || {})[key]))} m${dove}`;
  if (kind === 'f:') { const fc = (G.facs || []).find(x => x.key === key); return `totale ${f2(num((pl.faci || {})[key]))} m${fc ? ' (' + fc.nome + ')' : ''}`; }
  if (kind === 'l:') return `ultima parziale ${f2(num((pl.fl || {})[key]))} m${dove}`;
  if (kind === 'q:') { const d = (pl.dims || []).find(x => x.id === key); return d ? `quota ${f2(num(d.v))} m` : 'una quota'; }
  const w = pl.walls.find(x => x.id === key);
  if (kind === 'o:') return w ? `muro obliquo ${f2(num(w.mis))} m` : 'un muro obliquo';
  if (kind === 'e:') return w ? `rientro del muro obliquo ${f2(num(w.rient))} m` : 'un rientro';
  return 'una misura'; }
// con quali misure già accettate è in contrasto: si toglie dalle accettate tutto quello che non serve a farla respingere (le più recenti per prime)
function spiegaConflitto(pl, k) {
  const L = LASTCONS, c = L && REJ.has(k) ? L.all.find(x => x.k === k) : null; if (!c) return '';
  if (c.ext) return 'È una misura esterna: le misure interne comandano sempre, questa serve solo da verifica.';
  const fit = list => { const s = L.sol(c.X, list); return list.every(q => Math.abs(s[q.j] - s[q.i] - q.val) <= 0.002); };
  let S = L.acc[c.X ? 'x' : 'y'].slice(); if (fit(S.concat([c]))) return '';
  for (let i = S.length - 1; i >= 0; i--) { const T = S.filter((_, j) => j !== i); if (!fit(T.concat([c]))) S = T; }
  if (!S.length) return '';
  const s = L.sol(c.X, S), delta = c.val - (s[c.j] - s[c.i]), nomi = S.slice(0, 4).map(q => misuraNome(pl, q.k)), kind = k.slice(0, 2);
  const mia = kind === 'r:' ? num((pl.fm || {})[k.slice(2)]) : kind === 'f:' ? num((pl.faci || {})[k.slice(2)]) : kind === 'l:' ? num((pl.fl || {})[k.slice(2)]) : NaN;
  return `Con ${nomi.join(' e ')}${S.length > 4 ? ' e altre' : ''} (già ${S.length > 1 ? 'scritte' : 'scritta'}) ${isFinite(mia) ? `questo tratto viene ${f2(mia - delta)} m; tu hai scritto ${f2(mia)} m` : 'questa misura non torna'}: differenza ${f2(Math.abs(delta))} m.`; }
// blocco con la spiegazione e il tasto (nei Controlli e nella finestra «Modifica misura»); vuoto se la misura non è respinta
function prioHtml(pl, k, dk) {
  if (!k || !REJ.has(k) || measureOrder(pl)[0] === k) return '';
  const c = LASTCONS && LASTCONS.all.find(x => x.k === k), sp = spiegaConflitto(pl, k);
  return `<div class="mconf">${sp ? esc(sp) + ' ' : ''}${c && c.ext ? '' : `<button class="sm" ${dk ? `data-k="prio"` : `data-prio="${esc(k)}"`}>Dai priorità a questa misura</button>`}</div>`; }
// porta la misura in cima all'ordine (comanda lei), ricalcola e dice quali altre misure sono state messe da parte al suo posto
function daPriorita(pl, k) {
  const ord = measureOrder(pl); if (!ord.includes(k)) return '';
  const prima = new Set(REJ); pushUndo();
  pl.mord = [k].concat(ord.filter(x => x !== k)); update(true);
  const nuove = [...REJ].filter(x => !prima.has(x) && x !== k).map(x => misuraNome(pl, x));
  const t = `Ora comanda la misura ${misuraNome(pl, k)}.` + (REJ.has(k) ? ' Attenzione: non torna lo stesso.' : '') +
    (nuove.length ? ` Messe da parte al suo posto (NON APPLICATE): ${nuove.join('; ')}.` : ' Nessun\'altra misura è stata messa da parte.') + ' Per tornare indietro usa Annulla.';
  ui.prioMsg = t; toast(t); renderMsgs(); return t; }
function gauss(A, b) {
  const n = b.length, M = A.map((row, i) => { const r = Array.from(row); r.push(b[i]); return r; });
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; if (Math.abs(d) < 1e-12) continue;
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / d; if (!f) continue; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = new Float64Array(n);
  for (let c = n - 1; c >= 0; c--) { let s = M[c][n]; for (let k = c + 1; k < n; k++) s -= M[c][k] * x[k]; x[c] = Math.abs(M[c][c]) < 1e-12 ? 0 : s / M[c][c]; }
  return x;
}
// lunghezza d'asse che un obliquo misurato deve avere: misura + differenza tra asse e faccia misurata (dall'ultimo disegno)
let OBLBAD = new Set();
function oblTarget(w) { const m = num(w.mis); if (!(m > 0)) return null; if (w.rif === 'asse') return m;
  const c = G && G.oblCorr && G.oblCorr.get(w.id + ':' + (w.rif === 'est' ? 'est' : 'int')); return m + (c || 0); }
// muro obliquo senza lunghezza misurata ma con tutte le parziali di una faccia (spigolo → vani → spigolo, larghezze misurate):
// la somma è la lunghezza di quella faccia; key = l'ultima parziale (è lei che chiude la catena, nell'ordine delle misure)
function oblChain(pl, w) { if (!isObl(w) || num(w.mis) > 0) return null; const aps = (w.ap || []).filter(ap => num(ap.l) > 0); if (!aps.length) return null; const t = thick(w);
  for (const sg of [1, -1]) { const key = oKey(w, sg), Ls = (pl.fl || {})[key]; if (String(Ls ?? '').trim() === '' || !(num(Ls) >= 0)) continue;
    let sum = num(Ls), prev = '', used = 0, ok = true;
    for (;;) { const nx = aps.find(ap => ap.pos && ap.pos.k === key && (ap.pos.prev || '') === prev && num(ap.pos.v) >= 0); if (!nx) break; const F = apFace(nx, t, sg);
      if (F.prop || !F.rok || nx.lp) { ok = false; break; } sum += num(nx.pos.v) + F.w; prev = nx.id; if (++used > aps.length) { ok = false; break; } }
    if (!ok || used !== aps.length) continue;
    const F = G && G.oblFace && G.oblFace.get(w.id), c = G && G.oblCorr && G.oblCorr.get(w.id + ':' + (F && sg !== F.side ? 'est' : 'int'));
    return {key:'l:' + key, L:sum + (c || 0), sg, face:sum}; }
  return null; }
// spostamento di lato di un muro (w.dm, per un dente): dopo il calcolo delle misure i suoi due estremi scorrono di quella quantità;
// i muri attaccati si allungano o si accorciano e le loro misure scritte restano com'erano. Lo scostamento è annotato sui nodi (sx, sy)
// e tolto prima di ogni nuovo calcolo, così non si accumula.
let DMSKIP = new Set();
// Dove il muro spostato continua in linea con un altro muro, allo spigolo nasce un tratto di raccordo (w.jg, stesso tipo) che chiude il
// dente: esiste solo mentre lo spostamento c'è. Prima di ogni calcolo si toglie e il muro torna attaccato al suo nodo (n2.jn).
function undoDm(pl) {
  pl.walls = pl.walls.filter(x => !x.jg);
  pl.nodes.filter(n2 => n2.jn).forEach(n2 => pl.walls.forEach(x => { if (x.a === n2.id) x.a = n2.jn; if (x.b === n2.id) x.b = n2.jn; }));
  pl.nodes = pl.nodes.filter(n2 => !n2.jn);
  pl.nodes.forEach(nn => { if (nn.sx || nn.sy) { nn.x = r4(nn.x - (nn.sx || 0)); nn.y = r4(nn.y - (nn.sy || 0)); } delete nn.sx; delete nn.sy; delete nn.sxa; delete nn.sya; }); }
function applyDm(pl) { DMSKIP = new Set(); const T0 = topo(pl), moved = [];
  pl.walls.forEach(w => { const d = num(w.dm), I = T0.info.get(w.id); if (!(Math.abs(d) > 1e-9) || !I) return;
    ['a', 'b'].forEach(e => { const id = w[e], node = T0.N.get(id);
      if (!(T0.at.get(id) || []).some(o => { if (o === w || isObl(o)) return false; const xa = T0.N.get(o.a), xb = T0.N.get(o.b); return xa && xb && isH(xa, xb) === I.H; })) return;
      const n2 = {id:'jn' + w.id + e, x:node.x, y:node.y, jn:id, mk:1}; pl.nodes.push(n2); w[e] = n2.id;
      const lg = w.dma ? (T0.at.get(id) || []).find(o => o !== w && !isObl(o) && T0.info.get(o.id) && T0.info.get(o.id).H !== I.H) : null;   // dente automatico: il raccordo continua il muro che arriva lì (il tramezzo), così le misure da una faccia all'altra tornano
      pl.walls.push({id:'jg' + w.id + e, a:id, b:n2.id, tipo:lg ? lg.tipo : w.tipo, sp:lg ? lg.sp : w.sp, h:w.h, mis:'', rif:'int', ap:[], jg:1}); });
    moved.push([w, d]); });
  const T = topo(pl);
  moved.forEach(([w, d]) => { const I = T.info.get(w.id); if (!I) { DMSKIP.add(w.id); return; }
    [I.a, I.b].forEach(nn => { if (I.H) { nn.y = r4(nn.y + d); nn.sy = r4((nn.sy || 0) + d); if (w.dma) nn.sya = r4((nn.sya || 0) + d); } else { nn.x = r4(nn.x + d); nn.sx = r4((nn.sx || 0) + d); if (w.dma) nn.sxa = r4((nn.sxa || 0) + d); } }); });
  pl.walls.filter(x => x.jg).forEach(x => { const a = T.N.get(x.a) || pl.nodes.find(n => n.id === x.a), b = pl.nodes.find(n => n.id === x.b);   // il raccordo va dal nodo fermo a quello spostato; a < b come per gli altri muri
    if (a && b && ((isH(a, b) && b.x < a.x) || (!isH(a, b) && b.y < a.y))) { const t = x.a; x.a = x.b; x.b = t; } }); }
// di quanto un tratto da P a Q si è allungato per lo spostamento dei muri attaccati (da togliere al confronto con la misura scritta)
const dShift = (P, Q, H) => H ? ((Q.sx || 0) - (Q.sxa || 0)) - ((P.sx || 0) - (P.sxa || 0)) : ((Q.sy || 0) - (Q.sya || 0)) - ((P.sy || 0) - (P.sya || 0));
// Misure libere: ogni misura vale, cede lo schizzo. Una misura che non torna solo perché lo schizzo teneva due muri in linea
// sposta di lato il muro (dente, w.dm con w.dma = automatico) della differenza; i denti automatici si ricalcolano a ogni giro.
let LASTREJ = [], LASTACC = [], LASTCONS = null;   // LASTCONS: tutte le misure del calcolo + come rifare la soluzione (serve a spiegare i conflitti)
const DENTE_GRANDE = 0.50;   // sopra questa differenza il dente si crea lo stesso, ma l'avviso dice di ricontrollare la misura (può essere un errore di battuta)
const dmGiu = (T, w, id, I) => (T.at.get(id) || []).some(o => { if (o === w || isObl(o)) return false; const xa = T.N.get(o.a), xb = T.N.get(o.b); return xa && xb && isH(xa, xb) === I.H; });
function dmAuto(pl, T) { const X = new Map(), Y = new Map();
  pl.walls.forEach(w => { const d = num(w.dm), I = T.info.get(w.id); if (!w.dma || !(Math.abs(d) > 1e-9) || !I) return;
    [w.a, w.b].forEach(id => { const m = I.H ? Y : X; m.set(id, (m.get(id) || 0) + d); }); });   // per le misure si sposta l'estremo del muro (anche dove nasce un raccordo): una misura che parte da lì vale dal muro spostato
  return {X, Y}; }
function solveLibero(pl, ext) {
  pl.walls.forEach(w => { if (w.dma) { delete w.dm; delete w.dma; } });
  solve(pl, ext);
  if (!ui.mlib || !REJ.size) return;
  const tried = new Set();
  for (let it = 0; it < 12; it++) {
    const c = LASTREJ.find(x => !tried.has(x.k) && Math.abs(x.delta) > TOL); if (!c) break;
    tried.add(c.k);
    const T = topo(pl), cand = [];
    [[c.ni, -1], [c.nj, 1]].forEach(([id, sg]) => (T.at.get(id) || []).forEach(w => { const I = T.info.get(w.id);
      if (!I || I.H === c.X || (num(w.dm) && !w.dma) || (w.a !== id && w.b !== id) || cand.some(z => z.w === w)) return;
      cand.push({w, sg, n:LASTACC.filter(q => q.X === c.X && [w.a, w.b].some(e => e === q.ni || e === q.nj)).length}); }));
    for (let k = cand.length - 1; k >= 0; k--) if (cand[k].n) cand.splice(k, 1);   // un muro già legato ad altre misure si lascia stare
    if (!cand.length) continue;
    cand.sort((u, v) => u.n - v.n || v.sg - u.sg); const {w, sg} = cand[0], old = w.dma ? w.dm : null;
    w.dm = String(r4((old ? num(old) : 0) + sg * c.delta)).replace('.', ','); w.dma = 1; solve(pl, ext);
    if (REJ.has(c.k)) { if (old != null) { w.dm = old; w.dma = 1; } else { delete w.dm; delete w.dma; } solve(pl, ext); } } }
function solve(pl, extKeys) {
  const n = pl.nodes.length; if (!n) return;
  const T = topo(pl), idx = new Map(pl.nodes.map((nn, i) => [nn.id, i]));
  const par = pl.nodes.map((_, i) => i), f = i => par[i] === i ? i : (par[i] = f(par[i]));
  pl.walls.forEach(w => { const a = f(idx.get(w.a)), b = f(idx.get(w.b)); if (a !== b) par[a] = b; });
  pl.nodes.forEach((nn, i) => { if (nn.glue && idx.has(nn.glue.n)) { const a = f(i), b = f(idx.get(nn.glue.n)); if (a !== b) par[a] = b; } });
  const mk = () => ({A:Array.from({length:n}, () => new Float64Array(n)), r:new Float64Array(n)});
  const eq = (M, i, j, val, w) => { M.A[i][i] += w; M.A[j][j] += w; M.A[i][j] -= w; M.A[j][i] -= w; M.r[i] -= w * val; M.r[j] += w * val; };
  // base: muri dritti, nodi incollati, ancoraggi e lunghezze dello schizzo (solo segnaposto, pesano quasi nulla).
  // pert = lunghezze dello schizzo stravolte: serve a capire quali quote dipendono solo dalle misure.
  const hsh = k => { const v = Math.sin((k + 1) * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const oblDer = new Set();   // obliqui la cui lunghezza è già diventata un cateto (vincolo vero)
  const base = (pert, light) => {   // light: segnaposto degli obliqui misurati leggeri come gli altri (per capire cosa è già fissato)
    const X = mk(), Y = mk();
    pl.walls.forEach((w, k) => {
      const I = T.info.get(w.id);
      if (!I) { const J = T.oinfo.get(w.id); if (!J) return;   // obliquo: niente vincolo dritto, solo lo schizzo (scalato alla lunghezza misurata)
        const i = idx.get(w.a), j = idx.get(w.b), L = oblTarget(w) || (oblChain(pl, w) || {}).L, sc = (L ? L / J.len : 1) * (pert ? 1.5 + hsh(k) : 1);
        const wo = L && !pert && !light && !oblDer.has(w.id) ? 1e-3 : 1e-6;   // misurato: pesa più dello schizzo degli altri muri (ma niente rispetto alle misure vere)
        eq(X, i, j, (J.b.x - J.a.x) * sc, wo); eq(Y, i, j, (J.b.y - J.a.y) * sc, wo); return; }
      const i = idx.get(w.a), j = idx.get(w.b), L = lax(w, I);
      const val = L ?? (pert ? I.len * (1.5 + hsh(k)) + 0.6 + hsh(k + 99) : I.len), wt = L != null ? 1 : 1e-6;
      if (I.H) { eq(X, i, j, val, wt); eq(Y, i, j, 0, 1e3); } else { eq(Y, i, j, val, wt); eq(X, i, j, 0, 1e3); }
    });
    pl.nodes.forEach(nn => { if (!nn.glue) return; if (!idx.has(nn.glue.n)) { delete nn.glue; return; } const i = idx.get(nn.glue.n), j = idx.get(nn.id); eq(X, i, j, nn.glue.dx, 1e3); eq(Y, i, j, nn.glue.dy, 1e3); });
    const roots = new Set(); pl.nodes.forEach((nn, i) => { const r = f(i); if (!roots.has(r)) { roots.add(r); X.A[i][i] += 1e3; X.r[i] += 1e3 * nn.x; Y.A[i][i] += 1e3; Y.r[i] += 1e3 * nn.y; } });
    return {X, Y};
  };
  let B0 = base(false);

  // misure: prima le interne nell'ordine in cui sono state inserite, poi le esterne (comandano le interne)
  const runs = runsOf(pl, T), byKey = new Map(runs.map(r => [r.key, r])), cons = [], AN = apAnchors(pl, T, runs);
  const prevOut = new Map(((G && G.facs) || []).map(x => [x.key, x.out])), facs = facades(pl, T);
  totaliSpezzati(pl, runs, facs).forEach(r => byKey.set(r.key, r));
  measureOrder(pl).forEach(k => {
    const kind = k.slice(0, 2), key = k.slice(2);
    if (kind === 'r:') { const r = byKey.get(key); if (!r || !(r.mis > 0)) return;
      cons.push({k, X:r.H, i:idx.get(r.p), j:idx.get(r.q), val:r.mis + r.eA + r.eB, ext:!!(r.intero || (extKeys && extKeys.has(r.key)))}); }
    else if (kind === 'f:') { const fc = facs.find(x => x.key === key); if (!fc || !(fc.mi > 0)) return; let eA = fc.dA, eB = fc.dB; const out = prevOut.get(fc.key);
      if (out) { const rin = runs.filter(r => r.sg === -out && fc.walls.includes(r.walls[0])).sort((a, b) => (a.H ? a.P.x - b.P.x : a.P.y - b.P.y)); if (rin.length) { eA = rin[0].eA; eB = rin[rin.length - 1].eB; } }
      cons.push({k, X:fc.H, i:idx.get(fc.A.id), j:idx.get(fc.B.id), val:fc.mi + eA + eB, ext:false}); }
    else if (kind === 'l:') {   // ultima parziale: dalla fine dell'ultimo vano allo spigolo in fondo al lato
      const r = byKey.get(key), L = num((pl.fl || {})[key]); if (!r || !(L >= 0) || (extKeys && extKeys.has(key))) return;
      const ro = runOps(pl, T, r), last = ro.ops[ro.ops.length - 1]; if (!last || last.F.prop || !last.F.rok) return;
      const a = AN.get(last.ap.id); if (!a || !a.ok || a.n === r.q || !idx.has(a.n)) return;
      cons.push({k, X:r.H, i:idx.get(a.n), j:idx.get(r.q), val:a.off + last.F.d0 + last.F.w + L + r.eB, ext:false}); }
    else if (kind === 'e:') {   // rientro di un muro obliquo: il cateto corto, misurato lungo la faccia interna
      const w = pl.walls.find(x => x.id === key), v = w ? num(w.rient) : NaN; if (!w || !isObl(w) || !(v >= 0) || !idx.has(w.a) || !idx.has(w.b)) return;
      const F = G && G.oblFace && G.oblFace.get(w.id), X0 = w.rax === 'x', a = T.N.get(w.a), b = T.N.get(w.b), ndv = X0 ? b.x - a.x : b.y - a.y, fdv = F ? (X0 ? F.fd[0] : F.fd[1]) : ndv, corr = F ? (X0 ? F.nd[0] : F.nd[1]) - fdv : 0;
      cons.push({k, X:X0, i:idx.get(w.a), j:idx.get(w.b), val:(Math.sign(fdv) || 1) * v + corr, ext:false}); }
    else if (kind === 'q:') {   // quota libera tra due spigoli agganciati
      const d = (pl.dims || []).find(x => x.id === key), v = d ? num(d.v) : NaN; if (!(v > 0) || d.dg) return;
      const ra = dimRef(pl, T, AN, d.a, d.H), rb = dimRef(pl, T, AN, d.b, d.H); if (!ra || !rb || !ra.ok || !rb.ok || ra.n === rb.n) return;
      const pa = dimPt(pl, T, d.a), pb = dimPt(pl, T, d.b), ax = d.H ? 0 : 1, s = Math.sign(pb[ax] - pa[ax]) || 1;
      cons.push({k, X:d.H, i:idx.get(ra.n), j:idx.get(rb.n), val:s * v - rb.off + ra.off, ext:false}); }
  });
  const AUT = dmAuto(pl, T);   // denti automatici: la misura vale tra i muri già spostati, quindi nel calcolo si toglie lo spostamento
  if (AUT.X.size || AUT.Y.size) cons.forEach(c => { const m = c.X ? AUT.X : AUT.Y; c.val -= (m.get(pl.nodes[c.j].id) || 0) - (m.get(pl.nodes[c.i].id) || 0); });
  const ordered = cons.filter(c => !c.ext).concat(cons.filter(c => c.ext));
  // ogni misura entra solo se torna con quelle inserite prima: le precedenti restano bloccate
  const rejected = new Set();
  const solveWith = (B, list) => { const A = B.A.map(row => Float64Array.from(row)), r = Float64Array.from(B.r); list.forEach(c => { const M = {A, r}; eq(M, c.i, c.j, c.val, 1); }); return gauss(A, r); };
  const axis = (B, isX) => {
    let acc = [], sol = solveWith(B, acc);
    ordered.filter(c => c.X === isX).forEach(c => {
      const cand = acc.concat([c]), s2 = solveWith(B, cand);
      if (cand.every(q => Math.abs(s2[q.j] - s2[q.i] - q.val) <= 0.002)) { acc = cand; sol = s2; } else rejected.add(c.k);
    });
    return {sol, acc};
  };
  let ax, ay;
  // muri obliqui misurati: la lunghezza fissa il cateto che le misure prese prima lasciano libero (Pitagora); se sono già fissati
  // tutti e due è un controllo. Si va in ordine di misura: quando un cateto diventa noto, la lunghezza obliqua (se è più vecchia)
  // entra subito come vincolo e le misure prese dopo che non tornano restano NON APPLICATE, come per gli altri muri.
  // distanze misurate: lunghezze dei muri obliqui ('o:') e diagonali tra spigoli ('q:', quote dg); off = (spigolo b − nodo b) − (spigolo a − nodo a)
  const dists = [...pl.walls.filter(w => isObl(w) && oblTarget(w) != null && idx.has(w.a) && idx.has(w.b)).map(w => ({key:'o:' + w.id, id:w.id, i:idx.get(w.a), j:idx.get(w.b), L:oblTarget(w), off:[0, 0], w})),
    ...pl.walls.filter(w => isObl(w) && idx.has(w.a) && idx.has(w.b)).map(w => ({w, c:oblChain(pl, w)})).filter(x => x.c).map(({w, c}) => ({key:c.key, id:w.id, i:idx.get(w.a), j:idx.get(w.b), L:c.L, off:[0, 0], w})),
    ...(pl.dims || []).filter(d => d.dg && num(d.v) > 0 && d.a.n && d.b.n && idx.has(d.a.n) && idx.has(d.b.n) && d.a.n !== d.b.n).map(d => ({key:'q:' + d.id, id:d.id, i:idx.get(d.a.n), j:idx.get(d.b.n), L:num(d.v), off:[(d.b.dx || 0) - (d.a.dx || 0), (d.b.dy || 0) - (d.a.dy || 0)], d}))];
  OBLBAD = new Set();
  if (!dists.length) { ax = axis(B0.X, true); ay = axis(B0.Y, false); }
  else {
    const oPos = new Map(measureOrder(pl).map((k, n) => [k, n])), seq = [], firstExt = ordered.findIndex(c => c.ext), cut = firstExt < 0 ? ordered.length : firstExt;
    const marks = dists.map(D => ({k:D.key, D, mark:true, p:oPos.has(D.key) ? oPos.get(D.key) : -1}));
    ordered.slice(0, cut).forEach(c => { marks.filter(m => !m.done && m.p < (oPos.has(c.k) ? oPos.get(c.k) : -1)).sort((u, v) => u.p - v.p).forEach(m => { m.done = true; seq.push(m); }); seq.push(c); });
    marks.filter(m => !m.done).sort((u, v) => u.p - v.p).forEach(m => seq.push(m)); ordered.slice(cut).forEach(c => seq.push(c));
    let accX = [], accY = [], pend = [];
    const fits = (B, list) => { const s2 = solveWith(B, list); return list.every(q => Math.abs(s2[q.j] - s2[q.i] - q.val) <= 0.002); };
    const tryObl = () => { for (let again = true; again && pend.length;) { again = false;
      const Bn = base(false, true), Bp = base(true), xs0 = solveWith(Bn.X, accX), ys0 = solveWith(Bn.Y, accY), x1 = solveWith(Bp.X, accX), y1 = solveWith(Bp.Y, accY);
      const take = (D, cs) => { pend = pend.filter(x => x !== D); if (D.w) oblDer.add(D.w.id); const B = base(false);
        let ax2 = accX, ay2 = accY; cs.forEach(c => { if (c.X) ax2 = ax2.concat([c]); else ay2 = ay2.concat([c]); });
        if (fits(B.X, ax2) && fits(B.Y, ay2)) { accX = ax2; accY = ay2; return true; } rejected.add(D.key); return false; };
      for (const D of pend.slice()) { const {i, j, L, off} = D, cdx = xs0[j] - xs0[i] + off[0], cdy = ys0[j] - ys0[i] + off[1];
        const fX = Math.abs((x1[j] - x1[i]) - (xs0[j] - xs0[i])) < 1e-4, fY = Math.abs((y1[j] - y1[i]) - (ys0[j] - ys0[i])) < 1e-4;
        if (fX === fY) continue;   // nessuna componente nota (si aspetta: Pitagora o trilaterazione) o tutte e due (controllo)
        const d = fX ? cdx : cdy, e = fX ? cdy : cdx;
        if (!(L > Math.abs(d) + 1e-4)) { pend = pend.filter(x => x !== D); OBLBAD.add(D.id); continue; }
        const v = (Math.sign(e) || 1) * Math.sqrt(L * L - d * d) - (fX ? off[1] : off[0]);
        if (take(D, [{k:D.key, X:!fX, i, j, val:v, ext:false}])) { again = true; break; } }
      if (again || !pend.length) continue;
      // trilaterazione: un nodo libero in x e in y con due distanze da nodi già fissati → incrocio dei due cerchi (il più vicino allo schizzo)
      const fixed = k => Math.abs(x1[k] - xs0[k]) < 1e-4 && Math.abs(y1[k] - ys0[k]) < 1e-4;
      const byNode = new Map(); pend.forEach(D => { [[D.j, D.i, 1], [D.i, D.j, -1]].forEach(([k, o, sg]) => { if (fixed(o) && !fixed(k)) { if (!byNode.has(k)) byNode.set(k, []);
        byNode.get(k).push({D, o, c:[xs0[o] - sg * D.off[0], ys0[o] - sg * D.off[1]]}); } }); });
      for (const [k, list] of byNode) { if (list.length < 2) continue; const A = list[0], B2 = list[1], dx = B2.c[0] - A.c[0], dy = B2.c[1] - A.c[1], dd = Math.hypot(dx, dy);
        const ra = A.D.L, rb = B2.D.L; if (!(dd > 1e-6) || dd > ra + rb + 1e-4 || dd < Math.abs(ra - rb) - 1e-4) { [A, B2].forEach(z => { pend = pend.filter(x => x !== z.D); OBLBAD.add(z.D.id); }); again = true; break; }
        const a = (ra * ra - rb * rb + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, ra * ra - a * a)), mx = A.c[0] + a * dx / dd, my = A.c[1] + a * dy / dd;
        const P1 = [mx + h * dy / dd, my - h * dx / dd], P2 = [mx - h * dy / dd, my + h * dx / dd], P = Math.hypot(P1[0] - xs0[k], P1[1] - ys0[k]) <= Math.hypot(P2[0] - xs0[k], P2[1] - ys0[k]) ? P1 : P2;
        const o = A.o; pend = pend.filter(x => x !== B2.D); if (B2.D.w) oblDer.add(B2.D.w.id);
        if (take(A.D, [{k:A.D.key, X:true, i:o, j:k, val:P[0] - xs0[o], ext:false}, {k:A.D.key, X:false, i:o, j:k, val:P[1] - ys0[o], ext:false}])) { again = true; break; } } } };
    seq.forEach(c => { if (c.mark) { pend.push(c.D); tryObl(); return; }
      const B = base(false), cand = (c.X ? accX : accY).concat([c]);
      if (fits(c.X ? B.X : B.Y, cand)) { if (c.X) accX = cand; else accY = cand; tryObl(); } else rejected.add(c.k); });
    B0 = base(false); ax = {sol:solveWith(B0.X, accX), acc:accX}; ay = {sol:solveWith(B0.Y, accY), acc:accY};
  }
  const xs = ax.sol, ys = ay.sol;
  REJ = rejected;
  const dlt = c => { const q = c.X ? xs : ys; return c.val - (q[c.j] - q[c.i]); };   // misure respinte (di quanto mancano) e accettate, per i denti automatici
  LASTREJ = ordered.filter(c => rejected.has(c.k) && !c.ext && c.k.slice(0, 2) !== 'e:').map(c => ({k:c.k, X:c.X, ni:pl.nodes[c.i].id, nj:pl.nodes[c.j].id, delta:dlt(c)}));
  LASTACC = ordered.filter(c => !rejected.has(c.k)).map(c => ({X:c.X, ni:pl.nodes[c.i].id, nj:pl.nodes[c.j].id}));
  { const B = B0; LASTCONS = {all:ordered, acc:{x:ax.acc, y:ay.acc}, sol:(X, list) => solveWith(X ? B.X : B.Y, list)}; }
  // quote ricavate dalle sole misure: non cambiano se si stravolge lo schizzo
  const B1 = base(true), x1 = solveWith(B1.X, ax.acc), y1 = solveWith(B1.Y, ay.acc);
  DETX = new Map(pl.nodes.map((nn, i) => [nn.id, x1[i] - xs[i]])); DETY = new Map(pl.nodes.map((nn, i) => [nn.id, y1[i] - ys[i]]));
  pl.nodes.forEach((nn, i) => { nn.x = r4(xs[i]); nn.y = r4(ys[i]); });
  // punto base: angolo in basso a sinistra dell'ingombro esterno = 0,0
  const T2 = topo(pl); let mx = Infinity, my = Infinity;
  pl.walls.forEach(w => { const I = T2.info.get(w.id); if (!I || !(I.t > 0)) return; const h = I.t / 2; mx = Math.min(mx, I.H ? I.a.x - I.da : I.a.x - h); my = Math.min(my, I.H ? I.a.y - h : I.a.y - I.da); });
  if (isFinite(mx) && (Math.abs(mx) > 1e-4 || Math.abs(my) > 1e-4)) {
    pl.nodes.forEach(nn => { nn.x = r4(nn.x - mx); nn.y = r4(nn.y - my); });
    { const o = orgOf(pl); pl.org = {x:r4(o[0] + mx), y:r4(o[1] + my)}; }   // posizione del piano nell'edificio: non cambia
    (pl.rooms || []).forEach(r => { r.px -= mx; r.py -= my; });
    (pl.notes || []).forEach(n => { n.x = r4(n.x - mx); n.y = r4(n.y - my); });
    (pl.ink || []).forEach(k => { k.pts = k.pts.map(q => [r4(q[0] - mx), r4(q[1] - my)]); });
    if (pl.nord) { pl.nord.x = r4(pl.nord.x - mx); pl.nord.y = r4(pl.nord.y - my); }
    if (pl.bg) { pl.bg.ox = r4(pl.bg.ox - mx); pl.bg.oy = r4(pl.bg.oy - my); }   // la planimetria di sfondo segue lo spostamento del punto base
    if (pl === piano()) { ui.view.x -= mx; ui.view.y -= my; }
  }
}

/* ---- geometria a poligoni (c'è almeno un muro obliquo) ----
   bande dei muri (rettangoli dei muri dritti come nella griglia, quadrilateri per gli obliqui) + giunti ai nodi con obliqui
   (spigoli delle bande e punti d'incontro delle facce vicine), unione con polygon-clipping: i buchi sono gli ambienti. */
function geoPoly(pl, T, rects, ops, warns) {
  try { return geoPoly1(pl, T, rects, ops, warns, 1e5); } catch (e) {
    try { return geoPoly1(pl, T, rects, ops, warns, 1e3); } catch (e2) { warns.push({t:'Calcolo dei muri obliqui non riuscito in un punto: controlla incroci molto vicini tra muri obliqui.'}); console.warn(e2);
      return {walls:[], fills:[], bb:null, comps:[], compAt:() => -1, wedges:[], fpolys:[], oblCorr:new Map(), oblFace:new Map()}; } } }
// giunti dei muri obliqui: per ogni nodo con un obliquo, i bracci in ordine d'angolo; tra due bracci vicini le facce che si guardano si incontrano
function oblJoints(T) {
  const ends = new Map(), jp = [];   // obliquo:nodo → arretramento della faccia sinistra/destra lungo il muro (per la lunghezza delle facce)
  const onodes = new Set(); T.oinfo.forEach(J => { onodes.add(J.w.a); onodes.add(J.w.b); });
  onodes.forEach(id => { const node = T.N.get(id); if (!node) return; const ws = [...(T.at.get(id) || []), ...(T.atO.get(id) || [])];
    const arms = ws.map(w => { const I = T.info.get(w.id) || T.oinfo.get(w.id); if (!I) return null; const other = w.a === id ? I.b : I.a; let d = [other.x - node.x, other.y - node.y]; const L = Math.hypot(d[0], d[1]) || 1; d = [d[0] / L, d[1] / L];
      const nrm = [-d[1], d[0]], pn = I.obl ? null : (I.H ? [0, 1] : [1, 0]), on = pn ? (I.o || 0) * (pn[0] * nrm[0] + pn[1] * nrm[1]) : 0;
      return {w, d, nrm, t:I.t, on, ang:Math.atan2(d[1], d[0]), lay:layerOf(w), obl:!!I.obl}; }).filter(Boolean).sort((a, b) => a.ang - b.ang);
    if (arms.length < 2) { arms.forEach(A => { if (A.obl) ends.set(A.w.id + ':' + id, {l:0, r:0}); }); return; }
    const F = (A, sd) => [node.x + A.nrm[0] * (A.on + sd * A.t / 2), node.y + A.nrm[1] * (A.on + sd * A.t / 2)], pts = [], Ms = [];
    arms.forEach((A, k) => { const B = arms[(k + 1) % arms.length], L0 = F(A, 1), R0 = F(B, -1); pts.push(F(A, -1), L0);
      const sA = lineX(L0, A.d, R0, B.d); let M = null; if (sA != null) { const q = [L0[0] + A.d[0] * sA, L0[1] + A.d[1] * sA]; if (Math.hypot(q[0] - node.x, q[1] - node.y) < 3 * Math.max(A.t, B.t)) M = q; }
      Ms.push(M); if (M) pts.push(M); });
    arms.forEach((A, k) => { if (!A.obl) return; const prev = Ms[(k - 1 + arms.length) % arms.length], next = Ms[k], pr = q => q ? (q[0] - node.x) * A.d[0] + (q[1] - node.y) * A.d[1] : 0;
      ends.set(A.w.id + ':' + id, {l:pr(next), r:pr(prev)}); });   // faccia sinistra (verso il braccio dopo) e destra (verso quello prima)
    jp.push({lay:arms.some(a => a.lay === 'P') ? 'P' : arms[0].lay, pts}); });
  return {ends, jp};
}
const oblJ = T => T.oj || (T.oj = oblJoints(T));
// prec = arrotondamento delle coordinate (1e5 = centesimo di millimetro): punti quasi coincidenti mandano in crisi l'unione dei poligoni
function geoPoly1(pl, T, rects, ops, warns, prec) {
  const PC0 = window.polygonClipping, rd = v => Math.round(v * prec) / prec, clean = g0 => { const g = g0.length && g0[0].length && typeof g0[0][0][0] === 'number' ? [g0] : g0; return g.map(poly => poly.map(r => { const o = []; r.forEach(q => { const z = [rd(q[0]), rd(q[1])]; const l = o[o.length - 1]; if (!l || l[0] !== z[0] || l[1] !== z[1]) o.push(z); }); return o; }).filter(r => r.length >= 4)).filter(poly => poly.length); };
  const PC = {union:(...a) => clean(PC0.union(...a.map(clean))), difference:(a, b) => clean(PC0.difference(clean(a), clean(b)))}, R = b => [[[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]], [b[0], b[1]]]];
  const ring = pts => { const r = pts.map(q => [q[0], q[1]]); r.push([pts[0][0], pts[0][1]]); return [r]; };
  const grp = new Map(), put = (lay, poly) => { if (!grp.has(lay)) grp.set(lay, []); grp.get(lay).push(poly); };
  rects.forEach(x => put(x.lay, R(x.r)));
  T.oinfo.forEach(J => { const h = J.t / 2, n = J.n, A = J.a, B = J.b; put(layerOf(J.w), ring([[A.x + n[0] * h, A.y + n[1] * h], [B.x + n[0] * h, B.y + n[1] * h], [B.x - n[0] * h, B.y - n[1] * h], [A.x - n[0] * h, A.y - n[1] * h]])); });
  // giunti: per ogni nodo con un obliquo, i bracci in ordine d'angolo; tra due bracci vicini le facce che si guardano si incontrano (spigolo vivo)
  const OJ = oblJ(T), ends = OJ.ends; OJ.jp.forEach(j => put(j.lay, ring(j.pts)));
  const U0 = list => list.length ? PC.union(...list) : [];
  const all = [...grp.values()].flat(), U = U0(all);
  // ambienti = buchi dell'unione
  const area = r => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return a / 2; };
  const inR = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const comps = [], outers = [];
  U.forEach(poly => { outers.push(poly[0]); poly.slice(1).forEach(h => { const ar = Math.abs(area(h)); if (ar < 1e-4) return;
    const xs = h.map(q => q[0]), ys = h.map(q => q[1]), bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    let per = 0; for (let i = 0; i < h.length - 1; i++) per += Math.hypot(h[i + 1][0] - h[i][0], h[i + 1][1] - h[i][1]);
    comps.push({id:comps.length, ring:h, area:ar, bbox:bb, label:null, isRect:false, room:ar >= 0.25, Af:0, per, poly:true}); }); });
  const holeAt = (x, y) => comps.findIndex(c => x >= c.bbox[0] && x <= c.bbox[2] && y >= c.bbox[1] && y <= c.bbox[3] && inR(x, y, c.ring));
  const compAt = (x, y) => { const h = holeAt(x, y); if (h >= 0) return h; return outers.some(r => inR(x, y, r)) ? -2 : -1; };
  // etichetta: centro dell'ingombro se è dentro, altrimenti il punto più "interno" su una griglia di prova
  comps.forEach(c => { const m = [(c.bbox[0] + c.bbox[2]) / 2, (c.bbox[1] + c.bbox[3]) / 2]; if (compAt(m[0], m[1]) === c.id) { c.label = m; return; }
    let best = null, bd = -1; for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = c.bbox[0] + (c.bbox[2] - c.bbox[0]) * i / 12, y = c.bbox[1] + (c.bbox[3] - c.bbox[1]) * j / 12; if (compAt(x, y) !== c.id) continue;
      let dm = Infinity; for (let k = 0; k < c.ring.length - 1; k++) { const a = c.ring[k], b = c.ring[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)); dm = Math.min(dm, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)); }
      if (dm > bd) { bd = dm; best = [x, y]; } } c.label = best || m; });
  // pieni (pilastri, denti): diventano muro perimetrale
  const recs = pl.rooms || []; comps.forEach(c => { const rec = recs.find(r => holeAt(r.px, r.py) === c.id); c.pieno = !!(rec && rec.pieno === true); c.vuoto = !!(rec && rec.vuoto === true); c.room = !c.pieno && !c.vuoto && c.area >= 0.25; if (c.pieno) put('P', [c.ring]); });
  // materiale dei muri meno le aperture; i cunei delle strombate tornano muro
  // i vani obliqui sporgono di 5 mm oltre le facce: se coincidono per un soffio il taglio lascia sul muro un filo nero a metà
  const oBig = (o, q) => q.map(p => { const ac = (p[0] - o.I.a.x) * o.I.n[0] + (p[1] - o.I.a.y) * o.I.n[1], e = Math.abs(ac) > o.I.t / 2 - 1e-6 ? 0.005 * Math.sign(ac) : 0; return [p[0] + o.I.n[0] * e, p[1] + o.I.n[1] * e]; });
  const holes = ops.flatMap(o => o.q ? [ring(oBig(o, o.q)), ...(o.q2 ? [ring(oBig(o, o.q2))] : [])] : o.c2 ? [R(o.c), R(o.c2)] : [R(o.c)]), HO = U0(holes);
  const wedges = []; ops.forEach(o => { if (!o.inc || !o.inc.strom) return; const {I} = o, {lw, p, w0, w1} = o.inc, h = I.t / 2;
    const P = (al, ac) => apPt(I, al, ac), fw = lw * h, fd = lw * (p - h);
    [[w0, o.s0], [w1, o.s1]].forEach(([wa, la]) => { if (Math.abs(la - wa) >= 0.005) wedges.push({lay:layerOf(o.w), r:ring([P(wa, fw), P(wa, fd), P(la, fd)])}); }); });
  const diff = (a, b) => a.length && b.length ? PC.difference(a, b) : a;
  const Puni = U0(grp.get('P') || []), mats = [], walls = [], fpolys = [];
  let Pm = diff(Puni, HO); const wP = wedges.filter(x => x.lay === 'P').map(x => x.r); if (wP.length) Pm = PC.union(Pm, ...wP);
  mats.push({l:'P', m:Pm});
  [...grp.keys()].filter(k => k !== 'P').forEach(k => { let m = diff(diff(U0(grp.get(k)), Puni), HO); const wk = wedges.filter(x => x.lay === k).map(x => x.r); if (wk.length) m = PC.union(m, ...wk); mats.push({l:k, m}); });
  const Pedges = []; Pm.forEach(poly => poly.forEach(r => { for (let i = 0; i < r.length - 1; i++) Pedges.push([r[i], r[i + 1]]); }));
  const onP = (a, b) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; return Pedges.some(([p, q]) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = dx * dx + dy * dy || 1e-12, t = ((mx - p[0]) * dx + (my - p[1]) * dy) / L; if (t < -1e-6 || t > 1 + 1e-6) return false; return Math.hypot(mx - p[0] - t * dx, my - p[1] - t * dy) < 1e-5; }); };
  mats.forEach(({l, m}) => { m.forEach(poly => { poly.l = l; fpolys.push(poly); poly.forEach(r => {
    if (l === 'P') { walls.push({l, closed:true, pts:r.slice(0, -1)}); return; }
    const keep = []; for (let i = 0; i < r.length - 1; i++) keep.push(!onP(r[i], r[i + 1]));
    if (keep.every(Boolean)) { walls.push({l, closed:true, pts:r.slice(0, -1)}); return; }
    const n = r.length - 1; let st = keep.findIndex((k, i) => k && !keep[(i - 1 + n) % n]); if (st < 0) return; let cur = null;
    for (let c = 0; c < n; c++) { const i = (st + c) % n; if (keep[i]) { if (!cur) { cur = {l, closed:false, pts:[r[i]]}; walls.push(cur); } cur.pts.push(r[i + 1]); } else cur = null; } }); }); });
  let bb = null; U.forEach(poly => poly[0].forEach(q => { bb = bb ? [Math.min(bb[0], q[0]), Math.min(bb[1], q[1]), Math.max(bb[2], q[0]), Math.max(bb[3], q[1])] : [q[0], q[1], q[0], q[1]]; }));
  // facce degli obliqui: lunghezza interna (verso l'ambiente; tra due ambienti la più corta) ed esterna; differenza con l'asse per la misura
  const oblCorr = new Map(), oblFace = new Map();
  T.oinfo.forEach(J => { const ea = ends.get(J.w.id + ':' + J.w.a) || {l:0, r:0}, eb = ends.get(J.w.id + ':' + J.w.b) || {l:0, r:0};
    // dal nodo a il muro va verso b (sinistra = +n); dal nodo b va verso a (sinistra = −n)
    const fPlus = J.len - ea.l - eb.r, fMinus = J.len - ea.r - eb.l, m = [(J.a.x + J.b.x) / 2, (J.a.y + J.b.y) / 2], pr = sd => compAt(m[0] + J.n[0] * sd * (J.t / 2 + 0.03), m[1] + J.n[1] * sd * (J.t / 2 + 0.03));
    const cP = pr(1), cM = pr(-1); let fi, fe, side;
    if (cP >= 0 && cM < 0) { fi = fPlus; fe = fMinus; side = 1; } else if (cM >= 0 && cP < 0) { fi = fMinus; fe = fPlus; side = -1; } else { fi = Math.min(fPlus, fMinus); fe = Math.max(fPlus, fMinus); side = fPlus <= fMinus ? 1 : -1; }
    const sa = side > 0 ? ea.l : ea.r, sb = side > 0 ? eb.r : eb.l, h = J.t / 2, Pa = [J.a.x + J.n[0] * side * h + J.u[0] * sa, J.a.y + J.n[1] * side * h + J.u[1] * sa], Pb = [J.b.x + J.n[0] * side * h - J.u[0] * sb, J.b.y + J.n[1] * side * h - J.u[1] * sb];
    oblCorr.set(J.w.id + ':int', J.len - fi); oblCorr.set(J.w.id + ':est', J.len - fe); oblFace.set(J.w.id, {int:fi, est:fe, asse:J.len, side, sides:[cP, cM], fd:[Pb[0] - Pa[0], Pb[1] - Pa[1]], nd:[J.b.x - J.a.x, J.b.y - J.a.y]}); });
  return {walls, fills:[], bb, comps, compAt, wedges:[], fpolys, oblCorr, oblFace};
}

/* ================= geometria del disegno ================= */
function geometry(pl) {
  const P = P_(), errs = [], warns = [], T = topo(pl);
  const empty = {errs, warns, T, walls:[], lines:[], tris:[], fills:[], ops:[], comps:[], bbox:null, compAt:() => -1, resid:new Map(), facs:[], wOut:new Map(), runs:[], nonMis:0, dims:[]};
  if (!(P > 0) || !(T_() > 0)) { errs.push({t:'Spessori dei muri non validi (Impostazioni).'}); return empty; }
  if (!pl.walls.length) return empty;
  const rects = [], ops = [];
  pl.walls.forEach(w => {
    const I = T.info.get(w.id); if (!I) return;
    if (!(I.t > 0)) { errs.push({w:w.id, t:'Un muro ha lo spessore non valido.'}); return; }
    const h = I.t / 2;
    const o = I.o || 0;
    rects.push({r:I.H ? [I.a.x - I.da, I.a.y + o - h, I.b.x + I.db, I.a.y + o + h] : [I.a.x + o - h, I.a.y - I.da, I.a.x + o + h, I.b.y + I.db], w, I, lay:layerOf(w)});
    (w.ap || []).forEach(ap => {
      const d = num(ap.d), l = num(ap.l), nm = TIPI_AP[ap.tipo] + ' nel ' + tipoNome(w);
      if (!(l > 0) || !isFinite(d)) { errs.push({w:w.id, t:nm + ': mancano distanza o larghezza.'}); return; }
      const s0 = I.da + d, s1 = s0 + l;
      let c0 = s0, c1 = s1;
      if (d < -EPS || s1 > I.len - I.db + EPS) { errs.push({w:w.id, t:`${nm}: l'apertura esce dal muro (luce ${f2(luce(I))} m). Controlla distanza e larghezza, oppure spostala.`});
        c0 = Math.max(I.da, Math.min(s0, I.len - I.db - Math.min(l, luce(I)))); c1 = Math.min(I.len - I.db, c0 + l); if (c1 - c0 < 0.05) { c0 = Math.max(I.da, I.len - I.db - 0.05); c1 = I.len - I.db; } }
      if ((ap.tipo === 'finestra' || ap.tipo === 'uscita') && !(num(ap.h) > 0)) warns.push({w:w.id, t:nm + ': manca l\'altezza, non entra nel rapporto aeroilluminante.'});
      const op = {ap, w, I, s0:c0, s1:c1, bad:c0 !== s0 || c1 !== s1, c:I.H ? [I.a.x + c0, I.a.y + o - h, I.a.x + c1, I.a.y + o + h] : [I.a.x + o - h, I.a.y + c0, I.a.x + o + h, I.a.y + c1]};
      if (incTipo(ap.tipo) && (ap.inc === 'scal' || ap.inc === 'strom') && !incOk(ap, I.t))
        warns.push({w:w.id, t:nm + (num(ap.l2) > num(ap.l) + 0.005 ? `: muro troppo sottile per l'apertura incassata (serve più di ${f2(incP() + 0.02)} m), disegnata normale.` : ': incassata, la parte larga deve essere più larga della luce. Controlla le due larghezze.')});
      if (incOk(ap, I.t)) {   // parte larga: dalla faccia larga fino alla parte stretta (profonda incP() dall'altra faccia)
        let w0 = c0 - risOf(ap), w1 = w0 + num(ap.l2); const lo = I.da, hi = I.len - I.db;
        if (w0 < lo - EPS || w1 > hi + EPS) { errs.push({w:w.id, t:`${nm}: la parte larga (${f2(num(ap.l2))} m) esce dal muro. Controlla la larghezza larga e la risega.`}); w0 = Math.max(lo, w0); w1 = Math.min(hi, w1); }
        const lw = ap.lw, pD = incP(), x0 = o + lw * h, x1 = o + lw * (pD - h), m0 = Math.min(x0, x1), m1 = Math.max(x0, x1);
        if (w1 - w0 > c1 - c0 + 0.005) { op.inc = {lw, p:pD, w0, w1, strom:ap.inc === 'strom'};
          op.c2 = I.H ? [I.a.x + w0, I.a.y + m0, I.a.x + w1, I.a.y + m1] : [I.a.x + m0, I.a.y + w0, I.a.x + m1, I.a.y + w1]; } }
      ops.push(op);
    });
  });
  // aperture nei muri obliqui: stesse regole, il vano ha le spalle perpendicolari al muro (quadrilatero ruotato)
  T.oinfo.forEach(J => { const w = J.w; if (!(w.ap || []).length || !(J.t > 0)) return; const I = oAI(T, J), h = I.t / 2, PT = (al, ac) => apPt(I, al, ac);
    const box = q => [Math.min(...q.map(z => z[0])), Math.min(...q.map(z => z[1])), Math.max(...q.map(z => z[0])), Math.max(...q.map(z => z[1]))];
    w.ap.forEach(ap => {
      const d = num(ap.d), l = num(ap.l), nm = TIPI_AP[ap.tipo] + ' nel muro obliquo (' + tipoNome(w) + ')';
      if (!(l > 0) || !isFinite(d)) { errs.push({w:w.id, t:nm + ': mancano distanza o larghezza.'}); return; }
      const s0 = I.da + d, s1 = s0 + l; let c0 = s0, c1 = s1;
      if (d < -EPS || s1 > I.len - I.db + EPS) { errs.push({w:w.id, t:`${nm}: l'apertura esce dal muro (luce ${f2(luce(I))} m). Controlla distanza e larghezza, oppure spostala.`});
        c0 = Math.max(I.da, Math.min(s0, I.len - I.db - Math.min(l, luce(I)))); c1 = Math.min(I.len - I.db, c0 + l); if (c1 - c0 < 0.05) { c0 = Math.max(I.da, I.len - I.db - 0.05); c1 = I.len - I.db; } }
      if ((ap.tipo === 'finestra' || ap.tipo === 'uscita') && !(num(ap.h) > 0)) warns.push({w:w.id, t:nm + ': manca l\'altezza, non entra nel rapporto aeroilluminante.'});
      const q = [PT(c0, -h), PT(c1, -h), PT(c1, h), PT(c0, h)], op = {ap, w, I, s0:c0, s1:c1, bad:c0 !== s0 || c1 !== s1, q, c:box(q)};
      if (incTipo(ap.tipo) && (ap.inc === 'scal' || ap.inc === 'strom') && !incOk(ap, I.t))
        warns.push({w:w.id, t:nm + (num(ap.l2) > num(ap.l) + 0.005 ? `: muro troppo sottile per l'apertura incassata (serve più di ${f2(incP() + 0.02)} m), disegnata normale.` : ': incassata, la parte larga deve essere più larga della luce. Controlla le due larghezze.')});
      if (incOk(ap, I.t)) { let w0 = c0 - risOf(ap), w1 = w0 + num(ap.l2); const lo = I.da, hi = I.len - I.db;
        if (w0 < lo - EPS || w1 > hi + EPS) { errs.push({w:w.id, t:`${nm}: la parte larga (${f2(num(ap.l2))} m) esce dal muro. Controlla la larghezza larga e la risega.`}); w0 = Math.max(lo, w0); w1 = Math.min(hi, w1); }
        const lw = ap.lw, pD = incP(), x0 = lw * h, x1 = lw * (pD - h), m0 = Math.min(x0, x1), m1 = Math.max(x0, x1);
        if (w1 - w0 > c1 - c0 + 0.005) { op.inc = {lw, p:pD, w0, w1, strom:ap.inc === 'strom'}; op.q2 = [PT(w0, m0), PT(w1, m0), PT(w1, m1), PT(w0, m1)]; } }
      ops.push(op); }); });
  // controllo misure
  const resid = new Map();
  pl.walls.forEach(w => { const I = T.info.get(w.id); if (!I) return; const L = lax(w, I); if (L == null) return; const d = I.len - L; if (Math.abs(d) > 0.01) resid.set(w.id, d); });
  [...resid].forEach(([id, d]) => { if (Math.abs(d) <= TOL) resid.delete(id); });
  resid.forEach((d, id) => { const w = pl.walls.find(x => x.id === id); warns.push({w:id, t:`Misura ${w.mis} m (${tipoNome(w)}): nel disegno risolto viene ${f2(num(w.mis) + d)} m, differenza ${d > 0 ? '+' : ''}${Math.round(d * 100)} cm. Le misure non tornano.`}); });

  /* ---- griglia (solo muri dritti) ---- */
  const gridGeo = () => {
    const rnd = v => Math.round(v * 10000) / 10000;
    const all = [...rects.map(x => x.r), ...ops.map(o => o.c), ...ops.filter(o => o.c2).map(o => o.c2)];
    const xs = [...new Set(all.flatMap(b => [rnd(b[0]), rnd(b[2])]))].sort((a, b) => a - b);
    const ys = [...new Set(all.flatMap(b => [rnd(b[1]), rnd(b[3])]))].sort((a, b) => a - b);
    const xi = new Map(xs.map((v, i) => [v, i])), yi = new Map(ys.map((v, i) => [v, i]));
    const nx = xs.length - 1, ny = ys.length - 1, idx = (i, j) => j * nx + i;
    const own = new Int32Array(nx * ny).fill(-1), cut = new Int32Array(nx * ny).fill(-1);
    const fillR = (b, arr, v) => { const i0 = xi.get(rnd(b[0])), i1 = xi.get(rnd(b[2])), j0 = yi.get(rnd(b[1])), j1 = yi.get(rnd(b[3])); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) arr[idx(i, j)] = v; };
    rects.map((x, k) => [x, k]).sort((a, b) => a[0].I.t - b[0].I.t || (a[0].lay === 'P') - (b[0].lay === 'P')).forEach(([x, k]) => fillR(x.r, own, k));
    ops.forEach((o, k) => { fillR(o.c, cut, k); if (o.c2) fillR(o.c2, cut, k); });
    const st = new Int8Array(nx * ny); // 0 vuoto, 1 muro, 3 apertura
    for (let k = 0; k < nx * ny; k++) st[k] = cut[k] >= 0 ? 3 : own[k] >= 0 ? 1 : 0;
    const S = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny) ? 0 : st[idx(i, j)];
  
    // ambienti = zone vuote chiuse
    const comp = new Int32Array(nx * ny).fill(-2); // -2 non vuoto, -1 esterno, >=0 ambiente
    for (let k = 0; k < nx * ny; k++) if (st[k] === 0) comp[k] = -3;
    const flood = (i0, j0, id) => { const q = [[i0, j0]]; comp[idx(i0, j0)] = id; const cells = [];
      while (q.length) { const [i, j] = q.pop(); cells.push([i, j]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([di, dj]) => { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) return; const k = idx(ii, jj); if (comp[k] === -3) { comp[k] = id; q.push([ii, jj]); } }); }
      return cells; };
    for (let i = 0; i < nx; i++) for (const j of [0, ny - 1]) if (comp[idx(i, j)] === -3) flood(i, j, -1);
    for (let j = 0; j < ny; j++) for (const i of [0, nx - 1]) if (comp[idx(i, j)] === -3) flood(i, j, -1);
    const comps = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (comp[idx(i, j)] === -3) {
      const id = comps.length, cells = flood(i, j, id);
      let area = 0, bb = [Infinity, Infinity, -Infinity, -Infinity], best = null, ba = -1, per = 0;
      cells.forEach(([a, b]) => { const w = xs[a + 1] - xs[a], h = ys[b + 1] - ys[b], ar = w * h; area += ar; bb = [Math.min(bb[0], xs[a]), Math.min(bb[1], ys[b]), Math.max(bb[2], xs[a + 1]), Math.max(bb[3], ys[b + 1])]; if (Math.min(w, h) * Math.sqrt(ar) > ba) { ba = Math.min(w, h) * Math.sqrt(ar); best = [(xs[a] + xs[a + 1]) / 2, (ys[b] + ys[b + 1]) / 2]; } });
      comps.push({id, cells, area, bbox:bb, label:best, isRect:Math.abs(area - (bb[2] - bb[0]) * (bb[3] - bb[1])) < 0.005, room:area >= 0.25, Af:0});
    }
    // perimetro degli ambienti
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = comp[idx(i, j)]; if (c < 0) continue;
      const o = (ii, jj) => (ii < 0 || jj < 0 || ii >= nx || jj >= ny) ? -9 : comp[idx(ii, jj)];
      const w = xs[i + 1] - xs[i], h = ys[j + 1] - ys[j]; let p = 0;
      if (o(i + 1, j) !== c) p += h; if (o(i - 1, j) !== c) p += h; if (o(i, j + 1) !== c) p += w; if (o(i, j - 1) !== c) p += w;
      comps[c].per = (comps[c].per || 0) + p;
    }
    comps.forEach(c => { c.rects = c.cells.map(([a, b]) => [xs[a], ys[b], xs[a + 1], ys[b + 1]]); });
    const bs = (arr, v) => { let lo = 0, hi = arr.length - 2; if (v < arr[0] || v > arr[arr.length - 1]) return -1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (arr[m] <= v) lo = m; else hi = m - 1; } return lo; };
    const compAt = (x, y) => { const i = bs(xs, x), j = bs(ys, y); if (i < 0 || j < 0 || i >= nx || j >= ny) return -1; return comp[idx(i, j)]; };
    comps.forEach(c => { const m = [(c.bbox[0] + c.bbox[2]) / 2, (c.bbox[1] + c.bbox[3]) / 2]; if (compAt(m[0], m[1]) === c.id) c.label = m; });
    // spazi chiusi pieni (pilastri, denti): diventano muro
    const recs = pl.rooms || [];
    comps.forEach(c => {
      const rec = recs.find(r => compAt(r.px, r.py) === c.id);
      c.pieno = !!(rec && rec.pieno === true);
      c.vuoto = !!(rec && rec.vuoto === true);
      c.room = !c.pieno && !c.vuoto && c.area >= 0.25;
      if (c.pieno) c.cells.forEach(([i, j]) => { st[idx(i, j)] = 1; });
    });
  
    // classificazione dei bordi: layer del muro che possiede la cella
    const K = v => Math.round(v * 10000), edges = [], smap = new Map();
    const edge = (x0, y0, x1, y1, l) => { const e = {a:[x0, y0], b:[x1, y1], l, u:false}; edges.push(e); const k = K(x0) + ',' + K(y0); if (!smap.has(k)) smap.set(k, []); smap.get(k).push(e); };
    const lay = (i, j) => own[idx(i, j)] >= 0 ? rects[own[idx(i, j)]].lay : 'P';
    for (let j = 0; j < ny; j++) for (let i = 0; i <= nx; i++) {
      const a = S(i - 1, j), b = S(i, j);
      if (a === 1 && b !== 1) edge(xs[i], ys[j], xs[i], ys[j + 1], lay(i - 1, j));
      else if (b === 1 && a !== 1) edge(xs[i], ys[j + 1], xs[i], ys[j], lay(i, j));
      // perimetrale contro tramezzo: la linea del perimetrale resta chiusa (il tramezzo si ferma sulla sua faccia)
      else if (a === 1 && b === 1 && lay(i - 1, j) !== lay(i, j)) { if (lay(i - 1, j) === 'P') edge(xs[i], ys[j], xs[i], ys[j + 1], 'P'); else edge(xs[i], ys[j + 1], xs[i], ys[j], 'P'); }
    }
    for (let j = 0; j <= ny; j++) for (let i = 0; i < nx; i++) {
      const a = S(i, j - 1), b = S(i, j);
      if (b === 1 && a !== 1) edge(xs[i], ys[j], xs[i + 1], ys[j], lay(i, j));
      else if (a === 1 && b !== 1) edge(xs[i + 1], ys[j], xs[i], ys[j], lay(i, j - 1));
      else if (a === 1 && b === 1 && lay(i, j - 1) !== lay(i, j)) { if (lay(i, j) === 'P') edge(xs[i], ys[j], xs[i + 1], ys[j], 'P'); else edge(xs[i + 1], ys[j], xs[i], ys[j], 'P'); }
    }
    const loops = [];
    for (const e0 of edges) {
      if (e0.u) continue;
      const loop = []; let e = e0;
      while (e && !e.u) {
        e.u = true; loop.push(e);
        const c = (smap.get(K(e.b[0]) + ',' + K(e.b[1])) || []).filter(x => !x.u);
        if (!c.length) break;
        const dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1];
        const score = x => { const cr = dx * (x.b[1] - x.a[1]) - dy * (x.b[0] - x.a[0]); return cr > 1e-9 ? 2 : cr < -1e-9 ? 0 : 1; };
        c.sort((p, q) => score(q) - score(p)); e = c[0];
      }
      loops.push(loop);
    }
    const dirOf = s => [Math.sign(rnd(s.b[0] - s.a[0])), Math.sign(rnd(s.b[1] - s.a[1]))].join();
    const same = (a, b) => K(a[0]) === K(b[0]) && K(a[1]) === K(b[1]);
    const walls = [];
    loops.forEach(loop => {
      const closed = same(loop[loop.length - 1].b, loop[0].a), segs = [];
      loop.forEach(e => { const last = segs[segs.length - 1]; if (last && last.l === e.l && dirOf(last) === dirOf(e)) last.b = e.b; else segs.push({a:e.a, b:e.b, l:e.l}); });
      if (closed && segs.length > 1) { const f = segs[0], l = segs[segs.length - 1]; if (l.l === f.l && dirOf(l) === dirOf(f)) { f.a = l.a; segs.pop(); } }
      if (closed && segs.every(s => s.l === segs[0].l)) { walls.push({l:segs[0].l, closed:true, pts:segs.map(s => s.a)}); return; }
      let start = 0;
      if (closed) { start = segs.findIndex((s, i) => s.l !== segs[(i - 1 + segs.length) % segs.length].l); if (start < 0) start = 0; }
      let cur = null;
      segs.slice(start).concat(segs.slice(0, start)).forEach(s => { if (!cur || cur.l !== s.l) { cur = {l:s.l, closed:false, pts:[s.a]}; walls.push(cur); } cur.pts.push(s.b); });
    });
  
    // finestra strombata: si toglie lo spigolo interno della nicchia, il fianco va in obliquo dal bordo largo al bordo della luce
    const wedges = [], drop = new Set();
    ops.forEach(o => { if (!o.inc || !o.inc.strom) return; const {I} = o, {lw, p, w0, w1} = o.inc, h = I.t / 2, oo = I.o || 0;
      const P = (al, ac) => I.H ? [I.a.x + al, I.a.y + oo + ac] : [I.a.x + oo + ac, I.a.y + al], fw = lw * h, fd = lw * (p - h);
      [[w0, o.s0], [w1, o.s1]].forEach(([wa, la]) => { if (Math.abs(la - wa) < 0.005) return; const q = P(wa, fd); drop.add(K(q[0]) + ',' + K(q[1])); wedges.push([P(wa, fw), q, P(la, fd)]); }); });
    if (drop.size) walls.forEach(wl => { const n0 = wl.pts.length; wl.pts = wl.pts.filter((q, i) => !drop.has(K(q[0]) + ',' + K(q[1])) || (!wl.closed && (i === 0 || i === n0 - 1))); });
    const fills = []; let bb = [Infinity, Infinity, -Infinity, -Infinity];
    for (let j = 0; j < ny; j++) { let i = 0; while (i < nx) { if (S(i, j) !== 1) { i++; continue; } let k = i; const L0 = lay(i, j); while (k < nx && S(k, j) === 1 && lay(k, j) === L0) k++; fills.push([xs[i], ys[j], xs[k], ys[j + 1], L0]); bb = [Math.min(bb[0], xs[i]), Math.min(bb[1], ys[j]), Math.max(bb[2], xs[k]), Math.max(bb[3], ys[j + 1])]; i = k; } }
    if (!isFinite(bb[0])) bb = null;
    return {walls, fills, bb, comps, compAt, wedges, fpolys:null};
  };
  // con almeno un muro obliquo: ambienti e contorni a poligoni; altrimenti la griglia di sempre
  const GG = T.oinfo.size ? geoPoly(pl, T, rects, ops, warns) : gridGeo();
  const {walls, fills, comps, compAt, wedges, fpolys} = GG; let bb = GG.bb;
  // muri obliqui misurati: controllo della lunghezza
  const oblBad = new Set();
  if (GG.oblFace) T.oinfo.forEach(J => { const w = J.w, v = num(w.rient); if (!(v >= 0) || !String(w.rient || '').trim()) return; const F = GG.oblFace.get(w.id); if (!F) return; const got = Math.abs(w.rax === 'x' ? F.fd[0] : F.fd[1]);
    if (REJ.has('e:' + w.id) || Math.abs(got - v) > TOL) { oblBad.add(w.id); warns.push({w:w.id, k:'e:' + w.id, t:`Rientro del muro obliquo ${f2(v)} m${REJ.has('e:' + w.id) ? ' NON APPLICATO (non torna con le misure inserite prima)' : ''}: nel disegno risolto viene ${f2(got)} m.`}); } });
  if (GG.oblFace) T.oinfo.forEach(J => { const w = J.w, m = num(w.mis); if (!(m > 0)) return; const F = GG.oblFace.get(w.id); if (!F) return;
    const rif = w.rif === 'est' || w.rif === 'asse' ? w.rif : 'int', got = F[rif], nm = 'Muro obliquo (' + tipoNome(w).toLowerCase() + ')';
    if (REJ.has('o:' + w.id)) { oblBad.add(w.id); warns.push({w:w.id, k:'o:' + w.id, t:`${nm}: lunghezza ${f2(m)} m NON APPLICATA: non torna con le misure inserite prima, che restano bloccate (da quelle viene ${f2(got)} m). Controlla questa misura o quelle già prese.`}); }
    else if (OBLBAD.has(w.id)) { oblBad.add(w.id); warns.push({w:w.id, t:`${nm}: la lunghezza ${f2(m)} m è più corta del tratto che le altre misure fissano già. Controlla la misura.`}); }
    else if (Math.abs(got - m) > TOL) { oblBad.add(w.id); warns.push({w:w.id, t:`${nm}: misurato ${f2(m)} m, nel disegno risolto viene ${f2(got)} m (${got - m > 0 ? '+' : ''}${Math.round((got - m) * 100)} cm). Le misure non tornano.`}); } });

  /* ---- infissi ---- */
  const lines = [], tris = [];
  ops.forEach(o => {
    const {I, s0, s1} = o, h = I.t / 2, sm = (s0 + s1) / 2, tv = I.obl ? I.u : I.H ? [1, 0] : [0, 1], pn = I.obl ? I.n : I.H ? [0, 1] : [1, 0];
    const mid = [I.a.x + tv[0] * sm + pn[0] * (I.o || 0), I.a.y + tv[1] * sm + pn[1] * (I.o || 0)], probe = sg => compAt(mid[0] + pn[0] * sg * (h + 0.03), mid[1] + pn[1] * sg * (h + 0.03));
    const cp = probe(1), cm = probe(-1); o.cs = [cp, cm];
    [cp, cm].forEach(c => { if (c >= 0 && (o.ap.tipo === 'finestra' || o.ap.tipo === 'uscita') && num(o.ap.h) > 0) comps[c].Af += num(o.ap.l) * num(o.ap.h); });
    o.sides = [cp, cm]; o.side = cp >= 0 ? 1 : cm >= 0 ? -1 : 1;   // lato dove si scrive la larghezza: verso l'ambiente
    let sg = (cp === -1 && cm !== -1) ? 1 : (cm === -1 && cp !== -1) ? -1 : 1;
    if (o.ap.inv) sg = -sg;
    const n = [pn[0] * sg, pn[1] * sg], base = [I.a.x + pn[0] * (I.o || 0) - n[0] * h, I.a.y + pn[1] * (I.o || 0) - n[1] * h], d = I.t;
    const at = (s, off) => [base[0] + tv[0] * s + n[0] * off, base[1] + tv[1] * s + n[1] * off];
    o.at = at;
    const k = d >= 0.30 - EPS ? 0.125 : d * 0.125 / 0.30;
    const L = (off, l = 'R') => lines.push({l, a:at(s0, off), b:at(s1, off)});
    // porta/ingresso incassati: l'anta sta nella parte stretta; un filo che cadrebbe sulla faccia larga va sul fondo della parte stretta
    const nf = o.inc ? (o.inc.lw * sg > 0 ? 0 : d) : 0, fx = z => o.inc && z !== nf ? nf + o.inc.lw * sg * o.inc.p : z;
    if (o.ap.tipo === 'finestra' && o.inc) {   // incassata: fili e vetri nella parte stretta, filo della faccia larga sulla parte larga
      const {lw, p, w0, w1} = o.inc, A = (al, off) => apPt(I, al, lw * (off - h));
      const N = off => lines.push({l:'R', a:A(s0, off), b:A(s1, off)}), gk = Math.min(0.025, p / 6);
      N(0); N(p / 2 - gk); N(p / 2 + gk); N(p); lines.push({l:'R', a:A(w0, d), b:A(w1, d)}); }
    else if (o.ap.tipo === 'finestra') { L(0); L(k); L(d - k); L(d); }
    else if (o.ap.tipo === 'uscita') { L(k); L(d - k); L(d); lines.push({l:'R', a:at(sm, d / 2 - 0.5), b:at(sm, d / 2 + 0.5)}); }
    else if (o.ap.tipo === 'porta') { const Lw = Math.abs(s1 - s0), sh = o.ap.cx ? s1 : s0, so = o.ap.cx ? s0 : s1, u = Math.sign(so - sh) || 1, f = fx(o.ap.vx ? d : 0), q = o.ap.vx ? 1 : -1, pt = PORTE_T[o.ap.pt] ? o.ap.pt || '' : '';
      // anta a battente: cerniera h0 sul filo f, apre verso q, chiusa verso dir lungo il muro (rettangolo 0,06 × anta e arco, come il blocco dello studio)
      const leaf = (h0, len, dir) => { const e = Math.min(0.06, len / 4);
        return {rect:[at(h0, f), at(h0, f + q * len), at(h0 + dir * e, f + q * len), at(h0 + dir * e, f)], c:at(h0, f), r:len, p0:at(h0 + dir * e, f + q * Math.sqrt(Math.max(0, len * len - e * e))), pm:at(h0 + dir * len / Math.SQRT2, f + q * len / Math.SQRT2), p1:at(h0 + dir * len, f)}; };
      const main = leaf(sh, pt === '2a' ? Lw / 2 : pt === 'am' ? Lw * 2 / 3 : Lw, u), S = {pl:[], arcs:[], dash:[]};
      o.door = Object.assign({}, main, {f, q, n, tv, pt});
      // muro libero oltre lo stipite dove l'anta va a stare (scorrevole e a scomparsa)
      const room = sh <= so ? sh - I.da : I.len - I.db - sh;
      if (pt === '' || pt === '2a' || pt === 'am') { S.pl.push({pts:main.rect, c:true}); S.arcs.push(main);
        if (pt) { const B = leaf(so, Lw - main.r, -u); S.pl.push({pts:B.rect, c:true}); S.arcs.push(B); } }
      else if (pt === 'sce') {   // scorrevole esterna: anta (4 cm) sul filo del muro dalla parte dove apre, chiusa sul vano con 5 cm di sormonto; freccia verso dove scorre
        const a0 = Math.min(s0, s1) - 0.05, a1 = Math.max(s0, s1) + 0.05, o1 = f + q * 0.01, o2 = f + q * 0.05, y = f + q * 0.16, al = Math.min(0.30, Lw / 2), tip = sm - u * al;
        S.pl.push({pts:[at(a0, o1), at(a1, o1), at(a1, o2), at(a0, o2)], c:true});
        S.pl.push({pts:[at(sm, y), at(tip, y)], c:false}, {pts:[at(tip + u * 0.07, y - 0.04), at(tip, y), at(tip + u * 0.07, y + 0.04)], c:false});
        if (room < Lw - 0.01) warns.push({w:o.w.id, t:`Porta scorrevole esterna: da quella parte del vano ci sono ${f2(Math.max(0, room))} m di muro, l'anta (${f2(Lw)} m) non ci sta aperta. Controlla il verso con ⇄.`}); }
      else if (pt === 'sco') {   // a scomparsa: anta tratteggiata dentro il muro (nel controtelaio), dalla parte della cerniera
        const m0 = d / 2 - 0.025, m1 = d / 2 + 0.025, b0 = sh - u * Lw, R4 = [at(b0, m0), at(sh, m0), at(sh, m1), at(b0, m1)];
        R4.forEach((P, i) => S.dash.push([P, R4[(i + 1) % 4]]));
        if (room < Lw - 0.01) warns.push({w:o.w.id, t:`Porta a scomparsa: da quella parte del vano ci sono ${f2(Math.max(0, room))} m di muro, il controtelaio per l'anta (${f2(Lw)} m) non ci sta. Controlla il verso con ⇄.`});
        if (d < 0.10) warns.push({w:o.w.id, t:`Porta a scomparsa in un muro da ${f2(d)} m: il controtelaio di solito chiede un muro finito di almeno 0,10 m.`}); }
      else if (pt === 'lib') {   // a libro: due pannelli piegati a V (aperta a metà), dalla parte della cerniera
        const hl = Lw / 2, dep = hl * Math.sin(Math.PI / 3);
        S.pl.push({pts:[at(sh, f), at(sh + u * hl / 2, f + q * dep), at(sh + u * hl, f), at(sh + u * 1.5 * hl, f + q * dep), at(so, f)], c:false}); }
      o.dsym = S; }
    else if (o.ap.tipo === 'ingresso') { L(fx(d), 'P'); tris.push({l:'I', pts:[at(sm - 0.15, d + 0.60), at(sm + 0.15, d + 0.60), at(sm, d + 0.30)]}); }
    if ((o.ap.tipo === 'uscita' || o.ap.tipo === 'ingresso') && cp >= 0 && cm >= 0) warns.push({w:o.w.id, t:`${TIPI_AP[o.ap.tipo]} tra due ambienti: controlla il tipo o il lato esterno.`});
  });
  const runs = runsOf(pl, T), covered = new Set();
  runs.forEach(r => { r.det = detD(r.p, r.q, r.H);
    const mid = r.H ? [(r.P.x + r.Q.x) / 2, r.P.y + r.o] : [r.P.x + r.o, (r.P.y + r.Q.y) / 2], o = r.t / 2 + 0.03;
    r.comp0 = r.H ? compAt(mid[0], mid[1] + r.sg * o) : compAt(mid[0] + r.sg * o, mid[1]); });
  // un ambiente ha la superficie certa solo se tutti i muri attorno sono fissati dalle misure
  comps.forEach(c => { const ids = new Set(); runs.forEach(r => { if (r.comp0 === c.id) { ids.add(r.p); ids.add(r.q); r.walls.forEach(w => { ids.add(w.a); ids.add(w.b); }); } });
    if (GG.oblFace) GG.oblFace.forEach((F, id) => { if (F.sides.includes(c.id)) { const J = T.oinfo.get(id); ids.add(J.w.a); ids.add(J.w.b); } });
    c.det = detSet([...ids]); });
  comps.forEach(c => { if (!c.pieno && c.area < 0.25 && c.det) warns.push({t:`Spazio chiuso molto piccolo (${f2(c.bbox[2] - c.bbox[0])} × ${f2(c.bbox[3] - c.bbox[1])} m): un muro troppo vicino a un altro? Se è un dente o un pilastro, toccalo e spunta «Pieno».`}); });
  runs.forEach(r => {
    const mid = r.H ? [(r.P.x + r.Q.x) / 2, r.P.y + r.o] : [r.P.x + r.o, (r.P.y + r.Q.y) / 2], o = r.t / 2 + 0.03;
    const c = r.H ? compAt(mid[0], mid[1] + r.sg * o) : compAt(mid[0] + r.sg * o, mid[1]);
    r.ext = c === -1; r.pieno = c >= 0 && comps[c].pieno; r.comp = c;
    if (r.mis > 0) { r.walls.forEach(x => covered.add(x.id)); r.diff = r.face - r.mis - dShift(T.N.get(r.p), T.N.get(r.q), r.H);
      if (Math.abs(r.diff) > TOL) { const nm = c >= 0 && comps[c].rec ? ' · ' + comps[c].rec.nome : '';
        if (r.ext) r.verif = true;   // verifica esterna: l'avviso lo dà la facciata o la riga qui sotto
        if (r.ext) warns.push({w:r.walls[0].id, t:`Verifica esterna: misurato ${f2(r.mis)} m (${tipoNome(r.walls[0])}, ${latoNome(r)}), dalle misure interne viene ${f2(r.face)} m, differenza ${r.diff > 0 ? '+' : ''}${Math.round(r.diff * 100)} cm. Controlla le misure interne di questo lato.`, ext:true});
        else if (REJ.has('r:' + r.key)) warns.push({w:r.walls[0].id, k:'r:' + r.key, t:`Misura ${f2(r.mis)} m (${tipoNome(r.walls[0])}, ${latoNome(r)}${nm}) NON APPLICATA: non torna con le misure inserite prima, che restano bloccate (da quelle viene ${f2(r.face)} m, ${Math.abs(Math.round(r.diff * 100))} cm ${r.diff > 0 ? 'in più' : 'in meno'}). Controlla questa misura o quelle già prese.`});
        else warns.push({w:r.walls[0].id, t:`Misura ${f2(r.mis)} m (${tipoNome(r.walls[0])}, ${latoNome(r)}${nm}): nel disegno risolto viene ${f2(r.face)} m, differenza ${r.diff > 0 ? '+' : ''}${Math.round(r.diff * 100)} cm. Le misure non tornano.`}); } }
  });
  // quote parziali: sui lati interni con dei vani, tratti di muro da uno spigolo al vano, tra un vano e l'altro, dal vano allo spigolo
  const AN = apAnchors(pl, T, runs), sameD = (a, b, H) => a === b || detD(a, b, H);
  runs.forEach(r => {
    if (r.ext || r.pieno) return; const ro = runOps(pl, T, r);
    if (!ro.ops.length) { const sp = stairHits(pl, r, ro); if (!sp.length) return;
      const ax = r.H ? 'x' : 'y', pcs = [], mAnc = st => { const a = st.anc && st.anc[ax]; return a && a.m && a.m.k === r.key ? a : null; };
      sp.forEach((h, i) => pcs.push(i ? {a:sp[i - 1].e, b:h.s} : {a:ro.fa, b:h.s, side:'a', st:h.st}));
      pcs.push({a:sp[sp.length - 1].e, b:ro.fb, side:'b', st:sp[sp.length - 1].st});
      pcs.forEach((pc, i) => { pc.i = i; pc.len = pc.b - pc.a; const A = pc.st && mAnc(pc.st); pc.meas = A && A.m.side === pc.side ? num(A.m.v) : NaN;
        pc.known = !!A && (r.det || r.mis > 0); pc.sp = pc.side ? {st:pc.st.id, side:pc.side} : null;
        if (pc.meas >= 0) { r.walls.forEach(x => covered.add(x.id)); pc.diff = pc.len - pc.meas;
          if (Math.abs(pc.diff) > TOL) warns.push({w:r.walls[0].id, t:`Parziale ${f2(pc.meas)} m dal muro alla scala (${tipoNome(r.walls[0])}, ${latoNome(r)}): nel disegno viene ${f2(pc.len)} m. Controlla la lunghezza della scala (gradini e pedata).`}); } });
      if (sp.some(h => h.over)) warns.push({w:r.walls[0].id, t:`La scala non entra nel lato (${tipoNome(r.walls[0])}, ${latoNome(r)}): con la parziale scritta finisce oltre il muro. Controlla la misura o la lunghezza della scala.`});
      r.chain = {ops:[], pcs, fa:ro.fa, fb:ro.fb, stair:true}; return; }
    const ops = ro.ops, n = ops.length, pcs = [], nm = r.comp >= 0 && comps[r.comp].rec ? ' · ' + comps[r.comp].rec.nome : '';
    for (let i = 0; i <= n; i++) {
      const a = i ? ops[i - 1].e : ro.fa, b = i < n ? ops[i].s : ro.fb, nx = i < n ? ops[i].ap : null, pv = i ? ops[i - 1].ap : null;
      let meas = NaN, known = false;
      if (nx) { const p = nx.pos, An = AN.get(nx.id);
        if (p && p.k === r.key && (i ? p.prev === pv.id : !p.prev)) meas = num(p.v);
        if (i === 0) known = !!(An && An.ok && sameD(An.n, r.p, r.H)); else { const Ap = AN.get(pv.id), Fp = ops[i - 1].F; known = !!(An && An.ok && Ap && Ap.ok && !Fp.prop && Fp.rok && sameD(An.n, Ap.n, r.H)); } }
      else { meas = num((pl.fl || {})[r.key]); const Ap = AN.get(pv.id), Fp = ops[i - 1].F; known = !!(Ap && Ap.ok && !Fp.prop && Fp.rok && sameD(Ap.n, r.q, r.H)); }
      const pc = {i, a, b, len:b - a, nx, pv, meas, known, last:!nx}, pP = T.N.get(r.p), pQ = T.N.get(r.q), sh = (i === n ? (r.H ? pQ.sx : pQ.sy) || 0 : 0) - (i === 0 ? (r.H ? pP.sx : pP.sy) || 0 : 0);   // primo e ultimo tratto seguono lo spostamento dei muri agli estremi
      if (meas >= 0) { r.walls.forEach(x => covered.add(x.id)); pc.diff = pc.len - meas - sh;
        if (Math.abs(pc.diff) > TOL) warns.push({w:r.walls[0].id, k:pc.last ? 'l:' + r.key : null, t:`Parziale ${f2(meas)} m (${tipoNome(r.walls[0])}, ${latoNome(r)}${nm}${pc.last ? ', ultimo tratto' : ''})${pc.last && REJ.has('l:' + r.key) ? ' NON APPLICATA: non torna con le misure inserite prima' : ''}: nel disegno risolto viene ${f2(pc.len)} m, differenza ${pc.diff > 0 ? '+' : ''}${Math.round(pc.diff * 100)} cm.${pc.last ? ' Controlla le parziali e le larghezze dei vani di questo lato.' : ''}`}); }
      pcs.push(pc);
    }
    r.chain = {ops, pcs, fa:ro.fa, fb:ro.fb};
  });
  // quote libere
  const dims = (pl.dims || []).map(d => {
    const a = dimPt(pl, T, d.a), b = dimPt(pl, T, d.b); [d.a, d.b].forEach((e, k) => { const q = k ? b : a; e.x = r4(q[0]); e.y = r4(q[1]); });
    if (d.dg) {   // diagonale tra due spigoli: distanza vera; nota se tutte e due le componenti sono fissate dalle misure
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), tied = !!(d.a.n && d.b.n), known = tied && (d.a.n === d.b.n || (detD(d.a.n, d.b.n, true) && detD(d.a.n, d.b.n, false))), meas = num(d.v), q = {d, a, b, len, meas, known, tied, dg:true};
      if (meas > 0) { q.diff = len - meas; if (Math.abs(q.diff) > TOL) warns.push({k:'q:' + d.id, t:`Diagonale ${f2(meas)} m${REJ.has('q:' + d.id) ? ' NON APPLICATA (non torna con le misure inserite prima)' : ''}: nel disegno risolto viene ${f2(len)} m, differenza ${q.diff > 0 ? '+' : ''}${Math.round(q.diff * 100)} cm.`
        + (OBLBAD.has(d.id) ? ' È più corta di quanto già fissato dalle altre misure: controlla.' : ' Se le misure sono giuste la stanza è fuori squadra: seleziona la diagonale e scegli «Sistema inclinando un muro» (scegli tu il muro e quale estremo si sposta), oppure tocca il muro che non è a 90° e scegli «Rendi obliquo».')}); }
      return q; }
    const ax = d.H ? 0 : 1, len = Math.abs(b[ax] - a[ax]), ra = dimRef(pl, T, AN, d.a, d.H), rb = dimRef(pl, T, AN, d.b, d.H);
    const tied = !!(ra && rb && ra.ok && rb.ok), known = tied && (ra.n === rb.n || detD(ra.n, rb.n, d.H)), meas = num(d.v), q = {d, a, b, len, meas, known, tied};
    if (meas > 0) { q.diff = len - meas;
      if (Math.abs(q.diff) > TOL) warns.push({k:'q:' + d.id, t:tied ? `Quota libera ${f2(meas)} m${REJ.has('q:' + d.id) ? ' NON APPLICATA (non torna con le misure inserite prima)' : ''}: nel disegno risolto viene ${f2(len)} m, differenza ${q.diff > 0 ? '+' : ''}${Math.round(q.diff * 100)} cm.`
        : `Quota libera ${f2(meas)} m: ha un estremo non agganciato a uno spigolo, il disegno non la segue (dallo schizzo ${f2(len)} m). Nello script si scrive la misura presa.`}); }
    return q; });
  const facs = facades(pl, T), wOut = new Map();
  // qui le stanze non sono ancora riabbinate: balconi e terrazzi si ritrovano dal punto dove stava il loro nome
  const aperti = new Set((pl.rooms || []).filter(r => DEST[r.dest] === 'E').map(r => compAt(r.px, r.py)).filter(c => c >= 0));
  runs.filter(r => r.comp >= 0 && r.walls.every(x => x.tipo === 'S')).forEach(r => aperti.add(r.comp));   // chiuso da linee «Superficie» = fuori, qualunque destinazione abbia
  facs.forEach(fc => {
    const pn = fc.H ? [0, 1] : [1, 0], mid = fc.H ? [(fc.A.x + fc.B.x) / 2, fc.A.y] : [fc.A.x, (fc.A.y + fc.B.y) / 2];
    const pr = sg => compAt(mid[0] + pn[0] * sg * (fc.t / 2 + 0.03), mid[1] + pn[1] * sg * (fc.t / 2 + 0.03));
    fc.out = pr(-1) === -1 && pr(1) !== -1 ? -1 : 1;
    // lati della facciata che danno fuori (o su balcone, terrazzo, marciapiede); nessuno = muro interno, senza quota esterna
    const fuori = [1, -1].map(sg => runs.filter(r => r.sg === sg && r.walls.some(x => fc.walls.includes(x)) && (r.ext || aperti.has(r.comp))).reduce((t, r) => t + r.face, 0));
    fc.interno = !fuori[0] && !fuori[1];
    if (pr(1) !== -1 && pr(-1) !== -1 && fuori[1] > fuori[0] && !(fc.mi > 0)) fc.out = -1;   // a metà muro ci sono ambienti da due parti: si quota verso il lato che dà fuori
    fc.nome = 'Facciata ' + (fc.H ? (fc.out > 0 ? 'in alto' : 'in basso') : (fc.out > 0 ? 'a destra' : 'a sinistra'));
    fc.walls.forEach(x => wOut.set(x.id, fc.out));
    const sgIn = -fc.out, rin = runs.filter(r => r.sg === sgIn && fc.walls.includes(r.walls[0])).sort((a, b) => (a.H ? a.P.x - b.P.x : a.P.y - b.P.y));
    // totali sulla faccia visibile: si ferma contro un muro che arriva da quel lato, gira solo attorno agli spigoli sporgenti
    // la faccia esterna può proseguire oltre la facciata in un muro più sottile messo a filo (parapetto, muretto): vale tutta
    fc.ext = runs.find(r => r.sg === fc.out && r.p === fc.A.id && r.q === fc.B.id) || runs.find(r => r.sg === fc.out && fc.walls.every(x => r.walls.includes(x)));
    if (!fc.ext && !fc.interno) fc.ext = runIntero(pl, runs, fc, fc.out) || undefined;
    if (fc.ext) fc.tot = fc.ext.face;
    if (rin.length) fc.totInt = fc.axis - rin[0].eA - rin[rin.length - 1].eB;
    fc.sumInt = rin.length && rin.every(r => r.mis > 0) ? rin.reduce((t, r, k) => t + r.mis + (k < rin.length - 1 ? r.eB + rin[k + 1].eA : 0), 0) : null;
    fc.sum = fc.sumInt != null ? fc.sumInt + (fc.tot - fc.totInt) : null;
    fc.a0 = fc.ext ? axC(fc.ext.P, fc.H) + fc.ext.eA : (fc.H ? fc.A.x : fc.A.y) - fc.dA;
    fc.a1 = fc.ext ? axC(fc.ext.Q, fc.H) - fc.ext.eB : (fc.H ? fc.B.x : fc.B.y) + fc.dB;
    fc.mis = fc.ext ? fc.ext.mis : NaN;
    fc.det = fc.sumInt != null || detD(fc.A.id, fc.B.id, fc.H);
    if (fc.mi > 0 || fc.mis > 0) fc.walls.forEach(x => covered.add(x.id));
    if (fc.mi > 0) { const ref = fc.sumInt != null ? fc.sumInt : fc.totInt; fc.diffI = ref - fc.mi - dShift(fc.A, fc.B, fc.H);
      if (Math.abs(fc.diffI) > TOL) warns.push({w:fc.walls[0].id, k:'f:' + fc.key, t:`${fc.nome}: misura interna totale ${f2(fc.mi)} m${REJ.has('f:' + fc.key) ? ' NON APPLICATA (non torna con le misure inserite prima)' : ''}, ${fc.sumInt != null ? 'dalla somma dei tratti e dei tramezzi' : 'nel disegno'} viene ${f2(ref)} m, differenza ${fc.diffI > 0 ? '+' : ''}${Math.round(fc.diffI * 100)} cm.`}); }
    if (fc.mis > 0) { const ref = fc.sum != null ? fc.sum : fc.tot; fc.diff = ref - fc.mis - dShift(fc.A, fc.B, fc.H);
      const r = fc.ext;   // la verifica esterna è segnalata dalla faccia esterna (vedi sopra); quella intera non è tra i lati e si segnala qui
      if (r.intero) { r.diff = r.face - r.mis - dShift(fc.A, fc.B, fc.H);
        if (Math.abs(r.diff) > TOL) warns.push({w:r.walls[0].id, t:`Verifica esterna: misurato ${f2(r.mis)} m (${fc.nome}), dalle misure interne viene ${f2(r.face)} m, differenza ${r.diff > 0 ? '+' : ''}${Math.round(r.diff * 100)} cm. Controlla le misure interne di questo lato.`, ext:true}); } }
  });
  // muri obliqui con aperture: parziali lungo la faccia verso ogni ambiente (spigolo → vano → vano → spigolo), come i lati dritti
  const ochains = [];
  if (GG.oblFace) T.oinfo.forEach(J => { const w = J.w, mine = ops.filter(o => o.w === w); if (!mine.length) return; const I = mine[0].I, F = GG.oblFace.get(w.id); if (!F) return;
    const sides = [1, -1].filter(sg => { const c = F.sides[sg > 0 ? 0 : 1]; return c >= 0 && comps[c] && !comps[c].pieno; }); if (!sides.length) sides.push(F.side);
    const det = detSet([w.a, w.b]), posOk = ap => !!ap.pos || !ap.dp;
    sides.forEach(sg => { const key = oKey(w, sg), fa = I.fa[sg], fb = I.fb[sg], comp = F.sides[sg > 0 ? 0 : 1];
      const os = mine.map(o => { const Fx = apFace(o.ap, I.t, sg), s0 = o.s0 + Fx.d0; return {o, ap:o.ap, F:Fx, s:s0, e:s0 + Fx.w}; }).sort((a, b) => a.s - b.s), n = os.length, pcs = [];
      for (let i = 0; i <= n; i++) { const a = i ? os[i - 1].e : fa, b = i < n ? os[i].s : fb, nx = i < n ? os[i].ap : null, pv = i ? os[i - 1].ap : null, last = i === n;
        let meas = -1; if (!last) { const p = nx.pos; if (p && p.k === key && (pv ? p.prev === pv.id : !p.prev) && num(p.v) >= 0) meas = num(p.v); }
        else if (String((pl.fl || {})[key] ?? '').trim() !== '' && num(pl.fl[key]) >= 0) meas = num(pl.fl[key]);
        const known = det && (last ? os.every(x => posOk(x.ap) && !x.ap.lp && !x.F.prop && x.F.rok) : posOk(nx) && os[i].F.rok && (!pv || (posOk(pv) && !pv.lp && !os[i - 1].F.prop && os[i - 1].F.rok)));
        pcs.push({a, b, len:b - a, nx, pv, last, meas, known, diff:meas >= 0 ? (b - a) - meas : 0}); }
      const ch = {w, I, sg, key, comp, pcs, os}; ochains.push(ch);
      const lp = pcs[n]; if (lp.meas >= 0 && Math.abs(lp.diff) > TOL) { const nm = comp >= 0 && comps[comp].rec ? ' · ' + comps[comp].rec.nome : '';
        warns.push({w:w.id, k:'l:' + key, t:`Muro obliquo (${tipoNome(w)}${nm}): ultima parziale misurata ${f2(lp.meas)} m${REJ.has('l:' + key) ? ' NON APPLICATA (non torna con le misure inserite prima, che restano bloccate)' : ''}, dal disegno viene ${f2(lp.len)} m (${lp.diff > 0 ? '+' : ''}${Math.round(lp.diff * 100)} cm). Controlla le parziali e le larghezze dei vani di questo muro.`}); } }); });
  const nonMis = pl.walls.filter(w => !covered.has(w.id) && !(num(w.mis) > 0) && !oblChain(pl, w)).length;
  return {errs, warns, T, walls, lines, tris, fills, wedges, fpolys, oblCorr:GG.oblCorr || new Map(), oblFace:GG.oblFace || new Map(), ops, comps, bbox:bb, compAt, resid, facs, wOut, runs, nonMis, dims, oblBad, ochains};
}

/* ---- abbinamento dei nomi agli ambienti ---- */
function syncRooms(pl, G) {
  const used = new Set(), recs = pl.rooms || [];
  recs.forEach(r => { delete r._new; });
  recs.forEach(r => { const c = G.compAt(r.px, r.py); if (c >= 0 && !used.has(c)) { r._c = c; used.add(c); } else r._c = -1; });
  recs.filter(r => r._c < 0 && !r.vuoto).forEach(r => {   // un vuoto che si apre sparisce, non salta su un'altra stanza
    let best = -1, bd = 3; G.comps.forEach((c, i) => { if (used.has(i)) return; const d = Math.hypot(c.label[0] - r.px, c.label[1] - r.py); if (d < bd) { bd = d; best = i; } }); if (best >= 0) { r._c = best; used.add(best); } });
  pl.rooms = recs.filter(r => r._c >= 0);
  G.comps.forEach((c, i) => { if (!used.has(i)) { const n = pl.rooms.filter(x => G.comps[x._c] && G.comps[x._c].room).length + 1; pl.rooms.push({id:uid(), nome:c.room ? 'Ambiente ' + n : 'Pilastro', dest:c.room ? 'Camera' : 'Altro', H:pl.H || R.hA, _c:i, _new:true}); } });
  pl.rooms.forEach(r => { const c = G.comps[r._c]; r.px = c.label[0]; r.py = c.label[1]; c.rec = r; });
}

/* ================= esempio ================= */
function demo() {
  const r = blank(); r.demo = true; r.nome = 'Esempio'; r.indirizzo = 'Via di Prova 1, Tortoreto';
  const pl = r.piani[0];
  const N = {}; [['n1',0,0],['n2',5,0],['n3',9.5,0],['n4',9.5,4],['n5',9.5,7.5],['n6',5.8,7.5],['n7',3.5,7.5],['n8',0,7.5],['n9',0,4],['n10',3.5,4],['n11',5,4],['n12',5.8,4]].forEach(([id, x, y]) => { N[id] = id; pl.nodes.push({id, x, y}); });
  const ap = (tipo, d, l, h = '', dav = '') => ({id:uid(), tipo, d, l, h, dav, inv:false});
  const W = (a, b, tipo, mis = '', aps = []) => pl.walls.push({id:uid(), a, b, tipo, sp:'', mis, rif:'int', ap:aps});
  W('n1','n2','P','4,80',[ap('finestra','1,00','1,40','1,40','0,90'), ap('ingresso','3,20','1,00','2,10')]);
  W('n2','n3','P','4,30',[ap('finestra','1,40','1,20','1,40','0,90')]);
  W('n3','n4','P','3,82'); W('n4','n5','P','3,30');
  W('n8','n7','P','3,30',[ap('finestra','1,00','1,20','1,40','0,90')]);
  W('n7','n6','P','2,20',[ap('finestra','0,80','0,60','0,80','1,50')]);
  W('n6','n5','P','',[ap('finestra','1,20','1,20','1,40','0,90')]);
  W('n1','n9','P','3,80',[ap('uscita','1,20','1,20','2,20')]); W('n9','n8','P','3,30');
  W('n9','n10','T','',[ap('porta','2,30','0,80')]); W('n10','n11','T','',[ap('porta','0,30','0,70')]);
  W('n11','n12','T',''); W('n12','n4','T','',[ap('porta','0,30','0,80')]);
  W('n2','n11','T','3,80',[ap('porta','0,60','0,80')]); W('n10','n7','T',''); W('n12','n6','T','');
  pl.rooms = [['Soggiorno','Soggiorno',2.5,2],['Cucina','Cucina',7,2],['Camera','Camera',1.7,5.7],['Bagno','Bagno',4.6,5.7],['Camera 2','Camera',7.6,5.7]].map(([nome, dest, px, py]) => ({id:uid(), nome, dest, H:'2,70', px, py}));
  return r;
}

/* ================= calcoli ================= */
const cArea = c => c.area - (c.foro || 0) - (c.pil || 0);
function calcoli(pl) {
  const rai = num(R.rai), hA = num(R.hA), hC = num(R.hC);
  return (pl.rooms || []).map(r => {
    const c = G.comps[r._c]; if (!c || !c.room) return null;
    const cat = DEST[r.dest] || 'C', S = c.det ? cArea(c) : NaN, H = cat === 'E' ? NaN : num(r.H);   // superfici esterne: niente altezza
    const raiOk = cat !== 'A' || !c.det ? null : (c.Af > 0 && rai > 0 ? c.Af >= S / rai - 1e-9 : false);
    const hMin = cat === 'A' ? hA : hC, hOk = isFinite(H) && isFinite(hMin) ? H >= hMin - 1e-9 : null;
    return {r, c, cat, S, per:c.det ? c.per || 0 : NaN, H, V:isFinite(H) ? S * H : NaN, Af:c.Af, ratio:c.Af > 0 ? S / c.Af : NaN, raiOk, hOk};
  }).filter(Boolean);
}

/* ================= scale ================= */
const TIPI_SC = {dritta:'Dritta', L:'A L', U:'A U', chiocciola:'A chiocciola', asc:'Attorno all\'ascensore', lift:'Ascensore'};
const TIPI_SCALA = Object.fromEntries(Object.entries(TIPI_SC).filter(([k]) => k !== 'lift'));   // tipi nel menu della scala (l'ascensore è a parte)
// scala attorno all'ascensore: porta dell'ascensore verso l'ingresso (lato senza rampe), il fondo, la prima o l'ultima rampa
const ASC_PS = {ing:'Verso l\'ingresso', fondo:'Verso il fondo', r1:'Verso la prima rampa', rU:'Verso l\'ultima rampa'};
const H_TAGLIO = 1.40;   // piano di taglio della pianta: oltre si disegna tratteggiato
const SC_SYNC = ['tipo', 'rot', 'mano', 'b', 'b2', 'b3', 'b4', 'p', 'pian', 'pianL', 'g', 'pPon', 'pP', 'pPL', 'pAon', 'pA', 'pAL', 'D', 'ang', 'comune', 'nr', 'ax', 'ay', 'as', 'pw', 'ps'];   // forma comune a tutti i piani; alzate e alzata sono di ogni tratto
const SC_DIR = {sale:'Sale (partenza)', inter:'Sale e scende (piano intermedio)', scende:'Scende (arrivo)'};
function stP(st) {
  const v = (k, d) => { const x = num(st[k]); return x > 0 ? x : d; };
  const n = Math.max(2, Math.round(v('n', 16))), b = v('b', 0.9);
  const n1 = Math.min(n - 1, Math.max(1, Math.round(v('n1', Math.ceil(n / 2))))), g = num(st.g);
  const out = {n, n1, n2:n - n1, b, a:v('a', 0.18), p:v('p', 0.27), pian:v('pian', b), g:isFinite(g) && g >= 0 ? g : 0.10, D:v('D', 1.6), ang:Math.min(720, v('ang', 360))};
  // larghezza di ogni rampa (vuota = come la prima) e pianerottoli su misura
  const B = out.B = [b, v('b2', b), v('b3', b), v('b4', b)], nRm = st.tipo === 'L' || st.tipo === 'U' ? 2 : st.tipo === 'asc' ? ([2, 3, 4].includes(+st.nr) ? +st.nr : 3) : 1;
  out.nRm = nRm; out.bMin = Math.min(...B.slice(0, nRm));
  if (st.tipo === 'L') { out.pian = Math.max(B[1], v('pian', B[1])); out.lw = Math.max(B[0], v('pianL', B[0])); }
  if (st.tipo === 'U') { out.pian = v('pian', Math.max(B[0], B[1])); const W = num(st.pianL); out.gU = W > 0 ? Math.max(0, W - B[0] - B[1]) : out.g; out.lw = B[0] + out.gU + B[1]; }
  if (st.tipo === 'asc') out.pian = v('pian', Math.max(B[0], B[1]));
  // pianerottolo di partenza (prima della prima alzata) e di arrivo (dopo l'ultima): profondità e larghezza, vuote = come la rampa
  const ld = st.tipo !== 'chiocciola' && st.tipo !== 'lift', b0 = B[0], bL = B[nRm - 1];
  out.pPon = ld && !!st.pPon; out.pP = v('pP', b0); out.pPL = Math.max(b0, v('pPL', b0));
  out.pAon = ld && !!st.pAon; out.pA = v('pA', bL); out.pAL = Math.max(bL, v('pAL', bL)); out.bLast = out.pAon ? out.pAL : bL;
  if (st.tipo === 'lift') Object.assign(out, {ax:v('ax', 1.5), ay:v('ay', 1.5), as:v('as', 0.20), pw:v('pw', 0.80)});
  if (st.tipo === 'asc') {   // attorno all'ascensore: rampe (2, 3 o 4), alzate per rampa (scritte o divise in parti uguali), vano dell'ascensore
    const nr = [2, 3, 4].includes(+st.nr) ? +st.nr : 3, li = String(st.na || '').split(/[^0-9]+/).filter(Boolean).map(Number).filter(x => x > 0);
    let ms; if (li.length === nr) { ms = li; out.n = li.reduce((t, x) => t + x, 0); } else { const q = Math.floor(n / nr), r = n % nr; ms = Array.from({length:nr}, (_, i) => Math.max(1, q + (i < r ? 1 : 0))); out.n = ms.reduce((t, x) => t + x, 0); }
    Object.assign(out, {nr, ms, list:li.length === nr, ax:v('ax', 1.5), ay:v('ay', 1.5), as:v('as', 0.20), pw:v('pw', 0.80), ps:ASC_PS[st.ps] ? st.ps : 'ing'}); }
  return out;
}
// valori proposti (scritti in grigio) per larghezze e pianerottoli lasciati vuoti
function stPh(st) { const P = stP(st), B = P.B, bL = B[P.nRm - 1], o = {b2:f2(B[0]), b3:f2(B[0]), b4:f2(B[0]), pP:f2(B[0]), pPL:f2(B[0]), pA:f2(bL), pAL:f2(bL)};
  if (st.tipo === 'L') Object.assign(o, {pian:f2(B[1]), pianL:f2(B[0])});
  if (st.tipo === 'U') Object.assign(o, {pian:f2(Math.max(B[0], B[1])), pianL:f2(B[0] + P.g + B[1])});
  if (st.tipo === 'asc') o.pian = f2(Math.max(B[0], B[1]));
  return o; }
// blocco dell'ascensore (pareti del vano con il vano porta, cabina con la croce, porta di piano scorrevole) nel riquadro x0,y0 – x0+Wx,y0+Wy;
// side = lato della porta (giu, su, sx, dx); M(u, v): u lungo il lato della porta, v verso l'interno
function liftShape(x0, y0, Wx, Wy, t, side, pw) {
  const along = side === 'sx' || side === 'dx' ? Wy : Wx, deep = side === 'sx' || side === 'dx' ? Wx : Wy;
  const M = (u, v) => side === 'su' ? [x0 + Wx - u, y0 + Wy - v] : side === 'sx' ? [x0 + v, y0 + Wy - u] : side === 'dx' ? [x0 + Wx - v, y0 + u] : [x0 + u, y0 + v];
  const w = Math.min(pw, along - 2 * t - 0.10), g0 = (along - w) / 2, g1 = g0 + w;
  const walls = [[g1, 0], [along, 0], [along, deep], [0, deep], [0, 0], [g0, 0], [g0, t], [t, t], [t, deep - t], [along - t, deep - t], [along - t, t], [g1, t]].map(q => M(q[0], q[1]));
  const c = 0.05, cab = [[t + c, t + 0.03], [along - t - c, t + 0.03], [along - t - c, deep - t - c], [t + c, deep - t - c]].map(q => M(q[0], q[1]));
  return {walls, cab, cross:[[cab[0], cab[2]], [cab[1], cab[3]]], door:[[M(g0, t * 0.35), M(g0 + w * 0.55, t * 0.35)], [M(g1 - w * 0.55, t * 0.65), M(g1, t * 0.65)]], area:Wx * Wy}; }
function stairRaw(st, sale, ref) {   // ref: angolo (di un altro tratto) dove far cadere l'origine della scala, per tenere allineati i due tratti di un piano intermedio
  const P = stP(st), {n, n1, n2, b, p} = P, segs = [], nums = [], zig = [], out0 = {};
  // gradini ritoccati a mano (st.ed[k] = [ax, ay, bx, by] nel disegno della scala prima di specchio, rotazione e posizione); la chiocciola no
  const ED = st.tipo !== 'chiocciola' && st.ed ? st.ed : {}, ris = [], bbPts = [];
  let arrow = [], area = 0;
  let kc = n; for (let k = 0; k < n; k++) if ((k + 1) * P.a > H_TAGLIO + 1e-9) { kc = k; break; }
  // partenza: tratteggiato sopra il taglio; arrivo: tratteggiato sotto (è la parte già vista nella pianta di sotto)
  const add = (a, c, h, nob) => { segs.push({a, b:c, h, dash:h > 0 && (sale ? h > H_TAGLIO + 1e-9 : h <= H_TAGLIO + 1e-9)}); if (!nob) bbPts.push(a, c); };
  // rampa di m alzate: la prima è la numero k0 + 1; u = verso di salita, v = verso della larghezza
  let arrL = null;   // linea dell'ultima alzata (dove la scala sbarca) e verso di salita
  const RI = [];   // rampe disegnate (per i pianerottoli di partenza e di arrivo)
  const ramp = (O, u, v, m, k0, b = P.b) => { RI.push({O, u, v, m, b});
    const at = (s, t) => [O[0] + u[0] * s + v[0] * t, O[1] + u[1] * s + v[1] * t], RR = [];
    for (let j = 0; j < m; j++) { const k = k0 + j, e = ED[k], A0 = at(j * p, 0), B0 = at(j * p, b); bbPts.push(A0, B0);
      const A = e ? [e[0], e[1]] : A0, B = e ? [e[2], e[3]] : B0; RR.push({A, B}); ris.push({k, j, A, B, u, ed:!!e}); }
    // gradino j: tra l'alzata j e la j+1 (dopo l'ultima, la sua larghezza di pedata in avanti); punto (s, t) del gradino come fosse dritto → punto vero (bilineare)
    const nxt = j => j < m - 1 ? RR[j + 1] : {A:[RR[j].A[0] + u[0] * p, RR[j].A[1] + u[1] * p], B:[RR[j].B[0] + u[0] * p, RR[j].B[1] + u[1] * p]};
    const bil = (j, x, y) => { const a = RR[j].A, c = RR[j].B, N = nxt(j), d = N.A, e = N.B; return [0, 1].map(i => (1 - x) * (1 - y) * a[i] + (1 - x) * y * c[i] + x * (1 - y) * d[i] + x * y * e[i]); };
    arrL = {a:RR[m - 1].A, b:RR[m - 1].B, u};
    for (let j = 0; j < m; j++) {
      const k = k0 + j, h = (k + 1) * P.a;
      add(RR[j].A, RR[j].B, h, true);
      if (j < m - 1) { add(RR[j].A, RR[j + 1].A, h, true); add(RR[j].B, RR[j + 1].B, h, true); }
      nums.push({p:bil(j, 0.5, 0.5), t:String(k + 1), v});
      if (k === kc - 1 && kc < n) { const Z = (s, t) => bil(j, 0.5 + s / p, t / b);
        zig.push([Z(-0.35 * p, -0.08), Z(-0.02, b * 0.44), Z(0.10, b * 0.47), Z(-0.10, b * 0.53), Z(0.02, b * 0.56), Z(0.35 * p, b + 0.08)]); }
    }
  };
  if (st.tipo === 'chiocciola') {
    const R0 = 0.08, Rr = P.D / 2, Dt = P.ang * Math.PI / 180 / (n - 1), sg = st.mano === 'sx' ? 1 : -1;
    const th = k => -Math.PI / 2 + sg * k * Dt, pol = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
    for (let q = 0; q < 16; q++) add(pol(R0, q * Math.PI / 8), pol(R0, (q + 1) * Math.PI / 8), 0);
    for (let k = 0; k < n; k++) {
      const h = (k + 1) * P.a; add(pol(R0, th(k)), pol(Rr, th(k)), h);
      if (k < n - 1) for (let q = 0; q < 4; q++) add(pol(Rr, th(k) + sg * Dt * q / 4), pol(Rr, th(k) + sg * Dt * (q + 1) / 4), h);
      nums.push({p:pol(Rr * 0.78, th(k) + sg * Dt / 2), t:String(k + 1)});
      if (k === kc - 1 && kc < n) { const tm = th(k) + sg * Dt / 2;
        zig.push([pol(R0, tm), pol(Rr * 0.45, tm), pol(Rr * 0.52, tm + sg * 0.12), pol(Rr * 0.58, tm - sg * 0.12), pol(Rr * 0.65, tm), pol(Rr + 0.08, tm)]); }
    }
    arrow = Array.from({length:n}, (_, k) => pol(Rr * 0.55, th(k)));
    area = Math.PI * Rr * Rr;
  } else if (st.tipo === 'L') {
    // pianerottolo d'angolo: larghezza Lw (verso la 2ª rampa) e profondità Ld (verso la 1ª); le rampe stanno sui lati esterni
    const L1 = (n1 - 1) * p, hL = n1 * P.a, b1 = P.B[0], b2 = P.B[1], Lw = P.lw, Ld = P.pian;
    ramp([0, 0], [0, 1], [1, 0], n1, 0, b1);
    add([0, L1], [0, L1 + Ld], hL); add([0, L1 + Ld], [Lw, L1 + Ld], hL);
    if (Lw > b1 + 1e-6) add([b1, L1], [Lw, L1], hL);
    if (Ld > b2 + 1e-6) add([Lw, L1], [Lw, L1 + Ld - b2], hL);
    ramp([Lw, L1 + Ld - b2], [1, 0], [0, 1], n2, n1, b2);
    const yc = L1 + Ld - b2 / 2; arrow = [[b1 / 2, 0], [b1 / 2, yc], [Lw + (n2 - 1) * p, yc]];
    area = b1 * L1 + Lw * Ld + b2 * (n2 - 1) * p;
  } else if (st.tipo === 'U') {
    const L1 = (n1 - 1) * p, hL = n1 * P.a, Pn = P.pian, b1 = P.B[0], b2 = P.B[1], g = P.gU, W = b1 + g + b2;
    ramp([0, 0], [0, 1], [1, 0], n1, 0, b1);
    add([0, L1], [0, L1 + Pn], hL); add([0, L1 + Pn], [W, L1 + Pn], hL); add([W, L1 + Pn], [W, L1], hL);
    if (g > 0.001) add([b1, L1], [b1 + g, L1], hL);
    ramp([b1 + g, L1], [0, -1], [1, 0], n2, n1, b2);
    arrow = [[b1 / 2, 0], [b1 / 2, L1 + Pn / 2], [b1 + g + b2 / 2, L1 + Pn / 2], [b1 + g + b2 / 2, L1 - (n2 - 1) * p]];
    area = W * (L1 + Pn) + b2 * Math.max(0, (n2 - 1) * p - L1);
  } else if (st.tipo === 'lift') {   // ascensore da solo: blocco con la porta in basso (si gira con «Ruota 90°»)
    const Wx = P.ax + 2 * P.as, Wy = P.ay + 2 * P.as; out0.lift = liftShape(0, 0, Wx, Wy, P.as, 'giu', P.pw);
    [[0, 0], [Wx, Wy]].forEach(q => { segs.push({a:q, b:q, h:0, dash:false, ghost:true}); bbPts.push(q); }); arrow = []; area = 0;
  } else if (st.tipo === 'asc') {
    // pozzo dell'ascensore al centro, rampe attorno: 1 a sinistra (sale verso l'alto), 2 in alto, 3 a destra, 4 in basso; pianerottoli negli angoli.
    // la prima rampa finisce all'angolo (lo spazio in più resta all'ingresso), le altre partono dal pianerottolo
    // ogni lato ha la larghezza della sua rampa (con 2 rampe il lato in fondo è il pianerottolo, profondo «pian»)
    const {nr, ms} = P, Wx = P.ax + 2 * P.as, Wy = P.ay + 2 * P.as, seq = nr === 2 ? [0, 2] : nr === 3 ? [0, 1, 2] : [0, 1, 2, 3], wS = [0, 0, 0, 0];
    seq.forEach((si, i) => { wS[si] = P.B[i]; }); if (nr === 2) wS[1] = P.pian;
    const [wL, wT, wR, wB] = wS, y0 = wB, top = y0 + Wy, X1 = wL + Wx;
    const sides = [{O:k => [0, k], u:[0, 1], v:[1, 0], s0:y0, s1:top}, {O:k => [k, top + wT], u:[1, 0], v:[0, -1], s0:wL, s1:X1}, {O:k => [X1 + wR, k], u:[0, -1], v:[-1, 0], s0:top, s1:y0}, {O:k => [k, 0], u:[-1, 0], v:[0, 1], s0:X1, s1:wL}];
    const corner = [[wL / 2, top + wT / 2], [X1 + wR / 2, top + wT / 2], [X1 + wR / 2, y0 - wB / 2], [wL / 2, y0 - wB / 2]];
    let k0 = 0; out0.fit = []; arrow = [];
    seq.forEach((si, i) => { const S = sides[si], m = ms[i], L = (m - 1) * p, side = Math.abs(S.s1 - S.s0), dir = S.s1 >= S.s0 ? 1 : -1;
      if (L > side + 0.005) out0.fit.push({i:i + 1, m, L, side});
      const st0 = i === 0 ? S.s1 - dir * L : S.s0, O = S.O(st0), at = (q, t) => [O[0] + S.u[0] * q + S.v[0] * t, O[1] + S.u[1] * q + S.v[1] * t];
      const bw = P.B[i]; ramp(O, S.u, S.v, m, k0, bw); k0 += m; arrow.push(at(0, bw / 2), at(L, bw / 2));
      if (i < seq.length - 1) { if (nr === 2) arrow.push(corner[0], corner[1]); else arrow.push(corner[si]); } });
    const ps = P.ps, sideOf = {ing:'giu', fondo:'su', r1:'sx', rU:nr === 4 ? 'giu' : 'dx'}[ps];
    out0.lift = liftShape(wL, y0, Wx, Wy, P.as, sideOf, P.pw);
    // ingombro: tutto il riquadro (anche i pianerottoli e il pozzo), perché la scala si accosti ai muri del vano
    [[0, 0], [X1 + wR, top + wT]].forEach(q => { segs.push({a:q, b:q, h:0, dash:false, ghost:true}); bbPts.push(q); });
    area = (X1 + wR) * (top + wT) - Wx * Wy;
  } else {
    ramp([0, 0], [0, 1], [1, 0], n, 0);
    arrow = [[b / 2, 0], [b / 2, (n - 1) * p]];
    area = b * (n - 1) * p;
  }
  // pianerottoli di partenza e di arrivo: rettangoli prima della prima alzata e dopo l'ultima; se più larghi della rampa
  // si allargano verso il centro della scala (dalle due parti nella dritta). Non entrano nell'ingombro: la scala resta dov'è
  if (RI.length && (P.pPon || P.pAon)) {
    let c0 = [Infinity, Infinity, -Infinity, -Infinity]; bbPts.forEach(q => { c0 = [Math.min(c0[0], q[0]), Math.min(c0[1], q[1]), Math.max(c0[2], q[0]), Math.max(c0[3], q[1])]; });
    const C = [(c0[0] + c0[2]) / 2, (c0[1] + c0[3]) / 2];
    const land = (Q, s0, dir, D, Wd, h) => { const at = (s, t) => [Q.O[0] + Q.u[0] * s + Q.v[0] * t, Q.O[1] + Q.u[1] * s + Q.v[1] * t], ex = Wd - Q.b;
      const tc = (C[0] - Q.O[0]) * Q.v[0] + (C[1] - Q.O[1]) * Q.v[1], t0 = ex < 1e-6 ? 0 : tc > Q.b / 2 + 0.01 ? 0 : tc < Q.b / 2 - 0.01 ? -ex : -ex / 2, t1 = t0 + Wd, s1 = s0 + dir * D;
      if (t0 < -1e-6) add(at(s0, t0), at(s0, 0), h, true); if (t1 > Q.b + 1e-6) add(at(s0, Q.b), at(s0, t1), h, true);
      add(at(s0, t0), at(s1, t0), h, true); add(at(s1, t0), at(s1, t1), h, true); add(at(s0, t1), at(s1, t1), h, true); return {a:at(s1, t0), b:at(s1, t1)}; };
    if (P.pPon) land(RI[0], 0, -1, P.pP, P.pPL, 0.001);
    if (P.pAon) { const Q = RI[RI.length - 1], e = land(Q, (Q.m - 1) * p, 1, P.pA, P.pAL, n * P.a); arrL = {a:e.a, b:e.b, u:Q.u}; }
  }
  // specchio (gira a sinistra), rotazione, posizione: (x, y) = angolo in basso a sinistra dell'ingombro
  const mir = st.mano === 'sx' && st.tipo !== 'chiocciola', rot = ((+st.rot || 0) % 360 + 360) % 360;
  const cs = Math.round(Math.cos(rot * Math.PI / 180)), sn = Math.round(Math.sin(rot * Math.PI / 180));
  const T0 = q => { const x = mir ? -q[0] : q[0], y = q[1]; return [x * cs - y * sn, x * sn + y * cs]; };
  let bb = [Infinity, Infinity, -Infinity, -Infinity];
  // ingombro dalla forma con i parametri (i gradini ritoccati non spostano la scala)
  bbPts.forEach(q => { const t = T0(q); bb = [Math.min(bb[0], t[0]), Math.min(bb[1], t[1]), Math.max(bb[2], t[0]), Math.max(bb[3], t[1])]; });
  const dx = (num(st.x) || 0) - (ref ? ref[0] : bb[0]), dy = (num(st.y) || 0) - (ref ? ref[1] : bb[1]), T = q => { const t = T0(q); return [t[0] + dx, t[1] + dy]; };
  // dal punto in pianta al disegno della scala (per trascinare i gradini)
  const inv = q => { const x = q[0] - dx, y = q[1] - dy, lx = x * cs + y * sn, ly = -x * sn + y * cs; return [mir ? -lx : lx, ly]; };
  const out = {segs:segs.map(s => ({a:T(s.a), b:T(s.b), dash:s.dash})), zig:zig.map(z => z.map(T)), nums:nums.map(x => ({p:T(x.p), t:x.t, v:x.v ? T0(x.v) : null})),
    bbox:[bb[0] + dx, bb[1] + dy, bb[2] + dx, bb[3] + dy], area, kc, sale};
  out.path = arrow.map(T); out.center = [(out.bbox[0] + out.bbox[2]) / 2, (out.bbox[1] + out.bbox[3]) / 2];
  out.arr = st.tipo === 'chiocciola' || !arrL ? null : {a:T(arrL.a), b:T(arrL.b), u:T0(arrL.u)};
  out.zc = out.zig.length ? out.zig[0][2] : null;
  out.segs = out.segs.filter((sg, i) => !segs[i].ghost);   // i punti d'ingombro non si disegnano
  if (out0.lift) { const L0 = out0.lift; out.lift = {walls:L0.walls.map(T), cab:L0.cab.map(T), cross:L0.cross.map(z => z.map(T)), door:L0.door.map(z => z.map(T)), area:L0.area}; }
  out.fit = out0.fit || []; out.bb0 = bb;
  out.ris = ris.map(r => ({k:r.k, j:r.j, a:T(r.A), b:T(r.B), la:r.A, lb:r.B, u:r.u, uw:T0(r.u), ed:r.ed})); out.inv = inv;
  return out;
}
const unitV = (a, c) => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [(c[0] - a[0]) / l, (c[1] - a[1]) / l]; };
function mkArrow(pts, label, dot, center, circR) {
  const d0 = unitV(pts[0], pts[1]), e = pts[pts.length - 1], d1 = unitV(pts[pts.length - 2], e), pn = [-d1[1], d1[0]];
  const head = [e, [e[0] - d1[0] * 0.18 + pn[0] * 0.06, e[1] - d1[1] * 0.18 + pn[1] * 0.06], [e[0] - d1[0] * 0.18 - pn[0] * 0.06, e[1] - d1[1] * 0.18 - pn[1] * 0.06]];
  let tp = [pts[0][0] - d0[0] * 0.32, pts[0][1] - d0[1] * 0.32];
  if (circR) { const v = unitV(center, pts[0]); tp = [center[0] + v[0] * (circR + 0.25), center[1] + v[1] * (circR + 0.25)]; }
  return {pts, head, dot:dot ? pts[0] : null, text:{p:tp, t:label}};
}
// taglia il percorso della freccia nel punto più vicino a Z (la linea d'interruzione)
function clipPath(pts, Z) {
  let best = null;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((Z[0] - a[0]) * dx + (Z[1] - a[1]) * dy) / L2)), q = [a[0] + dx * t, a[1] + dy * t], d = Math.hypot(q[0] - Z[0], q[1] - Z[1]);
    if (!best || d < best.d) best = {d, i, q}; }
  const out = pts.slice(0, best.i + 1).concat([best.q]); return out.length >= 2 && Math.hypot(out[out.length - 1][0] - out[0][0], out[out.length - 1][1] - out[0][1]) > 0.05 ? out : null;
}
// partenza: piena sotto il taglio; arrivo: piena sopra; piano intermedio: la rampa che parte fino al taglio e, oltre la linea d'interruzione, quella che arriva da sotto
function stairPrims(st) {
  if (st.tipo === 'lift') { const o = stairRaw(st, true); o.arrs = []; o.nums = []; return o; }
  const circ = st.tipo === 'chiocciola' ? stP(st).D / 2 : 0;
  if (st.dir !== 'inter') {
    const sale = st.dir !== 'scende', o = stairRaw(st, sale);
    o.arrs = [mkArrow(sale ? o.path : o.path.slice().reverse(), sale ? 'SALE' : 'SCENDE', sale, o.center, circ)]; return o;
  }
  const dep = stairRaw(st, true), arr = stairRaw(Object.assign({}, st, {n:st.nA || st.n, a:st.aA || st.a, n1:st.n1A || st.n1, na:st.naA || ''}), false, dep.bb0);
  // pieni: la rampa che parte fino al taglio e quella che arriva da sotto oltre il taglio; tratteggiate le altre parti
  // (la rampa che sale oltre 1,40 e quella che arriva sotto il taglio), tolte dove cadono sopra una linea piena
  const solid = dep.segs.filter(x => !x.dash).concat(arr.segs.filter(x => !x.dash));
  const onSeg = (q, sg) => { const dx = sg.b[0] - sg.a[0], dy = sg.b[1] - sg.a[1], L = Math.hypot(dx, dy) || 1;
    if (Math.abs((q[0] - sg.a[0]) * dy - (q[1] - sg.a[1]) * dx) / L > 1e-3) return false; const t = ((q[0] - sg.a[0]) * dx + (q[1] - sg.a[1]) * dy) / (L * L); return t > -1e-3 && t < 1 + 1e-3; };
  const hidden = dep.segs.filter(x => x.dash).concat(arr.segs.filter(x => x.dash)).filter(x => !solid.some(sg => onSeg(x.a, sg) && onSeg(x.b, sg)));
  const o = {segs:hidden.concat(solid), zig:dep.zig,
    nums:dep.nums.filter(x => +x.t <= dep.kc).concat(arr.nums.filter(x => +x.t > arr.kc)),
    bbox:[Math.min(dep.bbox[0], arr.bbox[0]), Math.min(dep.bbox[1], arr.bbox[1]), Math.max(dep.bbox[2], arr.bbox[2]), Math.max(dep.bbox[3], arr.bbox[3])],
    area:arr.area, kc:dep.kc, kcA:arr.kc, center:dep.center, arrs:[], lift:dep.lift, fit:dep.fit.concat(arr.fit), ris:dep.ris, inv:dep.inv};
  const sp = dep.zc ? clipPath(dep.path, dep.zc) : dep.path; if (sp) o.arrs.push(mkArrow(sp, 'SALE', true, o.center, circ));
  const dp = arr.zc ? clipPath(arr.path.slice().reverse(), arr.zc) : null; if (dp) o.arrs.push(mkArrow(dp, 'SCENDE', false, o.center, circ));
  return o;
}
function newStair(tipo, cx, cy) {
  const st = {id:uid(), link:uid(), tipo, dir:'sale', rot:0, mano:'dx', x:0, y:0, b:'0,90', n:'16', a:'0,18', p:'0,27', n1:'8', pian:'', g:'0,10', D:'1,60', ang:'360', comune:false};
  if (tipo === 'asc') Object.assign(st, {b:'1,00', n:'18', nr:'3', na:'', ax:'1,50', ay:'1,50', as:'0,20', pw:'0,80', ps:'ing'});
  if (tipo === 'lift') Object.assign(st, {ax:'1,50', ay:'1,50', as:'0,20', pw:'0,80'});
  const bb = stairPrims(st).bbox; st.x = r4(cx - (bb[2] - bb[0]) / 2); st.y = r4(cy - (bb[3] - bb[1]) / 2); return st;
}
/* ---- pilastri: pl.pil = [{id, f:'r' rettangolare | 't' tondo, a, b (lati in x e y), d (diametro), x, y (angolo in basso a sinistra), anc}].
   Si accostano e seguono i muri come le scale; in più la distanza da un muro si scrive anche se il pilastro è in mezzo alla stanza:
   anc.x / anc.y .m = {v: misura, s: da che parte del pilastro sta il muro (+1 sotto o a sinistra), off: faccia del muro dal nodo} ---- */
const pilMis = v => num(v) > 0 ? num(v) : 0.30;
function pilBox(p) { const w = pilMis(p.f === 't' ? p.d : p.a), h = pilMis(p.f === 't' ? p.d : p.b), x = num(p.x) || 0, y = num(p.y) || 0; return [x, y, x + w, y + h]; }
function pilRing(p) { const b = pilBox(p); if (p.f !== 't') return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
  const r = (b[2] - b[0]) / 2; return Array.from({length:64}, (_, k) => [b[0] + r + r * Math.cos(k * Math.PI / 32), b[1] + r + r * Math.sin(k * Math.PI / 32)]); }
const objBox = o => o.f ? pilBox(o) : stairPrims(o).bbox;
function newPil(cx, cy) { return {id:uid(), f:'r', a:'0,30', b:'0,30', d:'0,30', x:r4(cx - 0.15), y:r4(cy - 0.15)}; }
function pilAt(p) { if (!lUse('P')) return null; const x = WX(p[0]), y = WY(p[1]), t = Math.max(0.03, 12 / ui.view.s), L = piano().pil || [];
  for (let i = L.length - 1; i >= 0; i--) { const b = pilBox(L[i]); if (x >= b[0] - t && x <= b[2] + t && y >= b[1] - t && y <= b[3] + t) return L[i]; } return null; }
// il muro più vicino al pilastro in una direzione (ax) e da una parte (sg): la faccia che lo guarda
function pilLato(p, ax, sg) { const b = pilBox(p), i = ax === 'x' ? 0 : 1, H = ax === 'y'; let best = null;
  (G.runs || []).forEach(r => { if (r.H !== H || r.sg !== sg) return; const face = (H ? r.P.y : r.P.x) + r.o + sg * r.t / 2, gap = sg > 0 ? b[i] - face : face - b[i + 2];
    const lo = axC(r.P, r.H) + r.eA, hi = axC(r.Q, r.H) - r.eB; if (gap < -0.005 || Math.min(hi, b[3 - i]) - Math.max(lo, b[1 - i]) < 0.01) return; if (!best || gap < best.gap) best = {r, face, gap:Math.max(0, gap)}; });
  return best; }
function setPilDist(p, ax, sg, v) {
  const a = p.anc && p.anc[ax];
  if (!String(v).trim()) { if (a && a.m && a.m.s === sg) delete a.m; return; }
  const L = pilLato(p, ax, sg), n = L && L.r.P; if (!n) return;
  (p.anc || (p.anc = {}))[ax] = {n:L.r.p, e:sg > 0 ? 'min' : 'max', d:0, m:{v, s:sg, off:r4(L.face - n[ax])}};
}
// prima di rimettere i pilastri al loro posto: la faccia del muro misurato si rilegge (spessore o muri cambiati)
function pilAgg(pl, p) { ['x', 'y'].forEach(ax => { const a = p.anc && p.anc[ax]; if (!a || !a.m) return; const H = ax === 'y', s = a.m.s;
  const off = (G.T.at.get(a.n) || []).map(w => G.T.info.get(w.id)).filter(I => I && I.H === H).map(I => (I.o || 0) + s * I.t / 2);
  if (off.length) a.m.off = r4(s > 0 ? Math.max(...off) : Math.min(...off)); a.d = r4(a.m.off + s * num(a.m.v)); }); }
function stAt(p) { if (!lUse('S')) return null; const x = WX(p[0]), y = WY(p[1]), ss = piano().stairs || [];
  for (let i = ss.length - 1; i >= 0; i--) { const b = stairPrims(ss[i]).bbox; if (x >= b[0] - 0.05 && x <= b[2] + 0.05 && y >= b[1] - 0.05 && y <= b[3] + 0.05) return ss[i]; } return null; }
// si accosta alle facce dei muri del vano (entro 0,30 m)
function snapStair(st) {
  const b = objBox(st), V = [], Hh = [];
  (G.walls || []).forEach(wl => { const q = wl.pts.concat(wl.closed ? [wl.pts[0]] : []); for (let i = 0; i < q.length - 1; i++) { const a = q[i], c = q[i + 1];
    if (Math.abs(a[0] - c[0]) < 1e-6) V.push([a[0], Math.min(a[1], c[1]), Math.max(a[1], c[1])]); else if (Math.abs(a[1] - c[1]) < 1e-6) Hh.push([a[1], Math.min(a[0], c[0]), Math.max(a[0], c[0])]); } });
  let bx = null; V.forEach(([x, y0, y1]) => { if (y1 < b[1] || y0 > b[3]) return; [x - b[0], x - b[2]].forEach(d => { if (Math.abs(d) <= 0.30 && (bx == null || Math.abs(d) < Math.abs(bx))) bx = d; }); });
  let by = null; Hh.forEach(([y, x0, x1]) => { if (x1 < b[0] || x0 > b[2]) return; [y - b[1], y - b[3]].forEach(d => { if (Math.abs(d) <= 0.30 && (by == null || Math.abs(d) < Math.abs(by))) by = d; }); });
  if (bx != null) st.x = r4(num(st.x) + bx); if (by != null) st.y = r4(num(st.y) + by);
}
// aggancio alla pianta: per ogni direzione la scala ricorda il muro più vicino e a che distanza ne sta il suo bordo;
// quando le misure spostano i muri, la scala li segue
// scale accostate alla faccia di un lato interno: dividono il lato in parziali (dal muro alla scala, dalla scala al muro)
function stairHits(pl, r, ro) { const out = [], face = (r.H ? r.P.y : r.P.x) + r.o + r.sg * r.t / 2;
  (pl.stairs || []).forEach(st => { const b = stairPrims(st).bbox, near = r.H ? (r.sg > 0 ? b[1] : b[3]) : (r.sg > 0 ? b[0] : b[2]);
    if (Math.abs(near - face) > 0.12) return; const a = r.H ? b[0] : b[1], e = r.H ? b[2] : b[3], ax = r.H ? 'x' : 'y';
    const mk = !!(st.anc && st.anc[ax] && st.anc[ax].m && st.anc[ax].m.k === r.key);   // misurata su questo lato: resta anche se non ci sta (così si corregge)
    if (!mk && (a < ro.fa - 0.03 || e > ro.fb + 0.03) || e - a < 0.05) return; out.push({st, s:mk ? a : Math.max(a, ro.fa), e:mk ? e : Math.min(e, ro.fb), over:a < ro.fa - 0.03 || e > ro.fb + 0.03}); });
  return out.sort((x, y) => x.s - y.s); }
function anchorStair(pl, st, keepM = true) {
  const b = objBox(st), anc = {x:null, y:null};
  pl.walls.forEach(w => { const a = nd(pl, w.a), c = nd(pl, w.b); if (!a || !c) return; const H = isH(a, c);
    const ax = H ? 'y' : 'x', lo = H ? Math.min(a.x, c.x) : Math.min(a.y, c.y), hi = H ? Math.max(a.x, c.x) : Math.max(a.y, c.y);
    const gap = H ? Math.max(0, lo - b[2], b[0] - hi) : Math.max(0, lo - b[3], b[1] - hi), v0 = H ? b[1] : b[0], v1 = H ? b[3] : b[2], av = H ? a.y : a.x;
    [['min', v0], ['max', v1]].forEach(([e, v]) => { const sc = Math.abs(v - av) + 2 * gap; if (!anc[ax] || sc < anc[ax].s) anc[ax] = {s:sc, n:a.id, e, d:r4(v - av)}; }); });
  ['x', 'y'].forEach(k => { if (anc[k]) delete anc[k].s; });
  if (keepM && st.anc) ['x', 'y'].forEach(k => { if (st.anc[k] && st.anc[k].m) anc[k] = st.anc[k]; });   // la posizione misurata resta
  st.anc = anc;
}
function applyAnchor(pl, st) {
  if (!st.anc) return false; const b = objBox(st); let ok = true;
  [['x', 0, 2], ['y', 1, 3]].forEach(([k, i0, i1]) => { const a = st.anc[k]; if (!a) return; const n = nd(pl, a.n); if (!n) { ok = false; return; }
    const cur = a.e === 'min' ? b[i0] : b[i1]; st[k] = r4(num(st[k]) + n[k] + a.d - cur); });
  return ok;
}
// muri del vano: se la scala sta in uno spazio chiuso poco più grande di lei, tutti i suoi muri; altrimenti solo quelli che la toccano
function vanoWalls(pl, st) {
  const P = stairPrims(st), b = P.bbox, c = G.compAt(P.center[0], P.center[1]);
  if (c >= 0 && G.comps[c].area <= (b[2] - b[0]) * (b[3] - b[1]) * 2.5) { const ws = new Set(); G.runs.forEach(r => { if (r.comp === c) r.walls.forEach(w => ws.add(w)); }); return [...ws]; }
  const out = [];
  pl.walls.forEach(w => { const I = G.T.info.get(w.id); if (!I) return; const h = I.t / 2, o = I.o || 0;
    if (I.H) { const y = I.a.y + o, ov = Math.min(I.b.x + I.db, b[2]) - Math.max(I.a.x - I.da, b[0]); if (ov >= 0.10 && Math.min(Math.abs(y + h - b[1]), Math.abs(y - h - b[3])) <= 0.10) out.push(w); }
    else { const x = I.a.x + o, ov = Math.min(I.b.y + I.db, b[3]) - Math.max(I.a.y - I.da, b[1]); if (ov >= 0.10 && Math.min(Math.abs(x + h - b[0]), Math.abs(x - h - b[2])) <= 0.10) out.push(w); } });
  return out;
}
// copia i muri in un altro piano, nella stessa posizione, con tipo e spessore ma senza misure
function copyWalls(src, dst, walls) {
  let n = 0; const o1 = orgOf(src), o0 = orgOf(dst), dx = o1[0] - o0[0], dy = o1[1] - o0[1];   // stessa posizione nell'edificio
  walls.forEach(w => { const a = nd(src, w.a), b = nd(src, w.b); if (!a || !b) return;
    const before = new Set(dst.walls.map(x => x.id));
    addSegment(dst, {x:r4(a.x + dx), y:r4(a.y + dy)}, {x:r4(b.x + dx), y:r4(b.y + dy)}, w.tipo);
    dst.walls.forEach(x => { if (!before.has(x.id)) { x.sp = w.sp; x.filo = w.filo || ''; n++; } }); });
  return n;
}
function rotateStair(st) { const c0 = stairPrims(st).center; st.rot = ((+st.rot || 0) + 90) % 360; const c1 = stairPrims(st).center; st.x = r4(num(st.x) + c0[0] - c1[0]); st.y = r4(num(st.y) + c0[1] - c1[1]); }
function linkedStairs(st) { const out = []; R.piani.forEach(pp => (pp.stairs || []).forEach(o => { if (o !== st && o.link === st.link) out.push(o); })); return out; }
function stCheck(st) {
  const P = stP(st), ch = st.tipo === 'chiocciola', b = ch ? P.D / 2 - 0.08 : P.bMin, bl = Math.round((2 * P.a + P.p) * 1000) / 10;
  const pMin = st.comune ? 0.30 : 0.25, bMin = st.comune ? 1.20 : 0.80;
  return {P, b, bl, okBl:bl >= 62 - 1e-9 && bl <= 64 + 1e-9, okP:P.p >= pMin - 1e-9, okB:b >= bMin - 1e-9, pMin, bMin, dz:P.n * P.a};
}
function stInfo(st) {
  if (st.tipo === 'lift') { const P = stP(st); return `Vano esterno <b>${f2(P.ax + 2 * P.as)} × ${f2(P.ay + 2 * P.as)} m</b> · interno ${f2(P.ax)} × ${f2(P.ay)} m`; }
  const c = stCheck(st), k = stairPrims(st).kc, ok = v => v ? '<span class="b g">ok</span>' : '<span class="b r">no</span>';
  const fit = (stairPrims(st).fit || []).map(f => `<span class="b r">no</span> Rampa ${f.i}: ${f.m} alzate = ${f2(f.L)} m di pedate, il lato del vano ascensore è ${f2(f.side)} m. Controlla alzate per rampa, pedata o misure del vano.<br>`).join('');
  const edw = edChecks(st).map(t => `<span class="b r">no</span> ${t}<br>`).join('');
  return fit + edw + `Dislivello ${c.P.n} × ${fN(c.P.a)} = <b>${f2(c.dz)} m</b><br>2a + p = <b>${String(c.bl).replace('.', ',')} cm</b> (62–64) ${ok(c.okBl)}<br>
    Pedata ≥ ${f2(c.pMin)} m ${ok(c.okP)} · ${st.tipo === 'chiocciola' ? 'larghezza utile' : 'larghezza'} ≥ ${f2(c.bMin)} m ${ok(c.okB)}<br>
    <span class="mut">${st.dir === 'inter' ? `Piano intermedio: piena la rampa che parte fino all'alzata ${k} e, oltre la linea d'interruzione, quella che arriva da sotto. Foro tolto dalla superficie netta.` : st.dir === 'scende' ? (k < c.P.n ? `Piano di arrivo: tratteggiata fino all'alzata ${k}, piena dalla ${k + 1} (il contrario della pianta di sotto). Foro tolto dalla superficie netta.` : 'Piano di arrivo: tutta tratteggiata. Foro tolto dalla superficie netta.') : k < c.P.n ? `Taglio a ${f2(H_TAGLIO)} m: tratteggiata dall'alzata ${k + 1}.` : 'Tutta sotto il taglio: niente tratteggio.'}</span>`;
}
/* ---- gradini ritoccati a mano: st.ed[k] = [ax, ay, bx, by] (alzata k, estremi nel disegno della scala). Pallini: ● estremi, ■ centro ---- */
const noEd = st => !st || st.tipo === 'chiocciola' || st.tipo === 'lift';
function stEdOn() { if (!ui.stEd || !ui.sel || ui.sel.k !== 's' || ui.sel.id !== ui.stEd) return null; const st = (piano().stairs || []).find(x => x.id === ui.stEd); return noEd(st) ? null : st; }
function edHandleAt(st, p) { let best = null, bd = 16; stairPrims(st).ris.forEach(r => {
  const m = [(r.a[0] + r.b[0]) / 2, (r.a[1] + r.b[1]) / 2]; [['a', r.a], ['b', r.b], ['m', m]].forEach(([h, q]) => { const d = Math.hypot(SX(q[0]) - p[0], SY(q[1]) - p[1]); if (d < bd) { bd = d; best = {k:r.k, h, la:r.la.slice(), lb:r.lb.slice()}; } }); });
  if (best) { const P0 = stairPrims(Object.assign({}, st, {ed:null})); best.def = P0.ris.find(r => r.k === best.k); best.others = P0.ris.concat(stairPrims(st).ris).filter(r => r.k !== best.k); best.segs = P0.segs; }
  return best; }
// aggancio mentre si trascina: estremi delle altre alzate e spigoli della scala (10 px), poi le linee dei fianchi della rampa (8 px)
function edSnapPt(d, w) { const px = q => [SX(q[0]), SY(q[1])], sp = px(w); let best = null, bd = 10;
  const pts = []; d.others.forEach(r => pts.push(r.a, r.b)); d.segs.forEach(sg => pts.push(sg.a, sg.b));
  pts.forEach(q => { const s2 = px(q), dd = Math.hypot(s2[0] - sp[0], s2[1] - sp[1]); if (dd < bd) { bd = dd; best = q; } }); if (best) return {q:best, t:'p'};
  if (d.def) { let bl = null, bl2 = 8; [d.def.a, d.def.b].forEach(o => { const u = d.def.uw, t = (w[0] - o[0]) * u[0] + (w[1] - o[1]) * u[1], f = [o[0] + u[0] * t, o[1] + u[1] * t], s2 = px(f), dd = Math.hypot(s2[0] - sp[0], s2[1] - sp[1]); if (dd < bl2) { bl2 = dd; bl = f; } });
    if (bl) return {q:bl, t:'l'}; }
  return {q:w, t:''}; }
function edMove(d, p) { const st = d.st, P = stairPrims(st), w = [WX(p[0]), WY(p[1])], ed = st.ed = st.ed || {};
  if (d.h === 'm') { const a0 = P.inv([WX(d.p0[0]), WY(d.p0[1])]), a1 = P.inv(w); let dx = a1[0] - a0[0], dy = a1[1] - a0[1]; ui.edSnap = null;
    // aggancio all'asse centrale della rampa (la linea dei centri delle alzate come da parametri), entro 14 px: l'alzata scorre avanti e indietro senza uscire di lato
    if (d.def) { const u = d.def.u, M0 = [(d.def.la[0] + d.def.lb[0]) / 2, (d.def.la[1] + d.def.lb[1]) / 2], m1 = [(d.la[0] + d.lb[0]) / 2 + dx, (d.la[1] + d.lb[1]) / 2 + dy];
      const t = (m1[0] - M0[0]) * u[0] + (m1[1] - M0[1]) * u[1], pr = [M0[0] + u[0] * t, M0[1] + u[1] * t];
      if (Math.hypot(m1[0] - pr[0], m1[1] - pr[1]) * ui.view.s < 14) { dx += pr[0] - m1[0]; dy += pr[1] - m1[1];
        const wm = [(d.def.a[0] + d.def.b[0]) / 2, (d.def.a[1] + d.def.b[1]) / 2]; ui.edSnap = [wm[0] + d.def.uw[0] * t, wm[1] + d.def.uw[1] * t]; } }
    ed[d.k] = [d.la[0] + dx, d.la[1] + dy, d.lb[0] + dx, d.lb[1] + dy].map(r4); return; }
  const sn = edSnapPt(d, w), l = P.inv(sn.q), cur = ed[d.k] || [...d.la, ...d.lb]; ui.edSnap = sn.t ? sn.q : null;
  ed[d.k] = (d.h === 'a' ? [l[0], l[1], cur[2], cur[3]] : [cur[0], cur[1], l[0], l[1]]).map(r4); }
function edSync(st) { linkedStairs(st).forEach(o => { if (st.ed && Object.keys(st.ed).length) o.ed = JSON.parse(JSON.stringify(st.ed)); else delete o.ed; }); }
// pedate di un'alzata (dall'alzata prima della stessa rampa) sui due lati; lato A = estremo «a»; quale è il sinistro salendo
function edPed(P, r) { const pr = r.j > 0 ? P.ris.find(x => x.k === r.k - 1) : null; if (!pr) return null;
  const u = r.u, pa = (r.la[0] - pr.la[0]) * u[0] + (r.la[1] - pr.la[1]) * u[1], pb = (r.lb[0] - pr.lb[0]) * u[0] + (r.lb[1] - pr.lb[1]) * u[1];
  const vw = [r.b[0] - r.a[0], r.b[1] - r.a[1]], bLeft = r.uw[0] * vw[1] - r.uw[1] * vw[0] > 0;
  const ma = [(r.a[0] + r.b[0]) / 2, (r.a[1] + r.b[1]) / 2], mp = [(pr.a[0] + pr.b[0]) / 2, (pr.a[1] + pr.b[1]) / 2];
  return {pr, pa, pb, aLab:bLeft ? 'destro' : 'sinistro', bLab:bLeft ? 'sinistro' : 'destro', pm:Math.hypot(ma[0] - mp[0], ma[1] - mp[1])}; }
// controlli dei gradini ritoccati: 2a + p sulla linea di passo (a metà larghezza) e pedata minima sul lato interno (Impostazioni)
function edChecks(st) { if (noEd(st) || !st.ed || !Object.keys(st.ed).length) return []; const P = stairPrims(st), a = stP(st).a, lim = num(R.pedInt), out = [];
  P.ris.forEach(r => { const nx = P.ris.find(x => x.k === r.k + 1 && x.j > 0); if (!(r.ed || (nx && nx.ed)) || !nx) return; const e = edPed(P, nx); if (!e) return;
    const bl = Math.round((2 * a + e.pm) * 1000) / 10, mn = Math.min(e.pa, e.pb);
    if (bl < 62 - 1e-9 || bl > 64 + 1e-9) out.push(`Gradino tra le alzate ${r.k + 1} e ${r.k + 2}: sulla linea di passo 2a + p = ${String(bl).replace('.', ',')} cm (62–64).`);
    if (lim > 0 && mn < lim - 1e-9) out.push(`Gradino tra le alzate ${r.k + 1} e ${r.k + 2}: sul lato interno la pedata è ${f2(Math.max(0, mn))} m, sotto ${f2(lim)} m.`); });
  return out; }
function stairSvg(st, sel, ghost) {
  const P = stairPrims(st), X = SX, Y = SY, c = ghost ? 'var(--acc)' : 'var(--wI)', L = (a, b) => `x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}"`;
  let h = '';
  if (sel) h += `<rect x="${X(P.bbox[0]) - 4}" y="${Y(P.bbox[3]) - 4}" width="${(P.bbox[2] - P.bbox[0]) * ui.view.s + 8}" height="${(P.bbox[3] - P.bbox[1]) * ui.view.s + 8}" fill="var(--accbg)" stroke="var(--acc)" stroke-width="1.5" rx="4"/>`;
  if (P.lift) { const Q = pts => pts.map(q => X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join(' '), F = P.lift;   // ascensore: pareti del vano (come un muro), cabina con la croce, porta di piano
    h += `<polygon points="${Q(F.walls)}" fill="var(--wall)" stroke="${ghost ? c : 'var(--wP)'}" stroke-width="1.6" stroke-linejoin="miter"/>`;
    h += `<polygon points="${Q(F.cab)}" fill="none" stroke="${c}" stroke-width="1.2"/>` + F.cross.concat(F.door).map(z => `<line ${L(z[0], z[1])} stroke="${c}" stroke-width="1"/>`).join(''); }
  h += P.segs.map(s => `<line ${L(s.a, s.b)} stroke="${c}" stroke-width="1.4" ${s.dash ? 'stroke-dasharray="5 4"' : ''}/>`).join('');
  h += P.zig.map(z => `<polyline points="${z.map(q => X(q[0]) + ',' + Y(q[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="1.4"/>`).join('');
  P.arrs.forEach(A => {
    h += `<polyline points="${A.pts.map(q => X(q[0]) + ',' + Y(q[1])).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="1"/>`;
    h += `<path d="M${A.head.map(q => X(q[0]) + ' ' + Y(q[1])).join(' L')} Z" fill="var(--ink)"/>`;
    if (A.dot) h += `<circle cx="${X(A.dot[0])}" cy="${Y(A.dot[1])}" r="3" fill="var(--ink)"/>`;
    h += `<text x="${X(A.text.p[0])}" y="${Y(A.text.p[1])}" font-size="11" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="var(--ink)" paint-order="stroke" stroke="var(--cv)" stroke-width="3">${A.text.t}</text>`; });
  // numeri delle alzate: solo nello schizzo, non nello script
  // appena a destra della linea di direzione (sopra, se la rampa è orizzontale)
  if (ui.view.s >= 30) h += P.nums.map(x => { let px = X(x.p[0]), py = Y(x.p[1]), an = 'middle';
    if (x.v) { const sx = x.v[0], sy = -x.v[1]; if (Math.abs(sx) >= Math.abs(sy)) { px += 4; an = 'start'; } else py -= 7; }
    return `<text x="${px}" y="${py}" font-size="8.5" text-anchor="${an}" dominant-baseline="middle" fill="var(--mut)">${x.t}</text>`; }).join('');
  if (!ghost && !noEd(st)) { const ed = P.ris.filter(r => r.ed);   // alzate ritoccate: un po' più marcate
    h += ed.map(r => `<line ${L(r.a, r.b)} stroke="var(--acc)" stroke-width="2" stroke-opacity=".55"/>`).join(''); }
  if (!ghost && ui.stEd === st.id && stEdOn() === st) {
    P.ris.forEach(r => { const m = [(r.a[0] + r.b[0]) / 2, (r.a[1] + r.b[1]) / 2], on = ui.stK === r.k, cl = on ? 'var(--acc)' : r.ed ? 'var(--acc)' : 'var(--ink)';
      if (on) h += `<line ${L(r.a, r.b)} stroke="var(--acc)" stroke-width="5" stroke-opacity=".3" stroke-linecap="round"/>`;
      h += [r.a, r.b].map(q => `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="${on ? 6.5 : 5}" fill="${on ? 'var(--acc)' : 'var(--cv)'}" stroke="${cl}" stroke-width="1.6"/>`).join('');
      h += `<rect x="${X(m[0]) - 4.5}" y="${Y(m[1]) - 4.5}" width="9" height="9" fill="${on ? 'var(--acc)' : 'var(--cv)'}" stroke="${cl}" stroke-width="1.6"/>`; });
    if (ui.edSnap) h += `<circle cx="${X(ui.edSnap[0])}" cy="${Y(ui.edSnap[1])}" r="10" fill="none" stroke="var(--acc)" stroke-width="1.5" stroke-dasharray="3 2"/>`; }
  return h;
}
function stairsCalc(pl) {
  const ss = (pl.stairs || []).filter(st => st.tipo !== 'lift'); if (!ss.length) return '';
  const ok = v => v ? '<span class="b g">ok</span>' : '<span class="b r">no</span>';
  return `<div class="card"><div class="cardh">Scale · ${esc(pl.nome)}</div><div class="tw"><table><thead><tr><th>Scala</th><th>In questo piano</th><th class="n">Larghezza (m)</th><th class="n">Alzate</th><th class="n">Alzata (m)</th><th class="n">Pedata (m)</th><th class="n">Dislivello (m)</th><th class="n">2a + p (cm)</th><th>Blondel</th><th>Pedata min.</th><th>Larghezza min.</th></tr></thead><tbody>
    ${ss.map(st => { const c = stCheck(st); return `<tr><td><b>${TIPI_SC[st.tipo]}</b>${st.comune ? ' <span class="mut">(comune)</span>' : ''}</td><td>${st.dir === 'scende' ? 'scende' : st.dir === 'inter' ? 'sale e scende' : 'sale'}</td><td class="n">${f2(c.b)}</td><td class="n">${c.P.n}</td><td class="n">${fN(c.P.a)}</td><td class="n">${f2(c.P.p)}</td><td class="n">${f2(c.dz)}</td><td class="n">${String(c.bl).replace('.', ',')}</td><td>${ok(c.okBl)}</td><td>${ok(c.okP)} <span class="mut">${f2(c.pMin)}</span></td><td>${ok(c.okB)} <span class="mut">${f2(c.bMin)}</span></td></tr>`; }).join('')}
  </tbody></table></div><p class="hint">Formula di Blondel 2a + p tra 62 e 64 cm. Minimi: pedata 0,25 m e larghezza 0,80 m per le scale interne; 0,30 m e 1,20 m per le scale comuni o di uso pubblico (D.M. 236/1989). Da verificare con il regolamento edilizio comunale. Al piano di arrivo il vano scala è tolto dalla superficie netta.</p></div>`;
}

/* ================= foto del sopralluogo ================= */
// le foto (originali) stanno nell'archivio interno del browser (IndexedDB): localStorage arriva solo a circa 5 MB
let FDB = null;
function fdb() {
  if (FDB) return Promise.resolve(FDB);
  return new Promise((res, rej) => { const q = indexedDB.open('rilievo-foto', 2);
    q.onupgradeneeded = () => { const db = q.result; if (!db.objectStoreNames.contains('foto')) { const s = db.createObjectStore('foto', {keyPath:'id'}); s.createIndex('ril', 'ril'); }
      if (!db.objectStoreNames.contains('sfondi')) db.createObjectStore('sfondi', {keyPath:'id'}); };
    q.onsuccess = () => { FDB = q.result; res(FDB); }; q.onerror = () => rej(q.error); });
}
async function ftx(mode, fn, store = 'foto') { const db = await fdb(); return new Promise((res, rej) => { const t = db.transaction(store, mode), r = fn(t.objectStore(store)); t.oncomplete = () => res(r ? r.result : undefined); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }); }
const fPut = rec => ftx('readwrite', st => st.put(rec));
const fDel = id => ftx('readwrite', st => st.delete(id));
const fList = ril => ftx('readonly', st => st.index('ril').getAll(ril));
async function fDelRil(ril) { try { const a = await fList(ril); for (const f of a) await fDel(f.id); } catch (e) {} }
function loadFotos(force) {
  if (!R || !R.id) { ui.fotos = []; return Promise.resolve(); }
  if (!force && ui.fotoRil === R.id && ui.fotos) return Promise.resolve();
  const id = R.id;
  return fList(id).then(a => { if (R.id !== id) return; ui.fotos = a.sort((x, y) => x.data < y.data ? -1 : 1); ui.fotoRil = id; ui.fotoErr = null;
    if (tab === 'pianta') draw(); if (tab === 'foto') renderFotoTab(); if (tab === 'prj') prjFoto(); })
    .catch(e => { ui.fotos = []; ui.fotoRil = id; ui.fotoErr = 'Questo browser non permette di salvare le foto qui (' + (e && e.message || e) + ').'; if (tab === 'foto') renderFotoTab(); });
}
async function mkThumb(file) {
  const url = URL.createObjectURL(file);
  try { const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = 360 / Math.max(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return {thumb:c.toDataURL('image/jpeg', 0.75), w:img.naturalWidth, h:img.naturalHeight}; }
  catch (e) { return {thumb:'', w:0, h:0}; } finally { URL.revokeObjectURL(url); }
}
// il punto resta legato all'ambiente: se la pianta si allunga con le misure, il segnaposto lo segue
function pinFrom(pl, pt) {
  const c = G.compAt(pt.x, pt.y), rec = c >= 0 ? (pl.rooms || []).find(r => r._c === c) : null;
  if (rec) { const b = G.comps[c].bbox; return {x:pt.x, y:pt.y, room:rec.id, u:(pt.x - b[0]) / (b[2] - b[0] || 1), v:(pt.y - b[1]) / (b[3] - b[1] || 1)}; }
  return {x:pt.x, y:pt.y};
}
function pinPos(pl, f) {
  if (f.room) { const rec = (pl.rooms || []).find(r => r.id === f.room), cc = rec && G.comps[rec._c];
    if (cc) { const b = cc.bbox; return [b[0] + f.u * (b[2] - b[0]), b[1] + f.v * (b[3] - b[1])]; } }
  return f.x != null ? [f.x, f.y] : null;
}
const fRoom = f => { if (!f.room) return ''; for (const pp of R.piani) { const r = (pp.rooms || []).find(x => x.id === f.room); if (r) return r.nome || ''; } return ''; };
const fPiano = f => { const i = R.piani.findIndex(pp => pp.id === f.piano); return i; };
const mb = b => (b / 1048576).toFixed(1).replace('.', ',');
function fotoOrder() {
  return (ui.fotos || []).slice().sort((a, b) => (fPiano(a) - fPiano(b)) || fRoom(a).localeCompare(fRoom(b)) || (a.data < b.data ? -1 : 1));
}
async function addFotos(files, pt) {
  undemo(); if (!R.id) R.id = uid();
  const pl = piano(); let n = 0;
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
  for (const f of files) {
    const th = await mkThumb(f);
    const rec = {id:uid(), ril:R.id, piano:pl.id, data:new Date().toISOString(), nome:'', blob:f, type:f.type || 'image/jpeg', size:f.size, fname:f.name || '', thumb:th.thumb, w:th.w, h:th.h};
    if (pt) Object.assign(rec, pinFrom(pl, pt));
    try { await fPut(rec); } catch (e) { alert('Foto non salvata: ' + (e && e.message || e) + '\nPotrebbe essere finito lo spazio del tablet.'); break; }
    if (ui.fotoRil !== R.id) { ui.fotos = []; ui.fotoRil = R.id; }
    (ui.fotos = ui.fotos || []).push(rec); n++;
  }
  save(); return n;
}
function pinAt(p) { if (!lUse('F')) return null;
  const pl = piano(); let best = null, bd = 14;
  (ui.fotos || []).filter(f => f.piano === pl.id).forEach(f => { const q = pinPos(pl, f); if (!q) return; const d = Math.hypot(SX(q[0]) - p[0], SY(q[1]) - p[1]); if (d < bd) { bd = d; best = f.id; } });
  return best;
}
function pinsSvg(pl) {
  const g = new Map(); let n = 0;
  (ui.fotos || []).filter(f => f.piano === pl.id).forEach(f => { n++; const q = pinPos(pl, f); if (!q) return; const k = Math.round(SX(q[0])) + ',' + Math.round(SY(q[1]));
    if (!g.has(k)) g.set(k, {x:SX(q[0]), y:SY(q[1]), first:n, c:0, hl:false}); const e = g.get(k); e.c++; if (ui.hlFoto === f.id) e.hl = true; });
  let h = '';
  g.forEach(e => { h += `<g><circle cx="${e.x}" cy="${e.y}" r="${e.hl ? 13 : 10}" fill="${e.hl ? 'var(--warn)' : 'var(--acc)'}" stroke="var(--cv)" stroke-width="2"/><text x="${e.x}" y="${e.y + 0.5}" font-size="10" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="#fff">${e.first}</text>`
    + (e.c > 1 ? `<circle cx="${e.x + 10}" cy="${e.y - 9}" r="7" fill="var(--ink)"/><text x="${e.x + 10}" y="${e.y - 8.5}" font-size="8.5" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="var(--cv)">${e.c}</text>` : '') + '</g>'; });
  return h;
}
async function renderFotoTab() {
  const el = $('#fotoTab'); if (!el) return;
  if (ui.fotoRil !== R.id || !ui.fotos) { el.innerHTML = '<div class="card mut">Carico le foto…</div>'; loadFotos(); return; }
  const fs = fotoOrder(), tot = fs.reduce((t, f) => t + (f.size || 0), 0);
  let est = null; try { if (navigator.storage && navigator.storage.estimate) est = await navigator.storage.estimate(); } catch (e) {}
  const groups = []; fs.forEach(f => { const k = fPiano(f) + '|' + fRoom(f); let g = groups.find(x => x.k === k); if (!g) groups.push(g = {k, piano:(R.piani[fPiano(f)] || {}).nome || 'Piano eliminato', room:fRoom(f) || 'Senza ambiente', list:[]}); g.list.push(f); });
  el.innerHTML = `<div class="card"><div class="cardh">Foto del sopralluogo <span class="sp"></span><button id="bFotoCam">📷 Scatta</button><button id="bFotoGal">Dalla galleria</button><button id="bFotoZip" ${fs.length ? '' : 'disabled'}>Esporta foto (.zip)</button></div>
    ${ui.fotoErr ? `<div class="msg e">${esc(ui.fotoErr)}</div>` : ''}
    <p class="hint">${fs.length} ${fs.length === 1 ? 'foto' : 'foto'} · ${mb(tot)} MB, in formato originale${est && est.quota ? ` · spazio per l'app: ${mb(est.usage)} MB usati su ${(est.quota / 1073741824).toFixed(0)} GB` : ''}.
    Le foto restano nel browser di questo dispositivo: a fine sopralluogo esportale nello zip e mettile nella cartella della pratica. Per legarle a un punto della pianta usa «📷 Foto» nella scheda Pianta e tocca dove ti trovi.</p>
    <div id="fMsg"></div>
    ${groups.map(g => `<h3>${esc(g.piano)} · ${esc(g.room)}</h3><div class="fgrid">${g.list.map(f => `<button class="fth" data-foto-id="${f.id}">${f.thumb ? `<img src="${f.thumb}" alt="">` : '<span class="mut">foto</span>'}<span class="fcap">${esc(f.nome || new Date(f.data).toLocaleTimeString('it-IT', {hour:'2-digit', minute:'2-digit'}))}</span></button>`).join('')}</div>`).join('') || '<p class="mut">Nessuna foto in questo rilievo.</p>'}</div>`;
}
// galleria sotto la pianta: le foto del piano aperto, la più recente per prima; un tocco la apre
function renderStrip() {
  const el = $('#fstrip'); if (!el) return;
  const pid = piano().id, fs = (ui.fotos || []).filter(f => f.piano === pid).slice().reverse();
  const sig = pid + '|' + fs.map(f => f.id + (f.nome || '')).join(',') + '|' + (ui.fotoRil === R.id);
  if (el.dataset.sig === sig) return; el.dataset.sig = sig;
  el.innerHTML = `<div class="fsh">📷 Foto di questo piano <span class="mut" style="font-weight:400">${fs.length ? fs.length : 'nessuna'}</span><span class="sp"></span>
    <button class="sm" id="bStripCam">📷 Scatta</button>${(ui.fotos || []).length ? '<button class="sm" id="bStripAll">Tutte le foto</button>' : ''}</div>` +
    (fs.length ? `<div class="fsr">${fs.map(f => `<button data-foto-id="${f.id}" title="${esc(f.nome || '')}">${f.thumb ? `<img src="${f.thumb}" alt="">` : '<span>foto</span>'}<span>${esc(f.nome || fRoom(f) || new Date(f.data).toLocaleTimeString('it-IT', {hour:'2-digit', minute:'2-digit'}))}</span></button>`).join('')}</div>`
      : `<div class="mut" style="font-size:13px">Le foto scattate con «📷 Foto» (toccando il punto in cui ti trovi) o con «Scatta» compaiono qui.</div>`);
}
// dopo uno scatto su un punto: barra con «+ Altra foto» per continuare nello stesso punto senza toccare di nuovo la pianta
function showMore() {
  const cv = $('#cv'); let el = $('#fmore'); if (!ui.morePt || !cv) { if (el) el.remove(); return; }
  const n = (ui.fotos || []).filter(f => f.x === ui.morePt.x && f.y === ui.morePt.y).length;
  if (!el) { el = document.createElement('div'); el.id = 'fmore'; cv.appendChild(el); }
  el.innerHTML = `<span>📷 ${n} ${n === 1 ? 'foto' : 'foto'} in questo punto</span><button id="bMoreFoto">+ Altra foto</button><button id="bMoreEnd">Fine</button>`;
}
function closeFoto() { const d = $('#fview'); if (d) d.remove(); if (ui.fview) { URL.revokeObjectURL(ui.fview.url); ui.fview = null; } }
function openFoto(id) {
  const f = (ui.fotos || []).find(x => x.id === id); if (!f) return;
  closeFoto(); const url = URL.createObjectURL(f.blob); ui.fview = {id, url};
  const pi = fPiano(f), d = document.createElement('div'); d.id = 'fview';
  d.innerHTML = `<div class="fvbar"><b>${esc((R.piani[pi] || {}).nome || '')}${fRoom(f) ? ' · ' + esc(fRoom(f)) : ''}</b><span class="fvmeta">${new Date(f.data).toLocaleString('it-IT')} · ${f.w}×${f.h} · ${mb(f.size || 0)} MB</span><span class="sp"></span>
    <button id="fvPrev" title="Precedente">‹</button><button id="fvNext" title="Successiva">›</button><button id="fvClose" title="Chiudi">✕</button></div>
    <div class="fvimg"><img src="${url}" alt=""></div>
    <div class="fvfoot"><input id="fvCap" value="${esc(f.nome)}" placeholder="Didascalia (es. quadro elettrico, crepa sopra la finestra)">
    <button id="fvPlan" ${pinPos(R.piani[pi] || piano(), f) && f.x != null ? '' : 'disabled'}>Mostra in pianta</button><button id="fvDl">Scarica originale</button><button class="bad" id="fvDel">Elimina</button></div>`;
  document.body.appendChild(d);
}
function fotoName(f, idx) {
  const sl = s => (ascii(s) || '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  const ext = (/\.(\w{2,5})$/.exec(f.fname || '') || [])[1] || (f.type === 'image/png' ? 'png' : 'jpg');
  return `${sl((R.piani[fPiano(f)] || {}).nome || 'piano') || 'piano'}_${sl(fRoom(f)) || 'senza-ambiente'}_${String(idx).padStart(2, '0')}.${ext.toLowerCase()}`;
}
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
// zip senza compressione (le foto sono già compresse): si legge una foto per volta per non riempire la memoria
async function makeZip(entries, prog) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0, i = 0;
  const dt = new Date(), dT = (dt.getHours() << 11) | (dt.getMinutes() << 5) | (dt.getSeconds() >> 1), dD = ((dt.getFullYear() - 1980) << 9) | ((dt.getMonth() + 1) << 5) | dt.getDate();
  for (const e of entries) {
    const data = new Uint8Array(await e.blob.arrayBuffer()), crc = crc32(data), nm = enc.encode(e.name), sz = data.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, dT, true); h.setUint16(12, dD, true);
    h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    parts.push(h.buffer, nm, e.blob);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, dT, true); c.setUint16(14, dD, true);
    c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    cen.push(c.buffer, nm); off += 30 + nm.length + sz;
    if (prog) prog(++i, entries.length);
  }
  const cs = cen.reduce((t, x) => t + x.byteLength, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true); end.setUint32(12, cs, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...cen, end.buffer], {type:'application/zip'});
}
function saveBlob(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
async function exportZip() {
  const fs = fotoOrder(); if (!fs.length) return; const msg = $('#fMsg'), say = t => { if (msg) msg.innerHTML = `<div class="msg w">${t}</div>`; };
  const cnt = {}, rows = ['File;Piano;Ambiente;Didascalia;Data e ora;Pixel;MB'], ent = [];
  fs.forEach(f => { const k = fPiano(f) + '|' + fRoom(f); cnt[k] = (cnt[k] || 0) + 1; const nm = fotoName(f, cnt[k]); f._zip = nm; ent.push({name:nm, blob:f.blob});
    rows.push([nm, (R.piani[fPiano(f)] || {}).nome || '', fRoom(f), (f.nome || '').replace(/[;\r\n]+/g, ' '), new Date(f.data).toLocaleString('it-IT'), f.w + 'x' + f.h, mb(f.size || 0)].join(';')); });
  ent.push({name:'didascalie.csv', blob:new Blob(['﻿' + rows.join('\r\n') + '\r\n'], {type:'text/csv'})});
  try { say('Preparo lo zip…'); const z = await makeZip(ent, (i, n) => say(`Preparo lo zip… ${i} di ${n}`));
    saveBlob(fileBase() + '_foto_' + today() + '.zip', z); say(`Zip pronto: ${fs.length} foto, ${mb(z.size)} MB, con l'elenco delle didascalie (didascalie.csv).`); }
  catch (e) { say('Zip non riuscito: ' + esc(e && e.message || e)); }
}

/* ================= pacchetto della pratica (zip) ================= */
// «Esporta»: scheda.pdf, uno script per piano, foto, sfondi e i dati per riaprire tutto con «Importa».
// La scheda si disegna pagina per pagina come immagine (niente finestra di stampa): CSS della stampa → SVG → tela → JPEG → PDF.
const PAG_W = 794, PAG_H = 1123, PAG_K = 2.5;   // A4 a 96 punti per pollice, ingrandito 2,5 volte
const cssScheda = () => [...document.styleSheets].flatMap(x => [...x.cssRules]).filter(r => r.media && r.media.mediaText === 'print').flatMap(r => [...r.cssRules]).filter(r => r.selectorText && r.selectorText.startsWith('#scheda')).map(r => r.cssText).join('\n');
const SCATOLA = 'display:block;width:186mm;height:273mm;padding:12mm;box-sizing:content-box;background:#fff;overflow:hidden';
const comeDato = b => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = () => rej(f.error); f.readAsDataURL(b); });
// le tabelle più alte di un foglio continuano sul foglio dopo (la stampa lo fa da sola, qui il foglio è un'immagine: il resto sparirebbe)
function spezzaPagine(pagine, css) {
  const st = document.createElement('style'); st.textContent = css; const box = document.createElement('div'); box.id = 'scheda';
  box.style.cssText = 'display:block;position:fixed;left:-10000px;top:0;width:186mm;color:#1c2230;font:11pt Arial,sans-serif'; document.head.appendChild(st); document.body.appendChild(box);
  const out = [];
  try {
    const H = (() => { const m = document.createElement('div'); m.style.height = '271mm'; box.appendChild(m); const h = m.offsetHeight; m.remove(); return h; })();
    pagine.forEach(pg => {
      if (!pg.classList.contains('stab')) { out.push(pg); return; }
      const figli = [...pg.children], testa = figli.shift(); let cur, righe = 0;
      const nuova = () => { if (cur) { out.push(cur.cloneNode(true)); cur.remove(); } cur = document.createElement('div'); cur.className = 'stab'; cur.appendChild(testa.cloneNode(true)); box.appendChild(cur); righe = 0; };
      const troppo = () => cur.offsetHeight > H;
      nuova(); let titolo = null;
      figli.forEach(el => {
        if (el.tagName !== 'TABLE') { cur.appendChild(el); if (el.tagName === 'H2') titolo = el; if (troppo() && righe) { el.remove(); nuova(); cur.appendChild(el); } return; }
        const capo = el.tHead, vuota = () => { const t = el.cloneNode(false); if (capo) t.appendChild(capo.cloneNode(true)); const tb = document.createElement('tbody'); t.appendChild(tb); cur.appendChild(t); return tb; };
        let tb = vuota(), inTab = 0;
        [...el.querySelectorAll(':scope > tbody > tr')].forEach(tr => {
          tb.appendChild(tr);
          // shortcut: una riga sola più alta di un foglio (nota lunghissima) resta tagliata; se capita, spezzare il testo della nota
          if (troppo() && righe) { tr.remove(); let h = titolo;
            if (!inTab) { tb.parentNode.remove(); if (h && h.parentNode === cur) h.remove(); else h = null; nuova(); if (h) cur.appendChild(h); }
            else { nuova(); if (titolo) { const c = titolo.cloneNode(true); c.textContent += ' (segue)'; cur.appendChild(c); } }
            tb = vuota(); tb.appendChild(tr); inTab = 0; }
          righe++; inTab++;
        });
      });
      out.push(cur.cloneNode(true)); cur.remove();
    });
  } finally { box.remove(); st.remove(); }
  return out;
}
async function paginaJpg(pg, css) {
  const w = document.createElement('div'); w.id = 'scheda'; w.style.cssText = SCATOLA + ';color:#1c2230;font:11pt Arial,sans-serif';
  const st = document.createElement('style'); st.textContent = css; w.append(st, pg);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PAG_W * PAG_K}" height="${PAG_H * PAG_K}" viewBox="0 0 ${PAG_W} ${PAG_H}"><foreignObject width="${PAG_W}" height="${PAG_H}">${new XMLSerializer().serializeToString(w)}</foreignObject></svg>`;
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('pagina non disegnata')); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  const c = document.createElement('canvas'); c.width = PAG_W * PAG_K; c.height = PAG_H * PAG_K; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9)); if (!blob || blob.size < 1000) throw new Error('pagina vuota');
  return {blob, w:c.width, h:c.height};
}
function pdfDaJpg(jpgs) {   // un foglio A4 per immagine
  const parts = [], offs = []; let pos = 0; const add = x => { parts.push(x); pos += typeof x === 'string' ? x.length : x.size; }, obj = (n, t) => { offs[n] = pos; add(`${n} 0 obj\n${t}\nendobj\n`); };
  add('%PDF-1.4\n'); const n = jpgs.length; obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${n}/Kids[${jpgs.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  jpgs.forEach((j, i) => { const a = 3 + i * 3, cs = 'q 595.28 0 0 841.89 0 0 cm /I Do Q'; obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${a + 2} 0 R>>>>/Contents ${a + 1} 0 R>>`); obj(a + 1, `<</Length ${cs.length}>>\nstream\n${cs}\nendstream`);
    offs[a + 2] = pos; add(`${a + 2} 0 obj\n<</Type/XObject/Subtype/Image/Width ${j.w}/Height ${j.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.blob.size}>>\nstream\n`); add(j.blob); add('\nendstream\nendobj\n'); });
  const xr = pos, tot = 3 + n * 3; let x = `xref\n0 ${tot}\n0000000000 65535 f \n`; for (let i = 1; i < tot; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  add(x + `trailer\n<</Size ${tot}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF\n`);
  return new Blob(parts, {type:'application/pdf'});
}
async function schedaPDF(dici) {
  let h = await schedaHTML();
  for (const u of new Set(h.match(/blob:[^"')]+/g) || [])) h = h.split(u).join(await comeDato(await (await fetch(u)).blob()));   // dentro l'immagine della pagina valgono solo i dati incorporati
  const css = cssScheda(), box = document.createElement('template'); box.innerHTML = h;
  const pagine = spezzaPagine([...box.content.children].map(x => document.importNode(x, true)), css), jpgs = [];
  for (const [i, pg] of pagine.entries()) { dici(`Scheda PDF: pagina ${i + 1} di ${pagine.length}…`); jpgs.push(await paginaJpg(pg, css)); }
  return pdfDaJpg(jpgs);
}
function velo(t) { let el = $('#lavoro'); if (t == null) { if (el) el.remove(); return; } if (!el) { el = document.createElement('div'); el.id = 'lavoro'; document.body.appendChild(el); } el.innerHTML = `<div>${esc(t)}</div>`; }
const nomeFile = t => (ascii(t) || 'piano').replace(/[^A-Za-z0-9_-]+/g, '_');
// controlli su tutti i piani disegnati: gli stessi di «Genera script AutoCAD»
function controlliPiani() {
  const keep = R.cur, out = []; ui.zitto = true;
  try { R.piani.forEach((pl, i) => { if (!pl.walls.length) return; R.cur = i; recompute(); G.errs.forEach(x => out.push(pl.nome + ': ' + x.t)); if (nonTorna()) out.push(pl.nome + ': ci sono misure che non tornano (vedi Controlli).'); }); }
  finally { R.cur = keep; recompute(); ui.zitto = false; }
  return out;
}
async function creaPacchetto() {
  if (ui.esporta) return; ui.esporta = true;
  const ril = R;
  try {
    const avv = controlliPiani();
    if (avv.length && !confirm('Attenzione:\n\n- ' + avv.slice(0, 12).join('\n- ') + (avv.length > 12 ? '\n- … e altre ' + (avv.length - 12) : '') + '\n\nCreare il pacchetto lo stesso?')) return;
    velo('Preparo il pacchetto…');
    await loadFotos(true);
    const manca = []; if (ui.fotoErr) manca.push('le foto non si leggono');
    // script: uno per piano disegnato, con la numerazione di versione di «Genera script AutoCAD»
    const ent = [], scr = [], usati = new Set(), keep = R.cur; ui.zitto = true;
    try { R.piani.forEach((pl, i) => { if (!pl.walls.length) return; R.cur = i; recompute(); pl.ver = (pl.ver || 0) + 1;
      let nm = nomeFile(pl.nome), k = 2; while (usati.has(nm.toLowerCase())) nm = nomeFile(pl.nome) + '_' + k++; usati.add(nm.toLowerCase());
      scr.push({name:`script-autocad/${fileBase()}_${nm}_v${pl.ver}.scr`, blob:new Blob([genScript(pl)], {type:'text/plain'})}); }); }
    finally { R.cur = keep; recompute(); ui.zitto = false; }
    (R.sez || []).forEach((q, i) => { try { const d = sezDati(i); scr.push({name:`script-autocad/${fileBase()}_Sezione_${sezNome(i)}-${sezNome(i)}.scr`, blob:new Blob([genScriptSez(d, d.nome)], {type:'text/plain'})}); } catch (e) { manca.push('lo script della sezione ' + sezNome(i) + ' non è stato creato'); } });
    let pdf = null;
    try { pdf = await schedaPDF(velo); } catch (e) { manca.push('la scheda PDF non è stata creata (' + (e && e.message || e) + '): usa il riquadro «Scheda PDF»'); }
    if (pdf) ent.push({name:'scheda.pdf', blob:pdf});
    ent.push(...scr);
    velo('Raccolgo foto e sfondi…');
    const meta = [], cnt = {}, righe = ['File;Piano;Ambiente;Didascalia;Data e ora;Pixel;MB'];
    fotoOrder().forEach(f => { if (!f.blob) { manca.push('una foto non ha più il file'); return; }
      const k = fPiano(f) + '|' + fRoom(f); cnt[k] = (cnt[k] || 0) + 1; let nm = fotoName(f, cnt[k]), n = 2; while (usati.has(nm)) nm = fotoName(f, cnt[k]).replace(/(\.\w+)$/, '_' + n++ + '$1'); usati.add(nm);
      ent.push({name:'foto/' + nm, blob:f.blob}); const m = Object.assign({}, f, {file:'foto/' + nm}); delete m.blob; delete m._zip; meta.push(m);
      righe.push([nm, (R.piani[fPiano(f)] || {}).nome || '', fRoom(f), (f.nome || '').replace(/[;\r\n]+/g, ' '), new Date(f.data).toLocaleString('it-IT'), f.w + 'x' + f.h, mb(f.size || 0)].join(';')); });
    if (meta.length) ent.push({name:'foto/didascalie.csv', blob:new Blob(['﻿' + righe.join('\r\n') + '\r\n'], {type:'text/csv'})});
    const sfondi = [];
    for (const pl of R.piani) if (pl.bg && !sfondi.some(x => x.id === pl.bg.id)) { let rec = null; try { rec = await bgGet(pl.bg.id); } catch (e) {}
      if (!rec) { manca.push('manca la planimetria di sfondo del piano «' + pl.nome + '»'); continue; }
      const nm = `sfondi/${nomeFile(pl.nome)}_${pl.bg.id}.jpg`; ent.push({name:nm, blob:rec.blob}); sfondi.push({id:rec.id, file:nm}); }
    const json = (name, v) => ({name, blob:new Blob([JSON.stringify(v)], {type:'application/json'})});
    ent.push(json('dati/rilievo.json', Object.assign({}, R, {unexp:false, demo:false})), json('dati/foto.json', meta), json('dati/sfondi.json', sfondi));
    const zip = await makeZip(ent, (i, n) => velo(`Chiudo lo zip: ${i} di ${n}…`));
    if (R !== ril) return;
    saveBlob(`${fileBase()}_pacchetto_${R.data || today()}.zip`, zip);
    if (!R.demo) { clearTimeout(tSave); if (!manca.length) R.unexp = false; arcPut(R); }   // incompleto = resta «da esportare»
    velo(null); updExpBadge();
    if (manca.length) alert('Pacchetto scaricato, ma INCOMPLETO:\n\n- ' + [...new Set(manca)].join('\n- '));
    else toast(`Pacchetto scaricato (${mb(zip.size)} MB): scheda, ${scr.length} script, ${meta.length} foto.`);
  } catch (e) { velo(null); alert('Pacchetto non creato: ' + (e && e.message || e)); }
  finally { velo(null); ui.esporta = false; }
}
// legge uno zip: quelli dell'app (senza compressione) e quelli rifatti col computer (compressi)
async function leggiZip(file) {
  const coda = await file.slice(Math.max(0, file.size - 65557)).arrayBuffer(), t = new DataView(coda); let p = coda.byteLength - 22;
  while (p >= 0 && t.getUint32(p, true) !== 0x06054b50) p--;
  if (p < 0) throw new Error('lo zip è rovinato o incompleto');
  const n = t.getUint16(p + 10, true), cs = t.getUint32(p + 12, true), co = t.getUint32(p + 16, true), cd = await file.slice(co, co + cs).arrayBuffer(), v = new DataView(cd), dec = new TextDecoder(), voci = {};
  for (let i = 0, o = 0; i < n; i++) { const met = v.getUint16(o + 10, true), crc = v.getUint32(o + 16, true), sz = v.getUint32(o + 20, true), nl = v.getUint16(o + 28, true), lo = v.getUint32(o + 42, true);
    voci[dec.decode(new Uint8Array(cd, o + 46, nl))] = {met, crc, sz, lo}; o += 46 + nl + v.getUint16(o + 30, true) + v.getUint16(o + 32, true); }
  return {nomi:Object.keys(voci), async leggi(nome, tipo) { const x = voci[nome]; if (!x) throw new Error('nello zip manca «' + nome + '»');
    const lh = new DataView(await file.slice(x.lo, x.lo + 30).arrayBuffer()), da = x.lo + 30 + lh.getUint16(26, true) + lh.getUint16(28, true); let b = file.slice(da, da + x.sz);
    if (x.met === 8) b = await new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob(); else if (x.met !== 0) throw new Error('compressione dello zip non riconosciuta');
    if (crc32(new Uint8Array(await b.arrayBuffer())) !== x.crc) throw new Error('il file «' + nome + '» nello zip è rovinato');
    return b.slice(0, b.size, tipo || ''); }};
}
async function apriPacchetto(file) {
  const z = await leggiZip(file), dove = z.nomi.find(x => x === 'dati/rilievo.json' || x.endsWith('/dati/rilievo.json'));
  if (!dove) throw new Error('non è un pacchetto di questa app');
  const base = dove.slice(0, -'dati/rilievo.json'.length), json = async nome => JSON.parse(await (await z.leggi(base + nome)).text());
  return {d:await json('dati/rilievo.json'), z, base, foto:await json('dati/foto.json'), sfondi:await json('dati/sfondi.json')};
}
// foto e sfondi del pacchetto entrano sempre con codici nuovi: importando una copia non si toccano quelli dell'originale
async function salvaAllegati(p, n) {
  const nuovi = new Map();
  for (const s of p.sfondi) { const id = uid(); await bgPut({id, ril:n.id, blob:await p.z.leggi(p.base + s.file, 'image/jpeg')}); nuovi.set(s.id, id); }
  n.piani.forEach(pl => { if (pl.bg && nuovi.has(pl.bg.id)) pl.bg.id = nuovi.get(pl.bg.id); });
  for (const f of p.foto) { const tipo = /^image\/[\w.+-]+$/.test(f.type || '') ? f.type : 'image/jpeg', rec = Object.assign({}, f, {id:uid(), ril:n.id, type:tipo, blob:await p.z.leggi(p.base + f.file, tipo)}); delete rec.file;
    if (!/^data:image\/[a-z]+;base64,[A-Za-z0-9+/=]*$/.test(rec.thumb || '')) rec.thumb = '';
    await fPut(rec); }
}

/* ================= nord ================= */
// angolo in gradi, in senso orario dall'alto del foglio; vale per tutti i piani. Simbolo: cerchio di raggio 0,50 (1 cm a 1:100)
const nordAng = () => { const a = num(R.nordAng); return isFinite(a) ? a : 0; };
function nordGeo(pl) {
  if (!pl.nord) return null;
  const a = nordAng() * Math.PI / 180, d = [Math.sin(a), Math.cos(a)], pn = [d[1], -d[0]], c = [pl.nord.x, pl.nord.y], at = (u, v) => [c[0] + d[0] * u + pn[0] * v, c[1] + d[1] * u + pn[1] * v];
  return {c, r:0.5, tip:at(0.55, 0), left:[at(0.55, 0), at(-0.42, -0.2), at(-0.22, 0)], right:[at(0.55, 0), at(-0.42, 0.2), at(-0.22, 0)], txt:at(0.82, 0)};
}
function nordSvg(pl, sel) {
  const g = nordGeo(pl); if (!g) return ''; const X = SX, Y = SY, P = pts => pts.map(q => X(q[0]) + ',' + Y(q[1])).join(' '), r = g.r * ui.view.s;
  return (sel ? `<circle cx="${X(g.c[0])}" cy="${Y(g.c[1])}" r="${r + 8}" fill="var(--accbg)" stroke="var(--acc)" stroke-width="1.5"/>` : '') +
    `<circle cx="${X(g.c[0])}" cy="${Y(g.c[1])}" r="${r}" fill="none" stroke="var(--ink)" stroke-width="1.2"/>` +
    `<polygon points="${P(g.left)}" fill="var(--ink)"/><polygon points="${P(g.right)}" fill="var(--cv)" stroke="var(--ink)" stroke-width="1"/>` +
    `<text x="${X(g.txt[0])}" y="${Y(g.txt[1])}" font-size="${Math.max(11, 0.3 * ui.view.s)}" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="var(--ink)" paint-order="stroke" stroke="var(--cv)" stroke-width="3">N</text>`;
}
function nordAt(p) { if (!lUse('O')) return false; const g = nordGeo(piano()); if (!g) return false; return Math.hypot(SX(g.c[0]) - p[0], SY(g.c[1]) - p[1]) <= Math.max(18, g.r * ui.view.s + 6); }
// bussola del tablet: tieni il tablet piatto con il disegno girato come l'edificio
function bussola() {
  const off = h => { window.removeEventListener('deviceorientationabsolute', h); window.removeEventListener('deviceorientation', h); };
  const go = () => { let got = false;
    const h = e => { if (got) return; let a = null;
      if (e.webkitCompassHeading != null) a = 360 - e.webkitCompassHeading; else if ((e.type === 'deviceorientationabsolute' || e.absolute) && e.alpha != null) a = e.alpha;
      if (a == null) return; got = true; off(h);
      const sa = (screen.orientation && screen.orientation.angle) || window.orientation || 0, ang = ((Math.round(a - sa)) % 360 + 360) % 360;
      undemo(); R.nordAng = String(ang); save(); draw(); renderSide(); toast('Nord dalla bussola: ' + ang + '°. Controllalo: ferri e impianti vicini possono falsarlo.'); };
    window.addEventListener('deviceorientationabsolute', h); window.addEventListener('deviceorientation', h);
    setTimeout(() => { if (!got) { off(h); toast('Bussola non disponibile su questo dispositivo: scrivi l\'angolo a mano.'); } }, 2500); };
  try { if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(r => r === 'granted' ? go() : toast('Permesso della bussola negato.')).catch(() => toast('Bussola non disponibile.')); else go(); }
  catch (e) { toast('Bussola non disponibile.'); }
}

/* ================= script AutoCAD ================= */
// misure che non tornano di oltre 3 cm (muri, parziali, quote libere)
const nonTorna = () => G.resid.size || G.facs.some(f => f.ext && f.ext.intero && Math.abs(f.ext.diff || 0) > TOL) || (G.ochains || []).some(ch => ch.pcs.some(pc => Math.abs(pc.diff || 0) > TOL)) || G.runs.some(r => Math.abs(r.diff || 0) > TOL || (r.chain && r.chain.pcs.some(pc => Math.abs(pc.diff || 0) > TOL))) || (G.dims || []).some(q => q.tied && Math.abs(q.diff || 0) > TOL);
// cosa va nello script tra quote parziali, larghezze dei vani e quote libere (solo numeri che vengono dalle misure)
function scrParts() {
  const pcs = [], vani = [], dims = []; let skipP = 0, skipV = 0, skipQ = 0;
  G.runs.forEach(r => { if (r.ext || r.pieno || r.comp < 0) return;
    const fp = (r.H ? r.P.y : r.P.x) + r.o + r.sg * r.t / 2, loc = fp + r.sg * 0.40, P = (al, pp) => r.H ? [al, pp] : [pp, al];
    const list = r.chain ? r.chain.pcs.map(pc => ({a:pc.a, b:pc.b, ok:pc.meas >= 0 || pc.known})) : [{a:axC(r.P, r.H) + r.eA, b:axC(r.Q, r.H) - r.eB, ok:r.mis > 0 || r.det}];
    list.forEach(q => { if (q.b - q.a < 0.02) return; if (!q.ok) { skipP++; return; } pcs.push({a:P(q.a, fp), b:P(q.b, fp), H:r.H, loc:P((q.a + q.b) / 2, loc)}); }); });
  (piano().pil || []).forEach(p => ['x', 'y'].forEach(ax => { const m = p.anc && p.anc[ax] && p.anc[ax].m, L = m && pilLato(p, ax, m.s); if (!L || L.gap < 0.02) return;
    const b = pilBox(p), i = ax === 'x' ? 0 : 1, y = (b[1 - i] + b[3 - i]) / 2, a = m.s > 0 ? L.face : b[i + 2], c = m.s > 0 ? b[i] : L.face, P = al => ax === 'x' ? [al, y] : [y, al];
    pcs.push({a:P(a), b:P(c), H:ax === 'x', loc:P((a + c) / 2)}); }));
  // muri obliqui: quote allineate lungo la faccia verso ogni ambiente, a 0,40 dentro la stanza (tutta la faccia, o i tratti tra spigoli e vani)
  const apcs = [];
  if (G.T && G.T.oinfo) G.T.oinfo.forEach(J => { const w = J.w, F = G.oblFace && G.oblFace.get(w.id); if (!F || !(J.t > 0)) return; const h = J.t / 2;
    const chs = (G.ochains || []).filter(c => c.w === w);
    if (chs.length) { chs.forEach(ch => ch.pcs.forEach(pc => { if (pc.len < 0.02) return; if (!(pc.meas >= 0 || pc.known)) { skipP++; return; }
      apcs.push({a:apPt(ch.I, pc.a, ch.sg * h), b:apPt(ch.I, pc.b, ch.sg * h), loc:apPt(ch.I, (pc.a + pc.b) / 2, ch.sg * (h + 0.40))}); })); return; }
    const I = oAI(G.T, J), ok = num(w.mis) > 0 || detSet([w.a, w.b]);
    [1, -1].forEach(sg => { const c = F.sides[sg > 0 ? 0 : 1]; if (!(c >= 0 && G.comps[c] && !G.comps[c].pieno)) return; if (!ok) { skipP++; return; }
      apcs.push({a:apPt(I, I.fa[sg], sg * h), b:apPt(I, I.fb[sg], sg * h), loc:apPt(I, (I.fa[sg] + I.fb[sg]) / 2, sg * (h + 0.40))}); }); });
  G.ops.forEach(o => { if (!(o.I.t > 0)) return; if (o.ap.lp) skipV++; else vani.push(o); });
  (G.dims || []).forEach(q => { if (q.meas > 0 || q.known) dims.push(q); else skipQ++; });
  return {pcs, apcs, vani, dims, skipP, skipV, skipQ};
}
function genScript(pl) {
  const out = [], w = (...a) => a.forEach(x => out.push(String(x)));
  const c = v => (Math.round(v * 1000) / 1000).toFixed(3), pt = p => c(p[0]) + ',' + c(p[1]);
  const LAY = {P:'PLAN_MURI_PERIM', I:'PLAN_MURI_INT', W:'PLAN_INFISSI_TESTI', R:'PLAN_INFISSI_TESTI'};
  const bb = G.bbox, nonMis = G.nonMis, sp = scrParts();
  w('; =====================================================',
    '; Rilievo: ' + (ascii(R.nome) || '-') + ' - ' + ascii(pl.nome),
    '; Indirizzo: ' + (ascii(R.indirizzo) || '-') + '   Data rilievo: ' + R.data,
    '; Generato dall\'app Rilievo il ' + today(),
    '; Unita: metri. Scala di stampa 1:100.',
    '; Punto base 0,0: angolo in basso a sinistra dell\'ingombro esterno dei muri.',
    '; Muri perimetrali ' + c(P_()) + ' m, tramezzi ' + c(T_()) + ' m (salvo muri con spessore indicato).',
    '; Spessore PLAN_MURI_INT 0.13 (0.12 non e uno spessore standard di AutoCAD).',
    nonMis ? '; ATTENZIONE: ' + nonMis + ' muri senza misure su nessun lato (lunghezza da schizzo o ricavata).' : '; Tutti i muri hanno almeno una misura rilevata.',
    nonTorna() ? '; ATTENZIONE: alcune misure non tornano di oltre 3 cm (vedi controlli nell\'app).' : '; Misure coerenti entro 3 cm (fuori squadra tollerato).',
    G.comps.some(cc => cc.room && !cc.det) ? '; ATTENZIONE: alcuni ambienti non sono chiusi dalle misure: dimensioni da schizzo, superficie non scritta.' : '; Tutti gli ambienti sono chiusi dalle misure.',
    ...(R.opt.qInt && sp.skipP ? ['; Quote parziali: ' + sp.skipP + ' tratti senza misura non quotati (si ricavano solo dallo schizzo).'] : []),
    ...(R.opt.vani !== false && sp.skipV ? ['; Vani: ' + sp.skipV + ' con larghezza proposta e non misurata, larghezza non scritta.'] : []),
    ...(sp.skipQ ? ['; Quote libere: ' + sp.skipQ + ' senza misura e non ricavabili, non scritte.'] : []),
    '; Provare lo script su una COPIA, meglio in un disegno nuovo.',
    '; =====================================================');
  w('_.FILEDIA', '0', 'EXPERT', '5', 'OSMODE', '0', 'MEASUREMENT', '1', 'INSUNITS', '6', 'LUNITS', '2',
    'CECOLOR', 'BYLAYER', 'CELTYPE', 'BYLAYER', 'CELWEIGHT', '-1', 'LWDISPLAY', '1');
  w('; ---- layer', '_-LAYER',
    '_Make PLAN_MURI_PERIM', '_Color 7 PLAN_MURI_PERIM', '_LWeight 0.30 PLAN_MURI_PERIM',
    '_Make PLAN_MURI_INT', '_Color 2 PLAN_MURI_INT', '_LWeight 0.13 PLAN_MURI_INT',
    '_Make PLAN_INFISSI_TESTI', '_Color 1 PLAN_INFISSI_TESTI', '_LWeight 0.05 PLAN_INFISSI_TESTI',
    '');
  const pline = wl => { w('_.PLINE'); wl.pts.forEach(p => w(pt(p))); w(wl.closed ? '_C' : ''); };
  w('; ---- muri perimetrali e portanti', 'CLAYER', LAY.P);
  G.walls.filter(x => x.l === 'P').forEach(pline);
  G.lines.filter(x => x.l === 'P').forEach(l => w('_.LINE', pt(l.a), pt(l.b), ''));
  w('; ---- muri interni', 'CLAYER', LAY.I);
  G.walls.filter(x => x.l === 'I').forEach(pline);
  if (G.walls.some(x => x.l === 'W')) { w('; ---- ringhiere (5 cm, stesso layer degli infissi)', 'CLAYER', LAY.W); G.walls.filter(x => x.l === 'W').forEach(pline); }
  if (G.walls.some(x => x.l === 'E')) { w('; ---- superfici esterne (linee sottili)', '_-LAYER', '_Make PLAN_SUPERFICI', '_Color 2 PLAN_SUPERFICI', '_LWeight 0.13 PLAN_SUPERFICI', '', 'CLAYER', 'PLAN_SUPERFICI'); G.walls.filter(x => x.l === 'E').forEach(pline); }
  G.tris.forEach(t => w('_.SOLID', pt(t.pts[0]), pt(t.pts[1]), pt(t.pts[2]), '', ''));
  if ((pl.pil || []).length) { w('; ---- pilastri: contorno sul layer dei muri portanti, riempimento pieno sul layer dei retini', 'CLAYER', LAY.P);
    pl.pil.forEach(p => { const b = pilBox(p), c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; if (p.f === 't') w('_.CIRCLE', pt(c), ((b[2] - b[0]) / 2).toFixed(4)); else w('_.PLINE', ...pilRing(p).map(pt), '_C'); });
    w('CLAYER', LAY.R); pl.pil.forEach(p => { const b = pilBox(p);
      if (p.f === 't') w('_.DONUT', '0', (b[2] - b[0]).toFixed(4), pt([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]), '');
      else w('_.SOLID', pt([b[0], b[1]]), pt([b[2], b[1]]), pt([b[0], b[3]]), pt([b[2], b[3]]), ''); }); }
  w('; ---- infissi', 'CLAYER', LAY.R);
  G.lines.filter(x => x.l === 'R').forEach(l => w('_.LINE', pt(l.a), pt(l.b), ''));
  const sts = (pl.stairs || []).map(stairPrims);
  if (sts.length) {
    // tratteggio disegnato a pezzi (0,10 pieno, 0,06 vuoto): non dipende dai tipi di linea caricati
    const dashes = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = []; for (let s0 = 0; s0 < L - 1e-6; s0 += 0.16) { const s1 = Math.min(L, s0 + 0.10); o.push([[a[0] + u[0] * s0, a[1] + u[1] * s0], [a[0] + u[0] * s1, a[1] + u[1] * s1]]); } return o; };
    w('; ---- scale (layer dei tramezzi; oltre ' + H_TAGLIO.toFixed(2) + ' m dal pavimento tratteggiate)', 'CLAYER', LAY.I);
    sts.forEach(P => {
      if (P.lift) { w('; ascensore: pareti del vano sul layer dei muri perimetrali (portanti), cabina con la croce e porta di piano sul layer delle scale', 'CLAYER', LAY.P, '_.PLINE', ...P.lift.walls.map(pt), '_C', 'CLAYER', LAY.I,
        '_.PLINE', ...P.lift.cab.map(pt), '_C'); P.lift.cross.concat(P.lift.door).forEach(z => w('_.LINE', pt(z[0]), pt(z[1]), '')); }
      P.segs.forEach(sg => (sg.dash ? dashes(sg.a, sg.b) : [[sg.a, sg.b]]).forEach(([a, b]) => w('_.LINE', pt(a), pt(b), '')));
      P.zig.forEach(z => { w('_.PLINE'); z.forEach(q => w(pt(q))); w(''); });
      P.arrs.forEach(A => { w('_.PLINE'); A.pts.forEach(q => w(pt(q))); w('');
        w('_.SOLID', pt(A.head[0]), pt(A.head[1]), pt(A.head[2]), '', '');
        if (A.dot) w('_.DONUT', '0', '0.08', pt(A.dot), ''); });
    });
  }
  w('CLAYER', LAY.R);
  if (R.opt.porte) { const ds = G.ops.filter(o => o.dsym); if (ds.length) w('; ---- porte: anta e arco come il blocco dello studio (doppia anta, anta e mezza), scorrevole esterna con freccia, a scomparsa tratteggiata nel muro, a libro');
    const dsh = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = []; for (let s0 = 0; s0 < L - 1e-6; s0 += 0.16) { const s1 = Math.min(L, s0 + 0.10); o.push([[a[0] + u[0] * s0, a[1] + u[1] * s0], [a[0] + u[0] * s1, a[1] + u[1] * s1]]); } return o; };
    ds.forEach(o => { const S = o.dsym; S.pl.forEach(P => w('_.PLINE', ...P.pts.map(pt), P.c ? '_C' : '')); S.arcs.forEach(A => w('_.ARC', pt(A.p0), pt(A.pm), pt(A.p1)));
      S.dash.forEach(([a, b]) => dsh(a, b).forEach(([x, y]) => w('_.LINE', pt(x), pt(y), ''))); }); }
  w('; ---- testi e quote', '_-STYLE', 'STUDIO', 'arial.ttf', '0', '1', '0', '_N', '_N');
  if (sts.length) { w('CLAYER', LAY.I); sts.forEach(P => P.arrs.forEach(A => w('_.TEXT', '_S', 'STUDIO', '_J', '_MC', pt(A.text.p), '0.20', '0', A.text.t))); w('CLAYER', LAY.R); }
  if (R.opt.testi) (pl.rooms || []).forEach(r => {
    const cc = G.comps[r._c]; if (!cc || !cc.room) return;
    w('_.TEXT', '_S', 'STUDIO', '_J', '_MC', pt([cc.label[0], cc.label[1] + 0.18]), '0.25', '0', (ascii(r.nome) || 'AMBIENTE').toUpperCase());
    if (cc.det) w('_.TEXT', '_S', 'STUDIO', '_J', '_MC', pt([cc.label[0], cc.label[1] - 0.18]), '0.25', '0', 'S = ' + cArea(cc).toFixed(2) + ' mq');
  });
  { const g = nordGeo(pl); if (g) { w('; ---- nord (angolo ' + nordAng() + ' gradi in senso orario dall\'alto)', 'CLAYER', LAY.R, '_.CIRCLE', pt(g.c), '0.5');
    w('_.SOLID', pt(g.left[0]), pt(g.left[1]), pt(g.left[2]), '', '');
    w('_.PLINE', pt(g.right[0]), pt(g.right[1]), pt(g.right[2]), '_C');
    w('_.TEXT', '_S', 'STUDIO', '_J', '_MC', pt(g.txt), '0.25', '0', 'N'); } }
  const inkOut = (pl.ink || []).filter(k => !k.cs && (k.lin || R.opt.mano));
  if (inkOut.length) { w('; ---- ' + (R.opt.mano ? 'note a mano e linee' : 'linee disegnate'), 'CLAYER', LAY.R); inkOut.forEach(k => w('_.PLINE', ...k.pts.map(pt), '')); }
  if (R.opt.note) (pl.notes || []).forEach(n => String(n.t || '').split('\n').map(x => ascii(x).replace(/^;+/, '').trim()).forEach((l, i) => { if (l) w('_.TEXT', '_S', 'STUDIO', pt([n.x, n.y - 0.30 - i * 0.35]), '0.20', '0', l); }));
  if (R.opt.vani !== false && sp.vani.length) {
    // larghezza del vano: linea perpendicolare al muro dal centro del vano verso l'ambiente, numero lungo la linea
    w('; ---- larghezza dei vani', 'CLAYER', LAY.R);
    sp.vani.forEach(o => { const I = o.I, sg = o.side || 1, L = 0.60;
      if (I.obl) {   // muro obliquo: la linea esce perpendicolare al muro, il testo la segue (sempre leggibile)
        const m = (o.s0 + o.s1) / 2, txt = num(o.ap.l).toFixed(2) + (o.inc && !o.ap.l2p ? ' / ' + num(o.ap.l2).toFixed(2) : ''), h = I.t / 2;
        w('_.LINE', pt(apPt(I, m, sg * (o.ap.tipo === 'uscita' ? 0.5 : h))), pt(apPt(I, m, sg * (h + L))), '');
        let a = Math.atan2(I.n[1] * sg, I.n[0] * sg) * 180 / Math.PI; if (a > 90) a -= 180; if (a <= -90) a += 180;
        const ar = a * Math.PI / 180, up = [-Math.sin(ar), Math.cos(ar)], c = apPt(I, m, sg * (h + L / 2));
        w('_.TEXT', '_S', 'STUDIO', '_J', '_BC', pt([c[0] + up[0] * 0.05, c[1] + up[1] * 0.05]), '0.17', a.toFixed(2), txt); return; }
      const f = (I.H ? I.a.y : I.a.x) + (I.o || 0) + sg * I.t / 2, m = axC(I.a, I.H) + (o.s0 + o.s1) / 2;
      const P = (al, pp) => I.H ? [al, pp] : [pp, al], txt = num(o.ap.l).toFixed(2) + (o.inc && !o.ap.l2p ? ' / ' + num(o.ap.l2).toFixed(2) : '');
      // la porta-finestra ha già la sua linea al centro del vano (lunga 1, a cavallo del muro): si prosegue da dove finisce
      const f0 = o.ap.tipo === 'uscita' ? (I.H ? I.a.y : I.a.x) + (I.o || 0) + sg * 0.5 : f;
      w('_.LINE', pt(P(m, f0)), pt(P(m, f + sg * L)), '');
      if (I.H) w('_.TEXT', '_S', 'STUDIO', '_J', '_BC', pt([m - 0.05, f + sg * L / 2]), '0.17', '90', txt);
      else w('_.TEXT', '_S', 'STUDIO', '_J', '_BC', pt([f + sg * L / 2, m + 0.05]), '0.17', '0', txt); });
  }
  if ((R.opt.qInt || R.opt.qExt || sp.dims.length) && bb) {
    w('DIMSCALE', '1', 'DIMTXT', '0.17', 'DIMASZ', '0.13', 'DIMGAP', '0.09', 'DIMEXE', '0.18', 'DIMEXO', '0.06',
      'DIMBLK', '.', 'DIMSE1', '1', 'DIMSE2', '1', 'DIMTIH', '1', 'DIMTOH', '1', 'DIMTAD', '0',
      'DIMDEC', '2', 'DIMLUNIT', '2', 'DIMZIN', '0', 'DIMRND', '0', 'DIMDSEP', '.',
      'DIMCLRD', '1', 'DIMCLRE', '1', 'DIMCLRT', '2', 'DIMLWD', '5', 'DIMLWE', '5', 'DIMTXSTY', 'STUDIO',
      '_-DIMSTYLE', '_Save', 'STUDIO');
    const dim = (a, b, hv, loc, t) => t ? w('_.DIMLINEAR', pt(a), pt(b), '_T', t, hv, pt(loc)) : w('_.DIMLINEAR', pt(a), pt(b), hv, pt(loc));
    if (R.opt.qInt && sp.pcs.length) { w('; ---- quote parziali interne: lato per lato, tratti di muro tra spigoli e vani');
      sp.pcs.forEach(q => dim(q.a, q.b, q.H ? '_H' : '_V', q.loc)); }
    if (R.opt.qInt && sp.apcs.length) { w('; ---- muri obliqui: quote allineate lungo la faccia interna (tutta la faccia o i tratti tra spigoli e vani)');
      sp.apcs.forEach(q => w('_.DIMALIGNED', pt(q.a), pt(q.b), pt(q.loc))); }
    if (sp.dims.length) { w('; ---- quote libere (messe a mano nell\'app)');
      // se un estremo non e agganciato il disegno non segue la misura: si scrive il numero preso
      sp.dims.forEach(q => { if (q.dg) { const loc = [(q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2], t = !q.tied && q.meas > 0 ? q.meas.toFixed(2) : '';
          if (t) w('_.DIMALIGNED', pt(q.a), pt(q.b), '_T', t, pt(loc)); else w('_.DIMALIGNED', pt(q.a), pt(q.b), pt(loc)); return; }
        const pa = q.d.H ? q.a[1] + q.d.o : q.a[0] + q.d.o, loc = q.d.H ? [(q.a[0] + q.b[0]) / 2, pa] : [pa, (q.a[1] + q.b[1]) / 2];
        dim(q.a, q.b, q.d.H ? '_H' : '_V', loc, !q.tied && q.meas > 0 && Math.abs(q.len - q.meas) > 0.005 ? q.meas.toFixed(2) : ''); }); }
    if (R.opt.qExt) {
      dim([bb[0], bb[1]], [bb[2], bb[1]], '_H', [(bb[0] + bb[2]) / 2, bb[1] - 1.0]);
      dim([bb[0], bb[1]], [bb[0], bb[3]], '_V', [bb[0] - 1.0, (bb[1] + bb[3]) / 2]);
    }
  }
  w('; ---- chiusura: snap dello studio', '_.ZOOM', '_E', 'OSMODE', '1703', 'AUTOSNAP', '63', 'EXPERT', '0', '_.FILEDIA', '1');
  return out.join('\r\n') + '\r\n';
}

/* ================= salvataggio, annulla ================= */
let tSave;
/* ---- archivio: più rilievi nella memoria del browser ---- */
const AK = 'rilievo-archivio', RK = id => 'rilievo-r-' + id;
function arcIndex() { try { const a = JSON.parse(localStorage.getItem(AK) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function arcWriteIndex(a) { try { localStorage.setItem(AK, JSON.stringify(a)); } catch (e) {} }
function arcGet(id) { try { const d = JSON.parse(localStorage.getItem(RK(id)) || 'null'); return d && d.piani ? d : null; } catch (e) { return null; } }
function arcPut(r) {
  if (!r.id) r.id = uid();
  try { localStorage.setItem(RK(r.id), JSON.stringify(r)); }
  catch (e) { toast('Memoria del browser piena: esporta e elimina i rilievi vecchi dal menu.'); return false; }
  const a = arcIndex().filter(x => x.id !== r.id);
  a.unshift({id:r.id, nome:r.nome || '', indirizzo:r.indirizzo || '', data:r.data || '', mod:r.mod || new Date().toISOString(), unexp:!!r.unexp});
  arcWriteIndex(a); try { localStorage.setItem('rilievo-corrente', r.id); } catch (e) {}
  return true;
}
function arcDel(id) { fDelRil(id); try { localStorage.removeItem(RK(id)); } catch (e) {} arcWriteIndex(arcIndex().filter(x => x.id !== id)); }
function save(changed = true) {
  if (R.demo) return;
  if (changed) { R.mod = new Date().toISOString(); R.unexp = true; }
  updExpBadge();
  clearTimeout(tSave); tSave = setTimeout(() => arcPut(R), 250);
}
function load() {
  try { // il rilievo della versione precedente entra nell'archivio
    const old = localStorage.getItem('rilievo-schizzo');
    if (old) { const d = JSON.parse(old); if (d && d.piani && d.piani.length && !d.demo) { d.id = d.id || uid(); d.unexp = true; d.mod = new Date().toISOString(); arcPut(d); } localStorage.removeItem('rilievo-schizzo'); }
  } catch (e) {}
  let id = null; try { id = localStorage.getItem('rilievo-corrente'); } catch (e) {}
  return (id && arcGet(id)) || (arcIndex()[0] && arcGet(arcIndex()[0].id)) || null;
}
function updExpBadge() { const b = $('#bExp'); if (b) { b.classList.toggle('dirty', !!R.unexp && !R.demo); b.title = R.unexp && !R.demo ? 'Ci sono modifiche non ancora esportate' : ''; } const c = $('#curName'); if (c) c.textContent = tab === 'home' ? '' : tab === 'cfg' ? '· impostazioni' : R.demo ? '· esempio' : '· ' + (R.nome || 'senza nome'); }
function openRilievo(r) { clearTimeout(tSave); if (!R.demo) arcPut(R); R = r; ui.sel = null; ui.sezA = null; ui.undo = []; ui.redo = []; ui.fitted = false; vai('prj'); try { localStorage.setItem('rilievo-corrente', r.id); } catch (e) {} }
const quando = iso => { if (!iso) return ''; const d = new Date(iso); return d.toLocaleDateString('it-IT') + ' ' + d.toLocaleTimeString('it-IT', {hour:'2-digit', minute:'2-digit'}); };
window.addEventListener('beforeunload', e => { clearTimeout(tSave); if (!R.demo) arcPut(R); if (R.unexp && !R.demo) { e.preventDefault(); e.returnValue = ''; } });
function undemo() { if (R.demo) { R.demo = false; R.id = uid(); R.nome = R.nome === 'Esempio' ? 'Esempio (modificato)' : R.nome; } }
function pushUndo() { const s = JSON.stringify(piano()); ui.prioMsg = null; ui.redo = []; if (ui.undo[ui.undo.length - 1] !== s) ui.undo.push(s); if (ui.undo.length > 60) ui.undo.shift(); undemo(); }
function undo() { const cur = JSON.stringify(piano()); let s = ui.undo.pop(); while (s === cur && ui.undo.length) s = ui.undo.pop(); if (!s || s === cur) { toast('Niente da annullare.'); return; } (ui.redo = ui.redo || []).push(cur); R.piani[R.cur] = JSON.parse(s); ui.sel = null; ui.prioMsg = null; update(true); }
function redo() { const cur = JSON.stringify(piano()); let s = (ui.redo || []).pop(); while (s === cur && ui.redo.length) s = ui.redo.pop(); if (!s || s === cur) { toast('Niente da ripetere.'); return; } if (ui.undo[ui.undo.length - 1] !== cur) ui.undo.push(cur); R.piani[R.cur] = JSON.parse(s); ui.sel = null; update(true); }
function download(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type}));
  a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const fileBase = () => (ascii(R.nome) || 'rilievo').replace(/[^A-Za-z0-9_-]+/g, '_');
let tToast;
function toast(t) { const el = $('#toast'); if (!el || ui.zitto) return; el.textContent = t; el.style.opacity = 1; clearTimeout(tToast); tToast = setTimeout(() => el.style.opacity = 0, 3500); }

/* ================= ciclo di aggiornamento ================= */
function recompute() {
  const pl = piano(); undoDm(pl); fixCapGlue(pl); fixJuncGlue(pl); joinEnds(pl); cleanTiny(pl); trimStubs(pl); attachEnds(pl); fixJuncGlue(pl); mergeNearNodes(pl); trimStubs(pl); mergeCollinear(pl); migrate(pl);
  // quali facce sono esterne si sa solo dopo il disegno: si ricalcola finché l'elenco non cambia più
  let ext = new Set(((G && G.runs) || []).filter(r => r.ext).map(r => r.key));
  const resnap = () => (pl.dims || []).forEach(d => { if (!d.dg) return; [d.a, d.b].forEach(e => { const n = e.n && pl.nodes.find(k => k.id === e.n); if (!n) return; const x = n.x + (e.dx || 0), y = n.y + (e.dy || 0);
    let best = null, bd = 0.06; (G.walls || []).forEach(wl => wl.pts.forEach(q => { const dd = Math.hypot(q[0] - x, q[1] - y); if (dd < bd) { bd = dd; best = q; } })); if (best) { e.dx = r4(best[0] - n.x); e.dy = r4(best[1] - n.y); } }); });
  const oc = () => [...((G && G.oblCorr) || new Map())].map(([k, v]) => k + v.toFixed(4)).join() + (pl.dims || []).filter(d => d.dg).map(d => [d.a.dx, d.a.dy, d.b.dx, d.b.dy].join()).join()
    + pl.walls.filter(w => isObl(w) && String(w.rient || '').trim()).map(w => { const F = G && G.oblFace && G.oblFace.get(w.id); return F ? F.fd.map(v => v.toFixed(4)).join() : ''; }).join()
    + (pl.walls.some(isObl) ? pl.nodes.map(n => n.x.toFixed(4) + ',' + n.y.toFixed(4)).join(';') : '');   // con un muro obliquo gli estremi delle facce dipendono da dove stanno i nodi: si ripete finché non si fermano
  for (let k = 0; k < 6; k++) {
    const oc0 = oc(); undoDm(pl); solveLibero(pl, ext); applyDm(pl); placeAps(pl); G = geometry(pl); resnap();
    const ne = new Set(G.runs.filter(r => r.ext).map(r => r.key)), oblOk = !(pl.walls.some(isObl) || (pl.dims || []).some(d => d.dg && num(d.v) > 0)) || oc() === oc0;
    if (ne.size === ext.size && [...ne].every(x => ext.has(x)) && oblOk) break;
    ext = ne;
  }
  const RK = new Map((G.runs || []).map(r => [r.key, r])), st0 = JSON.stringify((pl.stairs || []).map(st => [st.x, st.y]));
  (pl.stairs || []).forEach(st => ['x', 'y'].forEach(k => { const a = st.anc && st.anc[k]; if (!a || !a.m) return; const r = RK.get(a.m.k);
    if (!r) { delete a.m; return; } const v = num(a.m.v); a.n = a.m.side === 'a' ? r.p : r.q; a.e = a.m.side === 'a' ? 'min' : 'max'; a.d = r4(a.m.side === 'a' ? r.eA + v : -(r.eB + v)); }));
  (pl.stairs || []).forEach(st => { if (!applyAnchor(pl, st) || !st.anc) anchorStair(pl, st); });
  if (JSON.stringify((pl.stairs || []).map(st => [st.x, st.y])) !== st0) G = geometry(pl);
  (pl.pil || []).forEach(p => { pilAgg(pl, p); if (!applyAnchor(pl, p) || !p.anc) anchorStair(pl, p); });
  if (syncVarchi(pl)) { placeAps(pl); G = geometry(pl); }
  G.warns.push(...(ui.varcoWarn || []));
  DMSKIP.forEach(id => G.warns.push({w:id, t:'Spostamento di lato non applicato a questo muro.'}));
  pl.walls.filter(w => w.dma && num(w.dm)).forEach(w => G.warns.push({w:w.id, t:`Dente di ${f2(Math.abs(num(w.dm)))} m creato da solo (${tipoNome(w)}) perché la misura che hai scritto non tornava con il disegno.${Math.abs(num(w.dm)) > DENTE_GRANDE + 1e-6 ? ' È un dente grande: ricontrolla la misura.' : ''} Sparisce se togli la misura.`}));
  syncRooms(pl, G);
  // vano scala al piano di arrivo: è un foro nel solaio
  G.comps.forEach(c => { c.foro = 0; c.pil = 0; });
  // dai m² si toglie la parte di ogni pilastro che sta dentro l'ambiente (non quella annegata nel muro)
  const anello = q => Math.abs(q.reduce((t, a, i) => { const b = q[(i + 1) % q.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
  (pl.pil || []).forEach(p => { const P = pilRing(p), bp = pilBox(p); G.comps.forEach(c => { const bb = c.bbox; if (!c.room || bb[0] >= bp[2] || bb[2] <= bp[0] || bb[1] >= bp[3] || bb[3] <= bp[1]) return;
    (c.ring ? [c.ring] : c.rects.map(q => [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]])).forEach(R0 => window.polygonClipping.intersection([P], [R0]).forEach(poly => poly.forEach((q, i) => { c.pil += (i ? -1 : 1) * anello(q); }))); }); });
  (pl.stairs || []).filter(st => st.dir === 'scende' || st.dir === 'inter').forEach(st => { const P = stairPrims(st), c = G.compAt(P.center[0], P.center[1]); if (c >= 0) G.comps[c].foro += Math.min(P.area, G.comps[c].area); });
  // vano dell'ascensore: non è superficie calpestabile, a tutti i piani
  (pl.stairs || []).forEach(st => { const P = stairPrims(st); if (!P.lift) return; const c = G.compAt(P.center[0], P.center[1]);
    if (c >= 0) G.comps[c].foro = Math.min(G.comps[c].area, G.comps[c].foro + P.lift.area); });
}
function update(editor) { recompute(); draw(); if (editor) renderSide(); else renderMsgs(); updInfo(); save(); }

/* ================= interfaccia ================= */
/* pagine: home (menu) > prj (rilievo), nuovo, cfg > pianta, calc, foto, set. GENITORE = dove porta «indietro» */
const GENITORE = {prj:'home', nuovo:'home', cfg:'home', pianta:'prj', calc:'prj', foto:'prj', set:'prj', sez:'prj'};
const livPag = t => { let n = 0; while (GENITORE[t]) { t = GENITORE[t]; n++; } return n; };
// una voce di cronologia per livello: così il tasto «indietro» di Android risale di una pagina invece di chiudere l'app
function storia() { if (ui.perScheda) return; try { let n = (history.state && history.state.liv) || 0; while (n < livPag(tab)) history.pushState({liv:++n}, ''); } catch (e) {} }
function lascia(a) {
  if (ui.full) setFull(false); closeInline(true); closeFly(); document.querySelectorAll('dialog[open]').forEach(d => d.close()); if (ui.fview) closeFoto();
  // «Nuovo» abbandonato senza scrivere né disegnare niente: non resta un rilievo vuoto nell'elenco
  if (tab === 'nuovo' && a === 'home' && ui.nuovo && ui.nuovo.id === R.id && firmaRil(R) === ui.nuovo.firma) { clearTimeout(tSave); arcDel(R.id); R = load() || demo(); ui.fotos = null; }
  clearTimeout(tSave); if (!R.demo) arcPut(R);   // il menu e la pagina del rilievo leggono quello che è salvato
  ui.sel = null;
}
const firmaRil = r => JSON.stringify(Object.assign({}, r, {mod:0}));
function vai(t) { lascia(t); tab = t; render(); window.scrollTo(0, 0); }
function indietro() {
  if (!GENITORE[tab]) return;
  if (history.state && history.state.liv === livPag(tab)) history.back(); else vai(GENITORE[tab]);
}
window.addEventListener('popstate', e => { const liv = (e.state && e.state.liv) || 0; let t = tab; while (livPag(t) > liv) t = GENITORE[t]; if (t !== tab) vai(t); });
// colori scelti nelle impostazioni (restano finché non si cambiano): valgono ovunque tranne che nel disegno, che segue il tablet
const temaScelto = () => { try { return localStorage.getItem('rilievo-tema') || 'auto'; } catch (e) { return 'auto'; } };
function applicaTema() { const t = temaScelto(); if (tab !== 'pianta' && t !== 'auto') document.documentElement.dataset.tema = t; else delete document.documentElement.dataset.tema; }
// opzioni dello script e limiti dei controlli cambiati nell'ingranaggio: valgono per tutti i rilievi
const defApp = () => { try { return JSON.parse(localStorage.getItem('rilievo-def') || '{}') || {}; } catch (e) { return {}; } };
function applicaDef(r) { const d = defApp(); Object.assign(r.opt, d.opt || {}); ['rai', 'hA', 'hC', 'pedInt'].forEach(k => { if (k in d) r[k] = d[k]; }); }
function setDef(k, v, opz) { const d = defApp(); if (opz) (d.opt = d.opt || {})[k] = v; else d[k] = v; try { localStorage.setItem('rilievo-def', JSON.stringify(d)); } catch (e) {} applicaDef(R); }
function render() {
  if (R.opt && R.opt.vani === undefined) R.opt.vani = true;
  if (R.incP === undefined) R.incP = '0,15';
  applicaDef(R);
  recompute();
  applicaTema(); storia();
  const bb = $('#bBack'); bb.hidden = !GENITORE[tab]; bb.textContent = GENITORE[tab] === 'home' ? '‹ Menu' : '‹ Rilievo';
  const banner = R.demo && tab !== 'home' && tab !== 'cfg' ? `<div class="banner"><b>Rilievo di esempio</b> con misure inventate (una non torna apposta, per vedere il controllo). Per cominciare il tuo torna al menu e premi «Nuovo rilievo».</div>` : '';
  if (tab === 'pianta') {
    $('#main').innerHTML = banner + `<div class="cols"><div class="card cvcard">
      <div class="tbar">
        <div class="tcl"><button class="tb sm" id="bUndo"><svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg><span>Annulla</span></button><button class="tb sm" id="bRedo"><svg viewBox="0 0 24 24"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg><span>Ripeti</span></button></div>
        <div class="tcl tmain"><div class="tg" data-g="sel"><button class="tb" data-fly="sel" data-auto="1"><svg viewBox="0 0 24 24"><path d="M6 3l12 9-6 1 3.5 7-2.5 1-3.5-7L5 18z"/></svg><span>Seleziona</span><i class="car"></i></button><div class="tfly"><button class="tb" data-mode="select"><svg viewBox="0 0 24 24"><path d="M6 3l12 9-6 1 3.5 7-2.5 1-3.5-7L5 18z"/></svg><span>Seleziona</span></button><button class="tb" data-win="1" title="Tocca un angolo e poi quello opposto (anche dentro gli ambienti)"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="1" stroke-dasharray="3 2.5"/><path d="M14 13l6 6M14 13h4M14 13v4"/></svg><span>Rettangolo</span></button><button class="tb" data-mode="pan"><svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg><span>Sposta vista</span></button></div></div><div class="tg" data-g="muri"><button class="tb" data-fly="muri" data-auto="1"><svg viewBox="0 0 24 24"><path d="M3 8h18M3 16h18" stroke-width="2.2"/><path d="M6 8l-3 4M11 8l-6 8M16 8l-6 8M21 8l-6 8M21 13l-2 3" stroke-width="1.2"/></svg><span>Muri</span><i class="car"></i></button><div class="tfly"><button class="tb" data-mode="draw" data-tw="P"><svg viewBox="0 0 24 24"><path d="M3 8h18M3 16h18" stroke-width="2.2"/><path d="M6 8l-3 4M11 8l-6 8M16 8l-6 8M21 8l-6 8M21 13l-2 3" stroke-width="1.2"/></svg><span>Perimetrali</span></button><button class="tb" data-mode="draw" data-tw="T"><svg viewBox="0 0 24 24"><path d="M3 10h18M3 14h18" stroke-width="1.9"/></svg><span>Tramezzi</span></button><button class="tb" data-mode="draw" data-tw="W" title="Ringhiera: rossa, sottile, con altezza"><svg viewBox="0 0 24 24"><path d="M3 12h18" stroke-width="1.2"/><path d="M5 8v8M9 8v8M13 8v8M17 8v8M21 8v8" stroke-width="1.2"/></svg><span>Ringhiere</span></button><button class="tb" data-mode="draw" data-tw="S" title="Superficie esterna: si disegna come un muro (linea gialla sottile). Quando si chiude, scegli la destinazione (marciapiede, terrazzo…) e escono i m²"><svg viewBox="0 0 24 24"><path d="M4 18V7l8-3 8 5v9z" stroke-dasharray="3 2"/></svg><span>Superficie</span></button><button class="tb" data-pil="1" title="Pilastro pieno: tocca, trascina e solleva per posarlo"><svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" fill="currentColor"/></svg><span>Pilastro</span></button></div></div><button class="tb" data-cat="porte" title="Porte: si apre a destra il pannello con i tipi"><svg viewBox="0 0 24 24"><path d="M2 18h4M18 18h4" stroke-width="2.2"/><path d="M6 18V6M6 6a12 12 0 0 1 12 12"/></svg><span>Porte</span></button><button class="tb" data-cat="finestre" title="Finestre: si apre a destra il pannello con i tipi"><svg viewBox="0 0 24 24"><path d="M3 8h4M17 8h4M3 16h4M17 16h4" stroke-width="2.2"/><path d="M7 8v8M17 8v8M7 11h10M7 13h10"/></svg><span>Finestre</span></button><button class="tb" data-cat="scale" title="Scale e ascensore: si apre a destra il pannello con i tipi"><svg viewBox="0 0 24 24"><path d="M4 20h4v-4h4v-4h4V8h4V4"/><path d="M4 20V16M8 16v-4M12 12V8M16 8V4" stroke-width="1"/></svg><span>Scala</span></button><div class="tg" data-g="quota"><button class="tb" data-fly="quota" data-auto="1" title="Quote: quota libera o diagonale"><svg viewBox="0 0 24 24"><path d="M4 7v10M20 7v10M4 12h16M4 12l3-2.5M4 12l3 2.5M20 12l-3-2.5M20 12l-3 2.5"/></svg><span>Quota</span><i class="car"></i></button><div class="tfly"><button class="tb" data-dim="1" title="Quota libera: tocca due fili e scrivi la misura"><svg viewBox="0 0 24 24"><path d="M4 7v10M20 7v10M4 12h16M4 12l3-2.5M4 12l3 2.5M20 12l-3-2.5M20 12l-3 2.5"/></svg><span>Quota</span></button><button class="tb" data-diag="1" title="Diagonale: tocca due spigoli di una stanza e scrivi la misura (fuori squadra, trilaterazione)"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="1" stroke-width="1.3"/><path d="M5 18L19 6" stroke-dasharray="2.5 2"/><circle cx="5" cy="18" r="1.6"/><circle cx="19" cy="6" r="1.6"/></svg><span>Diagonale</span></button><button class="tb" data-mode="sez" title="Sezione: tocca due punti sulla pianta, la freccia dice da che parte si guarda"><svg viewBox="0 0 24 24"><path d="M3 15h18" stroke-dasharray="4 2 1 2"/><path d="M6 15V6M6 6l-2.5 3M6 6l2.5 3M18 15V6M18 6l-2.5 3M18 6l2.5 3"/></svg><span>Sezione</span></button></div></div><button class="tb" data-guide="1" title="Misura guidata: ti porta da un tratto da misurare al successivo, stanza per stanza"><svg viewBox="0 0 24 24"><path d="M3 17h12M3 17v-3M15 17v-3M7 17v-2M11 17v-2"/><path d="M14 7h7M18 4l3 3-3 3"/></svg><span>Prossima</span></button><div class="tg" data-g="note"><button class="tb" data-fly="note" data-auto="1"><svg viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5z"/><path d="M8 11h8M8 15h5"/></svg><span>Note</span><i class="car"></i></button><div class="tfly"><button class="tb" data-mode="ink" title="Scrivi o disegna a mano libera con la penna (due dita: zoom e spostamento)"><svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/><path d="M3 21c3-1 5 1 8 0" stroke-width="1.3"/></svg><span>A mano</span></button><button class="tb" data-mode="text" title="Nota scritta con la tastiera"><svg viewBox="0 0 24 24"><path d="M5 6V4h14v2M12 4v16M9 20h6"/></svg><span>Testo</span></button><button class="tb" data-mode="gomma" title="Passa sopra ai tratti a mano per cancellarli"><svg viewBox="0 0 24 24"><path d="M8 20h12"/><path d="M5 15l9-9 5 5-8 8H8z"/><path d="M10 10l5 5"/></svg><span>Gomma</span></button></div></div><div class="tg" data-g="disegno"><button class="tb" data-fly="disegno" data-auto="1"><svg viewBox="0 0 24 24"><path d="M3 21l7-7"/><path d="M14 3l7 7-9 9-3-1-1-3z"/><path d="M3 9h6M6 6v6" stroke-width="1.4"/></svg><span>Disegno</span><i class="car"></i></button><div class="tfly"><button class="tb" data-mode="linea" title="Linea dritta: si aggancia a spigoli, estremi e incroci; poi scrivi la lunghezza"><svg viewBox="0 0 24 24"><path d="M4 20L20 4"/><circle cx="4" cy="20" r="1.8"/><circle cx="20" cy="4" r="1.8"/></svg><span>Linea</span></button><button class="tb" data-mode="costr" title="Linea di costruzione (proiezioni): tratteggiata, solo per agganciarsi, non va nello script"><svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20" stroke-dasharray="2.5 2"/></svg><span>Costruzione</span></button><button class="tb" data-mode="paral" title="Parallela a distanza: tocchi una linea, poi il lato dove va, e scrivi la distanza"><svg viewBox="0 0 24 24"><path d="M3 18h18M3 8h18" /><path d="M12 17v-8M10 11l2-2 2 2M10 15l2 2 2-2" stroke-width="1.4"/></svg><span>Parallela</span></button><button class="tb" data-mode="taglia" title="Taglia: tocchi il pezzo di linea da togliere, fra due incroci o fra un incrocio e la fine"><svg viewBox="0 0 24 24"><path d="M3 12h7M14 12h7" /><path d="M12 4v16" stroke-width="1.4"/><path d="M8 9l3 3-3 3" stroke-width="1.3"/></svg><span>Taglia</span></button><button class="tb" data-mode="estendi" title="Estendi: tocchi una linea vicino alla fine da allungare; arriva fino alla prima linea che incontra"><svg viewBox="0 0 24 24"><path d="M3 12h9" /><path d="M12 12h6" stroke-dasharray="2 2"/><path d="M20 4v16" stroke-width="1.4"/><path d="M15 9l3 3-3 3" stroke-width="1.3"/></svg><span>Estendi</span></button><button class="tb" data-csvis="1" title="Mostra o nascondi le linee di costruzione"><svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span>Vedi costr.</span></button></div></div><button class="tb" data-foto="1" title="Tocca dove ti trovi e scatta"><svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><span>Foto</span></button><button class="tb" data-nord="1"><svg viewBox="0 0 24 24"><path d="M12 2l5 18-5-4-5 4z"/><path d="M12 2v14"/></svg><span>Nord</span></button><button class="tb" data-bg="1" title="Planimetria di sfondo da ricalcare (JPEG)"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/></svg><span>Sfondo</span></button></div>
        <div class="tcl"><button class="tb sm" id="bFit"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><rect x="8" y="8" width="8" height="8" rx="1"/></svg><span>Adatta</span></button><span class="tsep"></span>${tastoGrafica()}<button class="tb sm" data-cat="layer" title="Layer: accendi, spegni e blocca"><svg viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5M3 16.5l9 5 9-5" stroke-width="1.4"/></svg><span>Layer</span></button><button class="tb sm" id="bFull">${ui.full ? '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg><span>Esci</span>' : '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span>Schermo</span>'}</button></div>
      </div>
      <div id="cv"><svg id="svg"></svg>${tastoPiani()}${tastoZoom()}<div id="appan" hidden></div><div id="vrot"><button id="bRotL" title="Ruota la vista di 90° in senso antiorario"><svg viewBox="0 0 24 24"><path d="M9 4.5A8 8 0 1 0 19.5 9"/><path d="M9 1.5v4.2h4.2" transform="rotate(-15 9 4.5)"/></svg></button><button id="bRot0" title="Rotazione della vista: tocca per tornare a 0°">0°</button><button id="bRotR" title="Ruota la vista di 90° in senso orario"><svg viewBox="0 0 24 24"><path d="M15 4.5A8 8 0 1 1 4.5 9"/><path d="M15 1.5v4.2h-4.2" transform="rotate(15 15 4.5)"/></svg></button></div><button id="bPamb" title="Pannello dell'ambiente: acceso o spento"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></svg></button><div id="empty"></div></div>
      <div class="legend"><span><i style="border-color:var(--wP)"></i>perimetrali</span><span><i style="border-color:var(--wI)"></i>tramezzi</span><span><i style="border-color:var(--wR)"></i>infissi</span><span><i style="border-color:var(--mut);border-top-style:dashed"></i>vano porta (solo qui)</span><span>▭ casella vuota: lato da misurare (toccala per scrivere)</span><span>numero grigio: ricavato dalle tue misure</span><span>sui lati con vani: parziali tra spigoli e vani; il totale lo metti tu con «Quota»</span><span><em style="color:var(--mut)">corsivo grigio</em>: larghezza proposta, da misurare</span><span style="color:var(--bad)">in rosso: misura che non torna</span></div>
      <div id="fstrip"></div>
    </div><div id="sidecol"><button id="bCloseSide" class="sm" style="margin-bottom:6px;background:var(--card)">Chiudi pannello ✕</button><div class="card" id="side"></div><div class="card" id="msgs"></div></div></div>`;
    sizeCanvas(); bindCanvas(); if (!ui.fitted) { fit(); ui.fitted = true; }
    draw(); renderSide(); updTools(); showMore();
  } else if (tab === 'calc') $('#main').innerHTML = banner + tastoPiani() + renderCalc();
  else if (tab === 'foto') { $('#main').innerHTML = banner + tastoPiani() + '<div id="fotoTab"></div>'; renderFotoTab(); }
  else if (tab === 'sez') { $('#main').innerHTML = banner + renderSez(); sezBind(); }
  else if (tab === 'home') $('#main').innerHTML = renderHome();
  else if (tab === 'prj') { $('#main').innerHTML = banner + renderPrj(); prjFoto(); }
  else if (tab === 'nuovo') $('#main').innerHTML = renderNuovo();
  else if (tab === 'cfg') $('#main').innerHTML = renderCfg();
  else $('#main').innerHTML = banner + datiRilievo();
  updExpBadge();
  loadFotos();
}
// pannello Porte / Finestre a destra della tavola (come ArcSite): resta aperto finché non lo chiudi o non scegli un altro strumento
const AP_ICO = {
  porta:'<path d="M2 28h8M30 28h8" stroke-width="3"/><path d="M10 28V8"/><path d="M10 8a20 20 0 0 1 20 20" stroke-width="1"/>',
  'porta:2a':'<path d="M2 28h8M30 28h8" stroke-width="3"/><path d="M10 28V18M30 28V18"/><path d="M10 18a10 10 0 0 1 10 10M30 18a10 10 0 0 0-10 10" stroke-width="1"/>',
  'porta:am':'<path d="M2 28h8M30 28h8" stroke-width="3"/><path d="M10 28V14.7M30 28v-6.7"/><path d="M10 14.7a13.3 13.3 0 0 1 13.3 13.3M30 21.3a6.7 6.7 0 0 0-6.7 6.7" stroke-width="1"/>',
  'porta:sce':'<path d="M2 28h8M30 28h8" stroke-width="3"/><rect x="7" y="23.5" width="26" height="2.5"/><path d="M20 17h-9M14 14.5L11 17l3 2.5" stroke-width="1.2"/>',
  'porta:sco':'<path d="M2 23h16M2 31h16M32 23h6M32 31h6M18 23v8M32 23v8" stroke-width="1.6"/><path d="M3 26h15v2H3z" stroke-dasharray="2.2 1.6" stroke-width="1.1"/><path d="M30 17h-9M24 14.5L21 17l3 2.5" stroke-width="1.2"/>',
  'porta:strom':'<path d="M2 12h6M2 28h10M32 12h6M28 28h10" stroke-width="2.4"/><path d="M8 12l4 10v6M32 12l-4 10v6M8 12h24" stroke-width="1.1"/><path d="M12 28v-6a8 8 0 0 1 8 8" stroke-width="1.1"/>',
  'porta:lib':'<path d="M2 28h8M30 28h8" stroke-width="3"/><path d="M10 28l5-9 5 9 5-9 5 9"/>',
  ingresso:'<path d="M2 16h8M30 16h8" stroke-width="3"/><path d="M10 16h20" stroke-width="2.2"/><path d="M17 31h6l-3-5z"/>',
  varco:'<path d="M2 14h8M2 26h8M30 14h8M30 26h8" stroke-width="2.4"/><path d="M10 14h20M10 26h20" stroke-dasharray="2.5 2" stroke-width="1"/>',
  finestra:'<path d="M2 14h8M2 26h8M30 14h8M30 26h8" stroke-width="2.4"/><path d="M10 14v12M30 14v12M10 14h20M10 26h20M10 18.5h20M10 21.5h20" stroke-width="1.1"/>',
  uscita:'<path d="M2 14h8M2 26h8M30 14h8M30 26h8" stroke-width="2.4"/><path d="M10 14v12M30 14v12M10 26h20M10 18.5h20M10 21.5h20M20 8v24" stroke-width="1.1"/>',
  incassata:'<path d="M2 12h6M2 28h10M32 12h6M28 28h10" stroke-width="2.4"/><path d="M8 12v8h4v8M32 12v8h-4v8M8 12h24M12 22h16M12 25h16" stroke-width="1.1"/>',
  strombata:'<path d="M2 12h6M2 28h10M32 12h6M28 28h10" stroke-width="2.4"/><path d="M8 12l4 10v6M32 12l-4 10v6M8 12h24M12 22h16M12 25h16" stroke-width="1.1"/>'};
const SC_ICO = {
  'sc:dritta':'<rect x="13" y="4" width="14" height="32" rx="1"/><path d="M13 9h14M13 14h14M13 19h14M13 24h14M13 29h14"/><path d="M20 33V7M17 10l3-3 3 3" stroke-width="1.1"/>',
  'sc:L':'<path d="M6 6h12v16h16v12H6z"/><path d="M6 10h12M6 14h12M6 18h12M22 22v12M26 22v12M30 22v12"/><path d="M12 8v20h18M27 25l3 3-3 3" stroke-width="1.1"/>',
  'sc:U':'<rect x="6" y="5" width="28" height="30" rx="1"/><path d="M20 15v20M6 19h14M6 24h14M6 29h14M20 19h14M20 24h14M20 29h14M6 15h28"/><path d="M13 33V10h14v23" stroke-width="1.1"/>',
  'sc:asc':'<rect x="4" y="4" width="32" height="32" rx="1"/><rect x="13" y="13" width="14" height="14" fill="currentColor" fill-opacity=".18"/><path d="M15 15l10 10M25 15l-10 10" stroke-width="1"/><path d="M4 10h9M4 16h9M4 22h9M10 4v9M16 4v9M22 4v9M28 4v9M27 10h9M27 16h9M27 22h9" stroke-width="1"/><path d="M8.5 30V8.5h23V30" stroke-width="1.1"/>',
  'sc:lift':'<path d="M6 6h28v28H24v-3h7V9H9v22h7v3H6z" fill="currentColor" fill-opacity=".25"/><rect x="11" y="11" width="18" height="17"/><path d="M11 11l18 17M29 11L11 28M16 32.5h8" stroke-width="1"/>',
  'sc:chiocciola':'<circle cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="2.5"/><path d="M20 5v12.5M30.6 9.4l-8.8 8.8M35 20H22.5M30.6 30.6l-8.8-8.8M20 35V22.5"/>'};
const PAN = {layer:{t:'Layer'}, porte:{t:'Porte'}, finestre:{t:'Finestre'}, scale:{t:'Scale e ascensore', items:['sc:dritta', 'sc:L', 'sc:U', 'sc:chiocciola', 'sc:asc', 'sc:lift'],
  hint:'Scegli il tipo, poi tocca dentro il vano e trascina; solleva per posarla. Tipo, verso e misure si cambiano dopo toccandola con «Seleziona».'}};
const panItems = cat => PAN[cat] && PAN[cat].items ? PAN[cat].items : Object.keys(AP_KIND).filter(k => AP_KIND[k].cat === cat);
const panOn = k => k.startsWith('sc:') ? 'sc:' + ui.placeSc === k : ui.place === k;
const AP_SHORT = {porta:'Battente', 'porta:2a':'Doppia anta', 'porta:am':'Anta e mezza', 'porta:sce':'Scorrevole esterna', 'porta:sco':'A scomparsa', 'porta:lib':'A libro', 'porta:strom':'Strombata', ingresso:'Ingresso', varco:'Varco', 'sc:dritta':'Dritta', 'sc:L':'A L', 'sc:U':'A U', 'sc:chiocciola':'A chiocciola', 'sc:asc':'Attorno all\'ascensore', 'sc:lift':'Ascensore',
  finestra:'Finestra', uscita:'Porta-finestra', incassata:'Incassata a scalino', strombata:'Incassata strombata'};
const LY_EYE = on => `<svg viewBox="0 0 24 24">${on ? '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' : '<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.6C3.7 8.4 2 12 2 12s3.5 6.5 10 6.5c1.6 0 3-.4 4.2-1"/>'}</svg>`;
const LY_LK = on => `<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="${on ? 'M8 11V7a4 4 0 0 1 8 0v4' : 'M8 11V7a4 4 0 0 1 7.5-2'}"/></svg>`;
function layPanHtml() {
  return `<div class="aph"><span>Layer</span><button data-apx="1" title="Chiudi">✕</button></div>${LAYS.map(([id, n]) => { const off = lOff(id), lk = lLk(id);
    return `<div class="lyr${off ? ' off' : ''}"><span class="lyn">${esc(n)}</span><button class="lyb${off ? '' : ' on'}" data-lyv="${id}" title="${off ? 'Accendi' : 'Spegni'}">${LY_EYE(!off)}</button>${id === 'N' || id === 'G' ? '<span class="lyb"></span>' : `<button class="lyb${lk ? ' lk' : ''}" data-lyl="${id}" title="${lk ? 'Sblocca' : 'Blocca'}">${LY_LK(lk)}</button>`}</div>`; }).join('')}
    ${sagPanHtml()}
    <div style="display:flex;gap:4px;margin-top:6px"><button class="sm" data-lyall="on" style="flex:1">Accendi tutti</button><button class="sm" data-lyall="free" style="flex:1">Sblocca tutti</button></div>
    <div class="aphint">Spento: non si vede e non si tocca. Bloccato: si vede e le linee ci si agganciano, ma non si seleziona né si sposta. Lo script AutoCAD li ha sempre tutti.</div>`; }
function apPanHtml(cat) {
  if (cat === 'layer') return layPanHtml();
  return `<div class="aph"><span>${PAN[cat].t}</span><button data-apx="1" title="Chiudi">✕</button></div><div class="apl">${panItems(cat)
    .map(k => `<button class="api${panOn(k) ? ' on' : ''}" data-ap="${k}" title="${esc(AP_KIND[k] ? AP_KIND[k].lab : k === 'sc:lift' ? 'Ascensore' : 'Scala ' + AP_SHORT[k].toLowerCase())}"><svg viewBox="0 0 40 40">${AP_ICO[k] || SC_ICO[k] || ''}</svg><span>${AP_SHORT[k]}</span></button>`).join('')}</div>
    <div class="aphint">${PAN[cat].hint || 'Scegli il tipo, poi appoggia la penna sul muro e trascina. Il pannello resta aperto: puoi posarne altre.'}</div>`; }
function updApPan() { const pan = $('#appan'); if (!pan) return; if (!PAN[ui.apCat]) { pan.hidden = true; pan.innerHTML = ''; } else { pan.hidden = false; pan.innerHTML = apPanHtml(ui.apCat); }
  document.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('on', b.dataset.cat === ui.apCat)); }
function updTools() {
  updApPan();
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === ui.mode));
  document.querySelectorAll('[data-nt]').forEach(b => b.classList.toggle('on', b.dataset.nt === ui.newType));
  document.querySelectorAll('[data-ap]').forEach(b => b.classList.toggle('on', b.dataset.ap === ui.place));
  document.querySelectorAll('[data-sc]').forEach(b => b.classList.toggle('on', !!ui.placeSc && ui.placeSc !== 'pil'));
  document.querySelectorAll('[data-pil]').forEach(b => b.classList.toggle('on', ui.placeSc === 'pil'));
  document.querySelectorAll('[data-foto]').forEach(b => b.classList.toggle('on', !!ui.placeFoto));
  document.querySelectorAll('[data-nord]').forEach(b => b.classList.toggle('on', !!ui.placeNord));
  document.querySelectorAll('[data-dim]').forEach(b => b.classList.toggle('on', ui.placeDim === true));
  document.querySelectorAll('[data-diag]').forEach(b => b.classList.toggle('on', ui.placeDim === 'diag'));
  document.querySelectorAll('[data-csvis]').forEach(b => { const sp = b.querySelector('span'); if (sp) sp.textContent = csHidden() ? 'Mostra costr.' : 'Nascondi costr.'; });
  document.querySelectorAll('[data-win]').forEach(b => b.classList.toggle('on', !!ui.winArm));
  document.querySelectorAll('[data-bg]').forEach(b => b.classList.toggle('on', !!(ui.sel && ui.sel.k === 'bg')));
  if (ui.winArm || ui.placeSc === 'pil') document.querySelectorAll('[data-mode]').forEach(b => b.classList.remove('on'));
  const busy = ui.place || ui.placeSc || ui.placeDim || ui.placeFoto || ui.placeNord || ui.winArm || (ui.sel && ui.sel.k === 'bg');
  if (ui.incl && !ui.incl.done && (busy || (ui.mode !== 'select' && ui.mode !== 'pan'))) { ui.incl = null; draw(); renderSide(); }
  document.querySelectorAll('[data-tw]').forEach(b => b.classList.toggle('on', ui.mode === 'draw' && !busy && b.dataset.tw === ui.newType));
  if (busy) document.querySelectorAll('[data-mode="select"],[data-mode="pan"],[data-mode="text"],[data-mode="ink"],[data-mode="gomma"],[data-mode="linea"],[data-mode="costr"],[data-mode="paral"],[data-mode="taglia"],[data-mode="estendi"]').forEach(b => b.classList.remove('on'));
  // pulsante del gruppo: mostra il comando scelto (o l'ultimo usato) ed è acceso se un suo comando è attivo
  document.querySelectorAll('.tg').forEach(g => { const m = g.querySelector('[data-fly]'), on = g.querySelector('.tfly .on');
    ui.flyLast = ui.flyLast || {}; if (on && !on.dataset.pil) ui.flyLast[g.dataset.g] = on;
    const show = on || ui.flyLast[g.dataset.g];
    if (!m.dataset.orig) m.dataset.orig = m.innerHTML;
    if (show && (g.dataset.g !== 'ap' || on)) { m.querySelector('svg').outerHTML = show.querySelector('svg').outerHTML; m.querySelector('span').textContent = show.querySelector('span').textContent; }
    else m.innerHTML = m.dataset.orig;
    m.classList.toggle('on', !!on); });
}
function closeFly(except) { document.querySelectorAll('.tg.open').forEach(g => { if (g !== except) g.classList.remove('open'); }); }
document.addEventListener('pointerdown', e => { if (!e.target.closest('.tg')) closeFly(); }, true);
function sizeCanvas() { const cv = $('#cv'); if (!cv) return;
 ui.Wr = cv.clientWidth; ui.Hr = ui.full ? Math.max(300, Math.round(window.innerHeight - cv.getBoundingClientRect().top - 14)) : Math.max(380, Math.min(820, Math.round(window.innerHeight * 0.66))); const s = $('#svg'); s.setAttribute('width', ui.Wr); s.setAttribute('height', ui.Hr); s.setAttribute('viewBox', `0 0 ${ui.Wr} ${ui.Hr}`);
  const q = (R && R.vrot) || 0; ui.W = q % 2 ? ui.Hr : ui.Wr; ui.H = q % 2 ? ui.Wr : ui.Hr;
  const vr = $('#vrot'); if (vr) { vr.classList.toggle('on', !!q); const b0 = $('#bRot0'); if (b0) b0.textContent = (q * 90) + '°'; } }
window.addEventListener('resize', () => { if (tab === 'pianta') { sizeCanvas(); draw(); } });
// quote esterne come nei disegni CAD: quelle di un lato in fila a 1 m dall'elemento più esterno della pianta
function quoteFuori(pl) {
  if (!G || !G.bbox) return null;
  const E = G.bbox.slice(), add = q => { E[0] = Math.min(E[0], q[0]); E[1] = Math.min(E[1], q[1]); E[2] = Math.max(E[2], q[0]); E[3] = Math.max(E[3], q[1]); };
  (pl.stairs || []).forEach(st => { const b = stairPrims(st).bbox; add([b[0], b[1]]); add([b[2], b[3]]); });
  (pl.pil || []).forEach(p => { const b = pilBox(p); add([b[0], b[1]]); add([b[2], b[3]]); });
  (G.tris || []).forEach(t => t.pts.forEach(add));
  (G.ops || []).forEach(o => { if (o.dsym) { o.dsym.pl.forEach(P => P.pts.forEach(add)); o.dsym.arcs.forEach(A => arcPts(A).forEach(add)); } });
  (G.dims || []).forEach(q => { if (q.dg) return; const d = q.d, f = (d.H ? q.a[1] : q.a[0]) + d.o; add(d.H ? [q.a[0], f] : [f, q.a[1]]); add(d.H ? [q.b[0], f] : [f, q.b[1]]); });
  const fila = new Map(), prese = {}; let max = 0;
  (G.facs || []).filter(fc => !fc.interno).sort((a, b) => (a.a1 - a.a0) - (b.a1 - b.a0)).forEach(fc => {
    const lato = (fc.H ? 'H' : 'V') + fc.out, L = prese[lato] || (prese[lato] = []);
    let k = 0; while (L[k] && L[k].some(([a, b]) => Math.min(b, fc.a1) - Math.max(a, fc.a0) > 0.05)) k++;
    (L[k] || (L[k] = [])).push([fc.a0, fc.a1]); fila.set(fc, k); max = Math.max(max, k); });
  return {E, fila, max};
}
function fit() {
  const pl = piano(); let bb = G && G.bbox;
  { const g = sagOn(pl) && sagGeo(pl); if (g) bb = !bb && !pl.nodes.length ? g.bbox : bb ? [Math.min(bb[0], g.bbox[0]), Math.min(bb[1], g.bbox[1]), Math.max(bb[2], g.bbox[2]), Math.max(bb[3], g.bbox[3])] : bb; }   // «Adatta» inquadra anche la sagoma
  if (!bb) { if (!pl.nodes.length) { ui.view = {x:-1, y:-1, s:Math.min(ui.W / 16, ui.H / 12)}; return; } bb = [Math.min(...pl.nodes.map(n => n.x)), Math.min(...pl.nodes.map(n => n.y)), Math.max(...pl.nodes.map(n => n.x)), Math.max(...pl.nodes.map(n => n.y))]; }
  // con il pannello Porte/Finestre aperto (vista non girata) la pianta sta a sinistra del pannello
  const pan = ui.apCat && !((R && R.vrot) || 0) && ui.W > 600 ? 200 : 0, W = ui.W - pan;
  const qf = quoteFuori(pl); if (qf) bb = [Math.min(bb[0], qf.E[0]), Math.min(bb[1], qf.E[1]), Math.max(bb[2], qf.E[2]), Math.max(bb[3], qf.E[3])];
  const m = 1.5 + (qf ? qf.max * 0.45 : 0), s = Math.min(W / (bb[2] - bb[0] + 2 * m), ui.H / (bb[3] - bb[1] + 2 * m));
  ui.view = {s, x:(bb[0] + bb[2]) / 2 - W / 2 / s, y:(bb[1] + bb[3]) / 2 - ui.H / 2 / s};
}
const SX = x => (x - ui.view.x) * ui.view.s, SY = y => ui.H - (y - ui.view.y) * ui.view.s;
const WX = px => px / ui.view.s + ui.view.x, WY = py => (ui.H - py) / ui.view.s + ui.view.y;
// rotazione della vista a passi di 90° (solo la vista: disegno, misure e script non cambiano)
function rotT() { const q = (R && R.vrot) || 0; return q === 1 ? `translate(${ui.Wr},0) rotate(90)` : q === 2 ? `translate(${ui.Wr},${ui.Hr}) rotate(180)` : q === 3 ? `translate(0,${ui.Hr}) rotate(-90)` : ''; }
function rotPt(sx, sy) { const q = (R && R.vrot) || 0; return q === 1 ? [sy, ui.Wr - sx] : q === 2 ? [ui.Wr - sx, ui.Hr - sy] : q === 3 ? [ui.Hr - sy, sx] : [sx, sy]; }
function rotView(d) { closeInline(true); const cx = WX(ui.W / 2), cy = WY(ui.H / 2); R.vrot = (((R.vrot || 0) + d) % 4 + 4) % 4; sizeCanvas();
  ui.view.x = cx - ui.W / 2 / ui.view.s; ui.view.y = cy - ui.H / 2 / ui.view.s; draw(); save(); }
// scritte sempre leggibili: con la vista girata, quelle che finirebbero capovolte si girano di 180° sul loro punto
function uprightTexts(g) { const q = (R && R.vrot) || 0; if (!q || !g) return;
  g.querySelectorAll('text').forEach(t => { const m = /rotate\(\s*(-?[\d.]+)/.exec(t.getAttribute('transform') || ''); let a = (m ? +m[1] : 0) + q * 90; a = ((a % 360) + 540) % 360 - 180;
    if (a >= 90 || a <= -180 + 1e-6) { const pv = (t.getAttribute('data-pv') || '').split(' '), x = pv[1] ? pv[0] : t.getAttribute('x') || 0, y = pv[1] ? pv[1] : t.getAttribute('y') || 0; t.setAttribute('transform', ((t.getAttribute('transform') || '') + ` rotate(180 ${x} ${y})`).trim()); } }); }
function zoomAt(f, px, py) { closeInline(true); const wx = WX(px), wy = WY(py); ui.view.s = Math.max(6, Math.min(400, ui.view.s * f)); ui.view.x = wx - px / ui.view.s; ui.view.y = wy - (ui.H - py) / ui.view.s; draw(); }
// zoom sul disegno, sopra il tasto del piano: la lente apre lo slider (scala logaritmica tra i limiti 6 e 400)
const ZMIN = 6, ZMAX = 400;
function tastoZoom() { return `<button id="bZoom" title="Zoom"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.5 10.5h6M10.5 7.5v6"/></svg></button><div id="zpan" hidden><span>+</span><input id="zrange" type="range" min="0" max="1000" aria-label="Zoom: in alto avvicina, in basso allontana"><span>−</span></div>`; }
function zoomSync() { const r = $('#zrange'); if (r) r.value = Math.round(1000 * Math.log(ui.view.s / ZMIN) / Math.log(ZMAX / ZMIN)); }
document.addEventListener('input', e => { if (e.target.id === 'zrange') zoomAt(ZMIN * Math.pow(ZMAX / ZMIN, e.target.value / 1000) / ui.view.s, ui.W / 2, ui.H / 2); });
// toccando altrove (disegno o barra) lo slider si richiude
document.addEventListener('pointerdown', e => { const z = $('#zpan'); if (z && !z.hidden && !(e.target.closest && e.target.closest('#zpan, #bZoom'))) z.hidden = true; }, true);

/* ---- misure interne: un elemento per ogni tratto da quotare (lati, parziali, larghezze dei vani) ---- */
function measItems() { const out = [], seenAp = new Set();
  ((G && G.runs) || []).forEach(r => { if (r.ext || r.pieno) return;
    const base = {r, H:r.H, face:(r.H ? r.P.y : r.P.x) + r.o + r.sg * r.t / 2, sg:r.sg, comp:r.comp, wid:r.walls[0].id};
    const whole = () => { const m = r.mis > 0; return Object.assign({}, base, {a:axC(r.P, r.H) + r.eA, b:axC(r.Q, r.H) - r.eB, hb:{kind:'r', key:r.key}, st:m ? 'm' : r.det ? 'd' : 'x', val:m ? r.mis : r.det ? r.face : NaN, bad:m && Math.abs(r.diff || 0) > TOL}); };
    if (r.chain) {
      out.push(Object.assign(whole(), {tot:true}));
      r.chain.pcs.forEach(pc => { if (pc.len < 0.02 && !(pc.meas >= 0)) return;
        const hb = r.chain.stair ? (pc.sp ? {kind:'sp', rk:r.key, st:pc.sp.st, side:pc.sp.side, wid:r.walls[0].id} : null) : {kind:'p', rk:r.key, nx:pc.nx ? pc.nx.id : '', pv:pc.pv ? pc.pv.id : '', last:pc.last, wid:r.walls[0].id};
        const m = pc.meas >= 0; out.push(Object.assign({}, base, {a:pc.a, b:pc.b, hb, st:m ? 'm' : pc.known ? 'd' : 'x', val:m ? pc.meas : pc.known ? pc.len : NaN, bad:m && Math.abs(pc.diff || 0) > TOL})); });
      (r.chain.ops || []).forEach(op => { if (!op.ap) return; const one = (k, it) => { if (seenAp.has(k + op.ap.id)) return; seenAp.add(k + op.ap.id); out.push(Object.assign({}, base, it)); };
        if (op.F && op.F.wide) {   // finestra incassata vista dalla faccia larga: larghezza larga, risega e luce
          const ls = op.s - op.F.d0;
          one('w2', {a:op.s, b:op.e, hb:{kind:'w2', ap:op.ap.id}, st:op.ap.l2p ? 'x' : 'm', val:num(op.ap.l2), w:true, ap:op.ap});
          one('ris', {a:op.s, b:ls, hb:{kind:'ris', ap:op.ap.id}, st:risMis(op.ap) ? 'm' : 'x', val:risOf(op.ap), w:true, ap:op.ap});
          one('w', {a:ls, b:ls + num(op.ap.l), hb:{kind:'w', ap:op.ap.id}, st:op.ap.lp ? 'x' : 'm', val:num(op.ap.l), w:true, ap:op.ap}); }
        else one('w', {a:op.s, b:op.e, hb:{kind:'w', ap:op.ap.id}, st:op.ap.lp ? 'x' : 'm', val:num(op.ap.l), w:true, ap:op.ap}); });
    } else out.push(whole()); });
  // muri obliquí: la lunghezza (si chiede dal lato della faccia misurata)
  if (G && G.T && G.T.oinfo) G.T.oinfo.forEach(J => { const F = G.oblFace.get(J.w.id); if (!F) return; const c = F.sides[F.side > 0 ? 0 : 1], m = [(J.a.x + J.b.x) / 2, (J.a.y + J.b.y) / 2], mis = num(J.w.mis) > 0;
    out.push({o:true, H:true, face:m[1], a:m[0], b:m[0], sg:1, comp:c, wid:J.w.id, hb:{kind:'ob', id:J.w.id}, st:mis ? 'm' : oblChain(piano(), J.w) ? 'd' : 'x', val:mis ? num(J.w.mis) : F.int}); });
  // muri obliqui con aperture: parziali lungo la faccia e larghezze dei vani (si disegnano a parte, vedi oblMeasSvg)
  ((G && G.ochains) || []).forEach(ch => { const h = ch.I.t / 2, mid = (a, b) => apPt(ch.I, (a + b) / 2, ch.sg * h);
    ch.pcs.forEach(pc => { if (pc.len < 0.02 && !(pc.meas >= 0)) return; const m = mid(pc.a, pc.b), ms = pc.meas >= 0;
      out.push({o:true, oc:ch, pc, H:true, face:m[1], a:m[0], b:m[0], sg:1, comp:ch.comp, wid:ch.w.id, hb:{kind:'p', rk:ch.key, nx:pc.nx ? pc.nx.id : '', pv:pc.pv ? pc.pv.id : '', last:pc.last, wid:ch.w.id},
        st:ms ? 'm' : pc.known ? 'd' : 'x', val:ms ? pc.meas : pc.known ? pc.len : NaN, bad:ms && Math.abs(pc.diff || 0) > TOL}); });
    ch.os.forEach(x => { const one = (k, a, b, it) => { if (seenAp.has(k + x.ap.id)) return; seenAp.add(k + x.ap.id); const m = mid(a, b); out.push(Object.assign({o:true, ow:ch, H:true, face:m[1], a:m[0], b:m[0], sg:1, comp:ch.comp, wid:ch.w.id, w:true, ap:x.ap, oa:a, ob:b}, it)); };
      if (x.F.wide) { const ls = x.s - x.F.d0;
        one('w2', x.s, x.e, {hb:{kind:'w2', ap:x.ap.id}, st:x.ap.l2p ? 'x' : 'm', val:num(x.ap.l2)});
        one('ris', x.s, ls, {hb:{kind:'ris', ap:x.ap.id}, st:risMis(x.ap) ? 'm' : 'x', val:risOf(x.ap)});
        one('w', ls, ls + num(x.ap.l), {hb:{kind:'w', ap:x.ap.id}, st:x.ap.lp ? 'x' : 'm', val:num(x.ap.l)}); }
      else one('w', x.s, x.e, {hb:{kind:'w', ap:x.ap.id}, st:x.ap.lp ? 'x' : 'm', val:num(x.ap.l)}); }); });
  // pilastri: distanza dal muro più vicino da ogni parte; per direzione ne basta una, l'altra poi si ricava
  if (!lOff('P')) (piano().pil || []).forEach(p => { const b = pilBox(p);
    ['x', 'y'].forEach(ax => { const i = ax === 'x' ? 0 : 1, a = p.anc && p.anc[ax], m = a && a.m;
      const piatto = m ? undefined : [1, -1].find(sg => { const L = pilLato(p, ax, sg); return L && L.gap < 0.005; });   // appoggiato a un muro
      [1, -1].forEach(sg => { const L = pilLato(p, ax, sg), mia = !!m && m.s === sg, contro = piatto === sg; if (!L || (piatto !== undefined && !contro) || (m && !mia && L.gap < 0.005)) return;
        const ric = !mia && !!m && detD(a.n, L.r.p, ax === 'y'); if (m && !mia && !ric) return;   // già presa dall'altra parte: non si richiede
        out.push({r:L.r, comp:L.r.comp, wid:L.r.walls[0].id, pil:p.id, H:ax === 'x', sg:1, face:(b[1 - i] + b[3 - i]) / 2, a:sg > 0 ? L.face : b[i + 2], b:sg > 0 ? b[i] : L.face,
          hb:!m || mia ? {kind:'pil', id:p.id, ax, s:sg} : null,   // già scritta dall'altra parte: si vede ma non si tocca, per non sostituirla
          st:mia ? 'm' : ric || contro ? 'd' : 'x', val:mia ? num(m.v) : ric || contro ? L.gap : NaN, bad:false}); }); }); });
  out.forEach(it => { it.k = it.hb ? hbKey(it.hb) : ''; });
  return out; }
// stanze «aperte»: si vedono anche le misure ricavate e le caselle di quelle da prendere
function focusComps() { const f = new Set(), sel = ui.sel;
  if (sel && sel.k === 'r') { const i = (G.comps || []).findIndex(c => c.rec && c.rec.id === sel.id); if (i >= 0) f.add(i); }
  if (sel && sel.k === 'pil') measItems().forEach(it => { if (it.pil === sel.id) f.add(it.comp); });
  if (sel && (sel.k === 'w' || sel.k === 'a')) (G.runs || []).forEach(r => { if (r.walls.some(w => w.id === sel.id) && r.comp >= 0) f.add(r.comp); });
  if (ui.guide && ui.guide.room != null) f.add(ui.guide.room);
  return f; }
/* ---- misura guidata: una stanza alla volta, in senso orario partendo dall'alto a sinistra; a fine stanza il controllo «chiude / non chiude» ---- */
// le diagonali disegnate dentro una stanza fanno parte delle sue misure (da prendere se vuote)
function diagItems() { const C = (G && G.comps) || [], out = [];
  ((G && G.dims) || []).forEach(q => { if (!q.dg) return; const m = [(q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2], c = C.findIndex(k => k.room && m[0] >= k.bbox[0] && m[0] <= k.bbox[2] && m[1] >= k.bbox[1] && m[1] <= k.bbox[3]); if (c < 0) return;
    const hb = {kind:'q', id:q.d.id}; out.push({H:true, face:m[1], a:m[0], b:m[0], sg:1, comp:c, hb, k:hbKey(hb), st:q.meas > 0 ? 'm' : 'x', val:q.meas > 0 ? q.meas : NaN, bad:q.meas > 0 && Math.abs(q.diff || 0) > TOL, dif:q.diff}); });
  return out; }
function guideList() { const C = (G && G.comps) || [], cen = c => [(c.bbox[0] + c.bbox[2]) / 2, (c.bbox[1] + c.bbox[3]) / 2];
  return measItems().concat(diagItems()).filter(x => x.st === 'x' && x.hb && C[x.comp]).map(x => { const [cx, cy] = cen(C[x.comp]), al = (x.a + x.b) / 2, px = x.H ? al : x.face, py = x.H ? x.face : al;
    const a = Math.atan2(py - cy, px - cx) * 180 / Math.PI; x.ang = ((135 - a) % 360 + 360) % 360; return x; }); }
function guideCount() { return guideList().length; }
const stanzaNome = i => { const c = (G.comps || [])[i]; return c && c.rec && c.rec.nome ? c.rec.nome : 'Stanza ' + (i + 1); };
// «Ambiente 3: 4 di 7»: misure fatte (scritte o ricavate) su quelle da prendere quando si è entrati nella stanza
function stanzaConta(i, N) { const I = measItems().concat(diagItems()).filter(x => x.comp === i && x.hb && (x.st === 'm' || x.st === 'x')), x = I.filter(y => y.st === 'x').length, tot = Math.max(N || 0, I.length); return {fatte:tot - x, tot}; }   // il totale resta quello di quando si entra nella stanza: le misure ricavate contano come fatte
function guideEtichetta() { const g = ui.guide; return g && g.room != null && g.tot ? `${stanzaNome(g.room)}: ${g.fatte} di ${g.tot}` : ''; }
function updGuide() { const b = document.querySelector('[data-guide]'); if (!b) return; b.classList.toggle('on', !!ui.guide); const n = ui.guide ? (ui.guide.left || 0) : guideCount();
  const sp = b.querySelector('span'); if (sp) sp.textContent = ui.guide && guideEtichetta() ? guideEtichetta() : n ? `Prossima (${n})` : 'Prossima'; }
// la stanza «chiude»? Solo dalle misure (scritte o ricavate da quelle scritte, mai dal disegno): la somma dei lati orizzontali con la stanza sopra e quella con la stanza sotto devono dare lo stesso (idem per i verticali).
// Un dente automatico (w.dma) spiega la differenza che porta. Se manca anche una sola misura di un asse, quell'asse non si giudica.
function stanzaChiude(i) { const per = new Map(), T = G.T, dente = {true:0, false:0};
  measItems().forEach(it => { if (it.comp === i && it.r && !it.o && !it.pil) { if (!per.has(it.r)) per.set(it.r, []); per.get(it.r).push(it); } });
  const asse = {true:{1:0, '-1':0, ok:true}, false:{1:0, '-1':0, ok:true}};
  per.forEach((I, r) => { const tot = I.find(x => x.hb && x.hb.kind === 'r'), resto = I.filter(x => x !== tot), a = asse[!!r.H];
    const ok = x => x.st === 'm' || x.st === 'd', v = tot && ok(tot) ? tot.val : resto.length && resto.every(ok) ? resto.reduce((t, x) => t + x.val, 0) : NaN;
    if (v > 0) a[r.sg] += v; else a.ok = false; });
  (piano().walls || []).forEach(w => { if (!w.dma) return; const I = T && T.info.get(w.id); if (I && [...per.keys()].some(r => r.walls.some(x => x.id === w.id))) dente[!I.H] += Math.abs(num(w.dm)); });
  const dir = {true:'orizzontali', false:'verticali'}, no = [], si = [];
  const male = measItems().concat(diagItems()).filter(x => x.comp === i && x.bad).map(x => Math.abs((x.r ? x.r.diff : x.dif) || 0));   // una misura scritta che non torna con le altre (NON APPLICATA)
  [true, false].forEach(H => { const a = asse[H]; if (!a.ok || !(a[1] > 0) || !(a['-1'] > 0)) return; const d = Math.abs(a[1] - a['-1']), res = Math.max(0, d - dente[H] - TOL);
    if (res > 0) no.push(`mancano ${f2(d - dente[H])} m sui lati ${dir[H]} (${f2(a['-1'])} m e ${f2(a[1])} m)`); else si.push(Math.max(0, d - dente[H])); });
  if (male.length) no.push(`${male.length > 1 ? male.length + ' misure non tornano' : 'una misura non torna'} con le altre (fino a ${f2(Math.max(...male))} m)`);
  if (!no.length && !si.length) return null;
  const dt = dente[true] + dente[false];
  return no.length ? `${stanzaNome(i)} non chiude: ${no.join('; ')}.` : `${stanzaNome(i)} chiude: scarto ${f2(Math.max(...si))} m${dt > 0.005 ? ' (con un dente di ' + f2(dt) + ' m)' : ''}.`; }
function startGuide() { closeInline(true); const f = [...focusComps()]; ui.guide = {skip:new Set(), room:f.length ? f[0] : null}; ui.sel = null; renderSide(); guideNext(); }
function stopGuide() { if (!ui.guide) return; ui.guide = null; draw(); updGuide(); }
function guideNext() { const g = ui.guide; if (!g) return; const C = G.comps || [], cen = c => [(c.bbox[0] + c.bbox[2]) / 2, (c.bbox[1] + c.bbox[3]) / 2];
  const tutte = guideList(), L = tutte.filter(x => !g.skip.has(x.k));
  // finita la stanza (niente più da prendere, nemmeno saltate): controllo di chiusura, una volta sola
  const chk = g.cur && g.curRoom === g.room && g.room != null && g.chk !== g.room && !tutte.some(x => x.comp === g.room) ? (g.chk = g.room, stanzaChiude(g.room)) : null;
  if (!L.length) { ui.guide = null; draw(); updGuide(); toast((chk ? chk + ' ' : '') + (g.skip.size ? 'Fatto: restano solo le misure che hai saltato.' : 'Fatto: tutte le misure interne sono state prese.')); return; }
  let inR = L.filter(x => x.comp === g.room);
  if (!inR.length) { const rooms = [...new Set(L.map(x => x.comp))], ref = C[g.room] ? cen(C[g.room]) : null;
    rooms.sort((a, b) => { const A = cen(C[a]), B = cen(C[b]); return ref ? Math.hypot(A[0] - ref[0], A[1] - ref[1]) - Math.hypot(B[0] - ref[0], B[1] - ref[1]) : (A[1] - B[1]) || (A[0] - B[0]); });
    g.room = rooms[0]; inR = L.filter(x => x.comp === g.room); }
  const dopo = x => x.hb.kind === 'r' ? 0 : x.hb.kind === 'q' ? 2 : 1; inR.sort((a, b) => (dopo(a) - dopo(b)) || (a.ang - b.ang)); const it = inR[0]; g.cur = it.k; g.curRoom = g.room; g.left = L.length; g.N = g.N || {}; Object.assign(g, stanzaConta(g.room, g.N[g.room])); g.N[g.room] = g.tot;
  if (chk) toast(chk);
  // se il tratto è fuori dallo schermo la vista si sposta
  const al = (it.a + it.b) / 2, wx = it.H ? al : it.face, wy = it.H ? it.face : al, px = SX(wx), py = SY(wy);
  if (px < 60 || px > ui.W - 60 || py < 60 || py > ui.H - 60) { ui.view.x = wx - ui.W / 2 / ui.view.s; ui.view.y = wy - ui.H / 2 / ui.view.s; }
  { const q = [SX(wx), SY(wy)], r = (R && R.vrot) || 0, sx = r === 1 ? ui.Wr - q[1] : r === 2 ? ui.Wr - q[0] : r === 3 ? q[1] : q[0], cv = $('#cv'); g.px = sx + (cv ? cv.getBoundingClientRect().left : 0); }
  draw(); updGuide(); openInline(Object.assign({}, it.hb)); }

/* ---- note a mano libera ---- */
function rdp(P, eps) { if (P.length < 3) return P; let dm = 0, im = 0; const [a, b] = [P[0], P[P.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
  for (let i = 1; i < P.length - 1; i++) { const d = Math.abs((b[0] - a[0]) * (a[1] - P[i][1]) - (a[0] - P[i][0]) * (b[1] - a[1])) / L; if (d > dm) { dm = d; im = i; } }
  return dm > eps ? rdp(P.slice(0, im + 1), eps).slice(0, -1).concat(rdp(P.slice(im), eps)) : [a, b]; }
function inkLive(pts) { const svg = $('#svg'); if (!svg) return; let el = svg.querySelector('#inkLive');
  if (!pts) { if (el) el.remove(); return; }
  if (!el) { el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.id = 'inkLive'; el.setAttribute('fill', 'none'); el.setAttribute('stroke', 'var(--inkc)'); el.setAttribute('stroke-linecap', 'round'); el.setAttribute('stroke-linejoin', 'round'); (svg.querySelector('#vg') || svg).appendChild(el); }
  el.setAttribute('stroke-width', inkW()); el.setAttribute('d', 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L') + (pts.length === 1 ? ' l0.1 0' : '')); }
function inkW() { return Math.max(1.2, Math.min(4, 0.025 * ui.view.s)).toFixed(2); }
// «disegna e tieni fermo»: ferma la penna mezzo secondo alla fine del tratto e diventa una linea dritta
let inkT = null, inkA = null, lnS = null;
function inkHold(p, inkS) { if (inkA && Math.hypot(p[0] - inkA[0], p[1] - inkA[1]) < 5) return; inkA = p; clearTimeout(inkT);
  inkT = setTimeout(() => { if (!inkS || inkS.dritta || inkS.length < 2) return; const a = inkS[0], b = inkS[inkS.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 30) return; let dv = 0; for (const q of inkS) dv = Math.max(dv, Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / L); if (dv > Math.max(8, 0.2 * L)) return;
    inkS.dritta = true; inkS.ini = (lnSnap(a) || {p:a}).p; inkDritta(inkS, b); try { navigator.vibrate && navigator.vibrate(12); } catch (_) {} }, 480); }
// la raddrizzata si aggancia come «Linea»: spigoli e facce dei muri, estremi, incroci e tratti delle altre linee (quadratino blu)
function inkDritta(S, p) { const e = lnEnd(S.ini, p); S.fine = e.p; lnLive(S.ini, e.t === 'h' ? {p:e.p, t:''} : e); }
// aggancio ai muri: spigolo (o faccia)
function inkSnapPt(p, face) { const q = typeof dimSnap === 'function' ? dimSnap(p) : null; if (!q || (!face && q.snap !== 'c')) return null; return [SX(q.x), SY(q.y)]; }
// fine della linea dritta: spigolo vicino, altrimenti angolo agganciato a orizzontale, verticale e multipli di 15°
function inkEnd(a, p) { const c = inkSnapPt(p, false); if (c) return c; const dx = p[0] - a[0], dy = p[1] - a[1], L = Math.hypot(dx, dy); if (L < 1) return p;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI, k = Math.round(ang / 15) * 15; if (Math.abs(ang - k) > 6) return p; const t = k * Math.PI / 180; return [a[0] + L * Math.cos(t), a[1] + L * Math.sin(t)]; }
function inkSave(pts, dritta) { const pl = piano(); let P = dritta ? pts.map(q => [r4(WX(q[0])), r4(WY(q[1]))]) : rdp(pts, 0.8).map(q => [r4(WX(q[0])), r4(WY(q[1]))]); if (P.length === 1) P = [P[0], [r4(P[0][0] + 0.01), P[0][1]]];
  pushUndo(); (pl.ink = pl.ink || []).push({id:uid(), pts:P}); draw(); save(); }
/* ---- Linea e Costruzione: linee dritte per disegnare (es. un prospetto sulla pianta con le proiezioni).
   k.lin = linea vera (va nello script come le note a mano, layer note), k.cs = linea di costruzione (tratteggiata, mai nello script),
   k.v = lunghezza scritta (l'estremo dove sei partito resta fermo). ---- */
const csHidden = () => lOff('C');
function lnSegs(skip) { const out = []; (piano().ink || []).forEach(k => { if (k === skip || lOff(inkLay(k))) return; for (let i = 0; i < k.pts.length - 1; i++) out.push({k, a:[SX(k.pts[i][0]), SY(k.pts[i][1])], b:[SX(k.pts[i + 1][0]), SY(k.pts[i + 1][1])]}); }); return out; }
function segX(s1, s2) { const r = [s1.b[0] - s1.a[0], s1.b[1] - s1.a[1]], q = [s2.b[0] - s2.a[0], s2.b[1] - s2.a[1]], d = r[0] * q[1] - r[1] * q[0]; if (Math.abs(d) < 1e-9) return null;
  const t = ((s2.a[0] - s1.a[0]) * q[1] - (s2.a[1] - s1.a[1]) * q[0]) / d, u = ((s2.a[0] - s1.a[0]) * r[1] - (s2.a[1] - s1.a[1]) * r[0]) / d;
  return t > -0.02 && t < 1.02 && u > -0.02 && u < 1.02 ? [s1.a[0] + t * r[0], s1.a[1] + t * r[1]] : null; }
function segNear(sg, p) { const dx = sg.b[0] - sg.a[0], dy = sg.b[1] - sg.a[1], L = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((p[0] - sg.a[0]) * dx + (p[1] - sg.a[1]) * dy) / L)); const q = [sg.a[0] + t * dx, sg.a[1] + t * dy]; return {q, d:Math.hypot(p[0] - q[0], p[1] - q[1])}; }
// punto agganciato: spigolo dei muri, estremo o incrocio di linee (entro 14 px); poi un punto sopra una linea o sulla faccia di un muro
function lnSnap(p, skip) { const segs = lnSegs(skip); let best = null, bd = 14;
  const c = inkSnapPt(p, false); if (c) { const d = Math.hypot(c[0] - p[0], c[1] - p[1]); if (d < bd) { bd = d; best = {p:c, t:'c'}; } }
  segs.forEach(sg => [sg.a, sg.b].forEach(q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = {p:q, t:'e'}; } }));
  const near = segs.filter(sg => segNear(sg, p).d < 30);
  for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) { const x = segX(near[i], near[j]); if (x) { const d = Math.hypot(x[0] - p[0], x[1] - p[1]); if (d < bd) { bd = d; best = {p:x, t:'x'}; } } }
  if (best) return best;
  let on = null, od = 10; segs.forEach(sg => { const n = segNear(sg, p); if (n.d < od) { od = n.d; on = {p:n.q, t:'o', sg}; } }); if (on) return on;
  const f = inkSnapPt(p, true); return f ? {p:f, t:'f'} : null; }
// fine della linea: punto agganciato, altrimenti orizzontale/verticale (multipli di 15°); se passa su una linea si ferma all'incrocio
function lnEnd(a, p, skip) { const s0 = lnSnap(p, skip); if (s0 && s0.t !== 'o' && s0.t !== 'f') return s0;
  const o = inkEnd(a, p); if (o === p) return s0 || {p, t:''};
  const ray = {a, b:o}; let best = null, bd = 12; lnSegs(skip).forEach(sg => { const n = segNear(sg, o); if (n.d >= bd) return; const dx = o[0] - a[0], dy = o[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const ext = {a, b:[a[0] + dx / L * (L + 40), a[1] + dy / L * (L + 40)]}, x = segX(ext, sg); if (x) { bd = n.d; best = {p:x, t:'x'}; } });
  return best || {p:o, t:'h'}; }
// Linea e Costruzione: gli stessi allineamenti dei muri (track), con gli spigoli dei muri e gli estremi delle linee in vista
function lnTrk() { const pts = (G.walls || []).flatMap(w => w.pts);
  (piano().ink || []).forEach(k => { if (!lOff(inkLay(k))) pts.push(k.pts[0], k.pts[k.pts.length - 1]); });
  return {pts:pts.map(q => [SX(q[0]), SY(q[1])]), segs:[], x:null, y:null, n:0, own:[]}; }
// l'aggancio a un punto vince; sulla linea orizzontale o verticale la fine si ferma al livello di uno spigolo o di un estremo
function lnTira(a, p) { const e = lnEnd(a, p), T = ui.trk, ax = e.t !== 'h' ? -1 : Math.abs(e.p[1] - a[1]) < 0.5 ? 0 : Math.abs(e.p[0] - a[0]) < 0.5 ? 1 : -1;
  if (!T || ax < 0) { if (T) T.x = T.y = null; trkShow(null); return e; }
  T.only = ax; const q = track(p, [a]); if (!T[ax ? 'y' : 'x']) { trkShow(null); return e; }
  const f = ax ? [a[0], q[1]] : [q[0], a[1]]; trkShow(f); return {p:f, t:''}; }
function lnStop() { ui.trk = null; trkShow(null); }
function lnLive(a, e) { inkLive(a ? [a, e.p] : null); let m = $("#svg").querySelector("#lnMark"); if (!a || !e.t) { if (m) m.remove(); return; }
  if (!m) { m = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); m.id = 'lnMark'; m.setAttribute('fill', 'none'); m.setAttribute('stroke', 'var(--acc)'); m.setAttribute('stroke-width', '1.6'); ($("#svg").querySelector("#vg") || $("#svg")).appendChild(m); }
  m.setAttribute('x', (e.p[0] - 6).toFixed(1)); m.setAttribute('y', (e.p[1] - 6).toFixed(1)); m.setAttribute('width', 12); m.setAttribute('height', 12); }
function lnSave(a, b, cs) { if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 6) { toast('Linea troppo corta: trascina la penna dal punto di partenza a quello d\'arrivo.'); return null; }
  const pl = piano(), k = {id:uid(), pts:[[r4(WX(a[0])), r4(WY(a[1]))], [r4(WX(b[0])), r4(WY(b[1]))]]}; if (cs) k.cs = true; else k.lin = true;
  pushUndo(); (pl.ink = pl.ink || []).push(k); draw(); save(); return k; }
const lnLen = k => Math.hypot(k.pts[1][0] - k.pts[0][0], k.pts[1][1] - k.pts[0][1]);
function lnSetLen(k, v) { const L = lnLen(k), n = num(v); if (!(n > 0) || !(L > 0)) return; const a = k.pts[0], b = k.pts[1];
  k.pts[1] = [r4(a[0] + (b[0] - a[0]) / L * n), r4(a[1] + (b[1] - a[1]) / L * n)]; k.v = v; }
function lnAsk(k) { const a = [SX(k.pts[0][0]), SY(k.pts[0][1])], b = [SX(k.pts[1][0]), SY(k.pts[1][1])], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  openInline({kind:'il', id:k.id, box:[c[0] - 20, c[1] - 10, c[0] + 20, c[1] + 10]}); }
// Parallela: linea dritta d'origine (ui.parSrc) e lato toccato; la nuova linea è dello stesso tipo (linea o costruzione)
function parPick(p) { let best = null, bd = 12; (piano().ink || []).forEach(k => { if (k.pts.length !== 2 || (k.cs && csHidden())) return;
    const n = segNear({a:[SX(k.pts[0][0]), SY(k.pts[0][1])], b:[SX(k.pts[1][0]), SY(k.pts[1][1])]}, p); if (n.d < bd) { bd = n.d; best = k; } }); return best; }
function parTap(p) { const k = parPick(p);
  if (k) { ui.parSrc = k.id; draw(); toast('Ora tocca dal lato dove va la parallela e scrivi la distanza.'); return; }
  const src = ui.parSrc && (piano().ink || []).find(x => x.id === ui.parSrc); if (!src) { toast('Parallela: tocca prima la linea da cui partire (es. la linea di terra).'); return; }
  const a = src.pts[0], b = src.pts[1], q = [WX(p[0]), WY(p[1])], sd = Math.sign((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) || 1;
  openInline({kind:'par', id:src.id, sd, box:[p[0] - 20, p[1] - 10, p[0] + 20, p[1] + 10]}); }
function parMake(src, sd, v) { const a = src.pts[0], b = src.pts[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = num(v); if (!(L > 0) || !(d > 0)) return null;
  const n = [-(b[1] - a[1]) / L * d * sd, (b[0] - a[0]) / L * d * sd], k = {id:uid(), pts:[[r4(a[0] + n[0]), r4(a[1] + n[1])], [r4(b[0] + n[0]), r4(b[1] + n[1])]], par:{da:src.id, v}};
  if (src.cs) k.cs = true; else k.lin = true; (piano().ink = piano().ink || []).push(k); return k; }
// Taglia ed Estendi (solo linee dritte: Linea, Costruzione, parallele): i bordi sono tutte le altre linee dritte
function teCuts(k) { const a = k.pts[0], b = k.pts[1], me = {a, b}, ts = [];
  (piano().ink || []).forEach(o => { if (o === k || o.pts.length !== 2 || (o.cs && csHidden())) return; const x = segX(me, {a:o.pts[0], b:o.pts[1]}); if (!x) return;
    const L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = ((x[0] - a[0]) * (b[0] - a[0]) + (x[1] - a[1]) * (b[1] - a[1])) / L2; if (t > 0.002 && t < 0.998) ts.push(t); });
  return ts.sort((x, y) => x - y); }
const teAt = (k, t) => [r4(k.pts[0][0] + (k.pts[1][0] - k.pts[0][0]) * t), r4(k.pts[0][1] + (k.pts[1][1] - k.pts[0][1]) * t)];
const teTap = (k, p) => { const a = [SX(k.pts[0][0]), SY(k.pts[0][1])], b = [SX(k.pts[1][0]), SY(k.pts[1][1])], dx = b[0] - a[0], dy = b[1] - a[1]; return Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); };
function tagliaTap(p) { const k = parPick(p); if (!k) { toast('Taglia: tocca il pezzo di linea da togliere.'); return; }
  const ts = teCuts(k), tp = teTap(k, p), lo = Math.max(0, ...ts.filter(t => t < tp)), hi = Math.min(1, ...ts.filter(t => t > tp));
  if (lo === 0 && hi === 1) { toast('Questa linea non incrocia altre linee: non c\'è un pezzo da tagliare. Per toglierla tutta usa Seleziona → Elimina.'); return; }
  pushUndo(); const pl = piano(), A = k.pts[0], B = k.pts[1], P = teAt(k, lo), Q = teAt(k, hi); delete k.v; delete k.par;
  if (lo === 0) k.pts = [Q, B]; else if (hi === 1) k.pts = [A, P];
  else { k.pts = [A, P]; const n = {id:uid(), pts:[Q, B]}; if (k.cs) n.cs = true; if (k.lin) n.lin = true; pl.ink.push(n); }
  draw(); save(); }
function estendiTap(p) { const k = parPick(p); if (!k) { toast('Estendi: tocca la linea vicino alla fine da allungare.'); return; }
  const fine = teTap(k, p) >= 0.5 ? 1 : 0, A = k.pts[1 - fine], E = k.pts[fine], dx = E[0] - A[0], dy = E[1] - A[1], L = Math.hypot(dx, dy); if (!(L > 0)) return;
  const ray = {a:E, b:[E[0] + dx / L * 1000, E[1] + dy / L * 1000]}; let best = null, bd = Infinity;
  (piano().ink || []).forEach(o => { if (o === k || o.pts.length !== 2 || (o.cs && csHidden())) return; const x = segX(ray, {a:o.pts[0], b:o.pts[1]}); if (!x) return;
    const d = Math.hypot(x[0] - E[0], x[1] - E[1]); if (d > 0.002 && d < bd) { bd = d; best = x; } });
  if (!best) { toast('Nessuna linea da raggiungere in quella direzione.'); return; }
  pushUndo(); k.pts[fine] = [r4(best[0]), r4(best[1])]; delete k.v; delete k.par; draw(); save(); }
function inkDist(k, p) { let best = 1e9; for (let i = 0; i < k.pts.length - 1; i++) { const a = [SX(k.pts[i][0]), SY(k.pts[i][1])], b = [SX(k.pts[i + 1][0]), SY(k.pts[i + 1][1])], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); best = Math.min(best, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)); } return best; }
function inkAt(p, tol = 9) { const pl = piano(); let best = null, bd = tol; (pl.ink || []).filter(k => lUse(inkLay(k))).forEach(k => { const d = inkDist(k, p); if (d < bd) { bd = d; best = k; } }); return best; }
function gomAt(p, g) { const pl = piano(), hitk = (pl.ink || []).filter(k => lUse(inkLay(k)) && inkDist(k, p) < 12); if (!hitk.length) return;
  if (!g.undo) { pushUndo(); g.undo = true; } pl.ink = pl.ink.filter(k => !hitk.includes(k)); draw(); save(); }
function inkSvg(pl) { const w = inkW(); return (pl.ink || []).map(k => { const sel = (ui.sel && ui.sel.k === 'ink' && ui.sel.id === k.id) || inM('i', k.id) || (ui.mode === 'paral' && ui.parSrc === k.id);
  if (lOff(inkLay(k))) return '';
  const d = `M${k.pts.map(q => SX(q[0]).toFixed(1) + ' ' + SY(q[1]).toFixed(1)).join(' L')}`;
  if (k.cs) return `<path d="${d}" fill="none" stroke="${sel ? 'var(--acc)' : 'var(--mut)'}" stroke-width="${sel ? 2.2 : 1}" stroke-dasharray="6 4"/>`;
  let s = `<path d="${d}" fill="none" stroke="${sel ? 'var(--acc)' : 'var(--inkc)'}" stroke-width="${sel ? +w + 1.5 : w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (k.lin && sel) { const a = k.pts[0], b = k.pts[1], mx = SX((a[0] + b[0]) / 2), my = SY((a[1] + b[1]) / 2);   // lunghezza della linea selezionata
    s += `<text x="${mx.toFixed(1)}" y="${(my - 8).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--acc)" paint-order="stroke" stroke="var(--cv)" stroke-width="3">${f2(lnLen(k))}${k.v ? ' 🔒' : ''}</text>`; }
  return s; }).join(''); }


/* ---- porte: arco e pulsanti per girarle ---- */
function arcPts(D, n = 16) { const a0 = Math.atan2(D.p0[1] - D.c[1], D.p0[0] - D.c[0]), a1 = Math.atan2(D.p1[1] - D.c[1], D.p1[0] - D.c[0]); let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  return Array.from({length:n + 1}, (_, i) => { const a = a0 + da * i / n; return [D.c[0] + D.r * Math.cos(a), D.c[1] + D.r * Math.sin(a)]; }); }
function selDoor() { const id = ui.selAp || (ui.sel && ui.sel.k === 'a' && ui.sel.ap); if (!id || !G.ops) return null; return G.ops.find(o => o.door && o.ap.id === id) || null; }
// tocco su una porta: il vano o lo spicchio dove gira l'anta
function doorAt(p) { const o = opAt(p); if (o && o.door) return o; const wx = WX(p[0]), wy = WY(p[1]);
  return (G.ops || []).find(o => { if (!o.door) return false; const D = o.door, v = [wx - D.c[0], wy - D.c[1]], a = v[0] * D.tv[0] + v[1] * D.tv[1], b = (v[0] * D.n[0] + v[1] * D.n[1]) * D.q, w = (D.p1[0] - D.c[0]) * D.tv[0] + (D.p1[1] - D.c[1]) * D.tv[1];
    return b >= -0.02 && Math.hypot(v[0], v[1]) <= D.r + 0.05 && a * Math.sign(w) >= -0.05; }) || null; }
function flipBtns() { const o = selDoor(); if (!o) { const q = selInc(); if (!q) return []; const I = q.I, nn = I.H ? [0, 1] : [1, 0], al = axC(I.a, I.H) + q.inc.w1 + 30 / ui.view.s, ac = (I.H ? I.a.y : I.a.x) + (I.o || 0);
    return [{k:'lw', p:I.H ? [SX(al), SY(ac)] : [SX(ac), SY(al)], t:nn}]; } const D = o.door, mid = (o.s0 + o.s1) / 2, rp = D.r * ui.view.s, t = [D.tv[0], D.tv[1]];
  const hA = ((D.c[0] - o.at(mid, D.f)[0]) * t[0] + (D.c[1] - o.at(mid, D.f)[1]) * t[1]) * ui.view.s;   // cerniera rispetto al centro del vano (px, lungo il muro)
  const mk = (face, sg, a1, o1, a2, o2) => { const base = o.at(mid, face), nn = [D.n[0] * sg, D.n[1] * sg], P = (along, of) => [SX(base[0]) + t[0] * along + nn[0] * of, SY(base[1]) - t[1] * along - nn[1] * of];
    return [{k:'cx', p:P(a1, o1), t:t}, {k:'vx', p:P(a2, o2), t:[D.n[0] * D.q, D.n[1] * D.q]}]; };
  const oth = D.f === 0 ? o.I.t : 0, inn = Math.max(34, rp * 0.55);
  // posti possibili, nell'ordine: dentro lo spicchio dell'anta, accanto all'anta (fuori dal vano), dall'altra parte del muro, oltre lo stipite libero
  const cands = [mk(D.f, D.q, -21, inn, 21, inn), mk(D.f, D.q, hA - Math.sign(-hA || 1) * 24, Math.max(30, rp * 0.3), hA - Math.sign(-hA || 1) * 24, Math.max(30, rp * 0.3) + 38),
    mk(oth, -D.q, -21, 34, 21, 34), mk(D.f, D.q, -hA + Math.sign(-hA || 1) * 24, 30, -hA + Math.sign(-hA || 1) * 24, 68)];
  const boxes = (ui.pbb || []).map(x => x.box).concat([...(ui.rbb || new Map()).values()], [...(ui.fbb || new Map()).values()]);
  const clash = b => boxes.some(r => { const cx = Math.max(r[0], Math.min(b.p[0], r[0] + r[2])), cy = Math.max(r[1], Math.min(b.p[1], r[1] + r[3])); return Math.hypot(b.p[0] - cx, b.p[1] - cy) < 18; })
    || b.p[0] < 18 || b.p[1] < 18 || b.p[0] > ui.W - 18 || b.p[1] > ui.H - 18;
  return (cands.find(c => !c.some(clash)) || cands[0]).filter(b => !(b.k === 'cx' && D.pt === '2a') && !(b.k === 'vx' && D.pt === 'sco')); }
function flipSvg() { return flipBtns().map(b => { const [x, y] = b.p, u = [b.t[0], -b.t[1]], v = [-u[1], u[0]], P = (a, c) => (x + u[0] * a + v[0] * c).toFixed(1) + ' ' + (y + u[1] * a + v[1] * c).toFixed(1);
  return `<g data-flip="${b.k}"><circle cx="${x}" cy="${y}" r="16" fill="var(--card)" stroke="var(--acc)" stroke-width="2"/><path d="M${P(-9, 0)} L${P(9, 0)} M${P(-9, 0)} L${P(-4, -4.5)} M${P(-9, 0)} L${P(-4, 4.5)} M${P(9, 0)} L${P(4, -4.5)} M${P(9, 0)} L${P(4, 4.5)}" stroke="var(--acc)" stroke-width="2.2" fill="none" stroke-linecap="round"/><title>${b.k === 'lw' ? 'Parte larga dall\'altro lato' : b.k === 'cx' ? 'Cerniera dall\'altra parte' : 'Apre dall\'altro lato'}</title></g>`; }).join(''); }
function flipAt(p) { return flipBtns().find(b => Math.hypot(b.p[0] - p[0], b.p[1] - p[1]) < 20) || null; }
function selInc() { const id = ui.sel && ui.sel.k === 'a' && ui.sel.ap; return id && G.ops ? G.ops.find(o => o.inc && o.ap.id === id) || null : null; }
function flipInc(id) { const f = dimAp(piano(), id); if (!f) return; pushUndo(); f.ap.lw = f.ap.lw === 1 ? -1 : 1; update(true); toast('Apertura incassata: parte larga dall\'altro lato.'); }
function flipDoor(k) { if (k === 'lw') { const id = ui.selAp || (ui.sel && ui.sel.ap); ui.selAp = null; if (id) flipInc(id); return; } const o = selDoor(); if (!o) return; pushUndo(); o.ap[k] = !o.ap[k]; update(true); const sl = o.ap.pt === 'sce' || o.ap.pt === 'sco'; toast(k === 'cx' ? (sl ? 'Porta: ora scorre dall\'altra parte.' : o.ap.pt === 'am' ? 'Porta: anta grande dall\'altra parte.' : 'Porta: cerniera spostata.') : (sl ? 'Porta: anta sull\'altra faccia del muro.' : 'Porta: ora apre dall\'altro lato.')); }

/* ---- disegno della tavola ---- */
function draw() {
  const svg = $('#svg'); if (!svg) return;
  const pl = piano(), v = ui.view, X = SX, Y = SY;
  const col = {P:'var(--wP)', I:'var(--wI)', R:'var(--wR)', W:'var(--wR)'}, sw = {P:2.4, I:1.5, R:1, W:1};
  let s = '';
  const GN = ui.pnew && !ui.perScheda; svg.classList.toggle('gn', GN);   // grafica «muri neri», solo a schermo
  const selOp = GN ? '.75' : '.35';   // sul nero l'evidenziazione chiara non si vede
  if (GN) { const p = v.s / 2;   // puntini ogni 0,50 m e fondo delle stanze, sotto lo sfondo importato
    if (v.s >= 12) s += `<pattern id="gnp" patternUnits="userSpaceOnUse" x="${X(0) - p / 2}" y="${Y(0) - p / 2}" width="${p}" height="${p}"><circle cx="${p / 2}" cy="${p / 2}" r="1.1" fill="#c6cad3"/></pattern><rect width="${ui.W}" height="${ui.H}" fill="url(#gnp)"/>`;
    (pl.rooms || []).forEach(r => { const cc = G.comps[r._c]; if (cc && cc.room) s += `<g class="gnr" fill="${DEST[r.dest] === 'E' ? '#fff' : '#e3e3e6'}">` + roomRects(cc) + '</g>'; });
    // il vuoto di porte e finestre prende il colore della stanza accanto (senza, i puntini della griglia si vedono dentro il muro)
    (G.ops || []).forEach(o => { if (!(o.q || o.at) || !(o.I.t > 0)) return; const rs = (o.cs || []).map(c => (pl.rooms || []).find(r => r._c === c && G.comps[c] && G.comps[c].room)).filter(Boolean); if (!rs.length) return;
      const col = rs.some(r => DEST[r.dest] !== 'E') ? '#e3e3e6' : '#fff', bx = b => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];   // anche la parte larga delle incassate
      (o.q ? [o.q, o.q2] : [[o.at(o.s0, 0), o.at(o.s1, 0), o.at(o.s1, o.I.t), o.at(o.s0, o.I.t)], o.c2 && bx(o.c2)]).filter(Boolean).forEach(q => { s += `<path class="gno" fill="${col}" d="M${q.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' L')} Z"/>`; }); }); }
  if (!GN && v.s >= 12) { const x0 = Math.floor(WX(0)), x1 = Math.ceil(WX(ui.W)), y0 = Math.floor(WY(ui.H)), y1 = Math.ceil(WY(0));
    for (let x = x0; x <= x1; x++) s += `<line x1="${X(x)}" y1="0" x2="${X(x)}" y2="${ui.H}" stroke="var(--grid)" stroke-opacity=".64"/>`;
    for (let y = y0; y <= y1; y++) s += `<line x1="0" y1="${Y(y)}" x2="${ui.W}" y2="${Y(y)}" stroke="var(--grid)" stroke-opacity=".64"/>`; }
  if (!lOff('B')) s += bgSvg(pl);
  s += sagSvg(pl);
  if (ui.bgCal && ui.bgCal.a) s += `<circle cx="${X(ui.bgCal.a[0])}" cy="${Y(ui.bgCal.a[1])}" r="6" fill="none" stroke="var(--bad)" stroke-width="2.5"/>`;
  const selRoom = ui.sel && ui.sel.k === 'r' ? (pl.rooms || []).find(r => r.id === ui.sel.id) : null;
  if (selRoom && G.comps[selRoom._c]) { /* evidenzia l'ambiente */ const cc = G.comps[selRoom._c]; s += `<g fill="var(--accbg)">` + roomRects(cc) + '</g>'; }
  if (ui.guide && ui.guide.room != null && !selRoom && G.comps[ui.guide.room]) s += `<g fill="var(--accbg)">` + roomRects(G.comps[ui.guide.room]) + '</g>';   // stanza della misura guidata
  const selPieno = selRoom &&G.comps[selRoom._c] && !G.comps[selRoom._c].room;
  const lv = l => !lOff(l === 'R' ? 'R' : l === 'P' ? 'P' : l === 'W' ? 'W' : l === 'E' ? 'E' : 'I');   // muri, ringhiere, superfici e infissi per layer
  s += `<g fill="${GN ? '#9a9ea6' : 'var(--wI)'}" fill-opacity=".6">` + (G.fpolys || []).filter(poly => poly.l === 'E' && lv('E')).map(poly => `<path fill-rule="evenodd" d="${poly.map(r => 'M' + r.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' L') + ' Z').join(' ')}"/>`).join('')
    + G.fills.filter(b => b[4] === 'E' && lv('E')).map(b => `<rect x="${X(b[0])}" y="${Y(b[3])}" width="${(b[2] - b[0]) * v.s + 0.3}" height="${(b[3] - b[1]) * v.s + 0.3}"/>`).join('') + '</g>';
  s += '<g fill="var(--wR)" fill-opacity=".35">' + (G.fpolys || []).filter(poly => poly.l === 'W' && lv('W')).map(poly => `<path fill-rule="evenodd" d="${poly.map(r => 'M' + r.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' L') + ' Z').join(' ')}"/>`).join('')
    + G.fills.filter(b => b[4] === 'W' && lv('W')).map(b => `<rect x="${X(b[0])}" y="${Y(b[3])}" width="${(b[2] - b[0]) * v.s + 0.3}" height="${(b[3] - b[1]) * v.s + 0.3}"/>`).join('') + '</g>';
  s += '<g fill="var(--wall)">' + G.fills.filter(b => b[4] !== 'W' && b[4] !== 'E' && lv(b[4] || 'P')).map(b => `<rect x="${X(b[0])}" y="${Y(b[3])}" width="${(b[2] - b[0]) * v.s + 0.3}" height="${(b[3] - b[1]) * v.s + 0.3}"/>`).join('')
    + (lOff('P') && lOff('I') ? [] : G.wedges || []).map(q => `<path d="M${q.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' L')} Z"/>`).join('')
    + (G.fpolys || []).filter(poly => poly.l !== 'W' && poly.l !== 'E' && lv(poly.l || 'P')).map(poly => `<path fill-rule="evenodd" d="${poly.map(r => 'M' + r.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' L') + ' Z').join(' ')}"/>`).join('') + '</g>';
  if (selPieno) s += `<g fill="var(--acc)" fill-opacity="${selOp}">` + roomRects(G.comps[selRoom._c]) + '</g>';
  (G.ops || []).filter(o => o.bad && o.at).forEach(o => { const d = o.I.t, q = [o.at(o.s0, -0.03), o.at(o.s1, -0.03), o.at(o.s1, d + 0.03), o.at(o.s0, d + 0.03)];
    s += `<path d="M${q.map(v => X(v[0]).toFixed(1) + ' ' + Y(v[1]).toFixed(1)).join(' L')} Z" fill="var(--bad)" fill-opacity=".3" stroke="var(--bad)" stroke-width="2" stroke-dasharray="5 3"/>`; });
  if (ui.sel && ui.sel.k === 'a') { const o = G.ops.find(o => o.ap.id === ui.sel.ap && o.at); if (o) { const d = o.I.t, q = [o.at(o.s0, -0.04), o.at(o.s1, -0.04), o.at(o.s1, d + 0.04), o.at(o.s0, d + 0.04)];
    s += `<path d="M${q.map(v => X(v[0]).toFixed(1) + ' ' + Y(v[1]).toFixed(1)).join(' L')} Z" fill="var(--accbg)" stroke="var(--acc)" stroke-width="2" opacity=".85"/>`; } }
  if (!lOff('R')) G.ops.filter(o => o.dsym).forEach(o => { const S = o.dsym, sd = selDoor(), selD = !!sd && sd.ap.id === o.ap.id, c = selD ? 'var(--acc)' : 'var(--wR)', P2 = q => X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1);
    S.pl.forEach(P => { s += `<path d="M${P.pts.map(P2).join(' L')}${P.c ? ' Z' : ''}" fill="${P.c ? 'var(--cv)' : 'none'}" stroke="${c}" stroke-width="${selD ? 2 : 1.2}" stroke-linejoin="round"/>`; });
    S.arcs.forEach(A => { s += `<polyline points="${arcPts(A).map(q => X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join(' ')}" fill="none" stroke="${c}" stroke-width="${selD ? 1.6 : 1}"/>`; });
    S.dash.forEach(([a, b]) => { s += `<path d="M${P2(a)} L${P2(b)}" stroke="${c}" stroke-width="${selD ? 1.6 : 1.1}" stroke-dasharray="5 3"/>`; }); });
  if (!lOff('R')) G.ops.filter(o => o.ap.tipo === 'varco' && o.at).forEach(o => [0, o.I.t].forEach(off => { const a = o.at(o.s0, off), b = o.at(o.s1, off); s += `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="var(--mut)" stroke-width="1" stroke-dasharray="4 3"/>`; }));
  s += G.walls.filter(w => lv(w.l)).map(w => `<path d="M${w.pts.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' L')}${w.closed ? ' Z' : ''}" fill="none" stroke="${col[w.l]}" stroke-width="${sw[w.l]}"/>`).join('');
  s += G.lines.filter(l => lv(l.l)).map(l => `<line x1="${X(l.a[0])}" y1="${Y(l.a[1])}" x2="${X(l.b[0])}" y2="${Y(l.b[1])}" stroke="${col[l.l]}" stroke-width="${sw[l.l]}"/>`).join('');
  s += G.tris.filter(t => lv(t.l)).map(t => `<path d="M${t.pts.map(p => X(p[0]) + ' ' + Y(p[1])).join(' L')} Z" fill="${col[t.l]}"/>`).join('');
  s += sezPianta(pl);
  // scale
  if (!lOff('P')) (pl.pil || []).concat(ui.pilGhost || []).forEach(p => { const on = p === ui.pilGhost || (ui.sel && ui.sel.k === 'pil' && ui.sel.id === p.id) || inM('pil', p.id);
    s += `<polygon class="pil" points="${pilRing(p).map(q => X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join(' ')}" fill="${on ? 'var(--acc)' : 'var(--wP)'}" stroke="${on ? 'var(--acc)' : 'var(--wP)'}" stroke-width="1.2" stroke-linejoin="miter"/>`; });
  if (!lOff('S')) (pl.stairs || []).forEach(st => { s += stairSvg(st, (ui.sel && ui.sel.k === 's' && ui.sel.id === st.id) || inM('s', st.id), false); });
  if (ui.scGhost) s += stairSvg(ui.scGhost, false, true);
  // muri della selezione a finestra
  if (ui.sel && ui.sel.k === 'm') ui.sel.w.forEach(id => { const I = G.T.info.get(id); if (I) s += `<line x1="${X(I.a.x + (I.H ? 0 : I.o))}" y1="${Y(I.a.y + (I.H ? I.o : 0))}" x2="${X(I.b.x + (I.H ? 0 : I.o))}" y2="${Y(I.b.y + (I.H ? I.o : 0))}" stroke="var(--acc)" stroke-width="${Math.max(8, I.t * v.s)}" stroke-opacity="${selOp}" stroke-linecap="butt"/>`; });
  // muro selezionato
  if (ui.sel && ui.sel.k === 'w') { const J = G.T.oinfo && G.T.oinfo.get(ui.sel.id); if (J) s += `<line x1="${X(J.a.x)}" y1="${Y(J.a.y)}" x2="${X(J.b.x)}" y2="${Y(J.b.y)}" stroke="var(--acc)" stroke-width="${Math.max(8, J.t * v.s)}" stroke-opacity="${selOp}" stroke-linecap="butt"/>`; }
  if (ui.sel && ui.sel.k === 'w') { const I = G.T.info.get(ui.sel.id); if (I) s += `<line x1="${X(I.a.x + (I.H ? 0 : I.o))}" y1="${Y(I.a.y + (I.H ? I.o : 0))}" x2="${X(I.b.x + (I.H ? 0 : I.o))}" y2="${Y(I.b.y + (I.H ? I.o : 0))}" stroke="var(--acc)" stroke-width="${Math.max(8, I.t * v.s)}" stroke-opacity="${selOp}" stroke-linecap="butt"/>`; }
  // nodi
  if (ui.mode === 'draw') s += pl.nodes.map(n => `<circle cx="${X(n.x)}" cy="${Y(n.y)}" r="3" fill="var(--acc)"/>`).join('');
  // misure sulle facce (lato per lato, stanza per stanza)
  ui.rbb = new Map(); ui.pbb = []; const K = ui.bk = Math.min(1.3, Math.max(0.3, v.s / 70));
  // le caselle non si coprono: una che finirebbe sopra un'altra si sposta più in fuori
  const placed = [], ovl = b => placed.some(q => b[0] < q[0] + q[2] + 2 && q[0] < b[0] + b[2] + 2 && b[1] < q[1] + q[3] + 2 && q[1] < b[1] + b[3] + 2);
  const freeAt = (x, y, H, val, nS, step, max = 2) => { const txt = isFinite(val) ? f2(val) : '', bw = (txt ? Math.max(35, txt.length * 7 + 10) : 37) * K, bh = 19 * K;
    for (let k = 0; ; k++) { const bx = H ? [x - bw / 2, y - bh / 2, bw, bh] : [x - bh / 2, y - bw / 2, bh, bw]; if (!ovl(bx) || k >= max) { placed.push(bx); return [x, y, k]; } x += nS[0] * (step || 22 * K); y += nS[1] * (step || 22 * K); } };
  const FOC = ui.mnew ? focusComps() : new Set(), apComp = new Map();
  // grafica nuova: i nomi delle stanze si piazzano per primi (le quote si scostano da loro) e nelle stanze strette si rimpiccioliscono
  if (ui.mnew && ui.labels) (pl.rooms || []).forEach(r => { const cc = G.comps[r._c]; if (!cc || !cc.room) return; const fs = labFs(r, cc), w = Math.max(String(r.nome || '').length * fs * 0.62, 30);
    placed.push([X(cc.label[0]) - w / 2, Y(cc.label[1]) - 2 - fs, w, fs * 2.2]); });
  const QV = !lOff('Q');   // quote e misure
  if (QV && v.s >= 18) measItems().forEach(it => { if (it.o || (!ui.mnew && !it.pil)) return; if (it.w) { apComp.set(it.ap.id, it.comp); return; }
    const H = it.H, sg = it.sg, foc = FOC.has(it.comp), cur = ui.guide && ui.guide.cur === it.k, ed = ui.inl && it.k && ui.inl.key === it.k, sel = !!ui.sel && (it.pil ? ui.sel.k === 'pil' && ui.sel.id === it.pil : ui.sel.k === 'w' && it.r.walls.some(x => x.id === ui.sel.id));
    const cb = it.tot && G.comps[it.comp] && G.comps[it.comp].bbox, deep = cb ? (H ? cb[3] - cb[1] : cb[2] - cb[0]) * v.s : 0;
    const d0 = it.pil ? 0 : (it.tot ? (deep > 190 * K ? 70 : 44) : 12) * K, P = (al, d) => H ? [X(al), Y(it.face) - sg * d] : [X(it.face) + sg * d, Y(al)];
    const A = P(it.a, d0), B = P(it.b, d0), M = P((it.a + it.b) / 2, d0);
    if (it.st === 'x' && !it.tot && !foc && !cur && !ed && !sel) {   // da misurare: solo un pallino a metà del tratto
      const r0 = Math.max(3, 4.5 * K); s += `<circle cx="${M[0].toFixed(1)}" cy="${M[1].toFixed(1)}" r="${r0.toFixed(1)}" fill="var(--todo)" stroke="var(--cv)" stroke-width="1.5"/>`;
      if (it.hb) ui.pbb.push({box:[M[0] - 12, M[1] - 12, 24, 24], hb:it.hb}); return; }
    if (it.st === 'd' && !foc && !cur && !ed && !sel) return;   // ricavata: si vede toccando la stanza
    const col = cur || ed ? 'var(--acc)' : it.bad ? 'var(--bad)' : it.st === 'm' ? 'var(--ink)' : it.st === 'd' ? 'var(--mut)' : 'var(--todo)';
    if (cur) s += `<path d="M${A[0].toFixed(1)} ${A[1].toFixed(1)}L${B[0].toFixed(1)} ${B[1].toFixed(1)}" stroke="var(--acc)" stroke-width="10" stroke-opacity=".28" stroke-linecap="round" fill="none"/>`;   // tratto della misura guidata
    const tk = q => `M${(q[0] - 3.5 * K).toFixed(1)} ${(q[1] + 3.5 * K).toFixed(1)}L${(q[0] + 3.5 * K).toFixed(1)} ${(q[1] - 3.5 * K).toFixed(1)}`;
    s += `<path d="M${A[0].toFixed(1)} ${A[1].toFixed(1)}L${B[0].toFixed(1)} ${B[1].toFixed(1)}${tk(A)}${tk(B)}" stroke="${col}" stroke-width="${(cur ? 2.4 : 1.1) * Math.max(.7, K)}" fill="none" ${it.st === 'x' ? `stroke-dasharray="${(4 * K).toFixed(1)} ${(3 * K).toFixed(1)}"` : ''} stroke-opacity="${it.st === 'm' && !cur ? .7 : 1}"/>`;
    const txt = isFinite(it.val) ? f2(it.val) : '', Lpx = Math.abs(it.b - it.a) * v.s, tw = Math.max(35, txt.length * 7 + 10) * K, short = Lpx < tw + 6;
    const T0 = P((it.a + it.b) / 2, d0 + (short ? 22 : 9) * K), [tx, ty, kk] = freeAt(T0[0], T0[1], H, it.val, H ? [0, -sg] : [sg, 0], 12 * K, 2);
    if (short || kk) s += `<line x1="${M[0].toFixed(1)}" y1="${M[1].toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="${col}" stroke-width=".8" stroke-opacity=".6"/>`;
    if (it.st === 'x' && it.tot && !foc && !cur && !ed && !sel) {   // totale da prendere: linea intera tratteggiata e pallino
      s += `<circle class="totd" cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${Math.max(3, 4.5 * K).toFixed(1)}" fill="var(--todo)" stroke="var(--cv)" stroke-width="1.5"/>`;
      if (it.hb) ui.pbb.push({box:[tx - 12, ty - 12, 24, 24], hb:it.hb}); return; }
    if (it.st === 'x' || ed || cur) { const b = mbox(tx, ty, H, it.st === 'x' ? NaN : it.val, it.st === 'm', it.bad, ed || cur, sel); s += b.s; if (it.hb) ui.pbb.push({box:b.box, hb:it.hb}); return; }
    s += dimTxt(tx, ty, H, txt, col, it.st === 'm' ? 700 : 500, it.st === 'm' && !it.bad);
    const bw = tw, bh = 19 * K; if (it.hb) ui.pbb.push({box:H ? [tx - bw / 2, ty - bh / 2, bw, bh] : [tx - bh / 2, ty - bw / 2, bh, bw], hb:it.hb}); });
  if (QV && !ui.mnew && v.s >= 18) G.runs.forEach(r => {
    if (r.ext || r.pieno) return;
    const m = r.mis > 0, bad = m && Math.abs(r.diff || 0) > TOL, off = r.t / 2 * v.s + 9 * K;
    const lx = (r.P.x + r.Q.x) / 2 + (r.H ? 0 : r.o), ly = (r.P.y + r.Q.y) / 2 + (r.H ? r.o : 0), off2 = off + 5 * K;
    const tx = r.H ? X(lx) : X(lx) + r.sg * off2, ty = r.H ? Y(ly) - r.sg * off2 : Y(ly);
    const sel = ui.sel && ui.sel.k === 'w' && r.walls.some(x => x.id === ui.sel.id), edit = ui.inl && ui.inl.key === r.key;
    if (r.chain) {   // lato con vani: una casella per ogni tratto di muro (parziali), il totale non si scrive
      r.chain.pcs.forEach(pc => { if (pc.len < 0.02 && !(pc.meas >= 0)) return;
        const al = (pc.a + pc.b) / 2, pm = pc.meas >= 0, val0 = pm ? pc.meas : pc.known ? pc.len : NaN;
        const [px, py] = freeAt(r.H ? X(al) : X(lx) + r.sg * off2, r.H ? Y(ly) - r.sg * off2 : Y(al), r.H, val0, r.H ? [0, -r.sg] : [r.sg, 0]);
        const hb = r.chain.stair ? (pc.sp ? {kind:'sp', rk:r.key, st:pc.sp.st, side:pc.sp.side, wid:r.walls[0].id} : null) : {kind:'p', rk:r.key, nx:pc.nx ? pc.nx.id : '', pv:pc.pv ? pc.pv.id : '', last:pc.last, wid:r.walls[0].id};
        const b = mbox(px, py, r.H, pm ? pc.meas : pc.known ? pc.len : NaN, pm, pm && Math.abs(pc.diff || 0) > TOL, hb && ui.inl && ui.inl.key === hbKey(hb), sel);
        s += b.s; if (hb) ui.pbb.push({box:b.box, hb}); });
      return; }
    // casella toccabile: vuota se manca la misura, con il valore se c'è
    // casella toccabile: vuota se manca la misura, con il valore se c'è, grigio se si ricava dalle altre misure
    const b = mbox(tx, ty, r.H, m ? r.mis : r.det ? r.face : NaN, m, bad, edit, sel), bx = b.box; placed.push(bx); s += b.s;
    ui.rbb.set(r.key, bx);
  });
  // i nomi degli ambienti restano liberi: le larghezze dei vani si scostano
  if (!ui.mnew && ui.labels) (pl.rooms || []).forEach(r => { const cc = G.comps[r._c]; if (!cc || !cc.room) return; const fs = Math.max(6, Math.min(15, v.s * 0.22)), w = Math.max(String(r.nome || '').length * fs * 0.62, 60);
    placed.push([X(cc.label[0]) - w / 2, Y(cc.label[1]) - 2 - fs, w, fs * 2.2]); });
  // larghezza dei vani: linea perpendicolare al muro verso l'ambiente e numero lungo la linea (come nel disegno)
  if (QV && v.s >= 18 && G.T.oinfo) G.T.oinfo.forEach(J => { const w = J.w, F = G.oblFace.get(w.id); if (!F) return; const rif = w.rif === 'est' || w.rif === 'asse' ? w.rif : 'int';
    const sd = rif === 'est' ? -F.side : F.side, off = rif === 'asse' ? 0 : J.t / 2 + 24 * K / v.s, m = [(J.a.x + J.b.x) / 2 + J.n[0] * sd * off, (J.a.y + J.b.y) / 2 + J.n[1] * sd * off];
    const hb = {kind:'ob', id:w.id}, ed = ui.inl && ui.inl.key === hbKey(hb), mis = num(w.mis) > 0, bad = OBLBAD.has(w.id) || (G.oblBad && G.oblBad.has(w.id));
    const b = mbox(X(m[0]), Y(m[1]), true, mis ? num(w.mis) : F[rif], mis, bad, ed || (ui.guide && ui.guide.cur === hbKey(hb)), ui.sel && ui.sel.k === 'w' && ui.sel.id === w.id, {prop:!mis && !oblChain(pl, w)});
    s += b.s; ui.pbb.push({box:b.box, hb}); });
  // muri obliqui con aperture: parziali lungo la faccia (linea di quota parallela al muro) e larghezze dei vani (linea perpendicolare)
  if (QV && v.s >= 18 && (G.ochains || []).length) measItems().forEach(it => { if (!it.oc && !it.ow) return;
    const ch = it.oc || it.ow, I = ch.I, h = I.t / 2, sg = ch.sg, nS = [I.n[0] * sg, -I.n[1] * sg];   // verso la stanza, sullo schermo
    const selW = ui.sel && (ui.sel.k === 'w' || ui.sel.k === 'a') && ui.sel.id === ch.w.id, foc = !ui.mnew || FOC.has(it.comp) || selW;
    const cur = ui.guide && ui.guide.cur === it.k, ed = !!(ui.inl && it.k && ui.inl.key === it.k), S = (al, px) => { const q = apPt(I, al, sg * h); return [X(q[0]) + nS[0] * px, Y(q[1]) + nS[1] * px]; };
    const txt = isFinite(it.val) ? f2(it.val) : '', bw = (txt ? Math.max(35, txt.length * 7 + 10) : 37) * K, bh = 19 * K, ext = (Math.abs(nS[0]) * bw + Math.abs(nS[1]) * bh) / 2;
    const col = cur || ed ? 'var(--acc)' : it.bad ? 'var(--bad)' : it.st === 'm' ? 'var(--ink)' : it.st === 'd' ? 'var(--mut)' : 'var(--todo)', r0 = Math.max(3, 4.5 * K);
    const dot = q => { s += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${r0.toFixed(1)}" fill="var(--todo)" stroke="var(--cv)" stroke-width="1.5"/>`; if (it.hb) ui.pbb.push({box:[q[0] - 12, q[1] - 12, 24, 24], hb:it.hb}); };
    const label = (C, H0) => { const [tx, ty] = freeAt(C[0], C[1], true, it.val, nS, 12 * K, 2);
      if (H0) s += `<line x1="${H0[0].toFixed(1)}" y1="${H0[1].toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="${col}" stroke-width=".8" stroke-opacity=".6"/>`;
      if (it.st === 'x' || ed || cur || !ui.mnew) { const b = mbox(tx, ty, true, it.val, it.st === 'm', it.bad, ed || cur, selW, {prop:it.st === 'x' && isFinite(it.val)}); s += b.s; if (it.hb) ui.pbb.push({box:b.box, hb:it.hb}); return; }
      s += dimTxt(tx, ty, true, txt, col, it.st === 'm' ? 700 : 500, it.st === 'm' && !it.bad); if (it.hb) ui.pbb.push({box:[tx - bw / 2, ty - bh / 2, bw, bh], hb:it.hb}); };
    if (it.oc) { const pc = it.pc, d0 = 12 * K, A = S(pc.a, d0), B = S(pc.b, d0), M = S((pc.a + pc.b) / 2, d0);
      if (it.st === 'x' && !foc && !cur && !ed) { dot(M); return; }
      if (it.st === 'd' && !foc && !cur && !ed) return;
      if (cur) s += `<path d="M${A[0].toFixed(1)} ${A[1].toFixed(1)}L${B[0].toFixed(1)} ${B[1].toFixed(1)}" stroke="var(--acc)" stroke-width="10" stroke-opacity=".28" stroke-linecap="round" fill="none"/>`;
      const tk = q => `M${(q[0] - 3.5 * K).toFixed(1)} ${(q[1] + 3.5 * K).toFixed(1)}L${(q[0] + 3.5 * K).toFixed(1)} ${(q[1] - 3.5 * K).toFixed(1)}`;
      s += `<path d="M${A[0].toFixed(1)} ${A[1].toFixed(1)}L${B[0].toFixed(1)} ${B[1].toFixed(1)}${tk(A)}${tk(B)}" stroke="${col}" stroke-width="${(cur ? 2.4 : 1.1) * Math.max(.7, K)}" fill="none" ${it.st === 'x' ? `stroke-dasharray="${(4 * K).toFixed(1)} ${(3 * K).toFixed(1)}"` : ''}/>`;
      const short = Math.hypot(B[0] - A[0], B[1] - A[1]) < 40 * K; label(S((pc.a + pc.b) / 2, d0 + (short ? 22 : 6) * K + ext), short ? M : null); return; }
    // larghezza del vano: linea che esce dal centro del vano verso la stanza
    const m = (it.oa + it.ob) / 2, L1 = 28 * K, F0 = S(m, 0), E = S(m, L1);
    if (ui.mnew && !ed && !cur && !(ui.sel && ui.sel.k === 'a' && ui.sel.ap === it.ap.id) && !foc && it.st === 'x') { s += `<line x1="${F0[0].toFixed(1)}" y1="${F0[1].toFixed(1)}" x2="${E[0].toFixed(1)}" y2="${E[1].toFixed(1)}" stroke="var(--wR)" stroke-width="1"/>`; dot(E); return; }
    s += `<line x1="${F0[0].toFixed(1)}" y1="${F0[1].toFixed(1)}" x2="${E[0].toFixed(1)}" y2="${E[1].toFixed(1)}" stroke="var(--wR)" stroke-width="1"/>`;
    label(S(m, L1 + ext + 2 * K), null); });
  if (QV && v.s >= 18) G.ops.forEach(o => { const I = o.I; if (!(I.t > 0) || I.obl) return;
    // finestra incassata: la luce si scrive dalla sua faccia, la parte larga dall'altra
    const parts = o.inc ? [{prop:!!o.ap.l2p, val:num(o.ap.l2), hb:{kind:'w2', ap:o.ap.id}, sg:o.inc.lw, m:(o.inc.w0 + o.inc.w1) / 2}, {prop:!!o.ap.lp, val:num(o.ap.l), hb:{kind:'w', ap:o.ap.id}, sg:-o.inc.lw, m:(o.s0 + o.s1) / 2}]
      : [{prop:!!o.ap.lp, val:num(o.ap.l), hb:{kind:'w', ap:o.ap.id}, sg:0, m:(o.s0 + o.s1) / 2}];
    parts.forEach(pt => {
    const prop = pt.prop, txt = f2(pt.val), bw = Math.max(35, txt.length * 7 + 10) * K, L1 = 28 * K, al = axC(I.a, I.H) + pt.m;
    // di norma verso l'ambiente; se lì è pieno e dall'altra parte del muro c'è un altro ambiente, si scrive di là
    const geo = sg => { const f = (I.H ? I.a.y : I.a.x) + (I.o || 0) + sg * I.t / 2, F = I.H ? [X(al), Y(f)] : [X(f), Y(al)], nS = I.H ? [0, -sg] : [sg, 0];
      const c = [F[0] + nS[0] * (L1 + bw / 2), F[1] + nS[1] * (L1 + bw / 2)], bx = I.H ? [c[0] - 9.5 * K, c[1] - bw / 2, 19 * K, bw] : [c[0] - bw / 2, c[1] - 9.5 * K, bw, 19 * K]; return {F, nS, c, bx}; };
    let sg = pt.sg || o.side || 1; if (!pt.sg && ovl(geo(sg).bx) && o.sides && o.sides[sg > 0 ? 1 : 0] >= 0 && !ovl(geo(-sg).bx)) sg = -sg;
    const g = geo(sg), hb = pt.hb, ed = ui.inl && ui.inl.key === hbKey(hb);
    placed.push(g.bx);
    s += `<line x1="${g.F[0]}" y1="${g.F[1]}" x2="${g.F[0] + g.nS[0] * L1}" y2="${g.F[1] + g.nS[1] * L1}" stroke="var(--wR)" stroke-width="1"/>`;
    if (ui.mnew && !ed && !(ui.guide && ui.guide.cur === hbKey(hb))) { const foc = FOC.has(apComp.get(o.ap.id)) || (ui.sel && ui.sel.k === 'a' && ui.sel.ap === o.ap.id);
      if (!prop) { s += dimTxt(g.c[0], g.c[1], !I.H, txt, 'var(--ink)', 700, true); ui.pbb.push({box:g.bx, hb}); return; }
      if (!foc) { const q = [g.F[0] + g.nS[0] * L1, g.F[1] + g.nS[1] * L1], r0 = Math.max(3, 4.5 * K); s += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${r0.toFixed(1)}" fill="var(--todo)" stroke="var(--cv)" stroke-width="1.5"/>`; ui.pbb.push({box:[q[0] - 12, q[1] - 12, 24, 24], hb}); return; } }
    const b = mbox(g.c[0], g.c[1], !I.H, pt.val, !prop, false, ed || (ui.guide && ui.guide.cur === hbKey(hb)), false, {prop});
    s += b.s; ui.pbb.push({box:b.box, hb}); }); });
  // quote libere
  if (QV) (G.dims || []).forEach(q => { const d = q.d;
    if (q.dg) { const A = [X(q.a[0]), Y(q.a[1])], B = [X(q.b[0]), Y(q.b[1])], sel = (ui.sel && ui.sel.k === 'q' && ui.sel.id === d.id) || inM('q', d.id), m = q.meas > 0, bad = m && Math.abs(q.diff || 0) > TOL, col = sel ? 'var(--acc)' : bad ? 'var(--bad)' : 'var(--ink)';
      s += `<path d="M${A[0]} ${A[1]}L${B[0]} ${B[1]}" stroke="${col}" stroke-width="${sel ? 2 : 1.1}" stroke-dasharray="7 4" fill="none"/><circle cx="${A[0]}" cy="${A[1]}" r="3" fill="${col}"/><circle cx="${B[0]}" cy="${B[1]}" r="3" fill="${col}"/>`;
      const hb = {kind:'q', id:d.id}, qed = ui.inl && ui.inl.key === hbKey(hb), b = mbox(A[0] + (B[0] - A[0]) * 0.3, A[1] + (B[1] - A[1]) * 0.3, true, m ? q.meas : q.known ? q.len : NaN, m, bad, qed, sel, {prop:!m && !q.known});   // a un terzo: il centro è del nome della stanza
      s += b.s; ui.pbb.push({box:b.box, hb}); return; }
    const pa = d.H ? q.a[1] + d.o : q.a[0] + d.o;
    const c1 = d.H ? [X(q.a[0]), Y(pa)] : [X(pa), Y(q.a[1])], c2 = d.H ? [X(q.b[0]), Y(pa)] : [X(pa), Y(q.b[1])], A = [X(q.a[0]), Y(q.a[1])], B = [X(q.b[0]), Y(q.b[1])];
    const sel = (ui.sel && ui.sel.k === 'q' && ui.sel.id === d.id) || inM('q', d.id), m = q.meas > 0, bad = m && Math.abs(q.diff || 0) > TOL, col = sel ? 'var(--acc)' : bad ? 'var(--bad)' : 'var(--ink)';
    const tick = p => `M${p[0] - 4} ${p[1] + 4}L${p[0] + 4} ${p[1] - 4}`;
    s += `<path d="M${A[0]} ${A[1]}L${c1[0]} ${c1[1]}M${B[0]} ${B[1]}L${c2[0]} ${c2[1]}" stroke="${col}" stroke-width=".8" stroke-opacity=".55" stroke-dasharray="3 3" fill="none"/>`;
    s += `<path d="M${c1[0]} ${c1[1]}L${c2[0]} ${c2[1]}${tick(c1)}${tick(c2)}" stroke="${col}" stroke-width="${sel ? 2.2 : 1.3}" fill="none"/>`;
    const mx = (c1[0] + c2[0]) / 2, my = (c1[1] + c2[1]) / 2, hb = {kind:'q', id:d.id};
    const qx = d.H ? mx : mx - 13 * K, qy = d.H ? my - 13 * K : my, qed = ui.inl && ui.inl.key === hbKey(hb);
    if (ui.mnew && !qed && !sel && (m || q.known)) { const t = f2(m ? q.meas : q.len), tw = Math.max(35, t.length * 7 + 10) * K, bh = 19 * K;
      s += dimTxt(qx, qy, d.H, t, bad ? 'var(--bad)' : m ? 'var(--ink)' : 'var(--mut)', m ? 700 : 500, m && !bad); ui.pbb.push({box:d.H ? [qx - tw / 2, qy - bh / 2, tw, bh] : [qx - bh / 2, qy - tw / 2, bh, tw], hb}); return; }
    if (ui.mnew && !qed && !sel) { const r0 = Math.max(3, 4.5 * K); s += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="${r0.toFixed(1)}" fill="var(--todo)" stroke="var(--cv)" stroke-width="1.5"/>`; ui.pbb.push({box:[mx - 12, my - 12, 24, 24], hb}); return; }
    const b = mbox(qx, qy, d.H, m ? q.meas : q.known ? q.len : NaN, m, bad, qed, sel);
    s += b.s; ui.pbb.push({box:b.box, hb}); });
  if (ui.placeDim && ui.dimHover) { const h = ui.dimHover, c = [X(h.x), Y(h.y)];
    if (h.seg) s += `<line x1="${X(h.seg[0][0])}" y1="${Y(h.seg[0][1])}" x2="${X(h.seg[1][0])}" y2="${Y(h.seg[1][1])}" stroke="var(--acc)" stroke-width="5" stroke-opacity=".3"/>`;
    s += h.snap === 'c' ? `<rect x="${c[0] - 6}" y="${c[1] - 6}" width="12" height="12" fill="none" stroke="var(--acc)" stroke-width="2"/>` : `<path d="M${c[0] - 6} ${c[1] - 6}L${c[0] + 6} ${c[1] + 6}M${c[0] + 6} ${c[1] - 6}L${c[0] - 6} ${c[1] + 6}" stroke="var(--acc)" stroke-width="2"/>`; }
  if (ui.placeDim && ui.dimA) { const a = [X(ui.dimA.x), Y(ui.dimA.y)];
    s += `<circle cx="${a[0]}" cy="${a[1]}" r="6" fill="none" stroke="var(--acc)" stroke-width="2.5"/><text x="${a[0] + 10}" y="${a[1] - 10}" font-size="12" fill="var(--acc)" font-weight="700" paint-order="stroke" stroke="var(--cv)" stroke-width="3">partenza · tocca il filo di arrivo</text>`; }
  if (ui.incl && !ui.incl.done) s += inclDraw(X, Y);
  // quote esterne delle facciate
  ui.fbb = new Map();
  const QF = QV && v.s >= 14 ? quoteFuori(pl) : null;
  if (QF) G.facs.forEach(fc => {
    if (fc.interno) return;
    // il numero compare solo se l'hai misurato o se si ricava dalle tue misure; altrimenti casella vuota
    const sg = fc.out, m = fc.mis > 0, bad = m && Math.abs(fc.diff || 0) > TOL, val = m ? fc.mis : (fc.sum != null ? fc.sum : fc.tot), show = m || (fc.det && isFinite(val));
    const colr = bad ? 'var(--bad)' : m ? 'var(--ink)' : 'var(--mut)', txt = show ? f2(val) : '';
    const tw = (show ? txt.length * 7.6 + 8 : 37) * K, gap = Math.max(v.s, 30) + QF.fila.get(fc) * Math.max(0.45 * v.s, 24), edit = ui.inl && ui.inl.key === fc.key;
    const empty = (cx, cy, vert) => { if (ui.mnew && !edit) { const r0 = Math.max(3, 4.5 * K); return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r0.toFixed(1)}" fill="var(--todo)" stroke="var(--cv)" stroke-width="1.5"/>`; }
      const b = vert ? [cx - 9.5 * K, cy - tw / 2, 19 * K, tw] : [cx - tw / 2, cy - 9.5 * K, tw, 19 * K];
      return `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="5" fill="var(--cv)" fill-opacity=".95" stroke="${edit ? 'var(--acc)' : 'var(--mut)'}" stroke-width="1.5" stroke-dasharray="5 3"/>`; };
    if (fc.H) {
      const yf = SY(QF.E[sg > 0 ? 3 : 1]) - sg * gap, x0 = X(fc.a0), x1 = X(fc.a1), xm = (x0 + x1) / 2, yt = yf - sg * 10 * K;
      s += `<path d="M${x0} ${yf}H${x1}M${x0} ${yf - 5}V${yf + 5}M${x1} ${yf - 5}V${yf + 5}" stroke="${colr}" stroke-width="1" fill="none" ${show ? '' : 'stroke-opacity=".5"'}/>`;
      s += show ? `<text x="${xm}" y="${yt}" font-size="${(12.5 * K).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="${colr}" font-weight="${m ? 700 : 500}" paint-order="stroke" stroke="var(--cv)" stroke-width="3">${txt}</text>` : empty(xm, yt, false);
      ui.fbb.set(fc.key, [xm - tw / 2, yt - 10 * K, tw, 20 * K]);
    } else {
      const xf = X(QF.E[sg > 0 ? 2 : 0]) + sg * gap, y0 = Y(fc.a0), y1 = Y(fc.a1), ym = (y0 + y1) / 2, xt = xf + sg * 10 * K;
      s += `<path d="M${xf} ${y0}V${y1}M${xf - 5} ${y0}H${xf + 5}M${xf - 5} ${y1}H${xf + 5}" stroke="${colr}" stroke-width="1" fill="none" ${show ? '' : 'stroke-opacity=".5"'}/>`;
      s += show ? `<text x="${xt}" y="${ym}" font-size="${(12.5 * K).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="${colr}" font-weight="${m ? 700 : 500}" transform="rotate(-90 ${xt} ${ym})" paint-order="stroke" stroke="var(--cv)" stroke-width="3">${txt}</text>` : empty(xt, ym, true);
      ui.fbb.set(fc.key, [xt - 10 * K, ym - tw / 2, 20 * K, tw]);
    }
  });
  // ambienti
  if (ui.labels) (pl.rooms || []).forEach(r => { const cc = G.comps[r._c]; if (!cc || !cc.room) return; const fs = ui.mnew ? labFs(r, cc) : Math.max(6, Math.min(15, v.s * 0.22));
    const pv = `${X(cc.label[0]).toFixed(1)} ${(Y(cc.label[1]) - fs * 0.15).toFixed(1)}`;   // perno comune: girando la vista, nome e superficie restano nell'ordine giusto
    s += `<text data-pv="${pv}" x="${X(cc.label[0])}" y="${Y(cc.label[1]) - 2}" font-size="${fs}" text-anchor="middle" font-weight="600" fill="var(--ink)">${esc(r.nome)}</text><text data-pv="${pv}" x="${X(cc.label[0])}" y="${Y(cc.label[1]) + fs}" font-size="${fs * 0.85}" text-anchor="middle" fill="var(--mut)">${cc.det ? f2(cArea(cc)) + ' m²' : '… m²'}</text>`; });
  if (!lOff('H')) (pl.notes || []).forEach(n => {
    const lines = String(n.t || '').split('\n'), x = SX(n.x), y = SY(n.y), sel = (ui.sel && ui.sel.k === 'n' && ui.sel.id === n.id) || inM('n', n.id);
    const w = Math.max(40, ...lines.map(l => l.length * 7.3)) + 14, h = lines.length * 17 + 10;
    ui.nbb.set(n.id, [x, y, w, h]);
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="var(--notebg)" stroke="${sel ? 'var(--acc)' : 'var(--note)'}" stroke-width="${sel ? 2.5 : 1}"/>` +
      (n.t ? lines.map((l, i) => `<text x="${x + 7}" y="${y + 18 + i * 17}" font-size="13" fill="var(--ink)">${esc(l)}</text>`).join('') : `<text x="${x + 7}" y="${y + 18}" font-size="13" fill="var(--mut)" font-style="italic">Nota</text>`);
  });
  s += inkSvg(pl);
  if (!lOff('F')) s += pinsSvg(pl);
  renderStrip();
  if (!lOff('O')) s += nordSvg(pl, ui.sel && ui.sel.k === 'nord');
  if (ui.ghost) s += ghostSvg(ui.ghost);
  s += '<g id="trk"></g><rect id="winr" x="0" y="0" width="0" height="0" style="display:none"/>';
  s += `<polyline id="stroke" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points=""/>`;
  s += flipSvg();
  updGuide();
  svg.innerHTML = `<g id="vg"${(R && R.vrot) ? ` transform="${rotT()}"` : ''}>${s}</g>`; uprightTexts(svg.querySelector('#vg'));
  const em = $('#empty'); if (em) em.innerHTML = (pl.walls.length || (pl.notes || []).length) ? '' : `<div><b>Disegna la pianta con il dito, la penna o il mouse.</b><br>Puoi fare il contorno in un solo tratto: gli angoli si raddrizzano da soli.<br>Poi passa a «Seleziona», tocca un muro e inserisci la misura.</div>`;
}
// casella di una misura sulla tavola: piena = misura presa, numero grigio = ricavata, tratteggiata vuota = da misurare
// numero di una quota senza casella (grafica nuova); lucchetto accanto alle misure prese
function dimTxt(x, y, H, txt, col, fw, lock) { const K = ui.bk || 1, fs = 11.5 * K;
  let s = `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${col}" font-weight="${fw}" paint-order="stroke" stroke="var(--cv)" stroke-width="${(3 * K).toFixed(1)}" ${H ? '' : `transform="rotate(-90 ${x.toFixed(1)} ${y.toFixed(1)})"`}>${esc(txt)}</text>`;
  if (lock) { const tw = txt.length * 6.4 * K, c = H ? [x + tw / 2 + 6 * K, y] : [x, y - tw / 2 - 6 * K], u = 1.6 * K;
    s += `<path d="M${(c[0] - 2 * u).toFixed(1)} ${(c[1] - .2 * u).toFixed(1)}h${(4 * u).toFixed(1)}v${(3 * u).toFixed(1)}h${(-4 * u).toFixed(1)}z M${(c[0] - 1.2 * u).toFixed(1)} ${(c[1] - .2 * u).toFixed(1)}v${(-1 * u).toFixed(1)}a${(1.2 * u).toFixed(1)} ${(1.2 * u).toFixed(1)} 0 0 1 ${(2.4 * u).toFixed(1)} 0v${(1 * u).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${Math.max(.8, 1.1 * K).toFixed(2)}" stroke-opacity=".75"/>`; }
  return s; }
// nome della stanza: più piccolo se la stanza è stretta
function labFs(r, cc) { const v = ui.view, base = Math.max(6, Math.min(15, v.s * 0.22)), wpx = (cc.bbox[2] - cc.bbox[0]) * v.s * 0.8, n = Math.max(4, String(r.nome || '').length);
  return Math.max(6, Math.min(base, wpx / (n * 0.62))); }
function mbox(tx, ty, H, val, m, bad, edit, sel, o = {}) {
  const K = ui.bk || 1, txt = isFinite(val) ? f2(val) : '', bw = (txt ? Math.max(35, txt.length * 7 + 10) : 37) * K, bh = 19 * K;
  const box = H ? [tx - bw / 2, ty - bh / 2, bw, bh] : [tx - bh / 2, ty - bw / 2, bh, bw];
  const col = bad ? 'var(--bad)' : o.prop ? 'var(--mut)' : m ? 'var(--line)' : txt ? 'var(--mut)' : 'var(--acc)', dash = o.prop || (!m && !txt);
  let s = `<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" rx="${(5 * K).toFixed(1)}" fill="var(--cv)" fill-opacity=".92" stroke="${edit ? 'var(--acc)' : col}" stroke-width="${(edit || sel || (!m && !txt) ? 2 : 1) * Math.max(.6, K)}" ${dash ? `stroke-dasharray="${(5 * K).toFixed(1)} ${(3 * K).toFixed(1)}"` : ''}/>`;
  if (txt) s += `<text x="${tx}" y="${ty}" font-size="${(11 * K).toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${bad ? 'var(--bad)' : m && !o.prop ? 'var(--ink)' : 'var(--mut)'}" font-weight="${bad || sel ? 700 : m && !o.prop ? 600 : 400}" ${o.prop ? 'font-style="italic"' : ''} ${H ? '' : `transform="rotate(-90 ${tx} ${ty})"`}>${esc(txt)}</text>`;
  return {s, box};
}
const hbKey = hb => hb.kind === 'pil' ? 'pil:' + hb.id + ':' + hb.ax + ':' + hb.s : hb.kind === 'ob' ? 'ob:' + hb.id : hb.kind === 'par' ? 'par:' + hb.id + ':' + hb.sd : hb.kind === 'il' ? 'il:' + hb.id : hb.kind === 'w2' ? 'w2:' + hb.ap : hb.kind === 'ris' ? 'ris:' + hb.ap : hb.kind === 'sp' ? 'sp:' + hb.rk + ':' + hb.side : hb.kind === 'p' ? 'p:' + hb.rk + ':' + (hb.nx || 'fine') : hb.kind === 'w' ? 'w:' + hb.ap : hb.kind === 'q' ? 'q:' + hb.id : hb.key;
function roomRects(cc) {
  const v = ui.view; if (cc.ring) return `<path d="M${cc.ring.map(p => SX(p[0]).toFixed(1) + ' ' + SY(p[1]).toFixed(1)).join(' L')} Z"/>`;
  if (cc.isRect) { const b = cc.bbox; return `<rect x="${SX(b[0])}" y="${SY(b[3])}" width="${(b[2] - b[0]) * v.s}" height="${(b[3] - b[1]) * v.s}"/>`; }
  return cc.rects.map(b => `<rect x="${SX(b[0])}" y="${SY(b[3])}" width="${(b[2] - b[0]) * v.s + 0.3}" height="${(b[3] - b[1]) * v.s + 0.3}"/>`).join('');
}

/* ---- interazione con la tavola ---- */
function bindCanvas() {
  const svg = $('#svg'), ptrs = new Map(); let edDrag = null, bgTap = null, bgDrag = null, win = null, stroke = null, pan = null, pinch = null, drag = null, apDrag = null, boxTap = null, scDrag = null, fotoTap = null, nordTap = null, ndDrag = null, dimTap = null, dmDrag = null, doorTap = null, inkS = null, gom = null, inclTap = null;
  const pos = e => { const r = svg.getBoundingClientRect(); return rotPt(e.clientX - r.left, e.clientY - r.top); };
  svg.addEventListener('pointerdown', e => {
    try { svg.setPointerCapture(e.pointerId); } catch (_) {} const p = pos(e); ptrs.set(e.pointerId, p);
    if (e.pointerType === 'pen') ui.penSeen = true;
    if (ptrs.size === 2) { inclTap = null; inkS = null; if (lnS) lnStop(); lnS = null; lnLive(null); clearTimeout(inkT); gom = null; inkLive(null); win = null; winShow(null); stroke = null; pan = null; drag = null; boxTap = null; dimTap = null; dmDrag = null; closeInline(true); if (apDrag) { apDrag = null; ui.ghost = null; draw(); } const [a, b] = [...ptrs.values()]; pinch = {d:Math.hypot(a[0] - b[0], a[1] - b[1]), s:ui.view.s, mx:(a[0] + b[0]) / 2, my:(a[1] + b[1]) / 2, wx:WX((a[0] + b[0]) / 2), wy:WY((a[1] + b[1]) / 2)}; const st = $('#stroke'); if (st) st.setAttribute('points', ''); return; }
    if (ptrs.size > 2) return;
    // «Sistema inclinando un muro»: il tocco sceglie il muro o l'estremo; trascinando sposti la vista
    if (ui.incl && !ui.incl.done && ptrs.size === 1) { inclTap = p; pan = {p, vx:ui.view.x, vy:ui.view.y, moved:false}; return; }
    if (ui.alli && ptrs.size === 1) { inclTap = p; pan = {p, vx:ui.view.x, vy:ui.view.y, moved:false}; return; }
    if ((ui.mode === 'taglia' || ui.mode === 'estendi') && ptrs.size === 1 && !(ui.penSeen && e.pointerType === 'touch')) { e.preventDefault(); ptrs.delete(e.pointerId); (ui.mode === 'taglia' ? tagliaTap : estendiTap)(p); return; }
    if (ui.mode === 'paral' && ptrs.size === 1 && !(ui.penSeen && e.pointerType === 'touch')) { e.preventDefault(); ptrs.delete(e.pointerId); parTap(p); return; }
    if (ui.mode === 'sez' && ptrs.size === 1 && !(ui.penSeen && e.pointerType === 'touch')) { e.preventDefault(); ptrs.delete(e.pointerId); sezTap(p); return; }
    if ((ui.mode === 'linea' || ui.mode === 'costr') && ptrs.size === 1 && !(ui.penSeen && e.pointerType === 'touch')) { e.preventDefault();
      const s0 = lnSnap(p); ui.trk = lnTrk(); const a0 = s0 ? s0.p : track(p, [p]); lnS = {a:a0, cs:ui.mode === 'costr'}; lnS.e = {p:a0, t:s0 ? s0.t : ''}; lnLive(a0, lnS.e); trkShow(a0); ui.trk.x = ui.trk.y = null; return; }
    if ((ui.mode === 'ink' || ui.mode === 'gomma') && ptrs.size === 1 && !(ui.penSeen && e.pointerType === 'touch')) {   // con la penna, il dito sposta la vista
      e.preventDefault(); if (ui.mode === 'ink') { inkS = [p]; inkA = null; inkHold(p, inkS); inkLive(inkS); } else { gom = {undo:false}; gomAt(p, gom); } return; }
    if (ptrs.size === 1) { const fb = flipAt(p); if (fb) { e.preventDefault(); ptrs.delete(e.pointerId); flipDoor(fb.k); return; } }
    // una casella di misura sopra lo spicchio della porta (per esempio la larghezza) vince sulla porta
    const bx0 = ptrs.size === 1 && !ui.place && !ui.placeSc && !ui.placeDim && !ui.winArm ? boxAt(p) : null;
    doorTap = null; if (ptrs.size === 1 && !bx0 && !ui.place && !ui.placeSc && !ui.placeDim && !ui.winArm) { const dd = doorAt(p); if (dd) doorTap = {o:dd, p}; }
    if (!doorTap && !bx0 && (ui.selAp || (ui.mode === 'draw' && ui.sel && ui.sel.k === 'a'))) { ui.selAp = null; if (ui.mode === 'draw' && ui.sel && ui.sel.k === 'a') { ui.sel = null; renderSide(); } draw(); }
    if (doorTap && ui.mode !== 'draw' && !opAt(p)) { apDrag = {tipo:doorTap.o.ap.tipo, l:num(doorTap.o.ap.l), ap:doorTap.o.ap, w:doorTap.o.w, p0:p, moved:false}; return; }
    if (ui.placeFoto && ptrs.size === 1) { fotoTap = p; return; }
    if (ui.placeNord && ptrs.size === 1) { nordTap = p; return; }
    if (ui.bgCal && ptrs.size === 1) { bgTap = p; return; }
    if (ui.bgMove && lUse('B') && ui.sel && ui.sel.k === 'bg' && piano().bg && !piano().bg.lock && ptrs.size === 1) { const bg = piano().bg; bgDrag = {p0:p, ox:bg.ox, oy:bg.oy, moved:false}; return; }
    if (ui.winArm && ptrs.size === 1) { win = {p0:p, moved:false, pt:e.pointerType, arm:true}; return; }
    if (ui.placeDim && ptrs.size === 1) { dimTap = p; ui.dimHover = dimSnap(p); draw(); return; }
    if (ui.mode !== 'draw' && ptrs.size === 1 && nordAt(p)) { const n = piano().nord; ndDrag = {p0:p, x0:n.x, y0:n.y, moved:false}; return; }
    if (!ui.place && !ui.placeSc && !ui.placeDim && ptrs.size === 1) { const hb = boxAt(p); if (hb) { boxTap = {hb, p}; if (e.pointerType !== 'mouse') e.preventDefault(); if (ui.mode !== 'draw') return; } }
    // pannello Porte/Finestre aperto: le caselle delle misure si toccano lo stesso (parziali e larghezza della porta appena posata)
    // (tocco senza trascinare = apre la casella; trascinando dalla casella si posa l'apertura come sempre)
    if (ui.place && ui.apCat && ptrs.size === 1) { const hb = boxAt(p); if (hb) { if (e.pointerType !== 'mouse') e.preventDefault(); apDrag = {tipo:ui.place, l:num((AP_KIND[ui.place] || DEF_AP[ui.place] || {l:'0,80'}).l), moved:false, p0:p, box:hb}; return; } }
    if (ui.place) { apDrag = {tipo:ui.place, l:num((AP_KIND[ui.place] || DEF_AP[ui.place] || {l:'0,80'}).l), moved:true}; ui.ghost = ghostAt(p, apDrag.tipo, apDrag.l, null); draw(); return; }
    if (ui.placeSc && ui.apCat === 'scale' && ptrs.size === 1) { const hb = boxAt(p); if (hb) { boxTap = {hb, p}; if (e.pointerType !== 'mouse') e.preventDefault(); return; } }   // pannello aperto: le caselle si toccano lo stesso
    if (ui.placeSc === 'pil') { scDrag = {nuovo:true, pil:true}; ui.pilGhost = newPil(WX(p[0]), WY(p[1])); draw(); return; }
    if (ui.placeSc) { scDrag = {nuovo:true}; ui.scGhost = newStair(TIPI_SC[ui.placeSc] ? ui.placeSc : 'dritta', WX(p[0]), WY(p[1])); draw(); return; }
    if (ui.mode !== 'draw' && ptrs.size === 1) { const q = dimAt(p); if (q) { dmDrag = {d:q.d, p0:p, o0:q.d.o, moved:false}; return; } }
    // modifica dei gradini: pallini sulle alzate (estremi e centro); dentro la scala il resto non la sposta
    { const est = stEdOn(); if (est && ptrs.size === 1) { const h = edHandleAt(est, p); if (h) { if (e.pointerType !== 'mouse') e.preventDefault(); edDrag = Object.assign(h, {st:est, p0:p, moved:false}); return; }
      const B = stairPrims(est).bbox; if (WX(p[0]) >= B[0] - 0.1 && WX(p[0]) <= B[2] + 0.1 && WY(p[1]) >= B[1] - 0.1 && WY(p[1]) <= B[3] + 0.1) { pan = {p, vx:ui.view.x, vy:ui.view.y, moved:false}; return; } } }
    if (ui.mode !== 'draw') { const q = pilAt(p), bx = q && pilBox(q), dentro = q && WX(p[0]) >= bx[0] && WX(p[0]) <= bx[2] && WY(p[1]) >= bx[1] && WY(p[1]) <= bx[3];
      if (q && !noteAt(p) && (dentro || !opAt(p))) { scDrag = {st:q, pil:true, p0:p, x0:num(q.x), y0:num(q.y), moved:false}; return; } }
    if (ui.mode !== 'draw') { const sc = stAt(p); if (sc && !opAt(p) && !noteAt(p)) { scDrag = {st:sc, p0:p, x0:num(sc.x), y0:num(sc.y), moved:false}; return; } }
    if (ui.mode !== 'draw') { const o = opAt(p); if (o) { apDrag = {tipo:o.ap.tipo, l:num(o.ap.l), ap:o.ap, w:o.w, p0:p, moved:false}; return; } }
    const nh = ui.mode !== 'draw' ? noteAt(p) : null;
    if (nh) { drag = {n:nh, p, x0:nh.x, y0:nh.y, moved:false}; return; }
    if (ui.mode === 'draw' && e.button !== 1 && e.button !== 2) { stroke = [p]; ui.trk = trkInit(); }
    else pan = {p, vx:ui.view.x, vy:ui.view.y, moved:false};
  });
  svg.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) { if (ui.winA && ui.mode === 'select') { winShow(ui.winA, pos(e)); return; } if (ui.placeDim && e.pointerType !== 'touch') { ui.dimHover = dimSnap(pos(e)); draw(); return; } if (ui.place && e.pointerType !== 'touch') { ui.ghost = ghostAt(pos(e), ui.place, num((AP_KIND[ui.place] || DEF_AP[ui.place] || {l:'0,80'}).l), null); draw(); } return; } const p = pos(e); ptrs.set(e.pointerId, p);
    if (lnS && ptrs.size === 1) { lnS.e = lnTira(lnS.a, pos(e)); lnLive(lnS.a, lnS.e); return; }
    if (inkS && ptrs.size === 1) { const p = pos(e);
      if (inkS.dritta) { inkDritta(inkS, p); return; }
      const l = inkS[inkS.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 1.5) { inkS.push(p); inkLive(inkS); } inkHold(p, inkS); return; }
    if (gom && ptrs.size === 1) { gomAt(pos(e), gom); return; }
    if (pinch && ptrs.size >= 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; ui.view.s = Math.max(6, Math.min(400, pinch.s * d / pinch.d)); ui.view.x = pinch.wx - mx / ui.view.s; ui.view.y = pinch.wy - (ui.H - my) / ui.view.s; draw(); return; }
    if (boxTap) { if (Math.hypot(p[0] - boxTap.p[0], p[1] - boxTap.p[1]) > 8) { if (boxTap.hb.kind === 'q' && ui.mode !== 'draw') { const d = (piano().dims || []).find(x => x.id === boxTap.hb.id); if (d) dmDrag = {d, p0:boxTap.p, o0:d.o, moved:false}; } else if (ui.mode === 'select') { pan = {p:boxTap.p, vx:ui.view.x, vy:ui.view.y, moved:true}; } boxTap = null; } else return; }
    if (dmDrag) { const dx = p[0] - dmDrag.p0[0], dy = p[1] - dmDrag.p0[1];
      if (!dmDrag.moved && Math.hypot(dx, dy) > 5) { pushUndo(); dmDrag.moved = true; }
      if (dmDrag.moved) { dmDrag.d.o = r4(dmDrag.o0 + (dmDrag.d.H ? -dy : dx) / ui.view.s); draw(); } return; }
    if (dimTap) { dimTap = p; ui.dimHover = dimSnap(p); draw(); return; }
    if (ndDrag) { const dx = p[0] - ndDrag.p0[0], dy = p[1] - ndDrag.p0[1], n = piano().nord;
      if (!ndDrag.moved && Math.hypot(dx, dy) > 6) { pushUndo(); ndDrag.moved = true; }
      if (ndDrag.moved && n) { n.x = r4(ndDrag.x0 + dx / ui.view.s); n.y = r4(ndDrag.y0 - dy / ui.view.s); draw(); } return; }
    if (edDrag) { if (!edDrag.moved && Math.hypot(p[0] - edDrag.p0[0], p[1] - edDrag.p0[1]) < 5) return;
      if (!edDrag.moved) { pushUndo(); edDrag.moved = true; ui.stK = edDrag.k; } edMove(edDrag, p); draw(); return; }
    if (scDrag) {
      if (scDrag.nuovo && scDrag.pil) { ui.pilGhost = newPil(WX(p[0]), WY(p[1])); draw(); return; }
      if (scDrag.nuovo) { ui.scGhost = newStair(TIPI_SC[ui.placeSc] ? ui.placeSc : 'dritta', WX(p[0]), WY(p[1])); draw(); return; }
      const dx = p[0] - scDrag.p0[0], dy = p[1] - scDrag.p0[1];
      if (!scDrag.moved && Math.hypot(dx, dy) > 6) { pushUndo(); scDrag.moved = true; }
      if (scDrag.moved) { scDrag.st.x = r4(scDrag.x0 + dx / ui.view.s); scDrag.st.y = r4(scDrag.y0 - dy / ui.view.s); draw(); }
      return; }
    if (apDrag) { if (!apDrag.moved && Math.hypot(p[0] - apDrag.p0[0], p[1] - apDrag.p0[1]) < 6) return; apDrag.moved = true; ui.ghost = ghostAt(p, apDrag.tipo, apDrag.l, apDrag.ap || null); draw(); return; }
    if (drag) { const dx = p[0] - drag.p[0], dy = p[1] - drag.p[1]; if (!drag.moved && Math.hypot(dx, dy) > 5) { pushUndo(); drag.moved = true; drag.n = piano().notes.find(n => n.id === drag.n.id); } if (drag.moved) { drag.n.x = r4(drag.x0 + dx / ui.view.s); drag.n.y = r4(drag.y0 - dy / ui.view.s); draw(); } return; }
    if (stroke) { const q = track(p, stroke), l = stroke[stroke.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 2) { stroke.push(q); const st = $('#stroke'); if (st) st.setAttribute('points', stroke.map(z => z.join(',')).join(' ')); } trkShow(q); return; }
    if (bgDrag) { const dx = p[0] - bgDrag.p0[0], dy = p[1] - bgDrag.p0[1]; if (!bgDrag.moved && Math.hypot(dx, dy) > 4) { pushUndo(); bgDrag.moved = true; }
      if (bgDrag.moved) { const bg = piano().bg; bg.ox = r4(bgDrag.ox + dx / ui.view.s); bg.oy = r4(bgDrag.oy - dy / ui.view.s); draw(); } return; }
    if (bgTap) return;
    if (win) { if (!win.moved && Math.hypot(p[0] - win.p0[0], p[1] - win.p0[1]) > 8) { win.moved = true; ui.winA = null; closeInline(true); } if (win.moved) winShow(win.p0, p); return; }
    if (pan) { const dx = p[0] - pan.p[0], dy = p[1] - pan.p[1]; if (Math.hypot(dx, dy) > 5) { if (!pan.moved) closeInline(true); pan.moved = true; } if (pan.moved) { ui.view.x = pan.vx - dx / ui.view.s; ui.view.y = pan.vy + dy / ui.view.s; draw(); } }
  });
  const end = e => {
    if (!ptrs.has(e.pointerId)) return; const p = pos(e); ptrs.delete(e.pointerId); ui.tapX = p[0]; ui.tapT = Date.now();   // dove hai toccato: serve a spostare la pianta se il pannello copre l'oggetto
    if (lnS) { const L = lnS; lnS = null; lnStop(); lnLive(null); const k = lnSave(L.a, L.e.p, L.cs); if (k && !L.cs) lnAsk(k); return; }
    if (inkS) { const pts = inkS; inkS = null; clearTimeout(inkT); lnLive(null); inkSave(pts.dritta ? [pts.ini, pts.fine] : pts, !!pts.dritta); return; }
    if (gom) { gom = null; return; }
    if (pinch) { if (ptrs.size === 0) pinch = null; return; }
    if (bgTap) { const q = bgTap; bgTap = null; if (Math.hypot(p[0] - q[0], p[1] - q[1]) <= 12) bgCalTap(q); return; }
    if (bgDrag) { const d = bgDrag; bgDrag = null; if (d.moved) { undemo(); save(); } return; }
    if (dimTap) { dimTap = null; placeDimAt(p); return; }
    if (dmDrag) { const d = dmDrag; dmDrag = null; if (!d.moved) { ui.sel = {k:'q', id:d.d.id}; draw(); renderSide(); } else { undemo(); save(); } return; }
    if (nordTap) { const q = nordTap; nordTap = null; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 12) return;
      pushUndo(); undemo(); piano().nord = {x:r4(WX(q[0])), y:r4(WY(q[1]))}; ui.placeNord = false; updTools(); draw(); save();
      toast('Nord posato. Con «Seleziona» toccalo per orientarlo (anche con la bussola del tablet).'); return; }
    if (ndDrag) { const d = ndDrag; ndDrag = null; if (!d.moved) { ui.sel = {k:'nord'}; draw(); renderSide(); } else { undemo(); save(); } return; }
    if (fotoTap) { const q = fotoTap; fotoTap = null; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 12) return;
      ui.fotoPt = {x:WX(q[0]), y:WY(q[1])}; ui.placeFoto = false; updTools(); $('#fCam').click(); return; }
    if (boxTap) { const hb = boxTap.hb; boxTap = null; stroke = null; const st = $('#stroke'); if (st) st.setAttribute('points', ''); ui.pendBox = null; openInline(hb); return; }
    if (edDrag) { const d = edDrag; edDrag = null; ui.edSnap = null; if (!d.moved) { ui.stK = d.k; draw(); renderSide(); return; } edSync(d.st); update(true); return; }
    if (scDrag) { const d = scDrag; scDrag = null; const pl = piano();
      if (d.pil) { if (d.nuovo) { const q = ui.pilGhost; ui.pilGhost = null; ui.placeSc = false; updTools(); if (!q) return; pushUndo(); undemo(); snapStair(q); anchorStair(pl, q); (pl.pil = pl.pil || []).push(q); ui.sel = {k:'pil', id:q.id}; update(true); renderSide(); toast('Pilastro posato. Nel pannello scegli forma e misure; i pallini arancioni sono le distanze dai muri.'); return; }
        if (!d.moved) { ui.sel = {k:'pil', id:d.st.id}; draw(); renderSide(); return; }
        snapStair(d.st); anchorStair(pl, d.st, false); undemo(); update(true); return; }
      if (d.nuovo) { const st = ui.scGhost; ui.scGhost = null; if (ui.apCat !== 'scale') ui.placeSc = false; updTools(); if (!st) return; pushUndo(); undemo(); snapStair(st); anchorStair(pl, st); (pl.stairs = pl.stairs || []).push(st); update(true); toast(st.tipo === 'lift' ? 'Ascensore posato. Con «Seleziona» toccalo per le misure del vano e per girare la porta.' : 'Scala posata. Con «Seleziona» toccala per tipo, verso e misure.'); return; }
      if (!d.moved) { ui.sel = {k:'s', id:d.st.id}; draw(); renderSide(); return; }
      pl.walls.forEach(w => (w.ap || []).forEach(ap => { if (ap.sc === d.st.id && ap.pos) { delete ap.pos; ap.dp = true; } }));
      snapStair(d.st); anchorStair(pl, d.st, false); undemo(); update(true); return; }
    if (apDrag) { const a = apDrag; apDrag = null; const gh = ui.ghost; ui.ghost = null;
      if (!a.moved && a.box) { openInline(a.box); return; }
      if (!a.moved) { ui.sel = {k:'a', id:a.w.id, ap:a.ap.id}; ui.selAp = a.ap.tipo === 'porta' ? a.ap.id : null; draw(); renderSide(); return; }
      if (dropGhost(gh)) { if (a.tipo && !a.ap && !ui.apCat) { ui.place = null; updTools(); } } else draw();   // con il pannello Porte/Finestre aperto il tipo resta scelto: si posa la successiva
      return; }
    if (drag) { const d = drag; drag = null; if (!d.moved) { purgeNotes(d.n.id); ui.sel = {k:'n', id:d.n.id}; draw(); renderSide(); } else save(); return; }
    if (stroke && doorTap && Math.hypot(p[0] - doorTap.p[0], p[1] - doorTap.p[1]) < 8) { const o = doorTap.o; doorTap = null; stroke = null; ui.trk = null; trkShow(null); ui.selAp = o.ap.id; ui.sel = {k:'a', id:o.w.id, ap:o.ap.id}; draw(); renderSide(); toast('Porta: ⇄ sposta la cerniera, ⇅ la fa aprire dall\'altro lato.'); return; }
    if (stroke) { const s = stroke; stroke = null; ui.trk = null; trkShow(null); finishStroke(s); return; }
    if (win) { const w0 = win; win = null;
      if (w0.moved) { ui.winArm = false; updTools(); winSelect(w0.p0, p); return; }
      if (w0.arm) { if (!ui.winA) { ui.winA = p; winShow(p, [p[0] + 1, p[1] + 1]); toast('Ora tocca l\'angolo opposto.'); }
        else if (Math.hypot(p[0] - ui.winA[0], p[1] - ui.winA[1]) > 8) { const A = ui.winA; ui.winArm = false; updTools(); winSelect(A, p); }
        return; }
      // tocco: con un angolo già fissato chiude la finestra; altrimenti seleziona l'elemento e, se non c'è niente, fissa il primo angolo
      // il secondo punto chiude la finestra se cade sul vuoto o dentro un ambiente; se cade su un muro, una scala, una nota… seleziona quello
      if (ui.winA) { if (Math.hypot(p[0] - ui.winA[0], p[1] - ui.winA[1]) <= 8) { ui.winA = null; winShow(null); return; }
        const A = ui.winA; ui.winA = null; hit(p); if (!ui.sel || ui.sel.k === 'r') winSelect(A, p); else winShow(null); return; }
      // il primo punto sul vuoto, o dentro un ambiente con mouse o penna (si vede il rettangolo che segue), fissa il primo angolo
      hit(p); if (!ui.sel || (ui.sel.k === 'r' && w0.pt !== 'touch')) { ui.winA = p; winShow(p, [p[0] + 1, p[1] + 1]);
        if (!ui.sel) toast('Primo angolo della selezione: tocca l\'altro angolo (verso destra: solo ciò che sta tutto dentro; verso sinistra: anche ciò che tocca).'); }
      return; }
    if (inclTap) { const q = inclTap; inclTap = null; if (pan && !pan.moved) { pan = null; if (ui.alli) alliPick(q); else inclPick(q); return; } }
    if (pan) { const wasMoved = pan.moved; pan = null; if (!wasMoved && ui.mode === 'select') hit(p); else if (!wasMoved && ui.mode === 'text') newNote(p); }
  };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); inclTap = null; inkS = null; if (lnS) lnStop(); lnS = null; lnLive(null); clearTimeout(inkT); gom = null; inkLive(null); bgTap = null; bgDrag = null; win = null; winShow(null); dimTap = null; dmDrag = null; stroke = null; ui.pilGhost = null; ui.trk = null; scDrag = null; fotoTap = null; nordTap = null; ndDrag = null; ui.scGhost = null; pan = null; pinch = null; drag = null; apDrag = null; boxTap = null; ui.ghost = null; draw(); });
  svg.addEventListener('click', e => { const el = $('#inl'); if (el && document.activeElement !== el) { e.preventDefault(); el.focus(); } });
  svg.addEventListener('pointerleave', e => { if (ui.place && !ptrs.size && ui.ghost) { ui.ghost = null; draw(); } if (ui.dimHover && !ptrs.size) { ui.dimHover = null; draw(); } });
  svg.addEventListener('wheel', e => { e.preventDefault(); const p = pos(e); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, p[0], p[1]); }, {passive:false});
  svg.addEventListener('contextmenu', e => e.preventDefault());
}
function rdp(pts, tol) {
  if (pts.length < 3) return pts.slice();
  const [a, b] = [pts[0], pts[pts.length - 1]]; let dm = -1, im = 0;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let i = 1; i < pts.length - 1; i++) { const d = L < 1e-6 ? Math.hypot(pts[i][0] - a[0], pts[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * (b[1] - a[1])) / L; if (d > dm) { dm = d; im = i; } }
  if (dm <= tol) return [a, b];
  return rdp(pts.slice(0, im + 1), tol).slice(0, -1).concat(rdp(pts.slice(im), tol));
}
function snapCoord(pl, v, axis, tol) {
  let best = null, bd = tol; pl.nodes.forEach(n => { const d = Math.abs(n[axis] - v); if (d < bd) { bd = d; best = n[axis]; } });
  if (best == null) best = sagCoord(pl, v, axis, tol);   // spigoli della sagoma dell'altro piano
  return best != null ? best : Math.round(v / 0.05) * 0.05;
}
function snapPoint(pl, x, y, tol) {
  let best = null, bd = tol; pl.nodes.forEach(n => { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = {x:n.x, y:n.y}; } });
  if (best) return best;
  const sg = sagNode(pl, x, y, tol); if (sg) return sg;
  for (const w of pl.walls) { const a = nd(pl, w.a), b = nd(pl, w.b);
    if (isObl(w)) { const dx = b.x - a.x, dy = b.y - a.y, t = ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1e-12); if (t > 0 && t < 1 && Math.hypot(x - a.x - t * dx, y - a.y - t * dy) < tol) return {x:a.x + t * dx, y:a.y + t * dy}; continue; }
    if (isH(a, b)) { if (Math.abs(y - a.y) < tol && x > a.x && x < b.x) return {x:snapCoord(pl, x, 'x', tol), y:a.y}; }
    else if (Math.abs(x - a.x) < tol && y > a.y && y < b.y) return {x:a.x, y:snapCoord(pl, y, 'y', tol)}; }
  const sl = sagLine(pl, x, y, tol); if (sl) return sl;
  return {x:snapCoord(pl, x, 'x', tol), y:snapCoord(pl, y, 'y', tol)};
}
function finishStroke(sp) {
  const st = $('#stroke'); if (st) st.setAttribute('points', '');
  if (sp.length < 2) return;
  const pl = piano(), tol = 16 / ui.view.s, minLen = Math.max(0.2, 10 / ui.view.s);
  let raw = rdp(sp, 14).map(p => ({x:WX(p[0]), y:WY(p[1])}));
  { // gradini corti (meno di 30 px) attaccati a un lato obliquo: tolti; due obliqui quasi in linea diventano uno
    const ob = (a, b) => { const g = Math.atan2(Math.abs(b.y - a.y), Math.abs(b.x - a.x)) * 180 / Math.PI; return g > 10 && g < 80; }, ln = (a, b) => Math.hypot(b.x - a.x, b.y - a.y), sh = 30 / ui.view.s;
    const dir = (a, b) => Math.atan2(b.y - a.y, b.x - a.x), near = (u, v) => { let d = Math.abs(u - v) % (2 * Math.PI); if (d > Math.PI) d = 2 * Math.PI - d; return d < 15 * Math.PI / 180; };
    for (let ch = true; ch && raw.length > 2;) { ch = false;
      for (let i = 0; i < raw.length - 1; i++) { const a = raw[i], b = raw[i + 1]; if (ln(a, b) >= sh || ob(a, b)) continue;
        const pv = i > 0 && ob(raw[i - 1], a), nx = i + 2 < raw.length && ob(b, raw[i + 2]);
        if (pv && nx && near(dir(raw[i - 1], a), dir(b, raw[i + 2]))) { raw.splice(i, 2); ch = true; break; }   // gradino in mezzo a un obliquo
        if (i === 0 && nx) { raw.splice(1, 1); ch = true; break; }                                            // gradino all'inizio
        if (i + 2 === raw.length && pv) { raw.splice(i + 1, 1); raw[raw.length - 1] = b; ch = true; break; } }   // gradino alla fine: si arriva al punto finale
      for (let i = 1; !ch && i < raw.length - 1; i++) if (ob(raw[i - 1], raw[i]) && ob(raw[i], raw[i + 1]) && near(dir(raw[i - 1], raw[i]), dir(raw[i], raw[i + 1]))) { raw.splice(i, 1); ch = true; } }
  }
  if (Math.hypot(raw[raw.length - 1].x - raw[0].x, raw[raw.length - 1].y - raw[0].y) < minLen && raw.length < 3) return;
  // spigoli veri delle facce dei muri (non i nodi al centro del muro)
  const corners = []; (G.walls || []).forEach(wl => wl.pts.forEach(q => corners.push(q)));
  const nearCorner = (x, y) => { let b = null, bd = tol * 0.6; corners.forEach(q => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; b = q; } });
    if (!b) return null; const nn = pl.nodes.some(n => Math.hypot(n.x - x, n.y - y) < bd - 1e-6); return nn ? null : b; };
  // spigoli della testata di un muro con l'estremità libera: lì si fa un angolo (L), non un muro a filo; il tratto parte dal nodo
  const deg = new Map(); pl.walls.forEach(w => [w.a, w.b].forEach(id => deg.set(id, (deg.get(id) || 0) + 1)));
  // nodo d'incrocio che contiene il punto (dentro il quadrato dei muri che ci arrivano)
  const junction = q => { let b = null, bd = Infinity; pl.nodes.forEach(n => { if ((deg.get(n.id) || 0) < 2) return; const h = Math.max(...pl.walls.filter(w => w.a === n.id || w.b === n.id).map(w => thick(w))) / 2 + 0.06;
    if (Math.abs(q.x - n.x) <= h && Math.abs(q.y - n.y) <= h) { const d = Math.hypot(q.x - n.x, q.y - n.y); if (d < bd) { bd = d; b = n; } } }); return b; };
  const capEnd = c => { if (!c) return null; for (const n of pl.nodes) { if (deg.get(n.id) !== 1) continue; const w = pl.walls.find(x => x.a === n.id || x.b === n.id), h = thick(w) / 2 + 0.02;
      if (Math.abs(c[0] - n.x) <= h && Math.abs(c[1] - n.y) <= h) return n; } return null; };
  let c0 = nearCorner(raw[0].x, raw[0].y), c1 = nearCorner(raw[raw.length - 1].x, raw[raw.length - 1].y);
  const e0 = capEnd(c0); if (e0) c0 = null; if (capEnd(c1)) c1 = null;
  // muro a filo con uno spigolo solo se lo spigolo è vero: dietro lo spigolo c'è una faccia di muro che il nuovo muro prosegue,
  // e davanti lo spazio è libero. Uno spigolo dentro un incrocio (il nuovo muro entrerebbe subito in un muro esistente, o la
  // faccia continua oltre, o si è dentro un ambiente) non fa il muro a filo: il muro si attacca all'incrocio, al nodo.
  const tN0 = ui.newType === 'P' ? P_() : ui.newType === 'S' ? 0.02 : T_(), inW = (x, y) => G.compAt(x, y) === -2;
  const flushOK = (c, from) => { const v = (from ? raw : raw.slice().reverse()).find(q => Math.hypot(q.x - c[0], q.y - c[1]) >= minLen); if (!v) return true;
    const H = Math.abs(v.x - c[0]) >= Math.abs(v.y - c[1]), dir = H ? [Math.sign(v.x - c[0]), 0] : [0, Math.sign(v.y - c[1])], pp = H ? [0, 1] : [1, 0], e = 0.03;
    let sg = 0; for (const s2 of [1, -1]) if (inW(c[0] + pp[0] * s2 * e - dir[0] * e, c[1] + pp[1] * s2 * e - dir[1] * e)) { sg = s2; break; }
    if (!sg) return false;   // dietro lo spigolo non c'è muro: non è una faccia da proseguire
    if (inW(c[0] - pp[0] * sg * e - dir[0] * e, c[1] - pp[1] * sg * e - dir[1] * e)) return false;   // dietro non c'è una faccia
    const A = [c[0] + pp[0] * sg * tN0 / 2, c[1] + pp[1] * sg * tN0 / 2]; if (inW(A[0] + dir[0] * 0.04, A[1] + dir[1] * 0.04)) return false;
    // il muro a filo serve fuori dall'edificio (parapetti, muretti che proseguono la facciata); dentro un ambiente si attacca al nodo
    return G.compAt(c[0] - pp[0] * sg * e + dir[0] * 0.04, c[1] - pp[1] * sg * e + dir[1] * 0.04) === -1; };
  let jn0 = null;
  if (c0 && !flushOK(c0, true)) { c0 = null; jn0 = junction(raw[0]); } if (c1 && !flushOK(c1, false)) c1 = null;
  let cur = c0 ? {x:c0[0], y:c0[1]} : e0 ? {x:e0.x, y:e0.y} : jn0 ? {x:jn0.x, y:jn0.y} : snapPoint(pl, raw[0].x, raw[0].y, tol); const chain = [cur];
  const start = cur;
  for (let k = 1; k < raw.length; k++) {
    const v = raw[k], dx = v.x - cur.x, dy = v.y - cur.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < minLen) continue;
    const last = k === raw.length - 1 && chain.length >= 3; // la chiusura sul punto di partenza vale solo per un contorno
    let np;
    const ang = Math.atan2(Math.abs(dy), Math.abs(dx)) * 180 / Math.PI;
    if (ang > 10 && ang < 80) { np = snapPoint(pl, v.x, v.y, tol); np = {x:np.x, y:np.y, obl:true}; }   // più di 10° dagli assi: muro obliquo
    else if (Math.abs(dx) >= Math.abs(dy)) np = {x:last && Math.hypot(v.x - start.x, v.y - start.y) < tol * 1.5 && Math.abs(start.y - cur.y) < 1e-6 ? start.x : snapCoord(pl, v.x, 'x', tol), y:cur.y};
    else np = {x:cur.x, y:last && Math.hypot(v.x - start.x, v.y - start.y) < tol * 1.5 && Math.abs(start.x - cur.x) < 1e-6 ? start.y : snapCoord(pl, v.y, 'y', tol)};
    // allinea con l'inizio del tratto per chiudere i contorni
    if (chain.length >= 2) { if (Math.abs(np.x - start.x) < tol) np.x = start.x; if (Math.abs(np.y - start.y) < tol) np.y = start.y; }
    if (Math.abs(np.x - cur.x) < 1e-6 && Math.abs(np.y - cur.y) < 1e-6) continue;
    const n2 = chain.length >= 2 ? chain[chain.length - 2] : null;
    const sameDir = n2 && !np.obl && !cur.obl && ((Math.abs(n2.y - cur.y) < 1e-6 && Math.abs(np.y - cur.y) < 1e-6) || (Math.abs(n2.x - cur.x) < 1e-6 && Math.abs(np.x - cur.x) < 1e-6));
    if (sameDir) chain[chain.length - 1] = np; else chain.push(np);
    cur = np;
  }
  if (chain.length < 2) return;
  // muro a filo con lo spigolo: la faccia del nuovo muro passa per lo spigolo, il corpo dal lato del muro esistente
  const tN = ui.newType === 'P' ? P_() : ui.newType === 'S' ? 0.02 : T_(), glues = [];
  const flush = (i, c) => {
    const j = i === 0 ? 1 : chain.length - 2, a = chain[i], b = chain[j], H = Math.abs(b.x - a.x) >= Math.abs(b.y - a.y);
    const dir = H ? [Math.sign(b.x - a.x), 0] : [0, Math.sign(b.y - a.y)], pp = H ? [0, 1] : [1, 0];
    // spigolo di un incrocio dove c'è già un muro uguale nella stessa direzione: il nuovo muro lo prosegue in linea (dal nodo), non a filo
    const T0 = G.T || topo(pl), near = pl.nodes.find(n => { const ws = T0.at && T0.at.get(n.id) || []; const tm = Math.max(0, ...ws.map(w => thick(w)));
      return ws.length && Math.abs(c[0] - n.x) <= tm / 2 + 0.02 && Math.abs(c[1] - n.y) <= tm / 2 + 0.02; });
    if (near && (T0.at.get(near.id) || []).some(w => { const I = T0.info.get(w.id); return I && I.H === H && Math.abs(I.t - tN) < 1e-6 && !(I.o); })) {
      a.x = near.x; a.y = near.y; if (H) b.y = near.y; else b.x = near.x; return; }
    let sg = 1;
    for (const s2 of [1, -1]) { const A = [c[0] + pp[0] * s2 * tN / 2, c[1] + pp[1] * s2 * tN / 2]; if (G.compAt(A[0] - dir[0] * 0.03, A[1] - dir[1] * 0.03) === -2) { sg = s2; break; } }
    const A = {x:c[0] + pp[0] * sg * tN / 2, y:c[1] + pp[1] * sg * tN / 2};
    if (H) { a.x = A.x; a.y = A.y; b.y = A.y; } else { a.x = A.x; a.y = A.y; b.x = A.x; }
    let host = null, hd = Infinity; pl.nodes.forEach(n => { const d = Math.hypot(n.x - c[0], n.y - c[1]); if (d < hd) { hd = d; host = n; } });
    if (host) glues.push({A, host});
  };
  if (c0) flush(0, c0);
  if (c1 && !(c0 && c1[0] === c0[0] && c1[1] === c0[1])) flush(chain.length - 1, c1);
  pushUndo();
  const prevW = new Set(pl.walls.map(w => w.id));
  for (let i = 0; i < chain.length - 1; i++) addSegment(pl, chain[i], chain[i + 1], ui.newType);
  // muri nuovi davvero tracciati ora (non i pezzi dei muri esistenti divisi dal tratto)
  const onChain = q => chain.some((c, i) => { const d = chain[i + 1]; if (!d) return false; return q.x >= Math.min(c.x, d.x) - 1e-3 && q.x <= Math.max(c.x, d.x) + 1e-3 && q.y >= Math.min(c.y, d.y) - 1e-3 && q.y <= Math.max(c.y, d.y) + 1e-3; });
  const drawn = new Set(pl.walls.filter(w => !prevW.has(w.id) && onChain(nd(pl, w.a)) && onChain(nd(pl, w.b))).map(w => w.id));
  glues.forEach(g => { const n = findNode(pl, g.A.x, g.A.y); if (n && n !== g.host) n.glue = {n:g.host.id, dx:r4(n.x - g.host.x), dy:r4(n.y - g.host.y)}; });
  if (glues.length) toast('Muro a filo con lo spigolo.');
  update(true);
  if (autoFilo(pl, pl.walls.filter(w => drawn.has(w.id)))) { update(true); toast('Muro a filo con la faccia del muro più spesso che prosegue in linea. Si cambia nel pannello del muro, «Posizione».'); }
  let filled = 0;
  (pl.rooms || []).forEach(r => { if (!r._new) return; const c = G.comps[r._c]; if (c && c.area < 0.30 && closedByShortWalls(pl, c)) { r.pieno = true; r.nome = 'Pilastro'; r.dest = 'Altro'; filled++; } });
  if (filled) { update(true); toast(filled === 1 ? 'Dente chiuso: riempito.' : filled + ' denti chiusi: riempiti.'); }
}
// muro più sottile che prosegue in linea un muro più spesso, con un muro d'angolo da un lato solo (parapetto di un balcone, muretto
// che continua la facciata): si mette a filo con la faccia libera, quella dalla parte opposta al muro d'angolo
// tutti i tratti dello stesso muro dritto: muri in linea con lo stesso spessore, anche oltre gli incroci
function lineOf(pl, w) {
  const H = isH(nd(pl, w.a), nd(pl, w.b)), t = thick(w), out = [w], seen = new Set([w]);
  for (let i = 0; i < out.length; i++) { const x = out[i];
    [x.a, x.b].forEach(id => pl.walls.forEach(y => { if (seen.has(y) || (y.a !== id && y.b !== id)) return; if (isH(nd(pl, y.a), nd(pl, y.b)) !== H || Math.abs(thick(y) - t) > 1e-6) return;
      const o1 = nd(pl, x.a === id ? x.b : x.a), o2 = nd(pl, y.a === id ? y.b : y.a), me = nd(pl, id);
      if (Math.sign(H ? o1.x - me.x : o1.y - me.y) === Math.sign(H ? o2.x - me.x : o2.y - me.y)) return;   // stessa direzione: non prosegue
      seen.add(y); out.push(y); })); }
  return out;
}
function autoFilo(pl, ws) {
  let n = 0; const T = topo(pl);
  ws.forEach(w => { if (w.filo) return; const I = T.info.get(w.id); if (!I) return; const want = new Set();
    [w.a, w.b].forEach(id => { const at = (T.at.get(id) || []).filter(x => x !== w), node = T.N.get(id);
      const coll = at.filter(x => { const J = T.info.get(x.id); return J && J.H === I.H && J.t > I.t + 1e-6; }); if (!coll.length) return;
      const sides = new Set(at.map(x => { const J = T.info.get(x.id); if (!J || J.H === I.H) return 0; const o = x.a === id ? J.b : J.a; return Math.sign(I.H ? o.y - node.y : o.x - node.x); }).filter(Boolean));
      if (sides.size === 1) want.add([...sides][0] > 0 ? '-' : '+'); });
    if (want.size === 1) { w.filo = [...want][0]; n++; } });
  // un muro dritto resta dritto: i tratti dello stesso muro (anche disegnati a parte, oltre un incrocio) prendono la stessa posizione
  ws.forEach(w => { const L = lineOf(pl, w), fs = new Set(L.map(x => x.filo || '').filter(Boolean)); if (fs.size !== 1) return; const f = [...fs][0];
    L.forEach(x => { if (!x.filo) { x.filo = f; n++; } }); });
  return n;
}
/* ---- aggancio mentre si disegna: allineamenti con spigoli e muri (come il puntamento di AutoCAD) ---- */
const TRK = {IN:10, OUT:16, MAX:34, HOLD:220};   // px: aggancio, sgancio, sgancio forzato; ms di sosta
function trkInit() {
  const pl = piano();
  const pts = pl.nodes.map(n => [SX(n.x), SY(n.y)]);
  const segs = pl.walls.filter(w => !isObl(w)).map(w => { const a = nd(pl, w.a), b = nd(pl, w.b); return a && b ? {H:isH(a, b), a:[SX(a.x), SY(a.y)], b:[SX(b.x), SY(b.y)]} : null; }).filter(Boolean);
  return {pts, segs, x:null, y:null, n:0, own:[]};
}
function track(p, stroke) {
  const T = ui.trk; if (!T) return p;
  const now = performance.now(), res = [p[0], p[1]];
  // spigoli del tratto che si sta disegnando (escluso l'inizio del lato in corso)
  if (stroke.length - T.n >= 5) { T.n = stroke.length; const r = rdp(stroke, 14); T.own = r.slice(0, -2); }
  // lato obliquo in corso (dall'ultimo spigolo del tratto, più di 10° dagli assi): niente aggancio agli allineamenti, farebbe dei gradini
  const s0 = T.own.length ? T.own[T.own.length - 1] : stroke[0], vx = p[0] - s0[0], vy = p[1] - s0[1], ang = Math.atan2(Math.abs(vy), Math.abs(vx)) * 180 / Math.PI;
  if (Math.hypot(vx, vy) > 25 && ang > 12 && ang < 78) { T.x = T.y = null; return res; }
  const cands = T.pts.concat(T.own);
  [0, 1].forEach(ax => {
    const key = ax ? 'y' : 'x', o = 1 - ax; if (T.only != null && ax !== T.only) { T[key] = null; return; } let cur = T[key];
    if (cur) { const d = Math.abs(p[ax] - cur.v); if (d > TRK.MAX || (d > TRK.OUT && now - cur.t > TRK.HOLD)) cur = T[key] = null; }
    if (!cur) {
      let best = null, bd = TRK.IN;
      // muri attraversati: la penna si ferma sull'asse del muro
      T.segs.forEach(sg => { if ((ax === 1) !== sg.H) return; const lo = Math.min(sg.a[o], sg.b[o]) - TRK.IN, hi = Math.max(sg.a[o], sg.b[o]) + TRK.IN;
        if (p[o] < lo || p[o] > hi) return; const d = Math.abs(p[ax] - sg.a[ax]); if (d < bd) { bd = d; best = {v:sg.a[ax], seg:sg}; } });
      if (!best) cands.forEach(c => { const d = Math.abs(p[ax] - c[ax]); if (d < bd) { bd = d; best = {v:c[ax], src:c}; } });
      if (best) { cur = T[key] = Object.assign(best, {t:now}); try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} }
    }
    if (cur) res[ax] = cur.v;
  });
  return res;
}
function trkShow(q) {
  const g = $('#trk'); if (!g) return; const T = ui.trk;
  if (!q || !T || (!T.x && !T.y)) { g.innerHTML = ''; return; }
  let h = '';
  [['x', 0], ['y', 1]].forEach(([key, ax]) => { const c = T[key]; if (!c) return;
    if (c.seg) { const sg = c.seg; h += `<line x1="${sg.a[0]}" y1="${sg.a[1]}" x2="${sg.b[0]}" y2="${sg.b[1]}" stroke="var(--acc)" stroke-width="5" stroke-opacity=".25"/>`; }
    else if (c.src) { const e = ax ? [Math.max(c.src[0], q[0]) + 40, q[1]] : [q[0], Math.max(c.src[1], q[1]) + 40], st = ax ? [Math.min(c.src[0], q[0]) - 40, q[1]] : [q[0], Math.min(c.src[1], q[1]) - 40];
      h += `<line x1="${st[0]}" y1="${st[1]}" x2="${e[0]}" y2="${e[1]}" stroke="var(--acc)" stroke-width="1.2" stroke-dasharray="6 5"/><rect x="${c.src[0] - 4}" y="${c.src[1] - 4}" width="8" height="8" fill="none" stroke="var(--acc)" stroke-width="1.5"/>`; } });
  h += T.x && T.y ? `<path d="M${q[0] - 6} ${q[1] - 6}L${q[0] + 6} ${q[1] + 6}M${q[0] + 6} ${q[1] - 6}L${q[0] - 6} ${q[1] + 6}" stroke="var(--acc)" stroke-width="2"/>` : `<circle cx="${q[0]}" cy="${q[1]}" r="4" fill="var(--acc)"/>`;
  g.innerHTML = h;
}
/* ---- caselle delle misure: si scrive direttamente sulla tavola ---- */
function boxAt(p) {
  const inside = (b, t) => p[0] >= b[0] - t && p[0] <= b[0] + b[2] + t && p[1] >= b[1] - t && p[1] <= b[1] + b[3] + t;
  for (let i = (ui.pbb || []).length - 1; i >= 0; i--) { const it = ui.pbb[i]; if (!lUse(it.hb.kind === 'il' || it.hb.kind === 'par' ? 'D' : 'Q')) continue; if (inside(it.box, 3)) return Object.assign({box:it.box}, it.hb); }
  if (lUse('Q')) for (const [key, b] of (ui.rbb || new Map())) if (inside(b, 4)) return {key, box:b};
  for (const [fk, b] of (ui.fbb || new Map())) if (inside(b, 4)) { const fc = G.facs.find(f => f.key === fk); if (fc && fc.ext) return {key:fc.ext.key, box:b, fac:true}; }
  return null;
}
function closeInline(commit) { const el = $('#inl'); if (!el) { ui.inl = null; return; } if (commit) el.dispatchEvent(new Event('commit')); else { el.remove(); ui.inl = null; draw(); } }
function openInline(hb) {
  closeInline(true);
  const pl = piano(), cv = $('#cv'), b = hb.box, inp = document.createElement('input'), kind = hb.kind || 'r';
  const apOf = id => { const f = dimAp(pl, id); return f ? f.ap : null; };
  // valore di partenza: la misura già presa (le proposte e quelle ricavate restano come suggerimento grigio)
  let old = '', ph = 'm';
  if (kind === 'r') old = (pl.fm || {})[hb.key] || '';
  else if (kind === 'p') { if (hb.last) old = (pl.fl || {})[hb.rk] || ''; else { const ap = apOf(hb.nx), p = ap && ap.pos; if (p && p.k === hb.rk && (hb.pv ? p.prev === hb.pv : !p.prev)) old = p.v; } }
  else if (kind === 'w') { const ap = apOf(hb.ap); if (ap) { old = ap.lp ? '' : ap.l || ''; ph = ap.lp ? 'prop. ' + ap.l : 'm'; } }
  else if (kind === 'w2') { const ap = apOf(hb.ap); if (ap) { old = ap.l2p ? '' : ap.l2 || ''; ph = ap.l2p ? 'prop. ' + ap.l2 : 'm'; } }
  else if (kind === 'ris') { const ap = apOf(hb.ap); if (ap) { old = risMis(ap) ? ap.ris : ''; ph = old ? 'm' : 'prop. ' + f2(risOf(ap)); } }
  else if (kind === 'q') { const d = (pl.dims || []).find(x => x.id === hb.id); old = d ? d.v || '' : ''; }
  else if (kind === 'pil') { const p = (pl.pil || []).find(x => x.id === hb.id), m = p && p.anc && p.anc[hb.ax] && p.anc[hb.ax].m; old = m && m.s === hb.s ? m.v : ''; }
  else if (kind === 'par') { old = ''; ph = 'm'; }
  else if (kind === 'ob') { const w = pl.walls.find(x => x.id === hb.id), F = G.oblFace.get(hb.id); old = w && w.mis || ''; ph = F ? 'prop. ' + f2(F[w.rif === 'est' || w.rif === 'asse' ? w.rif : 'int']) : 'm'; }
  else if (kind === 'il') { const k = (pl.ink || []).find(x => x.id === hb.id); old = k && k.v || ''; ph = k ? 'prop. ' + f2(lnLen(k)) : 'm'; }
  const spR = kind === 'sp' ? (G.runs || []).find(x => x.key === hb.rk) : null, spSt = kind === 'sp' ? (pl.stairs || []).find(x => x.id === hb.st) : null, spAx = spR && (spR.H ? 'x' : 'y');
  if (kind === 'sp' && spSt && spSt.anc && spSt.anc[spAx] && spSt.anc[spAx].m && spSt.anc[spAx].m.k === hb.rk && spSt.anc[spAx].m.side === hb.side) old = spSt.anc[spAx].m.v;
  // finestra «Modifica misura»: numero grande in metri e tastierino (niente tastiera del tablet)
  const sub = kind === 'pil' ? 'Pilastro · distanza dal muro ' + (hb.ax === 'x' ? (hb.s > 0 ? 'a sinistra' : 'a destra') : (hb.s > 0 ? 'sotto' : 'sopra')) : kind === 'ob' ? (() => { const w = pl.walls.find(x => x.id === hb.id); return 'Muro obliquo · lunghezza ' + (w && w.rif === 'est' ? 'della faccia esterna' : w && w.rif === 'asse' ? "dell'asse" : 'della faccia interna'); })() : kind === 'par' ? 'Parallela · distanza dalla linea' : kind === 'il' ? 'Linea · lunghezza (resta fermo il punto da cui sei partito)' : kind === 'sp' ? (hb.side === 'a' ? 'Parziale · dal muro al primo gradino (o al bordo della scala)' : 'Parziale · dalla scala al muro') : kind === 'w' ? (() => { const ap = apOf(hb.ap); return ap && ap.tipo === 'finestra' && ap.inc ? 'Finestra incassata · luce (parte stretta, dove sta l\'infisso)' : 'Larghezza del vano'; })() : kind === 'w2' ? 'Finestra incassata · larghezza della parte larga' : kind === 'ris' ? (() => { const f = dimAp(pl, hb.ap), I = f && G.T.info.get(f.w.id); return 'Finestra incassata · risega ' + (I && !I.H ? 'in basso' : 'a sinistra') + ': dal bordo largo al bordo della luce'; })() : kind === 'q' ? ((pl.dims || []).some(x => x.id === hb.id && x.dg) ? 'Diagonale tra due spigoli' : 'Quota libera') : kind === 'p' ? (hb.last ? 'Parziale · ultimo tratto del lato' : 'Parziale · tratto di muro') : hb.fac ? 'Totale esterno della facciata' :
    (() => { const r = (G.runs || []).find(x => x.key === hb.key); if (!r) return 'Lato del muro'; const c = r.comp >= 0 && G.comps[r.comp] && G.comps[r.comp].rec ? ' · ' + G.comps[r.comp].rec.nome : ''; return (r.chain ? 'Totale del lato · ' : '') + tipoNome(r.walls[0]) + ', ' + latoNome(r) + c; })();
  const gdx = ui.guide ? `Misura guidata · ${guideEtichetta() || ui.guide.left + ' da prendere'} · ` : '';
  const prK = kind === 'r' ? 'r:' + hb.key : kind === 'q' ? 'q:' + hb.id : kind === 'ob' ? 'o:' + hb.id : kind === 'p' && hb.last ? 'l:' + hb.rk : null;
  const pop = document.createElement('div'); pop.id = 'inl'; pop.className = 'mpop' + (ui.guide ? ' guide ' + (ui.guide.px > window.innerWidth / 2 ? 'gl' : 'gr') : '');
  pop.innerHTML = `<div class="mbox" role="dialog" aria-label="Modifica misura"><div class="mhd"><div><div class="mt">Modifica misura</div><div class="ms">${esc(gdx + sub)}</div></div><button class="mx" data-k="x" aria-label="Chiudi">✕</button></div>
    <div class="mval"><span id="mvTxt"></span><span class="mu">m</span></div><div class="mhint">${ph !== 'm' ? 'Valore proposto: ' + esc(ph.replace('prop. ', '')) + ' m' : 'Scrivi la misura presa'}</div>${prioHtml(pl, prK, true)}
    <div class="mkeys">${['1','2','3','4','5','6','7','8','9',',','0','⌫'].map(k => `<button data-k="${k}" class="${k === ',' || k === '⌫' ? 'mk2' : ''}">${k}</button>`).join('')}</div>
    <div class="mfoot">${ui.guide ? '<button class="mskip" data-k="skip">Salta</button>' : ''}${old ? '<button class="mdel" data-k="del">Togli misura</button>' : ''}<button class="mok" data-k="ok">Applica</button></div></div>`;
  document.body.appendChild(pop); ui.inl = {key:hbKey(hb)}; draw();
  let val = old, fresh = !!old, done = false;
  const show = () => { const t = pop.querySelector('#mvTxt'); t.textContent = val || (ph !== 'm' ? ph.replace('prop. ', '') : '0,00'); t.classList.toggle('mph', !val); };
  const key = k => {
    if (k === '⌫') { val = fresh ? '' : val.slice(0, -1); fresh = false; }
    else if (k === ',') { if (fresh) { val = '0'; fresh = false; } if (!val.includes(',')) val = (val || '0') + ','; }
    else if (/^\d$/.test(k)) { if (fresh) { val = ''; fresh = false; } const dec = val.split(',')[1]; if (dec && dec.length >= 3) return; if (val === '0') val = ''; if (val.replace(',', '').length < 6) val += k; }
    show(); };
  const close = (skip) => { done = true; pop.remove(); document.removeEventListener('keydown', kd, true); ui.inl = null;
    if (ui.guide) { if (skip) { ui.guide.skip.add(ui.guide.cur); setTimeout(guideNext, 30); return; } ui.guide = null; updGuide(); } draw(); };
  const commit = (vv) => {
    if (done) return; done = true; pop.remove(); document.removeEventListener('keydown', kd, true); ui.inl = null;
    const v = (vv === undefined ? val : vv).replace(/,$/, '').trim();
    const ok = kind === 'p' || kind === 'sp' || kind === 'ris' || kind === 'pil' ? num(v) >= 0 : num(v) > 0;
    if (v && !ok) { toast('Misura non valida.'); draw(); if (ui.guide) setTimeout(guideNext, 30); return; }
    if (v === old) { draw(); if (ui.guide) { ui.guide.skip.add(ui.guide.cur); setTimeout(guideNext, 30); } return; }
    pushUndo(); undemo();
    if (kind === 'r') setMeasure(pl, 'r', hb.key, v);
    else if (kind === 'q') setMeasure(pl, 'q', hb.id, v);
    else if (kind === 'pil') { const p = (pl.pil || []).find(x => x.id === hb.id); if (p) setPilDist(p, hb.ax, hb.s, v); }
    else if (kind === 'ob') setMeasure(pl, 'o', hb.id, v);
    else if (kind === 'par') { const src = (pl.ink || []).find(x => x.id === hb.id); if (src && v) { pushUndo(); parMake(src, hb.sd, v); } }
    else if (kind === 'il') { const k = (pl.ink || []).find(x => x.id === hb.id); if (k) { if (v) lnSetLen(k, v); else delete k.v; } }
    else if (kind === 'sp') { if (spSt && spR) { spSt.anc = spSt.anc || {};
        if (v) spSt.anc[spAx] = {n:hb.side === 'a' ? spR.p : spR.q, e:hb.side === 'a' ? 'min' : 'max', d:r4(hb.side === 'a' ? spR.eA + num(v) : -(spR.eB + num(v))), m:{k:hb.rk, v, side:hb.side}};
        else if (spSt.anc[spAx]) delete spSt.anc[spAx].m; } }
    else if (kind === 'w') { const ap = apOf(hb.ap); if (ap) { if (v) { ap.l = v; delete ap.lp; } else ap.lp = true; } }
    else if (kind === 'w2') { const ap = apOf(hb.ap); if (ap) { if (v) { ap.l2 = v; delete ap.l2p; if (num(v) <= num(ap.l) + 0.005) toast('La parte larga deve essere più larga della luce (' + f2(num(ap.l)) + ' m).'); } else ap.l2p = true; } }
    else if (kind === 'ris') { const ap = apOf(hb.ap); if (ap) { ap.ris = v; if (v && num(v) + num(ap.l) > num(ap.l2) + 0.005) toast('Risega più grande di quanto lascia la parte larga: controlla le misure.'); } }
    else if (kind === 'p') {
      if (hb.last) setMeasure(pl, 'l', hb.rk, v);
      else { const ap = apOf(hb.nx); if (ap) {
        if (v) { if (ap.pos && ap.pos.k !== hb.rk) toast('La posizione di questo vano era misurata dall\'altro lato del muro: ora vale questa.'); ap.pos = {k:hb.rk, v, prev:hb.pv || ''}; delete ap.dp; }
        else { delete ap.pos; ap.dp = true; } } }
    }
    update(true);
    if (ui.guide) setTimeout(guideNext, 30);
  };
  const kd = e => { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (/^\d$/.test(e.key)) key(e.key); else if (e.key === ',' || e.key === '.') key(','); else if (e.key === 'Backspace') key('⌫');
    else if (e.key === 'Enter') commit(); else if (e.key === 'Escape') close(); else return; e.preventDefault(); e.stopPropagation(); };
  document.addEventListener('keydown', kd, true);
  pop.addEventListener('commit', () => commit());
  pop.addEventListener('pointerdown', e => { if (e.target === pop) { e.preventDefault(); close(); } });
  pop.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
    if (k === 'x') close(); else if (k === 'skip') close(true); else if (k === 'ok') commit(); else if (k === 'del') commit(''); else if (k === 'prio') { close(); daPriorita(pl, prK); } else key(k); });
  show();
}

/* ---- aperture: posa con i tasti rapidi e trascinamento ---- */
function wallUnder(wx, wy) {
  let best = null, bd = Infinity; const lim = 30 / ui.view.s;
  piano().walls.forEach(w => { const I = G.T.info.get(w.id); if (!I || !(I.t > 0) || !lUse(layerOf(w))) return;
    const s = I.H ? wx - I.a.x : wy - I.a.y, perp = I.H ? Math.abs(wy - I.a.y - I.o) : Math.abs(wx - I.a.x - I.o);
    if (s < -0.05 || s > I.len + 0.05) return; if (perp > Math.max(I.t / 2 + 0.10, lim)) return;
    if (perp < bd) { bd = perp; best = {w, I, s}; } });
  if (G.T.oinfo) G.T.oinfo.forEach(J => { if (!(J.t > 0) || !lUse(layerOf(J.w))) return; const rx = wx - J.a.x, ry = wy - J.a.y, s = rx * J.u[0] + ry * J.u[1], perp = Math.abs(rx * J.n[0] + ry * J.n[1]);
    if (s < -0.05 || s > J.len + 0.05 || perp > Math.max(J.t / 2 + 0.10, lim)) return; if (perp < bd) { bd = perp; best = {w:J.w, I:oAI(G.T, J), s}; } });
  return best;
}
function ghostAt(p, tipo, l, ap) {
  const wx = WX(p[0]), wy = WY(p[1]), u = wallUnder(wx, wy);
  if (!u) return {free:true, wx, wy, tipo, l};
  const {w, I} = u, lu = luce(I), ok = lu >= l - 1e-6;
  const s0 = Math.min(Math.max(u.s - l / 2, I.da), Math.max(I.da, I.len - I.db - l));
  const d = Math.round((s0 - I.da) * 100) / 100, a0 = I.da + d, a1 = a0 + l;
  const over = (G.ops || []).some(o => o.w === w && o.ap !== ap && Math.min(o.s1, a1) - Math.max(o.s0, a0) > 0.005);
  return {w, I, s0:a0, l, d, ok:ok && !over, over, tipo, ap};
}
function ghostSvg(gh) {
  const X = SX, Y = SY, v = ui.view, lab = `${apLab(gh.tipo)} ${f2(gh.l)}`;
  if (gh.free) { const w = gh.l * v.s, h = Math.max(10, 0.30 * v.s), x = X(gh.wx) - w / 2, y = Y(gh.wy) - h / 2;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--acc)" fill-opacity=".35" stroke="var(--acc)" stroke-dasharray="4 3"/><text x="${X(gh.wx)}" y="${y - 8}" font-size="13" text-anchor="middle" fill="var(--acc)" font-weight="700" paint-order="stroke" stroke="var(--cv)" stroke-width="3">${esc(lab)} · portala su un muro</text>`; }
  const {I} = gh, h = I.t / 2, col = gh.ok ? 'var(--acc)' : 'var(--bad)';
  if (I.obl) { const q = [apPt(I, gh.s0, -h), apPt(I, gh.s0 + gh.l, -h), apPt(I, gh.s0 + gh.l, h), apPt(I, gh.s0, h)], ys = q.map(z => Y(z[1])), mx = q.reduce((t, z) => t + X(z[0]), 0) / 4;
    const txt = gh.ok ? `${lab} · dallo spigolo ${f2(gh.d)}` : gh.over ? `${lab}: si sovrappone a un'altra apertura` : `${lab}: il muro è troppo corto (luce ${f2(luce(I))})`;
    return `<polygon points="${q.map(z => X(z[0]).toFixed(1) + ',' + Y(z[1]).toFixed(1)).join(' ')}" fill="${col}" fill-opacity=".45" stroke="${col}" stroke-width="2"/><text x="${mx}" y="${Math.min(...ys) - 12}" font-size="13" text-anchor="middle" fill="${col}" font-weight="700" paint-order="stroke" stroke="var(--cv)" stroke-width="4">${esc(txt)}</text>`; }
  const o = I.o || 0, r = I.H ? [I.a.x + gh.s0, I.a.y + o - h, I.a.x + gh.s0 + gh.l, I.a.y + o + h] : [I.a.x + o - h, I.a.y + gh.s0, I.a.x + o + h, I.a.y + gh.s0 + gh.l];
  const tx = X((r[0] + r[2]) / 2), ty = Y(r[3]) - 12;
  const txt = gh.ok ? `${lab} · da ${I.H ? 'sinistra' : 'basso'} ${f2(gh.d)}` : gh.over ? `${lab}: si sovrappone a un'altra apertura` : `${lab}: il muro è troppo corto (luce ${f2(luce(I))})`;
  return `<rect x="${X(r[0])}" y="${Y(r[3])}" width="${(r[2] - r[0]) * v.s}" height="${(r[3] - r[1]) * v.s}" fill="${col}" fill-opacity=".45" stroke="${col}" stroke-width="2"/><text x="${tx}" y="${ty}" font-size="13" text-anchor="middle" fill="${col}" font-weight="700" paint-order="stroke" stroke="var(--cv)" stroke-width="4">${esc(txt)}</text>`;
}
function opAt(p) { if (!lUse('R')) return null;
  const tol = 6 / ui.view.s, wx = WX(p[0]), wy = WY(p[1]);
  return (G.ops || []).find(o => { if (o.q) { const I = o.I, rx = wx - I.a.x, ry = wy - I.a.y, al = rx * I.u[0] + ry * I.u[1], ac = rx * I.n[0] + ry * I.n[1]; return al >= o.s0 - tol && al <= o.s1 + tol && Math.abs(ac) <= I.t / 2 + tol; }
    return wx >= o.c[0] - tol && wx <= o.c[2] + tol && wy >= o.c[1] - tol && wy <= o.c[3] + tol; }) || null;
}
function dropGhost(gh) {
  const pl = piano();
  if (!gh || gh.free) { toast('Nessun muro lì: appoggiala sopra un muro.'); return false; }
  if (!gh.ok) { toast(gh.over ? 'Lì c\'è già un\'altra apertura: spostala un po\'.' : 'Il muro è troppo corto per questa apertura.'); return false; }
  pushUndo();
  let ap = gh.ap;
  // posizione e larghezza restano proposte finché non scrivi le parziali e la larghezza misurate
  if (ap) { const prima = pl.walls.find(w => (w.ap || []).includes(ap)); if (prima !== gh.w) delete ap.lw;   // altro muro: la parte larga di un'incassata torna verso la stanza
    pl.walls.forEach(w => { w.ap = (w.ap || []).filter(x => x !== ap); }); ap.d = f2(gh.d); delete ap.pos; ap.dp = true; }
  else { const df = AP_KIND[gh.tipo] || DEF_AP[gh.tipo]; ap = {id:uid(), tipo:df.tipo || gh.tipo, d:f2(gh.d), l:df.l, h:df.h || '', dav:df.dav || '', inv:false, dp:true, lp:true};
    if (df.pt) ap.pt = df.pt;
    if (df.inc) { ap.inc = df.inc; ap.l2 = fN(num(df.l) + 0.40); ap.l2p = true; } }
  gh.w.ap = gh.w.ap || []; gh.w.ap.push(ap);
  ui.selAp = ap.tipo === 'porta' ? ap.id : null;
  update(true);   // il pannello non si apre: le misure si inseriscono dopo, selezionando il muro
  if (ap.inc && ap.lw !== 1 && ap.lw !== -1) { const o = G.ops.find(q => q.ap === ap); ap.lw = o && o.side ? o.side : 1; update(true); }   // parte larga verso la stanza
  toast(apLab(ap.tipo, ap) + (gh.ap ? ' spostata.' : ' posata.') + (ap.tipo === 'porta' ? ' Girala con i tasti tondi ⇄ e ⇅.' : '') + ' Tocca le caselle accanto per scrivere parziali e larghezza misurate.');
  return true;
}
/* ================= sezioni =================
   R.sez = [{id, a:[x,y], b:[x,y], v}]: al massimo due (A e B), in coordinate dell'edificio (quelle del piano + pl.org), solo orizzontali o verticali.
   v = +1: si guarda a sinistra di a→b, −1: a destra. La sezione si vede soltanto, non si modifica. */
const SEZ_MAX = 2, SEZ_SOL = 0.30, SEZ_H = 2.70, sezNome = i => 'AB'[i];
function sezAsse(s) {   // H: linea orizzontale; d = verso della vista; r = destra di chi guarda; t = distanza da sinistra a destra
  const H = Math.abs(s.b[1] - s.a[1]) < 1e-6, u = H ? [Math.sign(s.b[0] - s.a[0]) || 1, 0] : [0, Math.sign(s.b[1] - s.a[1]) || 1], n = [-u[1], u[0]], d = [n[0] * s.v, n[1] * s.v], r = [d[1], -d[0]];
  const tb = (s.b[0] - s.a[0]) * r[0] + (s.b[1] - s.a[1]) * r[1]; return {H, d, r, tmin:Math.min(0, tb), L:Math.abs(tb)}; }
// tratti dove la linea (a quota pv, lungo l'asse ax) taglia dei poligoni con anelli chiusi (regola pari-dispari)
function sezScan(poly, pv, ax, add, l) { const xs = [];
  poly.forEach(r => { for (let i = 0; i < r.length - 1; i++) { const p = r[i], q = r[i + 1], pa = p[1 - ax], qa = q[1 - ax]; if ((pa <= pv) !== (qa <= pv)) xs.push(p[ax] + (pv - pa) / (qa - pa) * (q[ax] - p[ax])); } });
  xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) add(xs[i], xs[i + 1], l); }
const sezMerge = L => { const o = []; L.slice().sort((a, b) => a[0] - b[0]).forEach(x => { const q = o[o.length - 1]; if (q && x[0] <= q[1] + 1e-6) q[1] = Math.max(q[1], x[1]); else o.push([x[0], x[1]]); }); return o; };
function sezApertura(ap) { const fin = ap.tipo === 'finestra', h = num(ap.h), dv = num(ap.dav), hp = !(h > 0), dp = fin && !(dv >= 0);   // senza misura: proposta
  const z0 = fin ? (dv >= 0 ? dv : 0.90) : 0, hh = h > 0 ? h : fin ? 1.40 : 2.10; return {z0, z1:z0 + hh, p:hp || dp}; }
const SEZ_INF = {porta:[0], ingresso:[0], finestra:[-0.025, 0.025], uscita:[-0.025, 0.025]};   // linee dell'infisso nel taglio: anta (una), vetro (due); il varco non ha infisso
const SEZ_TH = 0.30, SEZ_TESTA = 2.0;   // spessore della scala in sezione; sotto questa altezza dal soffitto sotto non si apre il solaio
// scale e ascensori tagliati dalla linea di sezione: pezzi pieni (poligoni in t, z), vano da aprire nei solai e, per l'ascensore, pareti e vuoto
function sezScale(c, plans) {
  const {pl, A, H, ax, pv, lo, hi, tOf, me} = c, k = plans.indexOf(me), up = plans[k + 1], dn = plans[k - 1], pezzi = [], buchi = [], vuoti = [], pareti = [], oltre = [];
  const dd = A.d[H ? 1 : 0], pe = H ? 1 : 0, bey = (m, M) => dd > 0 ? (m >= pv - 1e-6 ? m - pv : null) : (M <= pv + 1e-6 ? pv - M : null);   // oltre la linea: distanza o null
  const clip = (a, b) => [Math.max(Math.min(a, b), lo), Math.min(Math.max(a, b), hi)];
  const bboxCut = bb => bb[H ? 1 : 0] < pv && pv < bb[H ? 3 : 2] ? clip(bb[H ? 0 : 1], bb[H ? 2 : 3]) : null;
  (pl.stairs || []).forEach(st => {
    if (st.tipo === 'lift' || st.tipo === 'asc') { const P = stairPrims(st);
      if (P.lift) { const pts = P.lift.walls, di = bey(Math.min(...pts.map(q => q[pe])), Math.max(...pts.map(q => q[pe]))), c0 = Math.max(Math.min(...pts.map(q => q[ax])), lo), c1 = Math.min(Math.max(...pts.map(q => q[ax])), hi);
        if (di != null && c1 - c0 > 1e-6) { const t = [tOf(c0), tOf(c1)]; oltre.push({k:'w', di, t0:Math.min(...t), t1:Math.max(...t), w:false}); }
          const d0 = pts[5], d1 = pts[0], vic = dd > 0 ? Math.min(...pts.map(q => q[pe])) : Math.max(...pts.map(q => q[pe]));   // porta di piano: si vede se è sul lato verso la linea di sezione
          if (di != null && Math.abs(d0[pe] - vic) < 1e-6 && Math.abs(d0[ax] - d1[ax]) > 1e-6) { const g = [tOf(Math.max(Math.min(d0[ax], d1[ax]), lo)), tOf(Math.min(Math.max(d0[ax], d1[ax]), hi))]; if (Math.abs(g[1] - g[0]) > 1e-6) oltre.push({k:'o', di, t0:Math.min(...g), t1:Math.max(...g), z0:0, z1:2.10, tipo:'porta', p:false}); }
        const iv = []; sezScan([P.lift.walls.concat([P.lift.walls[0]])], pv, ax, (a, b) => iv.push(clip(a, b)));
        if (iv.length) { iv.forEach(x => pareti.push(x)); if (iv.length > 1) { const s = iv.slice().sort((a, b) => a[0] - b[0]); vuoti.push([s[0][1], s[s.length - 1][0]]); } } }
      if (st.tipo === 'lift') return; }
    const dir = st.dir || 'sale', flights = [];
    const volo = (stx, sale, ref) => { const Pr = stairRaw(stx, sale, ref), n = stP(stx).n, a = stP(stx).a, pp = stP(stx).p, sup = sale ? up : me, inf = sale ? me : dn;
      const z0 = sale ? me.zf : (dn ? dn.zf : me.zf - n * a), top = sale ? (up ? up.zf : me.zf + n * a) : me.zf; flights.push({Pr, n, pp, z0, ra:(top - z0) / n, sup, zcl:inf ? inf.zc : me.zf - me.sol}); };
    if (dir === 'sale' || dir === 'inter') volo(st, true);
    if (dir === 'scende') volo(st, false);
    if (dir === 'inter') volo(Object.assign({}, st, {n:st.nA || st.n, a:st.aA || st.a, n1:st.n1A || st.n1, na:st.naA || ''}), false, flights[0] && flights[0].Pr.bb0);
    flights.forEach(f => { const rs = f.Pr.ris || [], cross = rs.map(r => { const a = r.a, b = r.b, d = b[H ? 1 : 0] - a[H ? 1 : 0];
        if (Math.abs(d) < 1e-6) return null;   // alzata parallela alla linea
        const t = (pv - a[H ? 1 : 0]) / d; return t >= 0 && t <= 1 ? a[ax] + t * (b[ax] - a[ax]) : null; });
      // gradini oltre la linea (visti di lato o di testa): una lastra per ogni gradino
      rs.forEach((r, q) => { let a0 = Math.min(r.a[ax], r.b[ax]), a1 = Math.max(r.a[ax], r.b[ax]), p0 = Math.min(r.a[pe], r.b[pe]), p1 = Math.max(r.a[pe], r.b[pe]);
        const sa = Math.sign(r.uw[ax]), sp = Math.sign(r.uw[pe]); if (sa < 0) a0 -= f.pp; if (sa > 0) a1 += f.pp; if (sp < 0) p0 -= f.pp; if (sp > 0) p1 += f.pp;
        const di = bey(p0, p1), c0 = Math.max(a0, lo), c1 = Math.min(a1, hi); if (di == null || c1 - c0 < 1e-6) return;
        const z = f.z0 + (q + 1) * f.ra, t0 = tOf(c0), t1 = tOf(c1); oltre.push({k:'s', di, poly:[[t0, z - SEZ_TH], [t1, z - SEZ_TH], [t1, z], [t0, z]]}); });
      const hole = (t0, t1) => { if (f.sup) buchi.push({p:f.sup, t0:Math.min(t0, t1), t1:Math.max(t0, t1)}); };
      // linea lungo la rampa: profilo a gradini (alzata e pedata di ogni gradino tagliato)
      let k0 = 0; while (k0 < rs.length) { if (cross[k0] == null) { k0++; continue; } let k1 = k0; while (k1 + 1 < rs.length && cross[k1 + 1] != null) k1++;
        const top = [];
        for (let q = k0; q <= k1; q++) { const sg = Math.sign(rs[q].uw[ax]) || 1, zp = f.z0 + q * f.ra, zq = f.z0 + (q + 1) * f.ra, cn = q < k1 ? cross[q + 1] : cross[q] + sg * f.pp; top.push([cross[q], zp], [cross[q], zq], [cn, zq]); }
        pezzi.push(top.concat(top.slice().reverse().map(([x, z]) => [x, z - SEZ_TH])).map(([x, z]) => [tOf(Math.max(lo, Math.min(hi, x))), z]));
        const hq = []; for (let q = k0; q <= k1; q++) if (f.z0 + (q + 1) * f.ra >= f.zcl - SEZ_TESTA) hq.push(cross[q], q < k1 ? cross[q + 1] : cross[q] + (Math.sign(rs[q].uw[ax]) || 1) * f.pp); if (hq.length) hole(tOf(Math.max(lo, Math.min(...hq))), tOf(Math.min(hi, Math.max(...hq))));
        k0 = k1 + 1; }
      // linea attraverso la rampa: si taglia il gradino che sta sotto la linea
      rs.forEach((r, q) => { if (Math.abs(r.b[H ? 1 : 0] - r.a[H ? 1 : 0]) > 1e-6) return; const sg = Math.sign(r.uw[1 - ax]) || 1, p0 = r.a[H ? 1 : 0], nx = rs[q + 1], par = nx && Math.abs(nx.b[H ? 1 : 0] - nx.a[H ? 1 : 0]) < 1e-6 && Math.sign(nx.a[H ? 1 : 0] - p0) === sg, p1 = par ? nx.a[H ? 1 : 0] : p0 + sg * f.pp;
        if (pv < Math.min(p0, p1) || pv >= Math.max(p0, p1)) return; const [c0, c1] = clip(r.a[ax], r.b[ax]); if (c1 - c0 < 1e-6) return; const z = f.z0 + (q + 1) * f.ra, t0 = tOf(c0), t1 = tOf(c1);
        pezzi.push([[Math.min(t0, t1), z], [Math.max(t0, t1), z], [Math.max(t0, t1), z - SEZ_TH], [Math.min(t0, t1), z - SEZ_TH]]); if (z >= f.zcl - SEZ_TESTA) hole(t0, t1); }); }); });
  const cv = iv => iv.map(([a, b]) => { const x = tOf(a), y = tOf(b); return x <= y ? [x, y] : [y, x]; });
  return {pezzi, buchi, oltre, vuoti:cv(vuoti), pareti:cv(pareti)}; }
// finestra o porta incassata (a scalino o strombata): pezzi di linea, nella parte larga, dove il vano è più largo di quello stretto; coordinate lungo la linea
function sezInc(op, pv, H) { const c = op.c, c2 = op.c2; if (!op.inc || !c || !c2 || op.q) return [];
  const T = op.I.H ? 1 : 0, A = 1 - T, pe = H ? 1 : 0, wf = Math.abs(c2[T] - c[T]) < 1e-6 ? c[T] : c[T + 2], inn = wf === c[T] ? c2[T + 2] : c2[T], D = Math.abs(inn - wf), sg = Math.sign(inn - wf) || 1;
  const w0 = c2[A], w1 = c2[A + 2], n0 = c[A], n1 = c[A + 2], str = op.inc.strom;
  if (pe === T) { const u = (pv - wf) * sg; if (u < 0 || u >= D) return []; const f = str ? u / D : 1; return [[w0 + (n0 - w0) * f, w1 + (n1 - w1) * f]]; }   // linea lungo il muro, a distanza u dalla faccia larga
  if (pv < w0 || pv >= w1 || (pv >= n0 && pv < n1)) return [];   // linea attraverso il muro: nella parte stretta il vano c'è già, nella parte larga è profondo D (strombata: meno vicino al fianco)
  const f = str ? (pv < n0 ? (pv - w0) / (n0 - w0) : (w1 - pv) / (w1 - n1)) : 1; return [[wf, wf + sg * D * f].sort((a, b) => a - b)]; }
function sezioneDati(s) {
  const A = sezAsse(s), H = A.H, ax = H ? 0 : 1, out = {s, A, L:A.L, piani:[], zmin:0, zmax:0, cop:null}, ctx = [];
  let zc = 0;
  R.piani.forEach((pl, i) => {
    if (!pl.walls.length) return;
    const g = pl === piano() && G ? G : geometry(pl), o = orgOf(pl), pv = (H ? s.a[1] - o[1] : s.a[0] - o[0]), lo = Math.min(s.a[ax], s.b[ax]) - o[ax], hi = Math.max(s.a[ax], s.b[ax]) - o[ax];
    const tOf = c => { const P = H ? [c + o[0], s.a[1]] : [s.a[0], c + o[1]]; return (P[0] - s.a[0]) * A.r[0] + (P[1] - s.a[1]) * A.r[1] - A.tmin; };
    const cut = [], add = (c0, c1, l) => { c0 = Math.max(c0, lo); c1 = Math.min(c1, hi); if (c1 - c0 > 1e-6) cut.push([c0, c1, l || 'P']); };
    (g.fills || []).forEach(b => { if (b[H ? 1 : 0] <= pv && pv < b[H ? 3 : 2]) add(b[H ? 0 : 1], b[H ? 2 : 3], b[4]); });
    (g.fpolys || []).forEach(poly => sezScan(poly, pv, ax, add, poly.l));
    const pick = f => sezMerge(cut.filter(c => f(c[2])).map(c => [c[0], c[1]]));
    const rail = pick(l => l === 'W'), ext = pick(l => l === 'E');
    // aperture: tratti della linea dentro il vano, con quota da/a
    const aps = [];
    (g.ops || []).forEach(op => { const c0 = [], ad = (a, b) => c0.push([a, b]);
      if (op.q) sezScan([op.q.concat([op.q[0]])], pv, ax, ad); else if (op.c && op.c[H ? 1 : 0] <= pv && pv < op.c[H ? 3 : 2]) ad(op.c[H ? 0 : 1], op.c[H ? 2 : 3]);
      sezMerge(c0).forEach(([a, b]) => { a = Math.max(a, lo); b = Math.min(b, hi); if (b - a > 1e-6) aps.push(Object.assign({c0:a, c1:b, tipo:op.ap.tipo}, sezApertura(op.ap))); });
      sezInc(op, pv, H).forEach(([a, b]) => { a = Math.max(a, lo); b = Math.min(b, hi); if (b - a > 1e-6) aps.push(Object.assign({c0:a, c1:b, tipo:'varco'}, sezApertura(op.ap))); }); });
    const muri = sezMerge(pick(l => l !== 'W' && l !== 'E').concat(aps.map(a => [a.c0, a.c1])));   // il muro continua sopra e sotto il vano
    // oltre la linea (non tagliato): proiezione di muri, parapetti e aperture; ogni voce = tratto in c, distanza dalla linea, tipo
    const dd = A.d[H ? 1 : 0], bey = (m, M) => dd > 0 ? (m >= pv - 1e-6 ? m - pv : null) : (M <= pv + 1e-6 ? pv - M : null), prj = [];
    const pa = (k, m, M, c0, c1, x) => { const di = bey(m, M); c0 = Math.max(c0, lo); c1 = Math.min(c1, hi); if (di != null && c1 - c0 > 1e-6) prj.push(Object.assign({k, di, c0, c1}, x)); };
    (g.fills || []).forEach(b => { if (b[4] !== 'E') pa('w', b[H ? 1 : 0], b[H ? 3 : 2], b[H ? 0 : 1], b[H ? 2 : 3], {w:b[4] === 'W'}); });
    (g.fpolys || []).forEach(poly => { const pts = [].concat(...poly); if (poly.l === 'E' || !pts.length) return; const pe = pts.map(q => q[H ? 1 : 0]), al = pts.map(q => q[H ? 0 : 1]); pa('w', Math.min(...pe), Math.max(...pe), Math.min(...al), Math.max(...al), {w:poly.l === 'W'}); });
    (g.ops || []).forEach(op => {
      if (op.inc && op.c2 && op.c && !op.q && (op.I.H ? 1 : 0) === (H ? 1 : 0)) { const T = H ? 1 : 0, wf = Math.abs(op.c2[T] - op.c[T]) < 1e-6 ? op.c[T] : op.c[T + 2];   // parte larga rivolta verso la linea: si vede il vano largo, con quello stretto dentro
        if (dd > 0 ? wf === Math.min(op.c[T], op.c[T + 2]) : wf === Math.max(op.c[T], op.c[T + 2])) pa('o', Math.min(op.c[T], op.c[T + 2]), Math.max(op.c[T], op.c[T + 2]), op.c2[1 - T], op.c2[3 - T], Object.assign({tipo:op.ap.tipo, wide:true}, sezApertura(op.ap))); }
      const pts = op.q || (op.c ? [[op.c[0], op.c[1]], [op.c[2], op.c[3]]] : []); if (!pts.length) return; const pe = pts.map(q => q[H ? 1 : 0]), al = pts.map(q => q[H ? 0 : 1]);
      pa('o', Math.min(...pe), Math.max(...pe), Math.min(...al), Math.max(...al), Object.assign({tipo:op.ap.tipo}, sezApertura(op.ap))); });
    prj.sort((a, b) => b.di - a.di || (a.k === 'w' ? -1 : 1) - (b.k === 'w' ? -1 : 1));
    const rooms = (pl.rooms || []).map(r => g.comps[r._c] && g.comps[r._c].room && DEST[r.dest] !== 'E' ? num(r.H) : NaN).filter(h => h > 0);
    const hp = !rooms.length, Hn = hp ? SEZ_H : Math.max(...rooms), sol = num(pl.sol), solP = !(sol > 0), sl = solP ? SEZ_SOL : sol;
    const zf = !out.piani.length ? 0 : zc + sl, ceil = zf + Hn; zc = ceil;
    // ambienti tra un muro e l'altro
    const amb = []; for (let k = 0; k + 1 < muri.length; k++) { const a = muri[k][1], b = muri[k + 1][0]; if (b - a < 0.05) continue; const m = (a + b) / 2, c = g.compAt(H ? m : pv, H ? pv : m), r = c >= 0 && (pl.rooms || []).find(x => x._c === c);
      if (r && g.comps[c].room) amb.push({c0:a, c1:b, nome:r.nome || '', H:num(r.H) > 0 ? num(r.H) : Hn, est:DEST[r.dest] === 'E', det:!!g.comps[c].det}); }
    const ex = muri.concat(rail, ext), e0 = ex.length ? Math.min(...ex.map(x => x[0])) : null, e1 = ex.length ? Math.max(...ex.map(x => x[1])) : null;
    const p = {i, nome:pl.nome, zf, zc:ceil, Hn, hp, sol:sl, solP, muri:muri.map(m => m.map(tOf)), rail:rail.map(m => m.map(tOf)), ext:ext.map(m => m.map(tOf)), aps:aps.map(a => Object.assign({}, a, {t0:tOf(a.c0), t1:tOf(a.c1)})),
      amb:amb.map(a => Object.assign({}, a, {t0:tOf(a.c0), t1:tOf(a.c1)})), e:e0 == null ? null : [tOf(e0), tOf(e1)], pezzi:[], buchi:[], vuoti:[],
      prj:prj.map(x => Object.assign({}, x, {t0:Math.min(tOf(x.c0), tOf(x.c1)), t1:Math.max(tOf(x.c0), tOf(x.c1))}))};
    out.piani.push(p); ctx.push({pl, A, H, ax, pv, lo, hi, tOf, me:p}); });
  // gli estremi in t vanno ordinati: tOf può invertire il verso
  const srt = l => l.map(([a, b]) => a <= b ? [a, b] : [b, a]).sort((a, b) => a[0] - b[0]);
  out.piani.forEach(p => { p.muri = srt(p.muri); p.rail = srt(p.rail); p.ext = srt(p.ext); p.e = p.e && srt([p.e])[0];
    p.aps.forEach(a => { if (a.t0 > a.t1) [a.t0, a.t1] = [a.t1, a.t0]; }); p.amb.forEach(a => { if (a.t0 > a.t1) [a.t0, a.t1] = [a.t1, a.t0]; }); p.aps.sort((a, b) => a.t0 - b.t0); p.amb.sort((a, b) => a.t0 - b.t0); });
  // scale e ascensore (hanno bisogno delle quote dei piani sopra e sotto)
  ctx.forEach(c => { const r = sezScale(c, out.piani); c.me.pezzi = r.pezzi; c.me.vuoti = r.vuoti; r.buchi.forEach(b => b.p.buchi.push([b.t0, b.t1]));
    if (out.piani.indexOf(c.me) > 0) r.vuoti.forEach(v => c.me.buchi.push(v)); c.me.pareti = r.pareti; c.me.prj = c.me.prj.concat(r.oltre).sort((a, b) => b.di - a.di || ({w:0, s:1, o:2}[a.k] - {w:0, s:1, o:2}[b.k])); c.me.muriP = c.me.muri; c.me.muri = sezMerge(c.me.muri.concat(r.pareti)); if (c.me.e) c.me.e = [Math.min(c.me.e[0], ...r.pareti.map(x => x[0])), Math.max(c.me.e[1], ...r.pareti.map(x => x[1]))]; });
  if (!out.piani.some(p => p.e || p.prj.length || p.pezzi.length)) out.piani = [];   // la linea non taglia e non vede niente: sezione vuota
  const z0 = out.piani.find(p => livello(p.nome) === 0) || out.piani[0]; out.zero = z0 ? z0.zf : 0;   // ±0,00 = pavimento del «Piano terra» (se non c'è, del piano più basso)
  const sc = num(R.solC), up = out.piani[out.piani.length - 1];
  if (up) { out.cop = {sol:sc > 0 ? sc : SEZ_SOL, solP:!(sc > 0), e:up.e, z0:up.zc}; out.zmin = out.piani[0].zf - out.piani[0].sol; out.zmax = up.zc + out.cop.sol; }
  return out; }
const sezQ = z => z > 0.0049 ? '+' + f2(z) : z < -0.0049 ? '\u2212' + f2(-z) : '\u00b10,00';
// disegno della sezione (metri → 100 unità per metro; z verso l'alto). Quote: grigio corsivo = proposta (misura non scritta)
// pezzi di muro tra le aperture (rettangoli t0,t1,z0,z1) e tratti di un solaio senza i vani
const sezPezzi = (w0, w1, zf, zc, aps) => { const o = []; let t = w0; aps.filter(a => a.t1 > w0 && a.t0 < w1).sort((a, b) => a.t0 - b.t0).forEach(a => { const a0 = Math.max(a.t0, w0), a1 = Math.min(a.t1, w1);
    if (a0 > t) o.push([t, a0, zf, zc]); if (a.z0 > 0) o.push([a0, a1, zf, zf + a.z0]); if (zf + a.z1 < zc - 1e-6) o.push([a0, a1, zf + a.z1, zc]); t = Math.max(t, a1); }); if (w1 > t) o.push([t, w1, zf, zc]); return o; };
const sezSub = (e, hs) => { let o = [[e[0], e[1]]]; sezMerge(hs).forEach(([h0, h1]) => { o = o.flatMap(([a, b]) => h1 <= a || h0 >= b ? [[a, b]] : [[a, Math.min(b, h0)], [Math.max(a, h1), b]].filter(x => x[1] - x[0] > 1e-6)); }); return o; };
// rettangolo di un elemento visto oltre la linea: il muro si vede intero, con il solaio sotto e la copertura sopra
const sezPrjRect = (x, p, d, last) => x.k === 'w' ? (x.w ? [x.t0, x.t1, p.zf, p.zf + 1] : [x.t0, x.t1, p.zf - p.sol, p.zc + (last && d.cop ? d.cop.sol : 0)]) : [x.t0, x.t1, p.zf + x.z0, p.zf + x.z1];
// ingombro vero di tutto quello che si disegna (muri, solai, scale, proiezione): quote e scritte stanno a distanza fissa da qui
function sezBox(d) { let t0 = Infinity, t1 = -Infinity, z0 = d.zmin, z1 = d.zmax; const T = (a, b) => { if (a < t0) t0 = a; if (b > t1) t1 = b; }, Zz = (a, b) => { if (a < z0) z0 = a; if (b > z1) z1 = b; };
  d.piani.forEach((p, i) => { const last = i === d.piani.length - 1;
    [p.e].concat(p.muri, p.rail, p.ext).filter(Boolean).forEach(m => T(m[0], m[1]));
    p.prj.forEach(x => { if (x.k === 's') x.poly.forEach(q => { T(q[0], q[0]); Zz(q[1], q[1]); }); else { const r = sezPrjRect(x, p, d, last); T(r[0], r[1]); Zz(r[2], r[3]); } });
    (p.pezzi || []).forEach(poly => poly.forEach(q => { T(q[0], q[0]); Zz(q[1], q[1]); })); });
  if (d.cop && d.cop.e) T(d.cop.e[0], d.cop.e[1]);
  return t0 === Infinity ? {t0:0, t1:d.L, z0, z1} : {t0, t1, z0, z1}; }
// righe di quote orizzontali; un tratto d'ambiente non chiuso dalle misure (x[2] = false) non si quota: le lunghezze dello schizzo non diventano numeri
function sezRighe(pr) { const righe = []; pr.forEach(p => { const m = p.muriP || p.muri, seg = [], ok = (a, b) => { const q = (p.amb || []).find(x => Math.abs(x.t0 - a) < 0.01 && Math.abs(x.t1 - b) < 0.01); return !q || q.det !== false; };
    m.forEach(([a, b], k) => { if (k && a - m[k - 1][1] > 0.005) seg.push([m[k - 1][1], a, ok(m[k - 1][1], a)]); seg.push([a, b, true]); });
    const sig = seg.map(x => x[0].toFixed(2) + x[1].toFixed(2) + (x[2] ? '' : 'x')).join(); const r = righe.find(x => x.sig === sig); if (r) r.nomi.push(p.nome); else if (seg.length) righe.push({sig, seg, nomi:[p.nome]}); }); return righe; }
function sezioneSvg(d, mini) {
  const K = 100, QH = 100, QS = 70, X = t => +(t * K).toFixed(1), Z = z => +(-z * K).toFixed(1), B = 'var(--wP)', pr = d.piani;
  const rc = (t0, t1, z0, z1, f, x = '') => `<rect x="${X(t0)}" y="${Z(z1)}" width="${X(t1 - t0)}" height="${Math.max(0, +((z1 - z0) * K).toFixed(1))}" fill="${f}" ${x}/>`;
  const pezzi = sezPezzi, sub = sezSub;
  let s = '', prev = null;
  pr.forEach(p => {
    p.amb.filter(a => !a.est).forEach(a => { s += rc(a.t0, a.t1, p.zf, p.zf + a.H, 'var(--wall)'); });
    (p.vuoti || []).forEach(([v0, v1]) => { s += rc(v0, v1, p.zf, p.zc, 'var(--cv)'); });
    // proiezione: quello che si vede oltre la linea, dal più lontano al più vicino (linee sottili)
    p.prj.forEach(x => { const th = 'stroke="var(--ink)" stroke-width=".8"';
      if (x.k === 's') s += `<path d="M${x.poly.map(q => X(q[0]) + ' ' + Z(q[1])).join(' L')} Z" fill="var(--wall)" ${th}/>`;
      else if (x.k === 'w') { const r = sezPrjRect(x, p, d, p === pr[pr.length - 1]); s += rc(r[0], r[1], r[2], r[3], 'var(--wall)', th); }   // il corpo si vede intero: con il solaio sotto e la copertura sopra
      else { s += rc(x.t0, x.t1, p.zf + x.z0, p.zf + x.z1, 'var(--cv)', th); if (SEZ_INF[x.tipo] && SEZ_INF[x.tipo].length > 1 && !x.wide && x.t1 - x.t0 > 0.2 && x.z1 - x.z0 > 0.2) s += rc(x.t0 + 0.05, x.t1 - 0.05, p.zf + x.z0 + 0.05, p.zf + x.z1 - 0.05, 'none', th); } });
    // solaio di calpestio: copre il piano e, se più largo, il soffitto del piano sotto; si apre dove passano scale e ascensore
    const e = p.e && prev && prev.e ? [Math.min(p.e[0], prev.e[0]), Math.max(p.e[1], prev.e[1])] : p.e;
    if (e) sub(e, p.buchi || []).forEach(([a, b]) => { s += rc(a, b, p.zf - p.sol, p.zf, B); });
    p.muri.forEach(([w0, w1]) => pezzi(w0, w1, p.zf, p.zc, p.aps).forEach(q => { s += rc(q[0], q[1], q[2], q[3], B, `stroke="${B}" stroke-width=".6"`); }));
    // infissi nel taglio: vetro (due linee) o anta (una) nel mezzo del muro; se il taglio corre lungo il muro, il telaio
    p.aps.forEach(a => { const m = (a.t0 + a.t1) / 2, y0 = Z(p.zf + a.z0), y1 = Z(p.zf + a.z1), st = 'stroke="var(--ink)" stroke-width="1.2" fill="none"';
      if (a.t1 - a.t0 <= 0.6) (SEZ_INF[a.tipo] || []).forEach(o => { s += `<path d="M${X(m + o)} ${y0} L${X(m + o)} ${y1}" ${st}/>`; });
      else if (a.t1 - a.t0 > 0.2 && a.tipo !== 'varco') s += rc(a.t0 + 0.05, a.t1 - 0.05, p.zf + a.z0 + 0.05, p.zf + a.z1 - 0.05, 'none', st); });
    p.rail.forEach(([w0, w1]) => { s += rc(w0, w1, p.zf, p.zf + 1, B); });
    (p.pezzi || []).forEach(poly => { s += `<path d="M${poly.map(q => X(q[0]) + ' ' + Z(q[1])).join(' L')} Z" fill="${B}" stroke="${B}" stroke-width=".6"/>`; });
    if (!mini) p.amb.forEach(a => { s += `<text x="${X((a.t0 + a.t1) / 2)}" y="${Z(p.zf + 0.4)}" text-anchor="middle" font-size="15" fill="var(--ink)">${esc(a.nome)}</text>`; });
    prev = p; });
  if (d.cop && d.cop.e) s += rc(d.cop.e[0], d.cop.e[1], d.cop.z0, d.cop.z0 + d.cop.sol, B);
  const ext = pr.map(p => p.e).concat(d.cop && d.cop.e ? [d.cop.e] : []).filter(Boolean), g0 = ext.length ? Math.min(...ext.map(x => x[0])) : 0, g1 = ext.length ? Math.max(...ext.map(x => x[1])) : d.L, bx = sezBox(d);
  const nomeW = Math.max(0, ...pr.map(p => p.nome.length)) * 9.5, x0 = X(bx.t0) - 78 - nomeW - 24, x1 = X(bx.t1) + 260;
  let rows = 0, q = '';
  if (!mini && pr.length) {
    const tk = (x, y) => `M${x - 5} ${y + 5} L${x + 5} ${y - 5}`, MUT = 'var(--mut)', pa = 'stroke="var(--ink)" stroke-width="1" fill="none"';
    // quote orizzontali: muri e ambienti di ogni piano (una riga sola per piani uguali), poi il totale
    const righe = sezRighe(pr);
    const hq = (y, seg) => { let t = '';
      seg.filter(x => x[2] !== false).forEach(([a, b]) => { t += `<path d="M${X(a)} ${y} L${X(b)} ${y} ${tk(X(a), y)} ${tk(X(b), y)}" ${pa}/>`; const w = (b - a) * K, tx = X((a + b) / 2); t += w >= 36 ? `<text x="${tx}" y="${y - 6}" text-anchor="middle" font-size="12.5" fill="var(--ink)">${f2(b - a)}</text>` : `<text transform="translate(${tx + 4} ${y - 6}) rotate(-90)" font-size="11.5" fill="var(--ink)">${f2(b - a)}</text>`; }); return t; };
    righe.forEach((r, k) => { const y = Z(bx.z0) + QH + k * QS; q += hq(y, r.seg) + `<text x="${X(r.seg[0][0]) - 8}" y="${y + 4}" text-anchor="end" font-size="11.5" fill="${MUT}">${esc(r.nomi.join(' · '))}</text>`; rows++; });
    if (righe.every(r => r.seg.every(x => x[2] !== false))) { const y = Z(bx.z0) + QH + righe.length * QS; q += hq(y, [[g0, g1]]); rows++; }   // il totale solo se tutti gli ambienti sono chiusi dalle misure
    // quote verticali a destra: solaio e altezza di ogni piano, poi il totale
    const xv = X(bx.t1) + QH, xt = xv + QH, vt = (a, b, lab, prop, xx) => `<text x="${xx + 8}" y="${Z((a + b) / 2) + 4.5}" font-size="12.5" fill="${prop ? MUT : 'var(--ink)'}" ${prop ? 'font-style="italic"' : ''}>${lab}${prop ? '*' : ''}</text>`;
    const zs = [d.zmin]; pr.forEach(p => { zs.push(p.zf, p.zc); }); if (d.cop) zs.push(d.zmax);
    q += `<path d="M${xv} ${Z(d.zmin)} L${xv} ${Z(d.zmax)} ${zs.map(z => tk(xv, Z(z))).join(' ')}" ${pa}/>`;
    pr.forEach(p => { q += vt(p.zf - p.sol, p.zf, f2(p.sol), p.solP, xv) + vt(p.zf, p.zc, f2(p.Hn), p.hp, xv); });
    if (d.cop) q += vt(d.cop.z0, d.zmax, f2(d.cop.sol), d.cop.solP, xv);
    q += `<path d="M${xt} ${Z(d.zmin)} L${xt} ${Z(d.zmax)} ${tk(xt, Z(d.zmin))} ${tk(xt, Z(d.zmax))}" ${pa}/><text transform="translate(${xt - 6} ${Z((d.zmin + d.zmax) / 2)}) rotate(-90)" text-anchor="middle" font-size="12.5" fill="var(--ink)">${f2(d.zmax - d.zmin)}</text>`;
    // quote di livello a sinistra (pavimento finito di ogni piano) e nome del piano
    pr.forEach(p => { const y = Z(p.zf); q += `<path d="M${X(bx.t0) - 14} ${y} l-7 -9 l14 0 z" fill="var(--ink)"/><text x="${X(bx.t0) - 26}" y="${y - 2}" text-anchor="end" font-size="12.5" fill="var(--ink)">${sezQ(p.zf - d.zero)}</text>`
      + `<text x="${X(bx.t0) - 78}" y="${Z(p.zf + p.Hn / 2) + 5}" text-anchor="end" font-size="16" font-weight="700" fill="var(--ink)">${esc(p.nome)}</text>`; }); }
  const top = Z(bx.z1) - 70, bot = Z(bx.z0) + QH + Math.max(0, rows - 1) * QS + 30;
  d.vb = {x:Math.round(x0), y:Math.round(top), w:Math.round(x1 - x0), h:Math.round(bot - top)};
  const tit = mini ? '' : `<text x="${Math.round(x0) + 16}" y="${top + 30}" font-size="22" font-weight="700" fill="var(--ink)">Sezione ${esc(d.nome)}</text>`;
  return `<svg ${mini ? '' : 'id="sezsvg" '}viewBox="${d.vb.x} ${d.vb.y} ${d.vb.w} ${d.vb.h}" preserveAspectRatio="xMidYMid meet" style="color:var(--ink)">${tit}${s}${q}</svg>`; }
// script AutoCAD di una sezione (uno per sezione): origine in basso a sinistra dell'ingombro, quota ±0,00 sul pavimento del Piano terra; solo quote misurate
function genScriptSez(d, nome) {
  const out = [], w = (...a) => a.forEach(x => out.push(String(x))), c = v => (Math.round(v * 1000) / 1000).toFixed(3), pr = d.piani;
  const LAY = {P:'PLAN_MURI_PERIM', W:'PLAN_INFISSI_TESTI'};
  const ex = pr.map(p => p.e).concat(d.cop && d.cop.e ? [d.cop.e] : []).filter(Boolean), g0 = ex.length ? Math.min(...ex.map(x => x[0])) : 0, g1 = ex.length ? Math.max(...ex.map(x => x[1])) : d.L, bx = sezBox(d);
  const P = (t, z) => c(t - bx.t0) + ',' + c(z - d.zero), lv = z => (z > 0.0049 ? '+' : z < -0.0049 ? '-' : '+/-') + Math.abs(z).toFixed(2);
  let skip = 0;
  w('; =====================================================', '; Rilievo: ' + (ascii(R.nome) || '-') + ' - Sezione ' + ascii(String(nome).replace(/\u2013/g, '-')), '; Indirizzo: ' + (ascii(R.indirizzo) || '-') + '   Data rilievo: ' + R.data, '; Generato dall\'app Rilievo il ' + today(),
    '; Unita: metri. Scala di stampa 1:100. Origine 0,0: angolo in basso a sinistra dell\'ingombro; quota 0,00 = pavimento del Piano terra.',
    '; Tagli pieni (SOLID) sul layer dei muri perimetrali; infissi, proiezioni, testi e quote sul layer PLAN_INFISSI_TESTI.',
    '; Le quote verticali con valore solo proposto (solaio o altezza non misurati) non sono scritte.', '; Provare lo script su una COPIA, meglio in un disegno nuovo.', '; =====================================================');
  w('_.FILEDIA', '0', 'EXPERT', '5', 'OSMODE', '0', 'MEASUREMENT', '1', 'INSUNITS', '6', 'LUNITS', '2', 'CECOLOR', 'BYLAYER', 'CELTYPE', 'BYLAYER', 'CELWEIGHT', '-1', 'LWDISPLAY', '1');
  w('; ---- layer', '_-LAYER', '_Make PLAN_MURI_PERIM', '_Color 7 PLAN_MURI_PERIM', '_LWeight 0.30 PLAN_MURI_PERIM', '_Make PLAN_INFISSI_TESTI', '_Color 1 PLAN_INFISSI_TESTI', '_LWeight 0.05 PLAN_INFISSI_TESTI', '');
  // 1) tagli pieni
  const cut = [], stq = []; let prev = null;
  pr.forEach(p => { const e = p.e && prev && prev.e ? [Math.min(p.e[0], prev.e[0]), Math.max(p.e[1], prev.e[1])] : p.e;
    if (e) sezSub(e, p.buchi || []).forEach(([a, b]) => cut.push([a, b, p.zf - p.sol, p.zf]));
    p.muri.forEach(([w0, w1]) => sezPezzi(w0, w1, p.zf, p.zc, p.aps).forEach(q => cut.push(q)));
    p.rail.forEach(([w0, w1]) => cut.push([w0, w1, p.zf, p.zf + 1]));
    (p.pezzi || []).forEach(poly => { const n = poly.length / 2; for (let i = 0; i < n - 1; i++) stq.push([poly[i], poly[i + 1], poly[2 * n - 1 - i], poly[2 * n - 2 - i]]); });
    prev = p; });
  if (d.cop && d.cop.e) cut.push([d.cop.e[0], d.cop.e[1], d.cop.z0, d.cop.z0 + d.cop.sol]);
  w('; ---- muri, solai e scale tagliati (pieni)', 'CLAYER', LAY.P);
  cut.forEach(([a, b, z0, z1]) => w('_.SOLID', P(a, z0), P(b, z0), P(a, z1), P(b, z1), ''));
  stq.forEach(q => w('_.SOLID', P(...q[0]), P(...q[1]), P(...q[2]), P(...q[3]), ''));
  // 2) linee sottili: infissi nel taglio e proiezione (parti nascoste da elementi piu vicini o dai tagli non sono scritte)
  w('; ---- infissi nel taglio e proiezione di quello che sta oltre la linea', 'CLAYER', LAY.W);
  const seg = (a, b, fix, hor, occ) => { let iv = [[a, b]];
    occ.forEach(o => { const ins = hor ? o[2] < fix - 1e-6 && fix < o[3] - 1e-6 : o[0] < fix - 1e-6 && fix < o[1] - 1e-6, lo = hor ? o[0] : o[2], hi = hor ? o[1] : o[3];
      if (ins) iv = iv.flatMap(([x, y]) => hi <= x || lo >= y ? [[x, y]] : [[x, Math.min(y, lo)], [Math.max(x, hi), y]].filter(q => q[1] - q[0] > 1e-6)); });
    iv.forEach(([x, y]) => { if (y - x > 0.01) w('_.LINE', hor ? P(x, fix) : P(fix, x), hor ? P(y, fix) : P(fix, y), ''); }); };
  const rect = (r, occ) => { seg(r[0], r[1], r[2], true, occ); seg(r[0], r[1], r[3], true, occ); seg(r[2], r[3], r[0], false, occ); seg(r[2], r[3], r[1], false, occ); };
  pr.forEach((p, ip) => { const last = ip === pr.length - 1;
    const it = p.prj.map(x => x.k === 's' ? {k:'s', r:[Math.min(...x.poly.map(q => q[0])), Math.max(...x.poly.map(q => q[0])), Math.min(...x.poly.map(q => q[1])), Math.max(...x.poly.map(q => q[1]))]} : {k:x.k, tipo:x.tipo, wide:x.wide, r:sezPrjRect(x, p, d, last)});
    it.forEach((x, k) => { const occ = it.slice(k + 1).map(y => y.r).concat(cut); rect(x.r, occ);
      if (x.k === 'o' && !x.wide && SEZ_INF[x.tipo] && SEZ_INF[x.tipo].length > 1 && x.r[1] - x.r[0] > 0.2 && x.r[3] - x.r[2] > 0.2) rect([x.r[0] + 0.05, x.r[1] - 0.05, x.r[2] + 0.05, x.r[3] - 0.05], occ); });
    p.aps.forEach(a => { const m = (a.t0 + a.t1) / 2;
      if (a.t1 - a.t0 <= 0.6) (SEZ_INF[a.tipo] || []).forEach(o => w('_.LINE', P(m + o, p.zf + a.z0), P(m + o, p.zf + a.z1), ''));
      else if (a.t1 - a.t0 > 0.2 && a.tipo !== 'varco') rect([a.t0 + 0.05, a.t1 - 0.05, p.zf + a.z0 + 0.05, p.zf + a.z1 - 0.05], []); }); });
  // 3) testi e livelli
  w('; ---- testi e livelli', '_-STYLE', 'STUDIO', 'arial.ttf', '0', '1', '0', '_N', '_N');
  pr.forEach(p => { p.amb.filter(a => !a.est).forEach(a => w('_.TEXT', '_S', 'STUDIO', '_J', '_MC', P((a.t0 + a.t1) / 2, p.zf + 0.4), '0.20', '0', (ascii(a.nome) || 'AMBIENTE').toUpperCase()));
    w('_.PLINE', P(bx.t0 - 0.30, p.zf), P(bx.t0 - 0.40, p.zf + 0.18), P(bx.t0 - 0.20, p.zf + 0.18), '_C', '_.TEXT', '_S', 'STUDIO', '_J', '_MR', P(bx.t0 - 0.50, p.zf + 0.09), '0.17', '0', lv(p.zf - d.zero),
      '_.TEXT', '_S', 'STUDIO', '_J', '_MR', P(bx.t0 - 2.00, p.zf + p.Hn / 2), '0.25', '0', (ascii(p.nome) || 'PIANO').toUpperCase()); });
  // 4) quote
  w('; ---- quote', 'DIMSCALE', '1', 'DIMTXT', '0.17', 'DIMASZ', '0.13', 'DIMGAP', '0.09', 'DIMEXE', '0.18', 'DIMEXO', '0.06',
    'DIMBLK', '.', 'DIMSE1', '1', 'DIMSE2', '1', 'DIMTIH', '1', 'DIMTOH', '1', 'DIMTAD', '0', 'DIMDEC', '2', 'DIMLUNIT', '2', 'DIMZIN', '0', 'DIMRND', '0', 'DIMDSEP', '.',
    'DIMCLRD', '1', 'DIMCLRE', '1', 'DIMCLRT', '2', 'DIMLWD', '5', 'DIMLWE', '5', 'DIMTXSTY', 'STUDIO', '_-DIMSTYLE', '_Save', 'STUDIO');
  if (!pr.length) { w('; Nessun muro tagliato o visto dalla linea: niente quote.'); w('; ---- chiusura: snap dello studio', '_.ZOOM', '_E', 'OSMODE', '1703', 'AUTOSNAP', '63', 'EXPERT', '0', '_.FILEDIA', '1'); return out.join('\r\n') + '\r\n'; }
  const hq = (seg0, y) => seg0.filter(x => x[2] !== false).forEach(([a, b]) => w('_.DIMLINEAR', P(a, d.zmin), P(b, d.zmin), '_H', P((a + b) / 2, y)));
  const righe = sezRighe(pr); righe.forEach((r, k) => hq(r.seg, bx.z0 - 1.00 - k * 0.70));
  if (righe.every(r => r.seg.every(x => x[2] !== false))) hq([[g0, g1]], bx.z0 - 1.00 - righe.length * 0.70); else w('; Quote orizzontali: gli ambienti non chiusi dalle misure e il totale non si quotano (le lunghezze dello schizzo non sono misure).');
  const vq = (a, b, x) => w('_.DIMLINEAR', P(g1, a), P(g1, b), '_V', P(bx.t1 + x, (a + b) / 2));
  pr.forEach(p => { if (p.solP) skip++; else vq(p.zf - p.sol, p.zf, 1.00); if (p.hp) skip++; else vq(p.zf, p.zc, 1.00); });
  if (d.cop) { if (d.cop.solP) skip++; else vq(d.cop.z0, d.zmax, 1.00); }
  if (!skip) vq(d.zmin, d.zmax, 2.00);
  if (skip) w('; Quote verticali non scritte (valore proposto): ' + skip);
  w('; ---- chiusura: snap dello studio', '_.ZOOM', '_E', 'OSMODE', '1703', 'AUTOSNAP', '63', 'EXPERT', '0', '_.FILEDIA', '1');
  return out.join('\r\n') + '\r\n';
}
// linee di sezione sulla pianta: tratto-punto rosso, lettera in un cerchietto e freccia dalla parte guardata (a ogni piano)
function sezPianta(pl) { const o = orgOf(pl); let s = '';
  (R.sez || []).forEach((q, i) => { const sel = ui.sel && ui.sel.k === 'sez' && ui.sel.id === q.id, A = sezAsse(q), c = sel ? 'var(--acc)' : 'var(--bad)', P = [[q.a[0] - o[0], q.a[1] - o[1]], [q.b[0] - o[0], q.b[1] - o[1]]];
    s += `<line x1="${SX(P[0][0])}" y1="${SY(P[0][1])}" x2="${SX(P[1][0])}" y2="${SY(P[1][1])}" stroke="${c}" stroke-width="${sel ? 3 : 2}" stroke-dasharray="14 4 3 4"/>`;
    P.forEach(a => { const x = SX(a[0]), y = SY(a[1]), dx = A.d[0], dy = -A.d[1], tx = x + dx * 36, ty = y + dy * 36;
      s += `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="${c}" stroke-width="2.4"/><path d="M${tx} ${ty} L${tx - dx * 10 - dy * 6} ${ty - dy * 10 + dx * 6} L${tx - dx * 10 + dy * 6} ${ty - dy * 10 - dx * 6} Z" fill="${c}"/>`
        + `<circle cx="${x - dx * 16}" cy="${y - dy * 16}" r="11" fill="var(--card)" stroke="${c}" stroke-width="2"/><text x="${x - dx * 16}" y="${y - dy * 16 + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="${c}">${sezNome(i)}</text>`; }); });
  if (ui.sezA) s += `<circle cx="${SX(ui.sezA[0] - o[0])}" cy="${SY(ui.sezA[1] - o[1])}" r="7" fill="var(--bad)"/>`;
  return s; }
// tocco vicino a una linea di sezione (con «Seleziona»)
function sezAt(p) { const pl = piano(), o = orgOf(pl), wx = WX(p[0]), wy = WY(p[1]), lim = 14 / ui.view.s;
  return (R.sez || []).find(q => { const a = [q.a[0] - o[0], q.a[1] - o[1]], b = [q.b[0] - o[0], q.b[1] - o[1]], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((wx - a[0]) * dx + (wy - a[1]) * dy) / L2));
    return Math.hypot(wx - a[0] - t * dx, wy - a[1] - t * dy) < lim; }); }
function sezTap(p) { const o = orgOf(piano()), x = r4(Math.round((WX(p[0]) + o[0]) * 100) / 100), y = r4(Math.round((WY(p[1]) + o[1]) * 100) / 100);
  if ((R.sez || []).length >= SEZ_MAX && !ui.sezA) { toast('Ci sono già due sezioni: toccane una con «Seleziona» ed eliminala.'); ui.mode = 'select'; updTools(); return; }
  if (!ui.sezA) { ui.sezA = [x, y]; draw(); toast('Tocca il punto dove finisce la sezione.'); return; }
  const a = ui.sezA, H = Math.abs(x - a[0]) >= Math.abs(y - a[1]), b = H ? [x, a[1]] : [a[0], y]; ui.sezA = null;
  if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.5) { toast('Sezione troppo corta: riprova.'); draw(); return; }
  const q = {id:uid(), a, b, v:1}; (R.sez = R.sez || []).push(q); ui.mode = 'select'; ui.sel = {k:'sez', id:q.id}; save(); updTools(); draw(); renderSide(); toast('Sezione ' + sezNome(R.sez.length - 1) + ' posata: la freccia dice da che parte si guarda.'); }
let SEZC = null;   // dati calcolati una volta finché il rilievo non cambia
function sezDati(i) { const key = JSON.stringify([R.piani, R.sez, R.P, R.T, R.hA, R.solC, R.incP]); if (!SEZC || SEZC.key !== key) SEZC = {key, d:[]};
  if (!SEZC.d[i]) { const d = sezioneDati(R.sez[i]); d.nome = sezNome(i) + '–' + sezNome(i); SEZC.d[i] = d; } return SEZC.d[i]; }
const sezScuro = () => ui.sezT ? ui.sezT === 'scuro' : document.documentElement.dataset.tema ? document.documentElement.dataset.tema === 'scuro' : matchMedia('(prefers-color-scheme: dark)').matches;
const sezTastoT = () => `<svg viewBox="0 0 24 24" style="width:18px;height:18px;vertical-align:-4px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round">${sezScuro() ? '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>' : '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'}</svg> ${sezScuro() ? 'Mod chiara' : 'Mod scura'}`;
function renderSez() { const n = (R.sez || []).length;
  if (!n) return `<div class="card"><div class="cardh">Sezioni</div><p class="hint">Non ci sono ancora sezioni. In pianta: Quota ▸ Sezione, poi tocca due punti.</p><button class="pri" data-sezpianta="1">Disegna una sezione</button></div>`;
  const k = ui.sezK = Math.min(ui.sezK || 0, n - 1); let d, svg; try { d = sezDati(k); svg = sezioneSvg(d); ui.sezBox = d.vb; } catch (e) { console.warn(e); return `<div class="card"><div class="msg w">Non riesco a disegnare la sezione: controlla la linea e i piani. (${esc(e.message)})</div></div>`; }
  const prop = d.piani.some(p => p.hp || p.solP || p.aps.some(a => a.p)) || (d.cop && d.cop.solP);
  return `<div class="card sezc"><div class="cardh">Sezioni ${R.sez.map((q, i) => `<button class="sm${i === k ? ' pri' : ''}" data-sezgo2="${i}">${sezNome(i)}–${sezNome(i)}</button>`).join(' ')}<span class="sp"></span><button class="sm" data-sezt="1" id="bSezT">${sezTastoT()}</button><button class="sm" data-sezfit="1">Adatta</button><button class="sm" data-sezscr="1">Script AutoCAD</button></div>
    <div class="sezv${ui.sezT ? ' ' + ui.sezT : ''}">${svg}</div>
    <p class="hint">${d.piani.length ? 'Solo da vedere: muri e solai tagliati, ambienti, aperture, scale e ascensore.' + (prop ? ' <i>* grigio corsivo</i>: proposta, manca la misura (solaio, altezza del piano o delle aperture).' : '') : 'La linea non taglia nessun muro: spostala in pianta.'}</p></div>`; }
function sezBind() { const sv = $('#sezsvg'); if (!sv || !ui.sezBox) return; const P = new Map(); let dd = 0;
  const rc = () => sv.getBoundingClientRect(), set = () => sv.setAttribute('viewBox', `${ui.sv.x} ${ui.sv.y} ${ui.sv.w} ${ui.sv.h}`);
  ui.sezFit = () => { const r = rc(), b = ui.sezBox, rt = r.height / r.width, w = Math.max(b.w, b.h / rt); ui.sv = {w, h:w * rt, x:b.x + b.w / 2 - w / 2, y:b.y + b.h / 2 - w * rt / 2}; set(); }; ui.sezFit();
  const zoom = (f, cx, cy) => { const r = rc(), px = ui.sv.x + (cx - r.left) / r.width * ui.sv.w, py = ui.sv.y + (cy - r.top) / r.height * ui.sv.h; ui.sv.x = px - (px - ui.sv.x) * f; ui.sv.y = py - (py - ui.sv.y) * f; ui.sv.w *= f; ui.sv.h *= f; set(); };
  sv.onpointerdown = e => { try { sv.setPointerCapture(e.pointerId); } catch (_) {} P.set(e.pointerId, [e.clientX, e.clientY]); dd = 0; };
  sv.onpointermove = e => { if (!P.has(e.pointerId)) return; const o = P.get(e.pointerId), n = [e.clientX, e.clientY]; P.set(e.pointerId, n);
    if (P.size === 1) { const k = ui.sv.w / rc().width; ui.sv.x -= (n[0] - o[0]) * k; ui.sv.y -= (n[1] - o[1]) * k; set(); }
    else if (P.size === 2) { const [a, b] = [...P.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (dd) zoom(dd / q, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); dd = q; } };
  sv.onpointerup = sv.onpointercancel = e => { P.delete(e.pointerId); dd = 0; };
  sv.onwheel = e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.15 : 0.87, e.clientX, e.clientY); }; }

/* ---- sagoma di un altro piano: i muri perimetrali di un piano già rilevato, chiari sotto il disegno, per partire dallo stesso punto.
   Ogni piano ha la sua posizione nell'edificio (pl.org, metri): le coordinate del piano partono dallo spigolo in basso a sinistra
   e l'origine si sposta con lui, così il piano resta fermo nell'edificio. pl.sagP = piano scelto come sagoma (vuoto = il più vicino).
   La sagoma non è un vincolo: la penna ci si aggancia solo mentre disegni, poi i muri vanno dove dicono le misure. Non va nello script. ---- */
const orgOf = pl => [(pl && pl.org && +pl.org.x) || 0, (pl && pl.org && +pl.org.y) || 0];
const sagHas = pp => !!pp && (pp.walls || []).some(w => layerOf(w) === 'P');
function sagRef(pl) {
  const i = R.piani.indexOf(pl); if (i < 0) return null;
  const s = pl.sagP && R.piani.find(pp => pp.id === pl.sagP && pp !== pl); if (s) return s;
  for (let d = 1; d < R.piani.length; d++) for (const j of [i - d, i + d]) if (sagHas(R.piani[j])) return R.piani[j];   // prima quello sotto
  return null;
}
let SAGC = null;
function sagGeo(pl) {
  const ref = sagRef(pl); if (!sagHas(ref)) return null;
  const o1 = orgOf(ref), o0 = orgOf(pl), dx = r4(o1[0] - o0[0]), dy = r4(o1[1] - o0[1]);
  const key = ref.id + '|' + dx + '|' + dy + '|' + R.P + '|' + R.T + '|' + JSON.stringify([ref.nodes, ref.walls]);
  if (SAGC && SAGC.key === key) return SAGC.g;
  let g = null;
  try {
    const GG = geometry(ref), sh = q => [q[0] + dx, q[1] + dy], isP = l => (l || 'P') === 'P';
    const polys = GG.walls.filter(w => isP(w.l)).map(w => ({pts:w.pts.map(sh), closed:w.closed}));
    const fills = GG.fills.filter(b => isP(b[4])).map(b => [b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy]);
    const fpolys = (GG.fpolys || []).filter(poly => isP(poly.l)).map(poly => poly.map(r => r.map(sh)));
    const nodes = [], segs = [];
    ref.walls.forEach(w => { if (layerOf(w) !== 'P') return; const a = nd(ref, w.a), b = nd(ref, w.b); if (!a || !b) return; const t = thick(w);
      [a, b].forEach(n => nodes.push({x:n.x + dx, y:n.y + dy, t}));
      if (!isObl(w)) { const H = isH(a, b); segs.push({H, t, c:H ? a.y + dy : a.x + dx, lo:H ? Math.min(a.x, b.x) + dx : Math.min(a.y, b.y) + dy, hi:H ? Math.max(a.x, b.x) + dx : Math.max(a.y, b.y) + dy}); } });
    const pts = polys.flatMap(w => w.pts); if (!pts.length) return null;
    const bbox = [Math.min(...pts.map(q => q[0])), Math.min(...pts.map(q => q[1])), Math.max(...pts.map(q => q[0])), Math.max(...pts.map(q => q[1]))];
    g = {ref, polys, fills, fpolys, nodes, segs, corners:pts, bbox};
  } catch (er) { g = null; }
  SAGC = {key, g}; return g;
}
const sagOn = pl => pl === piano() && !lOff('G');
function sagSvg(pl) {
  const g = sagOn(pl) && sagGeo(pl); if (!g) return '';
  const X = SX, Y = SY, v = ui.view, P2 = q => X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1);
  let s = '<g fill="var(--acc)" fill-opacity=".10">' + g.fills.map(b => `<rect x="${X(b[0])}" y="${Y(b[3])}" width="${(b[2] - b[0]) * v.s + 0.3}" height="${(b[3] - b[1]) * v.s + 0.3}"/>`).join('')
    + g.fpolys.map(poly => `<path fill-rule="evenodd" d="${poly.map(r => 'M' + r.map(P2).join(' L') + ' Z').join(' ')}"/>`).join('') + '</g>';
  s += g.polys.map(w => `<path d="M${w.pts.map(P2).join(' L')}${w.closed ? ' Z' : ''}" fill="none" stroke="var(--acc)" stroke-width="1.3" stroke-dasharray="6 4" stroke-opacity=".8"/>`).join('');
  s += `<text x="${X(g.bbox[0])}" y="${Y(g.bbox[3]) - 6}" font-size="11" fill="var(--acc)" opacity=".85">Sagoma: ${esc(g.ref.nome || '')}</text>`;
  if (ui.alli && ui.alli.a) s += `<circle cx="${X(ui.alli.a[0])}" cy="${Y(ui.alli.a[1])}" r="7" fill="none" stroke="var(--bad)" stroke-width="2.5"/>`;
  return s;
}
// aggancio della penna alla sagoma (solo muri perimetrali): prima gli spigoli, poi la linea del muro
function sagNode(pl, x, y, tol) {
  if (!sagOn(pl) || ui.newType !== 'P') return null; const g = sagGeo(pl); if (!g) return null;
  let best = null, bd = Infinity;
  g.nodes.forEach(n => { const h = n.t / 2 + tol * 0.5; if (Math.abs(x - n.x) <= h && Math.abs(y - n.y) <= h) { const d = Math.hypot(x - n.x, y - n.y); if (d < bd) { bd = d; best = {x:n.x, y:n.y}; } } });
  return best;
}
function sagLine(pl, x, y, tol) {
  if (!sagOn(pl) || ui.newType !== 'P') return null; const g = sagGeo(pl); if (!g) return null;
  for (const s of g.segs) { const h = s.t / 2 + tol * 0.5;
    if (s.H) { if (Math.abs(y - s.c) <= h && x > s.lo && x < s.hi) return {x:snapCoord(pl, x, 'x', tol), y:s.c}; }
    else if (Math.abs(x - s.c) <= h && y > s.lo && y < s.hi) return {x:s.c, y:snapCoord(pl, y, 'y', tol)}; }
  return null;
}
function sagCoord(pl, v, axis, tol) {
  if (!sagOn(pl) || ui.newType !== 'P') return null; const g = sagGeo(pl); if (!g) return null;
  let best = null, bd = Infinity; g.nodes.forEach(n => { const d = Math.abs(n[axis] - v); if (d <= n.t / 2 + tol * 0.5 && d < bd) { bd = d; best = n[axis]; } });
  return best;
}
// «Allinea piano»: tocchi uno spigolo del piano aperto e lo stesso spigolo sulla sagoma; si sposta la posizione del piano, le misure non cambiano
const sagNear = (list, p, px) => { let b = null, bd = px / ui.view.s; list.forEach(q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; b = q; } }); return b; };
function alliPick(sp) {
  const pl = piano(), g = sagGeo(pl), p = [WX(sp[0]), WY(sp[1])];
  if (!g) { ui.alli = null; toast('Non c\'è una sagoma da usare.'); updApPan(); draw(); return; }
  if (!ui.alli.a) { const c = sagNear((G.walls || []).flatMap(w => w.pts), p, 30);
    if (!c) { toast('Tocca uno spigolo dei muri di questo piano.'); return; }
    ui.alli.a = c; toast('Ora tocca lo stesso spigolo sulla sagoma (tratteggiata).'); draw(); return; }
  const b = sagNear(g.corners, p, 30); if (!b) { toast('Tocca uno spigolo della sagoma (tratteggiata).'); return; }
  const a = ui.alli.a, dx = r4(b[0] - a[0]), dy = r4(b[1] - a[1]); ui.alli = null;
  if (Math.abs(dx) < 1e-4 && Math.abs(dy) < 1e-4) { toast('Il piano è già allineato su quello spigolo.'); updApPan(); draw(); return; }
  pushUndo(); const o = orgOf(pl); pl.org = {x:r4(o[0] + dx), y:r4(o[1] + dy)};
  ui.view.x -= dx; ui.view.y -= dy;   // sullo schermo la sagoma resta ferma e il piano le va sopra
  toast(`Piano spostato di ${f2(dx)} m in orizzontale e ${f2(dy)} m in verticale. Le misure non cambiano. Per tornare indietro usa Annulla.`);
  updApPan(); update(false);
}
function sagPanHtml() {
  const pl = piano(), others = R.piani.filter(pp => pp !== pl), ref = sagRef(pl), off = lOff('G');
  if (!others.length) return '<div class="aphint">Sagoma: aggiungi un altro piano (tasto del piano in basso a sinistra) per vedere qui i suoi muri perimetrali.</div>';
  const opt = others.map(pp => `<option value="${pp.id}" ${ref === pp ? 'selected' : ''}>${esc(pp.nome)}${sagHas(pp) ? '' : ' (senza muri perimetrali)'}</option>`).join('');
  return `<div class="sagb"><label class="aphint" style="margin:6px 0 2px;display:block">Sagoma di:</label><select data-sag="1" style="width:100%"${off ? ' disabled' : ''}>${ref ? '' : '<option value="" selected>—</option>'}${opt}</select>
    <button class="sm${ui.alli ? ' on' : ''}" id="bAlli" style="width:100%;margin-top:4px"${off || !sagGeo(pl) || !pl.walls.length ? ' disabled' : ''}>${ui.alli ? 'Annulla allineamento' : 'Allinea questo piano alla sagoma'}</button>
    <div class="aphint">La sagoma mostra i muri perimetrali dell'altro piano, tratteggiati. Disegnando i muri perimetrali la penna si aggancia ai suoi spigoli, ma non li blocca: con le misure i muri vanno dove devono, così vedi le differenze tra un piano e l'altro. «Allinea» sposta tutto il piano su uno spigolo della sagoma, senza toccare le misure.</div></div>`;
}

/* ---- planimetria di sfondo (JPEG): carta da lucido sotto il disegno, una per piano ----
   pl.bg = {id, pw, ph (pixel), ox, oy (angolo in alto a sinistra, in metri), m (metri per pixel), rot (gradi, orario), op, hide, lock} */
const bgGet = id => ftx('readonly', st => st.get(id), 'sfondi'), bgPut = rec => ftx('readwrite', st => st.put(rec), 'sfondi'), bgDel = id => ftx('readwrite', st => st.delete(id), 'sfondi');
function bgUrl(pl) {
  const bg = pl.bg; if (!bg) return null;
  if (ui.bgImg && ui.bgImg.id === bg.id) return ui.bgImg.url;
  if (!ui.bgLoading || ui.bgLoading !== bg.id) { ui.bgLoading = bg.id;
    bgGet(bg.id).then(rec => { if (ui.bgImg && ui.bgImg.url) URL.revokeObjectURL(ui.bgImg.url); ui.bgImg = {id:bg.id, url:rec ? URL.createObjectURL(rec.blob) : null}; ui.bgLoading = null; if (tab === 'pianta') draw(); }).catch(() => { ui.bgLoading = null; }); }
  return null;
}
// coordinate «come sullo schermo» (y verso il basso): la rotazione oraria è quella normale
const bgC = bg => { const t = bg.rot * Math.PI / 180, u = bg.pw * bg.m / 2, v = bg.ph * bg.m / 2; return [bg.ox + u * Math.cos(t) - v * Math.sin(t), -(-bg.oy + u * Math.sin(t) + v * Math.cos(t))]; };
function bgRotate(bg, d) { const c = bgC(bg), t = d * Math.PI / 180, x = bg.ox - c[0], y = -(bg.oy - c[1]);
  bg.ox = r4(c[0] + x * Math.cos(t) - y * Math.sin(t)); bg.oy = r4(c[1] - (x * Math.sin(t) + y * Math.cos(t))); bg.rot = Math.round(((bg.rot + d) % 360 + 360) % 360 * 100) / 100; }
function bgSvg(pl) {
  const bg = pl.bg; if (!bg || bg.hide) return ''; const url = bgUrl(pl); if (!url) return '';
  const k = bg.m * ui.view.s, sel = ui.sel && ui.sel.k === 'bg';
  return `<g transform="translate(${SX(bg.ox)} ${SY(bg.oy)}) rotate(${bg.rot}) scale(${k})" opacity="${bg.op}" style="pointer-events:none"><image href="${url}" x="0" y="0" width="${bg.pw}" height="${bg.ph}"/>${sel ? `<rect x="0" y="0" width="${bg.pw}" height="${bg.ph}" fill="none" stroke="var(--acc)" stroke-width="${2 / k}" stroke-dasharray="${8 / k} ${5 / k}"/>` : ''}</g>`;
}
async function bgLoad(file) {
  if (!file) return; const pl = piano();
  try {
    const img = await createImageBitmap(file), MAX = 3200, f = Math.min(1, MAX / Math.max(img.width, img.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * f); cv.height = Math.round(img.height * f);
    const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.88)), id = uid();
    await bgPut({id, ril:R.id, blob});
    pushUndo(); undemo();   // il vecchio sfondo resta nell'archivio: «Annulla» deve poterlo riavere
    // prima posa: larga quanto l'80% della vista, al centro (poi si porta in scala con due punti)
    const vw = ui.W / ui.view.s * 0.8, m = vw / cv.width, ox = WX(ui.W * 0.1), oy = WY(ui.H / 2) + cv.height * m / 2;
    pl.bg = {id, pw:cv.width, ph:cv.height, ox:r4(ox), oy:r4(oy), m, rot:0, op:0.5, hide:false, lock:false};
    ui.sel = {k:'bg'}; ui.bgMove = false; save(); draw(); renderSide();
    toast('Planimetria caricata. Portala in scala con «Scala con due punti», poi bloccala e ricalca i muri.');
  } catch (e) { toast('Immagine non leggibile: usa un JPEG o un PNG.'); }
}
// taratura: due tocchi sull'immagine e la distanza vera tra i due punti
function bgCalTap(p) {
  const pl = piano(), bg = pl.bg; if (!bg) { ui.bgCal = null; return; }
  const q = [WX(p[0]), WY(p[1])];
  if (!ui.bgCal.a) { ui.bgCal.a = q; draw(); toast('Ora tocca il secondo punto.'); return; }
  const a = ui.bgCal.a, d0 = Math.hypot(q[0] - a[0], q[1] - a[1]); ui.bgCal = null; draw();
  if (d0 < 0.02) { toast('I due punti sono troppo vicini.'); return; }
  const v = prompt('Distanza vera tra i due punti (m):', ''); const d = num(v); if (!(d > 0)) { toast('Taratura annullata.'); return; }
  pushUndo(); undemo(); const k = d / d0;
  bg.m *= k; bg.ox = r4(a[0] + (bg.ox - a[0]) * k); bg.oy = r4(a[1] + (bg.oy - a[1]) * k);
  save(); draw(); renderSide(); toast('Planimetria in scala: tra i due punti ora ci sono ' + f2(d) + ' m.');
}
/* ---- selezione a finestra (come AutoCAD): da sinistra a destra solo ciò che sta tutto dentro, da destra a sinistra anche ciò che tocca ---- */
const inM = (k, id) => !!(ui.sel && ui.sel.k === 'm' && ui.sel[k].includes(id));
function winShow(a, b) {
  const r = $('#winr'); if (!r) return; if (!a || !b) { r.style.display = 'none'; return; }
  const cross = b[0] < a[0], x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]);
  r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', Math.abs(b[0] - a[0])); r.setAttribute('height', Math.abs(b[1] - a[1]));
  r.setAttribute('fill', cross ? 'rgba(47,133,90,.12)' : 'rgba(31,95,191,.12)'); r.setAttribute('stroke', cross ? '#2f855a' : '#1f5fbf');
  r.setAttribute('stroke-width', '1.5'); r.setAttribute('stroke-dasharray', cross ? '6 4' : ''); r.style.display = '';
}
function winSelect(a, b) {
  const pl = piano(), cross = b[0] < a[0], X0 = WX(Math.min(a[0], b[0])), X1 = WX(Math.max(a[0], b[0])), Y0 = WY(Math.max(a[1], b[1])), Y1 = WY(Math.min(a[1], b[1]));
  const ok = r => cross ? (r[2] >= X0 && r[0] <= X1 && r[3] >= Y0 && r[1] <= Y1) : (r[0] >= X0 && r[2] <= X1 && r[1] >= Y0 && r[3] <= Y1);
  const out = {k:'m', w:[], s:[], n:[], q:[], i:[], pil:[]};
  if (lUse('P')) (pl.pil || []).forEach(p => { if (ok(pilBox(p))) out.pil.push(p.id); });
  pl.walls.forEach(w => { const I = G.T.info.get(w.id); if (!lUse(layerOf(w))) return;
    if (!I) { const J = G.T.oinfo && G.T.oinfo.get(w.id); if (J && ok([Math.min(J.a.x, J.b.x), Math.min(J.a.y, J.b.y), Math.max(J.a.x, J.b.x), Math.max(J.a.y, J.b.y)])) out.w.push(w.id); return; }
    const h = I.t / 2, o = I.o || 0;
    if (ok(I.H ? [I.a.x - I.da, I.a.y + o - h, I.b.x + I.db, I.a.y + o + h] : [I.a.x + o - h, I.a.y - I.da, I.a.x + o + h, I.b.y + I.db])) out.w.push(w.id); });
  if (lUse('S')) (pl.stairs || []).forEach(st => { if (ok(stairPrims(st).bbox)) out.s.push(st.id); });
  if (lUse('H')) (pl.notes || []).forEach(n => { const b = ui.nbb.get(n.id); if (!b) return; if (ok([WX(b[0]), WY(b[1] + b[3]), WX(b[0] + b[2]), WY(b[1])])) out.n.push(n.id); });
  if (lUse('Q')) (G.dims || []).forEach(q => { if (ok([Math.min(q.a[0], q.b[0]), Math.min(q.a[1], q.b[1]), Math.max(q.a[0], q.b[0]), Math.max(q.a[1], q.b[1])])) out.q.push(q.d.id); });
  (pl.ink || []).filter(k => lUse(inkLay(k))).forEach(k => { const xs = k.pts.map(q => q[0]), ys = k.pts.map(q => q[1]); if (ok([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)])) out.i.push(k.id); });
  const n = out.w.length + out.s.length + out.n.length + out.q.length + out.i.length + out.pil.length;
  ui.winA = null; winShow(null);
  if (!n) { ui.sel = null; toast(cross ? 'Nessun elemento toccato dal rettangolo.' : 'Nessun elemento tutto dentro il rettangolo (trascinando da destra a sinistra basta toccarli).'); }
  else if (n === 1) ui.sel = out.pil.length ? {k:'pil', id:out.pil[0]} : out.w.length ? {k:'w', id:out.w[0]} : out.s.length ? {k:'s', id:out.s[0]} : out.n.length ? {k:'n', id:out.n[0]} : out.q.length ? {k:'q', id:out.q[0]} : {k:'ink', id:out.i[0]};
  else ui.sel = out;
  draw(); renderSide();
}
function delMulti() {
  const pl = piano(), m = ui.sel; if (!m || m.k !== 'm') return; pushUndo(); undemo();
  m.w.forEach(id => { const w = pl.walls.find(x => x.id === id); if (w) deleteWall(pl, w); });
  if (pl.pil) pl.pil = pl.pil.filter(x => !(m.pil || []).includes(x.id));
  pl.stairs = (pl.stairs || []).filter(x => !m.s.includes(x.id)); pl.notes = (pl.notes || []).filter(x => !m.n.includes(x.id));
  pl.ink = (pl.ink || []).filter(x => !(m.i || []).includes(x.id));
  pl.dims = (pl.dims || []).filter(x => !m.q.includes(x.id)); pl.mord = (pl.mord || []).filter(k => !m.q.some(id => k === 'q:' + id));
  ui.sel = null; update(true); toast('Elementi eliminati. «Annulla» li riporta.');
}
/* ---- quote libere: due tocchi sugli spigoli, poi si scrive la misura ---- */
function dimAt(p) { if (!lUse('Q')) return null;
  for (const q of (G.dims || [])) { const d = q.d, pa = d.H ? q.a[1] + d.o : q.a[0] + d.o;
    const c1 = d.H ? [SX(q.a[0]), SY(pa)] : [SX(pa), SY(q.a[1])], c2 = d.H ? [SX(q.b[0]), SY(pa)] : [SX(pa), SY(q.b[1])];
    if (p[0] >= Math.min(c1[0], c2[0]) - 7 && p[0] <= Math.max(c1[0], c2[0]) + 7 && p[1] >= Math.min(c1[1], c2[1]) - 7 && p[1] <= Math.max(c1[1], c2[1]) + 7) return q; }
  return null;
}
// la quota si aggancia solo al filo dei muri: spigoli (entro 14 px) o un punto su una faccia (entro 18 px); altrove niente
function dimSnap(p) {
  const wx = WX(p[0]), wy = WY(p[1]), s = ui.view.s; let best = null, bd = 14 / s;
  (G.walls || []).forEach(wl => wl.pts.forEach(q => { const d = Math.hypot(q[0] - wx, q[1] - wy); if (d < bd) { bd = d; best = {x:q[0], y:q[1], snap:'c'}; } }));
  if (best) return best;
  bd = 18 / s;
  (G.walls || []).forEach(wl => { const P = wl.pts, n = P.length;
    for (let i = 0; i < (wl.closed ? n : n - 1); i++) { const a = P[i], b = P[(i + 1) % n], H = Math.abs(a[1] - b[1]) < 1e-6;
      const t = H ? Math.min(Math.max(wx, Math.min(a[0], b[0])), Math.max(a[0], b[0])) : Math.min(Math.max(wy, Math.min(a[1], b[1])), Math.max(a[1], b[1]));
      const q = H ? [t, a[1]] : [a[0], t], d = Math.hypot(q[0] - wx, q[1] - wy);
      if (d < bd) { bd = d; best = {x:r4(q[0]), y:r4(q[1]), snap:'f', fH:H, seg:[a, b]}; } } });
  return best;
}
function dimEndFor(pl, q) {
  // spigolo o spalletta di un vano: segue il vano
  for (const o of (G.ops || [])) { if (o.I.obl) continue; const I = o.I, al = I.H ? q.x : q.y, pp = I.H ? q.y : q.x, c0 = (I.H ? I.a.y : I.a.x) + (I.o || 0), A0 = axC(I.a, I.H);
    if (Math.abs(pp - c0) > I.t / 2 + 2e-4) continue;
    const e = Math.abs(al - (A0 + o.s0)) < 2e-4 ? 0 : Math.abs(al - (A0 + o.s1)) < 2e-4 ? 1 : -1;
    if (e >= 0) return {ap:o.ap.id, e, dp:r4(pp - (I.H ? I.a.y : I.a.x)), x:r4(q.x), y:r4(q.y)}; }
  // faccia di un muro: si lega a un nodo di quel muro (prima i muri che corrono come il filo toccato)
  const T = G.T, hits = [];
  pl.walls.forEach(w => { const I = T.info.get(w.id); if (!I || !(I.t > 0)) return; const h = I.t / 2, o = I.o || 0;
    const r = I.H ? [I.a.x - I.da, I.a.y + o - h, I.b.x + I.db, I.a.y + o + h] : [I.a.x + o - h, I.a.y - I.da, I.a.x + o + h, I.b.y + I.db];
    if (q.x >= r[0] - 2e-4 && q.x <= r[2] + 2e-4 && q.y >= r[1] - 2e-4 && q.y <= r[3] + 2e-4) hits.push(I); });
  hits.sort((A, B) => ((q.snap === 'f' && A.H === q.fH) ? 0 : 1) - ((q.snap === 'f' && B.H === q.fH) ? 0 : 1));
  let n = null;
  if (hits.length) { const I = hits[0]; n = Math.hypot(I.a.x - q.x, I.a.y - q.y) <= Math.hypot(I.b.x - q.x, I.b.y - q.y) ? I.a : I.b; }
  else { let bd = Infinity; pl.nodes.forEach(k => { const d = Math.hypot(k.x - q.x, k.y - q.y); if (d < bd) { bd = d; n = k; } }); }
  return n ? {n:n.id, dx:r4(q.x - n.x), dy:r4(q.y - n.y), x:r4(q.x), y:r4(q.y)} : {x:r4(q.x), y:r4(q.y)};
}
function placeDimAt(p) {
  const q = dimSnap(p), pl = piano(); ui.dimHover = null;
  if (!q) { draw(); toast('La quota si aggancia solo al filo dei muri: tocca una faccia o uno spigolo.'); return; }
  if (ui.placeDim === 'diag') {
    if (q.snap !== 'c') { draw(); toast('La diagonale va da spigolo a spigolo: tocca l\'angolo della stanza.'); return; }
    if (!ui.dimA) { ui.dimA = q; draw(); toast('Ora tocca lo spigolo opposto.'); return; }
    const a = ui.dimA; if (Math.hypot(q.x - a.x, q.y - a.y) < 0.2) { toast('È lo stesso spigolo: tocca quello opposto.'); draw(); return; }
    const end = e => { let n = null, bd = Infinity; pl.nodes.forEach(k => { const d = Math.hypot(k.x - e.x, k.y - e.y); if (d < bd) { bd = d; n = k; } }); return n && bd < 1 ? {n:n.id, dx:r4(e.x - n.x), dy:r4(e.y - n.y), x:r4(e.x), y:r4(e.y)} : {x:r4(e.x), y:r4(e.y)}; };
    ui.dimA = null; pushUndo(); undemo(); if (!pl.dims) pl.dims = [];
    const d = {id:uid(), dg:true, a:end(a), b:end(q), H:true, o:0, v:''}; pl.dims.push(d);
    ui.placeDim = false; updTools(); ui.sel = {k:'q', id:d.id}; update(true);
    const it = (ui.pbb || []).find(x => x.hb.kind === 'q' && x.hb.id === d.id); if (it) openInline(Object.assign({box:it.box}, it.hb)); return; }
  if (!ui.dimA) { ui.dimA = q; draw(); toast('Ora tocca il filo di arrivo.'); return; }
  const a = ui.dimA;
  if (Math.hypot(q.x - a.x, q.y - a.y) < 0.05) { toast('È lo stesso punto: tocca il filo di arrivo.'); draw(); return; }
  { const H0 = Math.abs(q.x - a.x) >= Math.abs(q.y - a.y);
    // un punto su un filo parallelo alla quota scorre lungo il muro: si porta allo spigolo vicino (entro 40 px), altrimenti si rifiuta
    const fix = e => { if (e.snap !== 'f' || e.fH !== H0) return e; const c = e.seg.map(k => ({x:k[0], y:k[1], snap:'c', d:Math.hypot(k[0] - e.x, k[1] - e.y)})).sort((u, v) => u.d - v.d)[0];
      return c.d * ui.view.s <= 40 ? c : null; };
    const a2 = fix(a), q2 = fix(q);
    if (!a2 || !q2) { toast('Quel punto sta su un filo parallelo alla quota: tocca il filo di fronte o uno spigolo.'); draw(); return; }
    if (a2 !== a || q2 !== q) { ui.dimA = a2; return placeDimAt([SX(q2.x), SY(q2.y)]); } }
  ui.dimA = null;
  const H = Math.abs(q.x - a.x) >= Math.abs(q.y - a.y), mid = [(a.x + q.x) / 2, (a.y + q.y) / 2];
  // la linea va verso l'interno dell'ambiente, a 0,60 m dal primo punto; poi si trascina dove si vuole
  const inRoom = sg => { const pp = (H ? a.y : a.x) + sg * 0.6; return G.compAt(H ? mid[0] : pp, H ? pp : mid[1]) >= 0; };
  const o = !inRoom(1) && inRoom(-1) ? -0.6 : 0.6;
  pushUndo(); undemo(); if (!pl.dims) pl.dims = [];
  const d = {id:uid(), a:dimEndFor(pl, a), b:dimEndFor(pl, q), H, o, v:''}; pl.dims.push(d);
  ui.placeDim = false; updTools(); ui.sel = {k:'q', id:d.id}; update(true);
  const it = (ui.pbb || []).find(x => x.hb.kind === 'q' && x.hb.id === d.id); if (it) openInline(Object.assign({box:it.box}, it.hb));
}
function noteAt(p) { if (!lUse('H')) return null; const ns = piano().notes || []; for (let i = ns.length - 1; i >= 0; i--) { const b = ui.nbb.get(ns[i].id); if (b && p[0] >= b[0] && p[0] <= b[0] + b[2] && p[1] >= b[1] && p[1] <= b[1] + b[3]) return ns[i]; } return null; }
function purgeNotes(keep) { const pl = piano(); if (pl.notes) pl.notes = pl.notes.filter(n => n.id === keep || String(n.t || '').trim()); }
function newNote(p) {
  const pl = piano(); pushUndo(); purgeNotes(); if (!pl.notes) pl.notes = [];
  const n = {id:uid(), x:r4(WX(p[0])), y:r4(WY(p[1])), t:''}; pl.notes.push(n); ui.sel = {k:'n', id:n.id};
  draw(); renderSide(); save(); const ta = document.querySelector('[data-n="t"]'); if (ta) ta.focus();
}
// lo spazio è chiuso solo da muri corti (il contorno di un dente o di un pilastro), non da muri lunghi vicini per caso
function closedByShortWalls(pl, c) {
  const [x0, y0, x1, y1] = c.bbox, ws = [];
  pl.walls.forEach(w => { const I = G.T.info.get(w.id); if (!I) return; const h = I.t / 2 + 0.02;
    if (I.H) { if (Math.min(I.b.x, x1) - Math.max(I.a.x, x0) > 0.02 && I.a.y > y0 - h - 0.02 && I.a.y < y1 + h + 0.02 && (Math.abs(I.a.y - y0) <= h || Math.abs(I.a.y - y1) <= h)) ws.push(I); }
    else if (Math.min(I.b.y, y1) - Math.max(I.a.y, y0) > 0.02 && (Math.abs(I.a.x - x0) <= h || Math.abs(I.a.x - x1) <= h)) ws.push(I); });
  return ws.length >= 3 && ws.every(I => I.len <= 1.0);
}
function hit(p) {
  purgeNotes();
  const fp = pinAt(p); if (fp) { openFoto(fp); return; }
  const qd = dimAt(p); if (qd) { ui.sel = {k:'q', id:qd.d.id}; draw(); renderSide(); return; }
  const ik = inkAt(p); if (ik) { ui.sel = {k:'ink', id:ik.id}; draw(); renderSide(); return; }
  const sz = sezAt(p); if (sz) { ui.sel = {k:'sez', id:sz.id}; draw(); renderSide(); return; }
  if (lUse('Q')) for (const [key, b] of (ui.rbb || new Map())) if (p[0] >= b[0] - 3 && p[0] <= b[0] + b[2] + 3 && p[1] >= b[1] - 3 && p[1] <= b[1] + b[3] + 3) {
    const r = G.runs.find(x => x.key === key); if (r) { ui.sel = {k:'w', id:r.walls[0].id}; draw(); renderSide(); const el = document.querySelector(`[data-run="${key}"]`); if (el) { el.scrollIntoView({block:'center'}); el.focus(); } return; }
  }
  if (lUse('Q')) for (const [key, b] of (ui.fbb || new Map())) if (p[0] >= b[0] - 4 && p[0] <= b[0] + b[2] + 4 && p[1] >= b[1] - 4 && p[1] <= b[1] + b[3] + 4) {
    const fc = G.facs.find(f => f.key === key); if (fc) { ui.sel = {k:'w', id:fc.walls[0].id}; draw(); renderSide(); const el = fc.ext && document.querySelector(`[data-run="${fc.ext.key}"]`); if (el) { el.scrollIntoView({block:'center'}); el.focus(); } return; }
  }
  const pl = piano(), wx = WX(p[0]), wy = WY(p[1]); let best = null, bd = Infinity;
  pl.walls.forEach(w => { const I = G.T.info.get(w.id); if (!lUse(layerOf(w))) return;
    if (!I) { const J = G.T.oinfo && G.T.oinfo.get(w.id); if (!J) return; const dx = J.b.x - J.a.x, dy = J.b.y - J.a.y, t = Math.max(0, Math.min(1, ((wx - J.a.x) * dx + (wy - J.a.y) * dy) / (dx * dx + dy * dy || 1e-12)));
      const d = Math.hypot(wx - J.a.x - t * dx, wy - J.a.y - t * dy), lim = Math.max(J.t / 2 + 0.02, 14 / ui.view.s); if (d < lim && d < bd) { bd = d; best = w; } return; }
    const oy = I.H ? I.o : 0, ox = I.H ? 0 : I.o;
    const d = I.H ? (wx < I.a.x ? Math.hypot(wx - I.a.x, wy - I.a.y - oy) : wx > I.b.x ? Math.hypot(wx - I.b.x, wy - I.b.y - oy) : Math.abs(wy - I.a.y - oy))
                  : (wy < I.a.y ? Math.hypot(wx - I.a.x - ox, wy - I.a.y) : wy > I.b.y ? Math.hypot(wx - I.b.x - ox, wy - I.b.y) : Math.abs(wx - I.a.x - ox));
    const lim = Math.max(I.t / 2 + 0.02, 14 / ui.view.s); if (d < lim && d < bd) { bd = d; best = w; } });
  const c0 = G.compAt(wx, wy), cc0 = c0 >= 0 ? G.comps[c0] : null;
  if (cc0 && cc0.rec && (cc0.pieno || cc0.vuoto || cc0.area < 0.5) && (!best || bd > thick(best) / 2 + 0.005)) { ui.sel = {k:'r', id:cc0.rec.id}; draw(); renderSide(); return; }
  if (best) { const s0 = ui.sel;   // un muro già scelto + un altro tocco = selezione multipla (si toglie ritoccando un muro scelto)
    if (s0 && s0.k === 'w' && s0.id !== best.id) { ui.sel = {k:'m', w:[s0.id, best.id], s:[], n:[], q:[], i:[]}; toast('2 muri scelti: tocca altri muri per aggiungerli o toglierli.'); }
    else if (s0 && s0.k === 'm') { s0.w = s0.w.includes(best.id) ? s0.w.filter(x => x !== best.id) : s0.w.concat(best.id);
      const n = s0.w.length + s0.s.length + s0.n.length + s0.q.length + (s0.i || []).length; if (!n) ui.sel = null; else if (n === 1 && s0.w.length) ui.sel = {k:'w', id:s0.w[0]}; }
    else ui.sel = {k:'w', id:best.id}; }
  else { const c = G.compAt(wx, wy), r = c >= 0 && G.comps[c].rec; ui.sel = r ? {k:'r', id:r.id} : null; }
  draw(); renderSide();
}

/* ---- pannello laterale ---- */
function opt(list, v) { return Object.entries(list).map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(l)}</option>`).join(''); }
function inp(f, v, lab, cls = '', dec = true, attr = 'data-w') { return `<div class="${cls}"><label class="l">${lab}</label><input ${attr}="${f}" value="${esc(v)}" ${dec ? 'inputmode="decimal"' : ''}></div>`; }
function setFull(on) {
  const cx = WX(ui.W / 2), cy = WY(ui.H / 2);
  ui.full = on; document.body.classList.toggle('full', on);
  const b = $('#bFull'); if (b) b.innerHTML = on ? '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg><span>Esci</span>' : '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span>Schermo</span>';
  try { if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
        else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {}
  setTimeout(() => { sizeCanvas(); ui.view.x = cx - ui.W / 2 / ui.view.s; ui.view.y = cy - ui.H / 2 / ui.view.s; draw(); }, 60);
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && ui.full) setFull(false); else if (tab === 'pianta') setTimeout(() => { sizeCanvas(); draw(); }, 60); });
function apFields(x) { return `        <div><label class="l">Tipo</label><select data-w="ap.${x.id}.tipo" data-re>${opt(TIPI_AP, x.tipo)}</select></div>
        ${inp('ap.' + x.id + '.d', x.d, 'Distanza (m)')}${inp('ap.' + x.id + '.l', x.l, 'Larghezza (m)')}
        ${inp('ap.' + x.id + '.h', x.h, 'Altezza (m)')}
        ${x.tipo === 'finestra' ? inp('ap.' + x.id + '.dav', x.dav, 'Davanzale (m)') : ''}
        ${incTipo(x.tipo) && x.inc ? `<div><label class="l">Forma</label><select data-w="ap.${x.id}.inc" data-re>${opt({'':'Normale (non incassata)', scal:'A scalino', strom:'Strombata'}, x.inc || '')}</select></div>` : ''}
        ${incTipo(x.tipo) && x.inc ? (() => { const f = dimAp(piano(), x.id), I = f && G.T && G.T.info.get(f.w.id), rs = (num(x.l2) - num(x.l)) / 2;
          return inp('ap.' + x.id + '.l2', x.l2p ? '' : x.l2, 'Larghezza parte larga (m)').replace('<input ', `<input placeholder="${x.l2p ? 'prop. ' + f2(num(x.l2)) : ''}" `)
            + inp('ap.' + x.id + '.ris', x.ris, 'Risega ' + (I && !I.H ? 'in basso' : 'a sinistra') + ' (m)').replace('<input ', `<input placeholder="${isFinite(rs) ? 'centrata ' + f2(rs) : ''}" `)
            + `<div style="grid-column:1/-1;display:flex;gap:6px;align-items:center"><button class="sm" data-flipap="${x.id}:lw">⇅ Parte larga dall'altro lato</button><span class="mut" style="font-size:12px">Luce = parte stretta (l'infisso), profonda ${f2(incP())} m: si cambia nelle Impostazioni.</span></div>`; })() : ''}
        ${x.tipo === 'porta' ? `<div><label class="l">Apertura</label><select data-w="ap.${x.id}.pt" data-re>${opt(PORTE_T, x.pt || '')}</select></div>
        <div style="grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap">${x.pt === '2a' ? '' : `<button class="sm" data-flipap="${x.id}:cx">⇄ ${x.pt === 'sce' || x.pt === 'sco' ? 'Scorre dall\'altra parte' : x.pt === 'am' ? 'Anta grande dall\'altra parte' : 'Cerniera dall\'altra parte'}</button>`}${x.pt === 'sco' ? '' : `<button class="sm" data-flipap="${x.id}:vx">⇅ ${x.pt === 'sce' ? 'Anta sull\'altra faccia' : 'Apre dall\'altro lato'}</button>`}</div>` : ''}
        ${x.tipo === 'uscita' || x.tipo === 'ingresso' ? `<label class="chk" style="grid-column:1/-1"><input type="checkbox" data-w="ap.${x.id}.inv" ${x.inv ? 'checked' : ''}> Esterno dal lato opposto</label>` : ''}`; }
// «Sistema inclinando un muro»: pannello, tocchi in pianta e frecce
function inclRoom(did) { const g = (G.dims || []).find(x => x.d && x.d.id === did); return g ? G.compAt((g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2) : -1; }
function inclRoomWalls(did) { const cid = inclRoom(did), ws = new Set(); if (cid < 0) return ws; (G.runs || []).forEach(r => { if (r.comp0 === cid && !r.ext) r.walls.forEach(w => { if (!isObl(w)) ws.add(w.id); }); }); return ws; }
// verso come lo vedi sullo schermo (anche con la vista girata)
function scrDir(dx, dy) { let v = [dx, -dy]; for (let k = 0; k < ((R && R.vrot) || 0); k++) v = [-v[1], v[0]];
  return Math.abs(v[0]) >= Math.abs(v[1]) ? (v[0] > 0 ? 'a destra' : 'a sinistra') : (v[1] > 0 ? 'in basso' : 'in alto'); }
const inclCm = v => v < 0.005 ? 'meno di 1 cm' : Math.round(v * 100) + ' cm';
function inclEndName(o) { const pl = piano(), E = nd(pl, o.eid), P = nd(pl, o.pid); return E && P ? scrDir(E.x - P.x, E.y - P.y) : ''; }
function inclChanges(o) { const L = [];
  (o.ch || []).forEach(x => L.push(x.k === 'r' ? `${esc(x.nm)}: lato da ${esc(x.v)} a ${x.nv != null ? f2(x.nv) : '?'} m (diventa ricavato)` : x.k === 'l' ? `${esc(x.nm)}: ultima parziale ${esc(x.v)} m (diventa ricavata)` : `${esc(x.nm)}: ${esc(x.v)} m (diventa ricavato)`));
  (o.dup || []).forEach(x => L.push(`${esc(x.nm)}: la misura del muro ${esc(x.v)} m si toglie (il muro obliquo ha una sola lunghezza)`));
  if (o.lostP) L.push(o.lostP === 1 ? 'una parziale dei vani su questo muro va riscritta' : o.lostP + ' parziali dei vani su questo muro vanno riscritte');
  if (!L.length) L.push('nessuna misura presa cambia');
  const W = []; if (o.mv > 0.2) W.push('spostamento grande: prima controlla di aver letto bene le misure'); (o.nw || []).forEach(t => W.push(esc(t)));
  return L.map(t => `<span class="ich">• ${t}</span>`).join('') + W.map(t => `<span class="iw">⚠ ${t}</span>`).join(''); }
function inclHtml() { const I = ui.incl, pl = piano();
  if (I.done) return `<div class="incl"><b>Muro inclinato</b><p>Lo spigolo si è spostato di ${inclCm(I.o.mv)} e la diagonale ora torna. In pianta vedi già il risultato.</p>${inclChanges(I.o)}
    <div style="display:flex;gap:6px;margin-top:8px"><button class="sm" id="bInclOk">Conferma</button><button class="sm bad" id="bInclNo">Annulla</button></div></div>`;
  if (!I.wid) return `<div class="incl"><b>Sistema inclinando un muro</b><p>Tocca in pianta il muro da inclinare: quelli della stanza sono evidenziati.</p><button class="sm" id="bInclX">Lascia stare</button></div>`;
  const w = pl.walls.find(x => x.id === I.wid);
  return `<div class="incl"><b>Muro scelto: ${esc(w ? tipoNome(w) : '')}</b><p>Scegli quale estremo si sposta (anche toccando la freccia in pianta). L'altro resta fermo.</p>${I.opts.map(o => { const nm = inclEndName(o);
      if (o.why) return `<div class="iopt off"><b>Estremo ${nm}</b>: non si può, ${esc(o.why)}.</div>`;
      if (!o.ok) return `<div class="iopt off"><b>Estremo ${nm}</b>: spostandolo la diagonale non torna lo stesso (lo spigolo che si muove non è un estremo della diagonale).</div>`;
      return `<button class="iopt" data-incl-e="${o.eid}"><b>Sposta l'estremo ${nm}</b>: scorre di ${inclCm(o.mv)} lungo il muro che incontra${inclChanges(o)}</button>`; }).join('')}
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="sm" id="bInclW">Scegli un altro muro</button><button class="sm" id="bInclX">Lascia stare</button></div></div>`; }
function inclDraw(X, Y) { const I = ui.incl, pl = piano(); let s = '';
  const seg = (w, op, sw) => { const a = nd(pl, w.a), b = nd(pl, w.b); return a && b ? `<line x1="${X(a.x)}" y1="${Y(a.y)}" x2="${X(b.x)}" y2="${Y(b.y)}" stroke="var(--acc)" stroke-width="${sw}" stroke-opacity="${op}" stroke-linecap="round" pointer-events="none"/>` : ''; };
  inclRoomWalls(I.did).forEach(id => { const w = pl.walls.find(x => x.id === id); if (w && id !== I.wid) s += seg(w, I.wid ? .15 : .35, 10); });
  const w = I.wid && pl.walls.find(x => x.id === I.wid); if (!w) return s; s += seg(w, .55, 10);
  (I.opts || []).forEach(o => { const E = nd(pl, o.eid); if (!E) return; const c = [X(E.x), Y(E.y)];
    if (o.why || !o.ok) { s += `<circle cx="${c[0]}" cy="${c[1]}" r="9" fill="var(--cv)" stroke="var(--mut)" stroke-width="2" pointer-events="none"/><path d="M${c[0] - 4} ${c[1] - 4}L${c[0] + 4} ${c[1] + 4}M${c[0] + 4} ${c[1] - 4}L${c[0] - 4} ${c[1] + 4}" stroke="var(--mut)" stroke-width="2" pointer-events="none"/>`; return; }
    const d = o.sH ? [1, 0] : [0, -1], L = 26, h = 7, A = [c[0] - d[0] * L, c[1] - d[1] * L], B = [c[0] + d[0] * L, c[1] + d[1] * L], n = [-d[1], d[0]];
    const head = (P, sg) => `M${P[0]} ${P[1]}L${P[0] - sg * d[0] * h + n[0] * h} ${P[1] - sg * d[1] * h + n[1] * h}M${P[0]} ${P[1]}L${P[0] - sg * d[0] * h - n[0] * h} ${P[1] - sg * d[1] * h - n[1] * h}`;
    s += `<circle cx="${c[0]}" cy="${c[1]}" r="14" fill="var(--acc)" fill-opacity=".18" stroke="var(--acc)" stroke-width="2" pointer-events="none"/><path d="M${A[0]} ${A[1]}L${B[0]} ${B[1]}${head(B, 1)}${head(A, -1)}" stroke="var(--acc)" stroke-width="3" fill="none" stroke-linecap="round" pointer-events="none"/>`; });
  return s; }
function inclPick(p) { const I = ui.incl, pl = piano(); if (!I || I.done) return;
  if (I.opts) { const o = I.opts.find(o => o.ok && !o.why && (() => { const E = nd(pl, o.eid); return E && Math.hypot(SX(E.x) - p[0], SY(E.y) - p[1]) < 28; })()); if (o) return inclApply(o.eid); }
  const u = wallUnder(WX(p[0]), WY(p[1])); if (!u) { toast('Tocca un muro della stanza.'); return; }
  if (isObl(u.w)) { toast('Questo muro è già obliquo: la diagonale lo mette già al suo posto se le misure lo permettono.'); return; }
  if (!inclRoomWalls(I.did).has(u.w.id)) { toast('Tocca un muro della stanza della diagonale (quelli evidenziati).'); return; }
  I.wid = u.w.id; I.opts = inclOpts(I.wid, I.did); draw(); renderSide();
  if (!I.opts.some(o => o.ok && !o.why)) toast('Con questo muro la diagonale non si sistema: prova un altro muro.'); }
function inclApply(eid) { const I = ui.incl; if (!I || !I.opts) return; const o = I.opts.find(x => x.eid === eid); if (!o || !o.ok) return;
  pushUndo(); undemo(); const r = tiltWall(piano(), I.wid, eid, I.did); if (!r) { toast('Non riesco a inclinare questo muro.'); return; }
  ui.incl = {did:I.did, wid:I.wid, eid, done:true, o, back:I.opts}; ui.sel = {k:'q', id:I.did}; update(true); }
// selezioni un ambiente (strumento Seleziona): la vista lo inquadra nello spazio lasciato libero dal pannello; lo deselezioni: torna tutta la pianta
function zoomAmbiente() { const sel = ui.sel, rid = sel && sel.k === 'r' && ui.mode === 'select' && !ui.apCat ? sel.id : null;
  if (rid === (ui.zAmb || null)) return; const era = ui.zAmb; ui.zAmb = rid;
  if (!rid) { if (era && !sel) { fit(); draw(); } return; }
  const c = (G.comps || []).find(c => c.rec && c.rec.id === rid), bb = c && c.bbox; if (!bb || !(ui.W > 0)) return;
  const pan = ui.full && ui.pamb && window.innerWidth > 700 && !((R && R.vrot) || 0) ? Math.min(380, window.innerWidth * 0.44) + 24 : 0, W = ui.W - pan, m = 0.8,
    s = Math.min(W / (bb[2] - bb[0] + 2 * m), ui.H / (bb[3] - bb[1] + 2 * m));
  ui.view = {s, x:(bb[0] + bb[2]) / 2 - W / 2 / s, y:(bb[1] + bb[3]) / 2 - ui.H / 2 / s}; draw(); }
// a schermo intero il pannello copre il lato destro: se l'oggetto toccato (ascensore, finestra, scala...) sta sotto il pannello, la pianta scorre a sinistra, senza cambiare zoom
function spostaSel() { const tx = ui.tapX; ui.tapX = null; const sel = ui.sel;
  if (tx == null || Date.now() - ui.tapT > 500 || !sel || sel.k === 'r' || !ui.full || window.innerWidth <= 700 || ((R && R.vrot) || 0) || !document.body.classList.contains('hassel')) return;
  const lim = ui.W - Math.min(380, window.innerWidth * 0.44) - 24 - 110;   // 110 px di respiro: l'oggetto sta a cavallo del punto toccato
  if (tx > lim) { ui.view.x += (tx - lim) / ui.view.s; draw(); } }
function setPamb(on) { ui.pamb = on; try { localStorage.setItem('rilievo-pamb', on ? '1' : '0'); } catch (e) {} ui.zAmb = null; renderSide(); toast(on ? 'Pannello dell\'ambiente acceso.' : 'Pannello dell\'ambiente spento: selezioni l\'ambiente e vedi solo le misure.'); }
function renderSide() {
  if (ui.incl && !(ui.sel && ui.sel.k === 'q' && ui.sel.id === ui.incl.did)) ui.incl = null;
  { const sd = $('#side'); if (sd) sd.style.display = ''; }
  { const sk = ui.sel && ui.sel.k === 'r' && !ui.pamb;   // pannello dell'ambiente spento: l'ambiente resta selezionato, senza pannello
    const cl = document.body.classList, was = cl.contains('sidoff'); cl.toggle('sidoff', !!sk); cl.toggle('hassel', !!ui.sel && !sk); $('#bPamb')?.classList.toggle('on', ui.pamb); if (was !== !!sk) { sizeCanvas(); draw(); } }
  zoomAmbiente(); spostaSel();
  { const sc = $('#sidecol'), cv = $('#cv');   // a schermo intero il pannello sta sopra la tavola, sotto i pulsanti
    if (sc) { if (ui.full && ui.sel && cv && window.innerWidth > 700) { const t = Math.max(10, Math.round(cv.getBoundingClientRect().top + 8)); sc.style.top = t + 'px'; sc.style.maxHeight = `calc(100vh - ${t + 10}px)`; } else { sc.style.top = ''; sc.style.maxHeight = ''; } } }
  const el = $('#side'); if (!el) return; const pl = piano();
  const w = ui.sel && ui.sel.k === 'w' && pl.walls.find(x => x.id === ui.sel.id);
  const r = ui.sel && ui.sel.k === 'r' && (pl.rooms || []).find(x => x.id === ui.sel.id);
  const nt = ui.sel && ui.sel.k === 'n' && (pl.notes || []).find(x => x.id === ui.sel.id);
  if (ui.sel && ui.sel.k === 'sez') { const i = (R.sez || []).findIndex(x => x.id === ui.sel.id);
    if (i < 0) { ui.sel = null; el.innerHTML = ''; el.style.display = 'none'; renderMsgs(); return; }
    el.innerHTML = `<div class="cardh">Sezione ${sezNome(i)}–${sezNome(i)} <span class="sp"></span><button class="sm bad" data-sezdel="1">Elimina</button></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="pri" data-sezgo="${i}">Vedi la sezione</button><button data-sezgira="1">⇅ Gira il verso</button></div>
      <p class="hint">La freccia dice da che parte si guarda. La sezione si vede soltanto: per spostarla, eliminala e tracciala di nuovo.</p>`; renderMsgs(); return; }
  if (ui.sel && ui.sel.k === 'ink') { if (!(pl.ink || []).some(k => k.id === ui.sel.id)) { ui.sel = null; el.innerHTML = ''; el.style.display = 'none'; renderMsgs(); return; }
    const k = pl.ink.find(x => x.id === ui.sel.id), dr = k.pts.length === 2 && (k.lin || k.cs);
    el.innerHTML = dr ? `<div class="cardh">${k.cs ? 'Linea di costruzione' : 'Linea'} <span class="sp"></span><button class="sm bad" data-rmink="1">Elimina</button></div>
      <div class="grid"><div><label class="l">Lunghezza (m)</label><input data-ink="len" inputmode="decimal" value="${esc(k.v || '')}" placeholder="${f2(lnLen(k))}"></div>
      <div><label class="l">Tipo</label><select data-ink="tipo"><option value="lin" ${k.lin ? 'selected' : ''}>Linea (va nello script)</option><option value="cs" ${k.cs ? 'selected' : ''}>Costruzione (solo per agganciarsi)</option></select></div></div>
      <p class="hint">Scrivendo la lunghezza resta fermo il punto da cui l'hai tirata. ${k.cs ? 'Le linee di costruzione non vanno nello script; «Vedi costr.» nel menu Note le nasconde.' : 'Nello script va sul layer delle note a mano.'}</p>`
      : `<div class="cardh">Nota a mano <span class="sp"></span><button class="sm bad" data-rmink="1">Elimina</button></div><p class="hint">Per cancellarne solo un pezzo usa la «Gomma» (menu Note). Nello script va solo se lo attivi nelle Impostazioni.</p>`;
    renderMsgs(); return; }
  if (ui.sel && ui.sel.k === 'a') { const wa = pl.walls.find(x => x.id === ui.sel.id), x = wa && (wa.ap || []).find(q => q.id === ui.sel.ap);
    if (!x) { ui.sel = null; el.innerHTML = ''; el.style.display = 'none'; renderMsgs(); return; }
    el.innerHTML = `<div class="cardh">${esc(apLab(x.tipo, x) || 'Vano')} <span class="sp"></span><button class="sm bad" data-rmsel="1">Elimina</button></div>
      <div class="ap" data-aprow="${x.id}" style="border:0;padding:0;box-shadow:none">${apFields(x)}</div>
      <p class="hint">Sta in un muro ${tipoNome(wa)}: <button class="sm" data-gowall="1">Seleziona il muro</button>. Le parziali e la larghezza misurate si scrivono anche toccando le caselle in pianta.</p>`;
    renderMsgs(); return; }
  if (ui.sel && ui.sel.k === 'nord' && pl.nord) {
    el.innerHTML = `<div class="cardh">Nord <span class="sp"></span><button class="sm bad" id="bNordDel">Elimina</button></div>
      <div class="grid"><div><label class="l">Angolo (°)</label><input id="iNord" value="${esc(R.nordAng || '0')}" inputmode="decimal"></div>
      <div style="align-self:end;display:flex;gap:6px"><button id="bNordL">↺ 15°</button><button id="bNordR">↻ 15°</button></div></div>
      <button id="bNordBus" style="margin-top:10px">🧭 Usa la bussola del tablet</button>
      <p class="hint">0° = nord verso l'alto del foglio; l'angolo cresce in senso orario. L'angolo vale per tutti i piani; la posizione del simbolo è di ogni piano. Per la bussola tieni il tablet piatto, con il disegno girato come l'edificio (l'alto del foglio verso lo stesso lato della casa), e premi il pulsante. È il nord magnetico (in Abruzzo differisce di pochi gradi da quello geografico) e i ferri del cemento armato possono falsarlo: se hai la planimetria catastale o una mappa, controlla.</p>`;
    renderMsgs(); return;
  }
  if (ui.sel && ui.sel.k === 'bg') { const bg = pl.bg;
    el.innerHTML = `<div class="cardh">Planimetria di sfondo <span class="sp"></span>${bg ? '<button class="sm bad" id="bBgDel">Elimina</button>' : ''}</div>` + (!bg ? `
      <p class="hint">Carica una planimetria in JPEG (anche una foto della planimetria di carta): resta sotto il disegno come carta da lucido. La porti in scala toccando due punti di cui conosci la distanza, poi ricalchi i muri e inserisci le misure come sempre.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button id="bBgGal">🖼 Dalla galleria</button><button id="bBgCam">📷 Fotografa</button></div>` : `
      <div class="grid"><div class="c2"><label class="l">Trasparenza</label><input type="range" id="iBgOp" min="0.1" max="1" step="0.05" value="${bg.op}"></div></div>
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin:6px 0"><label class="chk"><input type="checkbox" id="cBgHide" ${bg.hide ? 'checked' : ''}> Nascondi</label><label class="chk"><input type="checkbox" id="cBgLock" ${bg.lock ? 'checked' : ''}> Blocca</label></div>
      <h3>Scala</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button id="bBgCal" ${bg.lock ? 'disabled' : ''}>${ui.bgCal ? 'Tocca i due punti…' : '📏 Scala con due punti'}</button><span class="mut" style="font-size:13px">1 px = ${(bg.m * 100).toFixed(2).replace('.', ',')} cm</span></div>
      <h3>Posizione e rotazione</h3>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button id="bBgMove" class="${ui.bgMove ? 'on' : ''}" ${bg.lock ? 'disabled' : ''}>✋ ${ui.bgMove ? 'Sposta: attivo' : 'Sposta'}</button>
        <button id="bBgL90" ${bg.lock ? 'disabled' : ''}>↺ 90°</button><button id="bBgR90" ${bg.lock ? 'disabled' : ''}>↻ 90°</button><button id="bBgL" ${bg.lock ? 'disabled' : ''}>↺ 0,5°</button><button id="bBgR" ${bg.lock ? 'disabled' : ''}>↻ 0,5°</button>
        <span class="mut" style="font-size:13px">${String(bg.rot).replace('.', ',')}°</span></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button id="bBgGal">🖼 Sostituisci dalla galleria</button><button id="bBgCam">📷 Sostituisci con una foto</button></div>
      <p class="hint">Con «Sposta» attivo trascini l'immagine con un dito; due dita spostano sempre la vista. Per ricalcare passa a «Muri»: l'immagine resta sotto. Quando le misure spostano i muri l'immagine resta ferma: è solo una traccia e non va nello script. La planimetria resta su questo dispositivo (non entra nel file .json esportato).</p>`);
    updTools(); renderMsgs(); return; }
  if (ui.sel && ui.sel.k === 'm') { const m = ui.sel, ws = m.w.map(id => pl.walls.find(x => x.id === id)).filter(Boolean), nAp = ws.reduce((t, w) => t + (w.ap || []).length, 0);
    const parts = [[m.w.length, 'muro', 'muri'], [m.s.length, 'scala', 'scale'], [m.n.length, 'nota', 'note'], [m.q.length, 'quota libera', 'quote libere']].filter(x => x[0]).map(x => x[0] + ' ' + (x[0] === 1 ? x[1] : x[2]));
    el.innerHTML = `<div class="cardh">Selezione <span class="sp"></span><button class="sm bad" id="bDelM">Elimina</button></div>
      <div class="info">${parts.join(' · ')}${nAp ? ` · nei muri ${nAp} ${nAp === 1 ? 'apertura' : 'aperture'}` : ''}</div>
      ${ws.length ? `<div class="grid"><div class="c2"><label class="l">Tipo dei muri selezionati</label><div style="display:flex;gap:6px;flex-wrap:wrap"><button data-mtipo="P">Perimetrali ${f2(P_())}</button><button data-mtipo="T">Tramezzi ${f2(T_())}</button><button data-mtipo="W">Ringhiere 0,05</button><button data-mtipo="S">Superfici</button></div></div></div>` : ''}
      <p class="hint">Da sinistra verso destra si prende solo ciò che sta tutto dentro il rettangolo (bordo continuo blu); da destra verso sinistra anche ciò che il rettangolo tocca (bordo tratteggiato verde). Eliminando i muri si eliminano anche le loro aperture; «Annulla» riporta tutto. Per spostare la vista in «Seleziona» usa due dita o «Sposta vista».</p>`;
    renderMsgs(); return; }
  const qd = ui.sel && ui.sel.k === 'q' && (pl.dims || []).find(x => x.id === ui.sel.id);
  if (qd && qd.dg) { const g = (G.dims || []).find(x => x.d === qd), bad = g && g.meas > 0 && Math.abs(g.diff || 0) > TOL;
    el.innerHTML = `<div class="cardh">Diagonale <span class="sp"></span><button class="sm bad" id="bDelQ">Elimina</button></div>
      <div class="grid"><div><label class="l">Misura presa (m)</label><input data-q="v" value="${esc(qd.v || '')}" inputmode="decimal" placeholder="${g && g.known ? f2(g.len) : 'm'}"></div>
      <div class="mut" id="qInfo" style="align-self:end;font-size:13px">${qInfo(g)}</div></div>
      ${ui.incl && ui.incl.did === qd.id ? inclHtml() : bad ? `<div class="info" style="color:var(--bad)">La stanza non torna a 90°: se le misure sono giuste è fuori squadra.</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="sm" id="bIncl">Sistema inclinando un muro</button><button class="sm" id="bFuoriSq">Rendi la stanza fuori squadra</button></div>` : ''}
      <p class="hint">Da spigolo a spigolo. Se le altre misure fissano già tutto fa da controllo (tolleranza 3 cm). Se un muro è obliquo, la diagonale lo mette al suo posto (Pitagora o triangoli come nella trilaterazione). «Sistema inclinando un muro»: scegli tu il muro e quale estremo si sposta; le misure lungo il muro su cui scorre diventano ricavate, anche nelle stanze vicine. «Rendi la stanza fuori squadra» rende obliqui i muri della stanza tranne il più lungo, che resta il riferimento: poi la diagonale fissa gli angoli veri. Vale l'ordine delle misure.</p>`;
    renderMsgs(); return; }
  if (qd) { const g = (G.dims || []).find(x => x.d === qd);
    el.innerHTML = `<div class="cardh">Quota libera <span class="sp"></span><button class="sm bad" id="bDelQ">Elimina quota</button></div>
      <div class="grid"><div><label class="l">Misura presa (m)</label><input data-q="v" value="${esc(qd.v || '')}" inputmode="decimal" placeholder="${g && g.known ? f2(g.len) : 'm'}"></div>
      <div class="mut" id="qInfo" style="align-self:end;font-size:13px">${qInfo(g)}</div></div>
      <p class="hint">${qd.H ? 'Orizzontale' : 'Verticale'}. Trascina la linea di quota per spostarla. Gli estremi stanno sul filo dei muri (facce, spigoli, spallette dei vani) e li seguono quando le misure spostano i muri. La misura comanda come le altre: vale l'ordine in cui le inserisci, e una misura che non torna di oltre 3 cm con quelle prese prima diventa rossa.</p>`;
    renderMsgs(); return; }
  const pi = ui.sel && ui.sel.k === 'pil' && (pl.pil || []).find(x => x.id === ui.sel.id);
  if (pi) { const I = (f, lab) => inp(f, pi[f], lab, '', true, 'data-pi'), m = ax => pi.anc && pi.anc[ax] && pi.anc[ax].m, dist = ax => m(ax) ? f2(num(m(ax).v)) + ' m dal muro ' + (ax === 'x' ? (m(ax).s > 0 ? 'a sinistra' : 'a destra') : (m(ax).s > 0 ? 'sotto' : 'sopra')) : 'non presa';
    el.innerHTML = `<div class="cardh">Pilastro <span class="sp"></span><button class="sm bad" id="bDelPil">Elimina pilastro</button></div>
      <div class="grid"><div><label class="l">Forma</label><select data-pi="f" data-re>${opt({r:'Rettangolare o quadrato', t:'Tondo'}, pi.f)}</select></div><div></div>
      ${pi.f === 't' ? I('d', 'Diametro (m)') : I('a', 'Lato orizzontale (m)') + I('b', 'Lato verticale (m)')}</div>
      <div class="info">Distanza in orizzontale: <b>${dist('x')}</b><br>Distanza in verticale: <b>${dist('y')}</b></div>
      <p class="hint">Le distanze si scrivono in pianta toccando i pallini arancioni: vanno dalla faccia del muro al bordo del pilastro. Per direzione ne basta una. Se sposti il pilastro a dito, le distanze si tolgono. La parte di pilastro dentro un ambiente è tolta dai m².</p>`; renderMsgs(); return; }
  const sc = ui.sel && ui.sel.k === 's' && (pl.stairs || []).find(x => x.id === ui.sel.id);
  if (sc && sc.tipo === 'lift') { const I = (f, lab) => inp(f, sc[f], lab, '', true, 'data-st'), P = stP(sc);
    el.innerHTML = `<div class="cardh">Ascensore <span class="sp"></span><button class="sm bad" id="bDelS">Elimina ascensore</button></div>
      <div class="grid">${I('ax', 'Vano: larghezza interna (m)')}${I('ay', 'Vano: profondità interna (m)')}${I('as', 'Spessore pareti del vano (m)')}${I('pw', 'Porta (m)')}
        <div style="align-self:end"><button id="bRotS">↻ Ruota 90°</button></div></div>
      <div class="info" id="sInfo">${stInfo(sc)}</div>
      <div class="info">La porta di piano è al centro di un lato: per cambiare lato usa «Ruota 90°». Il vano si toglie dalla superficie calpestabile.</div>
      <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button id="bLinkS">Riporta al piano superiore</button><button id="bLinkAll">Riporta su tutti i piani sopra</button>
      <label class="chk"><input type="checkbox" id="cVano" ${ui.copyVano !== false ? 'checked' : ''}> anche i muri attorno</label></div>
      <p class="hint">Trascinalo con «Seleziona» per spostarlo: si accosta ai muri attorno. Le pareti del vano vanno nello script sul layer dei muri perimetrali; cabina, croce e porta sul layer dei tramezzi.</p>`;
    renderMsgs(); return;
  }
  if (sc) {
    const ch = sc.tipo === 'chiocciola', I = (f, lab, dec = true) => inp(f, sc[f], lab, '', dec, 'data-st'), up = sc.dir !== 'scende', LU = sc.tipo === 'L' || sc.tipo === 'U';
    const IA = (f, lab, dec = true) => inp(f, sc[f] || sc[f.slice(0, -1)], lab, '', dec, 'data-st');
    const SP = stP(sc), PH = stPh(sc), IP = (f, lab) => inp(f, sc[f] || '', lab, '', true, 'data-st').replace('<input ', `<input placeholder="${PH[f] || ''}" `);
    el.innerHTML = `<div class="cardh">Scala ${TIPI_SC[sc.tipo].toLowerCase()} <span class="sp"></span><button class="sm bad" id="bDelS">Elimina scala</button></div>
      <div class="grid">
        <div><label class="l">Tipo</label><select data-st="tipo" data-re>${opt(TIPI_SCALA, sc.tipo)}</select></div>
        <div><label class="l">In questo piano</label><select data-st="dir" data-re>${opt(SC_DIR, sc.dir)}</select></div>
        ${sc.tipo !== 'dritta' ? `<div><label class="l">Salendo gira a</label><select data-st="mano" data-re>${opt({dx:'Destra', sx:'Sinistra'}, sc.mano)}</select></div>` : ''}
        <div style="align-self:end"><button id="bRotS">↻ Ruota 90°</button></div>
      </div>
      <h3>Forma (uguale a tutti i piani)</h3>
      <div class="grid">
        ${ch ? I('D', 'Diametro (m)') + I('ang', 'Giro totale (°)', false) : sc.tipo === 'dritta' ? I('b', 'Larghezza rampa (m)') : I('b', 'Larghezza 1ª rampa (m)') + Array.from({length:SP.nRm - 1}, (_, i) => IP('b' + (i + 2), `Larghezza ${i + 2}ª rampa (m)`)).join('')}
        ${I('p', ch ? 'Pedata sulla linea di passo (m)' : 'Pedata (m)')}
        ${sc.tipo === 'L' || sc.tipo === 'U' ? IP('pian', 'Pianerottolo: profondità (m)') + IP('pianL', 'Pianerottolo: larghezza (m)') : ''}
        ${sc.tipo === 'U' ? `<div><label class="l">Distanza tra le rampe (m)</label><input id="stG" data-st="g" value="${esc(num(sc.pianL) > 0 ? f2(SP.gU) : sc.g)}" inputmode="decimal" ${num(sc.pianL) > 0 ? 'disabled' : ''}></div>` : ''}
        ${sc.tipo === 'asc' ? `<div><label class="l">Rampe attorno all'ascensore</label><select data-st="nr" data-re>${opt({2:'2 (a U, pianerottolo in fondo)', 3:'3 (il lato della porta resta libero)', 4:'4 (su tutti i lati)'}, String(stP(sc).nr))}</select></div>${SP.nr === 2 ? IP('pian', 'Pianerottolo in fondo: profondità (m)') : '<div></div>'}
        ${I('ax', 'Vano ascensore: larghezza interna (m)')}${I('ay', 'Vano ascensore: profondità interna (m)')}${I('as', 'Spessore pareti del vano (m)')}${I('pw', 'Porta dell\'ascensore (m)')}
        <div><label class="l">Porta dell'ascensore</label><select data-st="ps" data-re>${opt(ASC_PS, stP(sc).ps)}</select></div>` : ''}
      </div>
      ${ch ? '' : `<h3>Pianerottoli di partenza e di arrivo</h3>
      <label class="chk" style="margin:4px 0"><input type="checkbox" data-st="pPon" data-re ${sc.pPon ? 'checked' : ''}> Pianerottolo di partenza (prima della prima alzata)</label>
      ${sc.pPon ? `<div class="grid">${IP('pP', 'Partenza: profondità (m)')}${IP('pPL', 'Partenza: larghezza (m)')}</div>` : ''}
      <label class="chk" style="margin:4px 0"><input type="checkbox" data-st="pAon" data-re ${sc.pAon ? 'checked' : ''}> Pianerottolo di arrivo (dopo l'ultima alzata)</label>
      ${sc.pAon ? `<div class="grid">${IP('pA', 'Arrivo: profondità (m)')}${IP('pAL', 'Arrivo: larghezza (m)')}</div>` : ''}
      <p class="hint">Larghezze delle rampe vuote = come la 1ª. Pianerottoli vuoti = larghi e profondi quanto la rampa che toccano; se li fai più larghi si allargano verso il centro della scala (dalle due parti nella dritta). Il pianerottolo d'angolo e quello intermedio tengono le rampe sui lati esterni. Partenza e arrivo non spostano la scala e vanno nello script come il resto.</p>`}
      ${ch ? '' : (() => { const on = stEdOn() === sc, nEd = Object.keys(sc.ed || {}).length, P = stairPrims(sc), r = on && ui.stK != null ? P.ris.find(x => x.k === ui.stK) : null, e = r ? edPed(P, r) : null;
        const fld = (k, v, lab) => `<div><label class="l">${lab}</label><input data-sk="${k}" value="${f2(v)}" inputmode="decimal"></div>`;
        return `<h3>Gradini</h3><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button id="bStEd" class="${on ? 'pri' : ''}">${on ? '✓ Fine modifica' : '✎ Modifica gradini'}</button>${nEd ? `<button id="bStRstAll">Ripristina tutti (${nEd})</button>` : ''}</div>
        ${!on ? `<p class="hint" style="margin-top:6px">${nEd ? nEd + (nEd === 1 ? ' alzata ritoccata' : ' alzate ritoccate') + ' (più marcate in pianta). ' : ''}Per ridisegnare la scala come la trovi: sposta le alzate una per una, anche in diagonale (gradini a ventaglio).</p>`
          : !r ? `<p class="hint" style="margin-top:6px">Trascina i pallini: ● un estremo dell'alzata (anche in diagonale), ■ il centro (sposta l'alzata intera). Si agganciano agli estremi delle altre alzate e ai fianchi della rampa. Tocca un pallino senza trascinare per scrivere le pedate. Il resto della scala qui non si sposta.</p>`
          : `<div class="info" style="margin-top:8px"><b>Alzata ${r.k + 1}</b>${r.ed ? ' · ritoccata' : ''}</div>
            ${e ? `<div class="grid">${fld('pa', e.pa, 'Pedata lato ' + e.aLab + ' (m)')}${fld('pb', e.pb, 'Pedata lato ' + e.bLab + ' (m)')}</div><p class="hint">Pedata = distanza dall'alzata ${r.k} misurata lungo il fianco (salendo). Sulla linea di passo: ${f2(e.pm)} m.</p>`
              : `<p class="hint">Prima alzata della rampa: spostala trascinando i pallini.</p>`}
            ${r.ed ? `<button id="bStRst">Ripristina questa alzata</button>` : ''}`}`; })()}
      <h3>${sc.dir === 'scende' ? 'Rampa che arriva dal piano sotto' : 'Rampa che parte da questo piano'}</h3>
      <div class="grid">${I('n', 'Numero alzate', false)}${I('a', 'Alzata (m)')}${LU ? I('n1', 'Alzate prima rampa', false) : ''}${sc.tipo === 'asc' ? inp('na', sc.na, 'Alzate per rampa (es. 7-4-7)', '', false, 'data-st').replace('<input ', `<input placeholder="${stP(sc).ms.join('-')}" `) : ''}</div>
      ${sc.dir === 'inter' ? `<h3>Rampa che arriva dal piano sotto</h3><div class="grid">${IA('nA', 'Numero alzate', false)}${IA('aA', 'Alzata (m)')}${LU ? IA('n1A', 'Alzate prima rampa', false) : ''}${sc.tipo === 'asc' ? inp('naA', sc.naA, 'Alzate per rampa (es. 7-4-7)', '', false, 'data-st') : ''}</div>` : ''}
      <label class="chk" style="margin:8px 0"><input type="checkbox" data-st="comune" ${sc.comune ? 'checked' : ''}> Scala comune (condominiale o di uso pubblico)</label>
      ${sc.tipo !== 'chiocciola' ? `<label class="chk" style="margin:0 0 8px"><input type="checkbox" data-st="varco" data-re ${varcoOn(sc) ? 'checked' : ''}> Apri il varco nel muro dove sbarca (balcone, piano rialzato)</label>
      <div class="mut" style="font-size:13px;margin:-4px 0 8px">${(() => { const V = varcoWall(pl, sc), f = pl.walls.some(w => (w.ap || []).some(a => a.sc === sc.id));
        return !V ? 'L\'ultima alzata non è contro un muro: portala sul filo del muro (si accosta entro 0,30 m).' : f ? 'Varco aperto: largo quanto la scala finché non misuri la sua larghezza in pianta; se misuri la sua posizione, è la scala ad allinearsi al varco.' : varcoOn(sc) ? 'Il varco non si è aperto: vedi i Controlli.' : 'Arriva contro un muro: spunta la casella per aprire il varco. Di partenza si apre da solo solo per le scale sotto 1,40 m.'; })()}</div>` : ''}
      <div class="info" id="sInfo">${stInfo(sc)}</div>
      <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button id="bLinkS">${up ? 'Riporta al piano superiore' : 'Riporta al piano inferiore (sale)'}</button>${up ? '<button id="bLinkAll">Riporta su tutti i piani sopra</button>' : ''}
      <label class="chk"><input type="checkbox" id="cVano" ${ui.copyVano !== false ? 'checked' : ''}> anche i muri del vano</label></div>
      <p class="hint">Trascinala con «Seleziona» per spostarla: si accosta ai muri del vano. Valori proposti da sostituire con le misure prese. Oltre ${f2(H_TAGLIO)} m dal pavimento la scala è tratteggiata; i numeri delle alzate restano solo qui, non vanno nello script. La forma è la stessa in tutti i piani; alzate e alzata sono di ogni tratto e passano da sole al piano collegato (la rampa che parte qui è quella che arriva al piano sopra).</p>`;
    renderMsgs(); return;
  }
  if (nt) {
    el.innerHTML = `<div class="cardh">Nota <span class="sp"></span><button class="sm bad" id="bDelN">Elimina nota</button></div>
      <textarea data-n="t" rows="7" placeholder="Scrivi qui: contatori, crepe, impianti, cose da verificare…">${esc(nt.t)}</textarea>
      <p class="hint">Trascina la nota sulla tavola per spostarla. Si va a capo con Invio. ${R.opt.note ? 'Le note entrano nello script.' : 'Le note restano nel rilievo; per metterle anche nello script attivale nelle Impostazioni.'}</p>`;
  } else if (w && isObl(w)) {
    const J = G.T.oinfo.get(w.id), F = G.oblFace.get(w.id), ang = J ? Math.round(Math.abs(Math.atan2(J.b.y - J.a.y, J.b.x - J.a.x)) * 180 / Math.PI) : 0, a2 = ang > 90 ? 180 - ang : ang;
    el.innerHTML = `<div class="cardh">Muro obliquo <span class="sp"></span><button class="sm" id="bMkStr" title="Torna orizzontale o verticale">Rendi dritto</button> <button class="sm bad" id="bDelW">Elimina muro</button></div>
      <div class="info">Inclinato di ${a2}° rispetto all'orizzontale. ${F ? `Facce: interna ${f2(F.int)} m, esterna ${f2(F.est)} m (asse ${f2(F.asse)} m).` : ''}</div>
      <div class="grid">
        <div><label class="l">Tipo</label><select data-w="tipo" data-re>${opt({P:`Perimetrale ${f2(P_())}`, T:`Tramezzo ${f2(T_())}`, X:'Altro spessore', W:'Ringhiera', S:'Superficie esterna'}, w.tipo)}</select></div>
        ${w.tipo === 'X' ? inp('sp', w.sp, 'Spessore (m)') : w.tipo === 'W' ? inp('sp', w.sp || '0,05', 'Spessore ringhiera (m)') + inp('h', w.h || '1,00', 'Altezza ringhiera (m)') : '<div></div>'}
        <div><label class="l">Lunghezza misurata (m)</label><input data-w="mis" inputmode="decimal" value="${esc(w.mis || '')}" placeholder="${F ? f2(w.rif === 'est' ? F.est : w.rif === 'asse' ? F.asse : F.int) : ''}"></div>
        <div><label class="l">Rientro (m)</label><input data-w="rient" inputmode="decimal" value="${esc(w.rient || '')}" placeholder="${F ? f2(Math.abs(w.rax === 'y' ? F.fd[1] : w.rax === 'x' ? F.fd[0] : Math.min(Math.abs(F.fd[0]), Math.abs(F.fd[1])))) : ''}"></div>
        <div><label class="l">Misurata su</label><select data-w="rif">${opt({int:'Faccia interna (verso la stanza)', est:'Faccia esterna', asse:'Asse del muro'}, w.rif === 'est' || w.rif === 'asse' ? w.rif : 'int')}</select></div>
      </div>
      <p class="hint">La lunghezza del muro obliquo fissa il «cateto» che le altre misure lasciano libero; se le altre misure fissano già tutto, serve da controllo. Il <b>rientro</b> è di quanto il muro si sposta da un capo all'altro, misurato lungo la faccia interna (il cateto corto: ${w.rax === 'y' ? 'in verticale' : w.rax === 'x' ? 'in orizzontale' : 'quello più piccolo'}). Per gli angoli puoi usare anche lo strumento «Diagonale».</p>
      <h3>Porte e finestre</h3>
      <p class="hint" style="margin:-4px 0 8px">Come sui muri dritti: in pianta le caselle lungo la faccia sono le parziali (spigolo → vano → vano → spigolo, misurate lungo il muro) e quella sulla linea che esce dal vano è la larghezza. Qui la distanza è lungo il muro, dallo spigolo dove il muro è libero sulle due facce all'inizio del vano.</p>
      ${(w.ap || []).map(x => `<div class="ap${x.id === ui.focusAp ? ' hl' : ''}" data-aprow="${x.id}">
${apFields(x)}
        <button class="sm rm" data-rmap="${x.id}" title="Rimuovi">✕</button></div>`).join('')}
      <button id="bAddAp">+ Porta o finestra</button>`;
    if (ui.focusAp) { const row = el.querySelector(`[data-aprow="${ui.focusAp}"]`); if (row) row.scrollIntoView({block:'center'}); ui.focusAp = null; }
  } else if (w) {
    const I = G.T.info.get(w.id), from = I.H ? 'da sinistra' : 'dal basso';
    el.innerHTML = `<div class="cardh">Muro ${I.H ? 'orizzontale' : 'verticale'} <span class="sp"></span><button class="sm" id="bMkObl" title="Per il fuori squadra: il muro potrà inclinarsi secondo le misure (diagonali, lunghezze)">Rendi obliquo</button> <button class="sm bad" id="bDelW">Elimina muro</button></div>
      <div class="info" id="wInfo"></div>
      <div class="grid">
        <div><label class="l">Tipo</label><select data-w="tipo" data-re>${opt({P:`Perimetrale ${f2(P_())}`, T:`Tramezzo ${f2(T_())}`, X:'Altro spessore', W:'Ringhiera', S:'Superficie esterna'}, w.tipo)}</select></div>
        ${w.tipo === 'X' ? inp('sp', w.sp, 'Spessore (m)') : w.tipo === 'W' ? inp('sp', w.sp || '0,05', 'Spessore ringhiera (m)') + inp('h', w.h || '1,00', 'Altezza ringhiera (m)') : '<div></div>'}
        <div class="c2"><label class="l">Posizione rispetto al muro accanto più spesso (vale per tutto il muro dritto)</label><select data-w="filo">${opt(I.H ? {'':'Centrato', '+':'A filo sopra', '-':'A filo sotto'} : {'':'Centrato', '-':'A filo a sinistra', '+':'A filo a destra'}, w.filo || '')}</select></div>
        ${inp('dm', w.dm, I.H ? 'Sposta il muro di lato (m): + in alto, − in basso' : 'Sposta il muro di lato (m): + a destra, − a sinistra', 'c2')}
      </div>
      <p class="hint" style="margin:-4px 0 8px">Per un dente: il muro scorre di lato di quella misura, i muri attaccati si allungano o si accorciano e le loro misure restano come le hai scritte. I m² della stanza seguono il disegno. Vuoto = nessuno spostamento.</p>
      <h3>Misure laser, lato per lato</h3>
      ${G.runs.filter(r => r.walls.includes(w)).sort((a, b) => b.sg - a.sg).map(r => {
        const room = r.comp >= 0 && G.comps[r.comp].rec ? G.comps[r.comp].rec.nome : '', fc = G.facs.find(f => f.ext === r);
        const head = `<b>${latoNome(r)[0].toUpperCase() + latoNome(r).slice(1)}</b>${r.ext ? ' · esterno' : room ? ' · ' + esc(room) : ''}`;
        if (r.pieno) return `<div class="info">${head}: parte piena (dente o pilastro), non si misura.</div>`;
        if (fc) return `<div class="info">${head}: è la facciata intera, si misura con «Totale esterno» qui sotto.</div>`;
        return `<div class="grid" style="margin-bottom:8px"><div class="c2"><label class="l">${head}${r.walls.length > 1 ? ` · da un muro all'altro (${r.walls.length} tratti)` : ''}</label></div>
          <div><input data-run="${r.key}" value="${esc((pl.fm || {})[r.key] || '')}" inputmode="decimal" placeholder="${f2(r.face)}"></div><div class="mut" data-ri="${r.key}" style="align-self:center;font-size:13px"></div></div>`;
      }).join('')}
      ${String(w.mis || '').trim() ? `<div class="info">Misura in asse inserita prima: ${esc(w.mis)} m <button class="sm" id="bClrMis">Togli</button></div>` : ''}
      <p class="hint">Ogni lato si misura da un muro all'altro, come lo vedi dalla stanza: un muro che arriva da un solo lato divide solo quel lato. Per un dente, il lato esterno è la sporgenza dalla faccia del muro a cui è attaccato.</p>
      ${(() => { const fc = G.facs.find(f => f.walls.includes(w)); if (!fc || (fc.interno && !(fc.mi > 0))) return ''; return `<h3>${fc.nome} · totali</h3>
      <div class="info" id="fInfo"></div>
      <div class="grid"><div><label class="l">Totale interno (m)</label><input data-faci="${fc.key}" value="${esc((pl.faci || {})[fc.key] || '')}" inputmode="decimal" placeholder="${f2(fc.sumInt != null ? fc.sumInt : fc.totInt)}"></div>
      <div><label class="l">Totale esterno (m)</label>${fc.ext ? `<input data-run="${fc.ext.key}" value="${esc((pl.fm || {})[fc.ext.key] || '')}" inputmode="decimal" placeholder="${f2(fc.sum != null ? fc.sum : fc.tot)}">` : '<div class="mut">—</div>'}</div></div>
      <p class="hint">Interno: da spigolo interno a spigolo interno, attraverso i tramezzi. Esterno: da spigolo esterno a spigolo esterno. Valgono per tutta la facciata (${fc.walls.length} ${fc.walls.length === 1 ? 'tratto' : 'tratti'}). Le misure esterne sono una verifica: non cambiano la pianta, che segue le misure interne.</p>`; })()}
      <h3>Porte e finestre</h3>
      <p class="hint" style="margin:-4px 0 8px">Più veloce in pianta: le caselle accanto al muro sono le parziali (spigolo → vano → vano → spigolo) e quella sulla linea che esce dal vano è la larghezza. Qui: distanza ${from}, dalla faccia del muro all'inizio del vano; sulla tavola una larghezza in corsivo grigio è ancora proposta e una casella vuota tratteggiata è da misurare. Porta = anta e arco (toccala e girala con i due pulsanti tondi); Varco = passaggio senza infisso (solo il vano), per esempio dove una scala sbarca su un balcone; Ingresso = portoncino con triangolo. Con i tasti rapidi in alto si posano trascinandole sul muro.</p>
      ${(w.ap || []).map(x => `<div class="ap${x.id === ui.focusAp ? ' hl' : ''}" data-aprow="${x.id}">
${apFields(x)}
        <button class="sm rm" data-rmap="${x.id}" title="Rimuovi">✕</button></div>`).join('')}
      <button id="bAddAp">+ Porta o finestra</button>`;
    updInfo();
    if (ui.focusAp) { const row = el.querySelector(`[data-aprow="${ui.focusAp}"]`); if (row) row.scrollIntoView({block:'center'}); ui.focusAp = null; }
  } else if (r) {
    const cc = G.comps[r._c];
    const pienoBox = `<label class="chk" style="margin:4px 0 10px"><input type="checkbox" data-r="pieno" ${cc && cc.pieno ? 'checked' : ''}> <span><b>Pieno</b>: pilastro, dente o muro (si disegna pieno, fuori dai calcoli)</span></label>`;
    if (cc && cc.vuoto) { el.innerHTML = `<div class="cardh">Spazio vuoto <span class="sp"></span><button class="sm" id="bRiAmb">Rimetti ambiente</button></div><p class="hint">Resta da una stanza eliminata: senza nome e senza m², fuori dai calcoli. «Rimetti ambiente» lo fa tornare una stanza.</p>`; renderMsgs(); return; }
    if (cc && !cc.room) { el.innerHTML = `<div class="cardh">${cc.pieno ? 'Spazio pieno' : 'Spazio chiuso molto piccolo'}</div><div class="info">${f2(cc.bbox[2] - cc.bbox[0])} × ${f2(cc.bbox[3] - cc.bbox[1])} m · ${f2(cc.area)} m²</div>${pienoBox}
      <p class="hint">Quando chiudi con il disegno il contorno di un dente o di un pilastro entro 0,30 m², si riempie da solo. Uno spazio chiuso per caso resta vuoto. Spunta o togli «Pieno» per decidere tu (per esempio, un cavedio resta vuoto).${cc.pieno ? ' Il contorno prende il tipo dei muri che lo disegnano: per averlo come perimetrale seleziona quei muri e cambia il tipo.' : ''}</p>`; renderMsgs(); return; }
    const soli = cc ? muriSoli(pl, r._c).length : 0;
    el.innerHTML = `<div class="cardh">Ambiente <span class="sp"></span><button class="sm bad" id="bDelAmb"${soli ? '' : ' disabled'}>Elimina ambiente</button></div><p class="hint" style="margin:-2px 0 8px">${soli ? 'Elimina i muri che chiudono solo questo ambiente, con le loro porte e finestre. Quelli in comune con altre stanze restano. Verso balconi e marciapiedi resta una linea «Superficie».' : 'Non ci sono muri solo suoi da eliminare: sono in comune con altre stanze, oppure il loro layer è spento o bloccato.'}</p>${pienoBox}<div class="info">Superficie netta <b>${cc && cc.det ? f2(cArea(cc)) + ' m²' : 'da completare'}</b>${cc && cc.foro ? ` <span class="mut">(tolto il vano scala ${f2(cc.foro)} m²)</span>` : ''}${cc && cc.pil > 0.001 ? ` <span class="mut">(tolti i pilastri ${f2(cc.pil)} m²)</span>` : ''}${cc && cc.det ? ` · perimetro ${f2(cc.per)} m` : ' (mancano misure dei muri attorno)'}${cc && !cc.isRect ? ' · forma non rettangolare' : ''}</div>
      <div class="grid">${inp('nome', r.nome, 'Nome', 'c2', false, 'data-r')}
      <div><label class="l">Destinazione</label><select data-r="dest">${Object.keys(DEST).map(d => `<option ${r.dest === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
      ${DEST[r.dest] === 'E' ? '' : inp('H', r.H, 'Altezza (m)', '', true, 'data-r')}</div>
      <p class="hint">Gli ambienti si riconoscono da soli quando i muri li chiudono.</p>`;
  } else {
    el.innerHTML = ''; el.style.display = 'none';   // nessun elemento selezionato: niente pannello (le istruzioni sono state tolte)
  }
  renderMsgs();
}
function qInfo(g) {
  if (!g) return '';
  const ag = g.tied ? 'agganciata agli spigoli' : '<span style="color:var(--warn)">un estremo è libero: il disegno non la segue</span>';
  if (g.meas > 0) return (Math.abs(g.diff) > TOL ? `<span style="color:var(--bad)">${REJ.has('q:' + g.d.id) ? 'NON APPLICATA, ' : ''}nel disegno ${f2(g.len)} m (${g.diff > 0 ? '+' : ''}${Math.round(g.diff * 100)} cm)</span>` : '<span style="color:var(--ok)">torna</span>') + ' · ' + ag;
  return (g.known ? `ricavata dalle altre misure: ${f2(g.len)} m` : 'da misurare') + ' · ' + ag;
}
function updInfo() {
  const el = $('#wInfo'); if (!el || !ui.sel || ui.sel.k !== 'w') return;
  const w = piano().walls.find(x => x.id === ui.sel.id), I = w && G.T.info.get(w.id); if (!I) return;
  const fe = $('#fInfo'), fc = G.facs.find(f => f.walls.includes(w));
  const cmp = (m, d, lab) => m > 0 ? (Math.abs(d) > TOL ? `<br><span style="color:var(--bad)">Con il totale ${lab} misurato (${f2(m)} m) c'è una differenza di ${d > 0 ? '+' : ''}${Math.round(d * 100)} cm.</span>` : `<br><span style="color:var(--ok)">Coincide con il totale ${lab} misurato.</span>`) : '';
  if (fe && fc) fe.innerHTML = (fc.sum != null ? `Dalla somma dei tratti: interno <b>${f2(fc.sumInt)} m</b> · esterno <b>${f2(fc.sum)} m</b>` : fc.det ? `Dalle tue misure: interno <b>${f2(fc.totInt)} m</b> · esterno <b>${f2(fc.tot)} m</b>` : `<span class="mut">Totali: si ricavano quando avrai misurato i tratti di questo lato.</span>`) +
    cmp(fc.mi, fc.diffI, 'interno') + cmp(fc.mis, fc.diff, 'esterno');
  const d = G.resid.get(w.id);
  el.innerHTML = `${tipoNome(w)[0].toUpperCase() + tipoNome(w).slice(1)} · tratto in asse ${f2(I.len)} m` +
    (d ? `<br><span style="color:var(--bad)">La misura in asse non torna di ${d > 0 ? '+' : ''}${Math.round(d * 100)} cm con le altre.</span>` : '');
  document.querySelectorAll('[data-ri]').forEach(x => { const r = G.runs.find(y => y.key === x.dataset.ri); if (!r) return;
    x.innerHTML = r.mis > 0 ? (Math.abs(r.diff) > TOL ? `<span style="color:var(--bad)">${REJ.has('r:' + r.key) ? 'NON APPLICATA, ' : ''}dalle altre misure ${f2(r.face)} m (${r.diff > 0 ? '+' : ''}${Math.round(r.diff * 100)} cm)</span>`
      : Math.abs(r.diff) > 0.005 ? `<span class="mut">fuori squadra ${Math.abs(Math.round(r.diff * 100))} cm: vale la misura presa prima (${f2(r.face)} m)</span>` : '<span style="color:var(--ok)">torna</span>')
      : r.det ? `<span class="mut">ricavata dalle altre misure: ${f2(r.face)} m</span>` : '<span class="mut">da misurare</span>'; });
}
function renderMsgs() {
  const el = $('#msgs'); if (!el) return;
  const pl = piano(), m = x => `<div class="msg ${x.c}" ${x.w ? `data-selw="${x.w}"` : ''}>${esc(x.t)}${prioHtml(pl, x.k)}</div>`;
  const list = [...G.errs.map(x => ({...x, c:'e'})), ...G.warns.map(x => ({...x, c:'w'}))];
  el.innerHTML = `<div class="cardh">Controlli</div>` + (ui.prioMsg ? `<div class="msg o">${esc(ui.prioMsg)}</div>` : '') + (piano().walls.length ? (list.map(m).join('') || '<div class="msg o">Nessuna incongruenza evidente.</div>') : '<div class="mut">Ancora nessun muro.</div>');
}
function setW(w, path, v) { const ps = path.split('.'); if (path === 'dm') delete w.dma; if (ps[0] === 'ap') { const x = w.ap.find(y => y.id === ps[1]); if (x) { x[ps[2]] = v;
  if (ps[2] === 'd') { delete x.pos; if (String(v).trim()) delete x.dp; } if (ps[2] === 'l' && String(v).trim()) delete x.lp;
  if (ps[2] === 'l2') { if (String(v).trim()) delete x.l2p; else { x.l2 = fN((num(x.l) || 1.20) + 0.40); x.l2p = true; } }
  if (ps[2] === 'inc' && v) { if (!(num(x.l2) > num(x.l))) { x.l2 = fN((num(x.l) || 1.20) + 0.40); x.l2p = true; }   // parte larga proposta: 20 cm per lato
    if (x.lw !== 1 && x.lw !== -1) { const o = (G.ops || []).find(q => q.ap === x); x.lw = o && o.side ? o.side : 1; } } } } else { if (ps[0] === 'mis' && isObl(w)) return setMeasure(piano(), 'o', w.id, v); if (ps[0] === 'rient' && isObl(w)) return setMeasure(piano(), 'e', w.id, v); if (ps[0] === 'tipo' && v === 'X' && !(num(w.sp) > 0.02)) w.sp = f2(thick(w)); w[ps[0]] = v; } }

/* ---- calcoli ---- */
function renderCalc() {
  const pl = piano(), rows = calcoli(pl), rai = num(R.rai);
  if (!rows.length) return '<div class="card mut">Nessun ambiente chiuso in questo piano.</div>' + stairsCalc(pl);
  const tot = rows.reduce((t, r) => ({S:t.S + r.S, V:t.V + (isFinite(r.V) ? r.V : 0)}), {S:0, V:0});
  const byDest = {}; rows.forEach(r => { byDest[r.r.dest] = (byDest[r.r.dest] || 0) + r.S; });
  const chk = v => v === null ? '<span class="mut">—</span>' : v ? '<span class="b g">ok</span>' : '<span class="b r">no</span>';
  return `<div class="card"><div class="cardh">${esc(pl.nome)} <small>RAI minimo 1/${esc(R.rai)} per gli abitabili · altezze minime ${esc(R.hA)} m (abitabili) e ${esc(R.hC)} m (accessori)</small></div>
  ${rows.some(r => !r.c.det) ? '<div class="msg w">Gli ambienti con «—» non sono ancora chiusi dalle misure: la superficie compare quando avrai misurato i muri attorno.</div>' : ''}
  ${G.resid.size || G.runs.some(r => Math.abs(r.diff || 0) > TOL) ? '<div class="msg w">Alcune misure non tornano di oltre 3 cm (vedi Controlli).</div>' : ''}
  <div class="tw"><table><thead><tr><th>Ambiente</th><th>Destinazione</th><th class="n">Sup. netta (m²)</th><th class="n">Perimetro (m)</th><th class="n">Altezza (m)</th><th class="n">Volume (m³)</th><th class="n">Sup. finestrata (m²)</th><th class="n">Rapporto</th><th>RAI</th><th>Altezza</th></tr></thead><tbody>
  ${rows.map(r => `<tr><td><b>${esc(r.r.nome)}</b></td><td>${esc(r.r.dest)}${r.cat === 'A' ? '' : ' <span class="mut">(acc.)</span>'}</td>
    <td class="n">${f2(r.S)}</td><td class="n">${f2(r.per)}</td><td class="n">${f2(r.H)}</td><td class="n">${f2(r.V)}</td><td class="n">${f2(r.Af)}</td>
    <td class="n">${isFinite(r.ratio) ? '1/' + r.ratio.toFixed(1).replace('.', ',') : '—'}</td><td>${chk(r.raiOk)}${r.cat === 'A' && r.raiOk === false ? ` <span class="mut">serve ${f2(r.S / rai)} m²</span>` : ''}</td><td>${chk(r.hOk)}</td></tr>`).join('')}
  </tbody><tfoot><tr><td colspan="2"><b>Totale piano</b></td><td class="n"><b>${f2(tot.S)}</b></td><td></td><td></td><td class="n"><b>${f2(tot.V)}</b></td><td colspan="4"></td></tr></tfoot></table></div>
  <h3>Superficie netta per destinazione</h3>
  <div class="tw"><table><tbody>${Object.entries(byDest).map(([d, s]) => `<tr><td>${esc(d)}</td><td class="n">${f2(s)} m²</td></tr>`).join('')}</tbody></table></div>
  <p class="hint">Superficie finestrata = larghezza × altezza di finestre e uscite (luce del vano). Una finestra tra due ambienti conta per entrambi. Limiti da verificare con il regolamento edilizio comunale.</p></div>` + stairsCalc(pl);
}
const campo = (k, l, dec = true, cls = '') => `<div class="${cls}"><label class="l">${l}</label><input data-s="${k}" value="${esc(R[k])}" ${dec ? 'inputmode="decimal"' : ''}></div>`;
// dati del singolo rilievo («Nuovo» e matita nella pagina del rilievo)
function datiRilievo() { const i = campo;
  return `<div class="card"><div class="cardh">Rilievo</div><div class="grid">${i('nome', 'Nome / cliente', false)}${i('data', 'Data', false)}${i('indirizzo', 'Indirizzo', false, 'c2')}<div class="c2" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="sm" data-pos>📍 Usa la mia posizione</button><span class="mut" style="font-size:12px">${posOk(R.pos) ? 'Punto salvato.' : 'Salva il punto e propone l\'indirizzo: da usare sul posto (le coordinate vanno a OpenStreetMap).'}</span></div>${i('fg', 'Foglio', false)}${i('pla', 'Particella', false)}${i('sub', 'Subalterno', false)}</div></div>
  <div class="card"><div class="cardh">Spessori dei muri</div><div class="grid">${i('P', 'Perimetrali (m)')}${i('T', 'Tramezzi (m)')}${i('incP', 'Finestre incassate: profondità della luce stretta (m)')}</div>
  <p class="hint">Per un muro diverso (portante interno, muro vecchio più spesso) selezionalo e scegli «Spessore diverso».</p></div>`;
}
// impostazioni dell'app (ingranaggio nel menu)
function renderCfg() {
  const d = defApp(), v = Object.assign(blank(), d); v.opt = Object.assign(blank().opt, d.opt || {});
  const i = (k, l) => `<div><label class="l">${l}</label><input data-def="${k}" value="${esc(v[k] || '')}" inputmode="decimal"></div>`;
  const c = (k, l) => `<label class="chk"><input type="checkbox" data-defo="${k}" ${v.opt[k] ? 'checked' : ''}> ${l}</label>`;
  return `<div class="card"><div class="cardh">Colori del menu e delle pagine</div><select data-pref="tema">${[['auto', 'Come il tablet'], ['chiaro', 'Sempre chiari'], ['scuro', 'Sempre scuri']].map(([k, l]) => `<option value="${k}" ${temaScelto() === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
  <p class="hint">La scelta resta finché non la cambi. Il disegno della pianta segue il tablet, come prima.</p></div>
  <div class="card"><div class="cardh">Intestazione dello studio</div><textarea data-pref="studio" rows="4" style="width:100%;box-sizing:border-box;font:inherit">${esc(studioTxt())}</textarea>
  <p class="hint">Va in alto nella scheda del rilievo. Vale per questo dispositivo, per tutti i rilievi.</p></div>
  <div class="card"><div class="cardh">Limiti dei controlli</div><div class="grid">${i('rai', 'RAI minimo 1/…')}${i('hA', 'Altezza min. abitabili (m)')}${i('hC', 'Altezza min. accessori (m)')}${i('pedInt', 'Scale: pedata minima sul lato interno dei gradini ritoccati (m)')}</div>
  <p class="hint">Pedata minima sul lato interno: vuoto = nessun avviso. Valori di partenza del D.M. 5 luglio 1975. Il regolamento edilizio del comune può prevedere valori diversi. Valgono per tutti i rilievi.</p></div>
  <div class="card"><div class="cardh">Misure</div><label class="chk"><input type="checkbox" data-pref="mlib" ${ui.mlib ? 'checked' : ''}> Misure libere: ogni misura che scrivi vale; se non torna con lo schizzo l'app crea un dente (spegni per tornare al calcolo di prima)</label></div>
  <div class="card"><div class="cardh">Pianta</div><label class="chk"><input type="checkbox" data-pref="pnuova" ${ui.pnew ? 'checked' : ''}> Mod chiara: muri neri, stanze grigie (balconi e terrazzi bianchi), fondo a puntini</label>
  <p class="hint">Cambia solo la pianta a schermo: la Scheda PDF e lo script AutoCAD restano come sono. Vale per questo dispositivo.</p><label class="chk"><input type="checkbox" data-pref="mclassic" ${ui.mnew ? '' : 'checked'}> Misure con la grafica classica (caselle per ogni tratto, come prima del 9 novembre)</label>
  <p class="hint">Grafica nuova: linee di quota con il lucchetto sulle misure prese, pallini arancioni sui tratti da misurare; toccando una stanza o un muro compaiono anche le misure ricavate e le caselle da riempire. Vale per questo dispositivo.</p></div>
  <div class="card"><div class="cardh">Script AutoCAD <small>per tutti i rilievi</small></div>${c('qInt', 'Quote parziali interne, lato per lato (tratti di muro tra spigoli e vani)')}${c('vani', 'Larghezza dei vani (porte, finestre, ingressi, uscite)')}${c('qExt', 'Quote esterne d\'ingombro')}${c('testi', 'Nome e superficie degli ambienti')}${c('porte', 'Porte con anta e arco, girate come in pianta')}${c('note', 'Note scritte con «Testo» (nel punto in cui le hai messe)')}${c('mano', 'Note a mano (polilinee sul layer degli infissi e testi)')}
  <p class="hint">Layer PLAN_MURI_PERIM, PLAN_MURI_INT e PLAN_INFISSI_TESTI, stile di quota STUDIO, delle porte solo il vano, osnap dello studio riattivati alla fine. Le quote libere messe con «Quota» vanno sempre nello script. I totali dei lati con porte, finestre o scale non vanno nello script, anche se li hai scritti in pianta: per averli come quota usa «Quota».</p></div>`;
}

/* ================= posizione del sopralluogo ================= */
// R.pos = {lat, lon, acc (precisione in m), quando}: campo facoltativo, salvato solo quando lo si chiede
const posOk = p => !!p && typeof p.lat === 'number' && typeof p.lon === 'number' && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180;
// collegamento ufficiale di Google Maps (senza chiave): sul punto salvato, se manca sull'indirizzo scritto
const urlMappe = () => { const q = posOk(R.pos) ? R.pos.lat.toFixed(6) + ',' + R.pos.lon.toFixed(6) : String(R.indirizzo || '').trim(); return q ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) : ''; };
function apriMappe() { const u = urlMappe(); if (u) window.open(u, '_blank', 'noopener'); }
// via e comune dal punto, con il servizio gratuito di OpenStreetMap (regole: al più una richiesta al secondo, solo a tocco, fonte indicata)
// Il servizio risponde con l'elemento di mappa più vicino, che può non avere la via (resta solo CAP e comune):
// in quel caso si chiede una seconda volta cercando solo le strade (zoom 17)
async function chiediOSM(p, zoom) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 10000);
  try { const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&layer=address&zoom=${zoom}&accept-language=it&lat=${p.lat.toFixed(6)}&lon=${p.lon.toFixed(6)}`, {signal:c.signal});
    return r.ok ? (await r.json()).address || {} : null; }
  catch (e) { return null; } finally { clearTimeout(t); }
}
const nomeVia = a => a.road || a.pedestrian || a.square || a.footway || a.path || '';
async function viaDalPunto(p) {
  const a = await chiediOSM(p, 18); if (!a) return '';
  let via = nomeVia(a), civico = via ? a.house_number || '' : '', b = {};
  if (!via) { await new Promise(r => setTimeout(r, 1100)); b = await chiediOSM(p, 17) || {}; via = nomeVia(b); }
  const localita = a.hamlet || a.isolated_dwelling || a.residential || a.neighbourhood || a.quarter || a.suburb || '';   // dove la via non c'è, almeno la località
  const comune = a.city || a.town || a.village || a.municipality || b.city || b.town || b.village || b.municipality || '';
  return [via ? [via, civico].filter(Boolean).join(' ') : localita, [a.postcode || b.postcode, comune].filter(Boolean).join(' ')].filter(Boolean).join(', ');
}
function salvaPosizione() {
  if (ui.cercaPos) return;
  if (!navigator.geolocation) { alert('Questo browser non dà la posizione.'); return; }
  // il punto preso sul posto non si perde per un tocco fatto altrove
  if (posOk(R.pos) && !confirm('C’è già un punto salvato per questo rilievo. Sostituirlo con il posto in cui sei adesso?')) return;
  const ril = R, pag = tab; ui.cercaPos = true; velo('Cerco la posizione…');
  const fine = () => { ui.cercaPos = false; velo(null); };
  navigator.geolocation.getCurrentPosition(async g => {
    if (R !== ril || tab !== pag) return fine();
    undemo(); R.pos = {lat:+g.coords.latitude.toFixed(6), lon:+g.coords.longitude.toFixed(6), acc:Math.round(g.coords.accuracy || 0), quando:new Date().toISOString()}; save(); updExpBadge();
    velo('Cerco l\'indirizzo…'); const via = await viaDalPunto(R.pos); fine();
    if (R !== ril || tab !== pag) return;
    render(); proponiIndirizzo(via);
  }, err => { fine(); alert(err && err.code === 1 ? 'Posizione non permessa. Nelle impostazioni del sito in Chrome consenti «Posizione», poi riprova.' : 'Non riesco a trovare la posizione. Controlla che la geolocalizzazione del tablet sia accesa e riprova.'); },
  {enableHighAccuracy:true, timeout:20000, maximumAge:0});
}
function proponiIndirizzo(via) {
  const dlg = $('#dScelta'), ora = String(R.indirizzo || '').trim(), acc = R.pos.acc;
  dlg.innerHTML = `<div class="cardh">Posizione salvata <span class="sp"></span><button data-chiudi>Chiudi</button></div>
    <p class="hint" style="margin-top:0">Precisione dichiarata: circa ${acc} m.${acc > 100 ? ' <b style="color:var(--warn)">È poco precisa: controlla il punto sulla mappa.</b>' : ''}</p>
    ${via ? `<label class="l" for="posVia">Indirizzo proposto: controllalo e aggiungi il civico se manca</label><input id="posVia" value="${esc(via)}" autocomplete="off">
      ${ora ? `<p class="hint">Ora è scritto: ${esc(ora)}</p>` : ''}<p class="hint">Dati © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></p>`
      : `<p>L'indirizzo non l'ho trovato (serve internet). Il punto è salvato: l'indirizzo puoi scriverlo tu.</p>`}
    <div class="btns" style="display:flex;gap:8px;flex-wrap:wrap">${via ? '<button class="pri" data-posok>Usa questo indirizzo</button>' : ''}<button data-posmappe>Controlla in Google Maps</button></div>`;
  if (!dlg.open) dlg.showModal();
}
// riquadro dell'indirizzo nella pagina del rilievo
function riquadroPos() {
  const p = posOk(R.pos), via = String(R.indirizzo || '').trim();
  return `<button class="luogo" ${p || via ? 'data-mappe' : 'data-pos'}><i>📍</i><span><b>${via ? esc(via) : p ? 'Posizione salvata' : 'Salva la posizione'}</b><small>${p ? `Punto salvato (circa ${+R.pos.acc || 0} m) · apri in Google Maps` : via ? 'Cerca l\'indirizzo in Google Maps' : 'Tocca quando sei sul posto'}</small></span><em>›</em></button>
    ${p || via ? `<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="sm" data-pos>${p ? 'Aggiorna la posizione' : 'Salva la posizione'}</button>${p ? '<button class="sm" data-posvia>Togli la posizione</button>' : ''}</div>` : ''}`;
}

/* ================= menu iniziale e pagina del rilievo ================= */
function renderHome() {
  const a = arcIndex().sort((x, y) => (y.mod || '').localeCompare(x.mod || ''));
  const carta = (id, r, x, etichetta) => `<button class="rcard" data-apri="${id}"><div class="rmini">${r && r.piani[0] ? miniPiano(r.piani.find(p => p.walls.length) || r.piani[0]) : ''}</div><b>${esc(x.nome || 'Senza nome')}</b><span>${esc(x.indirizzo || '')}</span><span>${x.mod ? 'modificato ' + quando(x.mod) : ''}</span>${etichetta}</button>`;
  return `<div class="hbar"><h2>I tuoi rilievi</h2><span class="sp"></span><button id="bImp">Importa</button><button id="bCfg">⚙ Impostazioni</button></div>
    <div class="rgrid"><button class="rcard radd" id="bNew"><i>+</i><span>Nuovo rilievo</span></button>
    ${a.map(x => carta(x.id, x.id === R.id ? R : arcGet(x.id), x, x.unexp ? '<span class="b">da esportare</span>' : '<span class="b g">esportato</span>')).join('')}
    ${!a.length && R.demo ? carta('esempio', R, {nome:'Rilievo di esempio'}, '') : ''}</div>
    <p class="hint">I rilievi restano nella memoria del browser di questo dispositivo. Alla fine di ogni sopralluogo aprilo e premi «Esporta».</p>`;
}
// totali di tutti i piani, calcolati su una copia: il ricalcolo sistema i muri e non deve toccare il rilievo vero
function riepilogo() {
  const vero = R, g = G, w = ui.varcoWarn, t = {int:0, est:0, amb:0, senza:0};
  try { ui.zitto = true; R = JSON.parse(JSON.stringify(vero));
    R.piani.forEach((pl, i) => { R.cur = i; G = null; recompute(); calcoli(pl).forEach(x => { t.amb++; if (!isFinite(x.S)) t.senza++; else if (x.cat === 'E') t.est += x.S; else t.int += x.S; }); }); }
  catch (e) { t.err = true; }
  finally { R = vero; G = g; ui.varcoWarn = w; recompute(); ui.zitto = false; }
  return t;
}
function renderPrj() {
  const t = riepilogo(), cat = [['Foglio', R.fg], ['part.', R.pla], ['sub', R.sub]].filter(x => String(x[1] || '').trim()).map(x => x[0] + ' ' + esc(x[1])).join(' · ');
  return `<div class="prj"><div>
    <div class="card"><div class="cardh">${esc(R.nome || 'Senza nome')} <span class="sp"></span><button class="sm" data-vai="set">✎ Modifica</button></div>
      ${riquadroPos()}<div class="mut" style="font-size:13px;margin-top:8px">Rilievo del ${esc(R.data || '')}${cat ? '<br>' + cat : ''}</div></div>
    <div class="card"><div class="cardh">Totali <span class="sp"></span><button class="sm" data-vai="calc">Vedi tutto</button></div>
      <div class="tot"><div><b>${f2(t.int)} m²</b><span>interni</span></div><div><b>${f2(t.est)} m²</b><span>esterni</span></div><div><b>${R.piani.length}</b><span>${R.piani.length === 1 ? 'piano' : 'piani'}</span></div><div><b>${t.amb}</b><span>${t.amb === 1 ? 'ambiente' : 'ambienti'}</span></div></div>
      ${t.err ? '<p class="hint">Totali non calcolati: apri «Vedi tutto».</p>' : t.senza ? `<p class="hint">${t.senza === 1 ? 'Un ambiente non ha ancora i m²: non è nei totali.' : t.senza + ' ambienti non hanno ancora i m²: non sono nei totali.'}</p>` : ''}</div>
    <div class="card azioni"><button id="bExp">Esporta il pacchetto (zip)</button><button id="bDup" ${R.demo ? 'disabled' : ''}>Duplica</button><button id="bElim" class="bad" ${R.demo ? 'disabled' : ''}>Elimina</button></div>
  </div><div>
    <div class="card"><div class="cardh">Piante <span class="sp"></span><button class="sm" data-ptutti>Vedi tutti (${R.piani.length})</button></div>
      <div class="fila"><button class="piu" data-piu title="Aggiungi piano">+</button>${R.piani.map((p, i) => `<div class="pp"><div class="pwrap"><button class="pcard" data-pdis="${i}">${miniPiano(p)}</button><button class="pdots" data-ppunti="${i}" title="Rinomina o elimina">•••</button></div><div class="pnome">${esc(p.nome)}</div></div>`).join('')}</div></div>
    <div class="card"><div class="cardh">Piani: altezze e solai</div>${pianiImp()}</div>
    <div class="card"><div class="cardh">Sezioni <span class="sp"></span>${(R.sez || []).length ? '<button class="sm" data-sezgo="0">Vedi</button>' : ''}</div>${sezCard()}</div>
    <div class="card" id="pfoto"></div>
    <div class="card"><div class="cardh">File</div><div class="fila"><button class="fcard" id="bScheda"><i>PDF</i><span>Scheda PDF</span></button><button class="fcard" id="bScr"><i>SCR</i><span>Genera script AutoCAD</span></button></div></div>
  </div></div>`;
}
// altezza interna e solaio di calpestio di ogni piano, più la copertura: servono alla sezione (e l'altezza ai volumi)
function altPiano(pl) { const hs = (pl.rooms || []).filter(r => DEST[r.dest] !== 'E').map(r => String(r.H || '').trim()); return String(pl.H || '').trim() || (hs.length && hs.every(h => h === hs[0]) ? hs[0] : ''); }
function pianiImp() { return `<div class="grid">${R.piani.map(p => { const a = altPiano(p), v = (p.rooms || []).some(r => DEST[r.dest] !== 'E' && String(r.H || '').trim() !== a);
    return `<div class="c2"><label class="l"><b>${esc(p.nome)}</b></label></div><div><label class="l">Altezza interna (m)</label><input data-ph="${p.id}" value="${esc(a)}" placeholder="${v ? 'varie' : esc(R.hA)}" inputmode="decimal"></div><div><label class="l">Solaio di calpestio (m)</label><input data-sol="${p.id}" value="${esc(p.sol || '')}" placeholder="0,30" inputmode="decimal"></div>`; }).join('')}
    <div class="c2"><label class="l"><b>Copertura</b>: solaio sopra l'ultimo piano (m)</label><input data-solc="1" value="${esc(R.solC || '')}" placeholder="0,30" inputmode="decimal"></div></div>
  <p class="hint">L'altezza si scrive una volta e vale per tutti gli ambienti del piano (anche quelli nuovi); «varie» = ambienti con altezze diverse: scrivendo un valore diventano tutte uguali. Il solaio di calpestio è quello su cui si cammina in quel piano: il soffitto di un piano è il calpestio del piano sopra. Vuoti: nella sezione 0,30 m in grigio corsivo.</p>`; }
function sezCard() { const n = (R.sez || []).length;
  if (!n) return `<p class="hint" style="margin:0 0 8px">Nessuna sezione. In pianta: Quota ▸ Sezione, tocca due punti.</p><button class="sm" data-sezpianta="1">Disegna una sezione</button>`;
  return `<div class="fila">${R.sez.map((q, i) => { let m = ''; try { const d = sezDati(i); m = d.piani.length ? sezioneSvg(d, true) : ''; } catch (e) { m = ''; } return `<div class="pp"><div class="pwrap"><button class="pcard sezmini" data-sezgo="${i}">${m || '<span class="mut">vuota</span>'}</button></div><div class="pnome">Sezione ${sezNome(i)}–${sezNome(i)}</div></div>`; }).join('')}${n < SEZ_MAX ? '<button class="piu" data-sezpianta="1" title="Aggiungi una sezione">+</button>' : ''}</div>`; }
function prjFoto() {
  const el = $('#pfoto'); if (!el) return;
  const fs = ui.fotoRil === R.id && ui.fotos ? ui.fotos.slice().reverse() : null;
  el.innerHTML = `<div class="cardh">Foto <span class="sp"></span><button class="sm" data-vai="foto">Vedi tutte${fs ? ' (' + fs.length + ')' : ''}</button></div>
    <div class="fila"><button class="piu" data-pfgal title="Aggiungi foto dalla galleria">+</button><button class="sm" style="align-self:center" data-pfcam>📷 Scatta</button>${!fs ? '<span class="mut" style="align-self:center">Carico le foto…</span>' : !fs.length ? '<span class="mut" style="align-self:center">Ancora nessuna foto.</span>' : fs.slice(0, 12).map(f => `<button class="fth" data-foto-id="${f.id}">${f.thumb ? `<img src="${f.thumb}" alt="">` : '<span class="mut">foto</span>'}<span class="fcap">${esc(f.nome || fRoom(f) || new Date(f.data).toLocaleDateString('it-IT'))}</span></button>`).join('')}</div>`;
}
function renderNuovo() {
  return `<div class="prj nuovo"><div>${datiRilievo()}</div>
    <div class="card azioni" style="position:sticky;top:8px"><div class="cardh">Come cominci</div>
      <button class="pri" data-pdis="0">Disegna da zero</button>
      <button data-nfoto="fBgGal">Foto della planimetria: dalla galleria</button><button data-nfoto="fBgCam">Foto della planimetria: scatta</button>
      <button id="bDxf">Importa DXF</button>
      <p class="hint">La foto va sullo sfondo, da portare in scala e ricalcare. Il DXF diventa lo schizzo dei muri: le misure le scrivi sul posto.</p></div></div>`;
}
function apriDisegno(i) { if (i !== R.cur) { R.cur = i; ui.undo = []; ui.redo = []; save(false); } ui.alli = null; ui.fitted = false; vai('pianta'); }
function nuovoRilievo() {
  clearTimeout(tSave); if (!R.demo) arcPut(R);
  const n = blank(); n.id = uid(); n.unexp = true; n.mod = new Date().toISOString(); arcPut(n);
  R = n; ui.mode = 'draw'; ui.newType = 'P'; ui.undo = []; ui.redo = []; ui.fitted = false; ui.fotos = null; vai('nuovo'); ui.nuovo = {id:n.id, firma:firmaRil(R)};
  try { localStorage.setItem('rilievo-corrente', n.id); } catch (e) {}
}
function duplicaRilievo() { clearTimeout(tSave); arcPut(R); const c = JSON.parse(JSON.stringify(R)); c.id = uid(); c.nome = (R.nome || 'Rilievo') + ' (copia)'; c.unexp = true; c.mod = new Date().toISOString(); c.demo = false; arcPut(c); indietro(); toast('Copia creata: «' + c.nome + '».'); }
function eliminaRilievo() {
  if (!confirm('Eliminare definitivamente il rilievo «' + (R.nome || 'senza nome') + '»?' + (R.unexp ? '\n\nATTENZIONE: ha modifiche non esportate, andrebbero perse.' : ''))) return;
  clearTimeout(tSave); arcDel(R.id); const nx = arcIndex()[0]; R = (nx && arcGet(nx.id)) || demo(); ui.undo = []; ui.redo = []; ui.fitted = false; ui.fotos = null; indietro();
}
$('#bBack').onclick = indietro;
$('#main').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || t.disabled) return; const d = t.dataset;
  if (d.apri) { const r = d.apri === 'esempio' || d.apri === R.id ? R : arcGet(d.apri); if (!r) return toast('Rilievo non trovato.'); if (r === R) vai('prj'); else openRilievo(r); }
  else if (d.vai) vai(d.vai);
  else if (d.pdis) apriDisegno(+d.pdis);
  else if ('pos' in d) salvaPosizione();
  else if ('mappe' in d) apriMappe();
  else if ('posvia' in d) { if (confirm('Togliere la posizione salvata da questo rilievo? L\'indirizzo scritto resta.')) { delete R.pos; save(); updExpBadge(); render(); } }
  else if (d.ppunti) apriPiani(false, +d.ppunti);
  else if ('ptutti' in d) apriPiani();
  else if ('piu' in d) apriPiani(true);
  else if ('pfgal' in d) $('#fGal').click();
  else if ('pfcam' in d) $('#fCam').click();
  else if (d.nfoto) $('#' + d.nfoto).click();
  else if (t.id === 'bNew') nuovoRilievo();
  else if (t.id === 'bCfg') vai('cfg');
  else if (t.id === 'bImp') $('#fImp').click();
  else if (t.id === 'bDxf') { ui.dxfDa = 'nuovo'; $('#fDxf').click(); }
  else if (t.id === 'bScheda') stampaScheda();
  else if (t.id === 'bScr') chiediScript();
  else if (t.id === 'bExp') creaPacchetto();
  else if (t.id === 'bDup') duplicaRilievo();
  else if (t.id === 'bElim') eliminaRilievo();
});
// lo script è di un piano solo: con più piani si sceglie quale
function chiediScript() {
  if (R.piani.length < 2) return faiScript();
  const dlg = $('#dScelta');
  dlg.innerHTML = `<div class="cardh">Script AutoCAD: quale piano? <span class="sp"></span><button data-chiudi>Chiudi</button></div><div class="plist">${R.piani.map((p, i) => `<button data-scrp="${i}">${esc(p.nome)}</button>`).join('')}</div>`;
  dlg.showModal();
}
$('#dScelta').addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return;
  if ('posmappe' in t.dataset) { apriMappe(); return; }   // la finestra resta: si controlla e poi si conferma
  const via = 'posok' in t.dataset ? $('#posVia').value.trim() : ''; $('#dScelta').close();
  if (via) { undemo(); R.indirizzo = via; save(); updExpBadge(); render(); }
  if (t.dataset.scrp) { R.cur = +t.dataset.scrp; faiScript(); } });
$('#dPiani').addEventListener('close', () => { if (tab === 'prj') render(); });

/* ================= eventi ================= */
document.addEventListener('pointerdown', () => { ui.downAt = Date.now(); }, true);
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && tab === 'pianta' && !ui.inl && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { const k = e.key.toLowerCase(); if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; } if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); return; } }
  if (e.key === 'Escape' && document.querySelector('.tg.open')) { closeFly(); return; } if (e.key === 'Escape' && ui.apCat && !ui.inl) { panClose(); ui.ghost = null; ui.scGhost = null; updTools(); draw(); return; } if (e.key === 'Escape' && ui.winA) { ui.winA = null; winShow(null); return; } if (e.key === 'Escape' && ui.sel && document.body.classList.contains('full') && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { ui.sel = null; draw(); renderSide(); } });
// pannello a destra: scelta del tipo (porte e finestre in ui.place, scale in ui.placeSc = tipo di scala)
function panPick(k) { if (k.startsWith('sc:')) { ui.placeSc = k.slice(3); ui.place = null; } else { ui.place = k; ui.placeSc = false; } }
// selezione su un layer spento o bloccato: si toglie
function selLayerCheck() { const sl = ui.sel; if (!sl) return; const pl = piano(); let ok = true;
  if (sl.k === 'w') { const w = pl.walls.find(x => x.id === sl.id); ok = !w || lUse(layerOf(w)); } else if (sl.k === 'a') ok = lUse('R'); else if (sl.k === 's') ok = lUse('S');
  else if (sl.k === 'pil') ok = lUse('P'); else if (sl.k === 'n') ok = lUse('H'); else if (sl.k === 'q') ok = lUse('Q'); else if (sl.k === 'ink') { const k = (pl.ink || []).find(x => x.id === sl.id); ok = !k || lUse(inkLay(k)); }
  else if (sl.k === 'm') ok = false; else if (sl.k === 'nord') ok = lUse('O'); else if (sl.k === 'bg') ok = lUse('B');
  if (!ok) { ui.sel = null; ui.selAp = null; ui.stEd = null; } }
function panClose() { ui.alli = null; if (ui.apCat === 'scale') ui.placeSc = false; else if (ui.place && AP_KIND[ui.place]) ui.place = null; ui.apCat = null; }
function panToast() { if (ui.placeSc === 'pil') return; if (ui.placeSc) toast((ui.placeSc === 'lift' ? 'Ascensore' : 'Scala ' + (TIPI_SC[ui.placeSc] || '').toLowerCase()) + ': tocca dentro il vano e trascina; solleva per posarla. Nel pannello a destra scegli un altro tipo.');
  else if (ui.place) toast(apLab(ui.place) + ': appoggia la penna sul muro e trascina; solleva per posarla.' + (AP_KIND[ui.place] && AP_KIND[ui.place].inc ? ' La parte larga va verso la stanza.' : '') + ' Nel pannello a destra scegli un altro tipo.'); }
document.addEventListener('click', e => {
  // pannello Porte / Finestre / Scale
  const cb = e.target.closest('[data-cat]'); if (cb) { const c = cb.dataset.cat; closeFly();
    if (c === 'layer') { if (ui.apCat === 'layer') { ui.apCat = null; ui.alli = null; } else { panClose(); ui.apCat = 'layer'; } ui.ghost = null; ui.scGhost = null; updTools(); draw(); return; }
    if (ui.apCat === c) panClose();
    else { panClose(); ui.apCat = c; ui.placeDim = false; ui.dimA = null; ui.dimHover = null; ui.placeFoto = false; ui.placeNord = false; ui.winArm = false; ui.winA = null; winShow(null);
      const k = (ui.apLast || {})[c] || panItems(c)[0]; panPick(k); }
    ui.ghost = null; ui.scGhost = null; updTools(); draw(); if (ui.apCat) panToast(); return; }
  const lyb = e.target.closest('#appan [data-lyv], #appan [data-lyl], #appan [data-lyall]'); if (lyb) { undemo();
    if (lyb.dataset.lyv) { const id = lyb.dataset.lyv, v = !lOff(id); if (id === 'N') { ui.labels = !v; try { localStorage.setItem('rilievo-etichette', ui.labels ? '1' : '0'); } catch (er) {} } else lSet(id, 'off', v); }
    else if (lyb.dataset.lyl) { const id = lyb.dataset.lyl; lSet(id, 'lk', !lLk(id)); }
    else if (lyb.dataset.lyall === 'on') { LAYS.forEach(([id]) => { if (id === 'N') { ui.labels = true; try { localStorage.setItem('rilievo-etichette', '1'); } catch (er) {} } else lSet(id, 'off', false); }); }
    else LAYS.forEach(([id]) => lSet(id, 'lk', false));
    selLayerCheck(); updTools(); draw(); renderSide(); save(); return; }
  if (e.target.closest('#appan #bAlli')) { if (ui.alli) { ui.alli = null; toast('Allineamento annullato.'); } else { ui.alli = {a:null}; toast('Tocca uno spigolo dei muri di questo piano, poi lo stesso spigolo sulla sagoma.'); } updApPan(); draw(); return; }
  if (e.target.closest('#appan [data-apx]')) { panClose(); ui.ghost = null; ui.scGhost = null; updTools(); draw(); return; }
  const pk = e.target.closest('#appan [data-ap]'); if (pk) { panPick(pk.dataset.ap); (ui.apLast = ui.apLast || {})[ui.apCat] = pk.dataset.ap; ui.ghost = null; updTools(); draw(); panToast(); return; }
  if (e.target.closest('#appan')) return;
  // un altro strumento della barra chiude il pannello
  if (ui.apCat && ui.apCat !== 'layer' && e.target.closest('.tmain')) { panClose(); updApPan(); }
  const fm = e.target.closest('[data-fly]'); if (fm) { const g = fm.closest('.tg');
    if (g.classList.contains('open')) { g.classList.remove('open'); return; }
    closeFly(g);
    if (fm.dataset.auto && !fm.classList.contains('on')) { const last = (ui.flyLast && ui.flyLast[g.dataset.g]) || g.querySelector('.tfly button'); last.click(); }
    g.classList.add('open'); return; }
  const gdb = e.target.closest('[data-guide]'); if (gdb) { if (ui.guide) { closeInline(true); stopGuide(); } else startGuide(); return; }
  const fs = e.target.closest('.tfly button'); if (fs) { closeFly(); if (fs.classList.contains('on')) return; }
  else if (!e.target.closest('.tg')) closeFly();
  const bgb = e.target.closest('[data-bg]'); if (bgb) { ui.bgCal = null; ui.bgMove = false; ui.sel = ui.sel && ui.sel.k === 'bg' ? null : {k:'bg'}; updTools(); draw(); renderSide(); return; }
  if (ui.sel && ui.sel.k === 'bg') { const idb = e.target.id, bg = piano().bg;
    if (idb === 'bBgGal') { $('#fBgGal').click(); return; }
    if (idb === 'bBgCam') { $('#fBgCam').click(); return; }
    if (bg && idb === 'bBgDel') { if (!confirm('Eliminare la planimetria di sfondo di questo piano?')) return; pushUndo(); delete piano().bg; ui.bgCal = null; ui.bgMove = false; save(); draw(); renderSide(); return; }
    if (bg && idb === 'bBgCal') { ui.bgCal = ui.bgCal ? null : {a:null}; ui.bgMove = false; renderSide(); draw(); if (ui.bgCal) toast('Tocca il primo punto di cui conosci la distanza (per esempio l\'estremo di una parete quotata).'); return; }
    if (bg && idb === 'bBgMove') { ui.bgMove = !ui.bgMove; ui.bgCal = null; renderSide(); return; }
    const rr = {bBgL90:-90, bBgR90:90, bBgL:-0.5, bBgR:0.5}[idb]; if (bg && rr) { pushUndo(); undemo(); bgRotate(bg, rr); save(); draw(); renderSide(); return; } }
  const wb = e.target.closest('[data-win]'); if (wb) { ui.winArm = !ui.winArm; ui.winA = null; winShow(null); ui.mode = 'select'; ui.placeDim = false; ui.place = null; ui.placeSc = false; ui.placeFoto = false; ui.placeNord = false; ui.ghost = null; updTools(); draw();
    if (ui.winArm) toast('Rettangolo: tocca il primo angolo e poi quello opposto, anche dentro gli ambienti. Verso destra: solo ciò che sta tutto dentro; verso sinistra: anche ciò che tocca.'); return; }
  const dg = e.target.closest('[data-diag]'); if (dg) { ui.placeDim = ui.placeDim === 'diag' ? false : 'diag'; ui.dimA = null; ui.dimHover = null; ui.place = null; ui.placeSc = false; ui.placeFoto = false; ui.placeNord = false; ui.ghost = null; updTools(); draw();
    if (ui.placeDim) toast('Diagonale: tocca uno spigolo della stanza e poi quello opposto, poi scrivi la misura. Se la stanza è a 90° fa da controllo; se un muro è obliquo lo mette al suo posto.'); return; }
  const dq = e.target.closest('[data-dim]'); if (dq) { ui.placeDim = ui.placeDim === true ? false : true; ui.dimA = null; ui.dimHover = null; ui.place = null; ui.placeSc = false; ui.placeFoto = false; ui.placeNord = false; ui.ghost = null; updTools(); draw();
    if (ui.placeDim) toast('Quota: tocca il filo di partenza e quello di arrivo (facce o spigoli dei muri, spallette dei vani); tenendo premuto vedi dove si aggancia. Poi scrivi la misura.'); return; }
  if (e.target.closest('[data-ap],[data-sc],[data-foto],[data-nord],[data-nt]') && ui.placeDim) { ui.placeDim = false; ui.dimA = null; ui.dimHover = null; }
  const md = e.target.closest('[data-mode]'); if (md) { ui.sezA = null; ui.bgCal = null; ui.bgMove = false; ui.winA = null; ui.winArm = false; ui.placeDim = false; ui.dimA = null; ui.dimHover = null; ui.place = null; ui.placeSc = false; ui.placeNord = false; ui.morePt = null; showMore(); ui.ghost = null; ui.mode = md.dataset.mode; if (md.dataset.tw) ui.newType = md.dataset.tw; if (ui.sel && ui.sel.k === 'bg') ui.sel = null; updTools(); draw(); renderSide();
    if (ui.mode === 'linea') toast('Linea: trascina la penna da dove parti a dove arrivi. Si aggancia a spigoli, estremi e incroci (quadratino blu) e va dritta in orizzontale o in verticale. Poi scrivi la lunghezza.');
    if (ui.mode === 'paral') { ui.parSrc = null; toast('Parallela: tocca la linea da cui partire (es. la linea di terra), poi tocca dal lato dove va e scrivi la distanza. Puoi farne altre dalla stessa linea.'); }
    if (ui.mode === 'taglia') toast('Taglia: tocca il pezzo di linea da togliere; si taglia fino agli incroci con le altre linee.');
    if (ui.mode === 'estendi') toast('Estendi: tocca la linea vicino alla fine da allungare; arriva fino alla prima linea che incontra.');
    if (ui.mode === 'costr') toast('Costruzione: tira le proiezioni dagli spigoli della pianta. Sono tratteggiate, servono solo per agganciarsi e non vanno nello script.');
    return; }
  if (e.target.closest('[data-csvis]')) { lSet('C', 'off', !lOff('C')); updTools(); draw(); save(); toast(R.opt.csHide ? 'Linee di costruzione nascoste.' : 'Linee di costruzione visibili.'); return; }
  const fb = e.target.closest('[data-foto]'); if (fb) { ui.morePt = null; showMore(); ui.placeFoto = !ui.placeFoto; ui.place = null; ui.placeSc = false; ui.ghost = null; updTools(); draw();
    if (ui.placeFoto) toast('Foto: tocca sulla pianta il punto in cui ti trovi; si apre la fotocamera.'); return; }
  const nb = e.target.closest('[data-nord]'); if (nb) { ui.morePt = null; showMore(); ui.placeNord = !ui.placeNord; ui.placeFoto = false; ui.place = null; ui.placeSc = false; updTools(); draw();
    if (ui.placeNord) toast(piano().nord ? 'Tocca il nuovo punto per il simbolo del nord.' : 'Tocca sul foglio dove mettere il simbolo del nord.'); return; }
  if (ui.sel && ui.sel.k === 'nord') { const idn = e.target.id;
    if (idn === 'bNordDel') { pushUndo(); delete piano().nord; ui.sel = null; draw(); renderSide(); save(); return; }
    if (idn === 'bNordL' || idn === 'bNordR') { undemo(); R.nordAng = String(((nordAng() + (idn === 'bNordR' ? 15 : -15)) % 360 + 360) % 360); draw(); renderSide(); save(); return; }
    if (idn === 'bNordBus') { bussola(); return; } }
  const fth = e.target.closest('[data-foto-id]'); if (fth) { openFoto(fth.dataset.fotoId); return; }
  if (e.target.closest('#fview')) {
    const fid = ui.fview && ui.fview.id, f = (ui.fotos || []).find(x => x.id === fid), idv = e.target.id;
    if (idv === 'fvClose') closeFoto();
    else if ((idv === 'fvPrev' || idv === 'fvNext') && f) { const L = fotoOrder(), i = L.findIndex(x => x.id === fid), j = (i + (idv === 'fvNext' ? 1 : -1) + L.length) % L.length; openFoto(L[j].id); }
    else if (idv === 'fvDl' && f) saveBlob(fotoName(f, 1).replace(/_01\./, '_' + f.id + '.'), f.blob);
    else if (idv === 'fvDel' && f && confirm('Eliminare questa foto? Non si potrà recuperare.')) { fDel(f.id).catch(() => {}); ui.fotos = ui.fotos.filter(x => x !== f); save(); closeFoto(); if (tab === 'foto') renderFotoTab(); else if (tab === 'prj') prjFoto(); else draw(); }
    else if (idv === 'fvPlan' && f) { const i = fPiano(f); if (i >= 0) { if (i !== R.cur) { ui.undo = []; ui.redo = []; } R.cur = i; tab = 'pianta'; ui.sel = null; closeFoto(); ui.hlFoto = f.id; render();
      const q = pinPos(piano(), f); if (q) { ui.view.x = q[0] - ui.W / 2 / ui.view.s; ui.view.y = q[1] - ui.H / 2 / ui.view.s; draw(); } setTimeout(() => { if (ui.hlFoto === f.id) { ui.hlFoto = null; if (tab === 'pianta') draw(); } }, 2500); } }
    return; }
  if (e.target.id === 'bMoreFoto') { ui.fotoPt = ui.morePt; $('#fCam').click(); return; }
  if (e.target.id === 'bMoreEnd') { ui.morePt = null; showMore(); return; }
  if (e.target.id === 'bStripCam') { ui.fotoPt = null; $('#fCam').click(); return; }
  if (e.target.id === 'bStripAll') { tab = 'foto'; render(); return; }
  if (e.target.id === 'bFotoCam') { ui.fotoPt = null; $('#fCam').click(); return; }
  if (e.target.id === 'bFotoGal') { ui.fotoPt = null; $('#fGal').click(); return; }
  if (e.target.id === 'bFotoZip') { exportZip(); return; }
  if (e.target.closest('[data-pil]')) { ui.apCat = null; ui.placeSc = ui.placeSc === 'pil' ? false : 'pil'; ui.mode = 'select'; ui.place = null; ui.ghost = null; ui.placeDim = false; ui.placeFoto = false; ui.placeNord = false; ui.winArm = false; ui.sel = null; updTools(); draw(); renderSide();
    if (ui.placeSc) toast('Pilastro: tocca in pianta, trascina e solleva per posarlo.'); return; }
  const scb = e.target.closest('[data-sc]'); if (scb) { ui.placeSc = !ui.placeSc || ui.placeSc === 'pil'; ui.place = null; ui.ghost = null; updTools(); draw();
    if (ui.placeSc) toast('Scala: tocca dentro il vano e trascina; solleva per posarla. Poi con «Seleziona» toccala per tipo e misure.'); return; }
  const ab = e.target.closest('[data-ap]'); if (ab) { ui.placeSc = false; ui.place = ui.place === ab.dataset.ap ? null : ab.dataset.ap; ui.ghost = null; updTools(); draw();
    if (ui.place) toast(apLab(ui.place) + ': appoggia la penna sul muro e trascina; solleva per posarla.' + (ui.place === 'incassata' ? ' La parte larga va verso la stanza.' : '')); return; }
  const nt = e.target.closest('[data-nt]'); if (nt) { ui.newType = nt.dataset.nt; if (ui.mode !== 'draw') ui.mode = 'draw'; updTools(); draw(); return; }
  const fa = e.target.closest('[data-flipap]'); if (fa) { const [id, k] = fa.dataset.flipap.split(':'); ui.selAp = id; flipDoor(k); return; }
  if (e.target.closest('[data-rmink]') && ui.sel && ui.sel.k === 'ink') { const pl = piano(); pushUndo(); pl.ink = (pl.ink || []).filter(k => k.id !== ui.sel.id); ui.sel = null; draw(); renderSide(); save(); return; }
  const ra = e.target.closest('[data-rmsel]'); if (ra && ui.sel && ui.sel.k === 'a') { const w = piano().walls.find(x => x.id === ui.sel.id); if (w) { pushUndo(); w.ap = (w.ap || []).filter(x => x.id !== ui.sel.ap); ui.sel = null; ui.selAp = null; update(true); toast('Vano eliminato.'); } return; }
  const gw = e.target.closest('[data-gowall]'); if (gw && ui.sel && ui.sel.k === 'a') { ui.focusAp = ui.sel.ap; ui.sel = {k:'w', id:ui.sel.id}; ui.selAp = null; draw(); renderSide(); return; }
  const pr = e.target.closest('[data-prio]'); if (pr) { daPriorita(piano(), pr.dataset.prio); return; }
  const sw = e.target.closest('[data-selw]'); if (sw) { ui.sel = {k:'w', id:sw.dataset.selw}; ui.mode = 'select'; updTools(); draw(); renderSide(); return; }
  const id = e.target.id, pl = piano();
  if (id === 'bUndo') return undo();
  if (id === 'bRedo') return redo();
  if (id === 'bDelN') { pushUndo(); pl.notes = (pl.notes || []).filter(n => !(ui.sel && n.id === ui.sel.id)); ui.sel = null; draw(); renderSide(); save(); return; }
  if (id === 'bFit') { fit(); draw(); return; }
  if (id === 'bPamb') return setPamb(!ui.pamb);
  { const g = e.target.closest('[data-sezgo],[data-sezgo2]'); if (g) { ui.sezK = +(g.dataset.sezgo ?? g.dataset.sezgo2); return vai('sez'); }
    if (e.target.closest('[data-sezscr]')) { const d = sezDati(ui.sezK || 0); download(fileBase() + '_Sezione_' + ascii(d.nome.replace(/\u2013/g, '-')).replace(/[^A-Za-z0-9_-]+/g, '-') + '.scr', genScriptSez(d, d.nome), 'text/plain'); return; }
    if (e.target.closest('[data-sezfit]')) { if (ui.sezFit) ui.sezFit(); return; }
    if (e.target.closest('[data-sezt]')) { ui.sezT = sezScuro() ? 'chiaro' : 'scuro'; try { localStorage.setItem('rilievo-stema', ui.sezT); } catch (_) {} const v = $('.sezv'); if (v) v.className = 'sezv ' + ui.sezT; const b = $('#bSezT'); if (b) b.innerHTML = sezTastoT(); return; }
    if (e.target.closest('[data-sezpianta]')) { ui.mode = 'sez'; ui.sezA = null; return vai('pianta'); }
    if (e.target.closest('[data-sezgira]') && ui.sel && ui.sel.k === 'sez') { const q = (R.sez || []).find(x => x.id === ui.sel.id); if (q) { q.v = -q.v; save(); draw(); renderSide(); } return; }
    if (e.target.closest('[data-sezdel]') && ui.sel && ui.sel.k === 'sez') { R.sez = (R.sez || []).filter(x => x.id !== ui.sel.id); ui.sel = null; save(); draw(); renderSide(); return; } }
  if (id === 'bRotL') return rotView(-1);
  if (id === 'bRotR') return rotView(1);
  if (id === 'bRot0') { if (R.vrot) rotView(-R.vrot); return; }
  if (id === 'bDelM') return delMulti();
  const mt = e.target.closest('[data-mtipo]'); if (mt && ui.sel && ui.sel.k === 'm') { pushUndo(); undemo(); ui.sel.w.forEach(wid => { const w = pl.walls.find(x => x.id === wid); if (w) { w.tipo = mt.dataset.mtipo; if (w.tipo !== 'X' && w.tipo !== 'W') w.sp = ''; } }); update(true); toast('Tipo cambiato.'); return; }
  if (id === 'bIncl') { const qd = ui.sel && ui.sel.k === 'q' && (pl.dims || []).find(x => x.id === ui.sel.id); if (!qd) return; if (inclRoom(qd.id) < 0) return toast('Non trovo la stanza della diagonale.');
    closeInline(true); if (ui.mode !== 'select' && ui.mode !== 'pan') ui.mode = 'select'; ui.incl = {did:qd.id}; updTools(); draw(); renderSide(); toast('Tocca in pianta il muro da inclinare.'); return; }
  if (id === 'bInclX') { ui.incl = null; draw(); renderSide(); return; }
  if (id === 'bInclW') { if (ui.incl) { delete ui.incl.wid; delete ui.incl.opts; } draw(); renderSide(); return; }
  if (id === 'bInclOk') { ui.incl = null; draw(); renderSide(); toast('Fatto: il muro resta inclinato.'); return; }
  if (id === 'bInclNo') { const I = ui.incl; if (!I) return; undo(); ui.sel = {k:'q', id:I.did}; ui.incl = {did:I.did, wid:I.wid, opts:I.back}; draw(); renderSide(); toast('Annullato: il muro è tornato dritto e le misure come prima.'); return; }
  { const ie = e.target.closest('[data-incl-e]'); if (ie) return inclApply(ie.dataset.inclE); }
  if (id === 'bFuoriSq') { const qd = ui.sel && ui.sel.k === 'q' && (pl.dims || []).find(x => x.id === ui.sel.id), g = qd && (G.dims || []).find(x => x.d === qd); if (!g) return;
    let cid = G.compAt((g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2); if (cid < 0) return toast('Non trovo la stanza della diagonale.');
    pushUndo(); const r = roomFuoriSquadra(pl, cid); update(true);
    toast(r.ok ? `Stanza fuori squadra: ${r.ok} muri ora sono obliqui, il più lungo resta dritto come riferimento.${r.lost ? ` ${r.lost === 1 ? 'Una parziale dei vani va riscritta' : r.lost + ' parziali dei vani vanno riscritte'} (il lato passava su più muri).` : ''}` : 'Nessun muro da rendere obliquo in questa stanza.'); return; }
  if (id === 'bRiAmb') { const r = ui.sel && ui.sel.k === 'r' && (pl.rooms || []).find(x => x.id === ui.sel.id); if (!r) return; pushUndo(); undemo(); delete r.vuoto; Object.assign(r, {nome:'Ambiente ' + (pl.rooms.filter(x => G.comps[x._c] && G.comps[x._c].room).length + 1), dest:'Camera'}); update(true); renderSide(); return; }
  if (id === 'bDelAmb') { const r = ui.sel && ui.sel.k === 'r' && (pl.rooms || []).find(x => x.id === ui.sel.id); if (!r || !muriSoli(pl, r._c).length) return;
    pushUndo(); undemo(); const prima = Object.entries(pl.fm || {}).filter(([k]) => !G.runs.some(x => x.key === k && x.comp0 === r._c)); eliminaAmbiente(pl, r); ui.sel = null; update(true);
    const perse = prima.filter(([k, v]) => String(v).trim() && !pl.fm[k]).map(x => x[1]);   // lati rimasti ma cambiati: la misura va ripresa, e va detto
    toast('Ambiente eliminato. «Annulla» lo riporta.' + (perse.length ? ' Da rimisurare, lati cambiati: ' + perse.join(' · ') + '.' : '')); return; }
  if (id === 'bDelQ') { pushUndo(); const qid = ui.sel && ui.sel.id; pl.dims = (pl.dims || []).filter(d => d.id !== qid); pl.mord = (pl.mord || []).filter(k => k !== 'q:' + qid); ui.sel = null; update(true); return; }
  if (id === 'bFull') return setFull(!ui.full);
  if (id === 'bPiani') return apriPiani();
  if (id === 'bGrafica') { setPnew(!ui.pnew); $('#bGrafica').outerHTML = tastoGrafica(); draw(); return; }
  if (id === 'bCloseSide') { ui.sel = null; draw(); renderSide(); return; }
  if (id === 'bZoom') { const z = $('#zpan'); z.hidden = !z.hidden; zoomSync(); return; }
  if (ui.sel && ui.sel.k === 'pil' && e.target.id === 'bDelPil') { pushUndo(); undemo(); pl.pil = pl.pil.filter(x => x.id !== ui.sel.id); ui.sel = null; update(true); renderSide(); return; }
  const scs = ui.sel && ui.sel.k === 's' && (pl.stairs || []).find(x => x.id === ui.sel.id);
  if (scs) {
    if (id === 'bDelS') { pushUndo(); pl.stairs = pl.stairs.filter(x => x !== scs); ui.sel = null; update(true); return; }
    if (id === 'bStEd') { if (stEdOn() === scs) { ui.stEd = null; ui.stK = null; } else { ui.stEd = scs.id; ui.stK = null; toast('Modifica gradini: trascina i pallini delle alzate, oppure toccane uno per scrivere le pedate.'); } draw(); renderSide(); return; }
    if (id === 'bStRstAll') { pushUndo(); delete scs.ed; edSync(scs); ui.stK = null; update(true); toast('Gradini tornati alla forma automatica.'); return; }
    if (id === 'bStRst') { pushUndo(); if (scs.ed) { delete scs.ed[ui.stK]; if (!Object.keys(scs.ed).length) delete scs.ed; } edSync(scs); update(true); return; }
    if (id === 'bRotS') { pushUndo(); rotateStair(scs); snapStair(scs); anchorStair(pl, scs, false); R.piani.forEach(pp => (pp.stairs || []).forEach(o => { if (o !== scs && o.link === scs.link) { rotateStair(o); anchorStair(pp, o); } })); update(true); return; }
    if (id === 'bLinkS' || id === 'bLinkAll') {
      const up = scs.dir !== 'scende', vano = ui.copyVano !== false ? vanoWalls(pl, scs) : [];
      const last = up ? (id === 'bLinkAll' ? R.piani.length - 1 : R.cur + 1) : R.cur - 1;
      if (!R.piani[last] || last === R.cur) { toast(up ? 'Aggiungi prima il piano superiore (tasto del piano in basso a sinistra).' : 'Non c\'è un piano inferiore.'); return; }
      const fl = f => ({n:f.n, a:f.a, n1:f.n1});
      let made = 0, nw = 0, prev = scs;
      const step = (ti, dir, vals) => { const tp = R.piani[ti]; let o = (tp.stairs || []).find(x => x.link === scs.link);
        if (o) { if (dir === 'inter' && o.dir === 'scende') { Object.assign(o, {dir:'inter', nA:o.n, aA:o.a, n1A:o.n1, naA:o.na || ''}); made++; } return o; }
        o = Object.assign({}, scs, {id:uid(), dir, anc:null, nA:'', aA:'', n1A:'', naA:''}, vals); { const o1 = orgOf(pl), o0 = orgOf(tp); o.x = r4(num(scs.x) + o1[0] - o0[0]); o.y = r4(num(scs.y) + o1[1] - o0[1]); } if (scs.ed) o.ed = JSON.parse(JSON.stringify(scs.ed)); made++;
        if (vano.length) nw += copyWalls(pl, tp, vano);
        (tp.stairs = tp.stairs || []).push(o); anchorStair(tp, o); return o; };
      if (!up) step(last, 'sale', fl(scs));
      else for (let ti = R.cur + 1; ti <= last; ti++) {
        const top = ti === R.piani.length - 1 || ti === last && id === 'bLinkS';
        // il tratto che arriva qui è quello che parte dal piano sotto; il nuovo tratto che parte riprende quelle misure (piano tipo)
        prev = step(ti, top ? 'scende' : 'inter', top ? fl(prev) : Object.assign(fl(prev), {nA:prev.n, aA:prev.a, n1A:prev.n1, naA:prev.na || ''}));
      }
      save();
      toast(made ? (scs.tipo === 'lift' ? 'Ascensore riportato' : 'Scala riportata') + (made > 1 ? ' su ' + made + ' piani' : ' in «' + R.piani[last].nome + '»') + (nw ? ', con i muri del vano senza misure' : '') + '. Cancella i muri che in un piano non ci sono.' : scs.tipo === 'lift' ? 'L\'ascensore c\'è già.' : 'La scala c\'è già.');
      return; }
  }
  const w = ui.sel && ui.sel.k === 'w' && pl.walls.find(x => x.id === ui.sel.id);
  if (!w) return;
  if (id === 'bClrMis') { pushUndo(); w.mis = ''; update(true); return; }
  if (id === 'bDelW') { pushUndo(); deleteWall(pl, w); ui.sel = null; update(true); return; }
  if (id === 'bMkObl') { pushUndo(); makeObl(pl, w); const lo = makeObl.lost || 0; update(true); renderSide(); toast('Ora il muro è obliquo: diagonali e lunghezze ne decidono l\'inclinazione.' + (lo ? ` ${lo === 1 ? 'Una parziale dei vani va riscritta' : lo + ' parziali dei vani vanno riscritte'} sul muro obliquo (il lato passava su più muri).` : '')); return; }
  if (id === 'bMkStr') { pushUndo(); const lo = makeStraight(pl, w) || 0; update(true); renderSide(); toast('Il muro è tornato dritto.' + (lo ? ' Le parziali dei suoi vani vanno riscritte sul lato dritto.' : '')); return; }
  if (id === 'bAddAp') { pushUndo(); w.ap.push({id:uid(), tipo:'finestra', d:'', l:'', h:'', dav:'', inv:false}); update(true); return; }
  const rm = e.target.closest('[data-rmap]'); if (rm) { pushUndo(); w.ap = w.ap.filter(x => x.id !== rm.dataset.rmap); update(true); }
});
document.addEventListener('focusin', e => { if (e.target.dataset && (e.target.dataset.w || e.target.dataset.r || e.target.dataset.n || e.target.dataset.fac || e.target.dataset.faci || e.target.dataset.run || e.target.dataset.st || e.target.dataset.pi || e.target.dataset.sk || e.target.dataset.q)) pushUndo(); });
document.addEventListener('input', e => {
  const t = e.target, pl = piano();
  if (t.id === 'iNord') { const a = num(t.value); if (isFinite(a)) { undemo(); R.nordAng = String(((a % 360) + 360) % 360).replace('.', ','); draw(); save(); } return; }
  if (t.id === 'fvCap') { const f = ui.fview && (ui.fotos || []).find(x => x.id === ui.fview.id); if (!f) return; f.nome = t.value; save(); clearTimeout(ui.tCap); ui.tCap = setTimeout(() => fPut(f).catch(() => {}), 400); return; }
  if (t.dataset.w) { const w = ui.sel && pl.walls.find(x => x.id === ui.sel.id); if (!w) return; if (t.dataset.w === 'filo') lineOf(pl, w).forEach(x => { x.filo = t.value; }); else setW(w, t.dataset.w, t.type === 'checkbox' ? t.checked : t.value); update(t.hasAttribute('data-re')); }
  else if (t.dataset.r) { const r = (pl.rooms || []).find(x => x.id === ui.sel.id); if (!r) return; undemo();
    if (t.dataset.r === 'pieno') { r.pieno = t.checked; update(true); } else { r[t.dataset.r] = t.value; draw(); save(); } }
  else if (t.dataset.run) { setMeasure(pl, 'r', t.dataset.run, t.value); undemo(); update(false); }
  else if (t.dataset.ink) { const k = ui.sel && ui.sel.k === 'ink' && (pl.ink || []).find(x => x.id === ui.sel.id); if (!k) return; undemo();
    if (t.dataset.ink === 'len') { if (num(t.value) > 0) lnSetLen(k, t.value); else if (!String(t.value).trim()) delete k.v; }
    else if (t.dataset.ink === 'tipo') { delete k.lin; delete k.cs; k[t.value] = true; renderSide(); }
    draw(); save(); }
  else if (t.dataset.q) { const q = ui.sel && ui.sel.k === 'q' && (pl.dims || []).find(x => x.id === ui.sel.id); if (!q) return; setMeasure(pl, 'q', q.id, t.value); undemo(); update(false); const qi = $('#qInfo'); if (qi) qi.innerHTML = qInfo((G.dims || []).find(x => x.d === q)); }
  else if (t.dataset.faci) { setMeasure(pl, 'f', t.dataset.faci, t.value); undemo(); update(false); }
  else if (t.dataset.fac) { if (!pl.facc) pl.facc = {}; if (String(t.value).trim()) pl.facc[t.dataset.fac] = t.value; else delete pl.facc[t.dataset.fac]; undemo(); update(false); }
  else if (t.dataset.sk) { const sc = stEdOn(), v = num(t.value); if (!sc || ui.stK == null || !isFinite(v)) return; undemo();
    const P = stairPrims(sc), r = P.ris.find(x => x.k === ui.stK), e = r && edPed(P, r); if (!e) return; const u = r.u, pr = e.pr, ed = sc.ed = sc.ed || {};
    const A = t.dataset.sk === 'pa' ? [pr.la[0] + u[0] * v, pr.la[1] + u[1] * v] : r.la, B = t.dataset.sk === 'pb' ? [pr.lb[0] + u[0] * v, pr.lb[1] + u[1] * v] : r.lb;
    ed[ui.stK] = [A[0], A[1], B[0], B[1]].map(r4); edSync(sc); update(false); const si = $('#sInfo'); if (si) si.innerHTML = stInfo(sc); }
  else if (t.dataset.pi) { const p = ui.sel && ui.sel.k === 'pil' && (pl.pil || []).find(x => x.id === ui.sel.id); if (!p) return; undemo(); p[t.dataset.pi] = t.value; update(false); if (t.dataset.re !== undefined) renderSide(); }
  else if (t.dataset.st) { const sc = ui.sel && ui.sel.k === 's' && (pl.stairs || []).find(x => x.id === ui.sel.id); if (!sc) return; undemo();
    const f = t.dataset.st; sc[f] = t.type === 'checkbox' ? t.checked : t.value;
    if (f === 'tipo' && sc.ed && Object.keys(sc.ed).length) { delete sc.ed; edSync(sc); ui.stEd = null; ui.stK = null; toast('Cambiato il tipo: i gradini ritoccati sono tornati alla forma automatica (Annulla per riaverli).'); }
    if (SC_SYNC.includes(f)) linkedStairs(sc).forEach(o => { o[f] = sc[f]; });
    const on = di => (R.piani[R.cur + di] && (R.piani[R.cur + di].stairs || []).find(o => o.link === sc.link)) || null;
    if (['n', 'a', 'n1', 'na'].includes(f)) {   // un tratto: parte da un piano e arriva a quello sopra
      if (sc.dir === 'scende') { const d = on(-1); if (d) d[f] = sc[f]; }
      else { const u = on(1); if (u) { if (u.dir === 'inter') u[f + 'A'] = sc[f]; else if (u.dir === 'scende') u[f] = sc[f]; } } }
    if (['nA', 'aA', 'n1A', 'naA'].includes(f)) { const d = on(-1); if (d) d[f.slice(0, -1)] = sc[f]; }
    if (f === 'dir' && sc.dir === 'inter' && !sc.nA) { const d = on(-1); Object.assign(sc, d ? {nA:d.n, aA:d.a, n1A:d.n1, naA:d.na || ''} : {nA:sc.n, aA:sc.a, n1A:sc.n1, naA:sc.na || ''}); }
    if (t.hasAttribute('data-re')) update(true); else { update(false); const si = $('#sInfo'); if (si) si.innerHTML = stInfo(sc);
      const PH = stPh(sc); document.querySelectorAll('#side input[data-st]').forEach(i => { if (PH[i.dataset.st] != null) i.placeholder = PH[i.dataset.st]; });
      const gI = $('#stG'); if (gI && f !== 'g') { const on = num(sc.pianL) > 0; gI.disabled = on; gI.value = on ? f2(stP(sc).gU) : (sc.g || ''); } } }
  else if (t.dataset.n) { const n = (pl.notes || []).find(x => ui.sel && x.id === ui.sel.id); if (!n) return; n.t = t.value; draw(); save(); }
  else if (t.dataset.s) { undemo(); R[t.dataset.s] = t.value; recompute(); save(); updExpBadge(); }
  else if (t.id === 'cVano') { ui.copyVano = t.checked; }
  else if (t.id === 'iBgOp' && pl.bg) { pl.bg.op = +t.value; draw(); save(); }
  else if ((t.id === 'cBgHide' || t.id === 'cBgLock') && pl.bg) { pushUndo(); pl.bg[t.id === 'cBgHide' ? 'hide' : 'lock'] = t.checked; if (pl.bg.lock) { ui.bgMove = false; ui.bgCal = null; } save(); draw(); renderSide(); }
  else if (t.id === 'cLab') { ui.labels = t.checked; try { localStorage.setItem('rilievo-etichette', t.checked ? '1' : '0'); } catch (e) {} draw(); }
  else if (t.dataset.ph) { const pl = R.piani.find(x => x.id === t.dataset.ph); if (pl && (!t.value.trim() || num(t.value) > 0)) { undemo(); pl.H = t.value.trim(); if (pl.H) (pl.rooms || []).forEach(r => { if (DEST[r.dest] !== 'E') r.H = pl.H; }); save(); } }
  else if (t.dataset.solc) { undemo(); R.solC = t.value; save(); }
  else if (t.dataset.sol) { const pl = R.piani.find(x => x.id === t.dataset.sol); if (pl) { undemo(); pl.sol = t.value; save(); } }
  else if (t.dataset.def) setDef(t.dataset.def, t.value);
  else if (t.dataset.defo) setDef(t.dataset.defo, t.checked, true);
  else if (t.dataset.pref === 'tema') { try { localStorage.setItem('rilievo-tema', t.value); } catch (e) {} applicaTema(); }
  else if (t.dataset.pref === 'studio') { try { localStorage.setItem('rilievo-studio', t.value); } catch (e) {} }
  else if (t.dataset.pref === 'pnuova') setPnew(t.checked);
  else if (t.dataset.pref === 'mlib') { ui.mlib = t.checked; try { localStorage.setItem('rilievo-mlib', t.checked ? '1' : '0'); } catch (e) {} if (R) update(true); }
  else if (t.dataset.pref === 'mclassic') { ui.mnew = !t.checked; try { localStorage.setItem('rilievo-mstile', t.checked ? 'classico' : 'nuovo'); } catch (e) {} }
  else if (t.dataset.o) { R.opt[t.dataset.o] = t.checked; save(); }
});
document.addEventListener('change', e => { const sg = e.target.closest && e.target.closest('#appan [data-sag]'); if (!sg) return;
  const pl = piano(); if (sg.value) pl.sagP = sg.value; else delete pl.sagP; ui.alli = null; updApPan(); if (!pl.walls.length) fit(); draw(); save(); });
/* ---- piani: tasto in basso a sinistra (come magicplan); R.piani è in ordine dal basso: scale e sagoma contano sull'ordine ---- */
const LIVELLI = {'Interrato':-2, 'Seminterrato':-1, 'Piano terra':0, 'Piano rialzato':0.5, 'Piano primo':1, 'Piano secondo':2, 'Piano terzo':3, 'Piano quarto':4, 'Piano quinto':5, 'Sottotetto':90, 'Copertura':91};
const PIANI_COMUNI = ['Piano terra', 'Piano primo', 'Piano secondo', 'Piano terzo'];
const livello = n => { const k = Object.keys(LIVELLI).find(k => k.toLowerCase() === String(n).trim().toLowerCase()); return k ? LIVELLI[k] : null; };
function setPnew(v) { ui.pnew = v; try { localStorage.setItem('rilievo-pstile', v ? 'nuova' : 'attuale'); } catch (e) {} }
// scelta rapida della grafica, nella barra (c'è anche a schermo intero): il nome dice quella in uso
function tastoGrafica() { return `<button class="tb sm${ui.pnew ? ' on' : ''}" id="bGrafica" aria-pressed="${ui.pnew}" title="Cambia la grafica della pianta"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 12h16M12 4v8"${ui.pnew ? ' stroke-width="3"' : ''}/></svg><span>${ui.pnew ? 'Mod chiara' : 'Mod scura'}</span></button>`; }
function tastoPiani() { return `<button id="bPiani" title="Piani del rilievo"><svg viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5"/></svg><span>${esc(piano().nome)}</span><svg viewBox="0 0 24 24"><path d="M8 9l4-4 4 4M8 15l4 4 4-4"/></svg></button>`; }
function cambiaPiano(i) { R.cur = i; ui.alli = null; ui.sel = null; ui.undo = []; ui.redo = []; ui.fitted = false; render(); save(); }
// il piano nuovo va sotto il primo piano di livello più alto; con un nome scritto a mano va in cima
function aggiungiPiano(nome) { const L = livello(nome); let i = L === null ? -1 : R.piani.findIndex(p => livello(p.nome) !== null && livello(p.nome) > L); if (i < 0) i = R.piani.length;
  R.piani.splice(i, 0, {id:uid(), nome, ver:0, nodes:[], walls:[], rooms:[]}); cambiaPiano(i); }
function rinominaPiano(i, n) { if (!n) return; R.piani[i].nome = n; render(); save(); }
// sposta il piano di un posto (d = -1 più in basso, +1 più in alto): l'ordine dell'elenco è l'ordine dei livelli (scale riportate, sagoma, sezioni)
function spostaPiano(i, d) { const k = i + d; if (k < 0 || k >= R.piani.length) return; const aperto = piano().id; [R.piani[i], R.piani[k]] = [R.piani[k], R.piani[i]];
  R.cur = R.piani.findIndex(p => p.id === aperto); render(); save(); }
function eliminaPiano(i) { if (R.piani.length < 2) return;
  const pid = R.piani[i].id, aperto = piano().id; (ui.fotos || []).filter(f => f.piano === pid).forEach(f => fDel(f.id).catch(() => {})); ui.fotos = (ui.fotos || []).filter(f => f.piano !== pid);
  R.piani.splice(i, 1); const k = R.piani.findIndex(p => p.id === aperto); if (k < 0) return cambiaPiano(0); R.cur = k; render(); save(); }
function miniPiano(pl) { if (!pl.walls.length) return '<svg viewBox="0 0 10 10"></svg>';
  const x = pl.nodes.map(n => n.x), y = pl.nodes.map(n => n.y), x0 = Math.min(...x) - 0.4, y1 = Math.max(...y) + 0.4;
  return `<svg viewBox="0 0 ${Math.max(...x) + 0.4 - x0} ${y1 - Math.min(...y) + 0.4}">` + pl.walls.map(w => { const a = nd(pl, w.a), b = nd(pl, w.b); return `<line x1="${a.x - x0}" y1="${y1 - a.y}" x2="${b.x - x0}" y2="${y1 - b.y}" stroke="currentColor" stroke-width="${Math.max(thick(w), 0.07)}" stroke-linecap="square" opacity="${w.tipo === 'S' || w.tipo === 'W' ? 0.45 : 1}"/>`; }).join('') + '</svg>'; }
// la domanda sta dentro la finestra: prompt/confirm del browser fanno uscire dallo schermo intero. q = {k:'ren'|'del'|'altro', i}
function domandaPiani(q) { if (!q) return '';
  if (q.k === 'del') return R.piani.length < 2 ? '<div class="msg w">Deve restare almeno un piano.</div>'
    : `<div class="pask"><b>Eliminare il piano «${esc(R.piani[q.i].nome)}» con tutti i suoi muri e le sue foto?</b><button class="bad" data-psi="${q.i}">Elimina</button><button data-pno>Annulla</button></div>`;
  return `<form class="pask"><label class="l" for="pNome">${q.k === 'ren' ? 'Nuovo nome del piano' : 'Nome del nuovo piano'}</label><input id="pNome" value="${q.k === 'ren' ? esc(R.piani[q.i].nome) : ''}" autocomplete="off"><button class="pri">OK</button><button type="button" data-pno>Annulla</button></form>`; }
// elenco = nomi del piano da aggiungere; altrimenti le miniature (menu = piano con i tre puntini aperti)
function apriPiani(elenco, menu, q) { closeInline(true); const dlg = $('#dPiani'), n = R.piani.length;
  const testa = t => `<div class="cardh">${t} <span class="sp"></span><button data-pchiudi>Chiudi</button></div>`;
  if (elenco) { const usati = R.piani.map(p => p.nome.trim().toLowerCase()), voci = l => l.filter(v => !usati.includes(v.toLowerCase())).map(v => `<button data-pnome="${v}">${v}</button>`).join('');
    const comuni = voci(PIANI_COMUNI);
    dlg.innerHTML = testa('Aggiungi piano') + domandaPiani(q) + (comuni ? `<h3>Più usati</h3><div class="plist">${comuni}</div>` : '') + `<h3>Altri piani</h3><div class="plist">${voci(Object.keys(LIVELLI).filter(v => !PIANI_COMUNI.includes(v)))}<button data-paltro>Altro nome…</button></div><h3>Da un file</h3><div class="plist"><button data-pdxf>Piano da un DXF…</button></div>`;
  } else dlg.innerHTML = testa(`Tutti i piani <small>${n} ${n === 1 ? 'piano' : 'piani'}</small>`) + domandaPiani(q) + `<div class="pgrid"><div><button class="pcard padd" data-padd>+</button><div class="pnome">Aggiungi piano</div></div>`
    + R.piani.map((p, i) => `<div><div class="pwrap"><button class="pcard${i === R.cur ? ' cur' : ''}" data-pvai="${i}">${miniPiano(p)}</button><button class="pdots" data-pmenu="${i}" title="Rinomina o elimina">•••</button>${menu === i ? `<div class="pmenu"><button data-pren="${i}">Rinomina</button>${i < n - 1 ? `<button data-pmuovi="${i}:1">⬆ Sposta più in alto</button>` : ''}${i > 0 ? `<button data-pmuovi="${i}:-1">⬇ Sposta più in basso</button>` : ''}<button class="bad" data-pdel="${i}">Elimina</button></div>` : ''}</div><div class="pnome">${esc(p.nome)}</div></div>`).join('') + '</div>' + (n > 1 ? '<p class="hint">Con i tre puntini si sposta un piano più in alto o più in basso. L\'ordine decide i livelli: il primo è il più basso (vale per scale riportate, sagoma e sezioni).</p>' : '');
  ui.pmenu = menu; ui.pask = q; if (!dlg.open) dlg.showModal(); const c = $('#pNome'); if (c) { c.focus(); c.select(); } }
$('#dPiani').addEventListener('submit', e => { e.preventDefault(); const q = ui.pask, n = $('#pNome').value.trim(); if (!q || !n) return;
  if (q.k === 'ren') { rinominaPiano(q.i, n); apriPiani(); } else { const daPrj = tab === 'prj'; $('#dPiani').close(); aggiungiPiano(n); if (daPrj) apriDisegno(R.cur); } });
$('#dPiani').addEventListener('click', e => { const dlg = $('#dPiani'), t = e.target.closest('button'); e.stopPropagation();
  if (!t) { if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); } return; }   // tocco fuori: chiude
  const d = t.dataset;
  if ('pchiudi' in d) dlg.close();
  else if ('padd' in d) apriPiani(true);
  else if ('pdxf' in d) { dlg.close(); ui.dxfDa = 'piano'; $('#fDxf').click(); }
  else if (d.pvai) { dlg.close(); if (tab === 'prj') apriDisegno(+d.pvai); else if (+d.pvai !== R.cur) cambiaPiano(+d.pvai); }
  else if (d.pmenu) apriPiani(false, ui.pmenu === +d.pmenu ? undefined : +d.pmenu);
  else if (d.pmuovi) { const [i, s] = d.pmuovi.split(':').map(Number); spostaPiano(i, s); apriPiani(false, i + s); }
  else if (d.pren) apriPiani(false, undefined, {k:'ren', i:+d.pren});
  else if (d.pdel) apriPiani(false, undefined, {k:'del', i:+d.pdel});
  else if (d.psi) { eliminaPiano(+d.psi); apriPiani(); }
  else if ('pno' in d) apriPiani(ui.pask && ui.pask.k === 'altro');
  else if (d.pnome) { const daPrj = tab === 'prj'; dlg.close(); aggiungiPiano(d.pnome); if (daPrj) apriDisegno(R.cur); }
  else if ('paltro' in d) apriPiani(true, undefined, {k:'altro'}); });
/* ---- scheda del rilievo: pagine A4 (dati della pratica, una pianta per piano) da salvare in PDF con «Stampa» ---- */
function schedaPiante() {   // disegna ogni piano su un foglio fisso, senza selezioni, senza rotazione e senza griglia
  const keep = {cur:R.cur, vrot:R.vrot, sel:ui.sel, view:ui.view, tab}, PW = 1000, PH = 1150, out = [];
  ui.perScheda = true;
  if (tab !== 'pianta') { tab = 'pianta'; render(); }
  const svg = $('#svg');
  ui.perScheda = true;
  try {
    R.piani.forEach((pl, i) => {
      R.cur = i; R.vrot = 0; ui.sel = null; recompute();
      ui.Wr = ui.W = PW; ui.Hr = ui.H = PH; svg.setAttribute('width', PW); svg.setAttribute('height', PH); svg.setAttribute('viewBox', `0 0 ${PW} ${PH}`);
      fit(); draw();
      const vuoto = !pl.walls.length && !(pl.notes || []).length && !(pl.stairs || []).length && !(pl.pil || []).length;
      out.push({nome:pl.nome, vuoto, tab:schedaTab(pl), svg:`<svg viewBox="0 0 ${PW} ${PH}" width="${PW}" height="${PH}">${svg.innerHTML.replace(/ id="[^"]*"/g, '')}</svg>`});
    });
  } finally {
    ui.perScheda = false; R.cur = keep.cur; R.vrot = keep.vrot; ui.sel = keep.sel; ui.view = keep.view; tab = keep.tab; render();
  }
  return out;
}
function schedaTab(pl) {   // ambienti, porte e finestre e note del piano aperto (G è già calcolato)
  const nomeC = c => { if (!(c >= 0)) return 'esterno'; const r = (pl.rooms || []).find(x => x._c === c); return r ? r.nome || 'ambiente senza nome' : 'esterno'; };
  const ok = v => v === null ? '—' : v ? 'ok' : 'no';
  const rows = calcoli(pl);
  let h = '';
  if (rows.length) h += `<h2>Ambienti</h2><table><thead><tr><th>Ambiente</th><th>Destinazione</th><th class="n">Sup. netta (m²)</th><th class="n">Perimetro (m)</th><th class="n">Altezza (m)</th><th class="n">Volume (m³)</th><th class="n">Sup. finestrata (m²)</th><th class="n">Rapporto</th><th>RAI</th><th>Alt.</th></tr></thead><tbody>`
    + rows.map(r => `<tr><td>${esc(r.r.nome)}</td><td>${esc(r.r.dest)}</td><td class="n">${f2(r.S)}</td><td class="n">${f2(r.per)}</td><td class="n">${f2(r.H)}</td><td class="n">${f2(r.V)}</td><td class="n">${f2(r.Af)}</td><td class="n">${isFinite(r.ratio) ? '1/' + r.ratio.toFixed(1).replace('.', ',') : '—'}</td><td>${ok(r.raiOk)}</td><td>${ok(r.hOk)}</td></tr>`).join('')
    + `<tr><td colspan="2"><b>Totale piano</b></td><td class="n"><b>${f2(rows.reduce((t, r) => t + (isFinite(r.S) ? r.S : 0), 0))}</b></td><td></td><td></td><td class="n"><b>${f2(rows.reduce((t, r) => t + (isFinite(r.V) ? r.V : 0), 0))}</b></td><td colspan="4"></td></tr></tbody></table>`;
  const ops = (G.ops || []).map(o => ({o, tra:[...new Set((o.cs || []).map(nomeC))].sort((x, y) => (x === 'esterno') - (y === 'esterno')).join(' / ')})).sort((a, b) => a.tra.localeCompare(b.tra, 'it'));
  if (ops.length) h += `<h2>Porte e finestre</h2><table><thead><tr><th>Tra</th><th>Tipo</th><th class="n">Larghezza (m)</th><th class="n">Altezza (m)</th><th class="n">Davanzale (m)</th></tr></thead><tbody>`
    + ops.map(({o, tra}) => `<tr><td>${esc(tra)}</td><td>${esc(TIPI_AP[o.ap.tipo] || o.ap.tipo || '')}</td><td class="n">${String(o.ap.l || '').trim() ? f2(num(o.ap.l)) : 'da misurare'}</td><td class="n">${f2(num(o.ap.h))}</td><td class="n">${f2(num(o.ap.dav))}</td></tr>`).join('') + '</tbody></table>';
  const nt = (pl.notes || []).filter(n => String(n.t || '').trim());
  if (nt.length) h += `<h2>Note</h2><table><tbody>${nt.map(n => `<tr><td style="white-space:pre-line">${esc(n.t)}</td></tr>`).join('')}</tbody></table>`;
  return h;
}
async function schedaFoto(f) {   // foto ridotta a 1400 px per la stampa (la miniatura è troppo piccola, l'originale troppo pesante)
  if (!f.blob) return f.thumb || '';
  const url = URL.createObjectURL(f.blob);
  try { const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.8); }
  catch (e) { return f.thumb || ''; } finally { URL.revokeObjectURL(url); }
}
async function schedaHTML() {
  const d = /^(\d{4})-(\d\d)-(\d\d)$/.exec(R.data || ''), data = d ? `${d[3]}/${d[2]}/${d[1]}` : (R.data || '');
  const tit = `<div class="sti"><b>Scheda di rilievo</b>${esc(R.nome || '')}${R.nome ? '<br>' : ''}rilievo del ${esc(data)}</div>`;
  const head = `<div class="shd"><div class="sst">${esc(studioTxt())}</div>${tit}</div>`;
  const riga = (l, v) => `<tr><td>${l}</td><td>${esc(v || '') || '—'}</td></tr>`;
  const piante = schedaPiante().filter(p => !p.vuoto);
  const dati = `<h2>Dati della pratica</h2><table>${riga('Nome / cliente', R.nome)}${riga('Indirizzo', R.indirizzo)}${riga('Data del rilievo', data)}
    ${riga('Foglio', R.fg)}${riga('Particella', R.pla)}${riga('Subalterno', R.sub)}${riga('Piani rilevati', R.piani.map(p => p.nome).join(', '))}</table>`;
  const pag = (p, i) => `<div class="spg">${head}${i === 0 ? dati : ''}<h2>Pianta — ${esc(p.nome)}</h2><div class="spl">${p.svg}</div>
    <div class="snote">Schizzo di rilievo, non in scala: valgono le misure scritte (in metri).</div></div>`
    + (p.tab ? `<div class="stab">${head}<h2 style="font-size:13pt">${esc(p.nome)}</h2>${p.tab}</div>` : '');
  let sez = ''; if ((R.sez || []).length) { recompute(); (R.sez || []).forEach((q, i) => { try { const d = sezDati(i); if (!d.piani.length) return; const sv = sezioneSvg(d).replace(' id="sezsvg"', '').replace(/<text[^>]*>Sezione [^<]*<\/text>/, '').replace('<svg ', `<svg width="${d.vb.w}" height="${d.vb.h}" `);
    sez += `<div class="spg">${head}<h2>Sezione ${esc(d.nome)}</h2><div class="spl">${sv}</div><div class="snote">Misure in metri; in corsivo grigio, con asterisco, le quote proposte e non ancora misurate.</div></div>`; } catch (e) {} }); }
  // foto: numerate per piano come i segnaposto in pianta, quattro per pagina
  const fs = [];
  R.piani.forEach(pl => { (ui.fotos || []).filter(f => f.piano === pl.id).forEach((f, i) => fs.push({f, cap:`${i + 1} · ${pl.nome}${fRoom(f) ? ' · ' + fRoom(f) : ''}${f.nome ? ' — ' + f.nome : ''}`})); });
  const fig = []; for (const x of fs) fig.push(`<figure><img src="${await schedaFoto(x.f)}" alt=""><figcaption>${esc(x.cap)}</figcaption></figure>`);
  let foto = ''; for (let i = 0; i < fig.length; i += 4) foto += `<div class="spg">${head}<h2>Foto${i ? ' (segue)' : ''}</h2><div class="sfg">${fig.slice(i, i + 4).join('')}</div></div>`;
  return (piante.length ? piante.map(pag).join('') : `<div class="spg">${head}${dati}<p>Nessun piano disegnato.</p></div>`) + sez + foto;
}
async function stampaScheda() {
  const b = $('#bScheda') || {}; if (b.disabled) return; b.disabled = true; b.innerHTML = '<span>Preparo la scheda…</span>';
  try {
    await loadFotos(true);   // le foto servono anche ai segnaposto in pianta
    let el = $('#scheda'); if (!el) { el = document.createElement('div'); el.id = 'scheda'; document.body.appendChild(el); }
    el.innerHTML = await schedaHTML();
    await Promise.all([...el.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    window.addEventListener('afterprint', () => { el.innerHTML = ''; }, {once:true});
    window.print();
  } catch (e) { toast('Non riesco a preparare la scheda: ' + (e && e.message || e)); }
  finally { b.disabled = false; b.innerHTML = '<i>PDF</i><span>Scheda PDF</span>'; }
}
const onFoto = async e => { const fs = [...e.target.files]; e.target.value = ''; const pt = ui.fotoPt; ui.fotoPt = null; if (!fs.length) return;
  const n = await addFotos(fs, pt);
  if (tab === 'pianta') { draw(); if (n && pt) { ui.morePt = pt; showMore(); } else if (n) toast(n === 1 ? 'Foto salvata.' : n + ' foto salvate.'); } else if (tab === 'foto') renderFotoTab(); else if (tab === 'prj') prjFoto(); };
$('#fCam').onchange = onFoto; $('#fGal').onchange = onFoto;
$('#fBgGal').onchange = $('#fBgCam').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (tab !== 'pianta') { ui.fitted = false; vai('pianta'); } bgLoad(f); };
$('#fImp').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const zip = /\.zip$/i.test(f.name) || /zip/.test(f.type); if (zip) velo('Apro il pacchetto…');
    const p = zip ? await apriPacchetto(f) : null, d = p ? p.d : JSON.parse(await f.text()); velo(null);
    if (!Array.isArray(d.piani) || !d.piani.length || !d.piani.every(x => x && Array.isArray(x.walls) && Array.isArray(x.nodes))) throw new Error('non è un rilievo di questa app (o un piano è incompleto)');
    const n = Object.assign(blank(), d); n.opt = Object.assign(blank().opt, d.opt || {}); n.cur = 0; n.demo = false;
    if (!n.id || arcIndex().some(x => x.id === n.id)) { if (n.id && !confirm('«' + (d.nome || f.name) + '» è già nel menu. Aggiungerlo come copia?\n(Annulla per non importarlo)')) return; n.id = uid(); }
    if (p) { velo('Copio foto e sfondi…'); try { await salvaAllegati(p, n); } catch (err) { await fDelRil(n.id); throw err; } velo(null); }
    n.unexp = false; n.mod = new Date().toISOString(); if (!arcPut(n)) return; ui.fotos = null; openRilievo(n); toast(p ? `Pacchetto importato: ${p.foto.length} foto.` : 'Rilievo importato (il file .json non contiene foto e sfondi).'); }
  catch (err) { velo(null); alert('File non valido: ' + err.message); }
};
function faiScript() {
  recompute(); const pl = piano();
  if (!pl.walls.length) { alert('Nessun muro in questo piano.'); return; }
  const avv = [...G.errs.map(x => x.t), ...(nonTorna() ? ['Ci sono misure che non tornano (vedi Controlli).'] : [])];
  if (avv.length && !confirm('Attenzione:\n\n- ' + avv.join('\n- ') + '\n\nGenerare lo script lo stesso?')) return;
  pl.ver = (pl.ver || 0) + 1;
  download(fileBase() + '_' + ascii(pl.nome).replace(/[^A-Za-z0-9_-]+/g, '_') + '_v' + pl.ver + '.scr', genScript(pl), 'text/plain');
  save();
}

/* ================= Importa DXF — tappa 1: muri e tramezzi =================
   Il DXF fa solo da schizzo: nasce un rilievo nuovo con i muri al loro posto e le caselle «mis» vuote (le misure le scrive Simone sul posto).
   Tappa 2: porte, finestre e varchi. Tappa 3: scale dritte dai gradini in fila; balconi e pergolato (fuori dalla casa) entrano come muri marcati w.fu. */
const DXF_GR = [['P', 'Muri perimetrali'], ['T', 'Tramezzi e scale'], ['F', 'Infissi e ringhiere'], ['-', 'Ignora']];
const DXF_COL = {1:'#e02020', 2:'#d6a800', 3:'#1fa84a', 4:'#14b8c8', 5:'#2a55e0', 6:'#c030c0', 7:'#222222', 8:'#808080', 9:'#b0b0b0'};
// legge un DXF di testo: layer (nome, colore, spento) e segmenti di LINE, LWPOLYLINE, POLYLINE; i blocchi (INSERT) si contano e basta
function dxfParse(txt) {
  const L = txt.split(/\r?\n/), layers = {}, main = {segs:[], arcs:[], ins:[]}, blocks = {}, info = {insert:0, archi:0}, texts = [];
  let sec = '', e = null, poly = null, blk = null;
  const lay = n => layers[n] || (layers[n] = {col:7, off:false, n:0});
  const tgt = () => sec === 'BLOCKS' ? (blk && blocks[blk]) : main;
  const addPts = (pts, closed, l) => { const T = tgt(); if (!T) return; if (T === main) lay(l).n++; const u = !closed && pts.length === 4 ? pts : null; for (let i = 0; i + 1 < pts.length; i++) T.segs.push({l, a:pts[i], b:pts[i + 1], u}); if (closed && pts.length > 2) T.segs.push({l, a:pts[pts.length - 1], b:pts[0]}); };
  const flush = () => { if (!e) return;
    if (e.t === 'LAYER' && sec === 'TABLES') { const o = lay(e.name || '0'); o.col = Math.abs(e.col || 7); o.off = (e.col || 0) < 0 || !!(e.fl & 1); }
    else if (sec === 'BLOCKS' && e.t === 'BLOCK') { blk = e.name; blocks[blk] = {segs:[], arcs:[], ins:[], base:[e.v[10] || 0, e.v[20] || 0]}; }
    else if (sec === 'BLOCKS' && e.t === 'ENDBLK') blk = null;
    else if (sec === 'ENTITIES' || (sec === 'BLOCKS' && blk)) {
      const T = tgt();
      if (e.t === 'LINE') { if (e.v[10] !== undefined && e.v[11] !== undefined) addPts([[e.v[10], e.v[20] || 0], [e.v[11], e.v[21] || 0]], false, e.layer); }
      else if (e.t === 'LWPOLYLINE') addPts(e.pts, !!(e.fl & 1), e.layer);
      else if (e.t === 'POLYLINE') poly = {pts:[], closed:!!(e.fl & 1), l:e.layer};
      else if (e.t === 'VERTEX') { if (poly && e.v[10] !== undefined && !(e.fl & 16)) poly.pts.push([e.v[10], e.v[20] || 0]); }
      else if (e.t === 'SEQEND') { if (poly) addPts(poly.pts, poly.closed, poly.l); poly = null; }
      else if (e.t === 'ARC') { if (e.v[10] !== undefined && e.v[40] > 0) { T.arcs.push({l:e.layer, c:[e.v[10], e.v[20] || 0], r:e.v[40], s:e.v[50] || 0, f:e.v[51] === undefined ? 360 : e.v[51]}); info.archi++; } }
      else if ((e.t === 'TEXT' || e.t === 'MTEXT') && sec === 'ENTITIES') { const s = (e.s || '').replace(/\\[A-Za-z][^;\\]*;|\\P/g, ' ').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim(); if (s && e.v[10] !== undefined) texts.push({s, p:[e.v[10], e.v[20] || 0]}); }
      else if (e.t === 'INSERT') { if (T === main) info.insert++; if (e.v[10] !== undefined) T.ins.push({l:e.layer, name:e.name, p:[e.v[10], e.v[20] || 0], sx:e.v[41] === undefined ? 1 : e.v[41], sy:e.v[42] === undefined ? (e.v[41] === undefined ? 1 : e.v[41]) : e.v[42], rot:e.v[50] || 0}); }
    }
    e = null; };
  for (let k = 0; k + 1 < L.length; k += 2) {
    const c = parseInt(L[k], 10), v = L[k + 1].trim();
    if (c === 0) { flush(); if (v === 'SECTION') e = {t:'SECTION'}; else if (v === 'ENDSEC') sec = ''; else if (v === 'EOF') break; else e = {t:v, layer:'0', v:{}, pts:[], fl:0}; continue; }
    if (!e) continue;
    if (e.t === 'SECTION') { if (c === 2) sec = v; continue; }
    if (c === 8) e.layer = v; else if (c === 2) e.name = v; else if (c === 62) e.col = parseInt(v, 10); else if (c === 70) e.fl = parseInt(v, 10) || 0;
    else if (c === 42) { if (e.t === 'INSERT') e.v[42] = parseFloat(v); else if (parseFloat(v)) { info.archi++; if (sec === 'ENTITIES' && (e.t === 'LWPOLYLINE' || e.t === 'VERTEX')) lay(e.layer).cv = (lay(e.layer).cv || 0) + 1; } }   // cv: tratti curvi (bulge) di polilinee: letti come rette
    else if ((c === 1 || c === 3) && (e.t === 'TEXT' || e.t === 'MTEXT')) e.s = (e.s || '') + v;
    else if (c === 40 || c === 41 || c === 50 || c === 51) e.v[c] = parseFloat(v);
    else if (c === 10 || c === 20 || c === 11 || c === 21) { const x = parseFloat(v); if (e.t === 'LWPOLYLINE') { if (c === 10) e.pts.push([x, 0]); else if (c === 20 && e.pts.length) e.pts[e.pts.length - 1][1] = x; } else e.v[c] = x; }
  }
  flush();
  // i blocchi inseriti si aprono nel disegno (anche uno dentro l'altro, una volta); le entità del blocco sul layer 0 prendono il layer dell'inserimento
  const segs = main.segs.slice(), arcs = main.arcs.slice();
  const open = (ins, M, depth) => ins.forEach(I => { const B = blocks[I.name]; if (!B) return;
    const at = q => { const x = (q[0] - B.base[0]) * I.sx, y = (q[1] - B.base[1]) * I.sy, ux = x * Math.cos(I.rot * Math.PI / 180) - y * Math.sin(I.rot * Math.PI / 180), uy = x * Math.sin(I.rot * Math.PI / 180) + y * Math.cos(I.rot * Math.PI / 180);
      return M.f([ux + I.p[0], uy + I.p[1]]); };
    const lyr = l => l === '0' ? I.l : l;
    B.segs.forEach(g => segs.push({l:lyr(g.l), a:at(g.a), b:at(g.b)}));
    B.arcs.forEach(g => { const c = at(g.c), r = g.r * Math.abs(I.sx) * M.k, mir = I.sx * I.sy < 0, rot = I.rot + M.rot; let s0 = g.s, f0 = g.f; if (mir) { const t = 180 - f0; f0 = 180 - s0; s0 = t; }
      arcs.push({l:lyr(g.l), c, r, s:s0 + rot, f:f0 + rot}); });
    if (depth < 1) open(B.ins, {rot:I.rot + M.rot, k:Math.abs(I.sx) * M.k, f:at}, depth + 1); });
  open(main.ins, {rot:0, k:1, f:q => q}, 0);
  return {layers, segs, arcs, info, texts};
}
function dxfBox(segs) { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  segs.forEach(s => [s.a, s.b].forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }));
  return segs.length ? {x0, y0, x1, y1, w:x1 - x0, h:y1 - y0} : {x0:0, y0:0, x1:0, y1:0, w:0, h:0}; }
// l'unità scritta nel file non è affidabile: si propone quella che dà una casa tra 3 e 60 m (la più grande, se ce ne sono più d'una)
function dxfUnita(box) { const o = [['m', 1], ['cm', 0.01], ['mm', 0.001]].map(([k, f]) => ({k, f, w:box.w * f, h:box.h * f, ok:Math.max(box.w, box.h) * f >= 3 && Math.max(box.w, box.h) * f <= 60}));
  return {opts:o, sug:(o.find(u => u.ok) || o[0]).f}; }
// proposta per un layer: prima i nomi dello studio, poi i nomi più comuni (infissi, scale, quote e simili da ignorare), poi il colore; un layer spento si ignora
function dxfGrp(name, col, off) { const n = name.toUpperCase(), w = k => new RegExp('(^|[^A-Z])(' + k + ')').test(n);
  if (/MURI_PERIM/.test(n)) return 'P'; if (/MURI_INT/.test(n)) return 'T'; if (/INFISSI/.test(n)) return 'F';
  if (off || n === '0' || n === 'DEFPOINTS') return '-';
  if (w('QUOT|DIM|TEST[IO]?|TEXT|ARRED|FURN|HATCH|TRATT|CARTIG|CORNIC|FRAME|BORDER|TITLE|GRIGLIA|GRID|ASSI|AXIS|VIEWPORT|PRATO|GRASS|VERDE')) return '-';
  if (w('PORT[AE]|FINESTR|SERRAM|DOOR|WINDOW|GLAZ')) return 'F';
  if (w('SCAL[AE]|STAIR')) return 'T';
  return col === 7 ? 'P' : col === 2 ? 'T' : col === 1 ? 'F' : '-'; }
// le scelte ricordate sono solo quelle cambiate a mano (chiave nuova: le vecchie conservavano anche le proposte sbagliate di prima)
const dxfSaved = () => { try { return JSON.parse(localStorage.getItem('rilievo-dxf-layer2') || '{}') || {}; } catch (e) { return {}; } };
const dxfProposta = layers => { const sv = dxfSaved(), g = {}; Object.keys(layers).forEach(n => { g[n] = ['P', 'T', 'F', '-'].includes(sv[n]) ? sv[n] : dxfGrp(n, layers[n].col, layers[n].off); }); return g; };

// intervalli liberi lungo una retta
const ivCut = (L, lo, hi) => L.map(([a, b]) => [Math.max(a, lo), Math.min(b, hi)]).filter(([a, b]) => b - a > 0.04);
const ivSub = (L, lo, hi) => { const o = []; L.forEach(([a, b]) => { if (hi <= a || lo >= b) o.push([a, b]); else { if (lo > a) o.push([a, lo]); if (hi < b) o.push([hi, b]); } }); return o; };
const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
// ricucitura: le estremità dei muri si portano sulla linea di mezzo del muro che incontrano (spigoli, incroci a T)
function dxfRicuci(list) {
  const hit = (w, k, V) => { const E = k ? w.q : w.p, d = [w.q[0] - w.p[0], w.q[1] - w.p[1]], Lw = Math.hypot(d[0], d[1]); if (!(Lw > 1e-6)) return null; d[0] /= Lw; d[1] /= Lw; if (!k) { d[0] = -d[0]; d[1] = -d[1]; }
    const e = [V.q[0] - V.p[0], V.q[1] - V.p[1]], Lv = Math.hypot(e[0], e[1]); if (!(Lv > 1e-6)) return null; e[0] /= Lv; e[1] /= Lv; const cr = cross2(d, e), sn = Math.abs(cr); if (sn < 0.17) return null;
    const r = [V.p[0] - E[0], V.p[1] - E[1]], lam = cross2(r, e) / cr, mu = cross2(r, d) / cr, ext = w.th / 2 / sn + 0.08;
    if (Math.abs(lam) > V.th / 2 / sn + 0.08 || mu < -ext || mu > Lv + ext) return null;
    return {x:[E[0] + d[0] * lam, E[1] + d[1] * lam], dist:Math.abs(lam)}; };
  const best = (w, k, pool) => { let b = null; pool.forEach(V => { if (V === w || (w.g === 'P' && V.g !== 'P')) return; const h = hit(w, k, V); if (h && (!b || h.dist < b.dist)) b = h; }); return b; };
  const set = (w, k, x) => { if (k) w.q = x; else w.p = x; };
  const ort = list.filter(w => !w.obl), obl = list.filter(w => w.obl), mv = [], moved = new Set(), nodes = [];
  ort.forEach(w => [0, 1].forEach(k => { const b = best(w, k, ort); if (b) mv.push([w, k, b.x]); }));
  mv.forEach(([w, k, x]) => { set(w, k, x); moved.add(w.id + ':' + k); });
  ort.forEach(w => nodes.push(w.p, w.q));
  obl.forEach(w => [0, 1].forEach(k => { const E = k ? w.q : w.p; let n = null, bd = 0.05; nodes.forEach(p => { const dd = Math.hypot(p[0] - E[0], p[1] - E[1]); if (dd < bd) { bd = dd; n = p; } });
    const x = n || (best(w, k, list) || {}).x; if (x) set(w, k, x); nodes.push(k ? w.q : w.p); }));
  ort.forEach(w => [0, 1].forEach(k => { if (moved.has(w.id + ':' + k)) return; const b = best(w, k, obl); if (b) set(w, k, b.x); }));
}
// riconosce i muri: coppie di linee parallele a 0,05–0,60 m che si sovrappongono; il muro è la linea di mezzo
function dxfMuri(segs, grp, f, arcs) {
  const Pn = P_(), Tn = T_(), TOLS = 0.035, res = {muri:[], sole:[], gradini:[], fuori:[]};
  // scalini d'ingresso: due o più «U» di tratti aperte verso lo stesso lato, una dentro l'altra a 0,15–0,40 m su tre lati, non sono muri
  const Us = new Map(); segs.forEach(s => { if (!s.u || grp[s.l] !== 'T' || Us.has(s.u)) return; const q = s.u.map(p => [p[0] * f, p[1] * f]), v = [q[0][0] - q[1][0], q[0][1] - q[1][1]], len = Math.hypot(v[0], v[1]);
    if (len < 0.1 || Math.min(Math.abs(v[0]), Math.abs(v[1])) > 0.02 * len) return; const d = [v[0] / len, v[1] / len], tt = [-d[1], d[0]], N = p => p[0] * d[0] + p[1] * d[1], Tn_ = p => p[0] * tt[0] + p[1] * tt[1];
    if (Math.abs(Tn_(q[0]) - Tn_(q[1])) > 0.02 || Math.abs(Tn_(q[3]) - Tn_(q[2])) > 0.02) return;
    Us.set(s.u, {d, nb:N(q[1]), no:(N(q[0]) + N(q[3])) / 2, t0:Math.min(Tn_(q[1]), Tn_(q[2])), t1:Math.max(Tn_(q[1]), Tn_(q[2]))}); });
  const gap = x => x >= 0.15 && x <= 0.4, noU = new Set(); Us.forEach((A, ka) => Us.forEach((B, kb) => { if (ka === kb || A.d[0] * B.d[0] + A.d[1] * B.d[1] < 0.99 || Math.abs(A.no - B.no) > 0.05) return;
    if (gap(B.t0 - A.t0) && gap(A.t1 - B.t1) && gap(Math.abs(A.nb - B.nb)) && Math.abs(A.nb - A.no) > Math.abs(B.nb - B.no)) { noU.add(ka); noU.add(kb); } }));
  const ls = []; segs.forEach(s => { const g = grp[s.l]; if ((g !== 'P' && g !== 'T') || noU.has(s.u)) return;
    const a = [s.a[0] * f, s.a[1] * f], b = [s.b[0] * f, s.b[1] * f]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) >= 0.05) ls.push({g, a, b, th:((Math.atan2(b[1] - a[1], b[0] - a[0]) % Math.PI) + Math.PI) % Math.PI}); });
  ls.sort((x, y) => x.th - y.th);
  const fam = []; ls.forEach(l => { const F = fam[fam.length - 1]; if (F && l.th - F.max < 0.0087) { F.ls.push(l); F.max = l.th; } else fam.push({ls:[l], max:l.th}); });
  if (fam.length > 1 && fam[0].ls[0].th + Math.PI - fam[fam.length - 1].max < 0.0087) { const F = fam.pop(); F.ls.forEach(l => l.th -= Math.PI); fam[0].ls.unshift(...F.ls); }
  fam.forEach(F => { const m = F.ls.reduce((s, l) => s + l.th, 0) / F.ls.length, q = Math.round(m / (Math.PI / 2)) * Math.PI / 2;
    F.ortho = Math.abs(m - q) < 0.026;   // meno di 1,5° dagli assi: muro dritto
    if (F.ortho) { const hz = Math.abs(Math.cos(q)) > 0.5; F.u = hz ? [1, 0] : [0, 1]; F.n = hz ? [0, 1] : [-1, 0]; } else { F.u = [Math.cos(m), Math.sin(m)]; F.n = [-Math.sin(m), Math.cos(m)]; } });
  let walls = [];
  // unisce le righe quasi uguali; stessa regola di prima (prima coppia trovata, poi si ricontrolla solo quella unita) ma senza ripartire da capo ogni volta: con tante linee non si pianta
  const merge = (A, tolS, tolT, gap) => { const ok = (p, q) => Math.abs(p.s - q.s) <= tolS && (tolT === null || Math.abs(p.th - q.th) <= tolT) && q.t0 <= p.t1 + gap && q.t1 >= p.t0 - gap;
    const take = (p, q) => { const wp = p.t1 - p.t0, wq = q.t1 - q.t0; p.s = (p.s * wp + q.s * wq) / (wp + wq); if (tolT !== null) p.th = (p.th * wp + q.th * wq) / (wp + wq);
      p.pc = (p.pc || [[p.t0, p.t1]]).concat(q.pc || [[q.t0, q.t1]]); p.t0 = Math.min(p.t0, q.t0); p.t1 = Math.max(p.t1, q.t1); };
    for (let i = 0; i < A.length;) { let a = 0; while (a < i && !ok(A[a], A[i])) a++;
      if (a < i) { take(A[a], A[i]); A.splice(i, 1); i = a; continue; }
      let j = i + 1; while (j < A.length && !ok(A[i], A[j])) j++;
      if (j < A.length) { take(A[i], A[j]); A.splice(j, 1); } else i++; }
    return A; };
  // scale a righe singole (come si disegnano in pianta): ≥3 righe a passo 0,18–0,40 con un estremo in comune; la linea di mezzo, i lati e il taglio obliquo entrano nella scala; due tratti separati da un vuoto restano due scale
  const bbq = (F, t0, t1, s0, s1) => { const q = [[t0, s0], [t0, s1], [t1, s0], [t1, s1]].map(([t, s]) => [F.u[0] * t + F.n[0] * s, F.u[1] * t + F.n[1] * s]); return [Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))]; };
  const tin = (l, b) => [l.a, l.b].every(p => p[0] >= b[0] - 0.05 && p[0] <= b[2] + 0.05 && p[1] >= b[1] - 0.05 && p[1] <= b[3] + 0.05);
  res.scale = []; { const chs = [];
    fam.forEach(F => { if (!F.ortho) return; const X = [];
      F.ls.filter(l => l.g === 'T').forEach(l => { const sa = l.a[0] * F.n[0] + l.a[1] * F.n[1], sb = l.b[0] * F.n[0] + l.b[1] * F.n[1], ta = l.a[0] * F.u[0] + l.a[1] * F.u[1], tb = l.b[0] * F.u[0] + l.b[1] * F.u[1], o = {s:(sa + sb) / 2, t0:Math.min(ta, tb), t1:Math.max(ta, tb)};
        const m = X.find(x => Math.abs(x.s - o.s) <= 0.012 && o.t0 <= x.t1 + 0.02 && o.t1 >= x.t0 - 0.02); if (m) { m.t0 = Math.min(m.t0, o.t0); m.t1 = Math.max(m.t1, o.t1); } else X.push(o); });
      X.filter(x => x.t1 - x.t0 >= 0.5 && x.t1 - x.t0 <= 3).sort((p, q) => p.s - q.s).forEach(x => {
        const c = chs.find(c => { const l = c.L[c.L.length - 1], d = x.s - l.s; return c.F === F && d >= 0.18 && d <= 0.4 && Math.min(l.t1, x.t1) - Math.max(l.t0, x.t0) >= 0.6 * Math.min(l.t1 - l.t0, x.t1 - x.t0) && (Math.abs(l.t0 - x.t0) < 0.05 || Math.abs(l.t1 - x.t1) < 0.05); });
        if (c) c.L.push(x); else chs.push({F, L:[x]}); }); });
    const sc = []; chs.filter(c => c.L.length >= 3).forEach(c => { const w = c.L.reduce((a, l) => l.t1 - l.t0 > a.t1 - a.t0 ? l : a); const md = c.L.slice().sort((x, y) => (x.t1 - x.t0) - (y.t1 - y.t0))[c.L.length >> 1]; sc.push({F:c.F, t0:w.t0, t1:w.t1, m0:md.t0, m1:md.t1, L:c.L}); });   // t0/t1: riga più lunga (per togliere le linee dentro la scala); m0/m1: riga di lunghezza media = larghezza vera della rampa
    sc.forEach(c => { const L = c.L, d = []; for (let i = 1; i < L.length; i++) if (L[i].s - L[i - 1].s <= 0.4) d.push(L[i].s - L[i - 1].s); d.sort((x, y) => x - y);
      const th = Math.round(d[d.length >> 1] * 100) / 100, s0 = L[0].s, s1 = L[L.length - 1].s; c.th = th; c.k = L.length; c.n = Math.round((s1 - s0) / th) + 1; c.bb = bbq(c.F, c.t0, c.t1, s0, s1); c.bbN = bbq(c.F, c.m0, c.m1, s0, s1);
      const g = bbq(c.F, c.t0, c.t1, s0 - 0.4, s1 + 0.4); fam.forEach(G => { G.ls = G.ls.filter(l => !(l.g === 'T' && tin(l, g))); }); res.scale.push(c); }); }
  fam.forEach(F => ['P', 'T'].forEach(g => {
    const X = F.ls.filter(l => l.g === g).map(l => { const sa = l.a[0] * F.n[0] + l.a[1] * F.n[1], sb = l.b[0] * F.n[0] + l.b[1] * F.n[1], ta = l.a[0] * F.u[0] + l.a[1] * F.u[1], tb = l.b[0] * F.u[0] + l.b[1] * F.u[1];
      return {s:(sa + sb) / 2, t0:Math.min(ta, tb), t1:Math.max(ta, tb)}; });
    const M = merge(X, 0.012, null, 0.02); M.sort((p, q) => p.s - q.s); M.forEach(m => m.fr = [[m.t0, m.t1]]);
    const cand = []; for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length && M[j].s - M[i].s <= 0.6; j++) { const d = M[j].s - M[i].s; if (d < 0.05) continue;
      const lo = Math.max(M[i].t0, M[j].t0), hi = Math.min(M[i].t1, M[j].t1); if (hi - lo >= 0.05) cand.push({i, j, d, ov:Math.round((hi - lo) * 100)}); }
    const std = c => Math.abs(c.d - Pn) < TOLS || Math.abs(c.d - Tn) < TOLS ? 0 : 1, dref = g === 'P' ? Pn : Tn;
    cand.sort((p, q) => std(p) - std(q) || q.ov - p.ov || Math.round(Math.abs(p.d - dref) * 100) - Math.round(Math.abs(q.d - dref) * 100));
    const mine = [];
    cand.forEach(c => { const A = M[c.i], B = M[c.j], lo = Math.max(A.t0, B.t0), hi = Math.min(A.t1, B.t1), pcs = [];
      ivCut(A.fr, lo, hi).forEach(([a, b]) => ivCut(B.fr, a, b).forEach(p => pcs.push(p)));
      pcs.forEach(([a, b]) => { A.fr = ivSub(A.fr, a, b); B.fr = ivSub(B.fr, a, b); mine.push({F, g:Math.abs(c.d - Pn) < 0.015 ? 'P' : Math.abs(c.d - Tn) < 0.015 ? 'T' : g, s:(A.s + B.s) / 2, th:c.d, t0:a, t1:b}); }); });
    merge(mine, 0.02, 0.02, 3.0).forEach(w => walls.push(w));   // il buco di una porta o di una finestra: il muro resta continuo
    // linee rimaste senza coppia (i pezzetti sotto 0,65 m sono code agli spigoli: non si contano)
    M.forEach(m => m.fr.forEach(([a, b]) => { if (b - a >= 0.65) res.sole.push({p:[F.u[0] * a + F.n[0] * m.s, F.u[1] * a + F.n[1] * m.s], q:[F.u[0] * b + F.n[0] * m.s, F.u[1] * b + F.n[1] * m.s]}); }));
  }));
  // muri dritti sulla stessa riga: stessa y (o x) per tutti
  [true, false].forEach(hz => { const A = walls.filter(w => w.F.ortho && (w.F.u[0] === 1) === hz).sort((p, q) => p.s - q.s); let c = [];
    const fix = () => { if (c.length) { const m = c.reduce((s, w) => s + w.s, 0) / c.length; c.forEach(w => w.s = m); } c = []; };
    A.forEach(w => { if (c.length && w.s - c[c.length - 1].s > 0.03) fix(); c.push(w); }); fix(); });
  walls.forEach((w, i) => { const F = w.F; w.id = i; w.p = [F.u[0] * w.t0 + F.n[0] * w.s, F.u[1] * w.t0 + F.n[1] * w.s]; w.q = [F.u[0] * w.t1 + F.n[0] * w.s, F.u[1] * w.t1 + F.n[1] * w.s]; w.obl = !F.ortho; });
  // gradini: tante coppie uguali in fila sul layer dei tramezzi
  const T = walls.filter(w => w.g === 'T'), isGr = new Set();
  T.forEach(w => { const m = T.filter(x => x.F === w.F && Math.abs(x.th - w.th) < 0.02 && Math.abs(x.t0 - w.t0) < 0.05 && Math.abs(x.t1 - w.t1) < 0.05); if (m.length >= 3) m.forEach(x => isGr.add(x)); });
  walls = walls.filter(w => { if (!isGr.has(w)) return true; res.gradini.push(w); return false; });
  // scale: i gradini in fila (stessa famiglia, stesso spessore e stessa lunghezza, a passo regolare) diventano una scala dritta
  const vecchie = []; res.gradini.slice().sort((x, y) => x.s - y.s).forEach(w => { if (!w.F.ortho) return;
    const c = vecchie.find(c => c.F === w.F && Math.abs(c.th - w.th) < 0.02 && Math.abs(c.t0 - w.t0) < 0.05 && Math.abs(c.t1 - w.t1) < 0.05 && w.s - c.s1 < w.th * 2.5 + 0.05);
    if (c) { c.s1 = w.s; c.k++; } else vecchie.push({F:w.F, th:w.th, t0:w.t0, t1:w.t1, s0:w.s, s1:w.s, k:1}); });
  vecchie.filter(c => c.k >= 3).forEach(c => res.scale.push(Object.assign(c, {bb:bbq(c.F, c.t0, c.t1, c.s0 - c.th / 2, c.s1 + c.th / 2), n:Math.round((c.s1 - c.s0) / c.th) + 2})));
  // scala a U: due rampe affiancate (stesso passo, vuoto di 0–0,45 m in mezzo) che finiscono dalla stessa parte, dove sta il pianerottolo; la prima è la più lunga (il verso di salita non si legge dal disegno)
  for (let i = 0; i < res.scale.length; i++) for (let j = i + 1; j < res.scale.length; j++) { const A = res.scale[i], B = res.scale[j]; if (!A.L || !B.L || A.F !== B.F || Math.abs(A.th - B.th) > 0.02) continue;
    const gap = Math.max(B.m0 - A.m1, A.m0 - B.m1); if (gap < -0.02 || gap > 0.45) continue;
    const sA = A.L.map(l => l.s), sB = B.L.map(l => l.s), a0 = Math.min(...sA), a1 = Math.max(...sA), b0 = Math.min(...sB), b1 = Math.max(...sB);
    if (Math.min(a1, b1) - Math.max(a0, b0) < 0.6 * Math.min(a1 - a0, b1 - b0)) continue;
    const fin = Math.abs(a1 - b1) < 0.2 ? 1 : Math.abs(a0 - b0) < 0.2 ? -1 : 0; if (!fin) continue;
    const [P1, P2] = A.k >= B.k ? [A, B] : [B, A], bb = [Math.min(A.bbN[0], B.bbN[0]), Math.min(A.bbN[1], B.bbN[1]), Math.max(A.bbN[2], B.bbN[2]), Math.max(A.bbN[3], B.bbN[3])];
    const ext = Math.max(a1, b1) - Math.min(a0, b0), lan = Math.max(0.05, Math.round((ext - (P1.k - 1) * P1.th) * 100) / 100);   // pianerottolo: quanto il disegno è più lungo della prima rampa
    res.scale[i] = {U:true, F:A.F, P1, P2, fin, th:Math.round((A.th + B.th) / 0.02) * 0.01, n:A.k + B.k, n1:P1.k, b1:P1.m1 - P1.m0, b2:P2.m1 - P2.m0, g:Math.max(0, gap), pian:lan, bb, bbN:bb, k:A.k + B.k};
    res.scale.splice(j, 1); j = i; }
  res.scale.forEach((c, i) => c.id = 1e6 + i);
  const P = walls.filter(w => w.g === 'P'); dxfRicuci(P);
  // fuori dal perimetro (balconi, travi del pergolato): il punto di mezzo cade fuori dalla casa; entrano come muri col loro spessore, marcati (w.fu)
  const inside = pt => { let out = 0; [0.31, 1.9, 4.4].forEach(a => { const d = [Math.cos(a), Math.sin(a)]; let n = 0;
    P.forEach(w => { const e = [w.q[0] - w.p[0], w.q[1] - w.p[1]], cr = cross2(d, e); if (Math.abs(cr) < 1e-9) return; const r = [w.p[0] - pt[0], w.p[1] - pt[1]], lam = cross2(r, e) / cr, mu = cross2(r, d) / cr; if (lam > 0 && mu >= 0 && mu < 1) n++; }); if (n % 2 === 0) out++; });
    return out < 2; };
  if (P.length >= 3) walls.forEach(w => { if (w.g !== 'P' && ![0.25, 0.5, 0.75].some(t => inside([w.p[0] + (w.q[0] - w.p[0]) * t, w.p[1] + (w.q[1] - w.p[1]) * t]))) { w.fu = true; res.fuori.push(w); } });
  dxfRicuci(walls);
  res.muri = walls; res.inf = dxfInfissi(segs, arcs || [], grp, f, walls); return res;
}
// aperture: finestre (linee del layer infissi dentro il muro, riunite), portefinestre (con una linea che attraversa il muro), porte (archi di 90°), varchi (buchi del muro senza infisso)
function dxfInfissi(segs, arcs, grp, f, walls) {
  const out = [], ls = [], ar = [], dot = (a, b) => a[0] * b[0] + a[1] * b[1], used = new Set();
  segs.forEach(s => { if (grp[s.l] !== 'F') return; const a = [s.a[0] * f, s.a[1] * f], b = [s.b[0] * f, s.b[1] * f], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len >= 0.05) ls.push({a, b, d:[(b[0] - a[0]) / len, (b[1] - a[1]) / len]}); });
  arcs.forEach(a => { if (grp[a.l] !== 'F') return; const sw = ((a.f - a.s) % 360 + 360) % 360, r = a.r * f; if (sw < 60 || sw > 120 || r < 0.4 || r > 1.6) return;
    const E = g => [a.c[0] * f + r * Math.cos(g * Math.PI / 180), a.c[1] * f + r * Math.sin(g * Math.PI / 180)]; ar.push({c:[a.c[0] * f, a.c[1] * f], E:[E(a.s), E(a.f)]}); });
  walls.forEach(w => { if (!w.F.ortho) return;
    const {u, n} = w.F, T = p => dot(p, u), S = p => dot(p, n) - w.s, hw = w.th / 2 + 0.06, inB = p => Math.abs(S(p)) <= hw, at = t => [u[0] * t + n[0] * w.s, u[1] * t + n[1] * w.s];
    const lo = Math.min(T(w.p), T(w.q)) - 0.05, hi = Math.max(T(w.p), T(w.q)) + 0.05, mine = [];
    const par = ls.filter(l => Math.abs(dot(l.d, n)) < 0.02 && inB(l.a) && inB(l.b)).map(l => ({a:Math.min(T(l.a), T(l.b)), b:Math.max(T(l.a), T(l.b))})).filter(i => i.a >= lo && i.b <= hi && i.b - i.a >= 0.1).sort((x, y) => x.a - y.a), cl = [];
    par.forEach(i => { const c = cl[cl.length - 1]; if (c && i.a <= c.b + 0.03) { c.b = Math.max(c.b, i.b); c.n++; } else cl.push({a:i.a, b:i.b, n:1}); });
    const perp = ls.filter(l => Math.abs(dot(l.d, u)) < 0.02);
    cl.forEach(c => { if (c.n < 2 || c.b - c.a < 0.3 || c.b - c.a > 4.5) return;
      const cr = perp.some(l => { const t = T(l.a), s0 = Math.min(S(l.a), S(l.b)), s1 = Math.max(S(l.a), S(l.b)); return t > c.a + 0.08 && t < c.b - 0.08 && s0 <= -w.th / 2 + 0.05 && s1 >= w.th / 2 - 0.05 && s1 - s0 > w.th + 0.15; });
      mine.push({tipo:cr ? 'uscita' : 'finestra', c:at((c.a + c.b) / 2), l:c.b - c.a, w:w.id, a:c.a, b:c.b}); });
    ar.forEach(a => { if (used.has(a) || !inB(a.c)) return; const e = a.E.map(inB); if (e[0] === e[1]) return; const Ec = e[0] ? a.E[0] : a.E[1], Eo = e[0] ? a.E[1] : a.E[0], t0 = T(a.c), t1 = T(Ec);
      if (Math.min(t0, t1) < lo - 0.1 || Math.max(t0, t1) > hi + 0.1) return; used.add(a);
      mine.push({tipo:'porta', c:at((t0 + t1) / 2), l:Math.abs(t1 - t0), w:w.id, a:Math.min(t0, t1), b:Math.max(t0, t1), H:a.c, Ec, Eo}); });
    const pc = (w.pc || [[w.t0, w.t1]]).slice().sort((x, y) => x[0] - y[0]); let run = pc[0][1];
    for (let k = 1; k < pc.length; k++) { const h0 = run, h1 = pc[k][0]; run = Math.max(run, pc[k][1]);
      if (h1 - h0 > 0.4 && !mine.some(o => Math.min(o.b, h1) - Math.max(o.a, h0) > 0.1)) mine.push({tipo:'varco', c:at((h0 + h1) / 2), l:h1 - h0, w:w.id, a:h0, b:h1}); }
    mine.forEach(o => out.push(o)); });
  return out;
}
// scala a U: tra le 8 combinazioni (4 rotazioni, con e senza specchio) si prende quella che porta le alzate del disegno sulle alzate della scala
function dxfScalaU(pl, c, x0, y0) {
  const F = c.F, row = l => { const t = (l.t0 + l.t1) / 2; return [F.u[0] * t + F.n[0] * l.s - x0, F.u[1] * t + F.n[1] * l.s - y0]; }, ord = (P, first) => P.L.slice().sort((a, b) => (a.s - b.s) * c.fin * (first ? 1 : -1));
  const src = ord(c.P1, true).map(row).concat(ord(c.P2, false).map(row)), tw = c.bb[2] - c.bb[0], th = c.bb[3] - c.bb[1];
  const base = newStair('U', 0, 0); Object.assign(base, {n:String(c.n), n1:String(c.n1), p:f2(c.th), b:f2(c.b1), b2:f2(c.b2), g:f2(c.g), pian:f2(c.pian)});
  let best = null;
  const avg = L => [L.reduce((t, q) => t + q[0], 0) / L.length, L.reduce((t, q) => t + q[1], 0) / L.length], sm = avg(src);
  [0, 90, 180, 270].forEach(rot => ['dx', 'sx'].forEach(mano => { const st = Object.assign({}, base, {rot, mano}), mid = r => [(r.a[0] + r.b[0]) / 2, (r.a[1] + r.b[1]) / 2], M0 = stairPrims(st).ris.map(mid), m0 = avg(M0);
    st.x = r4(num(st.x) + sm[0] - m0[0]); st.y = r4(num(st.y) + sm[1] - m0[1]);   // si allinea sulle alzate (la lunghezza del pianerottolo non si legge dal disegno)
    const sc = stairPrims(st).ris.reduce((t, r) => { const q = mid(r), o = src[r.k]; return t + (o ? Math.hypot(q[0] - o[0], q[1] - o[1]) : 9); }, 0);
    if (!best || sc < best.sc) best = {sc, st}; }));
  anchorStair(pl, best.st); (pl.stairs = pl.stairs || []).push(best.st); }
// crea il rilievo nuovo: un solo piano, muri al loro posto, nessuna misura scritta
function dxfCrea(walls, nome, aps, scale, add, own, qui) {   // qui = rilievo appena aperto con «Nuovo» (vuoto): il disegno va lì dentro
  // add = true: il disegno diventa un piano nuovo del rilievo aperto (stessa origine del primo DXF, così i piani restano sovrapposti)
  const n = add ? R : qui || blank(), old = R; scale = scale || [];
  let pl; if (add) { pl = {id:uid(), nome, ver:0, nodes:[], walls:[], rooms:[]}; n.piani.push(pl); n.cur = n.piani.length - 1; } else { pl = n.piani[0]; if (!qui) n.id = uid(); n.nome = (qui && n.nome) || nome; n.unexp = true; n.mod = new Date().toISOString(); n.demo = false; }
  let x0 = Math.min(...walls.map(w => Math.min(w.p[0], w.q[0])), ...scale.map(c => c.bb[0])), y0 = Math.min(...walls.map(w => Math.min(w.p[1], w.q[1])), ...scale.map(c => c.bb[1]));
  // own = si è scelto un gruppo di muri da un file con più piante: l'origine è l'angolo di quel gruppo, così piante affiancate nel disegno restano sovrapposte come piani
  if (add && n.dxo && !own) [x0, y0] = n.dxo; else if (!n.dxo) n.dxo = [x0, y0];
  R = n;   // P_(), T_() e thick() leggono R
  try { walls.slice().sort((a, b) => (a.g === 'P' ? 0 : 1) - (b.g === 'P' ? 0 : 1)).forEach(w => {
      const std = w.g === 'P' ? P_() : T_(), tipo = Math.abs(w.th - std) <= 0.02 ? w.g : 'X', sp = f2(w.th), before = new Set(pl.walls);
      addSegment(pl, {x:w.p[0] - x0, y:w.p[1] - y0}, {x:w.q[0] - x0, y:w.q[1] - y0, obl:w.obl}, tipo);
      if (tipo === 'X') pl.walls.forEach(x => { if (!before.has(x)) x.sp = sp; }); });
    // aperture: stessa posizione e stessa regola di quando si posano a mano (distanza e larghezza solo proposte: le misure le scrivi tu)
    const Tp = topo(pl), under = (wx, wy) => { let b = null, bd = Infinity;
      pl.walls.forEach(w => { const I = Tp.info.get(w.id); if (!I || !(I.t > 0)) return; const s = I.H ? wx - I.a.x : wy - I.a.y, perp = I.H ? Math.abs(wy - I.a.y - I.o) : Math.abs(wx - I.a.x - I.o);
        if (s < -0.05 || s > I.len + 0.05 || perp > I.t / 2 + 0.10) return; if (perp < bd) { bd = perp; b = {w, I, s}; } }); return b; };
    (aps || []).forEach(a => { const u = under(a.c[0] - x0, a.c[1] - y0); if (!u) return; const {w, I} = u, l = Math.min(a.l, luce(I)); if (!(l >= 0.3)) return;
      const s0 = Math.min(Math.max(u.s - l / 2, I.da), Math.max(I.da, I.len - I.db - l)), d = Math.round((s0 - I.da) * 100) / 100, a0 = I.da + d;
      if ((w.ap || []).some(o => { const o0 = I.da + num(o.d); return Math.min(o0 + num(o.l), a0 + l) - Math.max(o0, a0) > 0.005; })) return;
      const df = DEF_AP[a.tipo] || {}, ap = {id:uid(), tipo:a.tipo, d:f2(d), l:f2(l), h:df.h || '', dav:df.dav || '', inv:false, dp:true, lp:true};
      if (a.tipo === 'porta') { const al = p => I.H ? p[0] - x0 - I.a.x : p[1] - y0 - I.a.y, sd = p => I.H ? p[1] - y0 - I.a.y - I.o : p[0] - x0 - I.a.x - I.o; ap.pt = ''; ap.cx = al(a.H) > al(a.Ec); ap.vx = sd(a.Eo) > 0; }
      w.ap = w.ap || []; w.ap.push(ap); });
    // scale: dritta con la larghezza, il passo e il numero di alzate del disegno (proposte); il verso di salita non si legge dal DXF: si gira dal pannello
    scale.forEach(c => { if (c.U) { dxfScalaU(pl, c, x0, y0); return; } const bq = c.bbN || c.bb, st = newStair('dritta', 0, 0), tw = bq[2] - bq[0], th = bq[3] - bq[1]; Object.assign(st, {b:f2(c.m1 !== undefined ? c.m1 - c.m0 : c.t1 - c.t0), n:String(c.n), p:f2(c.th)});
      let best = 1e9; [0, 90].forEach(r => { st.rot = r; const b = stairPrims(st).bbox, e = Math.abs(b[2] - b[0] - tw) + Math.abs(b[3] - b[1] - th); if (e < best) { best = e; st.rotB = r; } }); st.rot = st.rotB; delete st.rotB;
      const b = stairPrims(st).bbox; st.x = r4(num(st.x) + bq[0] - x0 - b[0]); st.y = r4(num(st.y) + bq[1] - y0 - b[1]); anchorStair(pl, st); (pl.stairs = pl.stairs || []).push(st); }); }
  finally { R = old; }
  return n;
}
/* ---- finestra: 1) unità e layer, 2) anteprima dei muri trovati ---- */
let dxfS = null;
const dxfHz = () => { const g = dxfS.grp, P = dxfS.P.segs.filter(s => g[s.l] === 'P'), b = dxfBox(P.length ? P : dxfS.P.segs.filter(s => g[s.l] === 'T').length ? dxfS.P.segs.filter(s => g[s.l] === 'T') : dxfS.P.segs); return b; };
function dxfPasso1() {
  const S = dxfS, dlg = $('#dDxf'), u = dxfUnita(dxfHz()), names = Object.keys(S.P.layers).sort();
  if (S.f === undefined) S.f = u.sug;
  dlg.innerHTML = `<div class="cardh">Importa DXF <small>${esc(S.name)}</small></div>
    <p class="hint" style="margin:0 0 8px">Nasce un rilievo nuovo con i muri del disegno. Nessuna misura viene scritta: le scrivi tu sul posto e la pianta si aggiusta.</p>
    <b>In che unità è il disegno?</b> <span class="mut">(il file spesso dice una cosa sbagliata: guarda quanto viene grande la casa)</span>
    ${u.opts.map(o => `<label class="dxu"><input type="radio" name="dxu" value="${o.f}" ${o.f === S.f ? 'checked' : ''}> se è in <b>${o.k === 'm' ? 'metri' : o.k === 'cm' ? 'centimetri' : 'millimetri'}</b> la casa è ${f2(o.w)} × ${f2(o.h)} m${o.f === u.sug ? ' <span class="b g">proposta</span>' : ''}</label>`).join('')}
    <div style="margin-top:12px"><b>Cosa contiene ogni layer?</b></div>
    ${names.map(n => { const l = S.P.layers[n]; return `<div class="dxl"><span class="sw" style="background:${DXF_COL[l.col] || '#888'}"></span><span class="nm">${esc(n)}${l.off ? ' <span class="b w">spento</span>' : ''}</span><span class="mut">${l.n} oggetti</span>
      <select data-dl="${esc(n)}">${DXF_GR.map(([k, t]) => `<option value="${k}" ${S.grp[n] === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`; }).join('')}
    <p class="hint">Blocchi (INSERT) nel disegno: ${S.P.info.insert}, aperti come se fossero linee. Gli archi servono per le porte.</p>
    <div class="btns" style="margin-top:12px"><button id="dxAv" class="pri">Avanti: cerca i muri</button><button id="dxNo">Annulla</button></div>`;
  if (!dlg.open) dlg.showModal();
}
// gruppi di muri separati (due piante affiancate nello stesso disegno): muri e scale a meno di 2,5 m uno dall'altro stanno insieme
const segDist = (a, b, c, d) => { const pt = (p, q, r) => { const e = [r[0] - q[0], r[1] - q[1]], L2 = e[0] * e[0] + e[1] * e[1], t = L2 ? Math.max(0, Math.min(1, ((p[0] - q[0]) * e[0] + (p[1] - q[1]) * e[1]) / L2)) : 0; return Math.hypot(p[0] - q[0] - e[0] * t, p[1] - q[1] - e[1] * t); };
  if (cross2([b[0] - a[0], b[1] - a[1]], [c[0] - a[0], c[1] - a[1]]) * cross2([b[0] - a[0], b[1] - a[1]], [d[0] - a[0], d[1] - a[1]]) < 0 && cross2([d[0] - c[0], d[1] - c[1]], [a[0] - c[0], a[1] - c[1]]) * cross2([d[0] - c[0], d[1] - c[1]], [b[0] - c[0], b[1] - c[1]]) < 0) return 0;
  return Math.min(pt(a, c, d), pt(b, c, d), pt(c, a, b), pt(d, a, b)); };
const DXF_PIANO = /PIAN[OI]|TERRA|PRIMO|SECOND[OA]|TERZO|SOTTOTETT|SEMINT|INTERRAT|COPERTURA|\bP\.? ?(T|1|2|S|-1)\b/i;
function dxfGruppi(r, texts, f) {
  const it = r.muri.map(w => ({id:w.id, S:[[w.p, w.q]]})).concat(r.scale.map(c => { const b = c.bb; return {id:c.id, S:[[[b[0], b[1]], [b[2], b[1]]], [[b[2], b[1]], [b[2], b[3]]], [[b[2], b[3]], [b[0], b[3]]], [[b[0], b[3]], [b[0], b[1]]]]}; }));
  const par = it.map((_, i) => i), rt = i => par[i] === i ? i : (par[i] = rt(par[i]));
  const near = (A, B) => A.S.some(a => B.S.some(b => segDist(a[0], a[1], b[0], b[1]) < 2.5));
  for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) if (rt(i) !== rt(j) && near(it[i], it[j])) par[rt(j)] = rt(i);
  const M = new Map(); it.forEach((x, i) => { const k = rt(i); (M.get(k) || M.set(k, []).get(k)).push(x); });
  const G = [...M.values()].map(L => { const P = L.flatMap(x => x.S.flat()), b = [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; return {ids:new Set(L.map(x => x.id)), bb:b, nome:''}; }).sort((a, b) => a.bb[0] - b.bb[0] || a.bb[1] - b.bb[1]);
  const T = (texts || []).filter(t => DXF_PIANO.test(t.s)).map(t => ({s:t.s, p:[t.p[0] * f, t.p[1] * f]}));
  const dist = (g, p) => Math.hypot(Math.max(g.bb[0] - p[0], 0, p[0] - g.bb[2]), Math.max(g.bb[1] - p[1], 0, p[1] - g.bb[3]));
  T.forEach(t => { let b = null, bd = Infinity; G.forEach(g => { const d = dist(g, t.p); if (d < bd) { bd = d; b = g; } }); if (b && (bd <= 15 || (G.length === 1 && T.length === 1))) b.nome = (b.nome ? b.nome + ' · ' : '') + t.s; });
  return G; }
function dxfPasso2() {
  const S = dxfS, dlg = $('#dDxf');
  try { const sv = dxfSaved(); Object.keys(S.grp).forEach(n => { if (S.grp[n] !== dxfGrp(n, S.P.layers[n].col, S.P.layers[n].off)) sv[n] = S.grp[n]; else delete sv[n]; }); localStorage.setItem('rilievo-dxf-layer2', JSON.stringify(sv)); } catch (e) {}
  const nm = S.P.segs.filter(s => S.grp[s.l] === 'P' || S.grp[s.l] === 'T').length;
  if (nm > 8000 && !confirm('Sui layer scelti come muri ci sono ' + nm + ' linee: potrebbe volerci molto o fermarsi (di solito è un tratteggio o un arredo messo tra i muri). Torna indietro e metti «Ignora» sui layer che non sono muri. Continuo lo stesso?')) return;
  S.res = dxfMuri(S.P.segs, S.grp, S.f, S.P.arcs); S.off = new Set(); S.solo = null; S.gr = dxfGruppi(S.res, S.P.texts, S.f); dxfDisegna(); if (!dlg.open) dlg.showModal();
}
function dxfDisegna() {
  const S = dxfS, r = S.res, dlg = $('#dDxf'), all = r.muri.concat(r.gradini), pts = [];
  all.forEach(w => pts.push(w.p, w.q)); r.sole.forEach(w => pts.push(w.p, w.q)); r.scale.forEach(c => pts.push([c.bb[0], c.bb[1]], [c.bb[2], c.bb[3]])); if (!pts.length) pts.push([0, 0], [1, 1]);
  // (prima il disegno era sempre incluso dall'origine 0,0: con le coordinate vere di un DXF, migliaia di metri, i muri restavano un puntino)
  const x0 = Math.min(...pts.map(p => p[0])) - 0.5, x1 = Math.max(...pts.map(p => p[0])) + 0.5, y0 = Math.min(...pts.map(p => p[1])) - 0.5, y1 = Math.max(...pts.map(p => p[1])) + 0.5;
  const X = p => (p[0] - x0).toFixed(3), Y = p => (y1 - p[1]).toFixed(3);
  const poly = (w, col, extra) => { const d = [w.q[0] - w.p[0], w.q[1] - w.p[1]], L = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / L * w.th / 2, d[0] / L * w.th / 2];
    return `<polygon points="${[[w.p[0] + n[0], w.p[1] + n[1]], [w.q[0] + n[0], w.q[1] + n[1]], [w.q[0] - n[0], w.q[1] - n[1]], [w.p[0] - n[0], w.p[1] - n[1]]].map(p => X(p) + ',' + Y(p)).join(' ')}" ${col} ${extra || ''}/>`; };
  const svg = `<svg viewBox="0 0 ${(x1 - x0).toFixed(2)} ${(y1 - y0).toFixed(2)}" style="width:100%;height:56vh;background:#fff;border:1px solid var(--line);border-radius:8px;touch-action:manipulation">
    ${r.sole.map(w => `<line x1="${X(w.p)}" y1="${Y(w.p)}" x2="${X(w.q)}" y2="${Y(w.q)}" stroke="#aaa" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}
    ${r.scale.map(c => { const off = S.off.has(c.id), q = [[c.bb[0], c.bb[1]], [c.bb[2], c.bb[1]], [c.bb[2], c.bb[3]], [c.bb[0], c.bb[3]]].map(p => X(p) + ',' + Y(p)).join(' ');
      return `<polygon data-dw="${c.id}" points="${q}" fill="${off ? 'none' : '#0d9488'}" fill-opacity=".55" stroke="${off ? '#999' : '#0d9488'}" ${off ? 'stroke-dasharray="4 3"' : ''} stroke-width="1.5" vector-effect="non-scaling-stroke" style="cursor:pointer"/>`; }).join('')}
    ${S.gr.length > 1 ? S.gr.map((g, i) => `<text x="${(g.bb[0] - x0).toFixed(2)}" y="${(y1 - g.bb[3] - 0.3).toFixed(2)}" font-size="${Math.max(0.6, (x1 - x0) / 40).toFixed(2)}" font-weight="700" fill="#b91c1c">${i + 1}</text>`).join('') : ''}
    ${r.muri.map(w => { const off = S.off.has(w.id), c = off ? 'fill="none" stroke="#999" stroke-dasharray="4 3" stroke-width="1" vector-effect="non-scaling-stroke"' : `fill="${w.fu ? '#8b5cc6' : w.g === 'P' ? '#1f5fbf' : '#e07a10'}" fill-opacity=".85"`;
      return poly(w, c) + `<line data-dw="${w.id}" x1="${X(w.p)}" y1="${Y(w.p)}" x2="${X(w.q)}" y2="${Y(w.q)}" stroke="transparent" stroke-width="18" vector-effect="non-scaling-stroke" pointer-events="stroke" style="cursor:pointer"/>`; }).join('')}__AP__</svg>`;
  const kid = new Set(r.muri.filter(w => !S.off.has(w.id)).map(w => w.id)), inf = r.inf.filter(o => kid.has(o.w)), wById = new Map(r.muri.map(w => [w.id, w])), AC = {finestra:'#16a34a', uscita:'#0d9488', porta:'#dc2626', varco:'#f59e0b'};
  const apSvg = inf.map(o => { const w = wById.get(o.w), F = w.F, h = w.th / 2 + 0.04, c = o.c, a = [c[0] - F.u[0] * o.l / 2, c[1] - F.u[1] * o.l / 2], b = [c[0] + F.u[0] * o.l / 2, c[1] + F.u[1] * o.l / 2];
    return `<polygon points="${[[a[0] + F.n[0] * h, a[1] + F.n[1] * h], [b[0] + F.n[0] * h, b[1] + F.n[1] * h], [b[0] - F.n[0] * h, b[1] - F.n[1] * h], [a[0] - F.n[0] * h, a[1] - F.n[1] * h]].map(p => X(p) + ',' + Y(p)).join(' ')}" fill="#fff" fill-opacity=".85" stroke="${AC[o.tipo]}" stroke-width="2" vector-effect="non-scaling-stroke"/>`; }).join('');
  const ni = k => inf.filter(o => o.tipo === k).length, curvi = Object.keys(S.P.layers).reduce((n, k) => n + ((S.grp[k] === 'P' || S.grp[k] === 'T') ? S.P.layers[k].cv || 0 : 0), 0);
  const svgF = svg.replace('__AP__', apSvg);
  const keep = r.muri.filter(w => !S.off.has(w.id)), nP = keep.filter(w => w.g === 'P').length, nF = keep.filter(w => w.fu).length, nS = r.scale.filter(c => !S.off.has(c.id)).length, th = {}; keep.forEach(w => { const k = f2(w.th); th[k] = (th[k] || 0) + 1; });
  dlg.innerHTML = `<div class="cardh">Muri trovati <small>${esc(S.name)}</small></div>${svgF}
    <p style="margin:8px 0 0"><b>${keep.length}</b> muri (${nP} perimetrali, ${keep.length - nP - nF} tramezzi o altro, ${nF} fuori dalla casa: balconi, pergolato, in viola) · spessori: ${Object.keys(th).sort().map(k => k + ' m ×' + th[k]).join(', ') || '—'}<br>
    <span class="mut"><b>${r.sole.length}</b> linee senza coppia scartate (grigie)${S.off.size ? ' · ' + S.off.size + ' scartati da te' : ''}</span></p>
    <p style="margin:6px 0 0"><b>${nS}</b> scale (verde acqua)${r.scale.some(c => c.U && !S.off.has(c.id)) ? ', di cui ' + r.scale.filter(c => c.U && !S.off.has(c.id)).length + ' a U (due rampe affiancate con pianerottolo)' : ''}: gradini in fila con larghezza e passo del disegno; il verso di salita non si legge dal disegno, lo giri dal pannello della scala.</p>
    <p style="margin:6px 0 0"><b>${inf.length}</b> aperture: ${ni('finestra')} finestre, ${ni('uscita')} porte-finestre, ${ni('porta')} porte, ${ni('varco')} varchi senza infisso <span class="mut">(riquadri colorati: verde finestra, verde acqua porta-finestra, rosso porta, arancio varco)</span></p>
    ${!keep.length ? `<p class="b w" style="margin:8px 0;display:block;padding:8px">Non ho trovato muri. I muri devono essere disegnati con <b>due linee parallele</b> (i due lati): una linea sola (l'asse) o un riempimento pieno non si riconoscono. Torna indietro e controlla i layer${r.sole.length ? ` (ho scartato ${r.sole.length} linee senza coppia)` : ''}.</p>` : ''}
    ${r.gradini.length && !r.scale.length ? `<p class="b w" style="margin:8px 0;display:block;padding:8px">Ho trovato <b>${r.gradini.length}</b> gradini che non formano una scala dritta (scala obliqua, curva o a chiocciola): non vengono importati. Aggiungila a mano con «Scala».</p>` : ''}
    ${curvi ? `<p class="b w" style="margin:8px 0;display:block;padding:8px">Ci sono <b>${curvi}</b> tratti curvi su layer di muri: l'app li legge come linee dritte, controlla quei muri sul posto.</p>` : ''}
    ${S.gr.length > 1 ? `<p style="margin:8px 0 4px"><b>${S.gr.length} gruppi di muri separati</b> (i numeri rossi nel disegno): sono più piante nello stesso file? Importane una alla volta.</p>
    ${S.gr.map((g, i) => `<div class="dxl"><span class="nm"><b>${i + 1}</b> · ${[...g.ids].filter(id => id < 1e6).length} muri, ${[...g.ids].filter(id => id >= 1e6).length} scale${g.nome ? ' · <b>' + esc(g.nome) + '</b>' : ''}</span><button data-gr="${i}" ${S.solo === i ? 'class="pri"' : ''}>${S.solo === i ? 'Scelto' : 'Solo questo'}</button></div>`).join('')}
    ${S.solo !== null ? '<button data-gr="-1">Tutti i gruppi</button>' : ''}` : ''}
    <p class="hint">Tocca un muro per scartarlo (tratteggiato); toccalo ancora per rimetterlo. Le larghezze delle aperture sono solo proposte: le misure le scrivi tu sul posto.</p>
    <div class="btns" style="margin-top:10px">${ui.dxfDa === 'piano' ? '' : `<button id="dxCrea" class="pri" ${keep.length ? '' : 'disabled'}>${ui.dxfDa === 'nuovo' ? 'Disegna in questo rilievo' : 'Su nuovo rilievo'}</button>`}${R.demo || ui.dxfDa === 'nuovo' ? '' : `<button id="dxPiano" class="pri" ${keep.length ? '' : 'disabled'}>Su nuovo piano di «${esc(R.nome || 'senza nome')}»</button>`}<button id="dxInd">Indietro</button><button id="dxNo">Annulla</button></div>`;
}
$('#fDxf').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  // i DXF recenti sono UTF-8, quelli di AutoCAD 2004 e precedenti in Windows-1252 (accenti nei nomi dei layer)
  let txt = ''; try { const buf = await f.arrayBuffer(); try { txt = new TextDecoder('utf-8', {fatal:true}).decode(buf); } catch (e2) { txt = new TextDecoder('windows-1252').decode(buf); } } catch (err) { alert('Non riesco a leggere il file.'); return; }
  if (!/^(\s*999\s*\r?\n[^\r\n]*\r?\n)*\s*0\s*\r?\n\s*SECTION/.test(txt)) { alert('Questo non è un DXF di testo (forse è un DWG o un DXF binario). In AutoCAD salva con nome come DXF.'); return; }
  const P = dxfParse(txt); if (!P.segs.length) { alert('Nel DXF non ho trovato linee né polilinee.'); return; }
  dxfS = {name:f.name, P, grp:dxfProposta(P.layers)}; dxfPasso1();
};
$('#dDxf').addEventListener('click', e => {
  const t = e.target, dlg = $('#dDxf'); if (!dxfS) return;
  if (t.id === 'dxNo') { dlg.close(); dxfS = null; return; }
  if (t.id === 'dxAv') { dxfPasso2(); return; }
  if (t.id === 'dxInd') { dxfPasso1(); return; }
  if (t.id === 'dxCrea') { const keep = dxfS.res.muri.filter(w => !dxfS.off.has(w.id)); if (!keep.length) return;
    const kid = new Set(keep.map(w => w.id)), n = dxfCrea(keep, 'Da DXF ' + dxfS.name.replace(/\.dxf$/i, ''), dxfS.res.inf.filter(o => kid.has(o.w)), dxfS.res.scale.filter(c => !dxfS.off.has(c.id)), false, dxfS.solo !== null, ui.dxfDa === 'nuovo' ? R : null); dlg.close(); dxfS = null; arcPut(n);
    if (n === R) { ui.nuovo = null; ui.sel = null; ui.undo = []; ui.redo = []; ui.fitted = false; vai('pianta'); save(); } else openRilievo(n); toast('Rilievo creato dal DXF: ora scrivi le misure sul posto.'); return; }
  if (t.id === 'dxPiano') { const keep = dxfS.res.muri.filter(w => !dxfS.off.has(w.id)); if (!keep.length || R.demo) return;
    const gn = dxfS.solo !== null ? dxfS.gr[dxfS.solo].nome : dxfS.gr.length === 1 ? dxfS.gr[0].nome : '', nm = prompt('Nome del nuovo piano:', gn || (R.piani.length ? 'Piano primo' : 'Piano terra')); if (!nm) return;
    const kid = new Set(keep.map(w => w.id)); dxfCrea(keep, nm, dxfS.res.inf.filter(o => kid.has(o.w)), dxfS.res.scale.filter(c => !dxfS.off.has(c.id)), true, dxfS.solo !== null);
    dlg.close(); dxfS = null; ui.sel = null; ui.undo = []; ui.redo = []; ui.fitted = false; render(); save(); toast('Piano creato dal DXF: ora scrivi le misure sul posto.'); return; }
  if (t.dataset && t.dataset.gr !== undefined) { const i = +t.dataset.gr; dxfS.solo = i < 0 ? null : i; dxfS.off = new Set(); if (i >= 0) { const g = dxfS.gr[i]; dxfS.res.muri.forEach(w => { if (!g.ids.has(w.id)) dxfS.off.add(w.id); }); dxfS.res.scale.forEach(c => { if (!g.ids.has(c.id)) dxfS.off.add(c.id); }); } dxfDisegna(); return; }
  const w = t.closest && t.closest('[data-dw]'); if (w) { const id = +w.dataset.dw; if (dxfS.off.has(id)) dxfS.off.delete(id); else dxfS.off.add(id); dxfDisegna(); }
});
$('#dDxf').addEventListener('change', e => {
  const t = e.target; if (!dxfS) return;
  if (t.name === 'dxu') { dxfS.f = parseFloat(t.value); return; }
  if (t.dataset.dl !== undefined) { dxfS.grp[t.dataset.dl] = t.value; dxfPasso1(); }
});

/* ================= avvio ================= */
R = load() || demo();
tab = 'home';
render();







