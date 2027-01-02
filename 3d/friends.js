// Racing with friends in the 3D drive (Paul, 2026-12-31: bots in single player, friends take the places otherwise). The game code and the connections are index.html's own (net): private, a 5-digit code, 4 players at most.
// The host picks the track and the bots, starts each race and moves the bots; everybody moves their own rider and sends where it is about 12 times a second. Times are each rider's own clock, from their own "GO!".
// What riders typed on their bike is never sent: friends see the bike's own lettering, with your paint, parts, picture and number.
import { BIKES, partFits, partOf, suits } from "./bikes.js";
import { PLACES } from "./world.js";
import { EXTRA } from "./mods.js";
const HEX = /^#[0-9a-f]{6}$/i, num = (v, a, b) => { v = +v; return Number.isFinite(v) ? v < a ? a : v > b ? b : v : 0; }, own = (o, k) => typeof k === "string" && Object.hasOwn(o, k);
const ZONE = /^(body|letters|forks|spring|wheels|grips|frame|seat|tyres|decal)$/;
export function tidy(q, heroes, place) {   // anything that comes from another phone is checked before it is used
  if (!q || typeof q !== "object" || !own(heroes, q.h) || !own(BIKES, q.ride)) return null; const Q = own(PLACES, place) ? PLACES[place] : null; if (Q && !suits(q.ride, Q)) return null;   // nobody brings a jet ski to the dirt track
  const paint = {}, fit = {}, P = q.paint && typeof q.paint === "object" ? q.paint : {}, F = q.fit && typeof q.fit === "object" ? q.fit : {};
  for (const z in P) if (ZONE.test(z) && HEX.test(P[z])) paint[z] = P[z];
  for (const k of ["finish", "tyre", "rim", "decal", "exhaust", "engine", "battery", "fork", "shock"]) if (typeof F[k] === "string" && (partOf(k, F[k]) || (k === "finish" && (F[k] === "gloss" || F[k] === "matt"))) && partFits(q.ride, k)) fit[k] = F[k];
  for (const k of ["guards", "mud", "flag", "turbo", ...Object.keys(EXTRA)]) if (F[k] === true && partFits(q.ride, k)) fit[k] = true;
  if (HEX.test(F.glow)) fit.glow = F.glow; if (typeof F.number === "string") fit.number = F.number.replace(/\D/g, "").slice(0, 2);
  return { h: q.h, ride: q.ride, board: q.board === true && !!(!Q || Q.snow || BIKES[q.ride].craft === "foil"), small: q.small === true, paint, fit, w: typeof q.w === "string" && q.w.length < 200 && /^[a-z0-9#,]*$/.test(q.w) ? q.w : "" };   // w: what they put on in the dress up room; outfit() in dress.js only takes things that exist
}
// o: host, id, code, hero, heroes { id: name }, places (id => can be raced), send(m) to the host, all(m) to every friend, met(device, hero), device
export function makeTeam(o) {   // rules: what another game sends instead (3d/rcteam.js): { t: first two letters of its messages, tidy, bot, lim }
  const K = o.rules ? o.rules.t : "r3", clean = o.rules ? o.rules.tidy : tidy;
  const who = new Map(), team = { host: o.host, id: o.id, code: o.code, room: { n: 0, place: null, bots: [], laps: 1 }, who, race: 0, going: false, on: {}, last: 0, now: () => performance.now() / 1000 };
  who.set(o.id, { id: o.id, h: o.hero, dv: o.device, info: null, s: [] });
  const tell = k => { if (team.on[k]) team.on[k](); }, list = () => [...who.values()].map(p => ({ id: p.id, h: p.h, dv: p.dv, info: p.info }));
  const spread = () => { if (o.host) o.all({ t: K + "r", n: team.room.n, place: team.room.place, bots: team.room.bots, laps: team.room.laps, going: team.going, pl: list() }); tell("room"); };
  team.names = () => { const used = {}, out = new Map(); for (const p of who.values()) { const n = o.heroes[p.h], k = used[n] = (used[n] || 0) + 1; out.set(p.id, k > 1 ? n + " " + k : n); } return out; };   // two of the same hero: Kenji and Kenji 2
  team.hostName = () => { for (const p of who.values()) if (p.host) return o.heroes[p.h]; return "your friend"; };
  if (o.host) who.get(o.id).host = true;
  team.cap = () => [...who.values()].some(p => p.info && p.info.small) ? 4 : 7;   // riders in one race; fewer when somebody plays on a device with little memory
  team.open = (place, bots, laps) => { team.room = { n: team.room.n + 1, place, bots, laps: laps || 1 }; spread(); };
  team.tune = (bots, laps) => { team.room.bots = bots; team.room.laps = laps || 1; spread(); };   // same track, other bots or laps: nobody has to load again
  team.close = () => { team.room = { n: team.room.n + 1, place: null, bots: [], laps: 1 }; team.going = false; for (const p of who.values()) p.info = null; spread(); };   // back to choosing a track
  team.place = () => new Promise(done => { const look = () => { if (team.room.place) { team.on.wait = null; done(team.room.place); } }; team.on.wait = look; look(); });
  team.ready = info => { const p = who.get(o.id); p.info = clean(Object.assign({ h: o.hero }, info), o.heroes, team.room.place); if (o.host) spread(); else { o.send({ t: K + "i", n: team.room.n, i: p.info }); tell("room"); } };
  const start = d => { team.race = d.k; team.going = true; for (const p of who.values()) p.s = []; team.bots = null; if (team.on.go) team.on.go(d.ids, d.b); };
  team.go = () => { const ids = [...who.values()].filter(p => p.info).map(p => p.id), d = { t: K + "g", k: team.race + 1, ids, b: Math.max(0, Math.min(team.room.bots.length, team.cap() - ids.length)) }; o.all(d); start(d); tell("room"); };
  team.over = () => { if (o.host && team.going) { team.going = false; spread(); } };
  team.beat = (mine, bots) => {   // where I am, and for the host where everybody and the bots are
    const t = team.now(); if (t - team.last < 0.08) return; team.last = t; const m = mine().map(v => Math.round(v * 1000) / 1000); if (!o.host) { o.send({ t: K + "m", k: team.race, s: m }); return; }
    const l = [[o.id, m]]; for (const p of who.values()) if (p.id !== o.id && p.s.length && p.raw) l.push([p.id, p.raw]); o.all({ t: K + "s", k: team.race, l, b: bots().map(r => r.map(v => Math.round(v * 100) / 100)) });
  };
  const LIM = o.rules ? o.rules.lim : [[-400, 400], [-60, 400], [-400, 400], [-1e4, 1e4], [-2, 2], [-2, 2], [-40, 40], [-1e3, 1e3], [-2, 3], [-1e3, 1e5], [0, 2], [0, 36e3], [-1, 80]];
  const heard = (p, s) => { if (!Array.isArray(s) || s.length !== LIM.length) return; p.raw = s = s.map((v, i) => num(v, ...LIM[i])); p.s.push({ at: team.now(), s }); if (p.s.length > 6) p.s.shift(); };
  team.data = (from, d) => {
    if (o.host) {
      if (d.t === K + "h" && own(o.heroes, d.h)) { if (!who.has(from)) who.set(from, { id: from, h: d.h, dv: typeof d.dv === "string" ? d.dv.slice(0, 12) : "", info: null, s: [] }); o.met(who.get(from).dv, d.h); spread(); return; }
      const p = who.get(from); if (!p) return; if (d.t === K + "i" && d.n === team.room.n) { p.info = clean(d.i, o.heroes, team.room.place); if (p.info) p.h = p.info.h; spread(); } else if (d.t === K + "m" && d.k === team.race) heard(p, d.s); return;
    }
    if (d.t === K + "r" && Array.isArray(d.pl)) {
      const was = team.room.n, ids = new Set(); d.pl.slice(0, 4).forEach((q, i) => { if (!q || typeof q.id !== "string" || !own(o.heroes, q.h)) return; ids.add(q.id); let p = who.get(q.id); if (!p) who.set(q.id, p = { id: q.id, s: [] }); p.h = q.h; p.host = !i; if (q.id !== o.id && typeof q.dv === "string") o.met(q.dv, q.h); if (q.id !== o.id) p.info = clean(q.info, o.heroes, o.places(d.place) ? d.place : null); }); for (const id of [...who.keys()]) if (!ids.has(id) && id !== o.id) who.delete(id);
      const order = d.pl.map(q => q && q.id).filter(id => who.has(id)), keep = new Map(who); who.clear(); for (const id of order) who.set(id, keep.get(id)); for (const [id, p] of keep) if (!who.has(id)) who.set(id, p);   // everybody keeps the same order as the host
      team.going = !!d.going; team.room = { n: d.n | 0, place: o.places(d.place) ? d.place : null, laps: Math.round(num(d.laps, 1, 9)) || 1, bots: o.rules ? (Array.isArray(d.bots) ? d.bots : []).slice(0, 4).map(b => o.rules.bot(b, o.heroes)).filter(Boolean) : (Array.isArray(d.bots) ? d.bots : []).slice(0, 4).filter(b => b && own(o.heroes, b.h) && own(BIKES, b.ride) && o.places(d.place) && suits(b.ride, PLACES[d.place]) && HEX.test(b.c)).map(b => ({ h: b.h, ride: b.ride, board: b.board === true, c: b.c })) };
      if (team.room.n !== was) { who.get(o.id).info = null; if (team.on.wait) team.on.wait(); else tell("moved"); } tell("room");
    } else if (d.t === K + "g" && Array.isArray(d.ids)) start({ k: d.k | 0, ids: d.ids.filter(id => who.has(id)), b: num(d.b, 0, 4) | 0 });
    else if (d.t === K + "s" && d.k === team.race && Array.isArray(d.l)) { for (const q of d.l) if (Array.isArray(q) && q[0] !== o.id && who.has(q[0])) heard(who.get(q[0]), q[1]); if (Array.isArray(d.b)) team.bots = { at: team.now(), l: d.b.slice(0, 4).map(r => Array.isArray(r) ? [num(r[0], -1e3, 1e5), num(r[1], -30, 30), num(r[2], 0, 80), num(r[3], 0, 36e3)] : [0, 0, 0, 0]) }; }
  };
  team.gone = id => { if (who.delete(id)) spread(); };
  if (!o.host) o.send({ t: K + "h", h: o.hero, dv: o.device });
  return team;
}
