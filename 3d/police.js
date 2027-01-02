// Play as the police in the city of the 3D drive (Paul, 2026-12-31: "Some riders want to choose to be the policeman and not the running speeding rider").
// The radio tells where a rider is speeding. Get there, stay close until the rider gives up and pulls over, then stop next to them for a friendly word and some coins.
// Nobody ever gets hurt (Paul's rule): the police never bump a rider, the rider is only moved aside, and everybody rides on afterwards.
// open(K) gets the tools of the city (city.js). Gives { tick, load, body, others, way, job, end }.
import * as T from "./three.js";
import { height } from "./world.js";
import { figure } from "./race.js";

export const PAY = { stop: 16, level: 2, most: 6, quick: 8 };   // coins for a stop: more for faster riders, and for being quick. About as much as a taxi ride
const NAMES = { kenji: "Kenji", juniper: "Juniper", rover: "Pete", kit: "Kit", fireman: "Fitz", owlivia: "Owlivia", sprocket: "Sprocket" };   // riders: heroes that need no PIN
const PAINT = ["#d8281e", "#f2b518", "#19a05a", "#7a35e0", "#ff7a1a"], SORRY = ["Sorry, officer! I didn't see the sign.", "Oops! I'll ride slowly from now on.", "You're quick! I'll keep to the speed limit.", "Sorry! I was late for my lesson.", "You're right, slow is safer."];
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt), turn = a => Math.atan2(Math.sin(a), Math.cos(a));
const NEAR = 18, HOLD = 3.2;   // stay this close (m) for this long (s) and the rider gives up

export function open({ S, C, cars, clear, hiddenFrom, siren, route, lead, quiet, words, net }) {
  const { line, nearLine, node, DIR, STEP, NL, edgeId, close } = net, R = Math.random, el = S.o.el, group = new T.Group(), riders = []; S.scene.add(group); let mat = null;
  const free = (i, j, d) => { const a = i + DIR[d][0], b = j + DIR[d][1]; return a >= 0 && b >= 0 && a < NL && b < NL && !C.closed.has(edgeId(i, j, d)); };
  let r = null, rest = 5, level = 0, way = null, look = 0, guide = null, wail = 0, hold = 0, last = -1, card = null, on = false, goal = null;

  // the riders are heroes on bikes, each baked to one shape. The first is ready when the city opens, the next ones follow when there is time
  async function load(build, skin, small) {
    mat = skin({ envMapIntensity: 1.1 }); const ids = Object.keys(NAMES).filter(h => h !== S.o.hero).sort(() => R() - 0.5).slice(0, small ? 2 : 3), one = async i => { const p = await build(ids[i], PAINT[(i * 2 + level) % PAINT.length], i); const f = figure(p, mat, true); p.dispose(); f.root.visible = false; group.add(f.root); riders.push({ f, name: NAMES[ids[i]] }); };
    await one(0); (async () => { for (let i = 1; i < ids.length; i++) { await new Promise(q => setTimeout(q, 2500)); await one(i); } })().catch(() => {});   // closed in the meantime
  }
  function call() {   // someone is speeding, not too near and out of sight
    if (!riders.length) return; for (let n = 0; n < 60; n++) {
      const i = close(S.b.x), j = close(S.b.z), d = (R() * 4) | 0; if (!free(i, j, d)) continue; const x = line(i) + DIR[d][0] * 30, z = line(j) + DIR[d][1] * 30, q = hyp(x - S.b.x, z - S.b.z); if (q < 85 || q > 190 || !hiddenFrom(x, z, 60)) continue; last = (last + 1) % riders.length; const who = riders[last];
      r = { ...who, x, z, y: height(x, z), i: i + DIR[d][0], j: j + DIR[d][1], d, a: Math.atan2(DIR[d][1], DIR[d][0]), v: 16, lean: 0, pitch: 0, roll: 0, mode: "run", t: 0, meter: 0, seen: false, stuck: 0, top: 0, half: 1, w: 0.4 }; r.f.root.visible = true; guide = null; way = null; look = 0; on = false; S.say("📻 “" + r.name + " is riding too fast near " + words(x, z) + "!”", 3600); S.o.snd.tone("square", 1180, 1180, 0.07, 0.03); S.o.snd.tone("square", 880, 880, 0.12, 0.03); return; }
  }
  // --- how the rider rides: along the middle of the streets, round the cars, away from you ---
  function pick(b) {   // not seen yet: the rider comes your way, so you never search for long
    const L = [0, 1, 2, 3].filter(d => d !== (r.d + 2) % 4 && free(r.i, r.j, d)); if (!L.length) L.push((r.d + 2) % 4); const px = b.x - line(r.i), pz = b.z - line(r.j), l = hyp(px, pz) || 1; let best = L[0], s0 = -9; for (const d of L) { const s = -(DIR[d][0] * px + DIR[d][1] * pz) / l * (r.seen ? 1 : -1.2) + R() * (r.seen ? 0.8 : 0.4) + (d === r.d ? 0.15 : 0); if (s > s0) { s0 = s; best = d; } } return best; }
  function ride(dt, b, d) {
    const nx = line(r.i), nz = line(r.j), [ex, ez] = DIR[r.d], to = (nx - r.x) * ex + (nz - r.z) * ez; if (r.next == null) r.next = pick(b); if (to < 7) { const n = r.next; r.d = n; r.i += DIR[n][0]; r.j += DIR[n][1]; r.next = null; return; }
    const bend = r.next !== r.d, stop = r.mode === "stop", side = stop || r.mode === "calm" ? 5.4 : 0.7, ahead = 9, u = Math.min(ahead, to), [gx, gz] = bend && to < ahead + 3 && !stop ? [mix(r.x + ex * u, nx + DIR[r.next][0] * 8, 1 - to / (ahead + 3)), mix(r.z + ez * u, nz + DIR[r.next][1] * 8, 1 - to / (ahead + 3))] : [ex ? r.x + ex * ahead : nx + ez * side, ez ? r.z + ez * ahead : nz - ex * side];
    let want = r.mode === "calm" ? 12 : stop ? to > STEP - 16 || to < 20 ? 7 : 0 : r.seen ? 18.5 + Math.min(level, PAY.most) * 0.7 - Math.min(6, r.t * 0.12) : 17.5; if (r.seen && d < NEAR && !stop) want *= 0.86; if (bend && to < 26) want = Math.min(want, 8.5 + Math.max(0, to - 10) * 0.6);
    let da = turn(Math.atan2(gz - r.z, gx - r.x) - r.a); const cx = Math.cos(r.a), cz = Math.sin(r.a); for (const o of cars) { const rx = o.x - r.x, rz = o.z - r.z, al = rx * cx + rz * cz, la = -rx * cz + rz * cx, w = 1.1 + (Math.abs(Math.cos(o.a - r.a)) < 0.7 ? o.half : o.w); if (al < -1 || al > 6 + r.v * 0.8 || Math.abs(la) > w) continue; want = Math.min(want, Math.max(r.stuck > 2 ? 2.5 : 0, al - o.half - 1.5 + Math.max(0, o.v * Math.cos(o.a - r.a)))); da += (la > 0 ? -1 : 1) * 0.35; }
    r.v += clamp(want - r.v, -13 * dt, 8 * dt); if (r.v < 0.05) r.v = 0; r.stuck = r.v < 0.8 && !stop ? r.stuck + dt : 0; const rate = Math.min(2.6, r.v / 1.6), w = clamp(da * 3.4, -rate, rate); r.a += w * dt; r.x += Math.cos(r.a) * r.v * dt; r.z += Math.sin(r.a) * r.v * dt; r.lean = mix(r.lean, clamp(Math.atan(r.v * w / 12), -0.7, 0.7), ease(8, dt)); r.roll += r.v * dt / 0.39;
    for (const o of cars) { const dx = r.x - o.x, dz = r.z - o.z, C1 = Math.cos(o.a), Z = Math.sin(o.a), al = dx * C1 + dz * Z, la = -dx * Z + dz * C1, oa = o.half + 0.7 - Math.abs(al), ol = o.w + 0.45 - Math.abs(la); if (oa > 0 && ol > 0) { const s = Math.sign(la) || 1; r.x += -Z * s * ol; r.z += C1 * s * ol; } }
  }
  function aside(b, dt) {   // your car or bike never hits the rider: they are moved out of the way
    for (const o of S.p && S.p.car ? [1.5, 0, -1.5] : [0]) { const px = b.x + Math.cos(b.a) * o, pz = b.z + Math.sin(b.a) * o, dx = r.x - px, dz = r.z - pz, l = hyp(dx, dz) || 0.01, m = S.p && S.p.car ? 1.7 : 1.3; if (l < m) { r.x += dx / l * (m - l); r.z += dz / l * (m - l); } }
  }
  const street = (x, z) => { const li = nearLine(x), lj = nearLine(z), axis = Math.abs(x - line(li)) < Math.abs(z - line(lj)) ? 1 : 0, i = axis ? li : clamp(Math.floor((x - line(0)) / STEP), 0, NL - 2), j = axis ? clamp(Math.floor((z - line(0)) / STEP), 0, NL - 2) : lj; return { x, z, axis, b: { i, j, x: line(i) + STEP / 2, z: line(j) + STEP / 2 } }; };
  function over(text) { if (r) r.f.root.visible = false; r = null; way = null; rest = 4; shut(); hud(null); if (text) S.say(text, 2600); }
  function shut() { if (card) { card.remove(); card = null; } }
  function done() {   // the friendly word
    const quick = Math.round(PAY.quick * clamp(1 - (r.t - 35) / 45, 0, 1)), n = PAY.stop + Math.min(level, PAY.most) * PAY.level + quick, kmh = Math.round(r.top * 3.6), more = S.pay(n, "police", "Good stop"); level++; r.mode = "word"; r.word = 0; S.snd.star(); el.querySelector(".c3say").hidden = true; hud(null); way = null;
    card = document.createElement("div"); card.className = "c3stop"; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "Good stop"); const h = document.createElement("h2"), p = document.createElement("p"), q = document.createElement("p"), b = document.createElement("button"); h.textContent = "👮 Good stop!"; p.textContent = r.name + ", " + kmh + " km/h: “" + SORRY[(R() * SORRY.length) | 0] + "”"; q.textContent = "Well done!" + more; b.textContent = "Ride safe!"; b.addEventListener("click", ok); card.append(h, p, q, b); el.append(card);
  }
  function ok() { shut(); if (r && r.mode === "word") { r.mode = "calm"; r.t = 0; r.next = null; rest = 5; S.last = performance.now(); } }

  // --- lights: on the roof of the police car, or two small lamps behind you on the bike ---
  const lamps = [0, 1].map(k => { const m = new T.Mesh(new T.BoxGeometry(5, 4, 7), new T.MeshBasicMaterial({ color: k ? 0xff2018 : 0x2060ff, toneMapped: false })); m.position.set(-78, 97, k ? 5 : -5); return m; });   // higher up on a dune buggy or truck
  function lights() { const t = (S.t * 4) % 1, blue = on && t < 0.5 ? 1 : 0, red = on && t >= 0.5 ? 1 : 0; if (!S.p) return; if (S.p.beacon) S.p.beacon(blue, red); else if (!S.p.car || S.p.dune) lamps.forEach((m, k) => { if (m.parent !== S.p.body) { S.p.body.add(m); if (S.p.dune) m.position.set(-46, S.p.seat > 0 ? 198 : 160, k ? 8 : -8); else m.position.set(-78, 97, k ? 5 : -5); } m.material.color.setHex(k ? red ? 0xff3020 : 0x4a0c0a : blue ? 0x3a7cff : 0x0c1c4a); }); }

  function tick(dt) {
    const b = S.b, v = hyp(b.vx, b.vz); lights(); if (!r) { rest -= dt; on = false; quiet(dt); if (rest < 0 && !S.foot) { rest = 1; call(); } return; }
    const d = hyp(r.x - b.x, r.z - b.z); r.t += dt;
    if (r.mode !== "word") { if (r.mode === "stop" && r.v === 0) aside(b, dt); else { ride(dt, b, d); if (r.mode !== "calm") aside(b, dt); } } r.y = mix(r.y, height(r.x, r.z), ease(18, dt)); r.top = Math.max(r.top, r.mode === "run" ? r.v : 0); if (r.v < 0.5) r.lean = mix(r.lean, 0.06, ease(5, dt)); r.f.set(r.x, r.y, r.z, r.a, r.lean, 0, r.roll);
    if (r.mode === "calm") { on = false; quiet(dt); if (hiddenFrom(r.x, r.z, 40) || r.t > 14 && d > 60) over(); return; }
    if (r.mode === "word") { r.word += dt; on = true; quiet(dt); if (r.word > 1.5 && d > 14) ok(); return; }
    const sees = d < 70 && clear(b.x, b.z, r.x, r.z); if (sees && !r.seen && d < 55) { r.seen = true; r.t = 0; S.say("🚨 There! Stay close to " + r.name + ".", 2200); } on = r.seen && d < 110;
    if (on) for (const c of cars) if (hyp(c.x - b.x, c.z - b.z) < 26) c.siren = 1.2; wail -= dt; if (on && wail < 0) { wail = 0.44; if (r.mode === "run") siren(0.55); }
    if (r.mode === "run") {
      r.meter = clamp(r.meter + (sees && d < NEAR ? dt : -dt * 0.25), 0, HOLD); if (r.meter >= HOLD) { r.mode = "stop"; hold = 0; S.o.snd.tone("sine", 620, 930, 0.16, 0.05); S.say("“OK, OK! I'm stopping!” Stop next to " + r.name + ".", 2800); }
      else if (r.stuck > 6 && hiddenFrom(r.x, r.z, 40)) return over(); else if (r.t > (r.seen ? 100 : 150)) return over(r.name + " got away this time. Keep looking! 👀");
    } else if (r.mode === "stop") { hold = r.v < 0.3 && d < 9 && v < 2.6 && b.ground && !b.fall ? hold + dt : 0; if (hold > 0.35) return done(); if (r.t > 170) return over(); }
    // the way there: arrows, and the line on the map
    if (!way || (look -= dt) < 0) { look = 0.2; goal = street(r.x, r.z); way = route(b.x, b.z, v > 1 ? b.vx / v : Math.cos(b.a), v > 1 ? b.vz / v : Math.sin(b.a), goal); if (!guide) guide = { on: 4.5, wrong: 0, still: 0, best: way.len }; }
    lead(way, guide, d > (sees ? 40 : 20), dt); hud(r, d);
  }

  // --- on the screen ---
  const box = document.createElement("div"), t1 = document.createElement("span"), t2 = document.createElement("small"), bar = document.createElement("i"), fill = document.createElement("b"), txt = document.createElement("div"); box.className = "c3taxi law"; box.hidden = true; bar.append(fill); txt.append(t1, bar, t2); box.append(txt); el.append(box); const put = (n, s) => { if (n.textContent !== s) n.textContent = s; }; let hudT = 0;
  function hud(q, d) { box.hidden = !q; el.classList.toggle("taxion", !!q); if (!q) return; fill.style.width = Math.round(100 * (q.mode === "stop" ? 1 : q.meter / HOLD)) + "%"; if (S.t - hudT < 0.2 && S.t > hudT) return; hudT = S.t; put(t1, "🏍️ " + q.name + " · " + Math.round(q.v * 3.6) + " km/h"); put(t2, q.mode === "stop" ? "Stop next to " + q.name : q.seen && d < NEAR ? "Stay close!" : q.seen ? "Get closer! " + Math.round(d) + " m" : Math.round(d / 10) * 10 + " m away"); }
  return { tick, load, get r() { return r; }, get way() { return r && way && r.mode !== "word" && r.mode !== "calm" ? way : null; }, get job() { return { to: r }; }, wait: [], others: () => r ? [r] : [], fast: () => r && r.v > 1 ? [{ x: r.x, z: r.z, vx: Math.cos(r.a) * r.v, vz: Math.sin(r.a) * r.v }] : [],
    person(draw, percy) { if (r && r.mode === "word" && S.p.car) { const s = Math.sin(r.a), c = Math.cos(r.a), k = (r.x - S.b.x) * -s + (r.z - S.b.z) * c > 0 ? -1 : 1; draw("cop", r.x - s * 1.25 * k, 0, r.z + c * 1.25 * k, Math.atan2(-c * k, s * k), 1.04, r.word * 0.4, r.word < 1.4 ? 0.8 * Math.sin(Math.min(1, r.word / 1.4) * Math.PI) : 0, 0, percy); } },
    end() { box.remove(); el.classList.remove("taxion"); shut(); } };
}
