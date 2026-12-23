'use strict';
// Physique : arène décrite par une fonction de distance, ballon, véhicules.
// Repère : y vers le haut, l'équipe 0 attaque vers +z. Avant du véhicule = +Z local, droite = -X local.
const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;

const AR = { W: 38, L: 54, H: 22, C: 22, R: 7, RT: 5, GW: 9.5, GH: 7, GD: 7 };
const TUNE = {
  g: 13, drive: 23, boostMax: 37, sonic: 34, accel: 19, brake: 46, coast: 6,
  boostGround: 19, boostAir: 25, burn: 30, jump: 7.6, hold: 15, holdT: 0.2,
  dodge: 10.5, dodgeT: 0.62, dodgeWindow: 1.4, ballR: 1.85, ballMax: 58, bounce: 0.63
};

const filletR = (ax, az) => az > AR.L - 12 ? AR.R * clamp((ax - AR.GW) / 6, 0, 1) : AR.R;
const corner = (a, b, r) => a < r && b < r ? r - Math.hypot(r - a, r - b) : Math.min(a, b);

// Distance signée à la paroi la plus proche (positive à l'intérieur).
function arenaDist(x, y, z) {
  const ax = Math.abs(x), az = Math.abs(z);
  const qx = ax - (AR.W - AR.C), qz = az - (AR.L - AR.C);
  const dw = AR.C - (Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0));
  let wall = dw;
  if (az > AR.L - 14) {
    const db = Math.min(AR.GW - ax, AR.GH - y);
    if (db > 0) wall = dw > 0 ? Math.hypot(dw, db) : Math.min(db, AR.L + AR.GD - az);
    else if (dw < 0) wall = Math.max(dw, db);
  }
  const low = corner(wall, y, filletR(ax, az));
  return y > AR.H / 2 ? Math.min(low, corner(wall, AR.H - y, AR.RT)) : low;
}
function arenaNormal(p, out) {
  const e = 0.02;
  return out.set(
    arenaDist(p.x + e, p.y, p.z) - arenaDist(p.x - e, p.y, p.z),
    arenaDist(p.x, p.y + e, p.z) - arenaDist(p.x, p.y - e, p.z),
    arenaDist(p.x, p.y, p.z + e) - arenaDist(p.x, p.y, p.z - e)).normalize();
}

const _n = new V3(), _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _e = new V3(), _q = new Q4(), _q2 = new Q4();

class Ball {
  constructor() { this.p = new V3(0, 2, 0); this.v = new V3(); this.w = new V3(); this.q = new Q4(); this.r = TUNE.ballR; this.floor = false; }
  copy(b) { this.p.copy(b.p); this.v.copy(b.v); this.w.copy(b.w); this.r = b.r; return this; }
  step(dt) {
    const { p, v, w, r } = this;
    v.y -= TUNE.g * dt;
    v.multiplyScalar(1 - 0.035 * dt);
    if (v.length() > TUNE.ballMax) v.setLength(TUNE.ballMax);
    p.addScaledVector(v, dt);
    const d = arenaDist(p.x, p.y, p.z);
    this.floor = false; this.impact = 0;
    if (d < r) {
      const n = arenaNormal(p, _n);
      p.addScaledVector(n, r - d);
      this.floor = n.y > 0.8;
      const vn = v.dot(n);
      if (vn < 0) {
        this.impact = -vn;
        const e = vn > -1.4 ? 0 : TUNE.bounce;
        v.addScaledVector(n, -(1 + e) * vn);
        // glissement au contact : le frottement convertit une partie en rotation
        const slip = _a.copy(v).addScaledVector(n, -v.dot(n)).sub(_b.crossVectors(w, n).multiplyScalar(r));
        const s = slip.length();
        if (s > 1e-4) {
          const j = Math.min(s * 0.29, 0.35 * -vn * (1 + e));
          slip.multiplyScalar(j / s);
          v.sub(slip);
          w.addScaledVector(_b.crossVectors(n, slip), 2.5 / r);
        }
      }
    }
    const wl = w.length();
    if (wl > 0.001) {
      if (wl > 14) w.multiplyScalar(14 / wl);
      this.q.premultiply(_q.setFromAxisAngle(_a.copy(w).normalize(), Math.min(wl, 14) * dt));
      this.q.normalize();
    }
  }
}

// Mêmes performances pour toutes ; seule la boîte de collision change (largeur, hauteur, longueur).
const CLEAR = 0.32; // garde au sol
const CHASSIS = {
  cetoine: { name: 'Cétoine', note: 'Coupé compact, haut et court. Polyvalent, idéal pour débuter.', w: 2.04, h: 1.06, l: 3.46 },
  carabe: { name: 'Carabe', note: 'Prototype d’endurance, long et plat. Tirs puissants et précis.', w: 2.02, h: 0.86, l: 4.02 },
  frelon: { name: 'Frelon', note: 'Monoplace à bulle, fin et bas. Vif dans les airs.', w: 1.98, h: 0.92, l: 3.66 },
  mante: { name: 'Mante', note: 'Grand break de sport. Toit long, parfait pour dribbler.', w: 1.98, h: 0.98, l: 3.86 },
  lucane: { name: 'Lucane', note: 'Pick-up de raid, large et haut. Solide en duel et au but.', w: 2.1, h: 1.1, l: 3.56 }
};
const noInput = () => ({ thr: 0, sx: 0, sy: 0, roll: 0, jump: false, boost: false, slide: false });

class Car {
  constructor(team, type) {
    this.team = team; this.type = type; this.box = CHASSIS[type];
    this.p = new V3(); this.v = new V3(); this.w = new V3(); this.q = new Q4();
    this.f = new V3(); this.u = new V3(); this.x = new V3(); this.n = new V3(0, 1, 0);
    this.in = noInput(); this.boost = 33; this.st = { but: 0, passe: 0, arret: 0, tir: 0, demo: 0, touche: 0, pts: 0 };
    this.ride = this.box.h / 2 + CLEAR;
    this.reset(0, 0, 0);
  }
  reset(x, z, yaw) {
    this.p.set(x, this.ride, z); this.v.set(0, 0, 0); this.w.set(0, 0, 0);
    this.q.setFromAxisAngle(_a.set(0, 1, 0), yaw);
    this.grounded = true; this.canDodge = false; this.jumped = false; this.air = 0; this.jt = 9; this.dt = 9;
    this.prevJump = false; this.stuck = this.low = 0; this.dead = 0; this.lastHit = 9; this.boosting = false; this.steer = 0; this.ev = [];
    this.axes();
  }
  axes() { this.f.set(0, 0, 1).applyQuaternion(this.q); this.u.set(0, 1, 0).applyQuaternion(this.q); this.x.set(1, 0, 0).applyQuaternion(this.q); }
  spin(axis, ang) { this.q.premultiply(_q.setFromAxisAngle(axis, ang)).normalize(); }
  get sonic() { return this.v.lengthSq() > TUNE.sonic * TUNE.sonic; }

  step(dt, freeBoost) {
    if (this.dead > 0) return;
    const i = this.in, T = TUNE, v = this.v, p = this.p;
    this.jt += dt; this.dt += dt; this.lastHit += dt;
    this.axes();
    const press = i.jump && !this.prevJump; this.prevJump = i.jump;
    const d = arenaDist(p.x, p.y, p.z), n = arenaNormal(p, this.n);
    const was = this.grounded;
    this.grounded = d < this.ride + (was ? 0.35 : 0.12) && this.u.dot(n) > 0.72 && this.jt > 0.12 && (this.dt > T.dodgeT || this.dt > 0.14);
    if (this.grounded && !was) { this.w.set(0, 0, 0); this.dt = 9; this.ev.push('land'); }

    this.boosting = i.boost && (this.boost > 0 || freeBoost);
    if (this.boosting && !freeBoost) this.boost = Math.max(0, this.boost - T.burn * dt);
    v.y -= T.g * dt;

    if (this.grounded) this.drive(dt, d, n, press); else this.fly(dt, press, n, d);
    const cap = T.boostMax, s = v.length();
    if (s > cap) v.multiplyScalar(Math.max(cap / s, 1 - 1.5 * dt));
    p.addScaledVector(v, dt);
    this.axes();
    this.collideArena(dt);
  }
  drive(dt, d, n, press) {
    const i = this.in, T = TUNE, v = this.v, u = this.u;
    this.air = 0; this.canDodge = true; this.jumped = false; this.stuck = this.low = 0; this.freeFall = true;
    // la caisse suit la surface
    const ax = _a.crossVectors(u, n), sn = ax.length();
    if (sn > 1e-5) this.spin(ax.multiplyScalar(1 / sn), Math.asin(Math.min(1, sn)) * (1 - Math.exp(-18 * dt)));
    this.axes();
    const vn = v.dot(n);
    if (d < this.ride) { this.p.addScaledVector(n, (this.ride - d) * 0.35); if (vn < 0) v.addScaledVector(n, -vn); }
    else v.addScaledVector(n, -(n.y > 0.9 ? 4 : v.lengthSq() > 150 ? 17 : 7) * dt);

    let vf = v.dot(this.f);
    const vr = v.dot(this.x);
    let a = 0;
    if (this.boosting) a = vf < T.boostMax ? T.boostGround + (vf < 0 ? T.brake : 0) : 0;
    const thr = this.boosting ? 1 : i.thr;
    if (Math.abs(thr) < 0.05) { const c = Math.min(Math.abs(vf), T.coast * dt); vf -= Math.sign(vf) * c; }
    else if (thr * vf < -0.5) a += Math.sign(thr) * T.brake;
    else if (Math.abs(vf) < T.drive) a += thr * T.accel * (1.08 - Math.abs(vf) / T.drive);
    else if (!this.boosting) a -= Math.sign(vf) * 2;
    vf += a * dt;
    // direction : le rayon de braquage augmente avec la vitesse
    this.steer += (i.sx - this.steer) * (1 - Math.exp(-16 * dt));
    const sp = Math.abs(vf), k = sp < 12 ? lerp(0.2, 0.13, sp / 12) : lerp(0.13, 0.05, (sp - 12) / 25);
    this.spin(this.u, -this.steer * vf * k * (i.slide ? 1.75 : 1) * dt);
    const grip = Math.exp(-(i.slide ? 1.3 : 13) * dt);
    const old = _c.copy(this.f);
    this.axes();
    const keep = v.dot(n);
    // l'adhérence ramène la vitesse vers l'avant de la caisse
    if (i.slide) { v.addScaledVector(old, vf - v.dot(old)); v.addScaledVector(this.x, v.dot(this.x) * (grip - 1)); }
    else v.copy(this.f).multiplyScalar(vf).addScaledVector(this.x, vr * grip).addScaledVector(n, keep);
    if (press) { v.addScaledVector(this.u, T.jump); this.jt = 0; this.jumped = true; this.grounded = false; this.ev.push('jump'); }
  }
  fly(dt, press, n, d) {
    const i = this.in, T = TUNE, v = this.v;
    this.air += dt; this.low = d < 2.4 && !(this.boosting && v.lengthSq() > 36) ? this.low + dt : 0; // durée passée au ras du sol sans y poser les roues
    if (this.jumped && this.jt < T.holdT && i.jump) v.addScaledVector(this.u, T.hold * dt);
    if (this.jumped && this.jt > T.dodgeWindow) this.canDodge = false;
    if (press && this.canDodge) {
      this.canDodge = false;
      const m = Math.hypot(i.sx, i.sy);
      if (m > 0.35) {
        const sx = i.sx / m, sy = i.sy / m;
        const f = _a.set(this.f.x, 0, this.f.z);
        if (f.lengthSq() < 0.05) f.set(-this.u.x, 0, -this.u.z);
        f.normalize();
        v.addScaledVector(f, sy * T.dodge);
        v.x += -f.z * sx * T.dodge; v.z += f.x * sx * T.dodge;
        if (v.y > 0) v.y *= 0.5;
        this.dt = 0; this.dx = sx; this.dy = sy; this.ev.push('dodge');
      } else { v.addScaledVector(this.u, T.jump); this.ev.push('jump'); }
    }
    if (this.dt < T.dodgeT) {
      // pirouette ; tirer le stick à l'opposé annule la rotation avant/arrière (demi-tour salto)
      const cancel = clamp(-i.sy * Math.sign(this.dy) * 1.4, 0, 1), rate = 2 * Math.PI / T.dodgeT;
      this.w.set(0, 0, 0).addScaledVector(this.x, this.dy * rate * (1 - cancel)).addScaledVector(this.f, this.dx * rate + i.roll * 4);
      if (v.y < 0 && this.dt < 0.25) v.y *= 1 - 5 * dt;
    } else {
      const roll = i.roll || (i.slide ? i.sx : 0), yaw = i.slide ? 0 : i.sx;
      const wx = this.w.dot(this.x), wy = this.w.dot(this.u), wz = this.w.dot(this.f);
      const damp = (w, c, k) => -w * k * (1 - 0.75 * Math.abs(c));
      this.w.addScaledVector(this.x, (i.sy * 17 + damp(wx, i.sy, 5)) * dt)
        .addScaledVector(this.u, (-yaw * 13 + damp(wy, yaw, 5)) * dt)
        .addScaledVector(this.f, (roll * 30 + damp(wz, roll, 6)) * dt);
      if (this.w.length() > 5.8) this.w.setLength(5.8);
    }
    v.addScaledVector(this.f, (this.boosting ? T.boostAir : i.thr * 1.4) * dt);
    const wl = this.w.length();
    if (wl > 1e-4) this.spin(_a.copy(this.w).multiplyScalar(1 / wl), wl * dt);
    // sur le toit, le flanc ou coincé contre une autre voiture : on se redresse
    if (this.stuck > 0.35 || (press && this.stuck > 0.05) || this.low > 1) {
      // en travers d'un arrondi trop court (à côté des poteaux), viser le sol ne suffit pas : se remettre à plat et s'écarter du mur
      const wedged = this.low > 1.5, up = wedged ? _d.set(0, 1, 0) : n, ax = _a.crossVectors(this.u, up);
      if (ax.lengthSq() < 0.01) ax.copy(this.f);
      this.w.set(0, 0, 0);
      this.spin(ax.normalize(), 5 * dt);
      if (wedged) { v.x += n.x * 22 * dt; v.z += n.z * 22 * dt; }
      if (this.u.dot(up) <= 0.72) { if (d < 1.9) v.addScaledVector(up, 26 * dt); } else if (!wedged) v.addScaledVector(n, -14 * dt);
    }
  }
  collideArena(dt) {
    const { w, h, l } = this.box; let hit = false;
    if (arenaDist(this.p.x, this.p.y, this.p.z) > 2.6) { this.stuck = 0; return; }
    for (let k = 0; k < 8; k++) {
      const r = _b.copy(this.x).multiplyScalar(k & 1 ? w / 2 : -w / 2).addScaledVector(this.u, k & 2 ? h / 2 : -h / 2).addScaledVector(this.f, k & 4 ? l / 2 : -l / 2);
      const c = _c.copy(this.p).add(r), d = arenaDist(c.x, c.y, c.z);
      if (d >= 0) continue;
      const n = arenaNormal(c, _n); hit = true;
      this.p.addScaledVector(n, -d * 0.6);
      const vc = _d.crossVectors(this.w, r).add(this.v), vn = vc.dot(n);
      if (vn >= 0) continue;
      const rn = _e.crossVectors(r, n), I = 1.6, j = -(vn < -4 ? 1.25 : 1) * vn / (1 + rn.lengthSq() / I);
      this.v.addScaledVector(n, j * 0.8);
      if (!this.grounded) this.w.addScaledVector(rn, j / I * 0.6);
      this.v.addScaledVector(vc.addScaledVector(n, -vn), -0.012);
    }
    if (hit && !this.grounded) this.stuck += dt; else if (!hit) this.stuck = Math.max(0, this.stuck - dt * 2);
  }
}

// Renvoie la force de la touche, ou 0.
function hitBall(car, ball) {
  if (car.dead > 0) return 0;
  const { w, h, l } = car.box, rel = _a.copy(ball.p).sub(car.p);
  if (rel.lengthSq() > 25 + ball.r * ball.r * 3) return 0;
  const lx = rel.dot(car.x), ly = rel.dot(car.u), lz = rel.dot(car.f);
  const cp = _b.copy(car.x).multiplyScalar(clamp(lx, -w / 2, w / 2)).addScaledVector(car.u, clamp(ly, -h / 2, h / 2)).addScaledVector(car.f, clamp(lz, -l / 2, l / 2));
  const n = _n.copy(rel).sub(cp), d = n.length();
  if (d >= ball.r) return 0;
  if (d < 1e-3) n.copy(rel).normalize(); else n.multiplyScalar(1 / d);
  ball.p.addScaledVector(n, (ball.r - d) * 0.9); car.p.addScaledVector(n, (d - ball.r) * 0.1);
  if (!car.grounded && n.dot(car.u) < -0.85 && !car.canDodge) { car.canDodge = true; car.jumped = false; car.ev.push('reset'); }
  const vr = _d.crossVectors(car.w, cp).multiplyScalar(0.5).add(car.v).negate().add(ball.v), vn = vr.dot(n);
  if (vn >= 0) return 0;
  const j = -1.18 * vn, speed = -vn;
  ball.v.addScaledVector(n, j * 0.87); car.v.addScaledVector(n, -j * 0.13);
  const t = vr.addScaledVector(n, -vn), ts = t.length();
  if (ts > 1e-3) { t.multiplyScalar(-Math.min(ts * 0.25, j * 0.3) / ts); ball.v.add(t); ball.w.addScaledVector(_e.crossVectors(n, t), -1.2 / ball.r); }
  if (speed > 4 && car.lastHit > 0.12) {
    // coup de tête : part du centre du véhicule vers le ballon, aplati, pour des tirs lisibles
    const k = _e.copy(ball.p).sub(car.p); k.y *= 0.45; k.addScaledVector(car.f, -0.3 * k.dot(car.f)).normalize();
    ball.v.addScaledVector(k, Math.min(speed, 45) * 0.5);
  }
  if (speed > 1.5) car.lastHit = 0;
  return speed;
}

// Contact entre véhicules : renvoie la victime si le choc est assez rapide.
function hitCars(a, b) {
  if (a.dead > 0 || b.dead > 0 || a.p.distanceToSquared(b.p) > 16) return null;
  let out = null;
  for (const s of [-0.8, 0.8]) for (const t of [-0.8, 0.8]) {
    const d = _a.copy(a.p).addScaledVector(a.f, s).sub(b.p).addScaledVector(b.f, -t), len = d.length(), r = (a.box.w + b.box.w) / 2 * 0.98;
    if (len >= r || len < 1e-3) continue;
    d.multiplyScalar(1 / len);
    a.p.addScaledVector(d, (r - len) * 0.3); b.p.addScaledVector(d, (len - r) * 0.3);
    const va = -a.v.dot(d), vb = b.v.dot(d), vn = va + vb;
    if (vn <= 0) continue;
    if (a.team !== b.team && vn > 14) {
      if (a.sonic && va > vb && a.f.dot(d) < -0.6) { out = b; break; }
      if (b.sonic && vb > va && b.f.dot(d) > 0.6) { out = a; break; }
    }
    a.v.addScaledVector(d, vn * 0.6); b.v.addScaledVector(d, -vn * 0.6);
  }
  return out;
}

// Trajectoire à venir du ballon, partagée par les bots et les statistiques.
const PRED = { dt: 1 / 40, n: 130, pts: Array.from({ length: 130 }, () => new V3()), goal: 0, at: 0, b: new Ball() };
function predict(ball) {
  const b = PRED.b.copy(ball); PRED.goal = 0; PRED.at = 9;
  for (let i = 0; i < PRED.n; i++) {
    if (!PRED.goal) { b.step(PRED.dt); if (Math.abs(b.p.z) > AR.L + b.r * 0.6) { PRED.goal = Math.sign(b.p.z); PRED.at = i * PRED.dt; } }
    PRED.pts[i].copy(b.p);
  }
}

// Fleurs à nectar : 6 grandes, 28 petites.
const PADS = [];
{
  const add = (x, z, big) => PADS.push({ x, z, big, t: 0 });
  for (const s of [-1, 1]) { add(31, 21 * s, true); add(-31, 21 * s, true); add(0, 41 * s, true); }
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; add(Math.cos(a) * 13, Math.sin(a) * 13); }
  for (const s of [-1, 1]) for (const t of [-1, 1]) { add(29 * s, 7 * t); add(19 * s, 26 * t); add(10 * s, 24 * t); add(11 * s, 44 * t); add(23 * s, 40 * t); }
}
