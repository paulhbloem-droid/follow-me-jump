// Changing your ride where land and water meet (Paul, 2026-12-31: "Allow a player to switch vehicles in gulf harbour. Even choosing water vehicles when at the waters edge").
// One map, two places in world.js: `twin` names the other one. The world stays as it is; only what you ride on changes.
// 🔁 opens the choice at any time. At the water's edge a small button offers the water, and out of a boat close to the shore it offers the land.
import * as W from "./world.js";
import { BIKES, loadBike, makeBike, canRide, suits, saved } from "./bikes.js";
import { CSS } from "./found.js";
const hyp = Math.hypot, NEAR = 24, SLOW = 5;   // NEAR: how far the rider runs to the other ride. SLOW: as fast as you may still go when it is offered

// every square of the map that hangs together with (x, z), as far as ok(height, height it came from) says
function reach(x, z, ok) {
  const n = Math.round(2 * W.HALF / W.CELL) + 1, at = v => Math.round((v + W.HALF) / W.CELL), pos = k => k * W.CELL - W.HALF, H = new Float32Array(n * n), M = new Uint8Array(n * n), Q = new Int32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) H[j * n + i] = W.height(pos(i), pos(j));
  let a = 0, b = 0; const k0 = at(z) * n + at(x); M[k0] = 1; Q[b++] = k0;
  while (a < b) { const k = Q[a++], i = k % n; for (const d of [i > 1 ? -1 : 0, i < n - 2 ? 1 : 0, k >= 2 * n ? -n : 0, k < n * (n - 2) ? n : 0]) if (d && !M[k + d] && ok(H[k + d], H[k])) { M[k + d] = 1; Q[b++] = k + d; } }
  return (X, Z) => { const i = at(X), j = at(Z); return i >= 0 && j >= 0 && i < n && j < n && M[j * n + i] === 1; };
}

// K: { icon(id), panel(el, title), swapRide(q, to), keep(id) } from cruise.js
export function open(S, K) {
  const el = S.o.el, start = id => W.PLACES[id].start, dry = W.PL.sea ? W.PL.twin : W.placeId(), sea = W.PLACES[dry].twin; let left = 0, now = null, busy = false, gone = false, close = null;
  const zones = { land: reach(start(dry)[0], start(dry)[1], (h, o) => h > 0.4 && Math.abs(h - o) < 1.5), water: reach(start(sea)[0], start(sea)[1], h => h < -0.8) };
  const inside = (q, x, z, r) => { const dx = x - q.x, dz = z - q.z; if (!q.box) return hyp(dx, dz) < q.r + r; const c = Math.cos(q.a), s = Math.sin(q.a); return Math.abs(dx * c - dz * s) < q.w + r && Math.abs(dx * s + dz * c) < q.l + r; }, clear = (x, z, r) => { for (const q of S.near(x, z)) if (inside(q, x, z, r)) return false; return true; };
  const room = (zone, x, z, r) => { if (!zone(x, z) || !clear(x, z, r)) return false; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!zone(X, Z) || !clear(X, Z, 0.3)) return false; } return true; };
  // the nearest place where the other ride can stand, facing the way with the most room; null when there is none close by
  function find(kind, x, z) {
    const zone = zones[kind], r = kind === "water" ? 2.7 : 1.5; for (let d = kind === "water" ? 2 : 1; d <= NEAR; d += 1.5) { const n = Math.max(8, Math.round(d * 2.4)); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (!room(zone, X, Z, r)) continue;
      let best = -1, to = 0; for (let k = 0; k < 24; k++) { const w = k / 24 * 6.2832; let m = 3; while (m < 70 && zone(X + Math.cos(w) * m, Z + Math.sin(w) * m) && clear(X + Math.cos(w) * m, Z + Math.sin(w) * m, 1.3)) m += 2; if (m > best) { best = m; to = w; } } if (best < 9) continue; return { x: X, z: Z, a: to }; } } return null;
  }
  const other = () => S.sea ? "land" : "water", list = kind => { const Q = W.PLACES[kind === "water" ? sea : dry]; return saved().bikes.filter(id => Object.hasOwn(BIKES, id) && canRide(id) && suits(id, Q)); }, idle = () => !gone && !busy && !S.garage && !S.map && !S.asking && S.b && !S.b.fall && (S.b.ground || S.b.air < 0.4) && !S.b.donut && !S.b.trick;

  async function take(id, kind) {
    if (!idle()) return; const to = kind === other() ? find(kind, S.b.x, S.b.z) : null; if (kind === other() && !to) { S.say(kind === "water" ? "Go to the water's edge first 🌊" : "Go close to the shore first 🏖️", 2200); return; } if (!to && id === S.ride) return;
    busy = true; offer(null); try { const D = await loadBike(id); if (gone) return; if (S.garage || S.map || S.asking) return; const m = saved(), old = S.p, p = makeBike(D, id, m.paint[id], m.fit[id]); S.scene.add(p.root);
      if (S.fall.on) S.fall.end(); K.swapRide({ p, id, board: BIKES[id].craft === "foil", own: true }, to, to && (kind === "water" ? sea : dry)); K.keep(id); if (to && kind === "land") S.b.dry = S.b.dry2 = [to.x, to.z, to.a]; old.dispose(); S.snd.trick(); S.say("You're on " + BIKES[id].name + "! " + (kind === "water" ? "🌊" : "🙂"), 2200);
    } catch (e) { console.error("change ride", id, e); if (!gone) S.say("That ride could not be loaded. Try again.", 2400); } finally { busy = false; }
  }

  function choose() {
    if (!idle()) { if (!busy && !S.garage && !S.map && !S.asking) S.say("Finish this first, then change your ride 🙂", 1600); return; } offer(null); const ui = window.fmjUi, box = K.panel(el, "Change your ride"), there = other(), can = !!find(there, S.b.x, S.b.z); S.b.vx = S.b.vz = S.b.f = 0; S.asking = true; if (S.snd) S.snd.ride(null);
    const back = el.querySelector("#c3Back"), stop = e => { if (!back.contains(e.target)) return; e.stopPropagation(); e.preventDefault(); S.o.snd.sfx.pop(); close(); }; el.addEventListener("click", stop, true); const label = back.getAttribute("aria-label"); back.setAttribute("aria-label", "Back to the ride");
    close = () => { el.removeEventListener("click", stop, true); back.setAttribute("aria-label", label); el.classList.remove("picking"); S.asking = false; S.last = performance.now(); close = null; };
    for (const kind of can ? [there, there === "land" ? "water" : "land"] : [there === "land" ? "water" : "land", there]) {
      box.append(ui.head(kind === "water" ? "On the water" : "On land")); if (kind === there && !can) { const p = document.createElement("p"); p.className = "msay"; p.textContent = kind === "water" ? "Ride to the water's edge to take a jet ski, a board or a boat." : "Come close to the shore to get back on land."; box.append(p); continue; }
      box.append(ui.row(kind === "water" ? "On the water" : "On land", list(kind).map(id => { const c = ui.chip({ icon: kind === "water" ? "🌊" : "🏍️", name: BIKES[id].name, img: K.shot(id), on: id === S.ride }, () => { close(); take(id, kind); }); c.dataset.ride = id; return c; })));
    } ui.centre(box);
  }

  // --- the two buttons ---
  if (!document.getElementById("c3foundCss")) { const s = document.createElement("style"); s.id = "c3foundCss"; s.textContent = CSS; document.head.appendChild(s); }
  const pill = document.createElement("button"); pill.type = "button"; pill.className = "c3swap shore"; pill.hidden = true; el.append(pill); const round = document.createElement("button"); round.type = "button"; round.id = "c3Swap"; round.className = "c3round e"; round.textContent = "🔁"; round.setAttribute("aria-label", "Change your ride"); el.querySelector("#c3Garage").before(round);
  const press = e => { e.preventDefault(); e.stopPropagation(); choose(); }, key = e => { if (e.code === "KeyE" && !close) choose(); }; pill.addEventListener("click", press); round.addEventListener("click", press); window.addEventListener("keydown", key);
  function offer(kind) { if (kind === now) return; now = kind; pill.hidden = !kind; if (kind) pill.textContent = kind === "water" ? "🌊 Take to the water" : "🏍️ Back on land"; }
  return {
    tick(dt) { left -= dt; if (left > 0) return; left = 0.35; const b = S.b; offer(idle() && hyp(b.vx, b.vz) < SLOW && find(other(), b.x, b.z) ? other() : null); },
    find, take, choose, zones, get open() { return !!close; },
    end() { gone = true; if (close) close(); pill.remove(); round.remove(); window.removeEventListener("keydown", key); }
  };
}
