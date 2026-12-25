// Spielt die Sprachdateien aus dem Ordner stimme/ ab. stimme/liste.js ordnet jedem Satz eine Datei zu.
// Ein Teil ist { s: Sprecher, t: Text }. Sprecher: "v" Vorlesestimme, "w" Wido und Fino, "m" Mina.
// Fehlt eine Datei oder lädt sie nicht, meldet spiele() das, und lern.js nimmt die Stimme des Geräts.
window.stimme = (function () {
  var WARTEN = 5000, MERKEN = 60;
  var liste = window.stimmDateien || {};
  var kann = typeof window.Audio === "function" && typeof window.fetch === "function" && !!(window.URL && URL.createObjectURL);
  var audio = kann ? new Audio() : null;
  var geladen = {}, folge = [], nummer = 0;

  function datei(teil) {
    var l = liste[teil.s];
    return l && Object.prototype.hasOwnProperty.call(l, teil.t) ? "stimme/" + l[teil.t] + ".mp3" : "";
  }
  function laden(teil) {
    var pfad = kann ? datei(teil) : "";
    if (!pfad) return Promise.reject(new Error("keine Datei"));
    if (!geladen[pfad]) {
      geladen[pfad] = fetch(pfad).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.blob();
      }).then(function (b) { return URL.createObjectURL(b); });
      geladen[pfad].catch(function () { delete geladen[pfad]; });
      folge.push(pfad);
      if (folge.length > MERKEN) {
        var alt = folge.shift(), weg = geladen[alt];
        delete geladen[alt];
        if (weg) weg.then(function (u) { URL.revokeObjectURL(u); }, function () {});
      }
    }
    return geladen[pfad];
  }

  function stopp() {
    nummer += 1;
    if (!audio) return;
    audio.onended = audio.onerror = null;
    audio.pause();
  }
  // fertig(true) nach dem Ende, fertig(false), wenn die Datei fehlt oder nicht spielt
  function spiele(teil, fertig) {
    stopp();
    var meine = nummer, erledigt = false;
    function ende(ok) {
      if (erledigt || meine !== nummer) return;
      erledigt = true;
      clearTimeout(uhr);
      audio && (audio.onended = audio.onerror = null);
      fertig(ok);
    }
    var uhr = setTimeout(function () { ende(false); }, WARTEN);
    laden(teil).then(function (url) {
      if (erledigt || meine !== nummer) return;
      clearTimeout(uhr);
      audio.onended = function () { ende(true); };
      audio.onerror = function () { ende(false); };
      audio.src = url;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { ende(false); });
    }).catch(function () { ende(false); });
  }

  // iPad und iPhone erlauben Ton erst nach einer Berührung: beim ersten Tippen kurz Stille abspielen.
  function freischalten() {
    ["click", "keydown"].forEach(function (e) { document.removeEventListener(e, freischalten, true); });
    if (!audio.paused || audio.src) return;
    var kopf = "RIFF\x34\0\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data\x10\0\0\0";
    audio.src = "data:audio/wav;base64," + btoa(kopf + "\x80\x80\x80\x80\x80\x80\x80\x80\x80\x80\x80\x80\x80\x80\x80\x80");
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
  }
  if (kann) ["click", "keydown"].forEach(function (e) { document.addEventListener(e, freischalten, true); });

  return {
    kann: kann,
    hat: function (teil) { return !!datei(teil); },
    vorladen: function (teile) { teile.forEach(function (t) { laden(t).catch(function () {}); }); },
    spiele: spiele,
    stopp: stopp
  };
})();
