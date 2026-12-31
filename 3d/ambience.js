// The sounds of the place you ride in: waves, streams, wind, birds, farm animals, the town (Paul, 2026-12-31: "relevant sounds too, like the water, birds etc").
// Here is only WHAT you hear and how much of it, worked out a few times a second from where you are. Playing it, and keeping it below voices, is `nature` in index.html (S.o.snd.nature).
// The animals you can see close by (dolphins, gulls ...) make their own calls: S.o.snd.nature.call("gull", loudness, left -1 to right 1).
// A mix: how loud each loop is, and calls: { name: [loudness, seconds between two calls on average, from which side] }. A new place gets the woodland or sea sounds by itself, from its row in PLACES.
import * as W from "./world.js";
import { M } from "./gulf.js";
import { FAIR, MARKET } from "./life.js";
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, near = (d, full, none) => clamp((none - d) / (none - full), 0, 1), hyp = Math.hypot;
const wet = (x, z) => W.height(x, z) < -0.05, RING = [6, 14, 26, 42, 62, 88, 120];
// how far it is to the water's edge (Infinity: a long way), and which side it is on
function shore(b) {
  const here = wet(b.x, b.z); for (const r of RING) { let sx = 0, sz = 0, n = 0; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a), x = b.x + c * r, z = b.z + s * r; if (Math.abs(x) < W.HALF && Math.abs(z) < W.HALF && wet(x, z) !== here) { sx += c; sz += s; n++; } } if (n) return { d: r, n, side: clamp((-Math.sin(b.a) * sx + Math.cos(b.a) * sz) / n, -0.8, 0.8) }; } return { d: Infinity, n: 0, side: 0 };
}
const count = (list, b, r) => { let n = 0; for (const q of list) if (Math.abs(q.x - b.x) < r && Math.abs(q.z - b.z) < r) n++; return n; };
export function mixAt(b) {
  const P = W.PL, m = { calls: {} }, c = m.calls, add = (k, v) => { if (v > 0.004) m[k] = (m[k] || 0) + v; }, call = (k, v, gap, side) => { if (v > 0.02) c[k] = [v, gap, side || 0]; };
  if (P.sea || P.coast) {
    const e = shore(b), s = near(e.d, 6, 120), big = P.sea && P.sea.swell ? clamp(P.sea.swell[0][0], 0, 1) : 0.15, out = !!P.sea;
    if (P.river) { add("rapids", 0.2); add("stream", 0.22 + 0.1 * s); add("woods", 0.16); add("rustle", 0.08); call("bird", 0.16, 11); return m; }
    if (P.fresh) { add("lap", 0.3); add("swash", 0.08); add("woods", 0.2 * s); add("rustle", 0.1 * s); call("bird", 0.18 * s, 10, e.side); call("frog", 0.2 * near(e.d, 6, 40), 9, e.side); call("duck", 0.14 * s, 24, e.side); return m; }
    const boats = M.boats ? near(80 - count(M.boats, b, 70), 40, 80) : 0, open = clamp(1 - boats * 0.7, 0.3, 1);   // among the berths the water lies still and ropes tap on the masts
    if (out) { add("swash", (0.26 + 0.3 * big) * open); add("lap", 0.22 - 0.1 * big); add("wind", 0.1 + 0.25 * big); if (big > 0.6) call("wave", 0.55, 2.2); else call("wave", 0.42 * s * open, 4.5, e.side); }
    else { add("swash", 0.32 * s * s * open); add("lap", 0.2 * near(e.d, 6, 30)); call("wave", 0.42 * near(e.d, 6, 80) * open, 4.5, e.side); add("wind", 0.06); }
    call("gull", out ? 0.2 : 0.2 * s, out ? 17 : 14, e.side); call("mast", 0.17 * boats, 3.2);
    if (P.map) { const land = out ? near(e.d, 6, 45) * 0.6 : 1; add("birds", 0.2 * land); call("bird", 0.17 * land, 10); add("rustle", 0.06 * land); if (!out) add("traffic", 0.05); } else { add("birds", 0.14 * s); add("rustle", 0.06 * s); }
    return m;
  }
  if (P.city) {
    const T = P.city.trees, green = clamp(count(T, b, 26) / 14, 0, 1), fair = near(hyp(b.x - FAIR[0], b.z - FAIR[1]), 12, 75), shop = near(hyp(b.x - MARKET[0], b.z - MARKET[1]), 10, 55);
    add("traffic", 0.34 - 0.14 * green); add("crowd", Math.max(0.3 * fair, 0.24 * shop) + 0.02); add("birds", 0.2 * green); add("rustle", 0.08 * green); call("bird", 0.16 * green, 9); return m;
  }
  const high = clamp((b.y - 14) / 60, 0, 1);
  if (P.snow) { add("wind", 0.2 + 0.2 * high); add("rustle", 0.08); call("gust", 0.22, 16); call("crow", 0.09, 34); return m; }
  if (P.sand || P.canyon) {   // dry places: wind, a gust now and then, a crow far away; in the dunes the oasis has birds, frogs and crickets
    const k = P.pond ? near(hyp(b.x - P.pond.x, b.z - P.pond.z) - P.pond.r, 4, 48) : 0; add("wind", (0.17 + 0.18 * clamp((b.y - 4) / 24, 0, 1)) * (1 - 0.6 * k)); call("gust", 0.2 * (1 - k), 15); call("crow", 0.08, 38);
    add("birds", 0.2 * k); call("bird", 0.18 * k, 9); add("rustle", 0.1 * k); add("lap", 0.12 * k); add("crickets", 0.09 * k); call("frog", 0.2 * k, 8); return m;
  }
  if (P.oval) { add("crowd", 0.34); return m; }
  add("wind", 0.05 + 0.24 * high); add("rustle", P.woods || P.trees > 900 ? 0.13 : 0.08); if (high > 0.4) call("gust", 0.2 * high, 18);
  add(P.woods ? "woods" : "birds", 0.24 - 0.14 * high); call("bird", 0.19 - 0.08 * high, P.woods ? 8 : 10);
  if (P.race) { add("crowd", 0.32 * near(hyp(Math.max(0, Math.abs(b.x) - 120), Math.max(0, 140 - b.z)), 5, 130)); return m; }
  if (P.tar) { add("traffic", 0.06); return m; }
  if (P.pond) { const d = hyp(b.x - P.pond.x, b.z - P.pond.z) - P.pond.r, k = near(d, 5, 70); add("lap", 0.14 * k); add("crickets", 0.05 + 0.08 * k); call("frog", 0.24 * k, 6); call("duck", 0.14 * k, 22); }
  if (P.barn) { const k = near(hyp(b.x - P.barn.x, b.z - P.barn.z), 20, 190), f = 0.05 + 0.2 * k; call("cow", f, 26); call("sheep", f * 0.8, 21); call("rooster", f * 0.7, 48); }
  return m;
}
export function makeAmbience(S) {
  const N = S.o.snd.nature; let next = 0; return () => { const now = performance.now(); if (!N || now < next) return; next = now + 400; const b = S.b, v = Math.abs(b.f || 0); N.want(mixAt(b), (S.cab ? 0.6 : 1) * (1 - 0.45 * clamp(v / 24, 0, 1))); };   // the faster you go, the more the motor and the wind take over; in the taxi the windows are shut
}
