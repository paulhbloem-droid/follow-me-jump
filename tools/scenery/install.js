// node tools/scenery/install.js: copies the picture tables (art/s/meta.json, art/land/meta.json) into index.html
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "../.."), J = f => JSON.parse(fs.readFileSync(path.join(R, f)));
let h = fs.readFileSync(R + "/index.html", "utf8"); const s = J("art/s/meta.json"), l = J("art/land/meta.json");
for (const k in s) for (const n in s[k]) s[k][n] = s[k][n].map(v => typeof v === "number" ? +v.toFixed(1) : v);
h = h.replace(/^const SCENE_ART = .*$/m, () => "const SCENE_ART = " + JSON.stringify(s).replace(/"([a-z_]\w*)":/g, "$1:") + "; const LAND_ART = " + JSON.stringify(l).replace(/"([a-z_]\w*)":/g, "$1:") + ";   // filled in by tools/scenery/install.js");
fs.writeFileSync(R + "/index.html", h); console.log(Object.keys(s).length, "sheets", Object.keys(l).length, "looks", h.match(/^const SCENE_ART.*$/m)[0].length, "characters");
