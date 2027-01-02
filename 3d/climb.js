// Climbing for 3d/sports.js: a high wall in a hall, with a rope that always catches you. Made the same way as 3d/gym.js.
// Metres: the wall stands at x = 0 and the hero looks at it along x. y up, z to the hero's right.
import * as T from "./three.js";
import { dice } from "./dice.js";
import { rng } from "./world.js";
import { std, boxes, add, canvas, texOf, grain, label, makeScreen } from "./arena.js";
import { P, blend, makeAthlete, FREE, G0, STAND } from "./athlete.js";
import { kitFor } from "./kit.js";
import { hall, stand, wave, ending, arc, turned } from "./balls.js";
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, PI = Math.PI, TAU = PI * 2, R = dice, hyp = Math.hypot;
const TOPY = 20, SIDE = 1.1, LANE2 = 3.6;   // how high the bell is, how far holds go to each side, where the other climber is
const BIG = 0, SMALL = 1, SLIP = 2, BELL = 3;

function climbHall({ small }) {
  const g = new T.Group(), R0 = rng(71), waves = [], X0 = -14, Z = 10, H = 23.5; hall(g, { X0, X1: 0.6, Z, H, wall: "#566a8c", trim: 0x8d99a8, lamp: 3 });
  const fl = std({ map: texOf(grain("#2f5d8f", 6000, "14,36,70", "130,175,225"), 1, 8), roughness: 0.95 }); fl.map.repeat.set(8, 10); const f = add(g, new T.PlaneGeometry(15, Z * 2), fl, -6.9, 0, 0); f.rotation.x = -PI / 2; add(g, boxes([[-1.5, 0.12, 0, 3, 0.24, 13]]), std({ color: 0xc8402c, roughness: 0.9 })); add(g, boxes([[-1.5, 0.245, 0, 2.9, 0.012, 0.06], [-3.02, 0.12, 0, 0.03, 0.25, 13]]), std({ color: 0xffffff, roughness: 0.9 }));
  // the wall: big grey panels, each a little different, with rows of bolt holes
  const [c, q] = canvas(1024, 1024); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = 176 + ((i * 5 + j * 3) % 4) * 9; q.fillStyle = `rgb(${k},${k - 2},${k - 8})`; q.fillRect(i * 256, j * 256, 256, 256); q.fillStyle = `rgba(${(i + j) % 2 ? "255,255,255" : "40,60,90"},.10)`; q.beginPath(); q.moveTo(i * 256, j * 256); q.lineTo(i * 256 + 256, j * 256); q.lineTo(i * 256 + (i % 2 ? 0 : 256), j * 256 + 256); q.fill(); } for (let i = 0; i < 26000; i++) { q.fillStyle = "rgba(" + (R0() < 0.5 ? "70,70,76" : "255,255,255") + "," + (0.05 + R0() * 0.16) + ")"; q.fillRect(R0() * 1024, R0() * 1024, 1.6, 1.6); } q.strokeStyle = "rgba(30,36,48,.55)"; q.lineWidth = 3; for (let i = 0; i <= 4; i++) { q.beginPath(); q.moveTo(i * 256, 0); q.lineTo(i * 256, 1024); q.moveTo(0, i * 256); q.lineTo(1024, i * 256); q.stroke(); } q.fillStyle = "rgba(24,28,36,.7)"; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { q.beginPath(); q.arc(i * 64 + 32, j * 64 + 32, 2.6, 0, 7); q.fill(); }
  const wm = std({ map: texOf(c, 1, 16), roughness: 0.92, envMapIntensity: 0.35 }); wm.map.repeat.set(13 / 6, (TOPY + 1.6) / 6); const w = add(g, new T.PlaneGeometry(13, TOPY + 1.6), wm, 0, (TOPY + 1.6) / 2, 0); w.rotation.y = -PI / 2; add(g, boxes([[0.1, (TOPY + 1.6) / 2, 6.55, 0.3, TOPY + 1.6, 0.12], [0.1, (TOPY + 1.6) / 2, -6.55, 0.3, TOPY + 1.6, 0.12], [0.05, TOPY + 1.65, 0, 0.5, 0.14, 13.2]]), std({ color: 0x1d2a44, roughness: 0.6 }), 0, 0, 0, { cast: 1 });
  const L = []; for (let y = 5; y < TOPY; y += 5) { L.push([-0.006, y, 0, 0.012, 0.05, 13]); for (const z of [-2.0, 1.95]) { const m = label(y + " m", 0.62, 0.3, "#12337a", "#fff"); m.position.set(-0.02, y + 0.2, z); m.rotation.y = -PI / 2; g.add(m); } } add(g, boxes(L), std({ color: 0x12337a, roughness: 0.8 }));
  stand(g, -6, -7.2, 10, PI / 2, small ? 2 : 3, waves, R0); stand(g, -6, 7.2, 10, -PI / 2, small ? 2 : 3, waves, R0); const sc = makeScreen(g, 0.4, TOPY + 2.1, -4.6, -PI / 2, 3); sc.s.children.forEach((m, i) => { if (i !== 1) m.visible = false; });
  return { g, tick: (t, dt, up) => wave(waves, t, up), show: sc.show, floor: () => 0.24, sun: [-0.62, 0.6, -0.42], indoor: 1 };
}

// the holds of one wall. Every wall can be climbed: there is always a next hold within reach of the last one
function route() {
  const L = [{ y: 1.72, z: -0.24, k: BIG }, { y: 1.72, z: 0.24, k: BIG }]; let y = 1.72, z = 0, n = 0; const near = (y, z, d) => L.some(h => hyp(h.y - y, h.z - z) < d);
  while (y < TOPY - 1.15) { y += mix(0.6, 0.84, R()); const s = z > 0.5 ? -1 : z < -0.5 ? 1 : R() < 0.5 ? -1 : 1; z = clamp(z + s * mix(0.12, 0.66, R()), -SIDE, SIDE); n++; L.push({ y, z, k: n % 5 === 0 ? BIG : R() < 0.13 ? SLIP : SMALL, way: 1 });
    for (let i = 0; i < 2; i++) { const a = y + (R() - 0.5) * 0.8, b = mix(-SIDE, SIDE, R()), q = R(), ok = R() < 0.8; if (ok && a > 2.1 && a < TOPY - 0.9 && !near(a, b, 0.34)) L.push({ y: a, z: b, k: q < 0.5 ? SLIP : q < 0.88 ? SMALL : BIG }); } }
  L.push({ y: TOPY, z: clamp(z * 0.4, -0.4, 0.4), k: BELL }); return L;
}
const can = (a, b) => ((a.z - b.z) / 1.25) ** 2 + ((a.y - b.y) / (b.y < a.y ? 0.75 : 1.06)) ** 2 <= 1;   // can a hand get to b while the other one holds a?

// a hero on the wall. Hands go from hold to hold, the body and the feet follow
function climber(S, A, zc) {
  const C = { hand: [null, null], go: null, x: -0.34, y: STAND + 0.24, z: 0, off: [[0, 0, 0], [0, 0, 0]], foot: [0, 1].map(i => ({ y: 0.24, z: i ? -0.13 : 0.13, a: [0.24, i ? -0.13 : 0.13], u: 1 })), sway: 0, th: 0, fall: 0 }, B = !!A.B, v = new T.Vector3();
  const spot = (h, i) => [h.k === BIG || h.k === BELL ? -0.13 : -0.08, h.y + (h.k === BIG ? 0.07 : 0.03), h.z + (C.hand[0] === C.hand[1] && C.hand[0] === h ? i ? -0.07 : 0.07 : 0)];
  C.at = i => { const q = C.go; if (q && q.i === i) { const u = sm(0, 1, q.u), a = q.from, b = spot(q.to, i), arcX = -0.16 * Math.sin(u * PI); return [mix(a[0], b[0], u) + arcX, mix(a[1], b[1], u) + 0.05 * Math.sin(u * PI), mix(a[2], b[2], u)]; } return C.hand[i] ? spot(C.hand[i], i) : null; };
  C.start = L => { C.hand = [L[1], L[0]]; C.go = null; C.fall = 0; C.y = STAND + 0.2; C.z = 0; C.foot.forEach((f, i) => { f.y = 0.24; f.z = i ? -0.13 : 0.13; f.a = [f.y, f.z]; f.u = 1; f.b = null; }); };
  C.reach = (i, to, T0) => { C.go = { i, to, u: 0, T: T0, from: C.at(i) }; };
  C.step = (dt, floor, holds) => {   // gives true when a hand has just arrived
    let got = false; if (C.go) { C.go.u += dt / C.go.T; if (C.go.u >= 1) { C.hand[C.go.i] = C.go.to; C.go = null; got = true; } }
    const a = C.at(0), b = C.at(1), hi = Math.max(a[1], b[1]), lo = Math.min(a[1], b[1]), ty = Math.max(floor + STAND - 0.02, Math.min(hi - 0.99, lo - 0.28), hi - 1.12), tz = (a[2] + b[2]) / 2; C.y = mix(C.y, ty, ease(11, dt)); C.z = mix(C.z, tz, ease(9, dt));
    // the feet: each one steps up when it is left behind, on a hold if there is one
    const want = C.foot.map((f, i) => { const s = i ? -1 : 1, y = C.y - (i === (C.step2 | 0) ? 0.58 : 0.7), z = C.z + s * 0.2; if (C.y < floor + STAND + 0.1) return [floor, z * 0.8]; let best = null, d0 = 0.26; for (const h of holds) { const d = hyp(h.y - y, h.z - z); if (d < d0 && h.k !== BELL) { d0 = d; best = [h.y + 0.05, h.z]; } } return best || [y, z]; }), busy = C.foot.some(f => f.u < 1); if (!busy) { let w = -1, far = 0.17; want.forEach((q, i) => { const d = hyp(q[0] - C.foot[i].y, q[1] - C.foot[i].z); if (d > far) { far = d; w = i; } }); if (w >= 0) { const f = C.foot[w]; f.a = [f.y, f.z]; f.b = want[w]; f.u = 0; C.step2 = 1 - w; } } for (const f of C.foot) if (f.u < 1) { f.u = Math.min(1, f.u + dt / 0.2); const u = sm(0, 1, f.u); f.y = mix(f.a[0], f.b[0], u); f.z = mix(f.a[1], f.b[1], u); } return got;
  };
  C.pose = (dt, o = {}) => {
    const ly = A.tall, hang = o.fall || 0, q = { free: 1, calm: 1, rate: 120, bend: 0.06, tip: 0.02, head: o.look == null ? -0.4 : o.look, yaw: clamp((C.at(1) ? C.at(1)[1] - C.at(0)[1] : 0) * -0.28, -0.3, 0.3), f: C.foot.map((f, i) => hang ? [0.22 - 0.3 * i * 0.3, -0.62 + 0.1 * i, i ? -0.14 : 0.14] : [(-0.12 - C.x) , clamp(f.y + 0.05 - C.y, -0.84, -0.2), clamp(f.z - C.z, -0.5, 0.5)]), toe: [0.25, 0.25], knee: [0.55, 0.5, 0], h: [[0.2, 0.3, 0.1], [0.2, 0.3, -0.1]], elbow: [[-0.5, -0.7, 0.8], [-0.5, -0.7, -0.8]] };
    if (o.cheer) { q.h[o.cheer - 1] = [-0.1, 0.5, 0.1]; } if (hang) { q.h = [[0.18, 0.3, -0.12], [0.18, 0.2, 0.12]]; q.bend = 0.2; } else for (const i of [0, 1]) q.h[i] = [q.h[i][0] + C.off[i][0], q.h[i][1] + C.off[i][1], q.h[i][2] + C.off[i][2]];
    A.put(C.x - (B ? 0.25 : 0) - hang * 0.3, C.y - (B ? 0.1 : 0) + (1 - ly) * 0, zc + C.z, 0, B ? 0.75 : 0, C.sway); A.body(q, dt, 0); if (!hang) for (const i of [0, 1]) { const p = C.at(i); if (!p || o.cheer === i + 1) continue; v.copy(A.hand(i)); [p[0] - v.x, p[1] - v.y, p[2] + zc - v.z].forEach((d, k) => { C.off[i][k] = clamp(C.off[i][k] + d * ease(26, dt), -0.75, 0.75); }); }
  };
  return C;
}
async function climbing(S) {
  const A = S.A, other = FREE.filter(h => h !== A.id)[R() * (FREE.length - 1) | 0], D = await makeAthlete(other, S.scene, kitFor(S.id, other)), me = climber(S, A, 0), him = climber(S, D, LANE2), group = new T.Group(); S.scene.add(group);
  // the shapes of the holds: big round ones with a dark rim, small yellow edges, slippery striped balls, and the bell at the top
  const [c, q] = canvas(128, 64); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? "#ffffff" : "#1a1230"; q.fillRect(i * 16, 0, 16, 64); } const half = new T.SphereGeometry(0.15, 22, 14), jug = turned([[0.17, 0], [0.185, 0.03], [0.17, 0.09], [0.11, 0.13], [0.075, 0.1], [0.0005, 0.085]], 24), crimp = boxes([[0, 0, 0, 0.09, 0.055, 0.2], [0, 0.028, 0, 0.075, 0.03, 0.16]]), rim = new T.TorusGeometry(0.18, 0.018, 8, 30); half.scale(0.75, 1, 1); jug.rotateZ(PI / 2); rim.rotateY(PI / 2);
  const mats = [std({ color: 0xf4f5f0, roughness: 0.8 }), std({ color: 0xffc21e, roughness: 0.75 }), std({ map: texOf(c, 0, 8), roughness: 0.08, envMapIntensity: 1.4 })], dark = std({ color: 0x101622, roughness: 0.7 }), O = new T.Object3D(); let pool = [];
  const build = L => { pool.forEach(m => { m.removeFromParent(); m.dispose(); }); pool = []; const put = (geo, mat, list) => { if (!list.length) return; const m = new T.InstancedMesh(geo, mat, list.length * 2); let n = 0; for (const z of [0, LANE2]) for (const h of list) { O.position.set(-0.02, h.y, h.z + z); O.rotation.set(h.k === SMALL ? h.turn : 0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); m.setMatrixAt(n++, O.matrix); } m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); pool.push(m); }; for (const h of L) h.turn = (h.z * 7.3 % 1) * 0.5; put(jug, mats[0], L.filter(h => h.k === BIG)); put(rim, dark, L.filter(h => h.k === BIG)); put(crimp, mats[1], L.filter(h => h.k === SMALL)); put(half, mats[2], L.filter(h => h.k === SLIP)); };
  const bell = [0, LANE2].map(z => { const g = new T.Group(), b = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.1, 28), std({ color: 0xd8261c, roughness: 0.3 })), r = new T.Mesh(new T.TorusGeometry(0.21, 0.04, 10, 36), std({ color: 0xffffff, roughness: 0.4 })), k = new T.Mesh(new T.TorusGeometry(0.265, 0.02, 8, 36), dark); b.rotation.z = PI / 2; r.rotation.y = k.rotation.y = PI / 2; b.castShadow = true; g.add(b, r, k); g.position.set(-0.05, TOPY, z); g.userData.z = z; S.scene.add(g); return g; });
  // ropes: from the top down to the belt
  const rope = [me, him].map(() => { const m = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 1, 6), std({ color: 0x1f8f5a, roughness: 0.9 })); m.castShadow = true; S.scene.add(m); return m; }); for (const a of [A, D]) if (!a.B) { const b = new T.Mesh(new T.TorusGeometry(9.6, 1.1, 8, 28), dark); b.rotation.x = PI / 2; b.position.y = 7; b.scale.set(0.86, 1.12, 1); a.R.hips.add(b); }
  // white rings with black edges round the holds that are close enough
  const rings = Array.from({ length: 9 }, () => { const g = new T.Group(), part = (a, b, col, o) => { const geo = arc(a, b, 0, TAU, 36); geo.rotateZ(PI / 2); const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, toneMapped: false })); m.position.x = -o; g.add(m); }; part(0.235, 0.325, 0x05070c, 0); part(0.255, 0.305, 0xffffff, 0.004); g.visible = false; S.scene.add(g); return g; });
  let st, t, L, str, clock, next, falls, warn, rest, hint, hisT, hisN, way, moves, fell;
  const free = h => h !== me.hand[0] && h !== me.hand[1], mover = h => { const [a, b] = me.hand, ok = [can(b, h), can(a, h)]; if (!ok[0] && !ok[1]) return -1; if (ok[0] && ok[1]) { if (Math.abs(a.y - b.y) > 0.25) return a.y < b.y ? 0 : 1; return h.z > (a.z + b.z) / 2 ? 0 : 1; } return ok[0] ? 0 : 1; };
  const cost = (h, d) => 0.012 + 0.032 * d * d + [0, 0.012, 0.06, 0][h.k], hold = k => [0.16, -0.016, -0.06, 0][k];
  const g = { any: 1, aimed: true, drawn: () => false, paper: true, get state() { return { st, y: +me.y.toFixed(2), str: +str.toFixed(2), falls, clock: +clock.toFixed(2), moves }; }, get holds() { return L; }, get me() { return me; }, mover, cost, tap: null,
    reset() { L = route(); way = L.filter((h, i) => i < 2 || h.way || h.k === BELL); build(L); bell.forEach(b => { b.position.z = b.userData.z + L[L.length - 1].z; }); st = "wait"; t = 0; str = 1; clock = 0; next = null; falls = 0; warn = 0; rest = 0; hint = 0; moves = 0; fell = 0; me.start(L); him.start(L); hisN = 2; hisT = S.ev.medals[1] * (0.96 + R() * 0.1); me.sway = 0; S.pad("", ""); S.meter("Strength", 1); S.info("0.00", "0 m of " + TOPY + " m"); S.board("Climbing", S.best ? S.best.toFixed(2) + " s" : "Good luck!"); view(5, 1); },
    go() { st = "marks"; t = 0; S.say("Tap the holds with a white ring.\nReady…", 1.9); },
    aim(k, x, y) { if (k !== 0 || st !== "climb" && st !== "marks") return; if (st === "marks") { if (t > 1) S.say("Wait for GO!", 0.7); return; } const h = pick(x, y); if (!h) return; if (me.go) { next = h; return; } grab(h); },
    step(dt) {
      t += dt; if (st === "marks" && t > 2) { st = "climb"; t = 0; S.sfx.go(); S.say("GO!", 0.7); S.cheer(0.5); }
      if (st === "climb") {
        clock += dt; const got = me.step(dt, 0.24, L), a = me.hand, one = me.go ? me.go.i : -1; for (const i of [0, 1]) if (i !== one) str += hold(a[i].k) * dt * (one >= 0 ? 0.5 : 1); if (one >= 0) str -= 0.02 * dt; const calm = one < 0 && a[0].k === BIG && a[1].k === BIG; str = clamp(str, 0, 1);
        if (got) { const h = me.goneTo; moves++; S.sfx.step(3); S.bits.burst("puff", -0.1, h.y, h.z, 0.25); if (h.k === BELL) { ring(); } else if (next) { const n = next; next = null; grab(n); } }
        if (st === "climb" && str <= 0) drop(); if (str < 0.3 && S.t - warn > 3.2) { warn = S.t; S.say("Getting tired!\nRest on a big round hold", 1.2); } void calm;
        S.info(clock.toFixed(2), Math.max(0, Math.round(me.y - STAND - 0.2)) + " m of " + TOPY + " m"); S.meter(str < 0.3 ? "Strength: rest!" : calm && str < 0.98 ? "Strength: resting" : "Strength", str); if (clock > 240) { st = "end"; S.done(null); }
      } else if (st === "fall") { clock += dt; const u = clamp(t / 0.55, 0, 1); me.y = mix(fell, me.to, 1 - (1 - u) ** 2) + 0.16 * Math.exp(-3 * t) * Math.sin(t * 13) * (t > 0.4 ? 1 : 0); me.sway = 0.16 * Math.sin(t * 5) * Math.exp(-t); S.info(clock.toFixed(2), "The rope has you"); if (t > 1.5) { str = 0.75; st = "climb"; me.sway = 0; me.go = null; t = 0; S.say("On you go!", 0.8); } }
      rings.forEach(r => { r.visible = false; }); if (st === "climb" || st === "marks") { const low = Math.min(me.hand[0].y, me.hand[1].y); let n = 0; for (const h of L) if (n < 9 && free(h) && h.y > low - 0.1 && mover(h) >= 0) { const r = rings[n++]; r.visible = true; r.position.set(-0.03 - (h.k === BIG ? 0.05 : 0), h.y, h.z); r.scale.setScalar((h.k === BELL ? 1.25 : h.k === SMALL ? 0.72 : 1) * (1 + 0.04 * Math.sin(S.t * 6))); } }
      me.pose(dt, { fall: st === "fall" ? clamp(t * 6, 0, 1) * (t > 1.3 ? 0 : 1) : 0, cheer: st === "end" ? 2 : 0 });
      // the other climber goes at the speed of a silver medal
      const q = clock / hisT; if (st !== "wait" && st !== "marks") { him.step(dt, 0.24, L); if (!him.go && hisN < way.length && q > (hisN - 1.6) / (way.length - 1.6)) { const h = way[hisN++]; let i = him.hand[0].y < him.hand[1].y ? 0 : 1; if (hisN === 3) i = h.z > 0 ? 0 : 1; him.reach(i, h, 0.5); } } else him.step(dt, 0.24, L); him.pose(dt, { cheer: hisN >= way.length && !him.go ? 1 + (him.hand[0].k === BELL ? 1 : 0) : 0 });
      [me, him].forEach((m, i) => { const z = i ? LANE2 : 0, y = m.y + 0.16, len = TOPY + 1.5 - y, x0 = m.x + 0.14, x1 = -0.16, b = rope[i]; b.scale.y = hyp(len, x1 - x0); b.position.set((x0 + x1) / 2, y + len / 2, z + m.z * 0.6); b.rotation.set((m.z * 0.8) / len, 0, -Math.atan2(x1 - x0, len)); });
      if (st === "climb" && moves < 2 && !me.go) { const h = way[2 + moves] || way[2], r = L.find(k => k === h && mover(k) >= 0) || L.find(k => free(k) && k.y > me.y && mover(k) >= 0); if (r) S.point(-0.1, r.y - 0.05 - 0.06 * Math.abs(Math.sin(S.t * 5)), r.z); } else S.point(null); view(5);
    },
    finish() { S.point(null); S.meter(null); rings.forEach(r => { r.visible = false; }); const all = [group, ...bell, ...rope]; void all; rope[0].visible = false; ending(S, g, -2.2, 0.24, 0.3, PI - 0.5, [-6.4, 1.9, 1.5, -2.2, 1.3, S.tallView ? 0.3 : 1.2], 1); const r = g.reset; g.reset = k => { rope[0].visible = true; r(k); }; } };
  // the place on the wall under the finger. x, y: from the middle of the screen, in parts of its height
  const fw = new T.Vector3(), rt = new T.Vector3(), up = new T.Vector3(0, 1, 0), uu = new T.Vector3();
  function pick(x, y) { const k = 2 * Math.tan(S.fov * PI / 360); fw.copy(S.aim).sub(S.eye).normalize(); rt.crossVectors(fw, up).normalize(); uu.crossVectors(rt, fw); fw.addScaledVector(rt, x * k).addScaledVector(uu, -y * k); const s = (-0.08 - S.eye.x) / fw.x, Y = S.eye.y + fw.y * s, Z = S.eye.z + fw.z * s; let b = null, far = null, d0 = 0.42, d1 = 0.3; for (const h of L) { if (!free(h)) continue; const d = hyp(h.y - Y, h.z - Z); if ((me.go || mover(h) >= 0) && d < d0) { d0 = d; b = h; } else if (d < d1) { d1 = d; far = h; } } if (!b && far) { S.say("Too far away", 0.7); S.sfx.blip(); str -= 0.015; } return b; }
  function grab(h) { if (!free(h)) return; const i = mover(h); if (i < 0) { S.say("Too far away", 0.7); S.sfx.blip(); return; } const a = me.hand[i], d = hyp(h.y - a.y, h.z - a.z); str -= cost(h, d); me.reach(i, h, 0.2 + 0.2 * d); me.goneTo = h; S.sfx.whoosh(); if (h.k === SLIP) S.say("Slippery!", 0.6); }
  function drop() { st = "fall"; t = 0; falls++; next = null; fell = me.y; const y = Math.max(STAND + 0.26, me.y - 2); me.to = y; S.sfx.no(); S.say("You slipped!\nThe rope has you", 1.4); me.go = null; const N = L.filter(h => h.k !== BELL && h.k !== SLIP).sort((a, b) => Math.abs(a.y - y - 0.75) + 0.3 * Math.abs(a.z) - Math.abs(b.y - y - 0.75) - 0.3 * Math.abs(b.z)), a = N[0], b = N.find(h => h !== a && can(a, h) && Math.abs(h.y - a.y) < 0.95) || a; me.hand = a.z > b.z ? [a, b] : [b, a]; me.z = (a.z + b.z) / 2; me.foot.forEach((f, i) => { f.y = y - 0.66; f.z = me.z + (i ? -0.2 : 0.2); f.u = 1; }); }
  function ring() { st = "end"; t = 0; const c = clock; S.info(c.toFixed(2), "You rang the bell!"); S.sfx.good(); S.sfx.twang(); S.say("DING! " + c.toFixed(2) + " s", 1.5); S.cheer(1); S.later(1.9, () => S.done(c, falls ? falls + (falls > 1 ? " slips" : " slip") + ": rest on the big round holds" : "Not one slip!")); }
  function view(r, cut) { const y = me.y; S.look(-7.3, y + 0.55, me.z * 0.3 + (S.tallView ? 0 : 0.9), 0, y + 1.15, me.z * 0.3 + (S.tallView ? 0 : 0.9), 46, r, cut, 1); }
  return g;
}
export const WALLS = { climbHall }, CLIMB = { climbing };
