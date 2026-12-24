// node render.js <dossier three/build> <sortie> <id> [t1,t2,…] : sans temps, rend la vidéo ; avec des temps (s, 0 = décollage), une planche de contrôle.
const path = require("path"), fs = require("fs"), { spawn } = require("child_process"), { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const [three, out, id, times, part] = process.argv.slice(2);
const html = '<!doctype html><script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script><script type="module" src="/stage.js"></script>';
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); p.setDefaultTimeout(120000);
  p.on("pageerror", e => console.log("ERREUR", e.message)); p.on("console", m => ["error", "warning"].includes(m.type()) && !/GPU stall/.test(m.text()) && console.log(m.text().slice(0, 600)));
  await p.route("**/*", r => { const u = new URL(r.request().url()).pathname; if (u === "/") return r.fulfill({ contentType: "text/html", body: html }); if (u.startsWith("/fonts/")) return r.fulfill({ contentType: "font/woff2", body: fs.readFileSync(path.join(process.env.FONTS || "/tmp/fonts", path.basename(u))) }); const f = u.startsWith("/three/") ? path.join(three, path.basename(u)) : path.join(__dirname, path.basename(u)); return fs.existsSync(f) ? r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(f, "utf8") }) : r.fulfill({ status: 404 }); });
  await p.goto("https://anim.test/"); await p.waitForFunction("window.ready"); const i = await p.evaluate(i => setTrick(i), id); console.log(id, JSON.stringify(i));
  const buf = d => Buffer.from(d.split(",")[1], "base64"), sheet = times && times !== "-" && times !== "poster", list = sheet ? await p.evaluate(a => a.map(t => at(t)), times.split(",")) : times === "poster" ? [await p.evaluate(() => poster())] : [...Array(i.images).keys()], [k, n] = (part || "0/1").split("/").map(Number); let leg = 0, grab = 0; fs.mkdirSync(out, { recursive: true });
  const t0 = Date.now(); for (let j = 0; j < list.length; j++) { if (j % n !== k) continue; const [d, r] = await p.evaluate(f => frame(f, 0.94), list[j]); leg = Math.max(leg, r.jambe); grab = Math.max(grab, r.grab || 0); fs.writeFileSync(path.join(out, `${id}-${String(j).padStart(4, "0")}.jpg`), buf(d)); }
  console.log("écart jambe", leg, "écart main-ski", grab, ((Date.now() - t0) / list.length).toFixed(0) + " ms/image"); await b.close();
})();
