// 3D-Modelle für das Wichteldorf. Alles ist aus einfachen Körpern gebaut, es gibt keine Bilddateien.
// +z zeigt nach vorn, y nach oben. Ein Wichtel ist etwa 1,4 Einheiten hoch.
import * as T from "./three/three.module.min.js";

const PI = Math.PI;
const farbe = c => new T.Color(c);
export const holzstoff = new T.MeshLambertMaterial({ vertexColors: true });
export const licht = new T.MeshLambertMaterial({ color: "#ffd873", emissive: "#ffb63a", emissiveIntensity: 0.5 });

/* ---------- Grundkörper ---------- */
export const zyl = (oben, unten, h, n = 12) => new T.CylinderGeometry(oben, unten, h, n);
export const kugel = (r, a = 14, b = 10) => new T.SphereGeometry(r, a, b);
export const kegel = (r, h, n = 10) => new T.ConeGeometry(r, h, n);
export const ring = (r, d, bogen = PI * 2, n = 22) => new T.TorusGeometry(r, d, 6, n, bogen);
// Kiste mit gebrochenen Kanten
export function kiste(x, y, z, r = 0.04) {
  r = Math.min(r, x / 2.2, y / 2.2, z / 2.2);
  const a = x / 2 - r, b = y / 2 - r, f = new T.Shape();
  f.moveTo(-a, -b); f.lineTo(a, -b); f.lineTo(a, b); f.lineTo(-a, b); f.closePath();
  const g = new T.ExtrudeGeometry(f, { depth: Math.max(0.001, z - 2 * r), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 1, curveSegments: 1 });
  g.translate(0, 0, -(z - 2 * r) / 2);
  return g;
}
// Drehkörper: Punkte [Radius, Höhe], Reihenfolge egal
export function dreh(p, n = 24) {
  if (p[0][1] > p[p.length - 1][1]) p = p.slice().reverse();
  return new T.LatheGeometry(p.map(q => new T.Vector2(q[0], q[1])), n);
}
export function rohr(p, r, n = 10, rund = 6) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(q[0], q[1], q[2]))), n, r, rund);
}
function platte(punkte, tiefe) {
  const f = new T.Shape();
  punkte.forEach((p, i) => i ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1]));
  f.closePath();
  return new T.ExtrudeGeometry(f, { depth: tiefe, bevelEnabled: false });
}
// Drehung, die die y-Achse auf eine Richtung legt
function richtung(x, y, z) {
  const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, y, z).normalize()));
  return [e.x, e.y, e.z];
}

/* ---------- Bausatz ---------- */
// Sammelt Teile und verschmilzt sie zu einem Netz mit Eckfarben.
// hoehe: Alles darüber fehlt noch. So wächst ein Haus Stück für Stück.
export class Bausatz {
  constructor(hoehe = 99) { this.hoehe = hoehe; this.matt = []; this.hell = []; }
  add(geo, col, ort = [0, 0, 0], dreh_ = [0, 0, 0], gross = 1, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const s = Array.isArray(gross) ? new T.Vector3(...gross) : new T.Vector3(gross, gross, gross);
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...ort), new T.Quaternion().setFromEuler(new T.Euler(...dreh_)), s));
    const P = g.attributes.position, N = g.attributes.normal, n = P.count;
    if (s.x * s.y * s.z < 0) for (let i = 0; i < n; i += 3) for (const A of [P, N]) {   // gespiegelt: Umlauf umdrehen
      const t = [A.getX(i), A.getY(i), A.getZ(i)];
      A.setXYZ(i, A.getX(i + 1), A.getY(i + 1), A.getZ(i + 1)); A.setXYZ(i + 1, t[0], t[1], t[2]);
    }
    let unten = Infinity, oben = -Infinity;
    for (let i = 0; i < n; i++) { const y = P.getY(i); if (y < unten) unten = y; if (y > oben) oben = y; }
    if (unten >= this.hoehe) return this;
    const schnitt = oben > this.hoehe;
    if (schnitt) for (let i = 0; i < n; i += 3) {
      let zu = 0;
      for (let k = 0; k < 3; k++) if (P.getY(i + k) > this.hoehe) { P.setY(i + k, this.hoehe); zu++; }
      if (zu === 3) for (let k = 0; k < 3; k++) N.setXYZ(i + k, 0, 1, 0);
    }
    const c = farbe(col || "#fff"), c2 = o.oben ? farbe(o.oben) : null, q = new T.Color();
    const a = new Float32Array(n * 3), h = Math.max(0.001, oben - unten);
    for (let i = 0; i < n; i++) {
      const y = P.getY(i);
      let k = 0.76 + 0.24 * Math.min(1, Math.max(0, y / 0.55));   // unten etwas dunkler
      if (N.getY(i) < -0.5) k *= 0.82;
      q.copy(c); if (c2) q.lerp(c2, (y - unten) / h);
      a[i * 3] = q.r * k; a[i * 3 + 1] = q.g * k; a[i * 3 + 2] = q.b * k;
    }
    (o.hell ? this.hell : this.matt).push({ p: P.array, n: N.array, c: a });
    return this;
  }
  static eins(liste) {
    let n = 0; liste.forEach(t => { n += t.p.length; });
    const p = new Float32Array(n), m = new Float32Array(n), c = new Float32Array(n);
    let i = 0;
    liste.forEach(t => { p.set(t.p, i); m.set(t.n, i); c.set(t.c, i); i += t.p.length; });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(p, 3));
    g.setAttribute("normal", new T.BufferAttribute(m, 3));
    g.setAttribute("color", new T.BufferAttribute(c, 3));
    return g;
  }
  geometrie() { return Bausatz.eins(this.matt); }
  netz(schatten = true) {
    const G = new T.Group();
    if (this.matt.length) { const m = new T.Mesh(this.geometrie(), holzstoff); m.castShadow = m.receiveShadow = schatten; G.add(m); }
    if (this.hell.length) G.add(new T.Mesh(Bausatz.eins(this.hell), licht));
    return G;
  }
}
const neu = h => new Bausatz(h);

/* ---------- Wichtel ---------- */
export const AUSSEHEN = {
  wido: { muetze: "#d8402f", band: "#a82c20", kittel: "#3f7d4e", bart: 1 },
  mina: { muetze: "#8a5cc2", band: "#6a3f9e", kittel: "#e8a83a", zopf: 1 },
  fino: { muetze: "#3d7fc4", band: "#2b5f99", kittel: "#e0893a", haar: 1 },
  bo: { muetze: "#e0a02c", band: "#b67a17", kittel: "#5b7fb0", bart: 1 },
  lu: { muetze: "#4d9c5a", band: "#357343", kittel: "#b5563f", haar: 1 },
  ida: { muetze: "#e8657a", band: "#b8425a", kittel: "#7c6bb0", zopf: 1 }
};
// Liefert { figur, arm, last }. Der rechte Arm ist beweglich, last trägt Holz oder Stein.
export function wichtel(wer) {
  const a = AUSSEHEN[wer], b = neu(), haut = "#f6d0ad", k = 14;
  for (const s of [-1, 1]) b.add(kugel(0.09, 8, 6), "#4a2c19", [s * 0.1, 0.06, 0.05], [0, 0, 0], [1, 0.7, 1.4]);
  b.add(dreh([[0, 0.06], [0.23, 0.07], [0.26, 0.2], [0.22, 0.4], [0.13, 0.56], [0, 0.58]], k), a.kittel)
    .add(zyl(0.262, 0.268, 0.06, k), "#6b3f22", [0, 0.24, 0]).add(kiste(0.09, 0.08, 0.04, 0.01), "#f0c04a", [0, 0.24, 0.265])
    .add(kugel(0.2), haut, [0, 0.68, 0], [0, 0, 0], [1, 0.92, 0.95]).add(kugel(0.055, 8, 6), "#e9876f", [0, 0.67, 0.2]);
  for (const s of [-1, 1]) b.add(kugel(0.028, 8, 6), "#2a2620", [s * 0.078, 0.725, 0.172]).add(kugel(0.04, 8, 6), "#f2a48c", [s * 0.13, 0.66, 0.14], [0, 0, 0], [1, 0.7, 0.5]);
  if (a.bart) {
    b.add(kugel(0.17), "#fbf7ee", [0, 0.54, 0.1], [0.15, 0, 0], [1.05, 1.15, 0.72]);
    for (const s of [-1, 1]) b.add(kugel(0.07, 8, 6), "#fbf7ee", [s * 0.07, 0.625, 0.19], [0, 0, -s * 0.4], [1.1, 0.55, 0.6]);
  } else b.add(ring(0.05, 0.012, PI, 8), "#8a2f26", [0, 0.62, 0.178], [0, 0, PI]);
  if (a.zopf) for (const s of [-1, 1]) b.add(rohr([[s * 0.17, 0.7, 0.02], [s * 0.25, 0.56, 0.06], [s * 0.23, 0.4, 0.1]], 0.05, 6), "#8a4b2a").add(kugel(0.05, 8, 6), a.muetze, [s * 0.23, 0.38, 0.1]);
  if (a.haar) for (const s of [-1, 0, 1]) b.add(kugel(0.07, 8, 6), "#c0662f", [s * 0.09, 0.79, 0.14]);
  b.add(zyl(0.222, 0.235, 0.07, k), a.band, [0, 0.79, 0]);
  const hut = new T.CylinderGeometry(0.03, 0.215, 0.46, k, 8, true), P = hut.attributes.position;
  for (let i = 0; i < P.count; i++) { const t = (P.getY(i) + 0.23) / 0.46; P.setX(i, P.getX(i) + 0.21 * t * t); P.setY(i, P.getY(i) - 0.03 * t * t * t); }
  hut.computeVertexNormals();
  b.add(hut, a.muetze, [0, 1.03, 0]).add(kugel(0.05, 8, 6), "#fffaf0", [0.22, 1.25, 0]);
  b.add(rohr([[-0.17, 0.48, 0], [-0.3, 0.36, 0.05], [-0.24, 0.27, 0.14]], 0.055, 6), a.kittel).add(kugel(0.055, 8, 6), haut, [-0.23, 0.26, 0.17]);
  const arm = neu().add(rohr([[0, 0, 0], [0.12, -0.11, 0.04], [0.09, -0.2, 0.13]], 0.055, 6), a.kittel).add(kugel(0.055, 8, 6), haut, [0.08, -0.21, 0.16]).netz(false);
  arm.position.set(0.17, 0.48, 0);
  const innen = b.netz(false);
  innen.add(arm);
  const last = new T.Group(); last.position.set(0, 0.5, 0.3); innen.add(last);
  innen.scale.setScalar(1.3);
  const figur = new T.Group(); figur.add(innen);
  return { figur, innen, arm, last };
}
export function lastModell(art) {
  const b = neu();
  if (art === "stein") b.add(kiste(0.3, 0.2, 0.22, 0.05), "#b9b3a8").add(kiste(0.24, 0.16, 0.2, 0.05), "#cbc5b8", [0.02, 0.17, 0]);
  else if (art === "blumen") for (let i = 0; i < 6; i++) b.add(kugel(0.06, 8, 6), ["#e8657a", "#ffd45e", "#fffaf0"][i % 3], [Math.cos(i) * 0.09, 0.16 + (i % 2) * 0.05, Math.sin(i) * 0.09]).add(zyl(0.012, 0.012, 0.2, 5), "#4c9a4a", [Math.cos(i) * 0.05, 0.05, Math.sin(i) * 0.05]);
  else for (const p of [[-0.07, 0], [0.07, 0], [0, 0.12]]) b.add(zyl(0.066, 0.066, 0.8, 10), "#a56d3c", [0, p[1], p[0]], [0, 0, PI / 2]).add(zyl(0.056, 0.056, 0.81, 10), "#ecc994", [0, p[1], p[0]], [0, 0, PI / 2]);
  return b.netz(false);
}
export const hammer = () => neu().add(zyl(0.02, 0.02, 0.34, 6), "#8a5a34", [0, 0.12, 0]).add(kiste(0.1, 0.1, 0.2, 0.02), "#8b94a0", [0, 0.29, 0.02]).netz(false);

/* ---------- Teile für Häuser ---------- */
function rundfenster(b, x, y, z, r, rahmen = "#6b3f22", an = true) {
  b.add(zyl(r, r, 0.06, 18), an ? "" : "#4d5a66", [x, y, z], [PI / 2, 0, 0], 1, { hell: an })
    .add(ring(r, 0.045), rahmen, [x, y, z + 0.03])
    .add(kiste(r * 2, 0.035, 0.05, 0.01), rahmen, [x, y, z + 0.035]).add(kiste(0.035, r * 2, 0.05, 0.01), rahmen, [x, y, z + 0.035]);
}
function tuer(b, x, z, w, h, col, rahmen) {
  const f = new T.Shape();
  f.moveTo(-w / 2, 0); f.lineTo(w / 2, 0); f.lineTo(w / 2, h - w / 2); f.absarc(0, h - w / 2, w / 2, 0, PI); f.closePath();
  const g = d => new T.ExtrudeGeometry(f, { depth: d, bevelEnabled: false, curveSegments: 10 });
  b.add(g(0.06), rahmen, [x, 0, z], [0, 0, 0], [1.28, 1.12, 1]).add(g(0.1), col, [x, 0.02, z]).add(kugel(0.035, 8, 6), "#f3c25b", [x + w * 0.3, h * 0.42, z + 0.12]);
  for (const k of [-0.17, 0.17]) b.add(kiste(0.015, h * 0.62, 0.01, 0.002), "#4a2c19", [x + w * k, h * 0.36, z + 0.102]);
  b.add(kiste(w * 1.7, 0.09, 0.34, 0.03), "#b9b3a8", [x, 0.03, z + 0.2]);
}
function blockwand(b, w, d, h, n) {
  const r = h / n / 2;
  for (let i = 0; i < n; i++) {
    const y = r + i * 2 * r, c = i % 2 ? "#bb8149" : "#ab7440";
    for (const s of [-1, 1]) {
      b.add(zyl(r * 1.08, r * 1.08, w + 0.24, 10), c, [0, y, s * d / 2], [0, 0, PI / 2]).add(zyl(r * 1.08, r * 1.08, d + 0.24, 10), c, [s * w / 2, y, 0], [PI / 2, 0, 0]);
      for (const e of [-1, 1]) b.add(zyl(r * 0.86, r * 0.86, 0.02, 10), "#ecc994", [e * (w / 2 + 0.125), y, s * d / 2], [0, 0, PI / 2]).add(zyl(r * 0.86, r * 0.86, 0.02, 10), "#ecc994", [s * w / 2, y, e * (d / 2 + 0.125)], [PI / 2, 0, 0]);
    }
  }
}
function pilzdach(b, y, r, h, punkte) {
  b.add(dreh([[0, h], [r * 0.3, h * 0.97], [r * 0.58, h * 0.82], [r * 0.82, h * 0.55], [r * 0.97, h * 0.22], [r, 0.06], [r * 0.96, -0.05], [r * 0.86, -0.06]], 40), "#d8402f", [0, y, 0])
    .add(dreh([[r * 0.9, -0.05], [r * 0.5, 0.04], [0, 0.1]], 24), "#f3e3c4", [0, y, 0]).add(ring(r * 0.965, 0.055, PI * 2, 40), "#a82c20", [0, y, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < punkte; i++) {
    const t = i * 2.399, u = 0.12 + 0.72 * ((i + 0.5) / punkte), q = r * Math.sin(u * 1.45), v = h * Math.pow(Math.max(0, 1 - Math.pow(q / r, 2.35)), 0.62);
    b.add(kugel(0.1 + 0.09 * ((i * 7) % 5) / 5, 14, 6), "#fffaf0", [Math.cos(t) * q, y + v - 0.01, Math.sin(t) * q], richtung(Math.cos(t) * q / r * 0.95, 1 - 0.35 * (q / r) ** 2, Math.sin(t) * q / r * 0.95), [1, 0.34, 1]);
  }
}
function schornstein(b, x, y, z) {
  b.add(kiste(0.3, 0.75, 0.3, 0.03), "#9b7a62", [x, y, z]).add(kiste(0.4, 0.11, 0.4, 0.03), "#7a5a45", [x, y + 0.4, z]);
  for (let i = 0; i < 5; i++) b.add(kiste(0.13, 0.08, 0.02, 0.01), "#b8957c", [x - 0.07 + (i % 2) * 0.14, y - 0.22 + i * 0.12, z + 0.15]);
}
function giebel(b, w, d, y, h, col, col2) {
  const n = 6, L = Math.hypot(w / 2, h), a = Math.atan2(h, w / 2);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; b.add(kiste(L / n * 1.35, 0.09, d, 0.03), i % 2 ? col : col2, [s * (w / 2) * (1 - t), y + h * t + 0.03, 0], [0, 0, -s * (a - 0.1)]); }
  b.add(platte([[-w * 0.43, 0], [w * 0.43, 0], [0, h * 0.88]], d * 0.8), "#e8cf9f", [0, y, -d * 0.4]).add(zyl(0.07, 0.07, d + 0.06, 8), "#7a4b2a", [0, y + h + 0.06, 0], [PI / 2, 0, 0]);
}
// Baugerüst um ein halbes Haus
export function geruest(w, d, h) {
  const b = neu(), c = "#c99b62", s2 = "#b5854e";
  for (const x of [-1, 0, 1]) for (const z of [-1, 1]) b.add(zyl(0.045, 0.055, h, 7), c, [x * w / 2, h / 2, z * d / 2]);
  for (const y of [h * 0.45, h * 0.92]) {
    for (const z of [-1, 1]) b.add(zyl(0.035, 0.035, w + 0.3, 6), s2, [0, y, z * d / 2], [0, 0, PI / 2]).add(kiste(w + 0.1, 0.045, 0.28, 0.01), "#e0bd86", [0, y + 0.05, z * d / 2]);
    for (const x of [-1, 1]) b.add(zyl(0.035, 0.035, d + 0.3, 6), s2, [x * w / 2, y, 0], [PI / 2, 0, 0]);
  }
  for (const s of [-0.13, 0.13]) b.add(zyl(0.03, 0.03, h * 1.15, 6), "#a56d3c", [w * 0.3 + s, h * 0.5, d / 2 + 0.36], [-0.24, 0, 0]);
  for (let i = 0; i < 7; i++) { const y = 0.15 + i * h * 0.145; b.add(zyl(0.022, 0.022, 0.28, 6), c, [w * 0.3, y, d / 2 + 0.36 + 0.24 * (h * 0.5 - y)], [0, 0, PI / 2]); }
  return b.netz();
}

/* ---------- Häuser der Bewohner ---------- */
// lampen: 0 bis 6 bunte Lichter am Dachrand, an: Fenster leuchten
export function hausWido(h, lampen, an) {
  const b = neu(h);
  b.add(kiste(2.7, 0.16, 2.3, 0.05), "#b9b3a8", [0, 0.03, 0]);
  blockwand(b, 2.2, 1.8, 1.35, 8);
  if (h >= 0.9) {
    tuer(b, 0.15, 0.93, 0.52, 0.95, "#7a4526", "#5b3319");
    rundfenster(b, -0.62, 0.78, 1.0, 0.2, "#6b3f22", an);
    b.add(ring(0.2, 0.045), "#6b3f22", [1.21, 0.8, 0], [0, PI / 2, 0]).add(zyl(0.2, 0.2, 0.05, 18), an ? "" : "#4d5a66", [1.19, 0.8, 0], [0, 0, PI / 2], 1, { hell: an });
  }
  if (h > 1.36) { pilzdach(b, 1.38, 1.74, 1.42, 16); schornstein(b, 0.85, 2.45, -0.55); }
  const bunt = ["#ffd45e", "#e8657a", "#7fc4f0", "#a3d86a", "#ffb14a", "#c79bf0"];
  for (let i = 0; i < lampen; i++) {
    const w = PI / 2 + (i - 2.5) * 0.36, x = Math.cos(w) * 1.72, z = Math.sin(w) * 1.72;
    b.add(zyl(0.012, 0.012, 0.2, 5), "#4a2c19", [x, 1.27, z]).add(kugel(0.1, 10, 8), bunt[i], [x, 1.12, z], [0, 0, 0], [1, 1.2, 1], { hell: i % 2 === 0 });
  }
  return b.netz();
}
export function hausMina(h) {
  const b = neu(h);
  b.add(kiste(2.15, 1.35, 1.8, 0.09), "#dcd5c6", [0, 0.67, 0]);
  const steine = [[-0.88, 0.2], [-0.5, 0.18], [0.52, 0.2], [0.9, 0.22], [-0.92, 0.5], [-0.42, 0.42], [0.4, 0.44], [0.94, 0.5], [-0.38, 0.75], [0.38, 0.78], [-0.95, 0.85], [0.95, 0.9], [-0.9, 1.18], [-0.5, 1.2], [-0.05, 1.17], [0.42, 1.2], [0.88, 1.17]];
  steine.forEach((p, i) => {
    const c = ["#c4bbaa", "#b5ad9f", "#cfc7b6", "#a9a294"][i % 4];
    b.add(kugel(0.15, 8, 6), c, [p[0], p[1], 0.89], [0, 0, 0], [1.1, 0.75, 0.22]).add(kugel(0.15, 8, 6), c, [1.07, p[1], p[0] * 0.8], [0, 0, 0], [0.22, 0.75, 1.1]).add(kugel(0.15, 8, 6), c, [-1.07, p[1], -p[0] * 0.8], [0, 0, 0], [0.22, 0.75, 1.1]);
  });
  if (h >= 0.9) tuer(b, 0, 0.88, 0.52, 0.95, "#2c8583", "#c9b48c");
  if (h >= 1.1) for (const x of [-0.7, 0.7]) {
    b.add(kiste(0.36, 0.4, 0.05, 0.02), "", [x, 0.82, 0.9], [0, 0, 0], 1, { hell: true });
    for (const s of [-1, 1]) b.add(kiste(0.05, 0.46, 0.07, 0.01), "#8a5a34", [x + s * 0.19, 0.82, 0.93]).add(kiste(0.44, 0.05, 0.07, 0.01), "#8a5a34", [x, 0.82 + s * 0.21, 0.93]);
    b.add(kiste(0.03, 0.4, 0.06, 0.005), "#8a5a34", [x, 0.82, 0.93]).add(kiste(0.46, 0.12, 0.16, 0.02), "#a56d3c", [x, 0.53, 0.99]);
    for (let i = 0; i < 5; i++) b.add(kugel(0.055, 8, 6), ["#e8657a", "#ffd45e", "#fffaf0"][i % 3], [x - 0.17 + i * 0.085, 0.63, 1.0]);
  }
  const n = 7;
  for (let i = 0; i < n; i++) b.add(zyl(Math.max(0.02, 1.95 * (1 - (i + 1.18) / n) + 0.1), 1.95 * (1 - i / n) + 0.04, 0.29, 4), i % 2 ? "#4a83c0" : "#3f74b0", [0, 1.37 + i * 0.235, 0], [0, PI / 4, 0], [1, 1, 0.88]);
  b.add(zyl(0.02, 0.02, 0.4, 6), "#6b3f22", [0, 3.2, 0]).add(kugel(0.07, 8, 6), "#f3c25b", [0, 3.4, 0]);
  schornstein(b, -0.72, 2.1, -0.4);
  return b.netz();
}
export function hausFino(h) {
  const b = neu(h);
  b.add(dreh([[1.42, 0], [1.12, 0.16], [0.98, 0.6], [0.96, 1.2], [1.06, 1.75], [1.02, 1.85], [0, 1.85]], 28), "#8a5a37");
  for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, c = Math.cos(a), s = Math.sin(a); b.add(rohr([[c * 1.3, 0.03, s * 1.3], [c * 1.02, 0.5, s * 1.02], [c * 0.97, 1.1, s * 0.97], [c * 1.05, 1.75, s * 1.05]], 0.05, 6, 5), i % 2 ? "#75482a" : "#9c6b43"); }
  for (let i = 0; i < 6; i++) { const a = PI / 2 + 0.75 + i * (2 * PI - 1.5) / 5, c = Math.cos(a), s = Math.sin(a); b.add(rohr([[c * 1.05, 0.3, s * 1.05], [c * 1.5, 0.1, s * 1.5], [Math.cos(a + 0.15) * 1.9, -0.05, Math.sin(a + 0.15) * 1.9]], 0.12, 6), "#7f5131"); }
  if (h >= 0.9) tuer(b, 0, 0.98, 0.54, 0.95, "#5d3a22", "#d9a868");
  if (h >= 1.6) rundfenster(b, 0, 1.4, 1.03, 0.17, "#d9a868");
  if (h < 1.85) b.add(zyl(0.9, 0.9, 0.02, 24), "#e2bd85", [0, h - 0.02, 0]).add(ring(0.55, 0.02), "#b98a52", [0, h - 0.015, 0], [PI / 2, 0, 0]).add(ring(0.25, 0.02), "#b98a52", [0, h - 0.015, 0], [PI / 2, 0, 0]);
  const moos = ["#6fb04c", "#7fc05a", "#5f9f45"];
  for (let i = 0; i < 26; i++) { const a = i * 2.399, r = 1.1 * Math.sqrt(i / 26); b.add(kugel(0.43, 10, 7), moos[i % 3], [Math.cos(a) * r, 1.95 + 0.42 * (1 - (r / 1.1) ** 2), Math.sin(a) * r], [0, 0, 0], [1, 0.62, 1]); }
  for (const p of [[0.35, 2.55, 0.3, 1.2], [-0.45, 2.4, 0.45, 0.8]]) pilzTeile(b, p[0], p[1] - 0.2, p[2], p[3] * 0.75);
  for (let i = 0; i < 9; i++) b.add(kugel(0.05, 6, 5), ["#fffaf0", "#ffd45e", "#e8657a"][i % 3], [Math.cos(i * 0.7) * 1.08, 2.12, Math.sin(i * 0.7) * 1.08]);
  return b.netz();
}
// Beete neben dem Haus: wachsen mit jedem Möbelstück
export function beet(n, farben) {
  const b = neu();
  for (let k = 0; k < n; k++) {
    b.add(kiste(1.0, 0.14, 0.42, 0.04), "#a56d3c", [k * 1.15, 0.04, 0]).add(kiste(0.9, 0.06, 0.32, 0.02), "#6b4a32", [k * 1.15, 0.11, 0]);
    for (let i = 0; i < 6; i++) blumeTeile(b, k * 1.15 - 0.36 + i * 0.145, 0.1, (i % 2 ? 0.07 : -0.07), farben[(i + k) % farben.length], 1.05);
  }
  return b.netz();
}

/* ---------- Gebäude der vier Orte ---------- */
function rad() {
  const b = neu(), r = 0.95, n = 12;
  for (const z of [-0.22, 0.22]) b.add(ring(r, 0.06, PI * 2, 24), "#8a5a34", [0, 0, z]);
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * PI, c = Math.cos(a), s = Math.sin(a);
    b.add(kiste(0.05, 0.3, 0.5, 0.01), "#b5854e", [c * r, s * r, 0], [0, 0, a + PI / 2]);
    if (i % 2) for (const z of [-0.22, 0.22]) b.add(kiste(r, 0.05, 0.05, 0.01), "#a56d3c", [c * r / 2, s * r / 2, z], [0, 0, a]);
  }
  return b.add(zyl(0.1, 0.1, 0.7, 8), "#6b3f22", [0, 0, 0], [PI / 2, 0, 0]).netz(false);
}
function wassermuehle(h) {
  const b = neu(h), v = "#8a5a34";
  b.add(kiste(1.9, 0.55, 1.6, 0.06), "#c4bbaa", [0, 0.2, 0]).add(kiste(1.8, 0.95, 1.5, 0.05), "#f1e3c3", [0, 0.92, 0]);
  for (const x of [-0.88, 0, 0.88]) b.add(kiste(0.09, 0.95, 0.05, 0.01), v, [x, 0.92, 0.77]);
  for (const y of [0.5, 1.35]) b.add(kiste(1.8, 0.09, 0.05, 0.01), v, [0, y, 0.77]);
  for (const z of [-0.72, 0.72]) b.add(kiste(0.05, 0.95, 0.09, 0.01), v, [0.92, 0.92, z]);
  if (h >= 1) tuer(b, 0.42, 0.78, 0.44, 0.95, "#7b4fb5", "#5b3319");
  if (h >= 1.2) rundfenster(b, -0.42, 0.98, 0.79, 0.16);
  giebel(b, 2.3, 2, 1.36, 0.95, "#8f62c4", "#7b4fb5");
  const G = b.netz();
  if (h > 2.4) { const r = rad(); r.position.set(-1.3, 0.5, 0.1); r.rotation.y = PI / 2; G.add(r); G.userData.dreht = [[r, 0.7]]; }
  return G;
}
function windmuehle(h) {
  const b = neu(h);
  b.add(dreh([[0.98, 0], [0.9, 0.3], [0.66, 1.9], [0.62, 2.1], [0, 2.1]], 24), "#f7ecd2").add(zyl(1, 1.04, 0.25, 24), "#c4bbaa", [0, 0.1, 0]).add(ring(0.9, 0.04), "#c25e14", [0, 0.62, 0], [PI / 2, 0, 0])
    .add(dreh([[0.82, 0], [0.76, 0.08], [0.5, 0.5], [0.2, 0.85], [0, 0.98]], 24), "#e07a28", [0, 2.05, 0]).add(kugel(0.07, 8, 6), "#f3c25b", [0, 3.05, 0]);
  if (h >= 0.9) tuer(b, 0, 0.86, 0.44, 0.9, "#c25e14", "#8a5a34");
  if (h >= 1.7) rundfenster(b, 0, 1.5, 0.73, 0.15);
  const G = b.netz();
  if (h > 3) {
    const f = neu(); f.add(kugel(0.12, 10, 8), "#6b3f22");
    for (let i = 0; i < 4; i++) {
      const a = i * PI / 2, c = Math.cos(a), s = Math.sin(a);
      f.add(kiste(1.55, 0.06, 0.05, 0.01), "#8a5a34", [c * 0.8, s * 0.8, 0], [0, 0, a]).add(kiste(1.05, 0.36, 0.03, 0.01), i % 2 ? "#fffaf0" : "#ffe0ad", [c * 0.98 - s * 0.2, s * 0.98 + c * 0.2, -0.01], [0, 0, a]);
      for (let k = 0; k < 4; k++) f.add(kiste(0.025, 0.36, 0.05, 0.005), "#b5854e", [c * (0.55 + k * 0.29) - s * 0.2, s * (0.55 + k * 0.29) + c * 0.2, 0], [0, 0, a]);
    }
    const m = f.netz(false); m.position.set(0, 2.2, 0.92); G.add(m); G.userData.dreht = [[m, -0.5]];
  }
  return G;
}
function holzhuette(h) {
  const b = neu(h);
  blockwand(b, 1.6, 1.3, 1, 6);
  if (h >= 0.8) { tuer(b, 0.2, 0.68, 0.44, 0.82, "#2f8a4f", "#5b3319"); rundfenster(b, -0.42, 0.62, 0.74, 0.14); }
  giebel(b, 2.15, 1.9, 1, 0.85, "#3f9a5c", "#2f8a4f");
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const p = [1.45 + i * 0.27 + r * 0.135, 0.13 + r * 0.23, 0.1]; b.add(zyl(0.13, 0.13, 0.95, 10), "#a56d3c", p, [PI / 2, 0, 0]).add(zyl(0.11, 0.11, 0.97, 10), "#ecc994", p, [PI / 2, 0, 0]); }
  b.add(zyl(0.24, 0.28, 0.3), "#a56d3c", [-1.35, 0.13, 0.7]).add(zyl(0.22, 0.22, 0.31), "#ecc994", [-1.35, 0.135, 0.7]).add(zyl(0.02, 0.02, 0.5, 6), "#8a5a34", [-1.25, 0.5, 0.7], [0, 0, -0.6]).add(kiste(0.2, 0.14, 0.05, 0.01), "#9aa5b1", [-1.37, 0.34, 0.7]);
  return b.netz();
}
function sternwarte(h) {
  const b = neu(h);
  b.add(zyl(1.05, 1.12, 0.3, 26), "#c4bbaa", [0, 0.1, 0]).add(zyl(0.9, 0.95, 1.35, 26), "#eef0f4", [0, 0.85, 0]).add(ring(0.94, 0.06), "#2f6fb2", [0, 1.5, 0], [PI / 2, 0, 0])
    .add(new T.SphereGeometry(0.97, 26, 10, 0, 2 * PI, 0, PI / 2), "#3f74b0", [0, 1.5, 0]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, c = Math.cos(a), s = Math.sin(a); b.add(rohr([[c * 0.97, 1.5, s * 0.97], [c * 0.7, 2.2, s * 0.7], [0, 2.49, 0]], 0.025, 8, 5), "#2b5f99"); }
  if (h > 3) b.add(zyl(0.15, 0.2, 1.1, 14), "#f3c25b", [0.25, 2.35, 0.55], [0.85, 0, -0.35]).add(zyl(0.22, 0.2, 0.22, 14), "#c98f2a", [0.42, 2.68, 0.95], [0.85, 0, -0.35]);
  if (h >= 0.9) tuer(b, 0, 0.9, 0.46, 0.9, "#2f6fb2", "#c9b48c");
  if (h >= 1.2) for (const x of [-0.56, 0.56]) b.add(kugel(0.15, 12, 8), "", [x, 0.98, 0.76], [0, 0, 0], [1, 1, 0.4], { hell: true });
  for (let i = 0; i < 5; i++) b.add(new T.OctahedronGeometry(0.09), "#ffd45e", [Math.cos(0.5 + i * 0.52) * 0.88, 1.92, Math.sin(0.5 + i * 0.52) * 0.88]);
  return b.netz();
}
export const ORTSHAUS = [
  { bau: wassermuehle, hoch: 2.5, name: "die Wassermühle" },
  { bau: windmuehle, hoch: 3.2, name: "die Windmühle" },
  { bau: holzhuette, hoch: 2.1, name: "die Holzhütte" },
  { bau: sternwarte, hoch: 3.0, name: "die Sternwarte" }
];

/* ---------- Natur (wird oft wiederholt) ---------- */
function pilzTeile(b, x, y, z, s) {
  b.add(dreh([[0.1, 0], [0.13, 0.05], [0.08, 0.25], [0.09, 0.4], [0, 0.4]], 10), "#fbf3e0", [x, y, z], [0, 0, 0], s)
    .add(dreh([[0, 0.32], [0.16, 0.28], [0.29, 0.12], [0.32, -0.02], [0.26, -0.03], [0, 0.02]], 14), "#d8402f", [x, y + 0.38 * s, z], [0, 0, 0], s);
  for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.1 + 0.02 * i : 0; b.add(kugel(0.045, 6, 4), "#fffaf0", [x + Math.cos(a) * r * s, y + (0.7 - r * r * 3.4) * s, z + Math.sin(a) * r * s], [0, 0, 0], [s, 0.6 * s, s]); }
}
function blumeTeile(b, x, y, z, c, s = 1, mitte = "#ffd45e") {
  b.add(zyl(0.018, 0.022, 0.3, 4), "#4c9a4a", [x, y + 0.15 * s, z], [0, 0, 0], s);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; b.add(kugel(0.064, 5, 3), c, [x + Math.cos(a) * 0.075 * s, y + 0.32 * s, z + Math.sin(a) * 0.075 * s], [0, 0, 0], [s, 0.55 * s, s]); }
  b.add(kugel(0.045, 5, 3), mitte, [x, y + 0.345 * s, z], [0, 0, 0], s);
}
export const NATUR = {
  tanne() {
    const b = neu(); b.add(zyl(0.12, 0.18, 0.6, 7), "#7a4b2a", [0, 0.25, 0]);
    [[0.95, 1, 0.5], [0.78, 0.95, 1.05], [0.58, 0.85, 1.6], [0.36, 0.75, 2.12]].forEach((q, i) => {
      const n = 9, g = new T.ConeGeometry(q[0], q[1], n * 2, 1), P = g.attributes.position;
      for (let k = 0; k < P.count; k++) if (P.getY(k) < 0) { const a = Math.atan2(P.getZ(k), P.getX(k)), f = 1 + 0.13 * Math.cos(a * n); P.setXYZ(k, P.getX(k) * f, P.getY(k) - 0.07 * Math.cos(a * n), P.getZ(k) * f); }
      g.computeVertexNormals();
      b.add(g, ["#2f6b47", "#377a50", "#3f8a59", "#4c9a64"][i], [0, q[2] + q[1] / 2, 0], [0, i * 0.5, 0], 1, { oben: ["#3f8358", "#499463", "#55a46d", "#6ab87c"][i] });
    });
    return b;
  },
  laub(unten, oben) {
    const b = neu(); b.add(zyl(0.1, 0.17, 0.95, 7), "#8a5a37", [0, 0.42, 0]);
    [[0, 1.5, 0, 0.72], [0.48, 1.25, 0.15, 0.5], [-0.46, 1.3, 0.1, 0.52], [0.1, 1.25, 0.5, 0.48], [-0.05, 1.3, -0.46, 0.5], [0.15, 2, 0, 0.5]].forEach(p => b.add(kugel(p[3], 11, 8), unten, [p[0], p[1], p[2]], [0, 0, 0], 1, { oben }));
    return b;
  },
  pilz() { const b = neu(); pilzTeile(b, 0, 0, 0, 1); return b; },
  blume(c, mitte) { const b = neu(); blumeTeile(b, 0, 0, 0, c, 1, mitte); return b; },
  gras() { const b = neu(); for (let i = 0; i < 4; i++) { const a = i * 1.6; b.add(kegel(0.035, 0.27, 3), "#5fa648", [Math.cos(a) * 0.05, 0.12, Math.sin(a) * 0.05], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35], 1, { oben: "#a5dc6e" }); } return b; },
  stein() { return neu().add(new T.DodecahedronGeometry(0.3, 1), "#a8a59d", [0, 0.1, 0], [0.3, 0.4, 0], [1.2, 0.7, 1], { oben: "#c9c6bd" }); }
};

/* ---------- Dorfplatz ---------- */
export function brunnen() {
  const b = neu();
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const a = (i + r * 0.5) / 12 * 2 * PI; b.add(kiste(0.27, 0.17, 0.17, 0.04), ["#b9b3a8", "#cbc5b8", "#a8a195"][(i + r) % 3], [Math.cos(a) * 0.5, 0.1 + r * 0.17, Math.sin(a) * 0.5], [0, -a + PI / 2, 0]); }
  b.add(zyl(0.45, 0.45, 0.02, 18), "#5fb4dc", [0, 0.4, 0]);
  for (const s of [-1, 1]) b.add(zyl(0.05, 0.05, 1.25, 8), "#8a5a34", [s * 0.5, 0.85, 0]);
  b.add(zyl(0.05, 0.05, 1, 8), "#a56d3c", [0, 1.12, 0], [0, 0, PI / 2]).add(zyl(0.012, 0.012, 0.35, 5), "#e8cf9f", [0, 0.95, 0]).add(zyl(0.12, 0.09, 0.18, 10), "#a56d3c", [0, 0.75, 0]);
  giebel(b, 1.3, 0.95, 1.4, 0.45, "#d8402f", "#c23728");
  return b.netz();
}
export const laterne = () => neu().add(zyl(0.04, 0.06, 1.1, 8), "#5b3319", [0, 0.55, 0]).add(rohr([[0, 1.08, 0], [0.1, 1.2, 0], [0.24, 1.16, 0]], 0.028, 6), "#5b3319").add(kugel(0.1, 10, 8), "", [0.25, 1, 0], [0, 0, 0], [1, 1.2, 1], { hell: true }).add(kegel(0.14, 0.1), "#4a2c19", [0.25, 1.15, 0]).netz();
export function bruecke() {
  const b = neu();
  for (let i = 0; i < 13; i++) { const t = (i - 6) / 6; b.add(kiste(1.15, 0.09, 0.24, 0.02), i % 2 ? "#c99b62" : "#b98a52", [0, 0.5 - 0.42 * t * t, t * 1.55], [t * 0.5, 0, 0]); }
  for (const s of [-1, 1]) { b.add(rohr([[s * 0.56, 0.42, -1.55], [s * 0.56, 0.95, 0], [s * 0.56, 0.42, 1.55]], 0.045, 12), "#8a5a34"); for (const z of [-1.5, -0.75, 0, 0.75, 1.5]) b.add(zyl(0.045, 0.045, 0.55, 7), "#7a4b2a", [s * 0.56, 0.6 - 0.42 * (z / 1.55) ** 2, z]); }
  return b.netz();
}
export function zaun(p, hoch) {
  const b = neu();
  p.forEach((q, i) => {
    const y = hoch(q[0], q[1]);
    b.add(zyl(0.055, 0.06, 0.5, 7), "#c99b62", [q[0], y + 0.25, q[1]]).add(kugel(0.06, 7, 5), "#e0bd86", [q[0], y + 0.5, q[1]]);
    if (!i) return;
    const v = p[i - 1], w = hoch(v[0], v[1]), d = Math.hypot(q[0] - v[0], q[1] - v[1]);
    for (const h of [0.2, 0.38]) b.add(kiste(Math.hypot(d, y - w), 0.055, 0.04, 0.01), "#d6ab72", [(q[0] + v[0]) / 2, (y + w) / 2 + h, (q[1] + v[1]) / 2], [0, -Math.atan2(q[1] - v[1], q[0] - v[0]), Math.atan2(y - w, d)]);
  });
  return b.netz();
}
function tafelBild(w, h, malen) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  malen(c.getContext("2d"));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const SCHRIFT = '"Wortwichtel Schulschrift",ABeeZee,sans-serif';
export function schild(text, rand, breit = 1.7) {
  const G = neu().add(zyl(0.05, 0.06, 1, 7), "#7a4b2a", [0, 0.5, 0]).add(kiste(breit + 0.08, 0.6, 0.08, 0.03), "#b98a52", [0, 1.05, 0.05], [-0.25, 0, 0]).netz();
  const w = Math.round(300 * breit);
  const bild = tafelBild(w, 160, x => {
    x.fillStyle = "#f8e4bb"; x.fillRect(0, 0, w, 160); x.strokeStyle = rand; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, 146);
    x.fillStyle = "#4a2c19"; x.strokeStyle = "#4a2c19"; x.lineWidth = 3; x.font = "78px " + SCHRIFT; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, w / 2, 86); x.strokeText(text, w / 2, 86);
  });
  const m = new T.Mesh(new T.PlaneGeometry(breit, 0.53), new T.MeshLambertMaterial({ map: bild }));
  m.position.set(0, 1.062, 0.098); m.rotation.x = -0.25; G.add(m);
  return G;
}
export function buchstabenstein(text, c) {
  const G = neu().add(zyl(0.42, 0.48, 0.3, 18), "#d5d0c4").netz();
  const m = new T.Mesh(new T.CircleGeometry(0.4, 24), new T.MeshLambertMaterial({ map: tafelBild(128, 128, x => {
    x.fillStyle = "#ece7da"; x.fillRect(0, 0, 128, 128); x.fillStyle = x.strokeStyle = c; x.lineWidth = 5; x.font = "98px " + SCHRIFT; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 64, 70); x.strokeText(text, 64, 70);
  }) }));
  m.rotation.x = -PI / 2; m.position.y = 0.156; G.add(m);
  return G;
}
// Emoji als Bildkarte: Ersatz, falls es zu einem neuen Geschenk noch kein Modell gibt
export function bildkarte(zeichen) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: tafelBild(128, 128, x => { x.font = "96px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(zeichen, 64, 72); }), transparent: true }));
  s.center.set(0.5, 0.1); const G = new T.Group(); G.add(s); return G;
}
// Holzstapel mit n Stämmen (höchstens 21)
export function holzstapel(n) {
  const b = neu();
  for (let r = 0, k = 0; r < 6 && k < n; r++) for (let i = 0; i < 6 - r && k < n; i++, k++) { const p = [i * 0.27 + r * 0.135 - 0.7, 0.13 + r * 0.23, 0]; b.add(zyl(0.13, 0.13, 1.1, 10), k % 3 ? "#a56d3c" : "#b57c48", p, [PI / 2, 0, 0]).add(zyl(0.11, 0.11, 1.12, 10), "#ecc994", p, [PI / 2, 0, 0]); }
  for (const x of [-0.95, 0.95]) b.add(zyl(0.05, 0.05, 0.8, 6), "#7a4b2a", [x, 0.4, 0]);
  return b.netz();
}
// Überraschungskiste: n von 6 Teilen (Boden, vier Wände, Deckel mit Schleife)
export function ueberraschung(n) {
  const b = neu(), a = "#d9a45f", c = "#c48d4a", w = 1.15;
  b.add(kiste(1.7, 0.08, 1.5, 0.03), "#c9ab7c", [0, 0.03, 0]);
  if (n > 0) b.add(kiste(w, 0.1, w, 0.03), c, [0, 0.12, 0]);
  [[0, -1], [-1, 0], [1, 0], [0, 1]].forEach((p, i) => {
    if (n < i + 2) return;
    for (let k = 0; k < 3; k++) b.add(p[0] ? kiste(0.09, 0.27, w, 0.03) : kiste(w, 0.27, 0.09, 0.03), k % 2 ? a : c, [p[0] * w / 2, 0.3 + k * 0.28, p[1] * w / 2]);
    b.add(p[0] ? kiste(0.12, 0.86, 0.16, 0.02) : kiste(0.16, 0.86, 0.12, 0.02), "#d8402f", [p[0] * w / 2 * 1.02, 0.58, p[1] * w / 2 * 1.02]);
  });
  if (n > 5) {
    b.add(kiste(w + 0.16, 0.13, w + 0.16, 0.04), a, [0, 1.05, 0]).add(kiste(0.17, 0.15, w + 0.2, 0.03), "#d8402f", [0, 1.06, 0]).add(kiste(w + 0.2, 0.15, 0.17, 0.03), "#d8402f", [0, 1.06, 0]);
    for (const s of [-1, 1]) b.add(ring(0.17, 0.05, PI * 2, 14), "#e8574a", [s * 0.18, 1.25, 0], [0, 0, s * 0.5], [1.2, 0.8, 1]);
    b.add(kugel(0.08, 8, 6), "#d8402f", [0, 1.2, 0]);
  }
  return b.netz();
}
export function boot() {
  return neu().add(dreh([[0, 0], [0.3, 0.03], [0.42, 0.22], [0.4, 0.25], [0.34, 0.2], [0, 0.1]], 18), "#a56d3c", [0, 0, 0], [0, 0, 0], [1.6, 1, 0.85]).add(zyl(0.025, 0.025, 1.1, 6), "#7a4b2a", [0, 0.7, 0]).add(platte([[0, 0], [0.62, 0.05], [0, 0.85]], 0.02), "#fffaf0", [0.04, 0.32, 0]).netz(false);
}
export function wolke() {
  const g = neu(); for (const p of [[0, 0, 0, 0.8], [0.8, -0.1, 0, 0.6], [-0.85, -0.12, 0.1, 0.62], [0.35, 0.35, 0, 0.6], [-0.35, 0.28, 0, 0.55], [1.35, -0.22, 0, 0.38]]) g.add(kugel(p[3], 12, 9), "#ffffff", [p[0], p[1] + 5, p[2]]);
  const geo = g.geometrie(); geo.translate(0, -5, 0); return geo;
}

/* ---------- 38 Geschenke ---------- */
const auge = (b, x, y, z, r = 0.03) => { for (const s of [-1, 1]) b.add(kugel(r, 6, 5), "#2a2620", [x, y, z + 0], [0, 0, 0], 1).add(kugel(r, 6, 5), "#2a2620", [x, y, -z], [0, 0, 0], 1), s; };
// Vierbeiner, schaut nach +x. o: Farben und Maße
function tier(b, o) {
  const l = o.lang || 0.3, h = o.bein || 0.22, r = o.dick || 0.2;
  b.add(kugel(r), o.fell, [0, h + r * 0.75, 0], [0, 0, 0], [1 + l, 0.95, 0.95]);
  if (o.bauch) b.add(kugel(r * 0.9), o.bauch, [0.04, h + r * 0.55, 0], [0, 0, 0], [1 + l, 0.8, 0.85]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.add(zyl(0.05, 0.045, h + 0.1, 7), o.fuss || o.fell, [x * r * (0.75 + l * 0.5), h / 2, z * r * 0.55]);
  const kx = r * (1.15 + l), ky = h + r * 1.7;
  b.add(kugel(r * 0.78), o.fell, [kx, ky, 0], [0, 0, 0], [1, 0.95, 1]);
  b.add(kugel(r * 0.42, 10, 7), o.schnauze || "#fffaf0", [kx + r * 0.62, ky - r * 0.2, 0], [0, 0, 0], [1.2, 0.8, 1]).add(kugel(0.032, 7, 5), o.nase || "#2a2620", [kx + r * 1.12, ky - r * 0.1, 0]);
  auge(b, kx + r * 0.6, ky + r * 0.18, r * 0.4);
  return { kx, ky, r, h, l };
}
export const SCHMUCK = [
  function sonnenblume(b) {
    b.add(rohr([[0, 0, 0], [0.03, 0.6, 0], [0, 1.15, 0.03]], 0.04, 8), "#4c9a4a");
    for (const s of [-1, 1]) b.add(kugel(0.16, 8, 6), "#5fae52", [s * 0.17, 0.45 + s * 0.09, 0], [0, 0, s * 0.5], [1.2, 0.2, 0.6]);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; b.add(kugel(0.13, 7, 5), i % 2 ? "#ffc63d" : "#ffd45e", [Math.cos(a) * 0.3, 1.25 + Math.sin(a) * 0.28, 0.08 - Math.sin(a) * 0.06], [-0.25, 0, a], [1.15, 0.55, 0.3]); }
    b.add(kugel(0.21), "#7a4b2a", [0, 1.25, 0.12], [-0.25, 0, 0], [1, 1, 0.4]);
  },
  function pilz(b) { pilzTeile(b, 0, 0, 0, 1.75); pilzTeile(b, 0.5, 0, 0.3, 0.75); },
  function schnecke(b) {
    b.add(kugel(0.13), "#e8c9a0", [0, 0.08, 0], [0, 0, 0], [2.3, 0.6, 0.8]).add(rohr([[0.22, 0.09, 0], [0.32, 0.2, 0], [0.33, 0.34, 0]], 0.065, 6), "#e8c9a0").add(zyl(0.24, 0.24, 0.17, 18), "#e0893a", [-0.04, 0.3, 0], [PI / 2, 0, 0]);
    for (const z of [-0.09, 0.09]) b.add(ring(0.16, 0.045), "#b5563f", [-0.04, 0.3, z]).add(kugel(0.06, 8, 6), "#b5563f", [-0.04, 0.3, z]);
    for (const z of [-0.045, 0.045]) b.add(zyl(0.013, 0.013, 0.15, 5), "#e8c9a0", [0.35, 0.44, z]).add(kugel(0.028, 6, 5), "#2a2620", [0.35, 0.53, z]);
  },
  function tulpe(b) {
    [[0, 0, 1, "#f0698a"], [-0.24, 0.1, 0.8, "#ffc63d"], [0.22, 0.12, 0.85, "#b58ae0"]].forEach(p => {
      const s = p[2]; b.add(zyl(0.025, 0.03, 0.6, 6), "#4c9a4a", [p[0], 0.3 * s, p[1]], [0, 0, 0], s);
      for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; b.add(kugel(0.1, 7, 6), p[3], [p[0] + Math.cos(a) * 0.065 * s, 0.7 * s, p[1] + Math.sin(a) * 0.065 * s], [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2], [0.7 * s, 1.5 * s, 0.7 * s]); }
      b.add(kugel(0.15, 7, 5), "#5fae52", [p[0] + 0.09 * s, 0.2 * s, p[1]], [0, 0, 1], [1.4 * s, 0.2 * s, 0.5 * s]);
    });
  },
  function igel(b) {
    b.add(kugel(0.26), "#7a5a43", [0, 0.2, 0], [0, 0, 0], [1.2, 0.9, 1]);
    for (let i = 0; i < 54; i++) { const a = i * 2.4, u = i / 54 * 1.4, s = Math.sin(u), v = new T.Vector3(Math.cos(a) * s - 0.12, Math.cos(u), Math.sin(a) * s).normalize(); b.add(kegel(0.04, 0.17, 4), "#59402f", [v.x * 0.29, 0.21 + v.y * 0.22, v.z * 0.25], richtung(v.x, v.y, v.z)); }
    b.add(kegel(0.14, 0.26, 10), "#e8c9a0", [0.33, 0.15, 0], [0, 0, -PI / 2]).add(kugel(0.04, 7, 5), "#2a2620", [0.47, 0.15, 0]); auge(b, 0.34, 0.24, 0.09);
  },
  function marienkaefer(b) {
    b.add(new T.SphereGeometry(0.3, 16, 8, 0, 2 * PI, 0, PI / 2), "#e0402f", [0, 0.07, 0], [0, 0, 0], [1.15, 0.95, 1]).add(kugel(0.15, 10, 8), "#2a2620", [0.33, 0.14, 0]).add(ring(0.3, 0.012, PI, 18), "#2a2620", [0, 0.07, 0], [0, 0, 0], [1.15, 0.96, 1]);
    for (const s of [-1, 1]) { for (const p of [[0.14, 0.31, 0.14], [-0.12, 0.31, 0.15], [0.02, 0.2, 0.25]]) b.add(kugel(0.055, 7, 5), "#2a2620", [p[0], p[1], s * p[2]], richtung(p[0], p[1], s * p[2] * 1.4), [1, 0.4, 1]); b.add(kugel(0.04, 6, 5), "#fffaf0", [0.44, 0.19, s * 0.07]).add(rohr([[0.38, 0.24, s * 0.05], [0.45, 0.34, s * 0.09], [0.52, 0.36, s * 0.11]], 0.012, 5, 4), "#2a2620"); }
  },
  function regenbogen(b) {
    ["#e8574a", "#f6a13a", "#ffd84f", "#6fc05a", "#4fa3dc", "#9a6fd0"].forEach((c, i) => b.add(ring(2.5 - i * 0.17, 0.09, PI, 36), c, [0, 0.15, 0]));
    for (const s of [-1, 1]) for (const p of [[0, 0.1, 0.42], [0.4, 0, 0.32], [-0.4, 0, 0.32]]) b.add(kugel(p[2], 10, 8), "#ffffff", [s * 2.1 + p[0], 0.25 + p[1], 0.1]);
  },
  function frosch(b) {
    b.add(zyl(0.62, 0.62, 0.05, 20), "#4f9f56", [0, 0.0, 0]).add(kugel(0.26), "#6fbf4c", [0, 0.24, 0], [0, 0, 0], [1.1, 0.85, 1]).add(kugel(0.22), "#d4ecb0", [0.09, 0.2, 0], [0, 0, 0], [1, 0.8, 0.85]);
    for (const s of [-1, 1]) b.add(kugel(0.1, 9, 7), "#6fbf4c", [0.12, 0.46, s * 0.13]).add(kugel(0.07, 8, 6), "#fffaf0", [0.17, 0.48, s * 0.14]).add(kugel(0.036, 6, 5), "#2a2620", [0.225, 0.485, s * 0.145]).add(kugel(0.13, 8, 6), "#5dab40", [-0.12, 0.12, s * 0.24], [0, 0, 0], [1.4, 0.8, 0.7]).add(kugel(0.07, 7, 5), "#5dab40", [0.24, 0.06, s * 0.17], [0, 0, 0], [1.4, 0.5, 1]);
    b.add(ring(0.12, 0.014, PI, 10), "#3f7a2c", [0.27, 0.29, 0], [0, PI / 2, PI]);
  },
  function apfel(b) {
    b.add(zyl(0.42, 0.3, 0.32, 16), "#c79655", [0, 0.16, 0]).add(ring(0.42, 0.04), "#a5763c", [0, 0.32, 0], [PI / 2, 0, 0]);
    [[0, 0.44, 0.05], [-0.22, 0.38, 0.1], [0.22, 0.38, 0.08], [0.05, 0.38, -0.2], [0, 0.4, 0.27]].forEach((p, i) => b.add(kugel(0.17, 12, 9), i % 3 === 2 ? "#9acb4f" : "#dc3b2f", p, [0, 0, 0], [1, 0.92, 1]).add(zyl(0.014, 0.014, 0.1, 5), "#6b3f22", [p[0], p[1] + 0.18, p[2]]));
    b.add(ring(0.4, 0.03, PI, 14), "#a5763c", [0, 0.32, -0.05]);
  },
  function eichhoernchen(b) {
    b.add(kugel(0.22), "#c8693a", [0, 0.28, 0], [0, 0, 0], [0.9, 1.25, 0.9]).add(kugel(0.17), "#ffe9cf", [0.08, 0.27, 0], [0, 0, 0], [0.8, 1.2, 0.75]).add(kugel(0.17), "#c8693a", [0.1, 0.65, 0]).add(kugel(0.08, 8, 6), "#ffe9cf", [0.23, 0.61, 0]).add(kugel(0.03, 6, 5), "#2a2620", [0.3, 0.63, 0]);
    auge(b, 0.22, 0.7, 0.08);
    for (const s of [-1, 1]) b.add(kegel(0.05, 0.16, 6), "#a8502a", [0.05, 0.84, s * 0.09]).add(kugel(0.09, 8, 6), "#c8693a", [0.1, 0.06, s * 0.13], [0, 0, 0], [1.4, 0.6, 0.8]);
    [[-0.22, 0.18, 0.13], [-0.36, 0.36, 0.17], [-0.38, 0.6, 0.19], [-0.27, 0.8, 0.17], [-0.38, 0.93, 0.11]].forEach(p => b.add(kugel(p[2], 10, 8), "#d97b46", [p[0], p[1], 0]));
    b.add(kugel(0.08, 8, 6), "#8a5a34", [0.27, 0.38, 0], [0, 0, 0], [0.9, 1.2, 0.9]).add(kugel(0.08, 8, 6), "#6b3f22", [0.27, 0.44, 0], [0, 0, 0], [1, 0.5, 1]);
  },
  function zelt(b) {
    b.add(zyl(0.02, 1.05, 1.5, 6), "#f3a23c", [0, 0.75, 0], [0, PI / 6, 0], 1, { oben: "#ffc56b" }).add(zyl(0.03, 0.03, 0.35, 6), "#7a4b2a", [0, 1.6, 0]).add(platte([[0, 0], [0.36, 0.1], [0, 0.2]], 0.02), "#d8402f", [0, 1.6, 0]);
    b.add(platte([[-0.28, 0], [0.28, 0], [0, 0.85]], 0.04), "#6b3f22", [0, 0.02, 0.86], [-0.55, 0, 0]);
    for (const s of [-1, 1]) b.add(platte([[0, 0], [0.24, 0], [0, 0.8]], 0.03), "#ffe0ad", [s * 0.28, 0.02, 0.9], [-0.55, 0, 0], [-s * 0.6, 1, 1]);
  },
  function luftballon(b) {
    b.add(kiste(0.2, 0.16, 0.2, 0.04), "#b9b3a8", [0, 0.08, 0]);
    [[0, 2.5, 0, "#e8574a"], [-0.38, 2.15, 0.08, "#ffd45e"], [0.36, 2.1, 0.1, "#5fb4dc"]].forEach(p => b.add(rohr([[0, 0.15, 0], [p[0] * 0.4, 1, 0.04], [p[0], p[1] - 0.36, p[2]]], 0.01, 8, 4), "#fffaf0").add(kugel(0.3, 14, 11), p[3], [p[0], p[1], p[2]], [0, 0, 0], [1, 1.18, 1]).add(kegel(0.05, 0.07, 6), p[3], [p[0], p[1] - 0.37, p[2]]).add(kugel(0.06, 7, 5), "#ffffff", [p[0] - 0.11, p[1] + 0.13, p[2] + 0.23], [0, 0, 0.5], [0.7, 1.3, 0.4]));
  },
  function kueken(b) {
    b.add(kugel(0.24), "#ffd84f", [0, 0.27, 0], [0, 0, 0], [1.1, 0.95, 1]).add(kugel(0.17), "#ffe27a", [0.12, 0.54, 0]).add(kegel(0.05, 0.12, 7), "#f0862e", [0.32, 0.53, 0], [0, 0, -PI / 2]); auge(b, 0.25, 0.59, 0.09);
    for (const s of [-1, 1]) b.add(kugel(0.13, 8, 6), "#f6c437", [-0.03, 0.29, s * 0.22], [0, 0, 0.3], [1.2, 0.7, 0.35]).add(zyl(0.015, 0.015, 0.1, 5), "#f0862e", [0.02, 0.05, s * 0.08]).add(kugel(0.05, 6, 4), "#f0862e", [0.06, 0.02, s * 0.08], [0, 0, 0], [1.4, 0.4, 1]);
    b.add(kegel(0.03, 0.1, 5), "#f6c437", [0.1, 0.74, 0]);
  },
  function rose(b) {
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.38 * Math.sqrt(i / 16); b.add(kugel(0.2, 8, 6), i % 2 ? "#4c9a4a" : "#3f8a42", [Math.cos(a) * r, 0.34 + 0.3 * (1 - r * 1.6), Math.sin(a) * r]); }
    [[0.02, 0.86, 0.1], [-0.3, 0.62, 0.22], [0.3, 0.66, 0.2], [0.02, 0.52, 0.42], [-0.18, 0.76, -0.2], [0.42, 0.42, -0.02]].forEach(p => { for (let k = 0; k < 5; k++) { const a = k * 2 * PI / 5; b.add(kugel(0.085, 8, 6), "#d6304a", [p[0] + Math.cos(a) * 0.07, p[1] + Math.sin(a) * 0.055, p[2] + 0.03], [0, 0, a], [0.7, 1.1, 0.8]); } b.add(kugel(0.07, 8, 6), "#f0607c", [p[0], p[1] + 0.01, p[2] + 0.09]); });
  },
  function ball(b) {
    const v = []; const t = (1 + Math.sqrt(5)) / 2;
    for (const s of [-1, 1]) for (const u of [-1, 1]) v.push([0, s, u * t], [s, u * t, 0], [u * t, 0, s]);
    b.add(kugel(0.3, 18, 13), "#fdfdfb", [0, 0.3, 0]);
    v.forEach(p => { const n = new T.Vector3(...p).normalize(); b.add(zyl(0.1, 0.11, 0.03, 5), "#2a2f38", [n.x * 0.292, 0.3 + n.y * 0.292, n.z * 0.292], richtung(n.x, n.y, n.z)); });
  },
  function ente(b) {
    b.add(kugel(0.26), "#c9a578", [0, 0.1, 0], [0, 0, 0.1], [1.3, 0.75, 0.9]).add(kegel(0.12, 0.24, 7), "#8a6a48", [-0.33, 0.24, 0], [0, 0, 1]).add(kugel(0.15), "#2f8a5f", [0.27, 0.4, 0]).add(zyl(0.1, 0.12, 0.06, 12), "#fffaf0", [0.25, 0.27, 0]).add(kugel(0.08, 8, 6), "#f0a62e", [0.43, 0.37, 0], [0, 0, 0], [1.3, 0.45, 0.9]); auge(b, 0.35, 0.45, 0.09, 0.025);
    for (const s of [-1, 1]) b.add(kugel(0.17, 8, 6), "#a98658", [-0.05, 0.17, s * 0.19], [0, 0, 0.15], [1.3, 0.7, 0.4]);
  },
  function kuerbis(b) {
    for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; b.add(kugel(0.24, 10, 8), i % 2 ? "#ee8a2a" : "#f39a3a", [Math.cos(a) * 0.19, 0.3, Math.sin(a) * 0.19], [0, -a, 0], [1, 1.2, 0.75]); }
    b.add(rohr([[0, 0.54, 0], [0.02, 0.68, 0], [0.1, 0.76, 0.02]], 0.045, 6), "#5f8a3f");
    for (const s of [-1, 1]) b.add(platte([[-0.07, 0], [0.07, 0], [0, 0.12]], 0.05), "", [s * 0.13, 0.36, 0.39], [0, s * 0.3, 0], 1, { hell: true });
    b.add(platte([[-0.17, 0.08], [-0.08, 0], [0.08, 0], [0.17, 0.08], [0.06, 0.05], [0, 0.08], [-0.06, 0.05]], 0.05), "", [0, 0.18, 0.4], [0, 0, 0], 1, { hell: true });
  },
  function vogel(b) {
    b.add(kugel(0.2), "#4f9fdc", [0, 0.24, 0], [0, 0, 0.35], [1.25, 0.95, 0.95]).add(kugel(0.16), "#ffe0b8", [0.08, 0.2, 0], [0, 0, 0.35], [1, 0.9, 0.85]).add(kugel(0.14), "#4f9fdc", [0.2, 0.44, 0]).add(kegel(0.045, 0.13, 6), "#f0962e", [0.37, 0.43, 0], [0, 0, -PI / 2]).add(kiste(0.26, 0.04, 0.12, 0.01), "#3a7fb8", [-0.31, 0.16, 0], [0, 0, 0.45]); auge(b, 0.29, 0.48, 0.08, 0.026);
    for (const s of [-1, 1]) b.add(kugel(0.14, 8, 6), "#3a7fb8", [-0.05, 0.26, s * 0.17], [0, 0, 0.45], [1.4, 0.7, 0.35]);
  },
  function fahrrad(b) {
    for (const x of [-0.42, 0.42]) { b.add(ring(0.27, 0.035, PI * 2, 22), "#3a3f48", [x, 0.3, 0]).add(kugel(0.045, 7, 5), "#b9c2cc", [x, 0.3, 0]); for (let i = 0; i < 4; i++) b.add(zyl(0.008, 0.008, 0.52, 4), "#c9d0d8", [x, 0.3, 0], [0, 0, i * PI / 4]); }
    const r = "#e8574a"; [[[-0.42, 0.3], [-0.14, 0.66]], [[-0.14, 0.66], [0.3, 0.68]], [[0.3, 0.68], [0.02, 0.3]], [[0.02, 0.3], [-0.42, 0.3]], [[0.02, 0.3], [-0.16, 0.74]], [[0.42, 0.3], [0.28, 0.84]]].forEach(l => b.add(rohr([[l[0][0], l[0][1], 0], [l[1][0], l[1][1], 0]], 0.03, 1), r));
    b.add(kiste(0.24, 0.06, 0.14, 0.03), "#5b3319", [-0.18, 0.78, 0]).add(rohr([[0.2, 0.86, -0.22], [0.28, 0.85, 0], [0.2, 0.86, 0.22]], 0.025, 8), "#5b6470").add(kiste(0.2, 0.17, 0.26, 0.04), "#d9ab66", [0.46, 0.75, 0]).add(kugel(0.07, 7, 5), "#e8657a", [0.46, 0.87, 0.05]).add(kugel(0.07, 7, 5), "#ffd45e", [0.46, 0.87, -0.06]);
  },
  function kaktus(b) {
    const c = "#5aa85a"; b.add(zyl(0.27, 0.2, 0.3, 14), "#d0703c", [0, 0.15, 0]).add(zyl(0.3, 0.3, 0.07, 14), "#e0854c", [0, 0.3, 0]).add(new T.CapsuleGeometry(0.17, 0.5, 4, 12), c, [0, 0.66, 0], [0, 0, 0], 1, { oben: "#7cc873" });
    b.add(rohr([[0.1, 0.6, 0], [0.33, 0.62, 0], [0.35, 0.88, 0]], 0.08, 8, 8), c).add(kugel(0.08, 8, 6), c, [0.35, 0.89, 0]).add(rohr([[-0.1, 0.74, 0], [-0.3, 0.76, 0], [-0.32, 0.98, 0]], 0.07, 8, 8), c).add(kugel(0.07, 8, 6), c, [-0.32, 0.99, 0]);
    for (let i = 0; i < 6; i++) b.add(kugel(0.06, 6, 5), "#f0698a", [Math.cos(i * 1.05) * 0.07, 1.1, Math.sin(i * 1.05) * 0.07]);
    for (let i = 0; i < 24; i++) { const a = i * 2.4; b.add(kegel(0.01, 0.06, 3), "#fffaf0", [Math.cos(a) * 0.17, 0.45 + i * 0.022, Math.sin(a) * 0.17], richtung(Math.cos(a), 0.2, Math.sin(a))); }
  },
  function katze(b) {
    const k = tier(b, { fell: "#f0a050", bauch: "#ffe0b8", lang: 0.25, bein: 0.18, dick: 0.21, nase: "#e8657a" });
    for (const s of [-1, 1]) { b.add(kegel(0.07, 0.15, 4), "#d98436", [k.kx - 0.02, k.ky + 0.18, s * 0.1]); for (const u of [-1, 1]) b.add(zyl(0.006, 0.006, 0.16, 3), "#fffaf0", [k.kx + 0.17, k.ky - 0.04 + u * 0.02, s * 0.12], [PI / 2 + u * 0.2, 0, 0]); }
    for (const x of [-0.14, 0, 0.14]) b.add(ring(0.195, 0.025, PI, 12), "#d98436", [x, 0.33, 0], [0, PI / 2, 0]);
    b.add(rohr([[-0.25, 0.38, 0], [-0.45, 0.5, 0], [-0.43, 0.75, 0.03], [-0.33, 0.85, 0.05]], 0.045, 10), "#d98436");
  },
  function geschenk(b) {
    b.add(kiste(0.62, 0.5, 0.62, 0.05), "#5fb4dc", [0, 0.26, 0]).add(kiste(0.7, 0.14, 0.7, 0.04), "#7cc6e8", [0, 0.54, 0]).add(kiste(0.13, 0.62, 0.72, 0.02), "#ffd45e", [0, 0.31, 0]).add(kiste(0.72, 0.62, 0.13, 0.02), "#ffd45e", [0, 0.31, 0]).add(kugel(0.07, 8, 6), "#f6b93a", [0, 0.68, 0]);
    for (const s of [-1, 1]) b.add(ring(0.13, 0.045, PI * 2, 14), "#ffd45e", [s * 0.15, 0.72, 0], [0, 0, s * 0.5], [1.25, 0.8, 1]);
  },
  function schildkroete(b) {
    const c = "#8fc065"; b.add(new T.SphereGeometry(0.34, 16, 8, 0, 2 * PI, 0, PI / 2), "#7a6a3c", [0, 0.13, 0], [0, 0, 0], [1.1, 0.85, 1]).add(zyl(0.36, 0.33, 0.07, 18), "#c9b06a", [0, 0.13, 0], [0, 0, 0], [1.1, 1, 1]);
    for (let i = 0; i < 7; i++) { const a = i / 6 * 2 * PI, r = i === 6 ? 0 : 0.21, y = i === 6 ? 0.415 : 0.35; b.add(zyl(0.085, 0.1, 0.03, 6), "#a8924f", [Math.cos(a) * r * 1.1, y, Math.sin(a) * r], richtung(Math.cos(a) * r * 2.4, 1, Math.sin(a) * r * 2.4)); }
    b.add(kugel(0.13), c, [0.47, 0.25, 0]); auge(b, 0.56, 0.3, 0.07, 0.024);
    for (const x of [-0.24, 0.24]) for (const z of [-0.26, 0.26]) b.add(kugel(0.1, 8, 6), c, [x, 0.06, z], [0, 0, 0], [1.1, 0.7, 1]);
    b.add(kegel(0.05, 0.14, 6), c, [-0.42, 0.1, 0], [0, 0, PI / 2]);
  },
  function schmetterling(b) { b.add(zyl(0.025, 0.02, 0.34, 6), "#5b3a1e", [0, 0, 0], [PI / 2, 0, 0]).add(kugel(0.045, 7, 5), "#5b3a1e", [0, 0, 0.19]); },
  function melone(b) {
    b.add(kugel(0.36, 16, 12), "#3f9a4a", [-0.15, 0.32, -0.1], [0, 0, 0], [1.15, 0.92, 0.95]);
    for (let i = 0; i < 6; i++) b.add(ring(0.365, 0.02, PI, 16), "#2f7a3a", [-0.15, 0.32, -0.1], [i * PI / 3, 0, 0], [1.15, 0.94, 0.96]);
    const halb = r => Array.from({ length: 15 }, (_, i) => [Math.cos(PI + i / 14 * PI) * r, Math.sin(PI + i / 14 * PI) * r]);
    [[0.34, 0.1, "#3f9a4a"], [0.31, 0.11, "#fdf6e0"], [0.28, 0.12, "#ee5a55"]].forEach(q => b.add(platte(halb(q[0]), q[1]), q[2], [0.42, 0.35, 0.3 - q[1] / 2], [-0.12, 0, 0.12]));
    for (let i = 0; i < 5; i++) b.add(kugel(0.022, 5, 4), "#2a2620", [0.28 + i * 0.07, 0.25 + (i % 2) * 0.05, 0.375], [0, 0, 0], [0.8, 1.3, 0.6]);
  },
  function schaf(b) {
    for (const x of [-0.17, 0.17]) for (const z of [-0.1, 0.14]) b.add(zyl(0.04, 0.04, 0.24, 7), "#5b4a42", [x, 0.12, z]);
    for (const p of [[0, 0.45, 0, 0.3], [0.2, 0.45, 0.06, 0.23], [-0.2, 0.45, 0.06, 0.23], [0, 0.58, 0.1, 0.22], [0.1, 0.45, -0.15, 0.22], [-0.1, 0.45, -0.15, 0.22]]) b.add(kugel(p[3], 11, 8), "#fdf8ee", p.slice(0, 3));
    b.add(kugel(0.15), "#5b4a42", [0.43, 0.57, 0.06], [0, 0, -0.2], [1.1, 1, 0.85]).add(kugel(0.12, 9, 7), "#fdf8ee", [0.38, 0.7, 0.06]);
    for (const s of [-1, 1]) b.add(kugel(0.03, 6, 5), "#fffaf0", [0.53, 0.61, 0.06 + s * 0.08]).add(kugel(0.06, 7, 5), "#5b4a42", [0.38, 0.6, 0.06 + s * 0.16], [0, 0, 0], [0.7, 0.5, 1.3]);
  },
  function gitarre(b) {
    const w = [-0.25, 0, 0]; b.add(zyl(0.27, 0.27, 0.13, 18), "#d98a3a", [0, 0.29, 0], [PI / 2 - 0.25, 0, 0]).add(zyl(0.2, 0.2, 0.13, 18), "#d98a3a", [0, 0.6, -0.08], [PI / 2 - 0.25, 0, 0]).add(zyl(0.09, 0.09, 0.02, 14), "#4a2c19", [0, 0.5, 0.015], [PI / 2 - 0.25, 0, 0]).add(kiste(0.09, 0.62, 0.05, 0.01), "#6b3f22", [0, 1.04, -0.15], w).add(kiste(0.15, 0.17, 0.05, 0.02), "#4a2c19", [0, 1.4, -0.24], w).add(kiste(0.18, 0.04, 0.04, 0.01), "#4a2c19", [0, 0.25, 0.09], w);
    for (const x of [-0.025, 0, 0.025]) b.add(zyl(0.004, 0.004, 1.12, 3), "#fffaf0", [x, 0.8, -0.05], w);
    b.add(zyl(0.02, 0.02, 0.8, 5), "#8a5a34", [0, 0.38, -0.3], [0.45, 0, 0]);
  },
  function glocke(b) {
    for (const s of [-1, 1]) b.add(zyl(0.06, 0.08, 1.7, 8), "#8a5a34", [s * 0.5, 0.85, 0]);
    b.add(kiste(1.25, 0.1, 0.12, 0.02), "#7a4b2a", [0, 1.6, 0]); giebel(b, 1.5, 0.8, 1.68, 0.45, "#3f9a5c", "#2f8a4f");
    b.add(dreh([[0.05, 0.5], [0.16, 0.45], [0.21, 0.22], [0.3, 0.02], [0.27, 0]], 18), "#f0b93a", [0, 1.02, 0], [0, 0, 0], 1, { oben: "#ffd873" }).add(kugel(0.07, 8, 6), "#b8862a", [0, 0.99, 0]).add(zyl(0.012, 0.012, 0.45, 5), "#e8cf9f", [0, 0.76, 0]);
  },
  function hase(b) {
    b.add(kugel(0.24), "#cbb39a", [-0.04, 0.25, 0], [0, 0, 0], [1.2, 1, 0.95]).add(kugel(0.17), "#cbb39a", [0.24, 0.5, 0]).add(kugel(0.08, 8, 6), "#fffaf0", [0.36, 0.45, 0]).add(kugel(0.028, 6, 5), "#e8657a", [0.435, 0.47, 0]).add(kugel(0.1, 8, 6), "#ffffff", [-0.34, 0.28, 0]); auge(b, 0.35, 0.55, 0.08);
    for (const s of [-1, 1]) b.add(kugel(0.07, 9, 7), "#cbb39a", [0.17, 0.82, s * 0.08], [s * 0.12, 0, 0.15], [0.7, 3, 0.9]).add(kugel(0.045, 7, 6), "#f3b8b0", [0.205, 0.82, s * 0.08], [s * 0.12, 0, 0.15], [0.7, 3, 0.8]).add(kugel(0.1, 8, 6), "#bda489", [0.03, 0.06, s * 0.15], [0, 0, 0], [1.7, 0.6, 0.8]);
  },
  function rakete(b) {
    b.add(dreh([[0.16, 0.35], [0.31, 0.6], [0.34, 1.05], [0.27, 1.5], [0, 1.5]], 20), "#f4f6fa").add(dreh([[0.275, 0], [0.18, 0.28], [0, 0.5]], 20), "#e0402f", [0, 1.48, 0]).add(zyl(0.17, 0.13, 0.12, 14), "#5b6470", [0, 0.32, 0]).add(ring(0.31, 0.035), "#e0402f", [0, 0.68, 0], [PI / 2, 0, 0]).add(zyl(0.13, 0.13, 0.05, 16), "", [0, 1.12, 0.32], [PI / 2, 0, 0], 1, { hell: true }).add(ring(0.13, 0.035), "#3f74b0", [0, 1.12, 0.34]);
    for (let i = 0; i < 3; i++) { const a = PI / 2 + i * 2 * PI / 3 + PI / 3; b.add(platte([[0, 0.25], [0, 0.75], [0.36, 0.0], [0.32, -0.3]], 0.06), "#e0402f", [Math.cos(a) * 0.23, 0.32, Math.sin(a) * 0.23], [0, -a, 0]); }
  },
  function baum(b) {
    b.add(rohr([[0, 0, 0], [0.05, 0.6, 0], [0, 1.2, 0]], 0.15, 8, 8), "#8a5a37").add(zyl(0.15, 0.24, 0.2, 10), "#8a5a37", [0, 0.08, 0]);
    [[0, 1.75, 0, 0.75], [0.55, 1.5, 0.12, 0.52], [-0.55, 1.5, 0.12, 0.52], [0.05, 1.45, 0.52, 0.5], [0, 1.5, -0.5, 0.5], [0.05, 2.25, 0, 0.5]].forEach(p => b.add(kugel(p[3], 13, 9), "#f0a5bd", [p[0], p[1], p[2]], [0, 0, 0], 1, { oben: "#ffdfe9" }));
    for (let i = 0; i < 12; i++) { const a = i * 2.4; b.add(kugel(0.07, 6, 5), "#fffaf0", [Math.cos(a) * 0.62, 1.55 + (i % 5) * 0.12, Math.sin(a) * 0.62 + 0.12]); }
  },
  function ziege(b) {
    const k = tier(b, { fell: "#f2ede2", fuss: "#a89b8a", lang: 0.35, bein: 0.27, dick: 0.22, schnauze: "#e2d3c0" });
    for (const s of [-1, 1]) b.add(rohr([[k.kx, k.ky + 0.14, s * 0.07], [k.kx - 0.06, k.ky + 0.32, s * 0.1], [k.kx - 0.2, k.ky + 0.38, s * 0.12]], 0.03, 6), "#8a7560").add(kugel(0.07, 7, 5), "#e2d3c0", [k.kx - 0.02, k.ky + 0.05, s * 0.2], [0, 0, 0], [0.7, 0.5, 1.4]);
    b.add(kegel(0.05, 0.16, 6), "#fffaf0", [k.kx + 0.13, k.ky - 0.2, 0], [PI, 0, 0]).add(kegel(0.05, 0.15, 6), "#f2ede2", [-0.33, 0.55, 0], [0, 0, 0.7]);
  },
  function trompete(b) {
    const g = "#f3c04a"; b.add(kiste(0.5, 0.42, 0.34, 0.05), "#a56d3c", [0, 0.2, 0]).add(kiste(0.54, 0.07, 0.38, 0.03), "#c99b62", [0, 0.42, 0]);
    b.add(rohr([[-0.52, 0.62, 0], [0.1, 0.66, 0], [0.3, 0.68, 0]], 0.03, 8), g).add(dreh([[0.035, 0], [0.05, 0.15], [0.12, 0.28], [0.22, 0.36]], 16), g, [0.28, 0.68, 0], [0, 0, -PI / 2 + 0.05]).add(rohr([[-0.3, 0.63, 0.03], [-0.36, 0.52, 0.04], [0, 0.5, 0.04], [0.14, 0.57, 0.04], [0.05, 0.66, 0.02]], 0.026, 12), "#e0a92f").add(kugel(0.045, 7, 5), g, [-0.53, 0.62, 0]).add(zyl(0.21, 0.21, 0.01, 16), "#a8781f", [0.6, 0.695, 0], [0, 0, -PI / 2 + 0.05]);
    for (const x of [-0.16, -0.07, 0.02]) b.add(zyl(0.028, 0.028, 0.2, 7), "#fff0c0", [x, 0.7, 0.02]);
  },
  function fuchs(b) {
    const k = tier(b, { fell: "#e07a34", bauch: "#fff1dc", fuss: "#5b3a2a", lang: 0.35, bein: 0.2, dick: 0.21, schnauze: "#fff1dc" });
    for (const s of [-1, 1]) b.add(kegel(0.08, 0.2, 5), "#e07a34", [k.kx - 0.02, k.ky + 0.2, s * 0.11]).add(kegel(0.04, 0.12, 5), "#5b3a2a", [k.kx - 0.02, k.ky + 0.25, s * 0.11]);
    b.add(kugel(0.14), "#e07a34", [-0.48, 0.42, 0], [0, 0, -0.6], [1.9, 0.95, 0.95]).add(kugel(0.1), "#fffaf0", [-0.7, 0.56, 0], [0, 0, -0.6], [1.3, 0.9, 0.9]);
  },
  function kuchen(b) {
    b.add(zyl(0.55, 0.55, 0.07, 18), "#c99b62", [0, 0.55, 0]).add(zyl(0.08, 0.12, 0.52, 8), "#8a5a34", [0, 0.27, 0]).add(zyl(0.36, 0.36, 0.26, 20), "#f6c9d4", [0, 0.72, 0]).add(zyl(0.24, 0.24, 0.2, 18), "#fff1dc", [0, 0.95, 0]).add(ring(0.36, 0.045, PI * 2, 22), "#fffaf0", [0, 0.85, 0], [PI / 2, 0, 0]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; b.add(kugel(0.055, 7, 5), "#d8303f", [Math.cos(a) * 0.3, 0.89, Math.sin(a) * 0.3]); }
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.5, x = Math.cos(a) * 0.12, z = Math.sin(a) * 0.12; b.add(zyl(0.02, 0.02, 0.17, 6), ["#5fb4dc", "#ffd45e", "#a3d86a", "#b58ae0"][i], [x, 1.13, z]).add(kugel(0.032, 6, 5), "", [x, 1.25, z], [0, 0, 0], [1, 1.6, 1], { hell: true }); }
  },
  function krone(b) {
    b.add(zyl(0.3, 0.36, 0.5, 14), "#cbc5b8", [0, 0.25, 0]).add(zyl(0.36, 0.36, 0.07, 14), "#b9b3a8", [0, 0.52, 0]).add(kugel(0.28, 12, 8), "#b5384a", [0, 0.6, 0], [0, 0, 0], [1.1, 0.45, 1.1]).add(zyl(0.27, 0.24, 0.16, 20), "#f6c23e", [0, 0.78, 0]);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI + PI / 2, x = Math.cos(a) * 0.26, z = Math.sin(a) * 0.26; b.add(kegel(0.09, 0.24, 5), "#ffd45e", [x, 0.95, z]).add(kugel(0.045, 7, 5), "#fff0b0", [x, 1.08, z]).add(kugel(0.04, 7, 5), ["#e0402f", "#4fa3dc", "#6fc05a"][i % 3], [x * 1.03, 0.78, z * 1.03]); }
  },
  function eule(b) {
    b.add(kugel(0.25), "#9a7350", [0, 0.3, 0], [0, 0, 0], [1, 1.2, 0.95]).add(kugel(0.19), "#ead2ae", [0, 0.24, 0.1], [0, 0, 0], [0.9, 1.1, 0.8]);
    for (const s of [-1, 1]) b.add(kugel(0.11, 10, 8), "#fffaf0", [s * 0.1, 0.45, 0.17], [0, 0, 0], [1, 1, 0.6]).add(kugel(0.055, 8, 6), "#2a2620", [s * 0.09, 0.45, 0.235]).add(kegel(0.06, 0.15, 5), "#7a5638", [s * 0.14, 0.63, 0.04], [0, 0, -s * 0.3]).add(kugel(0.17, 9, 7), "#7a5638", [s * 0.22, 0.28, -0.02], [0, 0, s * 0.15], [0.4, 1.2, 0.8]).add(kugel(0.05, 6, 4), "#f0a62e", [s * 0.08, 0.02, 0.12], [0, 0, 0], [1, 0.6, 1.4]);
    b.add(kegel(0.045, 0.1, 6), "#f0a62e", [0, 0.38, 0.27], [PI * 0.8, 0, 0]);
  },
  function biene(b) {
    b.add(kugel(0.2), "#ffc93c", [0, 0, 0], [0, 0, 0], [1.25, 0.95, 0.95]);
    for (const x of [-0.13, 0.01]) b.add(ring(0.183 - Math.abs(x) * 0.16, 0.032, PI * 2, 18), "#3a2c20", [x, 0, 0], [0, PI / 2, 0]);
    b.add(kugel(0.12, 10, 8), "#3a2c20", [0.27, 0.03, 0]).add(kegel(0.035, 0.1, 5), "#3a2c20", [-0.29, 0, 0], [0, 0, PI / 2]);
    for (const s of [-1, 1]) b.add(kugel(0.03, 6, 5), "#fffaf0", [0.36, 0.07, s * 0.055]).add(rohr([[0.3, 0.12, s * 0.04], [0.36, 0.22, s * 0.07]], 0.01, 3, 4), "#3a2c20");
  }
];
export function schmuck(i, zeichen) {
  if (!SCHMUCK[i]) return bildkarte(zeichen);
  const b = neu(); SCHMUCK[i](b); return b.netz();
}
export function fluegel(c) {
  const G = new T.Group(), m = new T.MeshLambertMaterial({ color: c, side: T.DoubleSide });
  for (const s of [-1, 1]) {
    const g = new T.CircleGeometry(0.2, 12); g.translate(0.17, 0.04, 0); g.scale(1, 1.15, 1);
    const w = new T.Group(), f = new T.Mesh(g, m), k = new T.Mesh(new T.CircleGeometry(0.12, 10), m);
    f.rotation.x = k.rotation.x = -PI / 2; k.position.set(0.12, 0, 0.18); w.add(f, k); w.scale.x = s; G.add(w);
  }
  G.userData.schlag = true;
  return G;
}
