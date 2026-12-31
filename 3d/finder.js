// The fish finder of the fishing boat, and the sea below it: how deep it is, where the reefs, the sand and the schools are, and every fish that swims there.
// What you see on the screen is what is really there: each streak is one fish, and the fish that comes to your line is the fish you catch.
// The maps only have a shallow sea bed (enough to draw), so the depth on the screen is worked out here: deeper further from land, with rocky reefs rising up.
import { KINDS } from "./fishes.js";
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, hyp = Math.hypot, R = Math.random, RNG = (a, b) => a + R() * (b - a), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const ORDER = ["reef", "top", "sand", "reef", "top", "reef", "sand", "top", "reef", "sand", "reef", "top"], SEE = 130;   // SEE: only marks this close are swimming

export function makeUnder(S, W) {
  const PL = W.PL, bay = !!PL.shoals, st = Math.max(6, 2 * W.HALF / 170), n = Math.floor(2 * W.HALF / st), at = v => clamp(Math.floor((v + W.HALF) / st), 0, n - 1), pos = i => (i + 0.5) * st - W.HALF;
  // how far it is to land, over a coarse grid, and which water hangs together with the boat
  const F = new Float32Array(n * n), sea = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const wet = W.height(pos(i), pos(j)) < -1; F[j * n + i] = wet ? 1e6 : 0; sea[j * n + i] = wet ? 1 : 0; }
  const near = (o, i, j, di, dj) => { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < n && b < n) F[o] = Math.min(F[o], F[b * n + a] + st * (di && dj ? 1.414 : 1)); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = j * n + i; near(o, i, j, -1, 0); near(o, i, j, 0, -1); near(o, i, j, -1, -1); near(o, i, j, 1, -1); } for (let j = n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--) { const o = j * n + i; near(o, i, j, 1, 0); near(o, i, j, 0, 1); near(o, i, j, 1, 1); near(o, i, j, -1, 1); }
  for (let o = 0; o < n * n; o++) if (F[o] > 9e5) F[o] = 400;
  const b0 = S.b, reach = new Float32Array(n * n).fill(-1), Q = [at(b0.z) * n + at(b0.x)]; reach[Q[0]] = 0; for (let k = 0; k < Q.length; k++) { const o = Q[k], i = o % n; for (const d of [i ? -1 : 0, i < n - 1 ? 1 : 0, o >= n ? -n : 0, o < n * (n - 1) ? n : 0]) if (d && sea[o + d] && reach[o + d] < 0) { reach[o + d] = reach[o] + st; Q.push(o + d); } }
  const land = (x, z) => { const u = clamp((x + W.HALF) / st - 0.5, 0, n - 1.001), v = clamp((z + W.HALF) / st - 0.5, 0, n - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * n + i; return mix(mix(F[o], F[o + 1], a), mix(F[o + n], F[o + n + 1], a), b); };
  // the marks: places with fish. New ones every trip, so there is always something to look for
  const marks = [], open = (x, z) => { for (const r of [0, 12, 24]) for (let i = 0; i < (r ? 8 : 1); i++) { const X = x + Math.cos(i * 0.785) * r, Z = z + Math.sin(i * 0.785) * r; if (W.height(X, Z) > -1.5 || S.near(X, Z).length) return false; } return !(PL.floats || []).some(f => hyp(x - f[0], z - f[1]) < 22); };
  const put = (x, z, kind) => marks.push({ x, z, cx: x, cz: z, kind, r: RNG(9, 13), tall: kind === "reef" ? RNG(1.8, 3.6) : 0, fish: null });
  if (bay) PL.shoals.forEach(([x, z], i) => put(x, z, ORDER[i]));
  else { const L = Q.filter(o => F[o] > 22 && reach[o] > 50 && reach[o] < 1500), gap = clamp(Math.sqrt(L.length) * st * 0.28, 45, 130); let tries = 0; for (let k = 0; k < 6000 && L.length && marks.length < ORDER.length; k++) { const o = L[Math.floor(R() * L.length)], x = pos(o % n) + RNG(-2, 2), z = pos(o / n | 0) + RNG(-2, 2); if (++tries < 900 && reach[o] > ([200, 330, 450, 600, 750][marks.length] || 1500)) continue; if (marks.some(m => hyp(m.x - x, m.z - z) < gap) || !open(x, z)) continue; put(x, z, ORDER[marks.length]); tries = 0; } }
  const reefs = marks.filter(m => m.tall), wob = (x, z) => Math.sin(x * 0.043 + 1.3) * Math.cos(z * 0.037) * 0.8 + Math.sin(x * 0.13 + z * 0.09) * 0.3;
  function rock(x, z) { let k = 0; for (const m of reefs) k = Math.max(k, 1 - sm(m.r * 0.6, m.r * 1.5, hyp(x - m.x, z - m.z))); return k; }
  function depth(x, z) {
    const d0 = -W.height(x, z); if (d0 <= 0) return 0; const f = land(x, z); let d = d0 + (bay ? 8 : 15) * (1 - Math.exp(-Math.max(0, f - 16) / (bay ? 45 : 130))) + sm(15, 70, f) * wob(x, z);
    for (const m of reefs) { const e = hyp(x - m.x, z - m.z); if (e < m.r * 1.6) d -= m.tall * (1 - sm(0, m.r * 1.6, e)) * (0.8 + 0.2 * Math.sin(x * 1.7) * Math.sin(z * 1.9)); } return Math.max(d0 * 0.8, d);
  }
  // ----- the fish -----
  const here = k => { const w = KINDS[k].where; return w === "both" || w === (bay ? "bay" : "sea"); }, cm = K => Math.round(K.cm[0] + (K.cm[1] - K.cm[0]) * Math.pow(R(), 1.7));
  function pick(home) { const L = Object.keys(KINDS).filter(k => here(k) && KINDS[k].home === home); let s = L.reduce((a, k) => a + KINDS[k].rare, 0) * R(); for (const k of L) { s -= KINDS[k].rare; if (s <= 0) return k; } return L[0]; }
  const level = (f, bed) => f.home === "top" ? Math.min(bed * 0.6, f.up) : Math.max(0.8, bed - f.up);   // how deep this fish likes to be
  function born(m) {
    const top = m.kind === "top", main = pick(m.kind), size = cm(KINDS[main]), N = top ? 11 : m.kind === "reef" ? 9 : 7; m.fish = Array.from({ length: N }, (_, i) => { const id = top && i < 8 ? main : i < 2 && !top ? main : pick(top ? "top" : m.kind === "reef" && i > 6 ? "sand" : m.kind), K = KINDS[id], home = K.home, a = R() * 6.28, r = Math.sqrt(R()) * (top ? 6 : m.r * 0.8); return { id, cm: top && id === main ? clamp(Math.round(size * RNG(0.94, 1.06)), K.cm[0], K.cm[1]) : cm(K), home, ox: Math.cos(a) * r, oz: Math.sin(a) * r, up: home === "top" ? RNG(1.4, 4.5) : id === "king" ? RNG(2.5, 5) : home === "reef" ? RNG(0.5, 2.6) : RNG(0.25, 1), ph: R() * 6.28, shy: 0, x: m.x + Math.cos(a) * r, z: m.z + Math.sin(a) * r, d: 0 }; }); for (const f of m.fish) f.d = level(f, depth(f.x, f.z));
  }
  let guest = null, strays = [], lonely = 0, think = 0, gone = RNG(13, 20); const swim = [];
  const me = { bay, marks, depth, rock, land, swim, get guest() { return guest; }, want: null,
    nearest(b) { let m = null, d = 1e9; for (const q of marks) { const e = hyp(q.cx - b.x, q.cz - b.z); if (e < d) { d = e; m = q; } } return { m, d }; },
    leave(f, long) { if (f) f.shy = S.t + (long || 7); if (guest === f) guest = null; },
    // bait: null or { x, z, d }. Gives the fish that has just come to the line
    step(dt, b, still, bait) {
      swim.length = 0; let come = null; for (const m of marks) { const e = hyp(m.x - b.x, m.z - b.z); if (e > SEE) { if (e > SEE * 1.5 && m.fish && !m.fish.includes(guest)) { m.fish = null; m.cx = m.x; m.cz = m.z; } continue; } if (!m.fish) born(m); const d = hyp(b.x - m.cx, b.z - m.cz), to = still && d < 42 ? b : m, g = hyp(to.x - m.cx, to.z - m.cz); if (g > 2.5) { m.cx += (to.x - m.cx) / g * 0.45 * dt; m.cz += (to.z - m.cz) / g * 0.45 * dt; } for (const f of m.fish) { f.tx = m.cx + f.ox + Math.sin(S.t * 0.17 + f.ph) * 2.6; f.tz = m.cz + f.oz + Math.cos(S.t * 0.13 + f.ph * 2) * 2.6; swim.push(f); } }   // sit still for a while and they come to have a look at the boat
      strays = strays.filter(f => { if (f === guest) return true; f.tx = f.x + Math.cos(f.ph) * 3; f.tz = f.z + Math.sin(f.ph) * 3; return hyp(f.x - b.x, f.z - b.z) < 40; }); swim.push(...strays);
      for (const f of swim) { const g = f === guest && bait, tx = g ? bait.x : f.tx, tz = g ? bait.z : f.tz, d = hyp(tx - f.x, tz - f.z), v = Math.min(g ? 1.7 : 0.75, d * 1.2), bed = depth(f.x, f.z), dy = (g ? bait.d : level(f, bed) + Math.sin(S.t * 0.4 + f.ph * 3) * 0.25) - f.d; if (d > 0.02) { f.x += (tx - f.x) / d * v * dt; f.z += (tz - f.z) / d * v * dt; } f.d = clamp(f.d + clamp(dy, -0.8, 0.8) * dt, 0.5, Math.max(0.6, bed - 0.15)); if (g && d < 0.5 && Math.abs(dy) < 0.5) come = f; }
      if (!bait) { if (guest) me.leave(guest); lonely = 0; return null; } if (guest) return come;
      think -= dt; lonely += dt; if (think > 0) return null; think = 0.6; const L = swim.filter(f => f.shy < S.t && Math.abs(f.d - bait.d) < 2.3 && hyp(f.x - bait.x, f.z - bait.z) < 15);
      if (me.want) { stray(bait, me.want); me.want = null; } else if (L.length && R() < 0.5) { guest = L[Math.floor(R() * L.length)]; lonely = 0; } else if (lonely > gone) { gone = RNG(13, 22); stray(bait); } return null;   // even away from the marks, one swims by now and then
    } };
  function stray(bait, id) { const a = R() * 6.28, bed = depth(bait.x, bait.z), home = bait.d > bed * 0.6 ? "sand" : "top"; id = id || pick(home); const f = { id, cm: Math.round(mix(KINDS[id].cm[0], cm(KINDS[id]), 0.6)), home: KINDS[id].home, up: KINDS[id].home === "top" ? RNG(1.4, 4) : RNG(0.3, 1.2), ph: a, shy: 0, x: bait.x + Math.cos(a) * 7, z: bait.z + Math.sin(a) * 7, d: bait.d }; strays.push(f); guest = f; lonely = 0; }
  return me;
}

// ----- the screen -----
const RANGE = [6, 10, 15, 20, 30, 45], HEAT = ["#174f9e", "#1f8fd6", "#29c46a", "#f3d32b", "#f0442c"], cw = 352, ch = 216, SPEED = 3;
export function makeScreen(cv, small) {
  cv.width = cw; cv.height = ch; const c = cv.getContext("2d"), mk = () => { const q = document.createElement("canvas"); q.width = cw; q.height = ch; return q; }, hist = mk(), h = hist.getContext("2d"), tmp = mk(), tc = tmp.getContext("2d"); let range = 10, wait = 0, tick = 0; const sea = h.createLinearGradient(0, 0, 0, ch); sea.addColorStop(0, "#06204a"); sea.addColorStop(1, "#030d22"); h.fillStyle = sea; h.fillRect(0, 0, cw, ch);
  const glyph = (x, y, s, col) => { c.fillStyle = col; c.strokeStyle = "rgba(0,0,0,.65)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x - s * 0.3, y - s * 0.75, x + s * 0.55, y - s * 0.08); c.lineTo(x + s, y - s * 0.45); c.lineTo(x + s, y + s * 0.45); c.lineTo(x + s * 0.55, y + s * 0.08); c.quadraticCurveTo(x - s * 0.3, y + s * 0.75, x - s, y); c.closePath(); c.stroke(); c.fill(); };
  return { get range() { return range; }, cone: d => 2.4 + d * 0.42, tick(dt, U, b, bait) {
    wait -= dt; if (wait > 0) return; wait = Math.max(wait + 0.085, 0); const bed = U.depth(b.x, b.z), hard = U.rock(b.x, b.z), r = RANGE.find(q => q > bed * 1.22) || 60; tick++;
    if (r !== range && (r > range || bed * 1.4 < r)) { tc.drawImage(hist, 0, 0); h.fillStyle = sea; h.fillRect(0, 0, cw, ch); h.drawImage(tmp, 0, 0, cw, ch * range / r); range = r; }   // the old picture shrinks or grows with the new scale
    const Y = d => d / range * ch, x = cw - 14 - SPEED; tc.drawImage(hist, 0, 0); h.drawImage(tmp, -SPEED, 0); h.fillStyle = sea; h.fillRect(x, 0, SPEED + 14, ch); const yb = Y(bed) + (R() - 0.5) * (2 + hard * 9), bar = (y, t, k) => { h.fillStyle = HEAT[clamp(Math.floor(k * 5), 0, 4)]; h.fillRect(x, y - t / 2, SPEED, t); };
    for (let i = 0; i < 5; i++) { h.fillStyle = HEAT[R() < 0.5 ? 1 : 2]; h.fillRect(x, R() * R() * 11, SPEED, 2); } if (R() < 0.35) { h.fillStyle = "rgba(60,140,220,.5)"; h.fillRect(x, R() * yb, SPEED, 2); }
    const g = h.createLinearGradient(0, yb, 0, yb + 26 + hard * 46); g.addColorStop(0, "#f0442c"); g.addColorStop(0.2 + hard * 0.22, "#f28a22"); g.addColorStop(0.5 + hard * 0.2, "#c9a227"); g.addColorStop(1, "#3a2b14"); h.fillStyle = g; h.fillRect(x, yb, SPEED, ch - yb);
    const now = []; for (const f of U.swim) { const e = hyp(f.x - b.x, f.z - b.z), w = 2.4 + f.d * 0.42; if (e > w) continue; const k = 1 - e / w, y = Y(Math.min(bed - 0.1, f.d + e * e / (2 * Math.max(4, f.d)))), t = (5 + f.cm / 11) * (0.55 + 0.45 * k); bar(y, t + 4, 0.1); bar(y, t, 0.25 + k * 0.3); bar(y, t * 0.5, 0.5 + k * 0.49); now.push({ f, y, k }); }
    if (bait) { bait.d = Math.min(bait.d, bed - 0.12); h.fillStyle = "#e9f6ff"; h.fillRect(x, Y(bait.d) - 1.5, SPEED, 3); }
    c.drawImage(hist, 0, 0); c.fillStyle = "rgba(2,8,22,.85)"; c.fillRect(cw - 14, 0, 14, ch); c.fillStyle = "#f0a22a"; c.fillRect(cw - 12, yb, 10, ch - yb); for (const q of now) { c.fillStyle = q.k > 0.5 ? "#f3d32b" : "#29c46a"; c.fillRect(cw - 12, q.y - 3, 10, 6); }   // on the right: only what is below you now
    now.sort((p, q) => q.k - p.k); const put = []; for (const q of now) if (put.length < 4 && put.every(p => Math.abs(p.y - q.y) > 19)) { put.push(q); glyph(cw - 34, q.y, 9 + Math.min(9, q.f.cm / 11), q.f === U.guest ? "#ffd84a" : "#fff"); }
    c.font = "800 15px system-ui, sans-serif"; c.textAlign = "right"; c.textBaseline = "middle"; c.fillStyle = "rgba(255,255,255,.75)"; for (const k of [0.25, 0.5, 0.75]) { c.fillRect(cw - 20, ch * k - 0.5, 5, 1.5); if (put.every(p => Math.abs(p.y - ch * k) > 20)) c.fillText(+(range * k).toFixed(1), cw - 24, ch * k); }
    if (bait) { const y = Y(bait.d); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(cw - 60, y); c.lineTo(cw - 72, y - 7); c.lineTo(cw - 72, y + 7); c.closePath(); c.fill(); c.textAlign = "right"; c.lineWidth = 4; c.strokeStyle = "rgba(0,0,0,.7)"; const s = bait.d.toFixed(1) + " m", ty = clamp(y, 12, ch - 12); c.font = "800 19px system-ui, sans-serif"; c.strokeText(s, cw - 78, ty); c.fillText(s, cw - 78, ty); }
    c.textAlign = "left"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.lineWidth = 6; c.strokeStyle = "rgba(2,8,22,.85)"; c.fillStyle = "#fff"; c.font = "800 44px system-ui, sans-serif"; const s = bed.toFixed(1); c.strokeText(s, 10, 44); c.fillText(s, 10, 44); const wd = c.measureText(s).width; c.font = "800 20px system-ui, sans-serif"; c.strokeText("m deep", 16 + wd, 44); c.fillText("m deep", 16 + wd, 44);
  } };
}
