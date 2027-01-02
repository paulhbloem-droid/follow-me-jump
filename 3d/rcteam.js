// Racing RC cars with friends (Paul, 2027-01-02: "Add racing with friends also"). The same private games with a 5-digit code as the 3D drive, 4 players at most: friends.js does the talking, this file says what an RC player sends and draws the waiting room, the friends' cars and the results.
// What somebody typed on their car (its name) is never sent, only its number. Everything that comes from another phone is checked in RULES before it is used.
import * as T from "./three.js";
import { makeTeam as base } from "./friends.js";
import { clock } from "./race.js";
import { CARS, IDS, PARTS, WHAT, fits, loadCar, makeCar, saved } from "./rccars.js";
import { TRACKS } from "./rctracks.js";
import { clamp, mix, hyp } from "./rcworld.js";
const HEX = /^#[0-9a-f]{6}$/i, own = (o, k) => typeof k === "string" && Object.hasOwn(o, k), obj = q => q && typeof q === "object" && !Array.isArray(q) ? q : {}, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
export const RULES = {
  t: "rc",
  tidy(q, heroes) {
    if (!q || typeof q !== "object" || !own(heroes, q.h) || !own(CARS, q.car)) return null; const paint = {}, fit = {}, P = obj(q.paint), F = obj(q.fit);
    for (const z in WHAT) if (typeof P[z] === "string" && HEX.test(P[z])) paint[z] = P[z]; for (const k in PARTS) if (own(PARTS[k], F[k]) && fits(q.car, k)) fit[k] = F[k]; if (typeof F.number === "string") fit.number = F.number.replace(/\D/g, "").slice(0, 2);
    return { h: q.h, car: q.car, small: q.small === true, paint, fit };
  },
  bot: (b, heroes) => b && own(heroes, b.h) && own(CARS, b.car) ? { h: b.h, car: b.car } : null,
  // x, y, z, heading, pitch, roll, point of the course, speed, time at the finish (0: still racing), steering
  lim: [[-400, 400], [-40, 120], [-400, 400], [-7, 7], [-1e3, 1e3], [-1e3, 1e3], [-1e3, 1e5], [-60, 90], [0, 36e3], [-1, 1]]
};
export const makeTeam = o => base(Object.assign({}, o, { rules: RULES, places: p => own(TRACKS, p) }));

function tag(name) { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const x = c.getContext("2d"); x.font = "800 38px 'Baloo 2', Nunito, sans-serif"; const w = Math.min(248, x.measureText(name).width + 34), l = 128 - w / 2; x.fillStyle = "rgba(20,24,34,.78)"; x.beginPath(); x.arc(l + 26, 32, 26, Math.PI / 2, Math.PI * 1.5); x.arc(l + w - 26, 32, 26, -Math.PI / 2, Math.PI / 2); x.fill(); x.fillStyle = "#ffcf3a"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(name, 128, 34, 220); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const k = new T.Mesh(new T.PlaneGeometry(5.6, 1.4), new T.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false, fog: false })); k.renderOrder = 8; return k; }

// me: the running game of rc.js, h: { card, setup, begin, clear, grid, rivals: names of the bots, place words TH }
export function joinTeam(me, h) {
  const team = me.o.team, ui = me.o.ui, R = { team, t0: 0, key: "" }; let wait = 0;
  const btn = (name, act) => { const b = el("button", "", name); b.type = "button"; b.onclick = act; return b; };
  R.bots = n => { const used = [...team.who.values()].map(p => p.h), who = h.rivals.filter(r => !used.includes(r[0])), cars = IDS.slice(), out = []; for (let i = 0; i < n && who.length; i++) out.push({ h: who.splice(Math.random() * who.length | 0, 1)[0][0], car: cars.splice(Math.random() * cars.length | 0, 1)[0] }); return out; };
  R.ready = q => {   // the card with your car is done: open the room (host) and say what you drive
    if (team.host) { const bots = R.bots(q.bots || 0); if (team.room.place === me.track) team.tune(bots, q.laps); else team.open(me.track, bots, q.laps); } const s = saved(), fit = Object.assign({}, s.fit[me.id]); delete fit.name; team.ready({ car: me.id, paint: s.paint[me.id], fit, small: !!me.o.small }); R.lobby();
  };
  R.lobby = () => {
    me.mode = "lobby"; me.view = "show"; const names = team.names(), L = [...team.who.values()], up = L.filter(p => p.info).length, extra = Math.max(0, Math.min(team.room.bots.length, team.cap() - up)), ol = el("ol", "room"); for (const p of L) if (p.info) loadCar(p.info.car).catch(() => {}); for (const b of team.room.bots) loadCar(b.car).catch(() => {});
    const line = (a, b, c) => { const li = el("li", c || ""); li.append(el("span", "", a), el("span", "", b)); ol.append(li); }; for (const p of L) line(names.get(p.id) + (p.id === team.id ? " (you)" : ""), p.info ? CARS[p.info.car].name + " ✔️" : "Choosing a car…", p.id === team.id ? "me" : ""); if (extra) line("🤖 " + (extra === 1 ? "1 bot" : extra + " bots"), "Ready ✔️");
    const row = el("div", "rcrow"); row.append(btn("🏎️ Car", () => { h.setup(); })); if (team.host) { row.append(btn("🗺️ Track", () => me.o.change())); const g = ui.go("Start!", () => team.go()); g.disabled = up + extra < 2; row.append(g); }
    R.show("Code " + team.code, [ol, el("p", "", team.host ? L.length < 2 ? "Tell your friends the code. They tap Play with friends and type it in." : up < L.length ? "You can start now, or wait until everybody is ready." : "Everybody is ready!" : team.going ? "They are racing now. You join the next race!" : team.hostName() + " starts the race."), row]);
  };
  R.show = (title, parts) => { const key = title + parts.map(p => p.textContent + (p.querySelector && p.querySelector("[disabled]") ? "-" : "")).join("|"); if (me.card && R.key === key && me.card.dataset.room) return; R.key = key; h.card(title, parts); me.card.dataset.room = 1; me.card.classList.add("end"); };   // drawn again only when something changed, so that a tap never lands on a button that has just gone
  R.start = async (ids, k) => {   // everybody gets the same start order
    R.t0 = team.now() + 3.9; const list = ids.map(id => team.who.get(id)).filter(p => p && p.info), names = team.names(), cars = list.filter(p => p.id !== team.id).map(p => ({ net: p.id, car: p.info.car, paint: p.info.paint, fit: p.info.fit, name: names.get(p.id), slot: list.indexOf(p) })); team.room.bots.slice(0, k).forEach((b, i) => cars.push({ bot: i, car: b.car, paint: {}, fit: { number: String(i + 11) }, name: (h.rivals.find(r => r[0] === b.h) || [0, "Bot"])[1] + " 🤖", slot: list.length + i })); R.key = ""; await h.begin({ laps: team.room.laps, rivals: cars.length }, { slot: Math.max(0, list.findIndex(p => p.id === team.id)), cars });
  };
  R.dress = r => { if (!r.net) return; r.tag = tag(r.name); me.scene.add(r.tag); };
  R.undress = r => { if (r.tag) { r.tag.removeFromParent(); r.tag.material.map.dispose(); r.tag.material.dispose(); r.tag.geometry.dispose(); r.tag = null; } };
  R.lead = () => { let n = 0, p = 0; if (me.mode === "run") { n = 1; p = me.p; } for (const r of me.cars) if (r.net && !r.end) { n++; p += r.p; } return n ? p / n : me.p + 20; };   // what the host's bots measure themselves by
  R.glide = (r, dt) => {   // a friend's car, a moment behind what it really does, so that it runs smoothly
    const p = team.who.get(r.net), L = p ? p.s : []; if (L.length) { const now = team.now() - 0.14; let i = L.length - 1; while (i > 0 && L[i - 1].at > now) i--; const B = L[i], A = L[Math.max(0, i - 1)], u = B === A ? 1 : clamp((now - A.at) / Math.max(0.01, B.at - A.at), 0, 2.5), g = k => A.s[k] + (B.s[k] - A.s[k]) * u, v = Math.min(1, u), t = k => mix(A.s[k], B.s[k], v), far = hyp(B.s[0] - r.x, B.s[2] - r.z) > 14, e = far ? 1 : 1 - Math.exp(-18 * dt); r.x += (g(0) - r.x) * e; r.y += (t(1) - r.y) * e; r.z += (g(2) - r.z) * e; r.a += wrap(A.s[3] + wrap(B.s[3] - A.s[3]) * Math.min(1.5, u) - r.a) * e; r.pit = Math.abs(B.s[4] - A.s[4]) > 3 ? B.s[4] : t(4); r.rol = Math.abs(B.s[5] - A.s[5]) > 3 ? B.s[5] : t(5); r.p = g(6); r.v = r.u = t(7); r.st = t(9); const end = L[L.length - 1].s[8]; if (end) r.end = end; }
  };
  R.heed = (r, dt) => { const B = team.bots, s = B && B.l[r.bot]; if (!s) { r.v = 0; return; } r.v += (s[2] - r.v) * (1 - Math.exp(-6 * dt)); const to = s[0] + s[2] / 3 * Math.min(0.4, team.now() - B.at), d = to - r.p; r.p = Math.abs(d) > 12 ? to : r.p + d * (1 - Math.exp(-2.5 * dt)); r.to = s[1]; if (s[3]) r.end = s[3]; };   // guests: bots as the host moves them
  R.tick = dt => {
    for (const r of me.cars) if (r.net && !team.who.has(r.net)) { R.undress(r); r.car.dispose(); r.gone = true; } if (me.cars.some(r => r.gone)) me.cars = me.cars.filter(r => !r.gone);
    for (const r of me.cars) if (r.tag) { r.tag.position.set(r.x, r.y + r.tall + 1.8, r.z); r.tag.quaternion.copy(me.cam.quaternion); r.tag.scale.setScalar(clamp(hyp(r.x - me.b.x, r.z - me.b.z) / 26, 0.55, 2.4)); }
    if (me.mode === "run" || me.mode === "count" || me.mode === "done") { const b = me.b; team.beat(() => [b.x, b.ry, b.z, wrap(b.a), b.pitch + (me.my.vp || 0), b.roll + (me.my.vr || 0), me.p, b.u, me.end || 0, b.steer], () => me.cars.filter(r => r.bot != null).map(r => [r.p, r.off, r.v, r.end || 0])); }
    if (me.mode === "done" && me.results && (wait -= dt) < 0) { wait = 0.5; R.table(); }
  };
  R.table = () => {
    const L = [{ me: 1, n: "You", t: me.end }, ...me.cars.map(r => ({ n: r.name, t: r.end || 0, p: r.p }))].sort((a, b) => (a.t || 1e6 - a.p) - (b.t || 1e6 - b.p)), at = 1 + L.findIndex(r => r.me), open = L.some(r => !r.t), ol = el("ol"); L.forEach((r, i) => { const li = el("li", r.me ? "me" : ""); li.append(el("span", "", i + 1 + ". " + r.n), el("span", "", r.t ? clock(r.t, 1) : "still racing")); ol.append(li); });
    const row = el("div", "rcrow"); row.append(btn("🏎️ Car", () => { me.results = false; h.clear(); h.setup(); })); if (team.host) row.append(btn("🗺️ Track", () => me.o.change()), ui.go("Again!", () => team.go())); me.view = "show";
    R.show(at === 1 ? "You won! 🏆" : h.TH(at) + " place! " + (["", "", "🥈", "🥉"][at] || "👏"), [ol, el("p", "", "+" + me.coins + " 🪙. " + (team.host ? open ? "Wait for your friends, or start again." : "Good race!" : open ? "Cheer for your friends!" : team.hostName() + " starts the next race.")), row]); if (!open) team.over();
  };
  team.on.room = () => { if (me.mode === "lobby") R.lobby(); };
  team.on.go = (ids, k) => { if (!ids.includes(team.id)) { if (me.mode === "lobby") R.lobby(); return; } R.start(ids, k).catch(e => console.error("rc race", e)); };
  R.stop = () => { team.on.room = team.on.go = null; for (const r of me.cars) R.undress(r); };
  return R;
}
