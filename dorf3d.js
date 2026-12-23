// Das Wichteldorf in 3D: baut die Szene aus dem Spielstand auf und bewegt sie.
// index.html lädt diese Datei nur, wenn das Gerät 3D (WebGL 2) kann. Sonst bleibt das gezeichnete Dorf.
import * as T from "./three/three.module.min.js";
import * as M from "./modelle3d.js";
import { WEGE, WASSER, boden, hoch, pflanzen, route, wasser, wuerfel } from "./landschaft3d.js";

const PI = Math.PI, BREIT = 64;

/* ---------- Plätze im Dorf ---------- */
// x, z, Drehung, Größe, r: Bodenschatten, steh: hier steht, wer dort arbeitet
const HAUS = [
  { x: 0, z: -0.4, dreh: 0.28, gross: 1.22, r: 1.9, steh: [-0.35, 2.35], hoch: 2.95, geruest: [3, 2.7, 1.9] },
  { x: 6, z: -0.3, dreh: -0.38, gross: 1.1, r: 1.75, steh: [5.3, 1.75], hoch: 3.5, geruest: [2.75, 2.4, 2] },
  { x: -5.6, z: -0.9, dreh: 0.42, gross: 1.08, r: 1.65, steh: [-4.75, 1.15], hoch: 2.9, geruest: [2.9, 2.7, 2] }
];
const BEETE = [
  { x: -2.35, z: -1.5, dreh: 1.45, farben: ["#f0698a", "#fffaf0"] },
  { x: 7.95, z: -1.1, dreh: 1.2, farben: ["#ffd45e", "#e8a83a", "#fffaf0"] },
  { x: -7.35, z: 0.55, dreh: 0.9, farben: ["#7fb4f0", "#fffaf0"] }
];
const ORT = [
  { x: -6.75, z: -5.9, dreh: 0.12, gross: 1.15, r: 1.4, geruest: [2.5, 2.2, 1.7], schild: [-7.55, 1.9, 0.2, "Buchstaben", "#7b4fb5", 2.05], licht: [-6.4, -4.4] },
  { x: -2.1, z: -9.4, dreh: 0.2, gross: 1.25, r: 1.2, geruest: [2.4, 2.4, 2.4], schild: [-3.9, -6.1, 0.12, "Silben", "#c25e14", 1.5], licht: [-1.8, -7.9] },
  { x: 7.9, z: -7.6, dreh: -0.35, gross: 1.12, r: 1.5, geruest: [2.3, 2, 1.5], schild: [4.1, -5.4, -0.1, "Wörter", "#2f8a4f", 1.5], licht: [7.5, -6.2] },
  { x: 11.1, z: -2.6, dreh: -0.4, gross: 1.15, r: 1.25, geruest: [2.6, 2.5, 1.9], schild: [9.1, 0.75, -0.15, "Sätze", "#2f6fb2", 1.4], licht: [10.6, -1.1] }
];
// Gleiche Reihenfolge wie dorfSchmuck in dorf.js: x, z, Drehung, Größe, Höhe über dem Boden
const SCHMUCK = [
  [-2.35, 0.75, 0.2, 1.15], [2.3, 1.15, 0, 1], [-2.1, 4.55, 2.8, 1], [4.05, 1.1, 0, 1.1], [1.75, 5.0, -0.5, 1], [3.05, 4.85, -2.5, 1],
  [-6.3, -10.6, 0.05, 1.2], [-6.3, 5.0, -0.9, 1], [-4.45, 3.4, 0, 1], [9.4, -5.0, -0.8, 1.1], [8.5, -1.75, -0.25, 0.95], [-3.6, -0.75, 0, 1],
  [1.0, 4.4, -0.7, 0.95], [4.2, -0.35, 0, 1.05], [-1.35, 4.0, 0, 0.95], [9.4, 3.4, -0.5, 1.1], [-7.5, 3.0, 0.5, 1], [6.0, -0.3, -0.9, 1.1, 3.78],
  [4.35, 3.95, 0.3, 1.1], [9.75, -0.65, 0, 1], [-1.95, 1.85, -0.6, 1.1], [-3.3, 4.15, 0.4, 0.95], [5.95, 3.5, -0.5, 1.05], [-4.4, -6.6, 0, 1, 1.35],
  [-5.95, 2.6, 0.3, 1], [-0.4, -6.7, -0.5, 1.1], [-3.95, 0.4, 0.2, 0.95], [-1.35, -5.2, 0.15, 1.05], [0.95, -7.5, -0.6, 1.15], [8.45, -4.3, 0.15, 1.05],
  [2.2, -4.7, 0, 1.05], [1.75, -8.7, -0.7, 1.1], [5.0, 3.35, 0.2, 1], [5.55, -6.9, -2.6, 1.15], [0.85, 3.3, 0, 0.85], [-0.75, 3.15, 0, 0.9],
  [-5.35, -0.75, 0.25, 1.1, 2.95], [0.6, -5.9, 0, 0.95, 1.2]
];
const ERSATZ = [[-8.3, 7.4], [3.4, 8.2], [6.4, 8.4], [-4, 8.2], [1.6, 8.6]];   // für Geschenke ohne eigenen Platz
const SEE = { 7: WASSER + 0.03, 15: WASSER + 0.06 };                              // Frosch und Ente schwimmen
const FLIEGT = { 23: "#b58ae0", 37: "#eef6ff" };
const TIERE = [2, 4, 5, 7, 9, 12, 15, 17, 20, 22, 25, 28, 31, 33, 36];
const BAUPLATZ = [3.6, -1.9];
const LAGER = { x: -4.35, z: -3.35 };
const BRUNNEN = [2.35, 3.55], LATERNEN = [[-1.5, 1.55], [3.75, 1.95]];

const ZEIT = {
  tag: { nebel: "#d6ecf5", sonne: "#fff0d2", kraft: 2.5, von: [-13, 20, 10], himmel: "#dff1ff", grund: "#a3bd77", rund: 1.55, glut: 0.45, wasser: ["#4fb0da", "#86d6ec", "#ffffff"] },
  morgen: { nebel: "#fbe3d3", sonne: "#ffd3a6", kraft: 2.3, von: [16, 14, 9], himmel: "#ffeadf", grund: "#a3b577", rund: 1.45, glut: 0.7, wasser: ["#6aaed2", "#f3cdb8", "#fff6ee"] },
  abend: { nebel: "#e9b592", sonne: "#ff9d58", kraft: 2.2, von: [-17, 11, 8], himmel: "#c9b4e0", grund: "#8f8a64", rund: 1.25, glut: 1.1, wasser: ["#5a86bd", "#f0b088", "#ffe9d2"], laternen: 1 },
  nacht: { nebel: "#1d2b55", sonne: "#8fa8ff", kraft: 0.95, von: [-13, 20, 10], himmel: "#5b70c4", grund: "#22334a", rund: 1.15, glut: 1.6, wasser: ["#28458c", "#4668b8", "#c6d6ff"], laternen: 1, nacht: 1 }
};

const klemme = (x, a, b) => Math.min(b, Math.max(a, x));
const weich = t => t * t * (3 - 2 * t);
const federn = t => t >= 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 9);   // schwingt kurz über
function winkelZu(a, b, k) { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * k; }
function bodenHoehe(x, z) {
  const h = hoch(x, z), t = (z - 6.3) / 1.6;   // über die Brücke steigen
  return Math.abs(x + 0.45) < 0.9 && Math.abs(t) < 1 ? Math.max(h, 0.67 - 0.42 * t * t) : h;
}
function weg(o) { o.parent && o.parent.remove(o); o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.map) { m.material.map.dispose(); m.material.dispose(); } }); }

/* ---------- Laufende Wichtel ---------- */
class Laeufer {
  constructor(szene, wer, fleck) {
    Object.assign(this, M.wichtel(wer));
    this.wer = wer; this.pfad = null; this.zeit = Math.random() * 9; this.blick = 0; this.warte = 1 + Math.random() * 4; this.sprung = 0; this.winkt = 0; this.haemmert = 0;
    this.schatten = new T.Mesh(fleck.geometry, fleck.material); this.schatten.renderOrder = 1;
    this.figur.add(this.schatten); this.schatten.position.y = 0.03;
    szene.add(this.figur);
    this.hammer = M.hammer(); this.hammer.position.set(0.08, -0.2, 0.17); this.hammer.visible = false; this.arm.add(this.hammer);
  }
  setz(x, z, blick = 0) { this.x = x; this.z = z; this.blick = this.soll = blick; this.pfad = null; this.stell(0); }
  geh(nach, tempo, danach) {
    const p = route([this.x, this.z], nach);
    this.pfad = p; this.nr = 1; this.tempo = tempo; this.danach = danach; this.haemmert = 0;
  }
  trag(art) { this.last.children.slice().forEach(weg); if (art) this.last.add(M.lastModell(art)); }
  stell() { this.figur.position.set(this.x, bodenHoehe(this.x, this.z), this.z); this.figur.rotation.y = this.blick; }
  lauf(dt) {
    this.zeit += dt;
    let geht = false;
    if (this.pfad) {
      let rest = this.tempo * dt; geht = true;
      while (rest > 0 && this.pfad) {
        const q = this.pfad[this.nr], dx = q[0] - this.x, dz = q[1] - this.z, d = Math.hypot(dx, dz);
        if (d > 0.02) this.soll = Math.atan2(dx, dz);
        if (d <= rest) { this.x = q[0]; this.z = q[1]; rest -= d; if (++this.nr >= this.pfad.length) { this.pfad = null; const f = this.danach; this.danach = null; if (f) f(); } }
        else { this.x += dx / d * rest; this.z += dz / d * rest; rest = 0; }
      }
    }
    this.blick = winkelZu(this.blick, this.soll, 1 - Math.exp(-9 * dt));
    this.stell();
    const t = this.zeit, i = this.innen;
    this.sprung = Math.max(0, this.sprung - dt); this.winkt = Math.max(0, this.winkt - dt); this.haemmert = Math.max(0, this.haemmert - dt);
    const s = geht ? t * 5.2 * Math.max(1, this.tempo * 0.6) : 0;
    i.position.y = geht ? Math.abs(Math.sin(s)) * 0.07 : this.sprung ? Math.abs(Math.sin(this.sprung * 7)) * 0.38 : 0;
    i.rotation.z = geht ? Math.sin(s) * 0.09 : 0;
    const atem = 1 + Math.sin(t * 2.2) * 0.012; i.scale.set(1.3, 1.3 * atem, 1.3);
    this.hammer.visible = this.haemmert > 0;
    this.arm.rotation.set(this.haemmert ? -1.9 + Math.sin(t * 9) * 0.55 : 0, 0, this.winkt || this.sprung ? 2.3 + Math.sin(t * 10) * 0.3 : geht && !this.last.children.length ? Math.sin(s) * 0.25 : 0);
  }
}

/* ---------- Das Dorf ---------- */
export class Dorf3D {
  constructor(o) {
    this.schmuckDaten = o.schmuck || []; this.beiTipp = o.beiTipp || (() => {}); this.beiKamera = o.beiKamera || (() => {});
    this.ruhig = !!o.ruhig; this.alle = 11 + this.schmuckDaten.length;
    const c = this.canvas = document.createElement("canvas"); c.className = "dorf3d-bild"; c.setAttribute("aria-hidden", "true");
    const r = this.r = new T.WebGLRenderer({ canvas: c, antialias: true, powerPreference: "low-power" });
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
    this.fein = Math.min(2, window.devicePixelRatio || 1); r.setPixelRatio(this.fein);
    this.s = new T.Scene(); this.s.fog = new T.Fog("#d6ecf5", 60, 92);
    this.cam = new T.PerspectiveCamera(20, 1, 4, 160);
    this.k = { x: 0, y: 0, z: 0, d: 60, e: 0.55, a: 0 }; this.kZiel = { ...this.k };
    this.stueck = {}; this.wert = {}; this.poppt = []; this.belegt = []; this.uhr = 0; this.anteil = 0; this.modus = ""; this.schub = { x: 0, z: 0, zoom: 1 };
    this.g = 0; this.orte = [[0, 1], [0, 1], [0, 1], [0, 1]]; this.zeit = ""; this.baut = false;
    this.grundwelt(); this.leute(); this.bedienung();
    this.takt = this.takt.bind(this); this.letzte = 0; this.traege = 0; this.bilder = 0;
    c.addEventListener("webglcontextlost", e => e.preventDefault());
    c.addEventListener("webglcontextrestored", () => { this.schattenNeu = 2; });
    document.addEventListener("visibilitychange", () => { this.letzte = 0; });
    requestAnimationFrame(this.takt);
  }

  /* ---------- Aufbau ---------- */
  grundwelt() {
    const s = this.s;
    this.sonne = new T.DirectionalLight("#fff", 1); this.sonne.castShadow = true;
    const sh = this.sonne.shadow; sh.mapSize.set(2048, 2048); Object.assign(sh.camera, { left: -21, right: 21, top: 19, bottom: -19, near: 1, far: 70 }); sh.bias = -0.0006; sh.normalBias = 0.04; sh.radius = 3;
    s.add(this.sonne, this.sonne.target); this.sonne.target.position.set(0, 0, -2);
    this.himmel = new T.HemisphereLight("#fff", "#fff", 1); s.add(this.himmel);
    this.lampen = [[0.6, 1.3, 1.9, 9], [5.4, 1.2, 1.6, 9], [-4.9, 1.2, 1, 9], [1, 1.5, 3.4, 6]].map(p => { const l = new T.PointLight("#ffb54a", p[3], 6, 1.7); l.position.set(p[0], hoch(p[0], p[2]) + p[1], p[2]); l.visible = false; s.add(l); return l; });
    // Alle Plätze freihalten, damit später nichts in einem Baum steht
    const frei = [];
    HAUS.concat(ORT).forEach(p => frei.push([p.x, p.z, p.r * p.gross]));
    ORT.forEach(p => frei.push([p.schild[0], p.schild[1], 0.7]));
    SCHMUCK.forEach((p, i) => { if (i !== 6 && !p[4]) frei.push([p[0], p[1], i === 30 || i === 10 || i === 29 ? 1.05 : 0.7]); });
    BEETE.forEach(p => frei.push([p.x, p.z, 0.9]));
    ERSATZ.forEach(p => frei.push([p[0], p[1], 0.7]));
    frei.push([-9.1, -10.6, 0.9], [-3.6, -10.9, 0.5], [...BRUNNEN, 0.8], [LAGER.x, LAGER.z, 1.1], [...BAUPLATZ, 0.9], ...LATERNEN.map(p => [...p, 0.3]));
    this.erde = boden(BREIT); s.add(this.erde);
    this.see = wasser(BREIT); s.add(this.see);
    const pf = pflanzen(frei, BREIT); s.add(pf.gruppe); this.baumSchatten = pf.schatten;
    const fest = (o, x, z, ry = 0, g = 1, y) => { o.position.set(x, y === undefined ? hoch(x, z) : y, z); o.rotation.y = ry; o.scale.setScalar(g); s.add(o); return o; };
    fest(M.brunnen(), ...BRUNNEN, 0.4, 0.95); fest(M.bruecke(), -0.45, 6.3, 0.1, 1, 0.12);
    LATERNEN.forEach(p => fest(M.laterne(), ...p));
    ORT.forEach(o => { const q = o.schild; fest(M.schild(q[3], q[4], q[5]), q[0], q[1], q[2]); });
    [["A", "#c9382a", -8.65, -2.5], ["B", "#2f6fb2", -9.35, -0.9], ["C", "#2f8a4f", -9.7, 0.75]].forEach(b => fest(M.buchstabenstein(b[0], b[1]), b[2], b[3], 0, 1.12, -0.18));
    s.add(M.zaun([[-5.6, -6.6], [-5.2, -7.6], [-4.7, -8.6]], hoch), M.zaun([[1.4, -6.5], [1.9, -7.6], [2.5, -8.5]], hoch));
    this.festSchatten = this.baumSchatten.concat([[...BRUNNEN, 0.7], ...LATERNEN.map(p => [...p, 0.25])]);
    // Boot, Wolken, Rauch, Leuchtkäfer, Falter
    this.boot = fest(M.boot(), 12.3, 2.9, 0.5, 1, WASSER);
    const wm = new T.MeshLambertMaterial({ color: "#fff", emissive: "#cfe2f2", emissiveIntensity: 0.3, transparent: true, opacity: 0.94 }), wg = M.wolke();
    this.wolken = [[-13, 7.4, -15, 1], [15, 7.8, -16, 1.1], [3, 8.6, -20, 0.9]].map(p => { const m = new T.Mesh(wg, wm); m.position.set(p[0], p[1], p[2]); m.scale.setScalar(p[3]); m.userData.x = p[0]; s.add(m); return m; });
    const rg = M.kugel(1, 10, 8); this.rauchStoff = new T.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: 0.4, depthWrite: false });
    this.rauch = [HAUS[0], HAUS[1]].map((h, i) => {
      const G = new T.Group(), v = new T.Vector3(...(i ? [-0.72, 2.65, -0.4] : [0.85, 3, -0.55])).multiplyScalar(h.gross).applyAxisAngle(new T.Vector3(0, 1, 0), h.dreh);
      G.position.set(h.x + v.x, hoch(h.x, h.z) + v.y, h.z + v.z); for (let k = 0; k < 5; k++) G.add(new T.Mesh(rg, this.rauchStoff)); G.visible = false; s.add(G); return G;
    });
    const R = wuerfel(99); this.kaefer = new T.InstancedMesh(new T.SphereGeometry(0.05, 6, 4), new T.MeshBasicMaterial({ color: "#f6ff9a" }), 44); this.kaefer.frustumCulled = false; s.add(this.kaefer);
    this.kaeferOrt = Array.from({ length: 44 }, () => { const x = -12 + R() * 25, z = -9 + R() * 17; return [x, Math.max(0, hoch(x, z)) + 0.4 + R() * 1.1, z, R() * 6]; });
    this.falter = [["#ffb14a", -1.2, -5.8], ["#ff8fb0", 3.2, 2.4], ["#ffd45e", -5.5, 3.6]].map((f, i) => { const m = M.fluegel(f[0]); m.scale.setScalar(0.62); m.userData.um = [f[1], f[2], i * 2]; s.add(m); return m; });
    // Lichtflecken am Boden bei Nacht
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
    const verlauf = (farben) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); farben.forEach(f => g.addColorStop(f[0], f[1])); x.clearRect(0, 0, 64, 64); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const k = document.createElement("canvas"); k.width = k.height = 64; k.getContext("2d").drawImage(c, 0, 0); return new T.CanvasTexture(k); };
    const glanz = new T.MeshBasicMaterial({ map: verlauf([[0, "rgba(255,180,80,.6)"], [0.5, "rgba(255,160,60,.22)"], [1, "rgba(255,150,50,0)"]]), transparent: true, blending: T.AdditiveBlending, depthWrite: false });
    const fg = new T.PlaneGeometry(1, 1); fg.rotateX(-PI / 2);
    this.schein = ORT.map(o => { const m = new T.Mesh(fg, glanz); m.scale.setScalar(4.4); m.position.set(o.licht[0], hoch(...o.licht) + 0.12, o.licht[1]); m.rotation.x = (hoch(o.licht[0], o.licht[1] + 1) - hoch(o.licht[0], o.licht[1] - 1)) / -2; m.visible = false; s.add(m); return m; })
      .concat(LATERNEN.map(p => { const m = new T.Mesh(fg, glanz); m.scale.setScalar(3); m.position.set(p[0] + 0.25, hoch(...p) + 0.08, p[1]); m.visible = false; s.add(m); return m; }));
    const fleck = new T.PlaneGeometry(1.05, 1.05); fleck.rotateX(-PI / 2);
    this.fleck = new T.Mesh(fleck, new T.MeshBasicMaterial({ map: verlauf([[0, "rgba(20,40,20,.55)"], [0.45, "rgba(20,40,20,.35)"], [1, "rgba(20,40,20,0)"]]), transparent: true, depthWrite: false }));
    // Konfetti und Staub
    this.konfetti = new T.InstancedMesh(new T.PlaneGeometry(0.17, 0.11), new T.MeshBasicMaterial({ side: T.DoubleSide }), 90); this.konfetti.frustumCulled = false; this.teile = [];
    for (let i = 0; i < 90; i++) { this.konfetti.setColorAt(i, new T.Color(["#e8574a", "#ffd45e", "#5fb4dc", "#6fc05a", "#b58ae0", "#f0698a"][i % 6])); this.teile.push({ t: 9 }); }
    s.add(this.konfetti);
    this.staub = Array.from({ length: 10 }, () => { const m = new T.Mesh(rg, new T.MeshBasicMaterial({ color: "#efe0bd", transparent: true, depthWrite: false })); m.visible = false; m.userData.t = 9; s.add(m); return m; });
  }
  leute() {
    const neu = wer => new Laeufer(this.s, wer, this.fleck);
    this.bewohner = [neu("wido"), neu("mina"), neu("fino")]; this.helfer = [neu("bo"), neu("lu"), neu("ida")];
    this.runden = [[[1.2, 2.15], [-0.6, 2.7], [1.6, 2.7], [0.2, 5]], [[4.75, 2.35], [6.4, 1.75], [3.2, 2.6], [8, 0.6]], [[-4.25, 1.35], [-3.2, 2.7], [-5, 2.3], [-3, 0.6]]];
    this.bewohner.forEach((w, i) => { w.setz(...this.runden[i][0], [0.15, -0.35, 0.45][i]); w.ort = 0; w.figur.visible = i === 0; });
    this.helfer.forEach((w, i) => w.setz(-2.9 + i * 0.5, -1.5 - i * 0.6, 0));
  }

  /* ---------- Spielstand zeigen ---------- */
  // g: Zahl der Geschenke, orte: je Ort [geschaffte Stufen, alle Stufen]
  stand(g, orte, zeit) {
    this.g = g; this.orte = orte;
    if (zeit !== this.zeit) this.licht(zeit);
    this.szeneBauen();
  }
  licht(zeit) {
    const z = ZEIT[zeit] || ZEIT.tag; this.zeit = zeit; this.z = z;
    this.s.background = new T.Color(z.nebel); this.s.fog.color.set(z.nebel);
    this.sonne.color.set(z.sonne); this.sonne.intensity = z.kraft; this.sonne.position.set(...z.von);
    this.himmel.color.set(z.himmel); this.himmel.groundColor.set(z.grund); this.himmel.intensity = z.rund;
    M.licht.emissiveIntensity = z.glut;
    const u = this.see.material.uniforms; u.a.value.set(z.wasser[0]); u.b.value.set(z.wasser[1]); u.w.value.set(z.wasser[2]);
    this.wolken.forEach(w => { w.visible = !z.nacht; }); this.falter.forEach(f => { f.visible = !z.nacht; }); this.kaefer.visible = !!z.nacht;
    this.rauchStoff.color.set(z.nacht ? "#8fa0cc" : "#ffffff");
    this.lichter(); this.schattenNeu = 2;
  }
  lichter() {
    const an = !!(this.z && this.z.laternen);
    [this.g >= 3, this.g >= 6, this.g >= 9, true].forEach((x, i) => { this.lampen[i].visible = an && x; this.lampen[i].intensity = (i < 3 ? 9 : 6) * (this.z.nacht ? 1 : 0.55); });
    this.schein.forEach((m, i) => { m.visible = an && (i > 3 || this.ortFertig(i)); });
  }
  ortZiel(i) { return Math.max(1, Math.ceil(this.orte[i][1] * 0.6)); }
  ortFertig(i) { return this.orte[i][0] >= this.ortZiel(i); }
  // Baut ein Stück neu, wenn sich sein Zustand geändert hat
  teil(name, wert, bauen, p, tippen) {
    if (this.wert[name] === wert) return this.stueck[name];
    const alt = this.stueck[name]; if (alt) weg(alt);
    this.wert[name] = wert; delete this.stueck[name]; this.neuerBoden = true; this.schattenNeu = 2;
    if (wert === "") return null;
    const o = bauen();
    o.position.set(p.x, p.y === undefined ? hoch(p.x, p.z) : p.y, p.z); o.rotation.y = p.dreh || 0; o.scale.setScalar(p.gross || 1);
    o.userData.gross = p.gross || 1; o.userData.r = p.r || 0; o.userData.tipp = tippen; o.userData.y = o.position.y;
    this.s.add(o); this.stueck[name] = o; return o;
  }
  platz(i) {
    const p = SCHMUCK[i] || [...ERSATZ[(i - SCHMUCK.length + 500) % ERSATZ.length], 0, 1];
    return { x: p[0], z: p[1], dreh: p[2], gross: p[3], y: SEE[i] !== undefined ? SEE[i] : hoch(p[0], p[1]) + (p[4] || 0), r: p[4] || i === 6 || SEE[i] !== undefined ? 0 : 0.55 * p[3] };
  }
  // Wo gerade gebaut wird. art: haus, kiste oder lager
  baustelle() {
    const z = this.g + 1;
    if (!this.baut || z > this.alle) return { art: "lager", x: LAGER.x, z: LAGER.z, steh: [-3.35, -2.9] };
    const h = { 1: 0, 2: 0, 3: 0, 6: 1, 9: 2 }[z];
    if (h !== undefined) return { art: "haus", nr: h, x: HAUS[h].x, z: HAUS[h].z, steh: HAUS[h].steh };
    if (z <= 11) { const b = HAUS[z < 6 ? 0 : z < 9 ? 1 : 2], x = b.steh[0] + (z < 6 ? -1.15 : z < 9 ? 1.3 : -1.2), y = b.steh[1] + (z < 6 ? 0.45 : z < 9 ? -0.15 : 0.65); return { art: "kiste", x, z: y, steh: [x + 1.15, y + 0.2] }; }
    const p = SCHMUCK[z - 12] || ERSATZ[(z - 12 - SCHMUCK.length + 500) % ERSATZ.length];
    // Was hinter Häusern, im Wasser oder in der Luft landet, wird auf dem freien Fleck zwischen Wido und Mina gebaut
    const am = p[1] < -2 || p[4] || SEE[z - 12] !== undefined ? BAUPLATZ : p;
    return { art: "kiste", x: am[0], z: am[1], steh: [am[0] + (am === BAUPLATZ ? -0.5 : 1.1), am[1] + (am === BAUPLATZ ? 1.15 : 0.3)] };
  }
  szeneBauen() {
    const g = this.g, f = this.baut ? this.anteil : 0, B = this.baustelle(), sechstel = Math.round(f * 6);
    // Widos Haus: Wände, Dach, Licht
    const wh = g >= 2 ? 99 : g === 1 ? 1.37 + f * 1.75 : 0.1 + f * 1.28, lampen = g >= 3 ? 6 : g === 2 ? sechstel : 0;
    this.teil("wido", wh.toFixed(2) + "/" + lampen + (g >= 3), () => M.hausWido(wh, lampen, g >= 3), HAUS[0], g >= 3 ? { art: "haus", nr: 0 } : { art: "wichtel", nr: 0 });
    this.teil("wido-geruest", g < 2 ? 1 : "", () => M.geruest(...HAUS[0].geruest), HAUS[0]);
    [["mina", 5, M.hausMina], ["fino", 8, M.hausFino]].forEach((h, k) => {
      const da = g > h[1], jetzt = g === h[1], hoehe = da ? 99 : 0.12 + f * 3.4, p = HAUS[k + 1];
      this.teil(h[0], da || jetzt ? hoehe.toFixed(2) : "", () => h[2](hoehe), p, da ? { art: "haus", nr: k + 1 } : null);
      this.teil(h[0] + "-geruest", jetzt ? 1 : "", () => M.geruest(...p.geruest), p);
      this.teil(h[0] + "-frei", g < h[1] ? 1 : "", () => M.schild("Noch frei", "#8a5a34", 1.7), { x: p.x, z: p.z + 0.6, dreh: p.dreh, r: 0.4 });
      this.bewohner[k + 1].figur.visible = da;
    });
    BEETE.forEach((b, i) => { const n = klemme(g - 3 - i * 3, 0, 2); this.teil("beet" + i, n || "", () => M.beet(n, b.farben), { ...b, r: 0.5 }); });
    // Die vier Orte wachsen mit jeder geschafften Stufe
    ORT.forEach((o, i) => {
      const n = this.orte[i][0], ziel = this.ortZiel(i), fertig = n >= ziel, H = M.ORTSHAUS[i], h = fertig ? 99 : H.hoch * (0.12 + 0.72 * n / ziel);
      this.teil("ort" + i, n ? h.toFixed(2) : "", () => H.bau(h), o, { art: "ort", nr: i });
      this.teil("ort" + i + "-geruest", n && !fertig ? 1 : "", () => M.geruest(...o.geruest), o);
    });
    // Geschenke
    for (let i = 0; i < this.schmuckDaten.length; i++) {
      const da = g >= 12 + i, o = this.teil("schmuck" + i, da ? 1 : "", () => { const m = M.schmuck(i, this.schmuckDaten[i].bild); if (FLIEGT[i]) { const fl = M.fluegel(FLIEGT[i]); if (i === 37) { fl.rotation.y = PI / 2; fl.scale.setScalar(0.8); fl.position.y = 0.14; } m.add(fl); } return m; }, this.platz(i), { art: "schmuck", nr: i });
      if (o) o.userData.nr = i;
    }
    // Überraschungskiste und Holzlager
    this.teil("kiste", B.art === "kiste" ? B.x.toFixed(1) + "/" + B.z.toFixed(1) + "/" + sechstel : "", () => M.ueberraschung(sechstel), { x: B.x, z: B.z, dreh: 0.3, r: 0.75 });
    const holz = 8 + (B.art === "lager" ? Math.round(this.anteil * 12) : 0);
    this.teil("lager", holz, () => M.holzstapel(holz), { x: LAGER.x, z: LAGER.z, dreh: 0.5, r: 0.8 });
    this.rauch[0].visible = g >= 2; this.rauch[1].visible = g >= 6;
    this.lichter();
    if (this.neuerBoden) {
      this.neuerBoden = false;
      this.belegt = this.festSchatten.concat(Object.values(this.stueck).filter(o => o.userData.r).map(o => [o.position.x, o.position.z, o.userData.r * (o.userData.r > 1 ? o.userData.gross : 1)]));
      this.erde.userData.schatten(this.belegt);
    }
    this.malNeu = true;
  }

  /* ---------- Ansichten ---------- */
  // start: ganzes Dorf im Hintergrund. bau: Streifen über der Aufgabe. ende: neues Stück in Großaufnahme.
  ansicht(modus, kasten, o = {}) {
    this.modus = modus; this.o = o; this.kasten = kasten;
    if (this.canvas.parentNode !== kasten) kasten.prepend(this.canvas);
    if (this.waechter) this.waechter.disconnect();
    this.waechter = new ResizeObserver(() => this.groesse()); this.waechter.observe(kasten);
    this.schub = { x: 0, z: 0, zoom: 1 }; this.poppt = [];
    this.baut = modus === "start" ? this.g < this.alle : modus === "bau" ? !!o.baut : false;
    this.anteil = 0; this.wartend = []; this.neuNr = 0; this.jubelZeit = 0;
    this.szeneBauen(); this.aufstellen(); this.groesse(); this.k = { ...this.kZiel };
    if (modus === "ende") { this.k.d *= 1.35; this.k.a -= 0.35; }
    this.kameraSetzen(); this.beiKamera(); this.letzte = 0;
  }
  aus() { this.modus = ""; if (this.waechter) this.waechter.disconnect(); }
  aufstellen() {
    const B = this.baustelle(), p = route([LAGER.x + 1, LAGER.z + 0.4], B.steh); let l = 0, i = p.length - 1;
    while (i > 0 && l < 3.4) { l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); i--; }
    this.warteOrt = B.art === "lager" ? [-3.0, 0.2] : p[i];
    this.B = B;
    this.helfer.forEach((w, k) => {
      const q = this.warteOrt, n = this.modus === "start" && k === 1 ? B.steh : [q[0] + (k - 1) * 0.6, q[1] + (k % 2) * 0.5];
      w.trag(null); w.frei = true; w.setz(n[0], n[1], Math.atan2(B.x - n[0], B.z - n[1])); w.warte = k * 1.2; w.haemmert = 0; w.sprung = w.winkt = 0; w.figur.visible = true;
    });
    this.bewohner.forEach((w, k) => { w.ort = 0; w.setz(...this.runden[k][0], [0.15, -0.35, 0.45][k]); w.sprung = 0; });
    // Bewohner nicht im Bauplatz stehen lassen
    this.bewohner.forEach((w, k) => { if (Math.hypot(w.x - B.x, w.z - B.z) < 1.1) { w.ort = 1; w.setz(...this.runden[k][1], 0); } });
  }
  groesse() {
    if (!this.kasten || !this.modus) return;
    const w = Math.max(2, this.kasten.clientWidth), h = Math.max(2, this.kasten.clientHeight);
    this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h;
    const sicht = 2 * Math.tan(this.cam.fov * PI / 360);
    if (this.modus === "start") {
      const f = this.o.frei ? this.o.frei() : { oben: 0, unten: h }, fh = Math.max(120, f.unten - f.oben), hochkant = w < h;
      const breit = w < 500 ? 15.5 : hochkant ? 20.5 : 24.5, e = hochkant ? 0.62 : 0.53;
      const jeEinheit = Math.max(w / (breit * 1.35), Math.min(w / breit, fh / (hochkant ? 13 : 13.3)));
      this.kZiel = { x: w < 500 ? 0 : 0.8, y: 0.9, z: -2.3, d: h / (jeEinheit * sicht), e, a: 0 };
      this.mitte = (f.oben + f.unten) / 2; this.jeEinheit = jeEinheit;
    } else {
      const n = this.neuNr, B = this.B, s = n > 11 ? this.platz(n - 12) : null;
      const z = s ? { x: s.x, z: s.z, y: s.y - hoch(s.x, s.z) } : n ? HAUS[n <= 5 ? 0 : n <= 8 ? 1 : 2] : B, haus = n ? n <= 11 : B.art === "haus";
      let hoehe = haus ? 4.9 : this.modus === "bau" ? 3 : 3.7, mitte = haus ? 1.25 : 0.75, hinten = z.z < -2;
      if (n === 18) { hoehe = 9; mitte = 1.6; } if (n === 23 || n === 41 || n === 42 || n === 22) { hoehe = 4.6; mitte = 1.2; }
      if (this.modus === "ende" && !n) { this.kZiel = { x: 0.4, y: 0.8, z: -0.4, d: Math.max(13 / sicht, 20 / (w / h) / sicht), e: 0.55, a: 0 }; this.mitte = h / 2; this.jeEinheit = 0; }
      else this.kZiel = { x: z.x + (this.modus === "bau" ? 0.5 : 0.2), y: hoch(z.x, z.z) + mitte + (z.y || 0) * 0.8, z: z.z + 0.3, d: Math.max(hoehe / sicht, (this.modus === "ende" ? hoehe * 1.05 : 6.5) / (w / h) / sicht), e: hinten ? 0.78 : 0.44, a: this.modus === "ende" ? 0.12 : 0 };
      this.mitte = h / 2;
    }
    this.kameraSetzen(); this.beiKamera(); this.malNeu = true;
  }
  kameraSetzen() {
    const k = this.k, u = this.schub, d = k.d / u.zoom, c = this.cam, x = k.x + u.x, z = k.z + u.z;
    c.position.set(x + Math.sin(k.a) * Math.cos(k.e) * d, k.y + Math.sin(k.e) * d, z + Math.cos(k.a) * Math.cos(k.e) * d);
    c.lookAt(x, k.y, z);
    c.setViewOffset(this.w, this.h, 0, this.h / 2 - this.mitte, this.w, this.h);
    this.s.fog.near = d + 9; this.s.fog.far = d + 40; c.updateMatrixWorld(true);
  }
  // Punkt der Szene in Bildpunkten des Kastens
  bildpunkt(x, y, z) { const v = new T.Vector3(x, y, z).project(this.cam); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h }; }
  hausRahmen(i) {
    const h = HAUS[i], y = hoch(h.x, h.z), a = this.bildpunkt(h.x - 1.75 * h.gross, y, h.z + 1), b = this.bildpunkt(h.x + 1.75 * h.gross, y, h.z + 1), o = this.bildpunkt(h.x, y + h.hoch * h.gross * 0.95, h.z);
    return { links: a.x, oben: o.y, breit: b.x - a.x, hoch: a.y - o.y };
  }

  /* ---------- Ereignisse aus dem Spiel ---------- */
  // Richtige Antwort: Ein Wichtel bringt das nächste Teil. anteil: 0 bis 1
  bringe(anteil) {
    const fertig = () => { if (this.modus !== "bau") return; this.anteil = Math.max(this.anteil, anteil); this.szeneBauen(); this.wackeln(); this.staubWolke(this.B.steh[0] * 0.6 + this.B.x * 0.4, this.B.steh[1] * 0.6 + this.B.z * 0.4); };
    const w = this.helfer.find(q => q.frei);
    if (this.ruhig || !w) { fertig(); return; }
    w.frei = false; w.trag(this.g === 2 && this.baut ? "blumen" : Math.round(anteil * 12) % 2 ? "stein" : "holz");
    const ziel = [this.B.steh[0] + (Math.random() - 0.5) * 0.7, this.B.steh[1] + Math.random() * 0.25];
    w.geh(ziel, 3.1, () => {
      w.trag(null); w.soll = Math.atan2(this.B.x - w.x, this.B.z - w.z); w.haemmert = 1.1; fertig();
      w.danachWarten = [1.2, () => { const k = this.helfer.indexOf(w); w.geh([this.warteOrt[0] + (k - 1) * 0.6, this.warteOrt[1] + (k % 2) * 0.5], 2, () => { w.frei = true; w.soll = Math.atan2(this.B.x - w.x, this.B.z - w.z); }); }];
    });
  }
  // Falsche Antwort: Es geht nichts kaputt, die Wichtel winken aufmunternd.
  ermuntern() { this.helfer.concat(this.bewohner).forEach(w => { if (!w.pfad) w.winkt = 1.2; }); this.malNeu = true; }
  wackeln() { const B = this.B, o = this.stueck[B.art === "haus" ? ["wido", "mina", "fino"][B.nr] : B.art]; if (o && !this.ruhig) this.poppt.push({ o, t: 0, dauer: 0.5, art: "wackeln" }); }
  // Rundenende: Geschenk Nummer n ist da. Vorher steht noch die fertige Kiste.
  enthuellen(n) {
    this.neuNr = n; this.groesse(); this.k = { ...this.kZiel, d: this.kZiel.d * 1.3, a: this.kZiel.a - 0.4 }; this.kameraSetzen();
    const namen = n <= 3 ? ["wido"] : n <= 5 ? ["beet0"] : n === 6 ? ["mina"] : n <= 8 ? ["beet1"] : n === 9 ? ["fino"] : n <= 11 ? ["beet2"] : ["schmuck" + (n - 12)];
    const o = this.stueck[namen[0]], p = o ? o.position : HAUS[0];
    if (o && !this.ruhig) { this.poppt.push({ o, t: n <= 2 ? -0.25 : -0.7, dauer: 0.95, art: n <= 3 ? "wackeln" : "wachsen" }); if (n > 3) o.scale.setScalar(0.001); }
    this.jubelZeit = this.ruhig ? 0 : 0.75; this.jubelOrt = [p.x, (p.y || 0) + 1.2, p.z];
    const um = n > 11 ? this.platz(n - 12) : HAUS[n <= 5 ? 0 : n <= 8 ? 1 : 2], weit = n > 11 ? 1.35 : 0;
    if (weit && !SEE[n - 12] && n - 12 !== 6) this.helfer.forEach((w, k) => { const a = [2.6, 0.45, 1.5][k], x = um.x + Math.cos(a) * weit, z = um.z + Math.sin(a) * weit * (k === 2 ? 1.05 : 1); w.setz(x, z, Math.atan2(um.x - x, um.z - z));
      w.figur.visible = k < 2 && hoch(x, z) > WASSER + 0.3 && !this.belegt.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] * 0.8 && Math.hypot(q[0] - um.x, q[1] - um.z) > 0.2);
    });
    this.malNeu = true;
  }
  jubel(x, y, z) {
    this.teile.forEach(t => { const a = Math.random() * 6.28, v = 1 + Math.random() * 1.6; Object.assign(t, { t: 0, x, y, z, vx: Math.cos(a) * v, vy: 3.2 + Math.random() * 2.4, vz: Math.sin(a) * v, a: Math.random() * 6 }); });
    this.helfer.concat(this.bewohner).forEach(w => { w.sprung = 1.8 + Math.random() * 0.6; });
  }
  staubWolke(x, z) { if (this.ruhig) return; this.staub.forEach((m, i) => { const a = i / 10 * 6.28; m.userData = { t: 0, x: x + Math.cos(a) * 0.3, z: z + Math.sin(a) * 0.3, a }; m.visible = true; }); }
  // Antippen: Das Stück hüpft, die Rakete hebt ab.
  anstupsen(t) {
    if (t.art === "wichtel") { this.bewohner[t.nr].sprung = 1.2; return; }
    const o = this.stueck[t.art === "haus" ? ["wido", "mina", "fino"][t.nr] : t.art + t.nr];
    if (t.art === "haus") this.bewohner[t.nr].sprung = 1.2;
    if (o && !this.ruhig && !this.poppt.some(p => p.o === o)) this.poppt.push({ o, t: 0, dauer: t.art === "schmuck" ? (t.nr === 29 ? 3.2 : 0.8) : 0.5, art: t.art === "schmuck" ? (t.nr === 29 ? "flug" : t.nr === 27 ? "laeuten" : "huepfen") : "wackeln" });
  }

  /* ---------- Finger, Maus ---------- */
  bedienung() {
    const c = this.canvas, f = new Map(); let weit = 0, abst = 0;
    const lage = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    c.addEventListener("pointerdown", e => { if (!this.modus) return; f.set(e.pointerId, lage(e)); if (f.size === 1) weit = 0; abst = 0; try { c.setPointerCapture(e.pointerId); } catch (x) { /* Zeiger ist schon weg */ } });
    c.addEventListener("pointermove", e => {
      const v = f.get(e.pointerId); if (!v) return;
      const n = lage(e), dx = n.x - v.x, dy = n.y - v.y; weit += Math.hypot(dx, dy); f.set(e.pointerId, n);
      if (this.modus !== "start") return;
      if (f.size === 2) { const [a, b] = [...f.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (abst) this.zoom(d / abst); abst = d; weit = 99; }
      else if (weit > 9) { const m = this.jeEinheit * this.schub.zoom; this.schieben(-dx / m, -dy / m / Math.sin(this.k.e)); }
    });
    const los = e => { const v = f.get(e.pointerId); f.delete(e.pointerId); abst = 0; if (v && e.type === "pointerup" && weit < 9) this.tippen(v.x, v.y); };
    c.addEventListener("pointerup", los); c.addEventListener("pointercancel", los);
    c.addEventListener("wheel", e => { if (this.modus !== "start") return; e.preventDefault(); this.zoom(Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  }
  zoom(f) { this.schub.zoom = klemme(this.schub.zoom * f, 0.9, 2.4); this.schieben(0, 0); }
  schieben(x, z) {
    const u = this.schub, g = 3 + (u.zoom - 1) * 5 + (this.w < 500 ? 5 : 0);
    u.x = klemme(u.x + x, -g - 0.5, g); u.z = klemme(u.z + z, -g * 0.9, g * 0.7);
    this.kameraSetzen(); this.beiKamera(); this.malNeu = true;
  }
  tippen(x, y) {
    let best = null, wert = 1;
    const pruef = (o, r, hh, t) => {
      const p = this.bildpunkt(o.position.x, o.position.y + hh, o.position.z), q = this.bildpunkt(o.position.x, o.position.y + hh + r, o.position.z);
      const d = Math.hypot(p.x - x, p.y - y) / Math.max(30, Math.abs(p.y - q.y)); if (d < wert) { wert = d; best = t; }
    };
    Object.values(this.stueck).forEach(o => { const t = o.userData.tipp; if (t) { const s = t.art === "schmuck"; pruef(o, s ? (t.nr === 6 ? 2 : 0.6) : 1.7, s ? (t.nr === 6 ? 1.6 : t.nr === 11 ? 1.9 : 0.45) : 1.3, t); } });
    ORT.forEach((o, i) => pruef({ position: { x: o.schild[0], y: hoch(o.schild[0], o.schild[1]), z: o.schild[1] } }, 0.8, 1, { art: "ort", nr: i }));
    this.bewohner.forEach((w, i) => { if (w.figur.visible) pruef(w.figur, 0.75, 0.75, { art: "wichtel", nr: i }); });
    if (best) { this.anstupsen(best); this.beiTipp(best, this.modus); this.malNeu = true; }
  }

  /* ---------- Bewegung ---------- */
  takt(jetzt) {
    requestAnimationFrame(this.takt);
    if (!this.modus || document.hidden || this.pause || !this.canvas.isConnected) { this.letzte = 0; return; }
    if (this.modus === "bau" && this.letzte && jetzt - this.letzte < 30) return;   // im Streifen reichen 30 Bilder je Sekunde
    const roh = this.letzte ? (jetzt - this.letzte) / 1000 : 0.016, dt = Math.min(0.06, roh); this.letzte = jetzt;
    if (this.ruhig) { if (this.malNeu) { this.k = { ...this.kZiel }; this.bewegen(0); this.zeichnen(); } return; }
    this.uhr += dt; this.bewegen(dt); this.zeichnen(); this.messen(roh);
  }
  // Ruckelt es, wird das Bild etwas gröber gerechnet.
  messen(roh) {
    if (this.modus === "bau" || roh > 0.5) return;
    this.traege += roh; if (++this.bilder < 45) return;
    const mittel = this.traege / this.bilder; this.traege = this.bilder = 0;
    if (mittel > 0.027 && this.fein > 1 && !this.feinFest) { this.fein = Math.max(1, this.fein - 0.35); this.r.setPixelRatio(this.fein); this.groesse(); }
  }
  bewegen(dt) {
    const t = this.uhr, k = this.k, z = this.kZiel, q = 1 - Math.exp(-(this.modus === "ende" ? 1.6 : 5) * dt);
    let bewegt = false; for (const n of ["x", "y", "z", "d", "e", "a"]) { const soll = z[n] + (n === "a" && this.modus === "ende" ? Math.sin(t * 0.35) * 0.1 : 0); if (Math.abs(soll - k[n]) > 0.0005) { k[n] += (soll - k[n]) * q; bewegt = true; } }
    if (this.ruhig || bewegt) this.kameraSetzen();
    if (this.modus === "start" && bewegt) this.beiKamera();
    // Drehen, wachsen, hüpfen
    for (let i = 0; i < 4; i++) { const o = this.stueck["ort" + i]; if (o && o.children.length) (o.userData.dreht || []).forEach(d => { d[0].rotation.z += d[1] * dt; }); }
    this.poppt = this.poppt.filter(p => {
      p.t += dt; const u = p.t / p.dauer, o = p.o, g = o.userData.gross; if (u < 0 && p.art === "wachsen") return true; const v = klemme(u, 0, 1);
      if (p.art === "wachsen") o.scale.setScalar(Math.max(0.001, g * federn(v)));
      else if (p.art === "wackeln") { const s = Math.sin(v * PI * 3) * (1 - v) * 0.07; o.scale.set(g * (1 - s), g * (1 + s), g * (1 - s)); }
      else if (p.art === "huepfen") { const h = Math.abs(Math.sin(v * PI * 2)) * (1 - v) * 0.7; o.position.y = o.userData.y + h; o.scale.set(g * (1 - h * 0.1), g * (1 + h * 0.2), g * (1 - h * 0.1)); }
      else if (p.art === "laeuten") o.rotation.z = Math.sin(v * PI * 6) * (1 - v) * 0.12;
      else if (p.art === "flug") { const h = v < 0.5 ? weich(v * 2) : weich(2 - v * 2); o.position.y = o.userData.y + h * 7; if (v < 0.12) this.staubWolke(o.position.x, o.position.z); }
      this.schattenNeu = Math.max(this.schattenNeu || 0, 1);
      if (u < 1) return true;
      o.scale.setScalar(g); o.position.y = o.userData.y; o.rotation.z = 0; return false;
    });
    // Tiere atmen und hüpfen ab und zu, Falter und Biene fliegen
    TIERE.forEach(i => { const o = this.stueck["schmuck" + i]; if (!o || this.poppt.some(p => p.o === o)) return; const g = o.userData.gross, takt = (t * 0.32 + i * 0.37) % 1, h = takt < 0.1 && SEE[i] === undefined ? Math.sin(takt * 10 * PI) * 0.12 : 0; o.position.y = o.userData.y + h + (SEE[i] !== undefined ? Math.sin(t * 1.7 + i) * 0.025 : 0); o.scale.y = g * (1 + Math.sin(t * 2.4 + i) * 0.015); if (i === 15) { o.position.x = 9.6 + Math.cos(t * 0.17) * 1.3; o.position.z = 3.5 + Math.sin(t * 0.17) * 0.8; o.rotation.y = -t * 0.17 - PI / 2; } });
    Object.keys(FLIEGT).forEach(i => { const o = this.stueck["schmuck" + i], p = SCHMUCK[i]; if (!o || this.modus === "ende" && this.neuNr === 12 + Number(i) && t < 0) return; if (!o) return; const w = t * 0.6 + Number(i); o.position.set(p[0] + Math.cos(w) * 0.7, o.userData.y + Math.sin(w * 2.3) * 0.18, p[1] + Math.sin(w) * 0.5); o.rotation.y = i === "37" ? -w - PI / 2 : -w; schlag(o.children[o.children.length - 1], t, i === "37" ? 34 : 11); });
    this.falter.forEach(f => { const u = f.userData.um, w = t * 0.45 + u[2]; f.position.set(u[1 - 1] + Math.cos(w) * 1.6, hoch(u[0], u[1]) + 1.2 + Math.sin(w * 3.1) * 0.25, u[1] + Math.sin(w * 1.3) * 1.1); f.rotation.y = -w; schlag(f, t + u[2], 12); });
    const b = this.stueck.schmuck11; if (b) b.rotation.z = Math.sin(t * 0.9) * 0.05;
    this.boot.position.x = 12.2 + Math.sin(t * 0.13) * 0.8; this.boot.rotation.z = Math.sin(t * 1.1) * 0.05; this.boot.position.y = WASSER + Math.sin(t * 1.4) * 0.03;
    this.see.material.uniforms.t.value = t;
    this.wolken.forEach((w, i) => { w.position.x = w.userData.x + Math.sin(t * 0.03 + i) * 2.5; });
    this.rauch.forEach((G, j) => { if (G.visible) G.children.forEach((m, i) => { const u = (t * 0.16 + i / 5 + j * 0.13) % 1; m.position.set(u * 0.7 + Math.sin(u * 7) * 0.09, u * 2.1, 0); m.scale.setScalar((0.1 + u * 0.27) * Math.min(1, (1 - u) * 4)); }); });
    const o = this.hilf || (this.hilf = new T.Object3D());
    if (this.kaefer.visible) { this.kaeferOrt.forEach((p, i) => { o.position.set(p[0] + Math.sin(t * 0.5 + p[3]) * 0.6, p[1] + Math.sin(t * 0.9 + p[3] * 2) * 0.25, p[2] + Math.cos(t * 0.4 + p[3]) * 0.6); o.rotation.set(0, 0, 0); o.scale.setScalar(Math.max(0.05, 0.6 + 0.6 * Math.sin(t * 1.6 + p[3] * 3))); o.updateMatrix(); this.kaefer.setMatrixAt(i, o.matrix); }); this.kaefer.instanceMatrix.needsUpdate = true; }
    // Konfetti und Staub
    if (this.jubelZeit > 0) { this.jubelZeit -= dt; if (this.jubelZeit <= 0) this.jubel(...this.jubelOrt); }
    let lebt = false;
    this.teile.forEach((p, i) => { p.t += dt; const an = p.t < 2.6; if (an) { lebt = true; p.vy -= 5.5 * dt; p.vy = Math.max(p.vy, -1.3); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; o.position.set(p.x, p.y, p.z); o.rotation.set(p.a + p.t * 6, p.a, p.t * 4); o.scale.setScalar(Math.min(1, (2.6 - p.t) * 2)); } else o.scale.setScalar(0); o.updateMatrix(); this.konfetti.setMatrixAt(i, o.matrix); });
    this.konfetti.visible = lebt; if (lebt) this.konfetti.instanceMatrix.needsUpdate = true;
    this.staub.forEach(m => { const u = m.userData; if (!m.visible) return; u.t += dt; const v = u.t / 0.7; if (v >= 1) { m.visible = false; return; } m.position.set(u.x + Math.cos(u.a) * v * 0.7, bodenHoehe(u.x, u.z) + 0.12 + v * 0.35, u.z + Math.sin(u.a) * v * 0.7); m.scale.setScalar(0.1 + v * 0.17); m.material.opacity = 0.75 * (1 - v); });
    this.wichtelTun(dt);
  }
  wichtelTun(dt) {
    this.bewohner.forEach((w, i) => {
      if (!w.figur.visible) return;
      if (!w.pfad && !this.ruhig && this.modus !== "ende") {
        w.warte -= dt;
        if (w.warte < 0) {
          w.warte = 4 + Math.random() * 6;
          if (Math.random() < 0.45) w.winkt = 1.6;
          else { let n = (w.ort + 1 + Math.floor(Math.random() * 3)) % 4; const p = this.runden[i][n]; if (Math.hypot(p[0] - this.B.x, p[1] - this.B.z) > 1.2) { w.ort = n; w.geh(p, 0.95, () => { w.soll = (Math.random() - 0.5) * 0.9; }); } }
        }
      }
      w.lauf(dt);
    });
    this.helfer.forEach((w, i) => {
      if (w.danachWarten && !w.pfad) { w.danachWarten[0] -= dt; if (w.danachWarten[0] <= 0) { const f = w.danachWarten[1]; w.danachWarten = null; f(); } }
      // Auf der Startseite tragen die Helfer Holz vom Lager zur Baustelle
      if (this.modus === "start" && !this.ruhig && !w.pfad && !w.haemmert) {
        w.warte -= dt;
        if (w.warte < 0) {
          const B = this.B, fertig = B.art === "lager";
          if (w.beladen) { w.trag(null); w.beladen = false; w.soll = Math.atan2(B.x - w.x, B.z - w.z); w.haemmert = fertig ? 0 : 3 + Math.random() * 3; w.warte = 0.4; }
          else if (Math.hypot(w.x - LAGER.x, w.z - LAGER.z) < 2.2 || fertig) {
            w.trag(fertig ? "blumen" : i === 1 ? "stein" : "holz"); w.beladen = true;
            const n = fertig ? this.zufallsOrt() : [B.steh[0] + (i - 1) * 0.55, B.steh[1] + (i % 2) * 0.3];
            w.geh(n, 1.25, () => { w.warte = 0.3; });
          } else w.geh([LAGER.x + 1.1 + i * 0.35, LAGER.z + 0.3 + i * 0.3], 1.5, () => { w.warte = 0.8; });
        }
      }
      w.lauf(dt);
    });
  }
  zufallsOrt() { const w = WEGE[1 + Math.floor(Math.random() * 6)]; return w[4 + Math.floor(Math.random() * (w.length - 6))]; }
  zeichnen() {
    if (this.schattenNeu > 0) { this.r.shadowMap.needsUpdate = true; this.schattenNeu--; }
    this.malNeu = false; this.r.render(this.s, this.cam);
    if (!this.fertig) { this.fertig = true; this.canvas.classList.add("da"); }
  }
}
function schlag(f, t, tempo) { const w = 0.25 + Math.abs(Math.sin(t * tempo)) * 1.05; f.children[0].rotation.z = -w * -1; f.children[1].rotation.z = -w; }
