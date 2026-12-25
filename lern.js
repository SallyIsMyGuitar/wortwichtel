window.lern = (function() {
  var SCHLUESSEL = "wortwichtel:lern";
  var ALT_SCHLUESSEL = "wortwichtel:sterne";
  var zustand;
  var spracheAktuell = null;
  var ausgabeNummer = 0;

  function hat(objekt, schluessel) {
    return Object.prototype.hasOwnProperty.call(objekt, schluessel);
  }

  function zahl(wert, ersatz) {
    var n = Number(wert);
    return isFinite(n) ? n : ersatz;
  }

  function neueStufe() {
    return {
      fertig: false,
      fehler: [],
      runde: 0,
      aktiv: false,
      versuche: {},
      startFehler: []
    };
  }

  function neuerZustand() {
    return {
      version: 1,
      stufen: {
        "0": neueStufe(),
        "1": neueStufe(),
        "2": neueStufe(),
        "3": neueStufe()
      }
    };
  }

  function lese(schluessel) {
    try {
      return window.localStorage.getItem(schluessel);
    } catch (e) {
      return null;
    }
  }

  function schreibe() {
    try {
      window.localStorage.setItem(SCHLUESSEL, JSON.stringify(zustand));
    } catch (e) {}
  }

  function idFuer(t) {
    return String(t.level) + "|" + (t.type === "bauen" ? "bauen:" : "") + String(t.prompt);
  }

  function kopieFuer(t) {
    return {
      level: t.level,
      prompt: t.prompt,
      choices: Array.isArray(t.choices) ? t.choices.slice() : [],
      correct: t.correct,
      stufe: t.stufe,
      type: t.type,
      frage: t.frage,
      focus: t.focus,
      hint: t.hint,
      wort: t.wort
    };
  }

  function fehlerIndex(stufe, id) {
    for (var i = 0; i < stufe.fehler.length; i++) {
      if (stufe.fehler[i].id === id) return i;
    }
    return -1;
  }

  function normalisiereKarte(wert) {
    var aufgabe = null;
    var id = "";
    var runde = 0;

    if (typeof wert === "string") {
      id = wert;
    } else if (wert && typeof wert === "object") {
      if (wert.aufgabe && typeof wert.aufgabe === "object") {
        aufgabe = wert.aufgabe;
      } else if (wert.level !== undefined && wert.prompt !== undefined) {
        aufgabe = wert;
      }
      if (wert.id !== undefined) id = String(wert.id);
      if (!id && aufgabe) id = idFuer(aufgabe);
      runde = zahl(wert.runde, 0);
    }

    if (!id) return null;
    return {
      id: id,
      runde: runde,
      aufgabe: aufgabe ? kopieFuer(aufgabe) : null
    };
  }

  function normalisiereStufe(ziel, quelle) {
    if (!quelle || typeof quelle !== "object") return;

    ziel.fertig = quelle.fertig === true || zahl(quelle.fertig, 0) > 0;
    ziel.runde = Math.max(0, Math.floor(zahl(quelle.runde, 0)));
    ziel.aktiv = quelle.aktiv === true;

    var fehlerQuelle = Array.isArray(quelle.fehler) ? quelle.fehler : quelle.fehlerkarten;
    if (Array.isArray(fehlerQuelle)) {
      for (var i = 0; i < fehlerQuelle.length; i++) {
        var karte = normalisiereKarte(fehlerQuelle[i]);
        if (karte && fehlerIndex(ziel, karte.id) === -1) {
          ziel.fehler.push(karte);
        }
      }
    }

    if (quelle.versuche && typeof quelle.versuche === "object") {
      for (var id in quelle.versuche) {
        if (hat(quelle.versuche, id)) {
          var versuch = quelle.versuche[id];
          ziel.versuche[id] = !!(versuch && typeof versuch === "object" ? versuch.ersteRichtig : versuch);
        }
      }
    }

    if (Array.isArray(quelle.startFehler)) {
      for (var j = 0; j < quelle.startFehler.length; j++) {
        var fehlerId = String(quelle.startFehler[j]);
        if (ziel.startFehler.indexOf(fehlerId) === -1) {
          ziel.startFehler.push(fehlerId);
        }
      }
    } else if (ziel.aktiv) {
      for (var k = 0; k < ziel.fehler.length; k++) {
        ziel.startFehler.push(ziel.fehler[k].id);
      }
    }

    if (!ziel.aktiv) {
      ziel.versuche = {};
      ziel.startFehler = [];
    }
  }

  function alteSterne(lv) {
    var roh = lese(ALT_SCHLUESSEL + lv);
    if (roh === null || roh === "") return 0;

    var n = Number(roh);
    if (!isFinite(n)) {
      try {
        var wert = JSON.parse(roh);
        if (wert && typeof wert === "object") wert = wert.sterne;
        n = Number(wert);
      } catch (e) {
        return 0;
      }
    }
    return isFinite(n) ? n : 0;
  }

  function laden() {
    var z = neuerZustand();
    var roh = lese(SCHLUESSEL);

    if (roh) {
      try {
        var daten = JSON.parse(roh);
        var quellen = daten && (daten.stufen || daten.levels);
        if (quellen) {
          for (var lv = 0; lv <= 3; lv++) {
            if (quellen[lv]) {
              normalisiereStufe(z.stufen[String(lv)], quellen[lv]);
            }
          }
        }
      } catch (e) {}
    }

    for (var stufe = 1; stufe <= 3; stufe++) {
      if (alteSterne(stufe) > 0) {
        z.stufen[String(stufe)].fertig = true;
      }
    }
    return z;
  }

  function stufeFuer(lv) {
    var n = Number(lv);
    if (n !== 0 && n !== 1 && n !== 2 && n !== 3) return null;
    return zustand.stufen[String(n)];
  }

  function beginnRunde(stufe) {
    stufe.runde += 1;
    stufe.aktiv = true;
    stufe.versuche = {};
    stufe.startFehler = [];
    for (var i = 0; i < stufe.fehler.length; i++) {
      stufe.startFehler.push(stufe.fehler[i].id);
    }
  }

  function karteHinzufuegen(stufe, t) {
    var id = idFuer(t);
    var index = fehlerIndex(stufe, id);
    if (index === -1) {
      stufe.fehler.push({
        id: id,
        runde: stufe.runde,
        aufgabe: kopieFuer(t)
      });
    } else if (!stufe.fehler[index].aufgabe) {
      stufe.fehler[index].aufgabe = kopieFuer(t);
    }
  }

  // Sechs Aufgaben pro Runde: zuerst die, die in der letzten Runde nicht dran waren.
  var GEZOGEN = "wortwichtel:gezogen";
  function mischen(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function ziehen(pool, schluessel) {
    if (pool.length <= 6) return pool;
    var alle = {};
    try { alle = JSON.parse(lese(GEZOGEN)) || {}; } catch (e) {}
    if (typeof alle !== "object" || Array.isArray(alle)) alle = {};
    var letzte = Array.isArray(alle[schluessel]) ? alle[schluessel] : [];
    function warDran(t) { return letzte.indexOf(idFuer(t)) !== -1; }
    var auswahl = mischen(pool.filter(function(t) { return !warDran(t); }))
      .concat(mischen(pool.filter(warDran))).slice(0, 6);
    alle[schluessel] = auswahl.map(idFuer);
    try { window.localStorage.setItem(GEZOGEN, JSON.stringify(alle)); } catch (e) {}
    return auswahl;
  }

  // lesestufe (optional): nur Aufgaben dieser Lesestufe, dazu bis zu zwei Wiederholungen.
  function liste(lv, aufgaben, lesestufe) {
    var stufe = stufeFuer(lv);
    if (!stufe || !Array.isArray(aufgaben)) return [];

    // Jeder Start ist eine neue Runde, auch wenn die letzte abgebrochen wurde.
    // Sonst zählen richtige Antworten nicht als erster Versuch und Fehler bleiben ewig stehen.
    var niveau = Number(lv);
    beginnRunde(stufe);

    var ergebnis = [];
    var i;
    for (i = 0; i < aufgaben.length; i++) {
      if (aufgaben[i] && Number(aufgaben[i].level) === niveau) {
        ergebnis.push(aufgaben[i]);
      }
    }

    if (lesestufe != null) {
      ergebnis = ergebnis.filter(function(t) {
        return Number(t.stufe || 1) === Number(lesestufe);
      });
      ergebnis = ziehen(ergebnis, niveau + "-" + lesestufe);
    } else {
      // Sechs Karten pro Runde, auch nach einem Neustart dieselbe Auswahl.
      var pool = ergebnis;
      ergebnis = [];
      var start = Math.max(0, stufe.runde - 1) * 6;
      for (i = 0; i < Math.min(6, pool.length); i++) {
        ergebnis.push(pool[(start + i) % pool.length]);
      }
    }

    var wiederholteIds = [];
    var anzahl = 0;
    for (i = 0; i < stufe.startFehler.length && anzahl < 2; i++) {
      var id = stufe.startFehler[i];
      if (wiederholteIds.indexOf(id) !== -1) continue;

      var index = fehlerIndex(stufe, id);
      if (index === -1) continue;

      var karte = stufe.fehler[index];
      var task = null;
      for (var j = 0; j < aufgaben.length; j++) {
        var kandidat = aufgaben[j];
        if (kandidat && Number(kandidat.level) === niveau && idFuer(kandidat) === id) {
          task = kandidat;
          break;
        }
      }
      if (!task && karte.aufgabe && Number(karte.aufgabe.level) === niveau) {
        task = karte.aufgabe;
      }
      if (task && ergebnis.indexOf(task) === -1) {
        ergebnis.push(task);
        wiederholteIds.push(id);
        anzahl += 1;
      }
    }

    schreibe();
    return ergebnis;
  }

  // Alle Aufgaben mit offenen Fehlern, nach Bereichen geordnet. Karten ohne passende Aufgabe zählen nicht.
  function schwierige(aufgaben) {
    var ergebnis = [];
    for (var lv = 0; lv <= 3; lv++) {
      var stufe = zustand.stufen[String(lv)];
      stufe.fehler.forEach(function(karte) {
        var t = aufgaben.find(function(a) { return Number(a.level) === lv && idFuer(a) === karte.id; });
        if (t) ergebnis.push(t);
      });
    }
    return ergebnis;
  }

  // Übungsrunde nur aus schwierigen Aufgaben, höchstens sechs aus allen Bereichen.
  function uebung(aufgaben) {
    var auswahl = mischen(schwierige(aufgaben)).slice(0, 6);
    for (var lv = 0; lv <= 3; lv++) {
      if (auswahl.some(function(t) { return Number(t.level) === lv; })) beginnRunde(zustand.stufen[String(lv)]);
    }
    schreibe();
    return auswahl;
  }

  function antwort(t, richtig) {
    if (!t) return;
    var stufe = stufeFuer(t.level);
    if (!stufe) return;
    if (!stufe.aktiv) beginnRunde(stufe);

    var id = idFuer(t);
    var ersterVersuch = !hat(stufe.versuche, id);
    var istRichtig = !!richtig;
    if (ersterVersuch) stufe.versuche[id] = istRichtig;

    if (!istRichtig) {
      karteHinzufuegen(stufe, t);
    } else if (ersterVersuch) {
      var index = fehlerIndex(stufe, id);
      if (index !== -1 && stufe.fehler[index].runde < stufe.runde) {
        stufe.fehler.splice(index, 1);
      }
    }
    schreibe();
  }

  function fertig(lv) {
    var stufe = stufeFuer(lv);
    if (!stufe) return;
    stufe.aktiv = false;
    stufe.fertig = true;
    stufe.versuche = {};
    stufe.startFehler = [];
    schreibe();
  }

  function naechste() {
    var lv;
    for (lv = 1; lv <= 3; lv++) {
      if (!zustand.stufen[String(lv)].fertig) return lv;
    }

    var besteStufe = 1;
    var meisteFehler = 0;
    for (lv = 1; lv <= 3; lv++) {
      var anzahl = zustand.stufen[String(lv)].fehler.length;
      if (anzahl > meisteFehler) {
        meisteFehler = anzahl;
        besteStufe = lv;
      }
    }
    return besteStufe;
  }

  function textFuer(t) {
    if (Number(t.level) === 1) return "Welches Wort beginnt mit " + t.prompt + "?";
    return Number(t.level) === 2
      ? "Lies das Wort. Welches Bild passt?"
      : "Lies den Satz. Welches Bild passt?";
  }

  function spracheAnhalten() {
    if (window.stimme) window.stimme.stopp();
    if (spracheAktuell) {
      spracheAktuell.onend = null;
      spracheAktuell.onerror = null;
      spracheAktuell = null;
    }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  function stopp() {
    ausgabeNummer += 1;
    spracheAnhalten();
  }

  function sprichText(text, nummer, danach) {
    if (nummer !== ausgabeNummer) return;
    spracheAnhalten();

    var synth = window.speechSynthesis;
    var Utterance = window.SpeechSynthesisUtterance;
    if (!synth || !Utterance) {
      if (danach) danach();
      return;
    }

    try {
      var utterance = new Utterance(text);
      utterance.lang = "de-DE";
      utterance.rate = 0.88;
      var stimmen = synth.getVoices ? synth.getVoices() : [];
      var lokal = stimmen.find(function(v) {
        return v.localService && /^de(-|_|$)/i.test(v.lang);
      });
      if (lokal) utterance.voice = lokal;
      spracheAktuell = utterance;
      utterance.onend = function() {
        if (nummer === ausgabeNummer && spracheAktuell === utterance) {
          spracheAktuell = null;
          if (danach) danach();
        }
      };
      utterance.onerror = function() {
        if (nummer === ausgabeNummer && spracheAktuell === utterance) {
          spracheAktuell = null;
          if (danach) danach();
        }
      };
      synth.speak(utterance);
    } catch (e) {
      spracheAktuell = null;
    }
  }

  // Teile nacheinander: zuerst die Sprachdatei, sonst die Stimme des Geräts.
  function sprichTeile(teile, nummer, danach) {
    if (nummer !== ausgabeNummer) return;
    if (!teile.length) {
      if (danach) danach();
      return;
    }
    function weiter() { sprichTeile(teile.slice(1), nummer, danach); }
    if (window.stimme && window.stimme.hat(teile[0])) {
      spracheAnhalten();
      window.stimme.spiele(teile[0], function(ok) {
        if (nummer !== ausgabeNummer) return;
        if (ok) weiter();
        else sprichText(teile[0].t, nummer, weiter);
      });
    } else sprichText(teile[0].t, nummer, weiter);
  }

  // ansage: Text oder Liste aus Texten und { s: Sprecher, t: Text } (siehe stimme.js)
  function teileAus(ansage) {
    return (Array.isArray(ansage) ? ansage : [ansage]).map(function(teil) {
      return typeof teil === "string" ? { s: "v", t: teil } : teil;
    });
  }

  // danach (optional): läuft, wenn die Ansage zu Ende ist. Nicht nach stopp().
  function sprechen(t, tipp, danach) {
    if (!t) return;
    stopp();
    var teile = teileAus(tipp || textFuer(t));
    if (window.stimme) window.stimme.vorladen(teile);
    sprichTeile(teile, ausgabeNummer, danach);
  }

  zustand = laden();
  schreibe();

  return {
    liste: liste,
    antwort: antwort,
    schwierige: schwierige,
    uebung: uebung,
    fertig: fertig,
    naechste: naechste,
    sprechen: sprechen,
    stopp: stopp
  };
})();
