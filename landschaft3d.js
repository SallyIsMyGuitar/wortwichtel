// Gelände, Wege, Wasser und Pflanzen für das 3D-Dorf. x nach rechts, z nach vorn, y nach oben.
import * as T from "./three/three.module.min.js";
import { NATUR, holzstoff } from "./modelle3d.js";

const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const kurve = (p, n) => new T.CatmullRomCurve3(p.map(q => new T.Vector3(q[0], 0, q[1]))).getPoints(n).map(q => [q.x, q.z]);
// Fester Zufall: Das Dorf sieht bei jedem Laden gleich aus.
export function wuerfel(saat) { return () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; }; }

const BACH = kurve([[-15, -17], [-12.2, -12], [-9.6, -8], [-8.6, -4], [-9.8, 0.2], [-8.2, 3.8], [-4, 5.9], [1, 6.3], [5, 5.6], [9, 4.6]], 90);
const SEE = [10.8, 3.6, 4.1, 2.9];
export const WEGE = [
  [[0, 1.6], [0.2, 3.4], [-0.2, 5], [-0.6, 8], [-1, 14]],
  [[0.2, 3.4], [3, 3.3], [5.4, 2.4], [6.2, 1.6]],
  [[0.2, 3.4], [-2.6, 3], [-4.6, 2.2], [-5.3, 1]],
  [[-2.6, 3], [-3, 0], [-3.1, -3], [-2.4, -6], [-2.2, -8.2]],
  [[3, 3.3], [3.2, 0], [4.2, -3.2], [6.6, -5.4], [8, -6.3]],
  [[5.4, 2.4], [8.5, 0.2], [11, -1.4]],
  [[-3.1, -3], [-5, -4.2], [-6.4, -4.6]]
].map(w => kurve(w, 26));

function abstand(linie, x, z) {
  let m = 1e9;
  for (let i = 1; i < linie.length; i++) {
    const [ax, az] = linie[i - 1], [bx, bz] = linie[i], dx = bx - ax, dz = bz - az;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = (ax + t * dx - x) ** 2 + (az + t * dz - z) ** 2;
    if (d < m) m = d;
  }
  return Math.sqrt(m);
}
const wegAbstand = (x, z) => Math.min(...WEGE.map(w => abstand(w, x, z)));
const seeAbstand = (x, z) => Math.hypot((x - SEE[0]) / SEE[2], (z - SEE[1]) / SEE[3]) + 0.05 * Math.sin(Math.atan2(z - SEE[1], x - SEE[0]) * 5);
export const WASSER = -0.3;

export function hoch(x, z) {
  const mitte = 1 - ss(4, 11, Math.hypot(x * 0.8, z - 1));
  const wellen = Math.sin(x * 0.55 + 1.3) * Math.cos(z * 0.47 - 0.4) * 0.5 + Math.sin(x * 0.23 - z * 0.31 + 2) * 0.6 + Math.sin(x * 1.3 + z * 0.9) * 0.12;
  let h = wellen * 0.42 * (1 - mitte * 0.85) + 0.15;
  h += ss(-6, -17, z) * 3.2 + 1.3 * Math.exp(-((x + 2.2) ** 2 + (z + 9.2) ** 2) / 9) + 0.7 * Math.exp(-((x - 12) ** 2 + (z + 2.6) ** 2) / 6);
  h += ss(12, 20, Math.abs(x)) * 1.6 * ss(6, -2, z);
  h = T.MathUtils.lerp(-0.75 + ss(-8, -15, z) * 2.2, h, ss(0.5, 1.9, abstand(BACH, x, z)));
  return T.MathUtils.lerp(-1, h, ss(0.72, 1.18, seeAbstand(x, z)));
}

// Ist hier Platz für Pflanzen? belegt: [x, z, Radius]
export function platzFrei(x, z, rand, belegt) {
  return abstand(BACH, x, z) > 1.5 && seeAbstand(x, z) > 1.3 && wegAbstand(x, z) > rand && !belegt.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + rand * 0.75);
}

/* ---------- Boden ---------- */
export function boden(breit) {
  const nx = 170, nz = 180, g = new T.PlaneGeometry(breit, 66, nx, nz);
  g.rotateX(-Math.PI / 2); g.translate(0, 0, -5);
  const P = g.attributes.position, grund = new Float32Array(P.count * 3), R = wuerfel(11);
  const F = {}; Object.entries({ g1: "#6fb551", g2: "#8ccb5e", g3: "#5a9f4a", erde: "#d9b57c", erde2: "#c79c62", sand: "#e9d6a0", wald: "#4f8f47", wiese: "#a0d566" }).forEach(e => { F[e[0]] = new T.Color(e[1]); });
  const q = new T.Color(), e2 = new T.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i);
    P.setY(i, hoch(x, z));
    q.copy(F.g1).lerp(F.g2, 0.5 + 0.5 * Math.sin(x * 0.9 + Math.sin(z * 0.8) * 1.7) * Math.cos(z * 0.7));
    q.lerp(F.g3, 0.35 * (0.5 + 0.5 * Math.sin(x * 2.7 + z * 1.9 + Math.sin(x * 1.1) * 2)));
    q.lerp(F.wald, 0.75 * ss(6.5, 3, Math.hypot((x - 7.5) * 0.8, z + 8.8)));
    q.lerp(F.wiese, 0.8 * ss(5.2, 2, Math.hypot(x + 2.4, (z + 7.6) * 1.1)));
    if (Math.abs(x) < 16 && z > -14 && z < 17) {
      const wd = wegAbstand(x, z) + 0.13 * Math.sin(x * 3.1 + z * 2.3), pl = Math.hypot(x - 0.2, (z - 3.2) * 1.25) + 0.12 * Math.sin(Math.atan2(z - 3, x) * 7);
      q.lerp(e2.copy(F.erde).lerp(F.erde2, 0.5 + 0.3 * Math.sin(x * 4 + z * 5.3)), Math.max(ss(0.66, 0.3, wd), ss(2, 1.6, pl)) * 0.92);
    }
    q.lerp(F.sand, ss(1.12, 0.86, Math.min(abstand(BACH, x, z) / 1.35, seeAbstand(x, z) / 1.03)) * 0.9);
    const k = 0.97 + 0.06 * R();
    grund[i * 3] = q.r * k; grund[i * 3 + 1] = q.g * k; grund[i * 3 + 2] = q.b * k;
  }
  g.setAttribute("color", new T.BufferAttribute(grund.slice(), 3));
  g.computeVertexNormals();
  const m = new T.Mesh(g, holzstoff); m.receiveShadow = true;
  // Weiche Bodenschatten unter allem, was gerade steht
  m.userData.schatten = belegt => {
    const C = g.attributes.color, a = C.array;
    a.set(grund);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i); let k = 1;
      for (const o of belegt) { const dx = x - o[0], dz = z - o[1], r = o[2] * 1.35; if (dx < r && dx > -r && dz < r && dz > -r) k *= 1 - 0.42 * ss(1.35, 0.55, Math.hypot(dx, dz) / o[2]); }
      if (k < 1) { a[i * 3] *= k; a[i * 3 + 1] *= k; a[i * 3 + 2] *= k; }
    }
    C.needsUpdate = true;
  };
  return m;
}

/* ---------- Wasser ---------- */
export function wasser(breit) {
  const stoff = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, a: { value: new T.Color("#4fb0da") }, b: { value: new T.Color("#86d6ec") }, w: { value: new T.Color("#ffffff") } },
    vertexShader: "varying vec3 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
    fragmentShader: "varying vec3 p;uniform float t;uniform vec3 a,b,w;void main(){float n=sin(p.x*2.3+sin(p.z*3.1+t)*1.2+t)*sin(p.z*3.7-t*.8+sin(p.x*1.7));vec3 c=mix(a,b,.5+.5*sin(p.x*.8+p.z*1.1+n*.6));c=mix(c,w,smoothstep(.86,.95,n)*.65);gl_FragColor=vec4(c,.93);\n#include <colorspace_fragment>\n}",
    transparent: true
  });
  const g = new T.PlaneGeometry(breit, 32, 30, 40); g.rotateX(-Math.PI / 2); g.translate(0, 0, -6);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, WASSER + ss(-8, -15, P.getZ(i)) * 2.2);
  return new T.Mesh(g, stoff);
}

/* ---------- Pflanzen ---------- */
// Viele gleiche Pflanzen in einem Zeichenaufruf. liste: [x, z, Größe]
function streuen(bausatz, liste, R, wirft) {
  const m = new T.InstancedMesh(bausatz.geometrie(), holzstoff, liste.length), o = new T.Object3D(), c = new T.Color();
  liste.forEach((p, i) => {
    o.position.set(p[0], hoch(p[0], p[1]) - 0.02, p[1]);
    o.rotation.set((R() - 0.5) * 0.08, R() * 6.28, (R() - 0.5) * 0.08);
    o.scale.set(p[2], p[2] * (0.92 + R() * 0.2), p[2]);
    o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    const v = 0.88 + R() * 0.2; m.setColorAt(i, c.setRGB(v, v * (0.97 + R() * 0.06), v * 0.97));
  });
  m.castShadow = !!wirft; m.receiveShadow = true; m.frustumCulled = false;
  return m;
}
const zwischen = (R, a, b) => a + (b - a) * R();

// belegt: alle Plätze, die jemals bebaut werden. Rückgabe: Gruppe und Baumschatten
export function pflanzen(belegt, breit) {
  const G = new T.Group(), R = wuerfel(7), B = { tanne: [], laub: [], herbst: [] }, alle = [], halb = breit / 2 - 2;
  const baum = (art, x, z, s) => { B[art].push([x, z, s]); alle.push([x, z, s]); };
  [["laub", -10.9, 3.4, 0.8], ["tanne", -11.6, -2, 1], ["herbst", -12, 1.2, 0.95], ["tanne", 8.3, 7.6, 0.8], ["laub", -11.6, -5, 1], ["herbst", 12.6, 7.6, 0.85], ["tanne", -9.5, 7.4, 0.9]].forEach(b => baum(...b));
  for (let i = 0; i < 4200; i++) {
    const x = zwischen(R, -halb, halb), z = zwischen(R, -31, 3.5), w = R(), art = R(), s = zwischen(R, 0.72, 1.12);
    const wald = ss(5.6, 3.4, Math.hypot((x - 8.5) * 0.72, z + 9.6)) * 0.9, rand = ss(-10.5, -13.5, z) + ss(12.6, 15, Math.abs(x)) * ss(2.5, -1, z);
    if (w > Math.max(wald, rand) || Math.hypot(x * 0.75, z - 1.2) < 4) continue;
    if (Math.hypot(x + 2.2, z + 8.6) < 4.4 && z > -13) continue;
    if (x > 2 && x < 6.6 && z > -7.6 && z < -3) continue;
    if (alle.some(p => Math.hypot(p[0] - x, p[1] - z) < (z < -17 ? 1.35 : 1.02)) || !platzFrei(x, z, 0.95, belegt)) continue;
    baum(art < 0.68 ? "tanne" : art < 0.86 ? "laub" : "herbst", x, z, s);
  }
  const Q = wuerfel(23), blumen = [[], [], [], []], pilze = [], gras = [], steine = [];
  const voll = belegt.concat(alle.map(p => [p[0], p[1], 0.4]));
  for (let i = 0; i < 520; i++) { const a = Q() * 6.283, d = Math.sqrt(Q()) * 4.2, x = -2.2 + Math.cos(a) * d, z = -7.6 + Math.sin(a) * d * 0.85; if (platzFrei(x, z, 0.35, voll)) blumen[i % 4].push([x, z, zwischen(Q, 0.85, 1.35)]); }
  for (let i = 0; i < 190; i++) { const x = zwischen(Q, -13, 13), z = zwischen(Q, -6, 10); if (platzFrei(x, z, 0.45, voll)) blumen[i % 4].push([x, z, zwischen(Q, 0.65, 1.05)]); }
  for (let i = 0; i < 110; i++) { const x = zwischen(Q, 4, 12), z = zwischen(Q, -10, -4); if (platzFrei(x, z, 0.32, voll)) pilze.push([x, z, Q() < 0.18 ? zwischen(Q, 1.3, 2) : zwischen(Q, 0.55, 1)]); }
  for (let i = 0; i < 900; i++) { const x = zwischen(Q, -16, 16), z = zwischen(Q, -13, 12); if (platzFrei(x, z, 0.4, voll)) gras.push([x, z, zwischen(Q, 0.7, 1.25)]); }
  for (let i = 0; i < 130; i++) { const p = BACH[Math.floor(zwischen(Q, 7, 89))], a = Q() * 6.283, d = zwischen(Q, 1, 1.5), x = p[0] + Math.cos(a) * d, z = p[1] + Math.sin(a) * d, b = abstand(BACH, x, z); if (b > 0.95 && b < 1.6 && seeAbstand(x, z) > 1.1 && !(Math.abs(x + 0.5) < 1.1 && z > 4) && !belegt.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 0.2)) steine.push([x, z, zwischen(Q, 0.35, 0.95)]); }
  for (let i = 0; i < 30; i++) { const a = Q() * 6.283, x = SEE[0] + Math.cos(a) * SEE[2] * 1.06, z = SEE[1] + Math.sin(a) * SEE[3] * 1.06; if (!belegt.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 0.3)) steine.push([x, z, zwischen(Q, 0.4, 0.95)]); }
  const S = wuerfel(5);
  G.add(streuen(NATUR.tanne(), B.tanne, S, 1), streuen(NATUR.laub("#5fa648", "#a3d86a"), B.laub, S, 1), streuen(NATUR.laub("#d98a35", "#f6c65a"), B.herbst, S, 1));
  [["#f0698a"], ["#fffaf0"], ["#a779dc"], ["#ffc63d", "#c9742a"]].forEach((c, i) => G.add(streuen(NATUR.blume(c[0], c[1]), blumen[i], S)));
  G.add(streuen(NATUR.pilz(), pilze, S, 1), streuen(NATUR.gras(), gras, S), streuen(NATUR.stein(), steine, S, 1));
  return { gruppe: G, schatten: alle.map(p => [p[0], p[1], 0.75 * p[2]]) };
}

/* ---------- Wegenetz für die Wichtel ---------- */
const KNOTEN = [], KANTEN = [];
WEGE.forEach(w => w.forEach((p, i) => { KNOTEN.push(p); KANTEN.push(i ? [KNOTEN.length - 2] : []); if (i) KANTEN[KNOTEN.length - 2].push(KNOTEN.length - 1); }));
KNOTEN.forEach((p, i) => { for (let k = 0; k < i; k++) if (Math.hypot(p[0] - KNOTEN[k][0], p[1] - KNOTEN[k][1]) < 0.34) { KANTEN[i].push(k); KANTEN[k].push(i); } });
const naechster = p => KNOTEN.reduce((m, q, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); return d < m[0] ? [d, i] : m; }, [1e9, 0])[1];
export function route(von, nach) {
  const a = naechster(von), b = naechster(nach), d = KNOTEN.map(() => 1e9), vor = [], offen = new Set([a]);
  if (Math.hypot(von[0] - nach[0], von[1] - nach[1]) < 1.6) return [von, nach];
  d[a] = 0;
  while (offen.size) {
    let u = -1; offen.forEach(i => { if (u < 0 || d[i] < d[u]) u = i; });
    offen.delete(u); if (u === b) break;
    KANTEN[u].forEach(v => { const n = d[u] + Math.hypot(KNOTEN[u][0] - KNOTEN[v][0], KNOTEN[u][1] - KNOTEN[v][1]); if (n < d[v]) { d[v] = n; vor[v] = u; offen.add(v); } });
  }
  const w = []; for (let u = b; u !== undefined; u = vor[u]) w.unshift(KNOTEN[u]);
  return [von, ...w, nach];
}
