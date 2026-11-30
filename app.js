'use strict';
const VERSION = 'v19';

// Rutina: [grupo, nombre, código de la imagen en el paquete privado]
const A = [
  ['Pecho', 'Aperturas en máquina', '0596'], ['Pecho', 'Press inclinado en Smith', '0757'],
  ['Pecho', 'Press inclinado en máquina', '1299'], ['Pecho', 'Fondos para pecho', '0251'],
  ['Hombro', 'Press de hombro en máquina', '1454'], ['Hombro', 'Elevación frontal', '0310'],
  ['Hombro', 'Face pull con cuerda', '0203'], ['Hombro', 'Elevación lateral en polea', '3880'],
  ['Tríceps', 'Extensión de tríceps de pie', '0430'], ['Tríceps', 'Extensión en polea con barra', '0241'],
  ['Tríceps', 'Extensión sobre la cabeza en polea', '0194']
];
const B = [
  ['Bíceps', 'Curl martillo', '0313'], ['Bíceps', 'Curl alterno con mancuernas', '0285'], ['Bíceps', 'Curl con barra', '0031'],
  ['Espalda', 'Remo sentado en polea', '0239'], ['Espalda', 'Jalón al pecho', '0197'], ['Espalda', 'Remo en máquina agarre estrecho', '0588']
];
const PLAN = [['Lun', A], ['Mar', B], ['Jue', A], ['Vie', B]];
const CLASE = { 'Pecho': 'pecho', 'Hombro': 'hombro', 'Tríceps': 'triceps', 'Bíceps': 'biceps', 'Espalda': 'espalda' };
const CODIGOS = new Set([...A, ...B].map(x => x[2]));
const ICONO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/></svg>';

// Día: lun→Lun, mar→Mar, mié/jue→Jue, vie→Vie, fin de semana→Lun
let dia = { 1: 0, 2: 1, 3: 2, 4: 2, 5: 3 }[new Date().getDay()] ?? 0;
let IMG = {};

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function pintar() {
  $('dias').innerHTML = PLAN.map(([d, x], i) => `<button class="dia" data-i="${i}" aria-pressed="${i === dia}"><span>${d}</span><b>${x.length}</b><small>ejercicios</small></button>`).join('');
  const L = PLAN[dia][1];
  $('lista').innerHTML = [...new Set(L.map(x => x[0]))].map(g => {
    const e = L.filter(x => x[0] === g);
    return `<section><div class="cab"><h2>${g}</h2><span class="chip"><span class="punto g-${CLASE[g]}"></span>${e.length} ejercicios</span></div>${e.map(([, n, c]) =>
      `<div class="ej"><span class="foto">${IMG[c] ? `<img src="${IMG[c]}" alt="${esc(n)}" decoding="async">` : ICONO}</span><b>${esc(n)}</b><small>3 series</small></div>`).join('')}</section>`;
  }).join('');
  const n = Object.keys(IMG).length;
  $('estado').textContent = n ? `Mi Gym ${VERSION} · ${n} imágenes en este dispositivo` : `Mi Gym ${VERSION} · sin imágenes todavía`;
}

$('dias').addEventListener('click', ev => {
  const t = ev.target.closest('.dia'); if (!t) return;
  dia = +t.dataset.i; pintar(); window.scrollTo({ top: 0 });
});

// ---------- Descanso ----------
let fin = 0, tic = null;
function parar() { clearInterval(tic); tic = null; $('descanso').classList.remove('ver'); }
function mostrar() {
  const s = Math.max(0, Math.round((fin - Date.now()) / 1000));
  $('cuenta').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  if (!s) { parar(); try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} }
}
$('reloj').addEventListener('click', () => { fin = Date.now() + 90000; $('descanso').classList.add('ver'); mostrar(); clearInterval(tic); tic = setInterval(mostrar, 250); });
$('parar').addEventListener('click', parar);

// ---------- Imágenes privadas (IndexedDB, nunca en el repositorio) ----------
function idb() { return new Promise((ok, ko) => { const r = indexedDB.open('migym', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); }
async function imgCargar() {
  const db = await idb();
  return new Promise(ok => { const out = {}, c = db.transaction('img').objectStore('img').openCursor(); c.onsuccess = () => { const k = c.result; if (k) { out[k.key] = k.value; k.continue(); } else ok(out); }; c.onerror = () => ok(out); });
}
async function imgGuardar(obj) {
  const db = await idb();
  return new Promise((ok, ko) => { const t = db.transaction('img', 'readwrite'), s = t.objectStore('img'); s.clear(); for (const k in obj) s.put(obj[k], k); t.oncomplete = ok; t.onerror = () => ko(t.error); });
}
const imgValida = s => typeof s === 'string' && s.length < 600000 && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s);

$('importar').addEventListener('change', ev => {
  const f = ev.target.files[0]; if (!f) return;
  f.text().then(txt => {
    const d = JSON.parse(txt); if (!d || d.tipo !== 'migym-imagenes' || !d.img) throw 0;
    const nuevo = {}; for (const [k, s] of Object.entries(d.img)) if (CODIGOS.has(k) && imgValida(s)) nuevo[k] = s;
    if (!Object.keys(nuevo).length) throw 0;
    return imgGuardar(nuevo).then(() => { IMG = nuevo; pintar(); });
  }).catch(() => { $('estado').textContent = 'Ese archivo no es el paquete de imágenes de la rutina'; });
  ev.target.value = '';
});

(async () => {
  try {
    const todas = await imgCargar();
    for (const k in todas) if (CODIGOS.has(k)) IMG[k] = todas[k];
    if (Object.keys(todas).length > Object.keys(IMG).length) await imgGuardar(IMG);
  } catch (e) {}
  pintar();
})();
pintar();

if ('serviceWorker' in navigator) {
  const habia = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia) location.reload(); });
  navigator.serviceWorker.register('sw.js');
}
