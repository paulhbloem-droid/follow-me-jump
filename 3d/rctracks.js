// The RC tracks. A new one: its own file with build(ren, small) => W (rckit.js helps), a row here, the same id in 3d/pick.js (INFO and the RC tab), a picture art/menu/<id>.webp, the file in fmjFiles and the picture in MENU_ART (index.html).
// best: under which name the fastest lap is kept. find: what the first message calls the place.
export const TRACKS = {
  rc: { name: "RC town", best: "lap", find: "the town", build: async () => (await import("./rctown.js")).buildTown },
  rcskate: { name: "Skate park", best: "rcskate", find: "the skate park", build: async () => (await import("./rcskate.js")).build },
  rcbeach: { name: "Beach", best: "rcbeach", find: "the beach", build: async () => (await import("./rcbeach.js")).build },
  rchouse: { name: "In the house", best: "rchouse", find: "the house", build: async () => (await import("./rchouse.js")).build },
  rcgarden: { name: "Back garden", best: "rcgarden", find: "the garden", build: async () => (await import("./rcgarden.js")).build }
};
export const trackOf = id => Object.prototype.hasOwnProperty.call(TRACKS, id) ? id : "rc";
