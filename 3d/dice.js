// Luck for the sports (3d/sports.js). Alone it is the usual kind. With friends (3d/together.js) every phone throws the same dice: that is how your friends see exactly the game you play.
// Every sport takes its luck from here (const R = dice), never from Math.random itself. Things that only look nice, such as splashes, do not need to.
let s = 0, on = false;
export const seed = n => { on = n != null; s = n >>> 0; };
export const dice = () => { if (!on) return Math.random(); s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
