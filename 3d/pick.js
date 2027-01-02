// The menu of the 3D drive (Paul, 2026-12-31: "Too many steps to find the game or track", "Far too many buttons to select from displayed in a single view").
// One list of places for the start menu and the 3D drive itself. Nothing heavy is loaded here, so the start menu can show it at once.
// A new place: a row in INFO, its id in RIDE (and in RACE if it has a track and no norace: 1 in world.js), a picture art/menu/<id>.webp (tools/menu/shots.js). Keep every tab at 5 places or fewer.
export const INFO = {
  city: { name: "City roam", icon: "🏙️", say: "A big city with a stunt stadium, a swan lake and the Sky Needle. The jumps move every time, and the police are hiding", short: "Big city, traffic, taxi and police" },
  dirt: { name: "Dirt track", icon: "🏍️", say: "Jumps, whoops and hills on the farm", short: "Jumps and hills" },
  dunes: { name: "Sand dunes", icon: "🏜️", say: "Two kilometres of open desert. Fly off the dunes, ride up the pyramids and find all ten places", short: "Huge desert, buggies and trucks" },
  downhill: { name: "Downhill trail", icon: "⛰️", say: "From the mountain top to the valley: drops, bends and rocks", short: "Drops, bends and rocks" },
  mud: { name: "Mud run", icon: "🛞", say: "Mud, logs, a water crossing and big rollers. Made for the quad", short: "Mud, logs and water" },
  stunt: { name: "Stunt park", icon: "🛹", say: "Smooth tarmac for wheelies and donuts, with ramps and quarter pipes", short: "Wheelies, donuts and ramps" },
  circuit: { name: "Kingfisher Ring", icon: "🏁", say: "The motorbike race circuit: brake, lean in and race. Race bikes are free to borrow", short: "The motorbike race circuit" },
  pass: { name: "Falcon Pass", icon: "🏔️", say: "A mountain road: up the hairpins, over the top and down the other side", short: "Hairpins over a mountain" },
  gulf: { name: "Gulf Harbour", icon: "⛵", say: "The real Gulf Harbour at its true size. Explore every street", short: "The real marina and streets" },
  gulfsea: { name: "Gulf Harbour marina", icon: "⛵", say: "Up the canals, round the berths and out into the bay", short: "The real canals and berths" },
  slalom: { name: "Slalom", icon: "🚩", say: "Swing through every gate on the way down", short: "Swing through the gates" },
  pipe: { name: "Half pipe", icon: "🌙", say: "Ride up one wall, fly, and come down again", short: "Up the wall and fly" },
  jumps: { name: "Big jumps", icon: "🚀", say: "Five jumps down the hill, each one bigger", short: "Five jumps, each one bigger" },
  canyon: { name: "Red canyon", icon: "🏜️", say: "Five canyons of red rock. Ride under the arches, jump over the gorges and find all eight places", short: "Five canyons and gorge jumps" },
  arena: { name: "Big Air Arena", icon: "🏟️", say: "Giant jumps in front of a cheering crowd", short: "Giant jumps and a crowd" },
  snowtrack: { name: "Snowy track", icon: "❄️", say: "A groomed loop with jumps between the snowy pines", short: "Jumps between the pines" },
  icelake: { name: "Frozen lake", icon: "🧊", say: "Put on ice skates for hockey and curling, or ride across the clear ice and jump the snow banks", short: "Skate, hockey, curling" },
  snowslalom: { name: "Snow slalom", icon: "⛷️", say: "Swing through every gate on the way down", short: "Swing through the gates" },
  snowpipe: { name: "Snow half pipe", icon: "🏂", say: "Ride up one wall, fly, and come down again", short: "Up the wall and fly" },
  snowjumps: { name: "Snow big jumps", icon: "🏔️", say: "Five jumps down the hill, each one bigger", short: "Five jumps, each one bigger" },
  bay: { name: "Island bay", icon: "🏝️", say: "Round the islands and over the floating ramps", short: "Islands and ramps" },
  fishing: { name: "Go fishing", icon: "🎣", say: "Take the boat out, drop the anchor and fish. No hurry at all", short: "Boat, anchor, fish finder" },   // not a place of its own: fishing() in cruise.js asks where
  lake: { name: "Fishing bay", icon: "🎣", say: "Calm water with islands. Look for leaping fish, stop and cast", short: "Calm water and fish" },
  river: { name: "Rapid river", icon: "🏞️", say: "A fast, winding river between the hills, for the jet boat and the jet skis", short: "Fast and winding" },
  swell: { name: "Wave run", icon: "🌊", say: "Big rolling waves. Ride through the gates and jump off the tops", short: "Big rolling waves" },
  // the rc ones are not places of the 3D drive: they have their own files, 3d/rctracks.js. solo: not with friends
  rc: { name: "RC town", icon: "🏎️", say: "Small cars in a big town: the mall, the restaurant, the park and five secret ways", short: "Tiny cars, big town" },
  rcfree: { name: "RC cars", icon: "🏎️", say: "Free roam and stunts with an RC car on any of the RC tracks", short: "Free roam and stunts", solo: 1 },
  rcbeach: { name: "Beach", icon: "🏖️", say: "RC cars by the sea: dunes, a giant sandcastle, a pier and five secret ways", short: "Dunes, a pier and a sandcastle" },
  rchouse: { name: "In the house", icon: "🏠", say: "RC cars indoors: under the bed, over the dining table, six big rooms and five secret ways", short: "Six rooms, seen from the floor" },
  rcgarden: { name: "Back garden", icon: "🌻", say: "RC cars through the garden: under the trampoline, through the greenhouse, over the pond and the hen house", short: "Flower beds, a pond and hens" },
  rcskate: { name: "Skate park", icon: "🛹", say: "RC cars on ramps: a bowl, a half pipe, a pyramid and five secret ways", short: "Ramps, a bowl and big air" }   
};
const RACE = [["🏁", "Circuit", ["circuit"]], ["⛰️", "Dirt", ["dirt", "downhill", "mud", "slalom", "jumps"]], ["❄️", "Snow", ["snowtrack", "snowslalom", "snowjumps"]], ["🌊", "Water", ["bay", "river", "swell"]], ["🏎️", "RC", ["rcskate", "rc", "rcbeach", "rchouse", "rcgarden"]]];
const RIDE = [["🏙️", "Roads", ["city", "pass", "circuit", "gulf", "rcfree"]], ["🏍️", "Dirt", ["dirt", "dunes", "downhill", "mud", "slalom"]], ["🛹", "Tricks", ["stunt", "canyon", "arena", "pipe", "jumps"]], ["❄️", "Snow", ["snowtrack", "icelake", "snowslalom", "snowpipe", "snowjumps"]], ["🌊", "Water", ["fishing", "bay", "river", "swell", "gulfsea"]]];
export const tabsOf = race => race ? RACE : RIDE;
const KEY = race => "fmj-3d-tab-" + (race ? "race" : "ride");
// draws the tabs and the places of the open tab into box; ui: window.fmjUi (index.html). done(id) when a place is tapped
export function places(box, race, ui, done, team) {
  const T = tabsOf(race).map(t => [t[0], t[1], t[2].filter(id => !team || !INFO[id].solo)]).filter(t => t[2].length); let at = 0; try { at = Math.max(0, T.findIndex(t => t[1] === localStorage.getItem(KEY(race)))); } catch (e) {}
  const draw = () => {
    box.textContent = ""; box.dataset.tab = T[at][1];   // the menu's Garage button looks at this
    box.append(ui.tabs(T.map(t => [t[0], t[1]]), at, i => { at = i; try { localStorage.setItem(KEY(race), T[i][1]); } catch (e) {} draw(); box.querySelectorAll(".mtabs button")[i].focus({ preventScroll: true }); }),
      ui.grid(T[at][2].map(id => { const q = INFO[id], b = ui.card({ pic: id, icon: q.icon, name: q.name, say: q.short }, () => done(id)); b.dataset.place = id; return b; })));
  };
  draw();
}
