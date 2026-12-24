// Vérifie que chaque fiche raconte la même chose que son animation : mêmes étapes, même ordre, mêmes mots.
import fs from "fs"; import { TRICKS } from "./tricks.js";
const html = fs.readFileSync(new URL("../../index.html", import.meta.url), "utf8"), js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes("PROGRAM.ski ="));
const a = js.indexOf("window.PROGRAM"), b = js.indexOf("\n})();", js.indexOf("window.PROGRAM.ski")) + 6, window = {}; new Function("window", js.slice(a, b))(window);
const all = [...window.PROGRAM.tricks, ...window.PROGRAM.ski.tricks]; let bad = 0;
for (const [id, t] of Object.entries(TRICKS)) { const f = all.find(x => x.id === id), c = [...t.cues].sort((x, y) => x.t - y.t).map(x => x.txt), s = f ? f.steps.map(x => x.split(" : ")[0]) : []; if (JSON.stringify(c) !== JSON.stringify(s)) { bad++; console.log("DIFFÉRENT", id, c, s); } }
console.log(Object.keys(TRICKS).length + " animations comparées, " + bad + " différence(s)"); process.exit(bad ? 1 : 0);
