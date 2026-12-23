// Le snowpark : relief, montagnes, sapins, ciel du soir, lumière.
import * as THREE from "three";
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, L = (a, b, k) => a + (b - a) * k;
let seed = 11; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hsh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = S(0, 1, x - i), v = S(0, 1, y - j); return L(L(hsh(i, j), hsh(i + 1, j), u), L(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
const fbm = (x, y, o) => { let a = 0.5, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 7; y = y * 2.03 + 3; a *= 0.5; } return s; };
const ridge = (x, y, o) => { let a = 0.5, s = 0, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(noise(x, y) * 2 - 1); n *= n * w; w = Math.min(1, n * 2); s += a * n; x = x * 2.1 + 5; y = y * 2.1 + 9; a *= 0.5; } return s; };
// profil dans le sens de la glisse ; la lèvre du kicker est en x = 0, le plat en y = 0
const X0 = -40, DX = 0.02, tab = (s => { const n = 5000, h = new Float32Array(n); for (let i = 1; i < n; i++) h[i] = h[i - 1] + s(X0 + i * DX) * DX; const z = h[Math.round((-4 - X0) / DX)]; return h.map(v => v - z); });
const base = tab(x => x < -7 ? -0.15 : x < -4 ? -0.15 * (-4 - x) / 3 : x < 3.6 ? -0.03 : x < 4.8 ? L(-0.03, -0.47, S(3.6, 4.8, x)) : x < 15 ? -0.47 : L(-0.47, -0.15, S(15, 20, x)));
const at = (t, x) => { const f = (x - X0) / DX, i = Math.max(0, Math.min(t.length - 2, Math.floor(f))); return t[i] + (t[i + 1] - t[i]) * (f - i); };
export const LIPS = 0.47, KH = 4 * LIPS / 2;
const kick = x => x < -4 ? 0 : LIPS * (x + 4) ** 2 / 8 + 0.03 * (x + 4); // rampe seule, prolongée après la lèvre
export const track = x => at(base, x) + (x < 0 ? kick(x) : 0);
export const slope = x => { const f = q => at(base, q) + (x < 0.4 ? kick(Math.min(q, 0.6)) : 0); return Math.atan((f(x + 0.25) - f(x - 0.25)) / 0.5); };
export function ground(x, z) {
  const w = 1 - S(1.5, 2.5, Math.abs(z)), e = x < 0 ? 1 : 1 - S(0, 0.06, x); let y = at(base, x) + kick(Math.min(x, 0)) * w * e;
  const far = S(6, 26, -z) + S(5, 12, z); if (far > 0) y = L(y, -0.17 * x + 0.4 + 2.2 * (fbm(x * 0.07 + 3, z * 0.09, 3) - 0.45) - S(8, 60, -z) * 3, Math.min(1, far));
  return y;
}
export function build(scene, renderer) {
  const sunDir = new THREE.Vector3(-0.2, 0.62, 0.72).normalize(), glow = new THREE.Vector3(0.55, 0.06, -1).normalize();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { g: { value: glow } }, vertexShader: "varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "varying vec3 d; uniform vec3 g; void main(){ vec3 n=normalize(d); float h=max(n.y,0.); vec3 c=mix(vec3(1.,.86,.74),vec3(.74,.84,.96),smoothstep(0.,.13,h)); c=mix(c,vec3(.36,.60,.90),smoothstep(.08,.32,h)); c=mix(c,vec3(.10,.27,.62),smoothstep(.25,.7,h)); float s=max(dot(n,normalize(g)),0.); c+=vec3(1.,.75,.45)*pow(s,10.)*.28+vec3(1.,.9,.7)*pow(s,90.)*.4; gl_FragColor=vec4(c,1.); }" }));
  scene.add(sky); scene.fog = new THREE.Fog(0xb9cdea, 24, 260);
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(); es.add(sky.clone()); { const fl = new THREE.Mesh(new THREE.CircleGeometry(300, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xc9d8f5 })); fl.position.y = -4; es.add(fl); } scene.environment = pm.fromScene(es, 0.02).texture; scene.environmentIntensity = 0.8;
  // montagnes
  { const nx = 260, nz = 60, g = new THREE.PlaneGeometry(420, 130, nx, nz); g.rotateX(-Math.PI / 2); g.translate(10, 0, -120); const p = g.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color(0xf3f1ff), r = new THREE.Color(0x4a5c86), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = S(-56, -110, z), e = ridge(x * 0.019 + 2.3, z * 0.024 + 1.2, 6); p.setY(i, -22 + k * 92 * e + 6 * k); }
    g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const st = S(0.52, 0.72, n.getY(i) + 0.25 * (hsh(p.getX(i), p.getZ(i)) - 0.5) + 0.0025 * p.getY(i)); c.copy(r).lerp(a, st); col.set([c.r, c.g, c.b], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }))); }
  // neige damée
  const px = 1024, cv = document.createElement("canvas"); cv.width = cv.height = px; const x = cv.getContext("2d"); x.fillStyle = "#808080"; x.fillRect(0, 0, px, px); for (let i = 0; i < px; i += 16) { const g = x.createLinearGradient(0, i, 0, i + 16); g.addColorStop(0, "#6a6a6a"); g.addColorStop(0.5, "#a0a0a0"); g.addColorStop(1, "#6a6a6a"); x.fillStyle = g; x.fillRect(0, i, px, 16); } for (let i = 0; i < 9000; i++) { const v = rnd() < 0.5 ? 60 : 200; x.fillStyle = `rgba(${v},${v},${v},${0.1 + rnd() * 0.3})`; x.beginPath(); x.arc(rnd() * px, rnd() * px, 1 + rnd() * 5, 0, 7); x.fill(); }
  const bump = new THREE.CanvasTexture(cv); bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.anisotropy = 8;
  const snow = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.8, bumpMap: bump, bumpScale: 6, vertexColors: true });
  const xs = [], zs = []; for (let v = -40; v < 60;) { xs.push(v); v += v > -8 && v < 24 ? (v > -0.12 && v < 0.12 ? 0.02 : 0.12) : 0.7; } for (let v = 14; v > -64;) { zs.push(v); v -= v < 4 && v > -4 ? 0.12 : v > -9 ? 0.3 : 1; }
  const P = [], U = [], C = [], I = [], blue = new THREE.Color(0x2f86ff), wh = new THREE.Color(1, 1, 1), c = new THREE.Color(), nx = xs.length;
  zs.forEach((z, j) => xs.forEach((X, i) => { P.push(X, ground(X, z) + (Math.abs(z) > 2.6 ? 0.05 * (noise(X * 1.3, z * 1.3) - 0.5) : 0.012 * (noise(X * 3, z * 3) - 0.5)), z); U.push(X / 2.6, z / 2.6); // marquage bleu au bout du kicker et sur la bosse de réception
    const lip = X > -0.28 && X <= 0.02 && Math.abs(z) < 1.62, kn = Math.abs(X - 4.1) < 0.13 && Math.abs(z) < 3.2; c.copy(wh).lerp(blue, lip ? 0.8 : kn ? 0.55 : 0); C.push(c.r, c.g, c.b); if (i && j) { const a = j * nx + i; I.push(a, a - 1, a - nx, a - 1, a - nx - 1, a - nx); } }));
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const gm = new THREE.Mesh(g, snow); gm.receiveShadow = true; gm.castShadow = true; scene.add(gm);
  // sapins enneigés
  { const parts = [], k = (r, h, y) => { const q = new THREE.ConeGeometry(r, h, 14, 6); const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const f = 1 + 0.22 * (hsh(p.getX(i) * 9, p.getZ(i) * 9) - 0.5); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } q.translate(0, y, 0); return q; }; for (let i = 0; i < 5; i++) parts.push(k(1.15 - i * 0.2, 1.5, 1.1 + i * 0.75));
    const N = 170, spots = []; while (spots.length < N) { const X = -34 + rnd() * 84, z = -13 - rnd() ** 1.2 * 42; if (X > 5 && z > -21) continue; if (noise(X * 0.09, z * 0.12) < 0.42 - (z > -13 ? 0.02 : 0)) spots.push([X, z, 0.75 + rnd() * 0.95, rnd() * 6]); else if (rnd() < 0.02) spots.push([X, z, 0.8, 0]); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    parts.forEach((q0, i) => { const n = (q0 = q0.toNonIndexed(), q0.computeVertexNormals(), q0).attributes.normal, pp = q0.attributes.position, col = new Float32Array(pp.count * 3), gr = new THREE.Color(0x1c4a4e), wt = new THREE.Color(0xe9ecff); for (let j = 0; j < pp.count; j++) { const t = S(0.15, 0.6, hsh(Math.floor(j / 3) * 1.7, i * 3.1)) * 0.75; c.copy(gr).lerp(wt, S(0.5, 0.72, noise(pp.getX(j) * 3.1 + i * 9, pp.getZ(j) * 3.1 + pp.getY(j) * 1.7)) * 0.85); col.set([c.r, c.g, c.b], j * 3); } q0.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const im = new THREE.InstancedMesh(q0, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), N); spots.forEach((s, j) => { q.setFromAxisAngle(up, s[3]); m4.compose(new THREE.Vector3(s[0], ground(s[0], s[1]) - 0.2, s[1]), q, new THREE.Vector3(s[2], s[2] * 1.15, s[2])); im.setMatrixAt(j, m4); }); im.castShadow = true; im.receiveShadow = true; scene.add(im); });
  }
  // piquets et fanions du park
  const post = (X, z, h, color) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, h, 8), new THREE.MeshStandardMaterial({ color, roughness: 0.5 })); o.position.set(X, ground(X, z) + h / 2 - 0.05, z); o.castShadow = true; scene.add(o); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26, 6, 1), new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.7 })); const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getX(i) * 14)); f.position.set(X + 0.22, ground(X, z) + h - 0.2, z); f.castShadow = true; scene.add(f); };
  post(-0.1, -2.75, 1.7, 0xff6a3c); post(4.1, -3.5, 1.5, 0x2f86ff); post(-6, -3.2, 1.4, 0xff6a3c); post(12, -4.2, 1.5, 0xff6a3c);
  // télésiège au loin
  { const m = new THREE.MeshStandardMaterial({ color: 0x3d4d70, roughness: 0.8 }), pts = []; for (let i = 0; i < 6; i++) { const X = -46 + i * 22, z = -50, y = ground(X, z), o = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 9, 8), m), t = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 4), m); o.position.set(X, y + 4.5, z); t.position.set(X, y + 9, z); scene.add(o, t); pts.push([X, y + 9]); }
    for (const dz of [-1.8, 1.8]) for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], cu = new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(k => new THREE.Vector3(L(a[0], b[0], k), L(a[1], b[1], k) - 1.2 * 4 * k * (1 - k) * 0.6, -50 + dz))); scene.add(new THREE.Mesh(new THREE.TubeGeometry(cu, 12, 0.035, 4), m)); for (const k of [0.2, 0.7]) { const q = cu.getPoint(k), ch = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.7, 0.4), m), ba = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.6, 0.07), m); ch.position.set(q.x, q.y - 1.9, q.z); ba.position.set(q.x, q.y - 0.8, q.z); scene.add(ch, ba); } } }
  scene.add(new THREE.HemisphereLight(0xc4d8ff, 0xb4c6f0, 1.08)); const sun = new THREE.DirectionalLight(0xfff0dd, 2.45); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.near = 1; sc.far = 60; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.025; sun.shadow.radius = 4; scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(0xdfeaff, 0.35); rim.position.set(0.55 * 30, 9, -30); scene.add(rim, rim.target);
  return { aim(x, y, r = 7) { sun.target.position.set(x, y, 0); sun.position.set(x, y, 0).addScaledVector(sunDir, 30); sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.updateProjectionMatrix(); rim.target.position.set(x, y, 0); rim.position.set(x + 16, y + 9, -30); } };
}
