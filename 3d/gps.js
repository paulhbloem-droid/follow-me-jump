// The city map as a GPS (Paul, 2026-12-31: "click on the map to zoom into it and scroll around. Use it like a GPS, select a destination and get navigated to it").
// Tap the round map: the ride waits, the big map opens. Drag, pinch or use + and -; tap a place, then Go. After that: a blue line on the round map, a small sign with the next turn, and the gold arrows on the road.
// city.js calls open(K) and then tick(dt) every moment; the round map gets its picture from sketch() and the blue line from trail().
import { WORDS } from "./taxi.js";
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const BLUE = "#2f8bff", NAVY = "#23304a", HALF = 235, MAX = 9;   // HALF: how far the big map goes, MAX: closest zoom in pixels a metre
const nameOf = w => WORDS[w][0].replace(/^the /, "").replace(/^./, c => c.toUpperCase());

// the city from above, drawn in metres: used by the round map and the big one
export function sketch(g, C, { line, NL, ROAD }) {
  const box = (x, z, w, l, c) => { g.fillStyle = c; g.fillRect(x - w, z - l, w * 2, l * 2); };
  box(0, 0, 192, 192, "#c9c4b8"); for (const b of C.blocks) if (b.kind === "park") box(b.x, b.z, 24, 24, "#7fb35a"); for (const b of C.box) box(b.x, b.z, b.w, b.l, "#8d8678");
  for (let n = 0; n < NL; n++) { box(line(n), 0, ROAD, 187.5, "#4b4f58"); box(0, line(n), 187.5, ROAD, "#4b4f58"); }
  g.fillStyle = "#ffc526"; g.strokeStyle = NAVY; g.lineWidth = 1.5; for (const [x, z, a, w, up, h, , top, dn] of C.ramps) { g.save(); g.translate(x, z); g.rotate(a); g.beginPath(); const wd = Math.max(w, 2.2); g.rect(-up, -wd, Math.max(6, up + top + dn), wd * 2); g.fill(); g.stroke(); g.restore(); }
}
export function trail(g, P, w, edge, col) { g.lineJoin = g.lineCap = "round"; for (const [k, c] of [[w * 1.6, edge], [w, col]]) { g.lineWidth = k; g.strokeStyle = c; g.beginPath(); P.forEach((q, n) => g[n ? "lineTo" : "moveTo"](q[0], q[1])); g.stroke(); } }
// the next bend on the way: metres to it and which side it goes to. Turning clockwise seen from above is right
function bend(P, hx, hz) {
  let s = 0; const a0 = P[0], b0 = P[1], l0 = b0 ? hyp(b0[0] - a0[0], b0[1] - a0[1]) : 0; if (l0 > 6 && ((b0[0] - a0[0]) * hx + (b0[1] - a0[1]) * hz) / l0 < -0.4) return { s: 0, k: "back" };
  for (let n = 1; n < P.length - 1; n++) { const ax = P[n][0] - P[n - 1][0], az = P[n][1] - P[n - 1][1], bx = P[n + 1][0] - P[n][0], bz = P[n + 1][1] - P[n][1], a = hyp(ax, az), b = hyp(bx, bz); s += a; if (a > 1 && b > 6 && (ax * bx + az * bz) / a / b < 0.6) return { s, k: ax * bz - az * bx > 0 ? "right" : "left" }; }
  return { s: 1e9, k: "on" };
}
const SIGN = { on: ["", "M12 2 20 11H15V22H9V11H4Z"], right: ["", "M14 2 23 9.5 14 17V12.5H9V22H4V12Q4 6.5 9.5 6.5H14Z"], left: ["translate(24 0) scale(-1 1)", "M14 2 23 9.5 14 17V12.5H9V22H4V12Q4 6.5 9.5 6.5H14Z"], back: ["", "M7 23 0 14H4.5V9Q4.5 2 12 2T19.5 9V22H14.5V9Q14.5 7 12 7T9.5 9V14H14Z"] };

export function open({ S, C, chase, taxi, law, clear, map, net }) {   // map: the button with the round map in it
  const { line, nearLine, STEP, NL, ROAD } = net, el = S.o.el; if (!document.getElementById("c3gpsCss")) { const s = document.createElement("style"); s.id = "c3gpsCss"; s.textContent = CSS; document.head.appendChild(s); }
  const mk = (tag, cls, text, to) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (tag === "button") n.type = "button"; if (to) to.append(n); return n; };

  // --- places to go. Every place has one or more spots at the kerb (stops); `fin` is where it really is when that is off the street, like a jump in an alley ---
  const stopAt = (x, z, axis) => {   // the point on the nearest street, on the side you tapped
    x = clamp(x, line(0), line(NL - 1)); z = clamp(z, line(0), line(NL - 1)); const li = nearLine(x), lj = nearLine(z), dx = x - line(li), dz = z - line(lj); if (axis == null) axis = Math.abs(dx) < Math.abs(dz) ? 1 : 0; const i = axis ? li : clamp(Math.floor((x - line(0)) / STEP), 0, NL - 2), j = axis ? clamp(Math.floor((z - line(0)) / STEP), 0, NL - 2) : lj;
    return { x: axis ? line(li) + clamp(dx, -4, 4) : x, z: axis ? z : line(lj) + clamp(dz, -4, 4), axis, b: { i, j, x: line(i) + STEP / 2, z: line(j) + STEP / 2 } }; };
  const places = []; { const by = new Map(); for (const q of taxi.spots) { const shop = q.b.kind === "houses", id = q.b.i + "," + q.b.j + (shop ? q.k + q.what : ""); let p = by.get(id); if (!p) { p = { what: q.what, name: nameOf(q.what), icon: WORDS[q.what][1], x: shop ? q.x - q.n[0] * 12 : q.b.x, z: shop ? q.z - q.n[1] * 12 : q.b.z, stops: [], big: !shop }; by.set(id, p); places.push(p); } p.stops.push(q); } }
  for (const q of C.jumps) { const L = q.kind === "plaza" ? C.ramps.filter(r => hyp(r[0] - q.x, r[1] - q.z) < 14).map(r => ({ x: r[0], z: r[1] })) : [q]; for (const { x, z } of L) { const street = Math.min(Math.abs(x - line(nearLine(x))), Math.abs(z - line(nearLine(z)))) < ROAD, sides = [[36, 0, 1], [-36, 0, 1], [0, 36, 0], [0, -36, 0]].filter(d => q.along == null || (q.along ? d[2] : !d[2])); places.push({ what: "jump", name: "Jump", icon: "", jump: true, x, z, fin: [x, z], stops: street || q.kerb ? [stopAt(x, z)] : sides.map(d => stopAt(d[0] ? q.x + d[0] : x, d[1] ? q.z + d[1] : z, d[2])) }); } }
  places.sort((a, b) => (b.big ? 2 : b.jump ? 1 : 0) - (a.big ? 2 : a.jump ? 1 : 0));
  const riders = () => S.police ? [] : taxi.wait.map(p => ({ what: "ride", name: "Needs a taxi", icon: "🙋", x: p.stop.x, z: p.stop.z, stops: [p.stop], big: true })), mine = () => { const q = S.found && S.found.own; return q ? [{ what: "mine", name: "Your " + S.found.name(q), icon: S.found.icon(q), x: q.x, z: q.z, fin: [q.x + q.at.nx * 1.5, q.z + q.at.nz * 1.5], stops: [stopAt(q.x, q.z)], big: true }] : []; };   // your own ride, when you have swapped it for one from the street

  // --- the way there ---
  let to = null, way = null, look = 0, first = true, had = false, N = null;
  const finish = q => q.fin || [q.stop.x, q.stop.z];
  function find(q, hx, hz) {   // the shortest way to one of its stops, and on to the place itself
    const b = S.b, end = q.stop ? finish(q) : null; if (end) { const d = hyp(end[0] - b.x, end[1] - b.z), away = Math.min(Math.abs(b.x - line(nearLine(b.x))), Math.abs(b.z - line(nearLine(b.z)))) > 9; if (d < 55 && (q.fin || away) && clear(b.x, b.z, end[0], end[1])) return { P: [[b.x, b.z], end], len: d }; }
    let best = null; for (const s of q.stops) { const r = taxi.route(b.x, b.z, hx, hz, s); if (!best || r.len < best.len) { best = r; best.stop = s; } } q.stop = best.stop; if (q.fin) { const p = best.P[best.P.length - 1], d = hyp(q.fin[0] - p[0], q.fin[1] - p[1]); if (d > 1) { best.P.push(q.fin); best.len += d; } } return best;
  }
  const heading = () => { const b = S.b, v = hyp(b.vx, b.vz); return v > 1 ? [b.vx / v, b.vz / v] : [Math.cos(b.a), Math.sin(b.a)]; };
  const guiding = () => !!to && (first || !taxi.job);   // a passenger who hops on goes first; the trip on the map waits
  function go(q) { to = Object.assign({}, q, { stop: null }); way = find(to, ...heading()); first = true; had = !!taxi.job; look = 0; N = { on: 4.5, wrong: 0, still: 0, best: way.len }; label(); }
  function drop() { to = way = null; taxi.flag(null); label(); }

  // --- the small sign by the round map ---
  const sign = mk("button", "c3turn", "", map.parentNode), svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), path = document.createElementNS("http://www.w3.org/2000/svg", "path"), txt = mk("span", "", "", sign), t1 = mk("b", "", "", txt), t2 = mk("small", "", "", txt); svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); svg.append(path); sign.prepend(svg); sign.hidden = true; let shown = "";
  const put = (n, s) => { if (n.textContent !== s) n.textContent = s; }, metres = m => m < 1000 ? Math.max(m > 2 ? 5 : 0, m < 50 ? Math.round(m / 5) * 5 : Math.round(m / 10) * 10) + " m" : (m / 1000).toFixed(1) + " km";
  function label() {
    const on = guiding(); sign.hidden = !on; el.classList.toggle("gpson", on); if (!on) return; const q = bend(way.P, ...heading()); if (q.k !== shown) { shown = q.k; path.setAttribute("d", SIGN[q.k][1]); path.setAttribute("transform", SIGN[q.k][0]); }
    put(t1, q.k === "back" ? "Turn" : metres(q.k === "on" ? way.len : q.s)); put(t2, (to.icon || "Jump") + (q.k === "on" ? "" : " " + metres(way.len))); const say = ({ on: "Straight on", left: "Turn left", right: "Turn right", back: "Turn round" })[q.k] + ". " + to.name + ". Open the map"; if (sign.getAttribute("aria-label") !== say) sign.setAttribute("aria-label", say);
  }
  function tick(dt) {
    if (!to) return; const b = S.b, job = !!taxi.job; if (job && !had) first = false; if (!job) first = true; had = job; if (!guiding()) { way = null; taxi.flag(null); label(); return; }
    if (!way || (look -= dt) < 0) { look = 0.2; way = find(to, ...heading()); label(); } if (!to.stop) return; const end = finish(to), d = hyp(end[0] - b.x, end[1] - b.z); taxi.flag({ x: end[0], z: end[1] }, to.jump); taxi.lead(way, N, d > 15 && !chase.stop, dt);
    if (d < (to.jump ? 13 : 8) && !b.fall) { S.say(to.jump ? "Here is the jump! Go for it! 🎉" : "You're here! " + to.icon + " " + to.name, 2600); S.snd.star(); drop(); S.arrows.show(false, S.t, dt, S.cam); }
  }

  // --- the big map ---
  const big = mk("div", "c3gps", "", el), cv = mk("canvas", "", "", big), x = cv.getContext("2d"), tools = mk("div", "gt", "", big), side = mk("div", "gp", "", big), head = mk("h2", "", "", side), sub = mk("p", "", "", side), row = mk("div", "gc", "", side), act = mk("div", "ga", "", side), goB = mk("button", "go", "Go!", act), noB = mk("button", "no", "", act);
  const tool = (t, name, f) => { const b = mk("button", "", t, tools); b.setAttribute("aria-label", name); b.addEventListener("click", f); return b; }, shut = tool("✕", "Close the map", () => close()); tool("+", "Zoom in", () => zoom(1.6)); tool("−", "Zoom out", () => zoom(1 / 1.6)); tool("◎", "Show me on the map", () => { V.x = S.b.x; V.z = S.b.z; draw(); });
  big.hidden = true; big.setAttribute("role", "dialog"); big.setAttribute("aria-label", "City map"); head.setAttribute("aria-live", "polite"); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Map of the city. The buttons under it list places you can go to");
  const V = { x: 0, z: 0, s: 1, w: 1, h: 1, d: 1 }; let pick = null, plan = null, hits = [], raf = 0, extra = [];
  const fit = () => Math.min(V.w, V.h) / 400, X = v => (v - V.x) * V.s + V.w / 2, Z = v => (v - V.z) * V.s + V.h / 2;
  function hold() { V.s = clamp(V.s, fit(), MAX); const mx = Math.max(0, HALF - V.w / 2 / V.s), mz = Math.max(0, HALF - V.h / 2 / V.s); V.x = clamp(V.x, -mx, mx); V.z = clamp(V.z, -mz, mz); }
  function zoom(k, px = V.w / 2, pz = V.h / 2) { const wx = V.x + (px - V.w / 2) / V.s, wz = V.z + (pz - V.h / 2) / V.s; V.s = clamp(V.s * k, fit(), MAX); V.x = wx - (px - V.w / 2) / V.s; V.z = wz - (pz - V.h / 2) / V.s; draw(); }
  const draw = () => { if (!raf && !big.hidden) raf = requestAnimationFrame(paint); };
  function dot(q, r, col, edge) { x.fillStyle = col; x.strokeStyle = edge; x.lineWidth = 2; x.beginPath(); x.arc(q[0], q[1], r, 0, 7); x.fill(); x.stroke(); }
  function badge(q, a, b) { dot([a, b], 14, q.jump ? "#ffc526" : q.what === "ride" ? "#fff3b8" : "#fff", NAVY); if (q.jump) { x.fillStyle = NAVY; x.beginPath(); x.moveTo(a - 8, b + 5); x.lineTo(a + 7, b + 5); x.lineTo(a + 7, b - 6); x.closePath(); x.fill(); } else { x.font = "16px sans-serif"; x.fillStyle = "#000"; x.fillText(q.icon, a, b + 1); } }
  function paint() {
    raf = 0; if (big.hidden) return; hold(); const b = S.b, D = V.d; x.setTransform(D, 0, 0, D, 0, 0); x.fillStyle = "#6f9a4e"; x.fillRect(0, 0, V.w, V.h); x.setTransform(D * V.s, 0, 0, D * V.s, D * (V.w / 2 - V.x * V.s), D * (V.h / 2 - V.z * V.s)); sketch(x, C, net);
    const w = 5 / V.s, job = law ? law.way : taxi.way; if (job) trail(x, job.P, w, NAVY, "#ffc526"); const r = plan || (to && way); if (r) trail(x, r.P, w * 1.2, "#fff", BLUE); x.setTransform(D, 0, 0, D, 0, 0); x.textAlign = "center"; x.textBaseline = "middle"; hits = [];
    const names = V.s > 4, gap = names ? 46 : 31; for (const q of extra.concat(places)) { const a = X(q.x), c = Z(q.z); if (a < -20 || c < -20 || a > V.w + 20 || c > V.h + 20 || hits.some(h => Math.abs(h.a - a) < gap && Math.abs(h.c - c) < gap)) continue; hits.push({ q, a, c }); badge(q, a, c); if (names) { x.font = "800 12px 'Baloo 2', Nunito, sans-serif"; x.lineWidth = 4; x.lineJoin = "round"; x.strokeStyle = "#fff"; x.strokeText(q.name, a, c + 23); x.fillStyle = NAVY; x.fillText(q.name, a, c + 23); } }
    if (job && !law) { const q = taxi.job.to; dot([X(q.x), Z(q.z)], 8, "#ffc526", NAVY); } if (chase.on) for (const c of net.cops) if (c.mode === "chase") dot([X(c.x), Z(c.z)], 7, "#ff3030", "#fff"); if (law && law.r) { const q = law.r; dot([X(q.x), Z(q.z)], 8, "#ff3030", "#fff"); }
    const t = pick || to; if (t && t.stop) { const e = finish(t), a = X(e[0]), c = Z(e[1]); x.fillStyle = BLUE; x.strokeStyle = "#fff"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(a, c); x.bezierCurveTo(a - 5, c - 12, a - 14, c - 15, a - 14, c - 25); x.arc(a, c - 25, 14, Math.PI, 0); x.bezierCurveTo(a + 14, c - 15, a + 5, c - 12, a, c); x.closePath(); x.fill(); x.stroke(); dot([a, c - 25], 5, "#fff", "#fff"); }
    x.save(); x.translate(X(b.x), Z(b.z)); dot([0, 0], 17, "rgba(47,139,255,.28)", "rgba(255,255,255,.7)"); x.rotate(b.a); x.scale(1.15, 1.15); x.fillStyle = "#fff"; x.strokeStyle = "#15171b"; x.lineWidth = 2; x.beginPath(); x.moveTo(12, 0); x.lineTo(-8, 8); x.lineTo(-4, 0); x.lineTo(-8, -8); x.closePath(); x.fill(); x.stroke(); x.restore();
  }
  function choose(q, show) {   // the trip you would get; nothing starts before Go
    pick = Object.assign({}, q, { stop: null }); plan = find(pick, ...heading()); S.o.snd.sfx.pop();
    if (show) { const P = plan.P.concat([[S.b.x, S.b.z]]), xs = P.map(p => p[0]), zs = P.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), d = Math.max(...zs); V.x = (a + b) / 2; V.z = (c + d) / 2 - 12; V.s = clamp(Math.min(V.w / (b - a + 60), V.h / (d - c + 80)), fit(), 3); }
    panel(); draw();
  }
  function tapAt(a, c) { let q = null, n = 26; for (const h of hits) { const d = hyp(h.a - a, h.c - c); if (d < n) { n = d; q = h.q; } } if (q) return choose(q); const s = stopAt(V.x + (a - V.w / 2) / V.s, V.z + (c - V.h / 2) / V.s); choose({ what: "spot", name: "By " + taxi.words(s.x, s.z), icon: "📍", stops: [s] }); }
  function panel() {
    const q = pick || to, m = pick ? plan.len : way ? way.len : 0; put(head, q ? (q.icon ? q.icon + " " : "") + q.name : "Where to?"); put(sub, q ? (m ? metres(m) + " to go" : "") + (!pick && !way ? "After your passenger" : "") : "Tap a place on the map"); goB.hidden = !q; put(goB, pick ? "Go!" : "Ride on"); noB.hidden = !q; put(noB, pick ? "Back" : "Stop trip"); row.hidden = !!pick;
  }
  function chips() { row.textContent = ""; const near = new Map(); for (const q of extra.concat(places)) { const d = hyp(q.x - S.b.x, q.z - S.b.z), o = near.get(q.what); if (d > 50 && (!o || d < o.d)) near.set(q.what, { q, d }); } for (const { q } of near.values()) { const b = mk("button", "", (q.icon ? q.icon + " " : "") + q.name, row); b.addEventListener("click", () => choose(q, true)); } }
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; V.w = w; V.h = h; V.d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * V.d); cv.height = Math.round(h * V.d); cancelAnimationFrame(raf); raf = 0; paint(); }
  const ro = new ResizeObserver(size), esc = e => { if (e.code === "Escape") { e.preventDefault(); close(); } };
  function show() { if (S.map || S.garage || S.paused) return; S.map = true; S.snd.ride(null); pick = plan = null; extra = mine().concat(riders()); chips(); big.hidden = false; panel(); V.x = S.b.x; V.z = S.b.z; V.w = cv.clientWidth; V.h = cv.clientHeight; V.s = fit() * 1.9; size(); ro.observe(cv); window.addEventListener("keydown", esc); shut.focus({ preventScroll: true }); }
  function close() { if (big.hidden) return; big.hidden = true; ro.disconnect(); window.removeEventListener("keydown", esc); fing.clear(); cancelAnimationFrame(raf); raf = 0; cv.width = cv.height = 1; S.map = false; S.last = performance.now(); map.blur(); }
  goB.addEventListener("click", () => { if (pick) { const n = pick.name; go(pick); close(); S.say("🧭 " + n + ". Follow the arrows!", 2400); } else close(); });
  noB.addEventListener("click", () => { S.o.snd.sfx.pop(); if (pick) pick = plan = null; else drop(); panel(); draw(); });
  map.addEventListener("click", show); sign.addEventListener("click", show);

  // fingers: one drags, two zoom, a short touch chooses
  const fing = new Map(); let moved = 0; const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (err) {} if (!fing.size) moved = 0; else moved = 99; fing.set(e.pointerId, at(e)); });
  cv.addEventListener("pointermove", e => { const o = fing.get(e.pointerId); if (!o) return; const p = at(e); if (fing.size === 1) { moved += hyp(p[0] - o[0], p[1] - o[1]); if (moved > 8) { V.x -= (p[0] - o[0]) / V.s; V.z -= (p[1] - o[1]) / V.s; } } else { const f = [...fing].find(q => q[0] !== e.pointerId)[1], d0 = hyp(o[0] - f[0], o[1] - f[1]), d1 = hyp(p[0] - f[0], p[1] - f[1]); V.x -= (p[0] - o[0]) / 2 / V.s; V.z -= (p[1] - o[1]) / 2 / V.s; if (d0 > 5 && d1 > 5) zoom(d1 / d0, (p[0] + f[0]) / 2, (p[1] + f[1]) / 2); } fing.set(e.pointerId, p); hold(); draw(); });
  cv.addEventListener("pointerup", e => { if (fing.delete(e.pointerId) && !fing.size && moved <= 8) tapAt(...at(e)); }); cv.addEventListener("pointercancel", e => fing.delete(e.pointerId)); cv.addEventListener("wheel", e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0016), ...at(e)); }, { passive: false });
  return { tick, show, close, go, drop, places, N: () => N, get on() { return guiding(); }, get way() { return guiding() ? way : null; }, get end() { return to && to.stop ? finish(to) : null; }, stop() { close(); ro.disconnect(); big.remove(); sign.remove(); el.classList.remove("gpson"); } };
}
const CSS = `#c3d .c3mini { position: relative; pointer-events: auto; display: block; width: auto; min-width: 0; min-height: 0; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; box-shadow: none; transform: none; touch-action: manipulation; cursor: pointer; } #c3d .c3mini::after { content: "+"; position: absolute; right: 2px; top: 2px; width: 24px; height: 24px; border-radius: 50%; background: #fff; border: 2px solid #23304a; box-sizing: border-box; color: #23304a; font: 800 18px/19px var(--display); text-align: center; }
#c3d .c3turn { pointer-events: auto; display: flex; align-items: center; gap: 6px; min-width: 0; min-height: 44px; margin: 0; padding: 3px 9px 3px 7px; border: 2px solid #fff; border-radius: 14px; background: rgba(28,96,200,.9); box-shadow: none; transform: none; color: #fff; font-family: var(--display); font-weight: 800; text-align: left; } #c3d .c3turn svg { width: 26px; height: 26px; fill: #fff; flex: none; } #c3d .c3turn span { display: block; } #c3d .c3turn b, #c3d .c3turn small { display: block; white-space: nowrap; line-height: 1.15; font-variant-numeric: tabular-nums; } #c3d .c3turn b { font-size: 17px; } #c3d .c3turn small { font-size: 12px; }
@media (max-height: 480px) { #c3d .c3turn { position: absolute; right: 92px; top: 0; min-height: 40px; padding: 1px 8px 1px 6px; } #c3d.gpson:not(.racing) .c3say { right: calc(var(--ir) + 196px); } }
@media (min-width: 700px) and (min-height: 600px) { #c3d .c3turn { padding: 6px 14px 6px 10px; } #c3d .c3turn svg { width: 36px; height: 36px; } #c3d .c3turn b { font-size: 23px; } #c3d .c3turn small { font-size: 15px; } }
#c3d .c3gps { position: absolute; inset: 0; z-index: 6; display: flex; flex-direction: column; background: #6f9a4e; color: var(--ink); font-family: var(--display); } #c3d .c3gps canvas { flex: 1; min-height: 0; min-width: 0; width: 100%; cursor: grab; }
#c3d .c3gps button { min-width: 0; min-height: 44px; margin: 0; padding: 0 14px; border: 2px solid var(--ink); border-radius: 14px; background: #fff; box-shadow: none; transform: none; color: var(--ink); font-family: var(--display); font-weight: 800; font-size: 16px; white-space: nowrap; }
#c3d .c3gps .gt { position: absolute; right: var(--ir); top: calc(env(safe-area-inset-top, 0px) + 12px); display: flex; flex-direction: column; gap: 8px; } #c3d .c3gps .gt button { width: 48px; height: 48px; padding: 0; border-radius: 50%; font-size: 23px; line-height: 1; } #c3d .c3gps .gt button:first-child { background: #ff8b7d; }
#c3d .c3gps .gp { flex: none; box-sizing: border-box; min-height: calc(env(safe-area-inset-bottom, 0px) + 152px); padding: 12px 16px calc(env(safe-area-inset-bottom, 0px) + 14px); background: var(--card); border-top: 3px solid var(--ink); } #c3d .c3gps h2 { margin: 0; font-size: 22px; line-height: 1.2; } #c3d .c3gps p { margin: 0 0 8px; font-size: 15px; line-height: 1.3; }
#c3d .c3gps .gc { display: flex; gap: 8px; margin: 0 -16px; padding: 0 16px 2px; overflow-x: auto; touch-action: pan-x; scrollbar-width: none; } #c3d .c3gps .gc button { flex: none; touch-action: pan-x; } #c3d .c3gps .ga { display: flex; gap: 10px; } #c3d .c3gps .gc:not([hidden]) + .ga { margin-top: 8px; } #c3d .c3gps .ga button { flex: 1; min-height: 52px; font-size: 19px; } #c3d .c3gps .go { background: #58d06a; flex: 2 !important; }
@media (max-height: 480px) { #c3d .c3gps { flex-direction: row; } #c3d .c3gps canvas { width: auto; height: 100%; } #c3d .c3gps .gp { width: 270px; overflow-y: auto; touch-action: pan-y; border-top: 0; border-left: 3px solid var(--ink); padding: 14px max(14px, env(safe-area-inset-right, 0px)) 14px 14px; } #c3d .c3gps .gt { right: auto; left: var(--il); } #c3d .c3gps .gc { flex-wrap: wrap; margin: 0; padding: 0; overflow: visible; touch-action: pan-y; } #c3d .c3gps .gc button { touch-action: pan-y; padding: 0 10px; font-size: 14px; } }`;
