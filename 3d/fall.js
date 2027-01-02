// Falling off. A rider on an open ride who runs into something comes off it: a slow bump is a small hop onto their bottom, a fast crash a long tumble.
// Nobody is ever hurt: they always get up by themselves, wave, run (or swim) back and climb on. Drivers of cars and boats stay in.
import * as T from "./three.js";
const V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt), PI = Math.PI, U = 1 / 80, turn = a => Math.atan2(Math.sin(a), Math.cos(a)), smooth = u => u * u * (3 - 2 * u);
export const FALL = { hard: 2.8, soft: 4.2 };   // metres a second straight into something; bales, tyres and buoys are kinder
// e: height, wet(x, z), near, half (edge of the world), oval, wall(x, z), G
export function makeFall(S, e) {
  const rag = new T.Group(), beast = S.R.beast, B = beast, piv = B ? V(B.hip[0], B.hip[1], 0) : V(-20, 97, 0), L = B ? (B.leg[0] + B.leg[1] + B.leg[2]) * B.k : 68, sole = 7, hw = B ? 9 : 7; rag.scale.setScalar(U); rag.rotation.order = "YZX"; let F = null, R = null;
  const own = (o) => ({ hip: [-20, 97, 0], bend: o.bend || 0, foot: o.f.map(([x, y, z]) => [piv.x + x * L, piv.y + y * L, z]), hand: o.h, knee: o.knee || (B ? [1, 0.35] : [1, 0.15]), toe: o.toe || 0, nose: o.nose || 0 });
  const stand = (B ? 0.9 : 0.95) * L * U + sole * U, down = B ? -B.pitch : 0;   // dinos lie and run level
  const P = {
    fly: t => own({ bend: 0.2, nose: down * 0.5, f: [[0.5, -0.6, 16], [-0.2, -0.75, -16]].map((q, i) => [q[0] + 0.15 * Math.sin(t * 13 + i * 2), q[1], q[2]]), h: [[12, 28, 30], [10, 24, -32]] }),
    curl: () => own({ bend: 1.35, nose: down, knee: [1, 0.6], f: [[0.42, -0.3, 9], [0.4, -0.34, -9]], h: [[22, -22, -3], [22, -22, 3]] }),
    lie: () => own({ bend: 0.05, nose: down, toe: -0.6, f: [[0.12, -0.9, 13], [-0.02, -0.93, -15]], h: F.back ? [[3, 6, 38], [2, -22, -32]] : [[4, 34, 18], [6, 12, -36]] }),
    sit: t => own({ bend: 0.12, nose: down + (B ? 0.35 : 0), knee: [0.4, 1], toe: 0.5, f: B ? [[0.55, -0.3, 14], [0.45, -0.3, -14]] : [[0.86, -0.1, 13], [0.7, -0.1, -13]], h: [[8, 27 + 2 * Math.sin(t * 14), -4], [-16, -33, -14]] }),   // one hand rubs the head
    stand: () => own({ bend: 0.06, nose: down, f: [[0.03, -(stand / U - sole) / L, hw], [-0.03, -(stand / U - sole) / L, -hw]], h: [[4, -40, 7], [4, -40, -7]] }),
    wave: t => own({ bend: 0.02, nose: down * 0.7, f: [[0.03, -(stand / U - sole) / L, hw + 2], [-0.03, -(stand / U - sole) / L, -hw - 2]], h: [[8, 40, 14 + 9 * Math.sin(t * 12)], [4, -34, -18]] }),
    run: t => { const k = F.ph, leg = a => { const c = Math.cos(a), s = Math.sin(a), y = (stand / U - sole) / L; return [0.42 * c, -y + Math.max(0, s) * 0.3 + 0.03]; }, a = leg(k), b = leg(k + PI); return own({ bend: 0.26, nose: down, f: [[a[0], a[1], hw], [b[0], b[1], -hw]], h: [[4 - 22 * Math.cos(k), -26, 6], [4 + 22 * Math.cos(k), -26, -6]] }); },
    tread: t => own({ bend: 0.1, nose: down * 0.4, f: [[0.25 * Math.sin(t * 6), -0.8, 12], [-0.25 * Math.sin(t * 6), -0.8, -12]], h: [[12, -8 + 6 * Math.sin(t * 6), 34], [12, -8 - 6 * Math.sin(t * 6), -34]] }),
    swim: t => { const k = F.ph, a = i => [14 + 6 * Math.sin(k + i), 36 * Math.cos(k + i), (i ? -1 : 1) * 14]; return own({ bend: -0.15, nose: down, toe: -0.8, f: [[0.12 * Math.sin(k * 2.4), -0.92, 9], [-0.12 * Math.sin(k * 2.4), -0.92, -9]], h: [a(0), a(PI)] }); }
  };
  const HIGH = { fly: 0.45, curl: 0.36, lie: B ? 0.24 : 0.17, sit: B ? 0.42 : 0.15, stand, wave: stand, run: stand - 0.03, tread: -0.28, swim: -0.1 };
  const go = st => { F.st = st; F.u = 0; F.a0 = [F.th, F.ro]; F.x0 = F.x; F.y0 = F.y; F.z0 = F.z; };
  function out() {   // never inside a wall, a tree, a person or a car
    for (const q of e.near(F.x, F.z)) { const h = q.box ? q.h || 7 : q.kind === "tree" || q.kind === "post" ? 5 : q.kind === "rock" ? q.r * 0.8 : 1.05; if (F.y - 0.3 - e.height(q.x, q.z) > h) continue; const dx = F.x - q.x, dz = F.z - q.z; let nx, nz, m;
      if (q.box) { const C = Math.cos(q.a), Z = Math.sin(q.a), px = dx * C - dz * Z, pz = dx * Z + dz * C, ox = q.w + 0.4 - Math.abs(px), oz = q.l + 0.4 - Math.abs(pz); if (ox <= 0 || oz <= 0) continue; const s = ox < oz ? Math.sign(px) || 1 : 0, r = s ? 0 : Math.sign(pz) || 1; m = Math.min(ox, oz); nx = s * C + r * Z; nz = -s * Z + r * C; }
      else { const d = Math.hypot(dx, dz) || 1, r = q.r + 0.35; if (d >= r) continue; m = r - d; nx = dx / d; nz = dz / d; }
      F.x += nx * m; F.z += nz * m; const v = F.vx * nx + F.vz * nz; if (v < 0) { F.vx -= nx * v * 1.3; F.vz -= nz * v * 1.3; } }
    if (e.oval) { const [a, b] = e.oval, k = Math.hypot(F.x / (a - 0.6), F.z / (b - 0.6)); if (k > 1) { F.x /= k; F.z /= k; F.vx *= 0.3; F.vz *= 0.3; } } const m = e.half - 5; F.x = clamp(F.x, -m, m); F.z = clamp(F.z, -m, m);
  }
  const flat = () => Math.round(F.goal / (2 * PI) - (B ? 0 : Math.sign(F.goal) * 0.25)) * 2 * PI;   // upright again, after whole turns
  const puff = (n, k) => { const w = e.wet(F.x, F.z), y = e.height(F.x, F.z); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = k * (0.4 + Math.random()); w ? S.dust.add(F.x + Math.cos(a) * 0.3, y + 0.1, F.z + Math.sin(a) * 0.3, Math.cos(a) * v, 1.5 + Math.random() * k * 1.3, Math.sin(a) * v, 0.9, 0.12, 0.7, [0.92, 0.97, 1], 0.55, 1, 8) : S.dust.add(F.x + Math.cos(a) * 0.3, y + 0.1, F.z + Math.sin(a) * 0.3, Math.cos(a) * v, 0.4 + Math.random(), Math.sin(a) * v, 0.8, 0.25, 1.2, e.snow ? [0.9, 0.94, 1] : e.tar ? [0.6, 0.6, 0.6] : [0.42, 0.31, 0.2], 0.35, 2.4, 0.3); } };
  const me = {
    get on() { return F; }, rag,
    // vx, vz: how the rider was moving; nx, nz: away from the thing; low: they fly over it
    start(b, vx, vz, nx, nz, into, low) {
      R = S.R; const p = S.p, k = clamp((into - 2.6) / 13, 0, 1), w = V(); R.hips.getWorldPosition(w); const tx = vx + nx * into, tz = vz + nz * into, over = low && k > 0.12, side = Math.sign(-tx * Math.sin(b.a) + tz * Math.cos(b.a)) || (Math.random() < 0.5 ? 1 : -1), small = k < 0.2;
      F = b.fall = { st: "fly", u: 0, t: 0, k, small, x: w.x, y: w.y, z: w.z, a: b.a, th: b.pitch + (b.wheelie || 0), ro: b.lean, back: !over, ph: 0, top: w.y, side, keep: !!S.p.wide || !!S.board || !!S.sea || !!(S.city && S.city.guest), nx, nz };
      const out0 = over ? -into * mix(0.5, 0.42, k) : small ? 1 : into * mix(0.3, 0.38, k); F.vx = tx * 0.6 + nx * out0; F.vz = tz * 0.6 + nz * out0; if (small) { F.vx -= Math.sin(b.a) * side * 2.1; F.vz += Math.cos(b.a) * side * 2.1; } else if (!over) { F.vx -= Math.sin(b.a) * side * 1.4; F.vz += Math.cos(b.a) * side * 1.4; } const h = Math.hypot(F.vx, F.vz), m = 6.6; if (h > m) { F.vx *= m / h; F.vz *= m / h; } F.vy = 1.7 + 4.4 * k + Math.min(2, Math.max(0, b.vy) * 0.3);
      const G = e.G, fall = Math.max(0.1, w.y - e.height(w.x, w.z)), air = (F.vy + Math.sqrt(F.vy * F.vy + 2 * G * fall)) / G; F.T = air + 0.15 + 0.55 * k; const n = small ? 0 : k > 0.72 ? 2 : k > 0.3 ? 1 : 0, s = F.back ? 1 : -1; F.goal = small ? 0 : B ? s * 2 * PI * n : s * (PI / 2 + 2 * PI * n); F.rgoal = B && !small ? side * 1.3 : 0; F.n = n; F.f0 = [F.th, F.ro];
      R.st.hip = [-20, 97, 0]; e.scene.add(rag); rag.add(R.g); R.g.position.copy(piv).negate(); return k;
    },
    // from one ride to another (found.js): the rider, who was at w, runs to the ride that stands ready and climbs on
    change(b, w, a) {
      R = S.R; F = b.fall = { st: "run", u: 0, t: 0, k: 0, small: true, x: w.x, y: w.y, z: w.z, a, th: 0, ro: 0, back: false, ph: 0, top: w.y, side: 1, keep: true, far: 1, nx: Math.cos(b.a), nz: Math.sin(b.a), a0: [0, 0], x0: w.x, y0: w.y, z0: w.z }; if (R.st) R.st.hip = [-20, 97, 0]; e.scene.add(rag); rag.add(R.g); R.g.position.copy(piv).negate();
    },
    // moves the rider; the bike is moved by the ride itself. True when they are back on
    step(b, dt) {
      if (!F) return true; F.t += dt; F.u += dt; const wet = e.wet(F.x, F.z), gy = e.height(F.x, F.z), st = F.st;
      if (st === "fly") {
        F.vy -= e.G * dt; F.x += F.vx * dt; F.y += F.vy * dt; F.z += F.vz * dt; out(); const g = e.height(F.x, F.z), hi = wet ? -0.5 : HIGH[F.small ? "sit" : F.t > F.T * 0.85 ? "lie" : F.n ? "curl" : "lie"];
        if (F.y <= g + hi) { if (!F.hit) { F.hit = F.t; S.snd.land(0.25 + 0.6 * F.k); if (wet) S.snd.splash(0.3 + 0.6 * F.k); puff(8 + F.k * 22 | 0, 1 + 2.5 * F.k); if (wet) { F.vx *= 0.35; F.vz *= 0.35; } } if (wet) { F.y = Math.max(F.y, g - 0.8); F.vy *= 0.5; if (F.t - F.hit > 0.3) return go("float"), false; } else { F.y = g + hi; F.vy = F.vy < -4 && F.k > 0.45 && !F.boing ? (F.boing = 1, -F.vy * 0.28) : Math.max(0, F.vy); } }
        if (F.hit && !wet) { const q = Math.exp(-(F.n ? 3 : 4.5) * dt); F.vx *= q; F.vz *= q; if (F.t > F.T) { F.vx *= Math.exp(-6 * dt); F.vz *= Math.exp(-6 * dt); if (Math.hypot(F.vx, F.vz) < 0.4 || F.t > F.T + 0.6) { F.vx = F.vz = 0; go("down"); } } }
        const u = clamp(F.t / F.T, 0, 1), k = 1 - Math.pow(1 - u, 1.6); F.th = mix(F.f0[0], F.goal, k); F.ro = mix(F.f0[1], F.rgoal, smooth(u)); if (F.t > 6) go("down"); return false;
      }
      const sea = wet && st !== "mount", hold = h => { F.y += (gy + h - F.y) * ease(12, dt); if (F.y < gy + h - 0.45) F.y = gy + h - 0.45; };
      if (st === "float") { F.th = mix(F.a0[0], Math.round(F.a0[0] / (2 * PI)) * 2 * PI, smooth(clamp(F.u / 0.5, 0, 1))); F.ro *= Math.exp(-6 * dt); F.y += (gy + HIGH.tread + 0.05 * Math.sin(F.t * 4) - F.y) * ease(5, dt); if (F.u > 0.7 + 0.7 * F.k) { F.th = 0; if (F.k > 0.3) S.say("I'm okay! 👍", 1300); go("run"); } return false; }
      if (st === "down") { const u = F.small ? 1 : smooth(clamp((F.u - 0.12) / 0.4, 0, 1)); if (!F.small) { F.th = mix(F.a0[0], flat(), u); F.ro = mix(F.a0[1], 0, u); } hold(mix(HIGH.lie, HIGH.sit, u)); if (F.u > (F.small ? 0.5 : 0.7 + 0.4 * F.k)) go("rise"); return false; }
      if (st === "rise") { const u = smooth(clamp(F.u / 0.4, 0, 1)), full = flat(); F.th = mix(F.a0[0], full, u); F.ro = mix(F.a0[1], 0, u); F.y = gy + mix(F.y0 - gy, stand, u); if (u >= 1) { F.th = 0; if (F.k > 0.3) S.say("I'm okay! 👍", 1300); go(F.k > 0.3 ? "wave" : "run"); } return false; }
      if (st === "wave") { hold(HIGH.wave); if (F.u > 0.45) go("run"); return false; }
      if (st === "run") {   // back to the nearer side of the ride
        const wide = S.p.dune ? S.p.wide / 80 + 0.45 : S.p.car ? 1.35 : S.boat ? 1.5 : S.p.wide ? 1 : S.sea ? 0.95 : 0.62, c = Math.cos(b.a), s = Math.sin(b.a), d1 = -(F.x - b.x) * s + (F.z - b.z) * c, sd = F.sd || (F.sd = d1 >= 0 ? 1 : -1), bx = b.x - s * sd * wide - c * 0.2, bz = b.z + c * sd * wide - s * 0.2, dx = bx - F.x, dz = bz - F.z, d = Math.hypot(dx, dz), v = Math.min(Math.max(sea ? 4.6 : 6.8, (F.d0 = F.d0 || d) / 1.9), Math.max(1.8, d * 2.6)) * (F.u > 3 ? 1.8 : 1), m = Math.min(d, v * dt);
        F.near = d < 1.3; if (d > 0.02) { F.x += dx / d * m; F.z += dz / d * m; if (d > 0.4) F.a += turn(Math.atan2(dz, dx) - F.a) * ease(10, dt); } if (d > 1) out(); F.ph += v * dt * (sea ? 2.4 : 2.9); F.vis = clamp(d * 2, 0, 1); hold(sea ? HIGH.swim : HIGH.run); F.th += ((sea && d > 0.5 ? B ? 0 : -1.2 : 0) - F.th) * ease(6, dt);
        if ((d < 0.25 && (Math.abs(b.lean) < 0.3 || F.u > 3)) || F.u > 6) { go("mount"); } return false;
      }
      return F.u > 0.5;
    },
    pose() { const st = F.st, t = F.t, wet = e.wet(F.x, F.z); if (st === "fly") return F.small ? "sit" : F.n && F.t > F.T * 0.12 && F.t < F.T * 0.8 ? "curl" : F.t > F.T * 0.8 ? "lie" : "fly"; return { float: "tread", down: F.small || F.u > 0.2 ? "sit" : "lie", rise: F.u < 0.12 ? "sit" : "stand", wave: "wave", run: wet ? F.vis > 0.9 ? "swim" : "tread" : F.vis > 0.35 ? "run" : "stand", mount: null }[st]; },
    // the rider's place in the picture, after the bike has been moved
    draw(b, p) {
      const n = me.pose(); let x = F.x, y = F.y, z = F.z, a = F.a, th = F.th, ro = F.ro; if (F.st === "mount") { const u = smooth(clamp(F.u / 0.5, 0, 1)), w = p.body.localToWorld(piv.clone()); x = mix(F.x0, w.x, u); z = mix(F.z0, w.z, u); y = mix(F.y0, w.y, u) + Math.sin(u * PI) * 0.35; a = F.a + turn(b.a - F.a) * u; th = mix(F.a0[0], b.pitch, u); ro = b.lean * u; }
      rag.position.set(x, y, z); rag.rotation.set(ro, -a, th, "YZX"); return n ? P[n](F.t) : null;
    },
    end() { if (!F) return; F = null; S.b.fall = null; rag.removeFromParent(); R.g.position.set(0, 0, 0); S.p.body.add(R.g); if (S.cab) R.g.visible = false; }
  };
  return me;
}
