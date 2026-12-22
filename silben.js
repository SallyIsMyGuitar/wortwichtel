// Einfache Silbentrennung für die Lesehilfe „Silben in Farbe“.
// Regeln: Zwischen zwei Vokalen bleibt ein Mitlaut bei der nächsten Silbe (Ro-se, Ku-chen, Zu-cker).
// Bei mehreren Mitlauten kommt nur der letzte zur nächsten Silbe (Son-ne, Kis-te, Ap-fel).
// Zusammengesetzte Wörter, die so falsch getrennt würden, stehen in AUSNAHMEN.
window.silben = (function () {
  var AUSNAHMEN = {
    zebra: "ze-bra",
    marienkäfer: "ma-ri-en-kä-fer",
    gummistiefel: "gum-mi-stie-fel",
    schneeflocke: "schnee-flo-cke",
    feuerstein: "feu-er-stein",
    familie: "fa-mi-lie",
    sonnenblume: "son-nen-blu-me",
    sonnenbrille: "son-nen-bril-le",
    sternensee: "ster-nen-see",
    zahnbürste: "zahn-bürs-te",
    kakao: "ka-ka-o",
    zitrone: "zi-tro-ne",
    luftschloss: "luft-schloss",
    haltestelle: "hal-te-stel-le"
  };
  var VOKALGRUPPEN = ["äu", "au", "ei", "eu", "ie", "ai", "aa", "ee", "oo"];
  var MITLAUTGRUPPEN = ["sch", "ch", "ck", "ph", "qu", "th"];
  var VOKALE = "aeiouäöüy";

  function zerlegen(wort) {
    var w = wort.toLowerCase(), teile = [], i = 0;
    while (i < w.length) {
      var gefunden = null, k;
      for (k = 0; k < VOKALGRUPPEN.length && !gefunden; k++) {
        if (w.substr(i, 2) === VOKALGRUPPEN[k]) gefunden = { t: "v", n: 2 };
      }
      for (k = 0; k < MITLAUTGRUPPEN.length && !gefunden; k++) {
        var g = MITLAUTGRUPPEN[k];
        if (w.substr(i, g.length) === g) gefunden = { t: "k", n: g.length };
      }
      if (!gefunden) gefunden = { t: VOKALE.indexOf(w[i]) >= 0 ? "v" : "k", n: 1 };
      teile.push({ t: gefunden.t, s: wort.substr(i, gefunden.n) });
      i += gefunden.n;
    }
    return teile;
  }

  function nachMuster(wort, muster) {
    var teile = [], pos = 0;
    muster.split("-").forEach(function (s) {
      teile.push(wort.substr(pos, s.length));
      pos += s.length;
    });
    return teile;
  }

  return function (wort) {
    if (!wort) return [];
    var muster = AUSNAHMEN[wort.toLowerCase()];
    if (muster && muster.replace(/-/g, "").length === wort.length) return nachMuster(wort, muster);

    var teile = zerlegen(wort);
    var vokale = [];
    teile.forEach(function (t, i) { if (t.t === "v") vokale.push(i); });
    if (vokale.length < 2) return [wort];

    var grenzen = [];
    for (var v = 0; v < vokale.length - 1; v++) {
      var mitlaute = vokale[v + 1] - vokale[v] - 1;
      grenzen.push(mitlaute <= 1 ? vokale[v] + 1 : vokale[v + 1] - 1);
    }
    var ergebnis = [], aktuell = "";
    teile.forEach(function (t, i) {
      if (grenzen.indexOf(i) >= 0 && aktuell) { ergebnis.push(aktuell); aktuell = ""; }
      aktuell += t.s;
    });
    ergebnis.push(aktuell);
    return ergebnis;
  };
})();
