// Listet alle Sätze auf, die Wortwichtel spricht. Aufruf: node werkzeug/stimme-liste.js > liste.json
// Liest die Texte aus tasks.js, dorf.js, wido.js und index.html. Danach werkzeug/stimme_erzeugen.py starten.
const fs = require("fs"), vm = require("vm"), path = require("path");
const wurzel = path.join(__dirname, "..");
const lies = f => fs.readFileSync(path.join(wurzel, f), "utf8");
const umgebung = { window: {}, console, kannSprechen: true };
vm.createContext(umgebung);
["tasks.js", "dorf.js", "wido.js"].forEach(f => vm.runInContext(lies(f), umgebung));
const z = lies("index.html").split("\n");
function block(von, bis) {
  const a = z.findIndex(x => x.startsWith(von)), b = z.findIndex((x, i) => i > a && x.startsWith(bis));
  if (a < 0 || b < 0) throw new Error("In index.html nicht gefunden: " + von);
  return z.slice(a, b).join("\n");
}
vm.runInContext([
  block("  var STUFEN = {", "  function $(id)"),
  block("  function esc(s)", "  function mischen("),
  block("  // Was nach einer richtigen Antwort", "  function weiter()")
].join("\n"), umgebung);
const { v, w, m } = vm.runInContext(`(function () {
  var v = LOB.slice(), w = [], m = [];
  window.tasks.forEach(function (t) {
    v.push(sprechtext(t));
    var tipp = ARTEN[art(t)].tipp;
    v.push(art(t) === "anfang" ? "Wo steht „" + t.prompt + "“ am Anfang?" : t.hint || (typeof tipp === "function" ? tipp(t) : tipp));
    if (art(t) === "bauen") v.push(t.wort + ".");
    v = v.concat(lösungsTeile(t, t.choices[t.correct]));
  });
  return { v: v, w: w, m: m };
})()`, umgebung);

// Rundenende (beenden, übenBeenden und endeText in index.html)
v.push("Noch einmal.", "Großartig gelesen!", "Gut gemacht!", "Geschafft!", "Gut geübt!",
  "Ab 2 Sternen öffnet sich die nächste Stufe.", "Versuch es noch mal!", "Du hast alle Aufgaben gelöst!",
  "Du hast alle schwierigen Aufgaben geschafft!", "Eine Aufgabe klappt jetzt.", "Üben hilft.",
  "Eine Aufgabe kannst du noch üben.", "Viele Aufgaben kannst du noch üben.");
for (let i = 1; i <= 3; i++) v.push(i + " von 3 Sternen.");
for (let i = 2; i <= 6; i++) v.push(i + " Aufgaben klappen jetzt.");
for (let i = 2; i <= 30; i++) v.push(i + " Aufgaben kannst du noch üben.");
for (let b = 6; b <= 8; b++) for (let p = 0; p <= b; p++) v.push("Du hast " + p + " von " + b + " Punkten.");
const stufen = umgebung.window.lesestufen;
["Buchstaben", "Silben", "Wörter", "Sätze"].forEach(x => v.push("Du hast alle Stufen im Bereich " + x + " geschafft!"));
for (let i = 2; i <= Math.max(...Object.values(stufen).map(x => x.length)); i++) v.push("Stufe " + i + " ist jetzt offen!");

// Dorf: Mina spricht selbst, Wido spricht auch für Fino und den Schmuck
umgebung.window.dorf.forEach((b, i) => {
  const wer = b.name === "Mina" ? m : w;
  wer.push(b.geschichte);
  b.moebel.forEach(x => { wer.push(x.text); v.push("Neu im Wichteldorf: " + x.name + " für " + b.name); });
  v.push(b.name + " erzählt:");
  if (i) v.push("Neu im Wichteldorf: " + b.name + " zieht ein!", "Neu im Wichteldorf: " + b.name + " zieht ins Dorf");
});
umgebung.window.dorfSchmuck.forEach(s => {
  v.push("Neu im Dorf: " + s.name);
  w.push(s.text, s.name.charAt(0).toUpperCase() + s.name.slice(1) + "! " + s.text);
});
w.push("Hallo! Hilfst du mir beim Bauen?", "Hallo! Schön, dass du da bist.", "Hallo! Ich bin Fino.",
  "Unser Dorf ist komplett. Schön, dass du weiter mit mir liest!", "Mit 2 Sternen bekommt unser Dorf etwas Neues.",
  "Diese Stufe kennst du schon. Eine neue Stufe bringt etwas Neues ins Dorf!",
  "Schön, dass du dranbleibst!", "Das war schwer. Jetzt kannst du es!");
for (let n = 0; n <= 3; n++) w.push(umgebung.window.widoText(n).ende);
m.push("Hallo! Ich bin Mina.");
if (z.join("\n").indexOf("Hallo! Hilfst du mir beim Bauen?") < 0) throw new Error("Begrüßung geändert, Liste anpassen");
m.push("Hallo! Hilfst du mir beim Bauen?");

const einmal = (s, a) => [...new Set(a.map(x => x.trim()))].map(t => ({ s, t }));
const alle = [...einmal("v", v), ...einmal("w", w), ...einmal("m", m)];
console.log(JSON.stringify(alle, null, 1));
console.error(alle.length + " Sätze, " + alle.reduce((n, x) => n + x.t.length, 0) + " Zeichen");
