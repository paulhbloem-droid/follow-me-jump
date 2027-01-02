// The heroes doing sport (3d/sports.js): the same 3D heroes as the riders (3d/riders.js), here running, jumping, throwing, swimming and flying on their own two feet.
// A pose is given in metres. Feet are measured from the hips, hands from the shoulder: x forwards, y up, z to the right. [0] is the right side, [1] the left.
import * as T from "./three.js";
import { dice } from "./dice.js";
import { load, skin, flipZ } from "./bikes.js";
import { HEROES, makeRider, poseRider } from "./riders.js";
import { outfit } from "./dress.js";
const V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, PI = Math.PI, U = 1 / 80, LEG = 67.8, SOLE = 7;
export const FREE = ["kenji", "juniper", "rover", "kit", "fireman", "officer", "sprocket", "owlivia"];   // heroes without a PIN: only they turn up as rivals
const lerp3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
export function blend(a, b, t) {   // from one pose to another
  if (t <= 0) return a; if (t >= 1) return b; const o = Object.assign({}, a, b), n = k => mix(a[k] || 0, b[k] || 0, t); for (const k of ["bend", "tip", "head", "yaw", "roll", "look", "lay"]) o[k] = n(k); o.f = a.f.map((v, i) => lerp3(v, b.f[i], t)); o.h = a.h.map((v, i) => lerp3(v, b.h[i], t)); const T0 = p => p.toe || [0, 0], E0 = p => p.elbow || ELB; o.toe = T0(a).map((v, i) => mix(v, T0(b)[i], t)); o.elbow = E0(a).map((v, i) => lerp3(v, E0(b)[i], t)); o.knee = lerp3(a.knee || KNEE, b.knee || KNEE, t); return o;
}
const ELB = [[-0.7, -0.5, 0.5], [-0.7, -0.5, -0.5]], KNEE = [1, 0.3, 0];
export const STAND = 0.885;   // how high the hips are when standing straight
export const G0 = -(STAND - SOLE * U);   // the ground, seen from the hips

// ----- poses -----
const path = (P, u) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i, g = k => P[clamp(k, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return a.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); };
// one leg while running. u: 0 to 1 through a stride, k: how fast (0 a jog, 1 flat out). The foot stays on the ground while the body passes over it, then swings through with the knee high
function stride(u, k) {
  const down = mix(0.52, 0.36, k), a = mix(0.2, 0.34, k), b = -mix(0.3, 0.52, k);
  if (u < down) { const t = u / down; return { p: [mix(a, b, t), G0 + 0.02 + (t > 0.7 ? (t - 0.7) * 0.22 : 0)], toe: t < 0.6 ? 0.05 : -(t - 0.6) * 2.3 }; }
  const t = (u - down) / (1 - down), S = [[b, G0 + 0.09], [b - 0.08, mix(-0.58, -0.4, k)], [mix(-0.12, -0.16, k), mix(-0.52, -0.34, k)], [mix(0.24, 0.36, k), mix(-0.56, -0.36, k)], [mix(0.32, 0.5, k), mix(-0.68, -0.6, k)], [a, G0 + 0.02]];
  return { p: path(S, t), toe: t < 0.5 ? mix(-0.92, -1.0, t * 2) : mix(-1.0, 0.05, (t - 0.5) * 2) };
}
const arm = (c, k, s) => { const f = c * 0.5 + 0.5; return [mix(-0.2, 0.3, f) * mix(0.6, 1, k), mix(-0.36, -0.14, f), s * mix(0.08, -0.05, f)]; };
export const P = {
  stand: t => ({ low: -0.035, bend: 0.03, f: [[0.02, G0 - 0.035, 0.1], [-0.02, G0 - 0.035, -0.1]], h: [[0.05, -0.5, 0.09], [0.05, -0.5 + 0.008 * Math.sin((t || 0) * 2), -0.09]] }),
  ready: t => ({ bend: 0.35, tip: 0.15, f: [[-0.24, G0 + 0.1, 0.1], [0.16, G0 + 0.1, -0.1]], toe: [-0.4, 0], h: [[0.24, -0.3, 0.02], [-0.18, -0.34, -0.06]], bob: 0.02 * Math.sin((t || 0) * 5) }),
  marks: () => ({ low: 0.36, bend: 1.05, tip: 0.55, head: -0.35, f: [[-0.5, -0.42, 0.09], [-0.1, -0.44, -0.09]], toe: [-1.1, -0.7], knee: [1, -0.5, 0], h: [[0.12, -0.5, 0.05], [0.12, -0.5, -0.05]], elbow: [[-0.3, 0.2, 0.6], [-0.3, 0.2, -0.6]] }),
  set: () => ({ low: 0.12, bend: 1.05, tip: 0.75, head: -0.3, f: [[-0.66, -0.52, 0.09], [-0.3, -0.62, -0.09]], toe: [-1.0, -0.8], h: [[0.06, -0.53, 0.05], [0.06, -0.53, -0.05]] }),
  run: (ph, k, lean) => { const u = q => ((q % 1) + 1) % 1, r = stride(u(ph), k), l = stride(u(ph + 0.5), k), c = Math.cos((ph - 0.12) * 2 * PI); return { bend: mix(0.12, 0.2, k) + (lean || 0), tip: 0.05, yaw: 0.14 * c * k, f: [[r.p[0], r.p[1], 0.07], [l.p[0], l.p[1], -0.07]], toe: [r.toe, l.toe], h: [arm(-c, k, 1), arm(c, k, -1)], bob: 0.035 * (0.4 + k) * Math.cos(ph * 4 * PI - 2.1) }; },
  hurdle: u => ({ bend: 0.75, tip: 0.15, head: -0.1, f: [[mix(-0.35, 0.1, u), mix(-0.2, -0.22, u), 0.42 - 0.3 * u], [mix(0.72, 0.4, u * u), mix(-0.05, -0.6, u * u), -0.08]], toe: [-0.5, 0.5 - 0.6 * u], knee: [0.8, 0.5, 0.9 * (1 - u)], h: [[0.5, -0.05, -0.1], [-0.22, -0.35, -0.1]] }),
  leap: () => ({ bend: -0.05, f: [[-0.42, -0.66, 0.08], [0.38, -0.36, -0.08]], toe: [-1.2, -0.3], h: [[0.32, 0.12, 0.08], [-0.2, -0.3, -0.12]] }),
  hang: t => ({ bend: -0.22, tip: -0.05, f: [[-0.3 + 0.12 * Math.sin(t * 9), -0.66, 0.1], [-0.3 - 0.12 * Math.sin(t * 9), -0.66, -0.1]], toe: [-1, -1], h: [[0.02, 0.5, 0.14], [0.02, 0.5, -0.14]] }),
  reach: () => ({ bend: 0.95, tip: 0.1, f: [[0.66, -0.3, 0.1], [0.68, -0.27, -0.1]], toe: [0.6, 0.6], h: [[0.42, 0.05, 0.05], [0.42, 0.05, -0.05]] }),
  flop: () => ({ bend: -0.5, tip: -0.18, head: 0.35, f: [[-0.4, -0.5, 0.12], [-0.4, -0.5, -0.12]], toe: [-0.8, -0.8], knee: [1, 0.2, 0], h: [[-0.05, -0.42, 0.2], [0.05, -0.42, -0.2]] }),
  onback: () => ({ bend: 0.25, f: [[0.42, -0.5, 0.18], [0.5, -0.46, -0.16]], toe: [0, 0], h: [[-0.05, 0.1, 0.48], [-0.05, 0.1, -0.48]] }),
  sit: () => ({ low: 0.66, bend: 0.2, f: [[0.7, -0.12, 0.13], [0.62, -0.12, -0.13]], toe: [0.5, 0.5], h: [[-0.18, -0.45, 0.14], [-0.18, -0.45, -0.14]] }),
  cheer: t => { const j = Math.abs(Math.sin(t * 5)); return { bend: -0.06, head: -0.1, f: [[0.04, G0 + (1 - j) * 0.02, 0.13], [-0.04, G0 + (1 - j) * 0.02, -0.13]], toe: [-0.4 * j, -0.4 * j], h: [[0.06, 0.47, 0.2 + 0.08 * Math.sin(t * 10)], [0.06, 0.47, -0.2 - 0.08 * Math.sin(t * 10)]], elbow: [[0, -0.2, 1], [0, -0.2, -1]], hop: 0.2 * j }; },
  puff: t => ({ bend: 0.85, tip: 0.2, head: 0.1, low: 0.06, f: [[0.02, G0 + 0.06, 0.14], [-0.02, G0 + 0.06, -0.14]], h: [[0.12, -0.42 + 0.01 * Math.sin(t * 5), 0.02], [0.12, -0.42 + 0.01 * Math.sin(t * 5), -0.02]] }),   // hands on the knees, out of breath
  clap: t => ({ low: -0.035, bend: 0.05, f: [[0.02, G0 - 0.035, 0.1], [-0.02, G0 - 0.035, -0.1]], h: [[0.36, -0.08, -0.1 + 0.06 * Math.sin(t * 14)], [0.36, -0.08, 0.1 - 0.06 * Math.sin(t * 14)]] }),
  // the javelin is carried by the right hand. u: 0 run-up, 1 arm drawn right back
  carry: (ph, k, u) => { const r = P.run(ph, k); return Object.assign(r, { h: [lerp3([0.04, 0.16, 0.12], [-0.42, 0.1, 0.16], u), lerp3(r.h[1], [0.42, 0.12, -0.14], u)], elbow: [[-0.4, -1, 0.5], [-0.2, -0.6, -0.6]], yaw: r.yaw - 0.7 * u, bend: r.bend - 0.24 * u }); },
  fling: u => ({ bend: mix(-0.25, 0.7, u), yaw: mix(-0.7, 0.45, u), f: [[mix(-0.35, -0.5, u), mix(G0 + 0.06, G0 + 0.16, u), 0.1], [0.42, G0 + 0.06, -0.1]], toe: [-0.8, 0], low: 0.06, h: [path([[-0.42, 0.1, 0.14], [-0.1, 0.42, 0.12], [0.36, 0.3, 0.04], [0.36, -0.3, -0.1]], u), lerp3([0.42, 0.12, -0.14], [-0.1, -0.36, -0.16], u)], elbow: [[0.3, -0.6, 0.6], [-0.4, -0.6, -0.4]] }),
  // turning round with the discus trailing behind in the right hand
  whirl: (t, k) => { const s = Math.sin(t * 2 * PI); return { bend: 0.4, tip: 0.05, low: 0.12, yaw: -0.55 * k, f: [[-0.1 - 0.12 * s * k, G0 + 0.12 + Math.max(0, s) * 0.12 * k, 0.24], [0.12 + 0.1 * s * k, G0 + 0.12 + Math.max(0, -s) * 0.12 * k, -0.22]], toe: [-0.3, -0.3], h: [[-0.3, -0.12, 0.42], [0.18, -0.02, -0.46]], elbow: [[-1, 0, 0], [-1, 0, 0]] }; },
  sling: u => ({ bend: mix(0.35, 0.02, u), yaw: mix(-0.9, 0.6, u), low: 0.1 * (1 - u), f: [[mix(-0.3, -0.16, u), G0 + 0.1 * (1 - u), 0.2], [0.24, G0 + 0.1 * (1 - u), -0.18]], toe: [-0.7, 0], h: [path([[-0.36, -0.1, 0.36], [0.1, 0.04, 0.52], [0.46, 0.2, 0.12], [0.2, 0.3, -0.3]], u), [-0.05, -0.3, -0.34]] }),
  // behind the darts line, the dart by the right eye. k: how far it is drawn back, u: the throw
  dart: (k, u) => ({ calm: 1, bend: mix(0.04, 0.16, u), yaw: -0.25, head: -0.04, f: [[0.1, G0, 0.1], [-0.24, G0 + 0.05 * u, -0.1]], toe: [0, -0.35 * u], h: [path([[mix(0.3, 0.14, k), mix(0.1, 0.13, k), -0.05], [0.34, 0.2, -0.06], [0.54, 0.06, -0.06]], u), [0.03, -0.5, -0.06]], elbow: [[0.5, -1, 0.15], [-0.3, 0, -0.4]] }),
  // standing side on to the target, the left arm holds the bow. u: how far the string is drawn
  bow: (u, up) => ({ calm: 1, low: -0.02, bend: 0.0, f: [[0, G0 - 0.02, 0.22], [0.02, G0 - 0.02, -0.22]], look: -1.75, head: -(up || 0), h: [lerp3([0.12, -0.02, -0.5], [0.1, 0.05 - 0.4 * (up || 0), -0.03], u), [0.05, 0.02 + 0.5 * (up || 0), -0.54]], elbow: [[-0.4, 0.1, 1], [-0.6, -0.8, -0.2]] }),
  // front crawl: k counts the arms round, one turn of 2 PI for both arms
  crawl: k => { const a = q => { const c = Math.cos(q), s = Math.sin(q); return [0.3 * s * (s < 0 ? 1.05 : 0.95), 0.46 * c, 0.1]; }, r = a(k), l = a(k + PI), f = i => [0.13 * Math.sin(k * 3 + i * PI), -0.84, i ? -0.08 : 0.08]; return { wet: 1, calm: 1, bend: -0.12, roll: 0, spin: 0.42 * Math.sin(k), head: 0.12, f: [f(0), f(1)], toe: [-1.35, -1.35], h: [[r[0], r[1], 0.1], [l[0], l[1], -0.1]], elbow: [[-1, 0.1, 0.5], [-1, 0.1, -0.5]] }; },
  arrow: () => ({ calm: 1, bend: 0, head: -0.05, f: [[0, -0.845, 0.045], [0, -0.845, -0.045]], toe: [-1.45, -1.45], h: [[0.04, 0.54, -0.12], [0.04, 0.54, 0.12]], elbow: [[-0.2, 0, 1], [-0.2, 0, -1]] }),   // straight as an arrow, arms over the head
  lean: () => ({ low: 0.16, bend: 1.15, tip: 0.35, head: 0.25, f: [[0.06, -0.63, 0.1], [0, -0.63, -0.1]], toe: [-0.1, -0.1], h: [[0.1, -0.5, 0.02], [0.1, -0.5, -0.02]] }),   // on the starting block
  tuck: () => ({ calm: 1, bend: 1.5, tip: 0.2, head: 0.35, f: [[0.3, -0.22, 0.09], [0.3, -0.22, -0.09]], toe: [-0.6, -0.6], knee: [0.5, 1, 0], h: [[0.36, -0.36, -0.02], [0.36, -0.36, 0.02]] }),
  // on skis
  crouch: () => ({ calm: 1, low: 0.36, bend: 1.2, tip: 0.25, head: -0.35, f: [[0.16, -0.45, 0.13], [0.16, -0.45, -0.13]], toe: [0, 0], knee: [1, 0.2, 0], h: [[-0.44, 0.14, 0.02], [-0.44, 0.14, -0.02]], elbow: [[0, -1, 0.3], [0, -1, -0.3]] }),
  fly: w => ({ calm: 1, bend: 0.32, tip: 0.05, head: -0.55, f: [[0.12, -0.82, 0.16 + 0.05 * w], [0.12, -0.82, -0.16 - 0.05 * w]], toe: [0.75, 0.75], h: [[0.02, -0.52, 0.14 + 0.04 * w], [0.02, -0.52, -0.14 - 0.04 * w]] }),
  telemark: u => ({ low: 0.2 * u, bend: 0.12, f: [[-0.34 * u, -0.72 + 0.1 * u, 0.12], [0.3 * u, -0.72 + 0.05 * u, -0.12]], toe: [-0.7 * u, 0], h: [[0.02, 0.02, 0.54], [0.02, 0.02, -0.54]] })
};

// ----- a hero on the field -----
// put(x, y, z, a): where the feet are and which way they look (a: 0 is along x). body(pose, dt, v): bends the joints
export async function makeAthlete(id, scene, W) {   // W: what they wear (dress.js)
  if (!HEROES.includes(id)) id = "kenji"; const [M, wear] = await Promise.all([load(id + ".bin"), outfit(id, W)]); return embody(makeRider(id, M, new T.Group(), { skin, flipZ, wear }), scene);
}
export function embody(R, scene) {   // the same for a hero who is there already: the rider of the 3D drive who gets off (walk.js)
  const id = R.id, rag = new T.Group(), inner = new T.Group(), B = R.beast, piv = B ? V(B.hip[0], B.hip[1], 0) : V(-20, 97, 0), L = B ? (B.leg[0] + B.leg[1] + B.leg[2]) * B.k : LEG, p = { steer: new T.Object3D() };
  rag.scale.setScalar(U); rag.rotation.order = "YZX"; rag.add(inner); inner.add(R.g); R.g.position.copy(piv).negate(); scene.add(rag); const tall = L / LEG, sole = B ? (id === "ptero" ? 3 : 7) : SOLE, A = { id, R, B, rag, inner, tall, x: 0, y: 0, z: 0, a: 0, th: 0, ro: 0, t: dice() * 9, hipUp: STAND * tall + (sole - SOLE * tall) * U, hold: [null, null], wear: [null, null] };
  const o = { up: 0, lean: 0, steer: 0, look: 0, bump: 0, tuck: 0, feet: 0, own: null, side: 1 }, w = { t: 0, dt: 0.016, v: 0, vy: 0, turn: 0, air: false };
  A.put = (x, y, z, a, th, ro) => { A.x = x; A.y = y; A.z = z; if (a != null) A.a = a; A.th = th || 0; A.ro = ro || 0; };
  A.axis = f => B ? f : f - PI / 2;   // the turn that points the body, feet to head, at the angle f above the way it looks. Dinos carry their body level
  A.body = (q, dt, v, vy) => {
    A.t += dt; const lie = q.lay || q.wet, foot = q.f.map(([x, y, z], i) => B && lie ? [piv.x + (x * 0.5 + (i ? 0.12 : -0.12)) * L, piv.y - L * 0.72 + (q.wet ? x * 60 : 0), z * 80] : [piv.x + x * 80 * tall, piv.y + y * 80 * tall + (B ? sole - SOLE * tall : 0), z * 80 * (B ? 1.05 : 1)]);
    o.own = { hip: [-20, 97, 0], bend: (q.bend || 0) * 1, tip: q.tip || 0, roll: q.roll || 0, yaw: q.yaw || 0, turn: 0.15, foot, hand: q.h.map(h => h.map(n => n * 80)), knee: B ? [1, 0.35] : q.knee || KNEE, toe: 0, nose: B ? -B.pitch + (lie ? 0 : 0.1) - (q.bend || 0) * 0.12 : 0 };
    o.rate = q.rate || 70; o.elbow = q.elbow || ELB; o.calm = 1; o.look = q.look || 0; w.t = A.t; w.dt = Math.max(dt, 1e-3); w.v = v || 0; w.vy = vy || 0; w.air = !!q.air; w.lay = lie && !B ? 0.9 : 0;   // in the water and in a dive, capes and tails trail along the legs
    if (!A.warm) { A.warm = 1; for (let i = 0; i < 12; i++) poseRider(R, p, o, w); } poseRider(R, p, o, w);
    const toe = q.toe || [0, 0]; for (const i of [0, 1]) R.L.foot[i].rotation.z += B ? toe[i] * 0.5 : toe[i]; if (q.head) R.head.rotation.z += q.head * (B ? 0.4 : 1);
    A.bob = (q.bob || 0) + (q.hop || 0) - (q.low || 0) * tall; inner.rotation.x = 0; inner.rotation.y = q.spin || 0;   // spin: a swimmer rolls from side to side
    for (const i of [0, 1]) { if (A.hold[i]) A.grip(i, A.hold[i]); if (A.wear[i]) { const f = R.L.foot[i]; A.wear[i].position.copy(f.position).add(R.g.position); A.wear[i].position.y -= sole; } }
    const lift = q.free ? 0 : A.hipUp; rag.position.set(A.x, A.y + lift + A.bob, A.z); rag.rotation.set(A.ro, -A.a, A.th, "YZX");
  };
  A.grip = (i, g) => { const m = B ? R.L.hand[i] : R.L.farm[i], n = B ? R.arm[1] + 2 : 19; m.updateMatrix(); g.position.set(0, -n, 0).applyMatrix4(m.matrix).add(R.g.position); };   // puts g, a thing in inner, in the hand
  A.take = (i, g) => { if (A.hold[i]) A.hold[i].removeFromParent(); A.hold[i] = g; if (g) inner.add(g); };   // things held are drawn in the hero's own units: 80 to a metre
  A.hand = i => { const g = new T.Object3D(); A.grip(i, g); inner.updateWorldMatrix(true, false); return g.position.applyMatrix4(inner.matrixWorld); };
  A.shadow = on => rag.traverse(m => { if (m.isMesh) m.castShadow = on; });
  A.gone = () => { rag.removeFromParent(); const seen = new Set(); rag.traverse(m => { if (m.isMesh) { m.geometry.dispose(); if (!seen.has(m.material)) { seen.add(m.material); m.material.dispose(); } } }); };
  return A;
}
