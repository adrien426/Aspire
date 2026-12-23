'use strict';
// Manette tactile, clavier et vraie manette : tout aboutit au même état PAD.
const PAD = { x: 0, y: 0, lx: 0, ly: 0, cross: 0, circle: 0, square: 0, tri: 0, l1: 0, r1: 0, l2: 0, r2: 0, r3: 0, opt: 0 };
const PADSRC = { touch: { ...PAD }, keys: { ...PAD }, gp: { ...PAD } };
let device = matchMedia('(pointer:coarse)').matches ? 'touch' : 'keys';
const setDevice = d => { if (d !== device) { device = d; document.body.dataset.device = d; } };
document.body.dataset.device = device;

{
  const pad = document.getElementById('pad'), base = document.getElementById('stick'), knob = document.getElementById('knob');
  const btns = [...pad.querySelectorAll('[data-b]')], T = PADSRC.touch, ptr = new Map(); let boxes = [];
  const measure = () => { boxes = btns.filter(e => e.offsetParent !== null || getComputedStyle(e).display !== 'none').map(e => { const r = e.getBoundingClientRect(); return { e, k: e.dataset.b, x: r.left + r.width / 2, y: r.top + r.height / 2, hw: r.width / 2, hh: r.height / 2, round: e.classList.contains('face') }; }); };
  const inside = (b, x, y) => b.round ? Math.hypot(x - b.x, y - b.y) < b.hw * 1.46 : // les zones se chevauchent : un pouce entre rond et croix presse les deux
     Math.abs(x - b.x) < b.hw + 8 && Math.abs(y - b.y) < b.hh + 8;
  const update = () => {
    const now = {}; // L1 et R1 existent en double (en haut et près du pouce) : l'un ou l'autre suffit
    for (const b of boxes) { let on = false; for (const p of ptr.values()) if (!p.stick && !p.look && inside(b, p.x, p.y)) on = true; b.e.classList.toggle('on', on); now[b.k] = now[b.k] || on; }
    for (const k in now) if (T[k] !== +now[k]) { T[k] = +now[k]; if (now[k] && window.SET?.vib && navigator.vibrate) navigator.vibrate(8); }
  };
  const stick = p => {
    const R = base.offsetWidth * 0.42; let dx = p.x - p.ox, dy = p.y - p.oy; const m = Math.hypot(dx, dy);
    if (m > R) { p.ox += dx * (1 - R / m); p.oy += dy * (1 - R / m); dx *= R / m; dy *= R / m; }
    T.x = dx / R; T.y = -dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`;
  };
  pad.addEventListener('pointerdown', e => {
    e.preventDefault(); if (e.pointerType === 'touch') setDevice('touch'); measure();
    const p = { x: e.clientX, y: e.clientY }; pad.setPointerCapture?.(e.pointerId);
    const onBtn = boxes.some(b => inside(b, p.x, p.y)), r = pad.getBoundingClientRect();
    if (!onBtn && p.x < r.left + r.width * 0.48 && ![...ptr.values()].some(q => q.stick)) {
      const b = base.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2, near = Math.hypot(p.x - cx, p.y - cy) < b.width * 0.75;
      p.stick = true; p.ox = near ? cx : p.x; p.oy = near ? cy : p.y;
      stick(p);
    } else if (!onBtn) { p.look = true; p.ox = p.x; p.oy = p.y; } // glisser à droite, hors des boutons : regarder autour
    ptr.set(e.pointerId, p); update();
  });
  pad.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY; if (p.stick) stick(p); else if (p.look) { T.lx = clamp((p.x - p.ox) / 110, -1, 1); T.ly = clamp((p.oy - p.y) / 110, -1, 1); } else update(); });
  const up = e => { const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(e.pointerId); if (p.stick) { T.x = T.y = 0; knob.style.transform = ''; } if (p.look) T.lx = T.ly = 0; update(); };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, up);
  pad.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (e.cancelable && e.target.closest('#pad,canvas')) e.preventDefault(); }, { passive: false });
}

// souris : glisser sur l'image pour regarder autour, ou tourner la voiture dans les menus
{
  const c = document.getElementById('view'); let m = null;
  c.addEventListener('pointerdown', e => { if (e.target.id === 'c') m = { x: e.clientX, y: e.clientY, px: e.clientX }; });
  addEventListener('pointermove', e => { if (!m) return; window.onDrag?.(e.clientX - m.px); m.px = e.clientX; if (e.pointerType === 'mouse') { PADSRC.keys.lx = clamp((e.clientX - m.x) / 200, -1, 1); PADSRC.keys.ly = clamp((m.y - e.clientY) / 200, -1, 1); } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { m = null; PADSRC.keys.lx = PADSRC.keys.ly = 0; });
}

const KEYMAP = { Space: 'cross', ShiftLeft: 'circle', ShiftRight: 'circle', ControlLeft: 'square', KeyC: 'tri', KeyQ: 'l1', KeyE: 'r1', KeyV: 'r3' };
const held = new Set();
const keyState = () => {
  const K = PADSRC.keys, h = c => held.has(c); for (const k in K) if (k !== 'lx' && k !== 'ly') K[k] = 0;
  for (const c in KEYMAP) if (h(c)) K[KEYMAP[c]] = 1;
  K.r2 = +(h('KeyW') || h('ArrowUp')); K.l2 = +(h('KeyS') || h('ArrowDown'));
  K.x = (h('KeyD') || h('ArrowRight')) - (h('KeyA') || h('ArrowLeft')); K.y = K.r2 - K.l2;
};
addEventListener('keydown', e => {
  if (e.target.matches?.('input,select')) return;
  if (document.body.dataset.ui) { if (e.code === 'Escape') window.onOptions?.(); return; }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) window.onOptions?.(); return; }
  setDevice('keys'); held.add(e.code); keyState();
});
addEventListener('keyup', e => { held.delete(e.code); keyState(); });
addEventListener('blur', () => { held.clear(); keyState(); });

const gpPrev = {};
function pollPads() {
  const P = PADSRC.gp; let g = null;
  try { g = [...navigator.getGamepads()].find(p => p && p.connected); } catch { /* manette non autorisée ici */ }
  for (const k in P) P[k] = 0;
  if (g) {
    const b = n => g.buttons[n]?.value || +(g.buttons[n]?.pressed || 0), dz = v => Math.abs(v) < 0.14 ? 0 : v;
    P.x = dz(g.axes[0] || 0) || b(15) - b(14); P.y = -dz(g.axes[1] || 0) || b(12) - b(13);
    P.lx = dz(g.axes[2] || 0); P.ly = -dz(g.axes[3] || 0);
    ['cross', 'circle', 'square', 'tri', 'l1', 'r1', 'l2', 'r2'].forEach((k, n) => P[k] = b(n)); P.opt = b(9); P.r3 = b(11);
    if (Object.values(P).some(v => Math.abs(v) > 0.3)) setDevice('gp');
    const hit = k => P[k] > 0.5 && !(gpPrev[k] > 0.5);
    if (hit('opt')) window.onOptions?.();
    if (document.body.dataset.ui) {
      // navigation des menus à la manette
      const dir = P.y > 0.5 || P.x < -0.5 ? -1 : P.y < -0.5 || P.x > 0.5 ? 1 : 0;
      if (dir && !gpPrev.dir) { const L = [...document.querySelectorAll('.screen:not([hidden]) :is(button,input,select,summary)')].filter(e => e.offsetParent), i = L.indexOf(document.activeElement); L[(i + dir + L.length) % L.length]?.focus(); }
      gpPrev.dir = dir;
      if (hit('cross')) document.activeElement?.click?.();
      if (hit('circle')) document.querySelector('.screen:not([hidden]) [data-back]')?.click();
    }
    Object.assign(gpPrev, P);
  }
  const lock = document.body.dataset.ui;
  for (const k in PAD) { let v = 0; for (const s in PADSRC) if (Math.abs(PADSRC[s][k]) > Math.abs(v)) v = PADSRC[s][k]; PAD[k] = lock ? 0 : v; }
}

// Sons synthétisés
const SND = {
  ctx: null, on: true,
  start() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    try {
      const A = this.ctx = new (window.AudioContext || window.webkitAudioContext)(), out = this.out = A.createGain(); out.gain.value = 0.5; out.connect(A.destination);
      const nb = this.noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = nb.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
      const loop = (type, f, q) => { const s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(); s.buffer = nb; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl).connect(g).connect(out); s.start(); return { g, fl }; };
      this.crowd = loop('bandpass', 700, 0.6); this.jet = loop('bandpass', 1500, 0.8);
      const o = A.createOscillator(), o2 = A.createOscillator(), lp = A.createBiquadFilter(), g = A.createGain(); o.type = 'sawtooth'; o2.type = 'square'; lp.type = 'lowpass'; lp.frequency.value = 420; g.gain.value = 0; o.connect(lp); o2.connect(lp); lp.connect(g).connect(out); o.start(); o2.start(); this.eng = { o, o2, lp, g };
    } catch { this.ctx = null; }
  },
  frame(car, live, hype) {
    if (!this.ctx) return; const t = this.ctx.currentTime, s = (p, v) => p.setTargetAtTime(v, t, 0.06), on = this.on && live;
    const sp = car ? car.v.length() / 72 : 0; s(this.eng.o.frequency, 52 + sp * 120); s(this.eng.o2.frequency, 26.5 + sp * 60); s(this.eng.lp.frequency, 250 + sp * 900);
    s(this.eng.g.gain, on ? 0.07 : 0); s(this.jet.g.gain, on && car?.boosting ? 0.16 : 0); s(this.crowd.g.gain, on ? 0.03 + hype * 0.22 : 0);
  },
  tone(f, d = 0.15, type = 'sine', vol = 0.3, to = f, at = 0) { if (!this.ctx || !this.on) return; const A = this.ctx, t = A.currentTime + at, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d); },
  hit(s) { const v = clamp(s / 40, 0.05, 1); this.tone(190, 0.2, 'sine', v * 0.8, 55); this.tone(900, 0.05, 'triangle', v * 0.25, 300); },
  // souffle : bruit filtré, pour les explosions et les pirouettes
  puff(d = 0.5, f = 900, vol = 0.4, to = 80) { if (!this.ctx || !this.on) return; const A = this.ctx, t = A.currentTime, s = A.createBufferSource(), l = A.createBiquadFilter(), g = A.createGain(); s.buffer = this.noise; l.type = 'lowpass'; l.frequency.setValueAtTime(f, t); l.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(l).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + d); },
  // corne de stade puis arpège
  goal() { this.puff(1.6, 2600, 0.9, 60); this.tone(80, 1.3, 'sine', 0.9, 26); for (const f of [146.8, 220, 293.7]) for (const d of [0, 1.5]) this.tone(f + d, 1.5, 'sawtooth', 0.09, f + d, 0.12); [0, 4, 7, 12, 16].forEach((n, k) => this.tone(587 * 2 ** (n / 12), 0.6, 'triangle', 0.16, 587 * 2 ** (n / 12), 0.35 + k * 0.09)); }
};
