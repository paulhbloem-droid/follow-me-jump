// Sports with friends (Paul, 2027-01-02: "Friends could take turns or race each other using your 5-digit code"). A friendly contest for the best result: nobody can get in anybody's way.
// The game code and the connections are index.html's own (net): private, a 5-digit code, 4 players at most. The host picks the sport and keeps the list of results.
// RACES: everybody starts together, friends run, swim or row in the other lanes. All other sports: take turns while the friends watch, or all at once, each on their own.
// Watching costs almost nothing to send: the phone of the player sends each moment and each press, and the other phones play the same game again with the same dice (3d/dice.js, listen() and follow() in 3d/sports.js). The result is always the one of the player's own phone.
import * as Sports from "./sports.js";
import { EVENTS, WEAR, medalOf, medalIcon, sports } from "./events.js";
import { kitOf, wearOf } from "./kit.js";
export const RACES = ["sprint", "hurdles", "swimming", "rowing"];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, own = (o, k) => typeof k === "string" && Object.hasOwn(o, k), num = (v, a, b) => { v = +v; return Number.isFinite(v) ? v < a ? a : v > b ? b : v : 0; }, NTH = ["1st", "2nd", "3rd", "4th"];
const CSS = `
#sp3 .spcard.room { background: #17263f; } #sp3 .spcard.room > div { max-width: 440px; } #sp3 .spcode { font-size: 40px; line-height: 1; letter-spacing: .12em; margin-right: -.12em; font-variant-numeric: tabular-nums; }
#sp3 .spwhos { display: flex; flex-direction: column; gap: 6px; } #sp3 .spwhos > div { display: flex; align-items: center; gap: 9px; padding: 4px 11px 4px 5px; border: 3px solid var(--ink); border-radius: 15px; background: #fff; font-size: 18px; line-height: 1.1; text-align: left; } #sp3 .spwhos .me { background: #fff1bf; } #sp3 .spwhos img { width: 42px; height: 42px; object-fit: contain; } #sp3 .spwhos b { flex: 1; min-width: 0; } #sp3 .spwhos small { display: block; font: 700 13px/1.2 var(--body); } #sp3 .spwhos u { text-decoration: none; min-width: 34px; } #sp3 .spwhos s { text-decoration: none; text-align: right; font-variant-numeric: tabular-nums; }
#sp3 .spnext { display: flex; flex-direction: column; gap: 8px; } #sp3 .spnext:empty { display: none; }
#sp3 .sphud { position: absolute; z-index: 3; top: calc(var(--st) + 54px); right: var(--sr); display: flex; flex-direction: column; align-items: flex-end; gap: 7px; pointer-events: none; font-size: 15px; line-height: 1.25; max-width: 44vw; } #sp3 .sphud p { margin: 0; padding: 4px 11px; border-radius: 12px; background: rgba(17,26,44,.66); color: #fff; font: inherit; text-align: right; white-space: pre-line; } #sp3 .sphud p:empty { display: none; } #sp3 .sphud button { pointer-events: auto; margin: 0; min-height: 46px; padding: 4px 14px; font-size: 17px; } @media (orientation: portrait) { #sp3 .sphud { top: var(--st); right: calc(var(--sr) + 54px); max-width: 50vw; gap: 5px; } }
#sp3 .spclap { position: absolute; z-index: 3; right: calc(var(--sr) + var(--b) / 2 - 31px); bottom: calc(var(--sb) + var(--b) + 26px); margin: 0; min-height: 0; width: 62px; height: 62px; padding: 0; border-radius: 50%; font-size: 30px; }
#sp3 .spcard.end:not([hidden]) ~ .sphud, #sp3 .spcard.end:not([hidden]) ~ .spclap { display: none; } #sp3 .end .spwhos > div { padding: 2px 10px 2px 5px; font-size: 16px; } #sp3 .end .spwhos img { width: 32px; height: 32px; } #sp3 .end .spwhos small { display: none; }
#sp3.band .spv { top: 21%; bottom: auto; height: 74vw; } #sp3.band .spcross, #sp3.band .sphand { margin-top: calc(21vh - 37px); } #sp3.band .sphand { margin-top: calc(21vh - 4px); }
@media (orientation: landscape) and (max-height: 520px) { #sp3 .spcard.room > div { max-width: 600px; } #sp3 .room .spwhos { display: grid; grid-template-columns: 1fr 1fr; } #sp3 .spcode { font-size: 30px; } }
`;
class Feed {   // what a friend did, on its way to our screen
  constructor() { this.q = []; this.secs = 0; this.at = performance.now(); this.ended = false; this.wait = null; }
  add(L) {
    for (const q of L) { let o = null; if (typeof q === "number") { o = Math.round(num(q, 1, Sports.TICK / 5)); this.secs += o; } else if (Array.isArray(q)) { const [n, a, b, c] = q; if (n === 0 || n === 1 || n === 3) o = [n, a ? 1 : 0]; else if (n === 2) o = [2, Math.round(num(a, 0, 3)), num(b, -5, 5), num(c, -5, 5)]; else if (n === 4 && (typeof a === "number" || typeof a === "string")) o = [4, a]; else if (n === 5) o = [5]; else if (n === 6) o = [6, a ? 1 : 0]; else if (n === 7) { o = [7, score(a), typeof b === "string" ? b.slice(0, 160) : ""]; this.ended = true; } if (o && n !== 6) this.at = performance.now(); } if (o) this.q.push(o); }
    if (this.wait) this.wait();
  }
  head() { return new Promise(done => { this.wait = () => { const q = this.q[0]; if (!q) return; this.wait = null; if (Array.isArray(q) && q[0] === 6) { this.q.shift(); done(!!q[1]); } else done(innerHeight > innerWidth); }; this.wait(); }); }
}
const score = v => typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 1e5 ? v : null;

// o: el, host, id, code, hero, heroes { id: name }, device, send(m) to the host, all(m, except) to every friend, met(device, hero), play (the options every sport gets: small, snd, wake), pop, leave(text)
export function makeTeam(o) {
  Sports.css(); if (!document.getElementById("sp4css")) { const c = el("style"); c.id = "sp4css"; c.textContent = CSS; document.head.append(c); }
  const who = new Map(), dress = () => window.fmjDress, kits = () => { const k = {}; for (const w in WEAR) { const q = dress() && dress().sportOf(w, o.hero); if (q) k[w] = q; } return k; }, hud = el("div", "sphud"), me = { id: o.id, h: o.hero, k: kits(), dv: o.device, sm: !!o.play.small, won: 0 };
  let room = { n: 0, id: null, mode: "turns", state: "wait", order: [], at: -1, res: {}, seed: 1, cup: null }, scene = "", closed = false, feed = null, ready = new Set(), going = false, gaps = new Map(), out = [], sent = 0, beatAt = 0, liveAt = 0, live = new Map(), timer = 0, next = null, pick = false, wish = "turns", asked = 0;
  if (o.host) who.set(o.id, me);
  const team = { who, get room() { return room; } }, E = () => EVENTS[room.id], cheap = id => RACES.includes(id), at = () => room.state === "play" && room.mode === "turns" ? room.order[room.at] : null, later = (s, f) => { clearTimeout(timer); timer = setTimeout(() => { if (!closed) f(); }, s * 1000); };
  const names = () => { const used = {}, L = new Map(); for (const p of who.values()) { const n = o.heroes[p.h], k = used[n] = (used[n] || 0) + 1; L.set(p.id, k > 1 ? n + " " + k : n); } return L; }, name = id => names().get(id) || "Your friend", hostName = () => name(who.keys().next().value);   // the host is always the first
  const wear = p => { const w = wearOf(room.id), k = p.k && p.k[w]; return k && dress() ? dress().tidy(p.h, k, true) : kitOf(w, p.h); };
  const ranks = () => { const L = [...who.values()].filter(p => room.order.includes(p.id)), low = E().low, v = p => room.res[p.id], A = L.filter(p => v(p) != null).sort((a, b) => low ? v(a) - v(b) : v(b) - v(a)), same = (a, b) => E().unit(v(a)) === E().unit(v(b)); let n = 0; const R = A.map((p, i) => { if (i && !same(p, A[i - 1])) n = i; return [p, n]; }); return [...R, ...L.filter(p => v(p) == null).map(p => [p, -1])]; };

  // ----- the host keeps the score, and everybody gets a copy -----
  const spread = () => { if (!o.host) return; o.all({ t: "spr", room, pl: [...who.values()].map(p => ({ id: p.id, h: p.h, k: p.k, dv: p.dv, sm: p.sm, won: p.won })) }); sync(); };
  const choose = id => { pick = false; clearTimeout(timer); room = { n: room.n + 1, id, mode: cheap(id) ? "race" : wish, state: "wait", order: [], at: -1, res: {}, seed: 1, cup: null }; spread(); };
  const start = () => { const ids = [...who.keys()], k = asked++ % ids.length; clearTimeout(timer); ready = new Set(); live.clear(); room = Object.assign({}, room, { n: room.n + 1, state: "play", order: [...ids.slice(k), ...ids.slice(0, k)], at: 0, res: {}, seed: Math.random() * 1e9 | 0, cup: null }); spread(); };   // somebody else starts every time
  const finish = () => { const R = ranks().filter(q => q[1] === 0); room = Object.assign({}, room, { state: "end", cup: room.order.length > 1 ? R.map(q => q[0].id) : [] }); for (const id of room.cup) who.get(id).won++; spread(); };
  const turn = () => { let k = room.at + 1; while (k < room.order.length && !who.has(room.order[k])) k++; if (k >= room.order.length) finish(); else { room = Object.assign({}, room, { at: k, seed: Math.random() * 1e9 | 0 }); spread(); } };
  const all = () => { const ids = room.order.filter(id => who.has(id)); return ids.every(id => id in room.res); };
  const result = (id, v) => { if (room.state !== "play" || id in room.res || !room.order.includes(id) || room.mode === "turns" && id !== at()) return; room = Object.assign({}, room, { res: Object.assign({}, room.res, { [id]: score(v) }) }); spread(); if (room.mode === "turns") later(6, turn); else if (all()) later(4, finish); };
  const go = () => { if (going || room.state !== "play") return; o.all({ t: "spg", n: room.n }); begin(); }, check = () => { if (room.order.filter(id => who.has(id)).every(id => ready.has(id))) go(); };
  const isReady = id => { if (room.state !== "play" || room.mode === "turns") return; ready.add(id); check(); };
  const begin = () => { going = true; if (next) next.textContent = ""; Sports.play(); };

  // ----- what is on the screen -----
  const button = (t, f, c) => { const b = el("button", c, t); b.type = "button"; b.addEventListener("click", () => { o.pop(); f(); }); return b; };
  const row = (p, v, place, note) => { const d = el("div", p.id === o.id ? "me" : ""), i = el("img"), b = el("b", "", name(p.id)); i.alt = ""; i.src = "art/menu/hero-" + p.h + ".webp"; if (note) b.append(el("small", "", note)); if (place != null) d.append(el("u", "", place)); d.append(i, b, el("s", "", v)); return d; };
  const tell = id => { const v = room.res[id]; return v == null ? "No result" : (E().unit(v) + " " + medalIcon(medalOf(room.id, v))).trim(); };
  const table = () => { const L = el("div", "spwhos"); for (const [p, n] of ranks()) { const has = p.id in room.res; L.append(row(p, has ? tell(p.id) : live.get(p.id) || "…", has && n >= 0 ? NTH[n] : "–", has || room.mode !== "turns" ? p.id === o.id ? "You" : has ? "" : "Still playing" : p.id === at() ? "Playing now" : p.id === o.id ? "You, coming up" : "Coming up")); } return L; };
  function lobby() {
    Sports.stop(); feed = null; next = null; o.el.classList.remove("band"); const card = el("div", "spcard room"), d = el("div"), x = button("✕", () => o.leave(), "spx"); x.setAttribute("aria-label", "Leave"); card.append(d); o.el.replaceChildren(card, x);
    if (pick) { const box = el("div", "spnext"); sports(box, o.ui, id => choose(id)); d.append(el("h2", "", "Pick a sport"), box); return; }
    if (!room.id) { d.append(el("h2", "", "Joining…")); return; } const two = who.size > 1, H = o.host, playing = room.state === "play";
    if (room.state === "end") { const W = room.cup || []; d.append(el("h2", "", W.length > 1 ? "It's a tie!" : W.length ? (W[0] === o.id ? "You win!" : name(W[0]) + " wins!") : E().name), table()); const L = [...who.values()].filter(p => p.won); if (L.length) d.append(el("p", "", "🏆 " + L.map(p => name(p.id) + " " + p.won).join(" · "))); if (H) { const r = el("div", "sprow"); r.append(button("Another sport", () => { pick = true; lobby(); }, "small")); if (!cheap(room.id)) r.append(button(room.mode === "turns" ? "All at once" : "Take turns", () => { wish = room.mode === "turns" ? "all" : "turns"; choose(room.id); }, "small")); d.append(two ? o.ui.go("Again", start) : el("p", "", "Your friends have left. Game code " + o.code), r); } else d.append(el("p", "", "Waiting for " + hostName() + " to choose…")); return; }
    d.append(el("h2", "", E().icon + " " + E().name)); if (playing) { d.append(el("p", "", room.mode === "turns" && room.order.includes(o.id) ? name(at()) + " is playing now.\nYour turn is coming up." : "Your friends are playing now. You can join in when they are done."), table()); return; }
    d.append(el("p", "", "Friends join with this game code"), el("div", "spcode", o.code)); const L = el("div", "spwhos"); for (const p of who.values()) L.append(row(p, p.won ? "🏆 " + p.won : "", null, p.id === o.id ? "You" : "")); d.append(L);
    if (H && !cheap(room.id)) d.append(o.ui.tabs([["👀", "Take turns"], ["⚡", "All at once"]], room.mode === "turns" ? 0 : 1, k => { wish = k ? "all" : "turns"; choose(room.id); }));
    d.append(el("p", "", room.mode === "race" ? "You all race at the same time." : room.mode === "turns" ? "One plays, the others watch." : "You all play at the same time. Best result wins."));
    if (H) d.append(two ? o.ui.go("Start", start) : el("p", "", "Waiting for a friend to join…"), button("Another sport", () => { pick = true; lobby(); }, "small")); else d.append(el("p", "", "Waiting for " + hostName() + " to start…"));
  }
  const best = () => { const [q] = ranks(); return q && q[1] === 0 ? q[0] : null; }, tag = el("p"), list = el("p"), shout = el("p");
  const show = () => {   // the small notices on top of the game
    const a = at(); if (a) { const b = best(); tag.textContent = a === o.id ? "Your turn" : "👀 " + name(a); list.textContent = b && b.id !== a ? "To beat: " + E().unit(room.res[b.id]) + "\n" + name(b.id) : ""; } else { tag.textContent = ""; list.textContent = room.mode === "race" ? [...who.values()].filter(p => p.id !== o.id && (p.id in room.res || gaps.has(p.id))).map(p => name(p.id) + " " + (p.id in room.res ? tell(p.id) : gaps.get(p.id))).join("\n") : [...who.values()].filter(p => p.id !== o.id && room.order.includes(p.id)).map(p => name(p.id) + ": " + (p.id in room.res ? tell(p.id) : live.get(p.id) || "…")).join("\n"); }
    const k = [...who.keys()].join() + JSON.stringify(room) + (room.mode === "all" ? [...live.values()].join() : ""); if (next && next.k !== k) { next.k = k; const L = []; if (room.mode === "turns") { const rest = room.order.slice(room.at + 1).filter(id => who.has(id)); L.push(el("p", "", !rest.length ? "Here come the results…" : rest[0] === o.id ? "You are next!" : "Next: " + name(rest[0]))); } else { L.push(table()); if (o.host && !all()) L.push(button("Stop waiting", finish, "small")); } next.replaceChildren(...L); }
  };
  const clapped = id => { if (Sports.cheer) Sports.cheer(0.7); shout.textContent = "👏 " + name(id); clearTimeout(shout.t); shout.t = setTimeout(() => { shout.textContent = ""; }, 1800); };
  function play() {   // one game on this phone: mine, or a friend's that I watch
    const a = at(), watch = a && a !== o.id, p = watch ? who.get(a) : me, N = { seed: room.seed, hud, wear: wear(p), role: watch ? "watch" : a ? "play" : "race" }; if (a) N.small = [...who.values()].some(q => q.sm);   // the same number of rivals on every phone that plays this turn
    going = false; gaps = new Map(); next = null; out = []; let err = 0;
    const skip = button("Skip this turn", () => { Sports.stop(); result(a, null); later(0.1, turn); }, "small"), clap = button("👏", () => { const t = performance.now(); if (t - (clap.t || 0) < 700) return; clap.t = t; clapped(o.id); const m = { t: "spc", id: o.id }; o.host ? o.all(m) : o.send(m); }, "spclap"); clap.setAttribute("aria-label", "Clap for your friend"); skip.hidden = true; shout.textContent = ""; hud.replaceChildren(tag, list, shout, ...(watch && o.host ? [skip] : [])); team.skip = watch && o.host ? skip : null; N.done = (v, box) => { next = box; if (!watch) { if (o.host) result(o.id, v); else o.send({ t: "spd", n: room.n, k: room.at, v: v == null ? null : v }); } show(); };
    if (watch) { N.extra = clap; N.feed = feed; N.name = name(a); N.head = () => N.feed.head(); }
    else if (a) { N.rec = q => { out.push(q); if (q[0] === 7) flush(); }; N.tick = dt => { const q = Math.max(1, Math.min(Sports.TICK / 5, Math.round((dt + err) * Sports.TICK))); err += dt - q / Sports.TICK; out.push(q); if (performance.now() - sent > 90) flush(); return q / Sports.TICK; }; }
    else { N.ready = box => { next = null; const w = el("div", "spnext"); box.append(w); w.append(el("p", "", "Waiting for the others…")); next0 = w; if (o.host) { setTimeout(() => { if (!going && next0 === w) w.append(button("Start without waiting", go, "small")); }, 9000); isReady(o.id); } else o.send({ t: "spi", n: room.n }); if (going) Sports.play(); };
      N.info = s => { const t = performance.now(); if (room.mode !== "all" || o.id in room.res || t - liveAt < 450) return; liveAt = t; const m = { t: "spt", n: room.n, id: o.id, s: String(s).slice(0, 24) }; live.set(o.id, m.s); o.host ? o.all(m) : o.send(m); };
      if (room.mode === "race") { N.mates = [...who.values()].filter(q => q.id !== o.id && room.order.includes(q.id)).slice(0, 3).map(q => { q.s = null; return { id: q.id, h: q.h, w: wear(q), see: c => { const s = q.s; if (!s) return null; const d = Math.max(-0.5, Math.min(0.6, c - s[0])), on = c - s[0] < 0.9 ? 1 : 0; return { x: s[1] + s[2] * d, v: s[2] * on, a: s[3], b: s[4], e: s[5] }; } }; }); N.beat = (...s) => { const t = performance.now(); if (t - beatAt < 80) return; beatAt = t; gaps = new Map(N.mates.map(q => { const f = q.see(s[0]), d = f ? Math.round(f.x - s[1]) : 0; return [q.id, !d ? "level" : Math.abs(d) + " m " + (d > 0 ? "ahead" : "behind")]; })); show(); const m = { t: "spb", n: room.n, id: o.id, s: s.map(v => Math.round(v * 1000) / 1000) }; o.host ? o.all(m) : o.send(m); }; } }
    show(); const key = scene; Sports.start(Object.assign({}, o.play, { el: o.el, hero: p.h, id: room.id, ui: o.ui, leave: t => o.leave(t), net: N })).then(() => { if (going && scene === key) Sports.play(); }).catch(e => { if (closed || scene !== key || e && e.message === "closed") return; console.error("sports", e); o.leave("The sport could not start on this device."); });
  }
  let next0 = null; const flush = () => { if (!out.length) return; sent = performance.now(); const m = { t: "spo", n: room.n, k: room.at, o: out }; out = []; o.host ? o.all(m) : o.send(m); };
  function sync() {   // the room has changed: show what belongs to it
    if (closed) return; const key = room.state === "play" ? "p" + room.n + ":" + (room.mode === "turns" ? room.at : "") : "r"; if (key === scene && key !== "r") { if (o.el.querySelector(".room")) lobby(); else show(); return; } const fresh = scene === ""; scene = key;
    if (key === "r") { if (pick && o.host && o.el.querySelector(".room")) return; lobby(); return; }
    pick = false; if (room.mode === "turns" ? fresh : !room.order.includes(o.id)) { lobby(); return; }   // came in half way
    if (at() && at() !== o.id) feed = new Feed(); play();
  }
  const watchdog = setInterval(() => { if (team.skip) team.skip.hidden = !(feed && !feed.ended && performance.now() - feed.at > 25000); }, 1000);

  // ----- what comes from other phones. Everything is checked before it is used -----
  const person = q => q && typeof q === "object" && own(o.heroes, q.h) ? { h: q.h, k: clean(q.h, q.k), dv: typeof q.dv === "string" ? q.dv.slice(0, 12) : "", sm: q.sm === true } : null, clean = (h, k) => { const r = {}; if (k && typeof k === "object" && dress()) for (const w in WEAR) if (own(k, w) && k[w] && typeof k[w] === "object") r[w] = dress().tidy(h, k[w], true); return r; };
  team.data = (from, d) => {
    if (closed) return; if (o.host) {
      if (d.t === "sph") { const p = person(d); if (!p || who.has(from) || who.size > 3) return; who.set(from, Object.assign({ id: from, won: 0 }, p)); o.met(p.dv, p.h); if (room.state === "play" && room.mode === "turns") room = Object.assign({}, room, { order: [...room.order, from] }); spread(); return; }
      if (!who.has(from) || d.t !== "spc" && d.n !== room.n) return;
      if (d.t === "spi") isReady(from); else if (d.t === "spd") { if (room.mode !== "turns" || d.k === room.at) result(from, d.v); }
      else if (d.t === "spo" && from === at() && d.k === room.at && Array.isArray(d.o) && d.o.length < 4000) { o.all(d, from); if (feed) feed.add(d.o); }
      else if (d.t === "spb" || d.t === "spt" || d.t === "spc") { d.id = from; o.all(d, from); heard(d); } return;
    }
    if (d.t === "spr" && d.room && Array.isArray(d.pl) && own(EVENTS, d.room.id)) {
      const keep = new Map(who), r = d.room; who.clear(); for (const q of d.pl.slice(0, 4)) { const p = person(q); if (!p || typeof q.id !== "string") continue; const was = q.id === o.id ? me : keep.get(q.id) || { id: q.id }; if (q.id !== o.id) { Object.assign(was, p); o.met(p.dv, p.h); } was.won = num(q.won, 0, 999) | 0; who.set(q.id, was); } const ids = L => (Array.isArray(L) ? L : []).filter(id => typeof id === "string").slice(0, 12), res = {}; if (r.res && typeof r.res === "object") for (const id of ids(r.order)) if (own(r.res, id)) res[id] = score(r.res[id]);
      if (r.n !== room.n) live.clear(); room = { n: r.n | 0, id: r.id, mode: ["race", "turns", "all"].includes(r.mode) ? r.mode : "turns", state: ["wait", "play", "end"].includes(r.state) ? r.state : "wait", order: ids(r.order), at: r.at | 0, res, seed: num(r.seed, 0, 1e9) | 0, cup: ids(r.cup).filter(id => who.has(id)) }; sync();
    } else if (d.t === "spg" && d.n === room.n) begin(); else if (d.t === "spo" && d.n === room.n && d.k === room.at && feed && Array.isArray(d.o)) feed.add(d.o); else heard(d);
  };
  const heard = d => { const p = own(d, "id") && who.get(d.id); if (!p || p.id === o.id) return; if (d.t === "spc") clapped(d.id); else if (d.n !== room.n) return; else if (d.t === "spb" && Array.isArray(d.s) && d.s.length === 6) p.s = [num(d.s[0], 0, 999), num(d.s[1], -20, 400), num(d.s[2], 0, 40), num(d.s[3], -20, 20), num(d.s[4], -10, 1e4), num(d.s[5], 0, 1e6)]; else if (d.t === "spt" && typeof d.s === "string") { live.set(d.id, d.s.slice(0, 24)); show(); } };
  team.gone = id => { if (!who.has(id)) return; const was = at(); who.delete(id); if (room.state === "play") { if (room.mode === "turns") { if (was === id) later(0.6, turn); } else if (all()) later(1, finish); else if (!going) check(); } spread(); };
  team.end = () => { closed = true; clearTimeout(timer); clearInterval(watchdog); Sports.stop(); o.el.replaceChildren(); };
  team.pick = choose; lobby(); if (!o.host) o.send({ t: "sph", h: o.hero, k: me.k, dv: o.device, sm: me.sm }); return team;
}
