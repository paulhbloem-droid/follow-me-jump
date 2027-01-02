// Finding your way in the big deserts (wild.js): the round map in the corner, which opens the big map of gps.js, the way to a place over the easiest ground, and the places to find.
// The first time you come to one of the places it pays a few coins, like the sights in the city (life.js). Remembered on this device.
import * as T from "./three.js";
import * as Gps from "./gps.js";
import { CSS } from "./city.js";
import { guide } from "./taxi.js";
import { camera, corner } from "./gulfmap.js";
import { height, HALF, PL, placeId, pondAt } from "./world.js";
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, turn = a => Math.atan2(Math.sin(a), Math.cos(a));

// ----- the way: the land in squares, and from every square the next one on the easiest way to the goal. Steep walls are only ridden down, or left alone -----
const N = 150, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
export function ways() {
  const K = HALF * 2 / N, H = new Float32Array(N * N), wet = new Uint8Array(N * N), mid = i => (i + 0.5) * K - HALF, at = v => clamp(Math.floor((v + HALF) / K), 0, N - 1); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = mid(i), z = mid(j), q = pondAt(x, z); H[j * N + i] = height(x, z); wet[j * N + i] = hyp(x - q.x, z - q.z) < q.r ? 1 : 0; }
  const cost = (a, b, d) => {   // riding from square a to square b
    const x0 = mid(a % N), z0 = mid(a / N | 0), x1 = mid(b % N), z1 = mid(b / N | 0), n = 4, l = K * d; let h = H[a], up = 0, c = l; for (let k = 1; k <= n; k++) { const y = k === n ? H[b] : height(x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n), g = (y - h) / (l / n); up = Math.max(up, g); if (g > 0) c += g * l / n * 1.5; else if (g < -1) c += l * 1.5; h = y; } return c + (up > 0.95 ? l * 40 : up > 0.7 ? l * 4 : 0) + (wet[b] ? l * 5 : 0); };
  function field(x, z) {
    const D = new Float64Array(N * N).fill(1e9), next = new Int32Array(N * N).fill(-1), goal = at(z) * N + at(x), q = [[0, goal]], push = e => { let i = q.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (q[p][0] <= e[0]) break; q[i] = q[p]; i = p; } q[i] = e; }, pop = () => { const t = q[0], e = q.pop(); if (q.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= q.length) break; if (c + 1 < q.length && q[c + 1][0] < q[c][0]) c++; if (q[c][0] >= e[0]) break; q[i] = q[c]; i = c; } q[i] = e; } return t; };
    D[goal] = 0; while (q.length) { const [d, b] = pop(); if (d > D[b]) continue; const i = b % N, j = b / N | 0; for (const [u, v] of DIRS) { const m = i + u, n = j + v; if (m < 1 || n < 1 || m >= N - 1 || n >= N - 1) continue; const a = n * N + m, e = d + cost(a, b, u && v ? 1.4142 : 1); if (e < D[a]) { D[a] = e; next[a] = b; push([e, a]); } } } return { next, goal, x, z };
  }
  function way(F, x, z) {   // in points from where you are, with the corners taken off
    let P = [[x, z]], c = at(z) * N + at(x), n = 0; c = F.next[c]; while (c >= 0 && c !== F.goal && n++ < N * 4) { P.push([mid(c % N), mid(c / N | 0)]); c = F.next[c]; } P.push([F.x, F.z]); for (let r = 0; r < 3; r++) P = P.map((p, i) => i && i < P.length - 1 ? [(P[i - 1][0] + p[0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + p[1] * 2 + P[i + 1][1]) / 4] : p); let len = 0; for (let i = 1; i < P.length; i++) len += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return { P, L: P, len, off: 0 };
  }
  return { field, way };
}

export function open(S, small) {
  const el = S.o.el, id = placeId(), sand = PL.sand; if (!document.getElementById("c3cityCss")) { const s = document.createElement("style"); s.id = "c3cityCss"; s.textContent = CSS; document.head.appendChild(s); }
  const group = new T.Group(), up = t => t.replace(/^the /, "").replace(/^./, c => c.toUpperCase()); S.scene.add(group); const lead = guide(S, group); let net = null;
  const spots = PL.sights.map(([, icon, name, x, z, r, what]) => ({ what, name: up(name), icon, x, z, r, big: true, stops: [] })), own = () => { const q = S.parked && S.parked.own; return q ? [{ what: "mine", name: "Your " + S.parked.name(q), icon: S.parked.icon(q), x: q.x, z: q.z, big: true, stops: [] }] : []; };   // your own ride, when you left it standing for another one
  function find(q, hx, hz) {
    const b = S.b; if (!net) net = ways(); if (!q.F) q.F = net.field(q.x, q.z); q.stop = { x: q.x, z: q.z }; q.fin = [q.x, q.z]; const w = net.way(q.F, b.x, b.z);
    let s = 0, k = 0; const P = w.P; while (k < P.length - 1 && s < 26) { k++; s += hyp(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); } const a = s < 8 ? 0 : turn(Math.atan2(P[k][1] - b.z, P[k][0] - b.x) - Math.atan2(hz, hx)); w.turn = { k: a > 0.6 ? "right" : a < -0.6 ? "left" : "on", s: w.len }; return w;
  }
  const box = document.createElement("div"), btn = document.createElement("button"), cv = document.createElement("canvas"); box.className = "c3city"; btn.type = "button"; btn.className = "c3mini"; btn.setAttribute("aria-label", "Open the map"); cv.width = cv.height = 300; cv.setAttribute("aria-hidden", "true"); btn.append(cv); box.append(btn); el.append(box); el.classList.add("cityon");
  const far = camera(S, 500), near = camera(S), dull = f => (...a) => { const m = S.things.water, w = m && [m.roughness, m.envMapIntensity]; if (m) { m.roughness = 1; m.envMapIntensity = 0.2; m.color.set(0x3f8fb0); } try { f(...a); } finally { if (m) { [m.roughness, m.envMapIntensity] = w; m.color.set(0x1d3b3a); } } }, picture = () => { const c = document.createElement("canvas"), n = small ? 1024 : 2048; c.width = c.height = n; const g = c.getContext("2d"); dull(far)(g, -HALF, -HALF, HALF * 2, HALF * 2, n / HALF / 2);
    // low ground darker and high ground lighter, so the canyons and the dunes stand out at once
    const m = 400, k = document.createElement("canvas"); k.width = k.height = m; const q = k.getContext("2d"), D = q.createImageData(m, m), d = D.data, lo = 1.5, hi = sand ? 34 : 26; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const h = clamp((height((i + 0.5) / m * 2 * HALF - HALF, (j + 0.5) / m * 2 * HALF - HALF) - lo) / (hi - lo), 0, 1), o = (j * m + i) * 4, v = h - (sand ? 0.16 : 0.6); d[o] = d[o + 1] = d[o + 2] = v > 0 ? 255 : 30; d[o + 3] = 255 * Math.min(0.55, Math.abs(v) * (v > 0 ? 0.5 : sand ? 0.6 : 0.95)); } q.putImageData(D, 0, 0); g.imageSmoothingQuality = "high"; g.drawImage(k, 0, 0, n, n); k.width = k.height = 1; return c; };
  const tap = (x, z) => ({ what: "spot", name: "This spot", icon: "📍", x: clamp(x, 40 - HALF, HALF - 40), z: clamp(z, 40 - HALF, HALF - 40), stops: [] });
  const gps = S.gps = Gps.open({ S, chase: { on: false, stop: false }, taxi: { wait: [], job: null, way: null, flag: lead.flag, lead: lead.lead }, law: null, shoot: dull(near), small, map: btn, geo: { half: HALF - 5, area: HALF, label: "Map of the " + (sand ? "sand dunes" : "red canyon"), places: () => own().concat(spots), streets: () => [], find, tap, picture, names() {}, near: () => { const e = gps.end, q = e && spots.find(s => s.x === e[0] && s.z === e[1]); return q ? clamp(q.r * 0.6, 12, 46) : 10; } } }); gps.photo();
  const mini = corner(S, gps, cv, sand ? "#cfae7e" : "#9a5334", 0.62);

  // ----- places to find -----
  const KEY = "fmj-wild-" + id; let found = [], look = 2, hush = 5, wait = 0; try { found = (JSON.parse(localStorage.getItem(KEY)) || []).filter(k => PL.sights.some(q => q[0] === k)); } catch (e) {}
  function sights(dt) {
    hush -= dt; if ((look -= dt) > 0) return; look = 0.4; const b = S.b; if (hush > 0 || b.fall || !b.ground) return;
    for (const [k, icon, name, x, z, r] of PL.sights) { if (found.includes(k) || hyp(b.x - x, b.z - z) > r) continue; found.push(k); try { localStorage.setItem(KEY, JSON.stringify(found)); } catch (e) {} const n = found.length, all = PL.sights.length, last = n === all; S.snd.star(); S.say(icon + " You found " + name + "! " + (last ? "That's all " + n + "! 🏆" : n + " of " + all) + S.pay(last ? 40 : 5, "sight", "Desert sight"), last ? 4200 : 3000); hush = 3.4; break; }
  }
  return { tick(dt) { gps.tick(dt); if (!gps.on && S.arrows.visible) S.arrows.show(false, S.t, dt, S.cam); if ((wait -= dt) < 0) { wait = 0.08; mini(); } sights(dt); }, gps, spots, find, found: () => found, end() { gps.stop(); lead.end(); box.remove(); el.classList.remove("cityon"); S.gps = null; } };
}
