// The list of sports (3d/sports.js), light enough for the start menu. Names of the games themselves are ours: nothing here uses the name or rings of a real sports event.
// A new sport: a row here, its id in SPORT_TABS (5 or fewer in a tab), its game in 3d/games.js and a picture art/menu/<id>.webp (tools/menu/shots.js).
// low: a smaller number is better. medals: what gold, silver and bronze need. how: what the hero does, one short line each
const sec = v => v.toFixed(2) + " s", m = v => v.toFixed(2) + " m", pts = v => Math.round(v) + " points";
export const EVENTS = {
  sprint: { name: "100 m sprint", icon: "🏃", say: "Tap fast and win", place: "stadium", low: 1, medals: [12.2, 14, 18], unit: sec, how: ["Tap the two RUN buttons one after the other, as fast as you can.", "Wait for GO!"] },
  hurdles: { name: "Hurdles", icon: "🚧", say: "Run and jump over", place: "stadium", low: 1, medals: [11.4, 13.5, 18], unit: sec, how: ["Tap RUN fast.", "Tap JUMP just before each hurdle."] },
  longjump: { name: "Long jump", icon: "🦘", say: "Run up and fly", place: "stadium", medals: [6.9, 5.8, 4.4], unit: m, tries: 3, how: ["Tap RUN fast.", "Hold JUMP from the HOLD mark: the arrow goes up. Let go on the gold strip, before the red line, with the arrow in the green.", "Press JUMP again in the air to stretch your legs."] },
  highjump: { name: "High jump", icon: "⤴️", say: "Over the bar", place: "stadium", medals: [2.05, 1.8, 1.45], unit: m, how: ["Tap RUN fast.", "Press and hold JUMP on the gold strip, close to the bar.", "Three misses in a row and it is over."] },
  polevault: { name: "Pole vault", icon: "🎋", say: "Bend it and fly", place: "stadium", medals: [5.1, 4.3, 3.3], unit: m, how: ["Tap RUN fast.", "Hold JUMP on the gold strip: the pole bends and lifts you up.", "Let go when the button turns green.", "Three misses in a row and it is over."] },
  javelin: { name: "Javelin", icon: "🔱", say: "Throw it far", place: "stadium", medals: [66, 54, 38], unit: m, tries: 3, how: ["Tap RUN fast.", "Hold THROW until the arrow points half way up, then let go before the line."] },
  discus: { name: "Discus", icon: "🥏", say: "Spin and let go", place: "stadium", medals: [51, 43, 30], unit: m, tries: 3, how: ["Tap SPIN to turn faster and faster.", "Tap THROW when the arrow points down the green field."] },
  archery: { name: "Archery", icon: "🏹", say: "Hit the gold", place: "stadium", medals: [44, 36, 25], unit: pts, tries: 5, how: ["Put your finger down and move it to aim.", "Lift your finger to shoot.", "Watch the wind: it pushes the arrow."] },
  darts: { name: "Darts 301", icon: "🎯", say: "From 301 to zero", place: "dartHall", low: 1, medals: [18, 30, 45], unit: v => v + " darts", how: ["You start with 301 points. Every dart takes points away. End on exactly 0, and the last dart must hit a double (the thin outer ring) or the bullseye.", "Hold and move your finger to aim. Lift it when the ring is small and green.", "The glowing part of the board is a good one to hit."] },
  basketball: { name: "Basketball shootout", icon: "🏀", say: "15 balls, 60 seconds", place: "court", medals: [15, 11, 6], unit: pts, how: ["Swipe up and hold: the bar shows how hard you throw.", "Lift your finger when the bar is in the green.", "Gold balls give 2 points. You have 60 seconds."] },
  penalties: { name: "Penalty kicks", icon: "⚽", say: "Beat the keeper", place: "stadium", medals: [5, 4, 3], unit: v => v + (v === 1 ? " goal" : " goals"), how: ["Swipe to move the ring to where you want the ball. Lift to kick.", "A quick swipe is a hard shot. A slow finger starts to shake.", "Watch which way the keeper leans, and shoot to the other side."] },
  bowling: { name: "Ten-pin bowling", icon: "🎳", say: "Knock them all down", place: "lanes", medals: [150, 110, 70], unit: pts, how: ["Swipe up the lane. A longer swipe is a faster ball.", "Swipe in a curve to make the ball bend.", "Two balls each turn, ten turns. A strike or a spare gives extra points."] },
  minigolf: { name: "Mini golf", icon: "⛳", say: "Five tricky holes", place: "garden", low: 1, medals: [10, 13, 18], unit: v => v + " strokes", how: ["Put your finger down and pull it back, like a catapult. The dots show where the ball goes.", "Pull further for a harder hit. Let go to putt.", "Use as few strokes as you can."] },
  swimming: { name: "50 m swim", icon: "🏊", say: "Find the rhythm", place: "swimming", low: 1, medals: [25.5, 30, 40], unit: sec, how: ["Tap to dive in at GO!", "Then left, right, left, right. Tap each button when its ring closes: smooth is faster than wild."] },
  diving: { name: "Platform diving", icon: "🤸", say: "Spin, then straight", place: "diving", medals: [66, 50, 32], unit: pts, tries: 3, how: ["Tap JUMP, then hold SPIN to roll up and turn.", "Let go when the button turns green, and go in straight.", "TWIST adds points too."] },
  skijump: { name: "Ski jump", icon: "🎿", say: "Fly down the hill", place: "skiHill", medals: [110, 90, 65], unit: m, tries: 2, how: ["Tap GO, then tap JUMP right at the edge.", "In the air, tap left and right to keep the marker in the green.", "Tap LAND close to the snow."] }
};
export const SPORT_TABS = [["🏃", "Run & jump", ["sprint", "hurdles", "longjump", "highjump", "polevault"]], ["🎯", "Throw & aim", ["javelin", "discus", "archery", "darts"]], ["⚽", "Ball games", ["basketball", "penalties", "bowling", "minigolf"]], ["🏊", "Water & snow", ["swimming", "diving", "skijump"]]];
const KEY = "fmj-sports", TAB = "fmj-sports-tab", ICON = ["🥇", "🥈", "🥉"];
export function best() { try { const q = JSON.parse(localStorage.getItem(KEY)); return q && typeof q === "object" && !Array.isArray(q) ? q : {}; } catch (e) { return {}; } }   // personal bests on this device: { sport: number }
export const medalOf = (id, v) => { const q = EVENTS[id]; if (!Number.isFinite(v)) return -1; return q.medals.findIndex(k => q.low ? v <= k : v >= k); }, medalIcon = i => ICON[i] || "";   // 0 gold, 1 silver, 2 bronze, -1 none
export function keep(id, v) { const o = best(), was = o[id], q = EVENTS[id]; if (!Number.isFinite(v) || !q.low && v <= 0) return false; if (Number.isFinite(was) && (q.low ? v >= was : v <= was)) return false; o[id] = v; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} return true; }   // true: a new best
export function shelf() { const o = best(), n = [0, 0, 0]; for (const id in EVENTS) { const k = medalOf(id, o[id]); if (k >= 0) n[k]++; } return n; }
// draws the medals won, the tabs and the sports of the open tab into box. ui: window.fmjUi (index.html)
export function sports(box, ui, done) {
  let at = 0; try { at = Math.max(0, SPORT_TABS.findIndex(t => t[1] === localStorage.getItem(TAB))); } catch (e) {}
  const draw = () => {
    box.textContent = ""; const o = best(), n = shelf(), row = document.createElement("p"); row.className = "mhd"; row.style.textAlign = "center"; row.textContent = n.map((k, i) => ICON[i] + " " + k).join("   "); row.setAttribute("aria-label", "Medals: " + n[0] + " gold, " + n[1] + " silver, " + n[2] + " bronze");
    box.append(row, ui.tabs(SPORT_TABS.map(t => [t[0], t[1]]), at, i => { at = i; try { localStorage.setItem(TAB, SPORT_TABS[i][1]); } catch (e) {} draw(); box.querySelectorAll(".mtabs button")[i].focus({ preventScroll: true }); }),
      ui.grid(SPORT_TABS[at][2].map(id => { const q = EVENTS[id], b = ui.card({ pic: id, icon: q.icon, name: q.name, say: Number.isFinite(o[id]) ? (medalIcon(medalOf(id, o[id])) + " Best: " + q.unit(o[id])).trim() : q.say }, () => done(id)); b.dataset.sport = id; return b; })));
  };
  draw();
}
