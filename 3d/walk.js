// Getting off and walking around (Paul, 2027-01-02: "Allow players to get off their vehicle and still around"). In every free ride of the 3D drive: stop, step off, walk, run, jump, and swim where the water is deep.
// While the player is on foot S.foot is set: S.foot.ride is the ride that waits (the same object S.b was), S.p its model. S.b is then the walker, with the same fields as a ride (x, y, z, a, vx, vz, ground ...),
// so the camera, maps, traffic, animals and sights simply follow. Nobody gets hurt: cars stop for walkers, and a fall from high up is just a landing.
// cruise.js calls input, step, draw and tick; board() hands over to fall.js, which already knows how a rider runs to a ride and climbs on.
import * as T from "./three.js";
import { embody, blend, P, G0 } from "./athlete.js";
import { CSS } from "./found.js";
import { BIKES } from "./bikes.js";
const hyp = Math.hypot, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt), turn = a => Math.atan2(Math.sin(a), Math.cos(a)), smooth = u => u * u * (3 - 2 * u);
const WALK = 1.75, RUN = 5.3, SWIM = 1.5, CRAWL = 2.6, DEEP = 1.02, NEAR = 7, NINJA = { floyd: 1, nia: 1, niablack: 1, kenji: 1, juniper: 1 };   // metres a second; DEEP: water where the feet leave the ground; only ninjas jump twice (Paul)

// ----- poses, in metres like those of athlete.js -----
const A1 = 0.3, B1 = -0.36, DOWN = 0.6;   // a walking step: where the foot lands, where it leaves, and how much of the time it is on the ground
function leg(u) { u = ((u % 1) + 1) % 1; if (u < DOWN) { const t = u / DOWN; return { x: mix(A1, B1, t), y: t > 0.7 ? (t - 0.7) * 0.2 : 0, toe: t < 0.15 ? 0.3 * (1 - t / 0.15) : t > 0.6 ? -(t - 0.6) * 1.5 : 0 }; } const t = (u - DOWN) / (1 - DOWN), k = smooth(t); return { x: mix(B1, A1, k), y: 0.06 * (1 - t) + 0.1 * Math.sin(t * PI), toe: mix(-0.6, 0.3, k) }; }
const LOW = 0.055, stroll = ph => { const r = leg(ph), l = leg(ph + 0.5), c = Math.cos((ph - 0.05) * 2 * PI), g = G0 + LOW, arm = (k, s) => [0.03 + 0.2 * k, -0.5 + 0.05 * Math.abs(k), s * 0.06]; return { low: LOW, bend: 0.05, yaw: 0.07 * c, f: [[r.x, g + r.y, 0.085], [l.x, g + l.y, -0.085]], toe: [r.toe, l.toe], h: [arm(-c, 1), arm(c, -1)], bob: -0.018 * Math.cos(ph * 4 * PI) }; };
const air = up => ({ bend: 0.12, f: [[0.16, mix(-0.72, -0.56, up), 0.1], [-0.16, mix(-0.76, -0.68, up), -0.1]], toe: [-0.3, -0.7], h: [[0.16, mix(0, 0.16, up), 0.3], [0.1, mix(-0.04, 0.12, up), -0.32]], elbow: [[-0.3, -0.5, 1], [-0.3, -0.5, -1]] });
const tread = t => ({ wet: 0, bend: 0.1, f: [[0.16 * Math.sin(t * 5), -0.66, 0.16], [-0.16 * Math.sin(t * 5), -0.66, -0.16]], toe: [-0.7, -0.7], h: [[0.18, -0.06 + 0.06 * Math.sin(t * 5), 0.4], [0.18, -0.06 - 0.06 * Math.sin(t * 5), -0.4]], elbow: [[-0.4, -0.4, 1], [-0.4, -0.4, -1]] });

// e: the world for a body (cruise.js gives the same one to fall.js): height, wet, half, oval, G, snow, tar. K: { W, drawRide, sea(): a boat or board }
export function makeWalk(S, e, K) {
  const W = K.W, el = S.o.el, rnd = Math.random; let A = null, F = null, rest = null, off = null, glide = null, near0 = null, look = 0, told = false, gone = false;
  const stick = new T.Mesh(new T.CylinderGeometry(0.011, 0.014, 1, 6), new T.MeshStandardMaterial({ color: 0x8f959c, metalness: 0.8, roughness: 0.4 })); stick.castShadow = true; stick.visible = false; S.scene.add(stick);   // the kickstand
  const level = (x, z) => e.wet(x, z) ? e.height(x, z) : W.POND && hyp(x - W.POND.x, z - W.POND.z) < 40 ? W.POND.y : -99, ground = (x, z) => e.wet(x, z) ? W.height(x, z) : e.height(x, z);   // the top of the water, and what you stand on
  const icon = () => { const p = S.p, q = BIKES[S.ride] || {}; return p.camel ? "🐪" : p.dune ? "🚙" : p.car ? S.police ? "🚓" : "🚕" : p.skate ? "🛹" : S.foil ? "🏄" : S.board ? "🏂" : S.boat ? "🚤" : q.kind === "water" ? "🌊" : "🏍️"; }, half = () => S.p.car ? 1.6 : S.boat ? 1.75 : S.sea ? 1.05 : S.p.wide ? 1.15 : 0.8;
  const hits = (x, z, r) => S.near(x, z).some(q => { const dx = x - q.x, dz = z - q.z; if (!q.box) return hyp(dx, dz) < q.r + r; const c = Math.cos(q.a), s = Math.sin(q.a); return Math.abs(dx * c - dz * s) < q.w + r && Math.abs(dx * s + dz * c) < q.l + r; });

  // --- the buttons ---
  if (!document.getElementById("c3foundCss")) { const s = document.createElement("style"); s.id = "c3foundCss"; s.textContent = CSS; document.head.appendChild(s); }
  const pill = document.createElement("button"), round = el.querySelector('[data-k="foot"]'), runB = el.querySelector('[data-k="run"]'), horn = el.querySelector("#c3Horn"); pill.type = "button"; pill.className = "c3swap"; pill.hidden = true; el.append(pill);
  const tap = ev => { ev.preventDefault(); ev.stopPropagation(); me.press(); }; pill.addEventListener("pointerdown", tap); pill.addEventListener("click", ev => { if (ev.detail === 0) tap(ev); });
  let kept = null; const jumpB = el.querySelector('[data-k="jump"]'); function dress() { const on = !!F; if (on && !kept) { kept = ["fish", "moored"].filter(k => el.classList.contains(k)); kept.label = jumpB && jumpB.textContent; el.classList.remove(...kept, "angling"); if (jumpB) jumpB.textContent = "JUMP"; } else if (!on && kept) { if (!gone) { el.classList.add(...kept); if (jumpB) jumpB.textContent = kept.label; } kept = null; } el.classList.toggle("foot", on); pill.hidden = true; if (round) { round.textContent = on ? icon() : "🚶"; round.setAttribute("aria-label", on ? "Get back on" : "Get off and walk"); } if (runB) runB.setAttribute("aria-pressed", String(on && F.run)); if (horn) { horn.textContent = on ? "👋" : "📣"; horn.setAttribute("aria-label", on ? "Wave" : "Horn"); } }
  const splash = (x, z, k) => { const y = level(x, z); S.snd.splash(k); for (let i = 0; i < 8 + k * 22; i++) { const a = rnd() * 6.28, v = (0.5 + rnd()) * (0.8 + k * 1.6); S.dust.add(x + Math.cos(a) * 0.3, y + 0.06, z + Math.sin(a) * 0.3, Math.cos(a) * v, 1 + rnd() * 2.6 * k, Math.sin(a) * v, 0.8, 0.09, 0.6, [0.88, 0.95, 1], 0.5, 1, 8); } };
  function step1() {   // one foot comes down
    const k = clamp((F.v - 1) / 4, 0, 1), h = S.o.snd.hiss, deep = F.wade > 0.06; try { deep ? h(0.16, 0.03 + 0.03 * k, "lowpass", 1700, 500, 0.7) : e.snow ? h(0.12, 0.02 + 0.025 * k, "bandpass", 2600, 1300, 0.9) : h(0.07, 0.018 + 0.03 * k, "lowpass", e.tar ? 900 : 620, 190, 0.8); } catch (x) {}
    const n = deep ? 5 : k > 0.3 && !e.tar ? 3 : 0, y = deep ? level(F.b.x, F.b.z) : F.b.y; for (let i = 0; i < n; i++) S.dust.add(F.b.x + (rnd() - 0.5) * 0.3, y + 0.05, F.b.z + (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 1.2, 0.4 + rnd() * (deep ? 1.4 : 0.5), (rnd() - 0.5) * 1.2, 0.6, deep ? 0.07 : 0.14, 0.6, deep ? [0.88, 0.95, 1] : e.snow ? [0.9, 0.94, 1] : [0.5, 0.4, 0.28], deep ? 0.45 : 0.2, 1.6, deep ? 7 : 0.2);
  }

  // --- off ---
  function refuse() {   // why this is not the moment; "" means go
    const b = S.b, C = S.city, L = C && C.law; if (!b || S.garage || S.map || S.asking || b.fall || S.race || S.blades) return "-"; if (C && (C.chase.on || C.chase.stop)) return "Get away from the police first! 🚨"; if (C && C.taxi.job) return "Take your passenger there first 🙂"; if (L && L.r && L.r.mode === "word") return "-"; if (S.fish && S.fish.busy) return "Wind your line in first 🎣"; return "";
  }
  function start() {   // the ride stands still: the rider steps down beside it
    const b = S.b, w = V(), boat = !!S.sea, C = Math.cos(b.a), Z = Math.sin(b.a), d = half(); S.R.hips.getWorldPosition(w); let to = null, any = null;
    const sides = [-1, 1]; if (S.city && !S.city.street(b.x + Z * -d * 1.6, b.z + C * d * 1.6) && S.city.street(b.x + Z * d * 1.6, b.z - C * d * 1.6)) sides.reverse();   // towards the pavement
    for (const k of [0, 0.5, 1]) for (const s of sides) for (const l of S.p.car ? [0.1, -1.2, 1.2] : [-0.1, 0.7, -0.9]) { if (to) break; const x = b.x - Z * s * (d + k) + C * l, z = b.z + C * s * (d + k) + Z * l, q = { x, z, s }; any = any || q; if (!hits(x, z, 0.36) && Math.abs(Math.max(ground(x, z), level(x, z) - DEEP) - Math.max(ground(b.x, b.z), level(b.x, b.z) - DEEP)) < 0.9) to = q; } to = to || any;
    if (b.wheelie) b.wheelie = 0; Object.assign(b, { stop: 0, stopV: 0, stopT: 0, vx: 0, vz: 0, vy: 0, f: 0, l: 0, lf: 0, acc: 0, throttle: 0, yawV: 0, wheelieV: 0, wheelieT: 0, boost: 0, spool: 0, pop: 0, full: false, trick: null, play: null, donut: null, done: [], way: "sit", up: 0, flip: 0, twist: 0, feet: 0, kick: 0, whip: 0, barrel: 0, ground: true, air: 0 }); S.push = 0;
    if (!A) A = embody(S.R, S.scene); else { A.inner.add(S.R.g); S.R.g.position.copy(rest); S.scene.add(A.rag); } rest = rest || S.R.g.position.clone(); S.R.g.visible = true; A.a = b.a;
    const me1 = Object.assign({}, b, { x: w.x, z: w.z, y: w.y - A.hipUp, a: b.a, nudge: null, lean: 0, pitch: 0, pitchV: 0, steer: 0, rise: 0, sus: 0, susV: 0, edge: 0, fall: null, floor: null, bumpAt: -9, surf: "grass" });
    F = { ride: b, b: me1, run: false, v: 0, ph: 0, mv: 0, rk: 0, sky: 1, swim: false, wade: 0, jumps: 1, flip: 0, wave: 0, idle: 0, t: 0, kick: !S.board && !S.p.wide && !S.p.car && !S.p.calm && !boat, tip: { x0: w.x, y0: w.y - A.hipUp, z0: w.z, x: to.x, z: to.z, a0: b.a, a: b.a + to.s * (S.boat ? -0.17 : 0.5), u: 0 } };
    near0 = S.near; const own = { box: 1, x: b.x, z: b.z, a: -b.a, w: S.p.car ? 2.1 : S.boat ? 2.2 : S.board ? 0 : 0.85, l: S.p.car ? 0.85 : S.boat ? 0.85 : S.board ? 0 : Math.max(0.2, (S.p.wide || 0) / 80), h: S.p.car ? 1.5 : 1.1, kind: "car" }; F.own = own; if (!S.board) S.near = (x, z) => { const L = near0(x, z); return Math.abs(x - own.x) < 6 && Math.abs(z - own.z) < 6 ? L.concat([own]) : L; };
    S.b = me1; S.foot = F; S.snd.ride(null); dress(); S.lit(); if (!told) { told = true; S.say(boat ? "Splash! Swim around, or go for a walk on the beach 🏊" : "You're on foot! RUN goes faster. " + icon() + " gets you back on.", 3600); }
  }
  // --- on again ---
  function shed() { const b = S.b; S.b = F.ride; S.near = near0; S.foot = null; F = null; stick.visible = false; if (S.R.st) S.R.st.hip = [-20, 97, 0]; S.R.head.visible = true; dress(); return b; }
  function board() { const r = F.ride, w = V(); S.R.hips.getWorldPosition(w); const a = F.b.a; shed(); S.ox = w.x - r.x; S.oz = w.z - r.z; r.lean = r.lean || 0; S.fall.change(r, w, a); A.rag.removeFromParent(); S.snd.hop(); }
  function spot() {   // a free place close to the walker for the ride to come to
    const b = S.b, c = S.p.car, boat = !!S.sea, r = c ? 2.3 : S.boat ? 2.6 : 1.15, far = boat ? 16 : 9, y = ground(b.x, b.z); for (let d = half() + 0.6; d < far; d += 0.8) for (let i = 0; i < 16; i++) { const a = S.ca + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * PI / 8, x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d; if (Math.max(Math.abs(x), Math.abs(z)) > e.half - 28 || hits(x, z, r)) continue; const ok = boat ? e.wet(x, z) && W.height(x, z) < (S.boat ? -1.1 : -0.8) : !e.wet(x, z) && level(x, z) - ground(x, z) < 0.5 && Math.abs(ground(x, z) - y) < 1.2 && [0, 1, 2, 3].every(k => Math.abs(ground(x + Math.cos(k * PI / 2) * r, z + Math.sin(k * PI / 2) * r) - ground(x, z)) < 0.55); if (ok) return { x, z }; } return null;
  }
  function back() {   // a ride that is far away comes to you; nobody has to walk all the way back
    const r = F.ride, b = S.b; if (F.tip) return; if (hyp(r.x - b.x, r.z - b.z) < NEAR) return board(); const q = spot(); if (!q) { S.say(S.sea ? "Go to the water's edge first 🌊" : "No room for your ride here. Try a little further on 🙂", 2200); return; }
    Object.assign(r, { x: q.x, z: q.z, a: S.ca, dry: [q.x, q.z, S.ca] }); r.y = r.floor = e.height(q.x, q.z); if (S.sea) { splash(q.x, q.z, 0.6); if (r.wet) r.wet = [q.x, q.z]; if (S.tow && S.tow.q) S.tow.q.of = null; } else for (let i = 0; i < 14; i++) { const a = rnd() * 6.28; S.dust.add(q.x + Math.cos(a) * 0.5, r.y + 0.1, q.z + Math.sin(a) * 0.5, Math.cos(a) * 1.6, 0.5 + rnd(), Math.sin(a) * 1.6, 0.7, 0.2, 1, e.snow ? [0.9, 0.94, 1] : [0.66, 0.6, 0.52], 0.3, 2.4, 0.2); } S.say("Here it is! " + icon(), 1500); board();
  }

  // --- moving ---
  function keep(b) {   // never inside a wall, a tree or a car, and never over the edge of the world
    for (const q of S.near(b.x, b.z)) { const h = q.box ? q.h || 7 : q.kind === "tree" || q.kind === "post" ? 5 : q.kind === "rock" ? q.r * 0.8 : 1.05; if (b.y + 0.15 - e.height(q.x, q.z) > h) continue; const dx = b.x - q.x, dz = b.z - q.z; let nx, nz, m;
      if (q.box) { const C = Math.cos(q.a), Z = Math.sin(q.a), px = dx * C - dz * Z, pz = dx * Z + dz * C, ox = q.w + 0.3 - Math.abs(px), oz = q.l + 0.3 - Math.abs(pz); if (ox <= 0 || oz <= 0) continue; const s = ox < oz ? Math.sign(px) || 1 : 0, r = s ? 0 : Math.sign(pz) || 1; m = Math.min(ox, oz); nx = s * C + r * Z; nz = -s * Z + r * C; } else { const d = hyp(dx, dz) || 1, r = q.r + 0.28; if (d >= r) continue; m = r - d; nx = dx / d; nz = dz / d; }
      b.x += nx * m; b.z += nz * m; }
    if (e.oval()) { const [p, q] = e.oval(), k = hyp(b.x / (p - 0.6), b.z / (q - 0.6)); if (k > 1) { b.x /= k; b.z /= k; } } const m = e.half - 9; if (Math.abs(b.x) > m || Math.abs(b.z) > m) { b.x = clamp(b.x, -m, m); b.z = clamp(b.z, -m, m); if (S.t - (F.edge || -9) > 6) { F.edge = S.t; S.say("That's the edge of the map. Turn round!", 2200); } }
  }
  const alone = f => { const w = S.b; S.b = F.ride; try { f(); } finally { S.b = w; } };   // for what belongs to the boat: the friend on the rope, the fishing rod
  const me = {
    get on() { return !!F; }, get state() { return F; }, get gliding() { return !!glide; }, get body() { return A; }, icon, refuse,
    // the round button: off, or on again
    press() { if (gone) return; if (F) return back(); if (off || glide) { off = null; return; } const why = refuse(); if (why) { if (why !== "-") S.say(why, 1800); return; } const b = S.b; if (b.donut) b.donut = null; off = { t: 0 }; },
    run() { if (!F) return; F.run = !F.run; dress(); },
    jump() { if (!F || F.tip) return; const b = S.b; if (F.swim) { if (F.v > 0) splash(b.x, b.z, 0.25); b.vy = 3.4; F.swim = false; b.ground = false; F.jumps = 2; S.snd.hop(); return; } if (b.ground || b.air < 0.12 && !F.jumps) { b.vy = 4.9; b.ground = false; b.air = 0.13; F.jumps = 1; S.snd.hop(); } else if (F.jumps < 2 && NINJA[S.R.id]) { b.vy = 5; F.jumps = 2; F.flip = 0.001; S.snd.trick(); } },
    wave() { if (!F) return; F.wave = 1.7; S.o.snd.tone("sine", 520, 780, 0.14, 0.06); S.o.snd.tone("sine", 660, 990, 0.16, 0.05, { at: 0.16 }); if (S.city && S.city.wave(S.b.x, S.b.z)) { S.o.snd.tone("sine", 440, 660, 0.16, 0.04, { at: 0.5 }); S.say("“Hello!” 👋", 1200); } },
    input(IN) {   // the ride brakes by itself before the rider gets off
      if (!off) return IN; const b = S.b; off.t += 1 / 60; if (refuse() || off.t > 7) { off = null; return IN; } const f = b.f || 0; if (b.ground && !b.trick && Math.abs(f) < 1.4 && hyp(b.vx, b.vz) < 2.2 && !(b.wheelie > 0.2)) { off = null; const q = S.city && S.city.kerb(b.x, b.z, b.a, !!S.p.car); if (q && hyp(q.x - b.x, q.z - b.z) > 0.5) { glide = { x0: b.x, z0: b.z, a0: b.a, q, u: 0, d: Math.max(0.6, hyp(q.x - b.x, q.z - b.z) / 6), m: hyp(q.x - b.x, q.z - b.z) }; b.vx = b.vz = b.yawV = b.wheelie = 0; } else start(); }
      return { x: 0, go: f > 0.5 ? -1 : f < -0.5 ? 1 : 0, wheelie: false, auto: 1 };
    },
    slide(dt) {   // in a street the ride rolls to the kerb first, so the traffic can pass
      const g = glide, b = S.b, q = g.q, k0 = smooth(Math.min(1, g.u)); g.u += dt / g.d; const k = smooth(Math.min(1, g.u)), v = (k - k0) * g.m / dt; b.x = mix(g.x0, q.x, k); b.z = mix(g.z0, q.z, k); b.a = g.a0 + turn(q.a - g.a0) * k; b.y = b.floor = e.height(b.x, b.z); b.f = v; b.roll += v * dt * 80 / 31.5; b.lean *= Math.exp(-6 * dt); b.steer = 0.25 * Math.sin(k * PI) * Math.sign(turn(q.a - g.a0) || 1); b.throttle = 0; b.pitch *= Math.exp(-8 * dt); b.up *= Math.exp(-8 * dt); if (g.u >= 1) { glide = null; b.f = 0; if (!refuse()) start(); }
    },
    step(dt, IN) {
      const b = F.b, r = F.ride; F.t += dt; if (S.tow) alone(() => S.tow.step(dt));
      if (F.tip) { const q = F.tip; q.u += dt / 0.5; const u = Math.min(1, q.u), wl = level(q.x, q.z), g = ground(q.x, q.z), deep = wl - g > DEEP, y1 = deep ? wl - 0.5 : g; b.x = mix(q.x0, q.x, u); b.z = mix(q.z0, q.z, u); b.y = mix(q.y0, y1, u * u) + Math.sin(u * PI) * 0.35; b.a = q.a0 + turn(q.a - q.a0) * smooth(u); b.ground = false; if (q.u >= 1) { F.tip = null; b.y = y1; b.ground = true; b.air = 0; F.jumps = 0; F.swim = deep; F.land = 1; if (wl - g > 0.15) splash(b.x, b.z, deep ? 0.7 : 0.3); else S.snd.land(0.12); } return; }
      const wl = level(b.x, b.z), gr = ground(b.x, b.z), depth = wl - gr, go = IN.go > 0 ? 1 : IN.go < 0 ? -1 : 0, top = F.swim ? F.run ? CRAWL : SWIM : (F.run ? RUN : WALK) * (1 - 0.55 * clamp(F.wade, 0, 1)), want = go > 0 ? top : go < 0 ? -Math.min(1.1, top * 0.6) : 0;
      F.v += (want - F.v) * ease(b.ground || F.swim ? F.swim ? 3 : 8 : 2, dt); if (!go && Math.abs(F.v) < 0.03) F.v = 0; b.yawV += (IN.x * (F.swim ? 1.7 : 2.6 - 0.5 * clamp(F.v / RUN, 0, 1)) - b.yawV) * ease(12, dt); b.a += b.yawV * dt; const c = Math.cos(b.a), s = Math.sin(b.a); b.vx = c * F.v; b.vz = s * F.v; b.f = F.v;
      // a step up is fine, a wall or a cliff is not: then slide along it
      const ref = F.swim ? wl - 0.2 : b.y, lim = b.ground && !F.swim ? 0.62 : 0.3, free = (ux, uz) => { const l = hyp(ux, uz); return l < 1e-6 || Math.max(ground(b.x + ux / l * 0.3, b.z + uz / l * 0.3), ground(b.x + ux, b.z + uz)) - ref < lim; }; let mx = b.vx * dt, mz = b.vz * dt; if (!free(mx, mz)) { if (free(mx, 0)) mz = 0; else if (free(0, mz)) mx = 0; else mx = mz = 0; } const x0 = b.x, z0 = b.z; b.x += mx; b.z += mz; keep(b); if (ground(b.x, b.z) - ref > 1.2) { b.x = x0; b.z = z0; } const moved = hyp(b.x - x0, b.z - z0); b.moved += moved;
      const g = ground(b.x, b.z), w2 = level(b.x, b.z), dp = w2 - g;
      if (F.swim) { if (dp < DEEP - 0.1) { F.swim = false; b.y = g; b.vy = 0; b.ground = true; } else { b.y += (w2 - 0.5 - b.y) * ease(9, dt); b.vy = 0; b.ground = true; b.air = 0; F.jumps = 0; if (Math.abs(F.v) > 0.6 && rnd() < dt * (F.run ? 26 : 12)) S.dust.add(b.x + c * 0.7 + (rnd() - 0.5) * 0.5, w2 + 0.04, b.z + s * 0.7 + (rnd() - 0.5) * 0.5, (rnd() - 0.5), 0.6 + rnd() * 0.9, (rnd() - 0.5), 0.5, 0.06, 0.5, [0.88, 0.95, 1], 0.5, 1, 7); } }
      else {
        b.vy -= e.G * dt; b.y += b.vy * dt; if (dp > DEEP && b.y < w2 - 0.75) { splash(b.x, b.z, clamp(-b.vy / 8, 0.15, 1)); F.swim = true; b.vy = 0; b.ground = true; }
        else if (b.y <= g || b.ground && b.vy <= 0 && b.y - g < 0.3) { if (!b.ground && b.air > 0.15) { const k = clamp(-b.vy / 9, 0, 1); S.snd.land(0.1 + 0.3 * k); F.land = 1; F.flip = 0; if (dp > 0.1) splash(b.x, b.z, 0.3); } b.y = b.ground && g > b.y ? b.y + (g - b.y) * ease(26, dt) : b.ground && g < b.y ? b.y + (g - b.y) * ease(18, dt) : g; if (b.y < g - 0.25) b.y = g - 0.25; b.vy = 0; b.ground = true; b.air = 0; F.jumps = 0; } else { b.ground = false; b.air += dt; }
      }
      b.floor = F.swim ? b.y : g; F.wade = F.swim ? 0 : clamp(dp, 0, 1.1); b.surf = F.swim || dp > 0.2 ? "water" : "grass";
      // the legs: as far as the ground goes by, so the feet never slide
      const sp = moved / dt * Math.sign(F.v || 1); F.sv = mix(F.sv || 0, sp, ease(12, dt)); F.rk = mix(F.rk, clamp((Math.abs(F.sv) - 2) / 1.3, 0, 1), ease(10, dt)); const kr = clamp((Math.abs(F.sv) - 2.2) / 8, 0, 1), len = mix((A1 - B1) / DOWN, (mix(0.2, 0.34, kr) + mix(0.3, 0.52, kr)) / mix(0.52, 0.36, kr), F.rk) * A.tall, was = Math.floor(F.ph * 2); F.kr = kr; F.ph += sp * dt / len; if (!F.swim && b.ground && Math.floor(F.ph * 2) !== was && Math.abs(F.sv) > 0.4) step1(); F.crawl = (F.crawl || 0) + (F.swim ? Math.abs(F.v) * dt * 2.3 : 0);
      F.mv = mix(F.mv, clamp(Math.abs(F.sv) / 0.7, 0, 1), ease(10, dt)); F.sky = mix(F.sky, !b.ground && b.air > 0.06 && !F.swim ? 1 : 0, ease(14, dt)); F.land = Math.max(0, (F.land || 0) - dt * 4); if (F.flip) { F.flip += dt / 0.62; if (F.flip >= 1) F.flip = 0; } F.wave = Math.max(0, F.wave - dt); F.idle = go || IN.x || !b.ground ? 0 : F.idle + dt;
      if (r.wet || S.sea) me.float(dt);
    },
    float() { const r = F.ride; if (!S.sea || !e.wet(r.x, r.z)) return; r.y = r.floor = e.height(r.x, r.z); const c = Math.cos(r.a), s = Math.sin(r.a), d = S.boat ? 1.6 : 0.8; r.pitch = Math.atan((e.height(r.x + c * d, r.z + s * d) - e.height(r.x - c * d, r.z - s * d)) / (2 * d)) * 0.8 + 0.015; r.lean = -Math.atan(e.height(r.x - s * 0.6, r.z + c * 0.6) - e.height(r.x + s * 0.6, r.z - c * 0.6)) * 0.6; },   // the boat rocks on the waves while it waits
    draw(dt) {
      const b = F.b, r = F.ride, t = S.t; if (F.kick) r.lean = mix(r.lean, -0.13, ease(5, dt)); else if (!S.sea && !S.board && !S.p.wide) r.lean *= Math.exp(-5 * dt); r.steer = mix(r.steer, F.kick ? 0.3 : 0, ease(5, dt));
      K.drawRide(r, dt); S.p.root.updateMatrixWorld(true);
      stick.visible = F.kick; if (F.kick) { const p = S.p.body.localToWorld(V(-14, 36, -7)), q = V(r.x + Math.sin(r.a) * 0.33 - Math.cos(r.a) * 0.26, 0, r.z - Math.cos(r.a) * 0.33 - Math.sin(r.a) * 0.26); q.y = e.height(q.x, q.z); const d = p.clone().sub(q), l = d.length(); stick.position.copy(p).add(q).multiplyScalar(0.5); stick.scale.set(1, l, 1); stick.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)); }
      if (S.tow) alone(() => S.tow.draw(dt)); if (S.fish) alone(() => S.fish.draw(dt));
      let q, y = b.y, th = 0; if (F.swim) { const k = smooth(F.mv); F.lay = mix(F.lay || 0, k, ease(6, dt)); q = F.lay > 0.5 ? P.crawl(F.crawl) : tread(t); q = Object.assign({}, q, { free: 1, rate: 14 }); th = F.v < 0 ? 0 : (A.axis(0) + (A.B ? 0 : 0.12)) * F.lay; y = b.y + 0.5 + mix(-0.36 * A.tall, A.B ? -0.12 : -0.1, F.lay) + 0.03 * Math.sin(t * 3); }
      else { F.lay = 0; const g = blend(stroll(F.ph), P.run(F.ph, F.kr || 0), F.rk), idle = P.stand(t); idle.look = F.idle > 5 ? 0.55 * Math.sin(t * 0.7) * clamp(F.idle - 5, 0, 1) : 0; q = blend(blend(idle, g, F.mv), air(clamp(b.vy / 4 + 0.5, 0, 1)), F.sky); if (F.flip) { q = blend(q, P.tuck(), Math.sin(F.flip * PI) ** 0.5); th = -2 * PI * smooth(F.flip); } if (F.land) { q = Object.assign({}, q, { low: (q.low || 0) + 0.13 * Math.sin(F.land * PI) * (1 - F.sky), f: q.f.map(f => [f[0], f[1] + 0.13 * Math.sin(F.land * PI) * (1 - F.sky), f[2]]) }); } q.rate = 60; }
      if (F.wave > 0 && !(F.lay > 0.5)) { const k = clamp(F.wave * 4, 0, 1) * clamp((1.7 - F.wave) * 5, 0, 1), h = [0.1, 0.44, 0.2 + 0.13 * Math.sin(t * 11)], el0 = q.elbow || [[-0.7, -0.5, 0.5], [-0.7, -0.5, -0.5]]; q = Object.assign({}, q, { h: [q.h[0].map((v, i) => mix(v, h[i], k)), q.h[1]], elbow: [el0[0].map((v, i) => mix(v, [0, -0.6, 1][i], k)), el0[1]] }); }
      if (!q.look) q.look = clamp(b.yawV * 0.22, -0.5, 0.5); A.put(b.x, y, b.z, b.a, th, F.swim ? 0 : clamp(b.yawV * F.v * 0.018, -0.16, 0.16)); q.air = F.sky > 0.5; A.body(q, clamp(dt, 0.004, 0.034), Math.abs(F.v), b.ground ? 0 : b.vy); A.rag.updateMatrixWorld(true);
      if (S.wake && S.sea) S.wake.step(r.x, r.z, r.a, 0.5, 0, S.t);
    },
    tick(dt) { if (!F) return; if ((look -= dt) > 0) return; look = 0.15; const r = F.ride, b = F.b, show = !F.tip && hyp(r.x - b.x, r.z - b.z) < 4.5 + half() * 0.5 && F.t > 1.5 && ![...el.querySelectorAll(".c3swap")].some(q => q !== pill && !q.hidden); if (show === !pill.hidden) return; pill.hidden = !show; if (show) pill.textContent = icon() + " Get back on"; },
    // straight back onto the ride, without a picture of it. at: the ride is meant to be where the walker is (another one takes its place)
    end(here) { off = glide = null; if (!F) return null; const w = S.R.hips.getWorldPosition(V()), b = shed(), r = S.b; if (here) Object.assign(r, { x: b.x, z: b.z, a: b.a, y: b.y, floor: null }); S.R.g.position.set(0, 0, 0); S.p.body.add(S.R.g); if (A) A.rag.removeFromParent(); if (S.cab) S.R.g.visible = false; r.lean = 0; return w; },   // gives where the hips were, for the run to the next ride
    stop() { gone = true; pill.remove(); el.classList.remove("foot"); F = null; dress(); stick.geometry.dispose(); }
  };
  dress(); return me;
}
