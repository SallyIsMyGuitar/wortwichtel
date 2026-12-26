# Wortwichtel

[Wortwichtel spielen](https://sallyismyguitar.github.io/wortwichtel/) · [Datenschutz](https://sallyismyguitar.github.io/wortwichtel/datenschutz.html)

Ein deutsches Lesespiel für den Anfangsunterricht. Kinder helfen Wido beim Hausbau und richten das Wichteldorf ein.

- 49 Stufen mit 490 Aufgaben in vier Bereichen: Buchstaben (10 Stufen, für Kindergartenkinder), Silben (10 Stufen), Wörter (14 Stufen) und Sätze (15 Stufen).
- Buchstaben ohne Lesen: gleichen Buchstaben finden, groß und klein zuordnen, Buchstaben hören, Anfangsbuchstaben zum Bild und Bild zum Buchstaben. Wido liest jede Aufgabe vor.
- Nach einer richtigen Antwort liest Wido das gelesene Wort oder den Satz noch einmal vor. Bei Texten ist es der Satz, in dem die Antwort steht. Erst danach geht es weiter.
- Wörter bauen: Das Kind tippt Silben oder Buchstaben in der richtigen Reihenfolge an.
- Jede Runde hat 6 Aufgaben. Sie werden aus den 10 Aufgaben der Stufe gezogen, zuerst die noch nicht gespielten.
- Die Startseite ist ein kleines 3D-Dorf mit Fluss, Wald und Wichteln. Kinder können es verschieben, vergrößern und antippen. Morgens, abends und nachts ändert sich das Licht.
- Jede neu geschaffte Stufe bringt ein Geschenk für das Dorf: erst Widos Haus, dann Möbel und Nachbarn, dann Schmuck. Während der Runde bringen die Wichtel nach jeder richtigen Antwort ein Teil zur Baustelle.
- Wassermühle, Windmühle, Holzhütte und Sternwarte wachsen mit den geschafften Stufen ihres Bereichs. Nach 60 % der Stufen sind sie fertig.
- Übungsarten: Silbe zum Wort, Silbe zum Bild, Silben zusammensetzen, Wort zum Bild, Bild zum Wort mit ähnlichen Wörtern, Satz zum Bild, Ja-oder-Nein-Sätze, Lückensätze und kleine Texte mit Frage.
- Schwierige Laute kommen nach und nach dazu: au, ei, eu, sch, ch, ie, ä, ö, ü, Bl, St, Sp, pf, ck, ß.
- Ab 2 Sternen öffnet sich die nächste Stufe. Geschaffte Stufen lassen sich jederzeit wiederholen.
- Eine Aufgabe mit Fehler kommt am Ende derselben Runde noch einmal, höchstens drei pro Runde. Sterne und Punkte zählen nur beim ersten Mal.
- Pro Runde kommen bis zu zwei Wiederholungen aus früheren Fehlern hinzu.
- Am Ende der Runde liest Wido das Ergebnis vor. Die Lautsprechertaste wiederholt es, auch bei ausgeschaltetem Ton.
- Schwierige Aufgaben üben: Ab 3 offenen Fehlern gibt es auf der Startseite eine eigene Übungsrunde ohne Punkte und Sterne.
- Lernstand für Erwachsene in den Einstellungen: Stand je Bereich, Aufgaben, die noch schwerfallen, und Spielstand löschen.
- Lesehilfen für Erwachsene zum Einschalten: Silben in Farbe und Großbuchstaben.
- Auf Tablet und Telefon lässt sich das Spiel auf den Home-Bildschirm legen. Es startet dann ohne Adresszeile. Je nach Gerät hat es dort einen eigenen Spielstand.

## Lokal spielen

Repository herunterladen und im Projektordner `python3 -m http.server 8000 --bind 127.0.0.1` starten. Dann [das Spiel öffnen](http://127.0.0.1:8000/). Es gibt keine Paketinstallation und keinen Build. GitHub Pages veröffentlicht den Stammordner von `main` direkt.

## Mitwirken

- `index.html` enthält Oberfläche, SVG-Zeichnungen und Spielablauf.
- `tasks.js` enthält die Übungen und die Namen der Lesestufen. Jede Lösung hat einen nullbasierten Index. Oben in der Datei stehen die Übungsarten.
- `silben.js` trennt Wörter für die Lesehilfe in Silben. Falsch getrennte Wörter kommen in die Liste der Ausnahmen.
- `lern.js` verwaltet Wiederholungen, Übungsrunden und die Sprachausgabe.
- `stimme.js` spielt die Sprachdateien aus `stimme/` ab. `stimme/liste.js` ordnet jedem Satz eine Datei zu. Fehlt eine, spricht die Stimme des Geräts.
- Neue oder geänderte Texte: `node werkzeug/stimme-liste.js > liste.json`, dann `werkzeug/stimme_erzeugen.py` starten (Aufruf steht oben in der Datei). Es erzeugt nur, was fehlt.
- Klingt eine Aufnahme falsch: `werkzeug/pruefseite.html` über den lokalen Server öffnen, Fehler markieren und die Fehlerliste kopieren. Dann `werkzeug/stimme_erzeugen.py` mit `--neu fehler.txt` starten. Hilft das nicht, in der Datei die Lautschrift des Wortes ergänzen.
- Die Stimmen bekommen jeden Text als SSML mit fester Sprache Deutsch. Silben und Selbstlaute stehen dort in Lautschrift. Auf dem Bildschirm ändert das nichts.
- `wald.js`, `wido.js` und `dorf.js` liefern die Geschichten und Belohnungen.
- `manifest.webmanifest` und `icon-*.png` sind für den Home-Bildschirm. Die Bilder zeigen die Mütze aus `favicon.svg` ohne runde Ecken und mit freiem Rand.
- `dorf3d.js` baut das 3D-Dorf aus dem Spielstand auf und bewegt es. Oben stehen alle Plätze. `modelle3d.js` enthält Häuser, Wichtel und Geschenke, `landschaft3d.js` Gelände, Wege, Wasser und Pflanzen.
- Neues Geschenk: in `dorf.js` hinten anhängen, in `modelle3d.js` ein Modell und in `dorf3d.js` einen Platz ergänzen (jeweils `SCHMUCK`, gleiche Reihenfolge). Ohne Modell zeigt das Dorf das Emoji.
- Ohne WebGL 2 erscheint das gezeichnete Dorf aus `index.html`. Wer im System „Bewegung reduzieren“ einschaltet, sieht ein stehendes 3D-Dorf.

Vor Änderungen [AGENTS.md](AGENTS.md) lesen.

## Ton und Datenschutz

Der Spielstand bleibt im lokalen Browser-Speicher. Kein Konto, kein Tracking. GitHub Pages protokolliert IP-Adressen. Ansagen kommen als Sprachdateien von derselben Seite. Nur wenn eine Datei fehlt oder nicht lädt, spricht die Web Speech API und bevorzugt lokale deutsche Stimmen. Je nach Anbieter können Texte dabei extern verarbeitet werden. Ohne Ton ist das Spiel auch visuell spielbar. [Details](datenschutz.html)

## Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE). Die Effekttöne erzeugt Web Audio zur Laufzeit. Die Sprachdateien in `stimme/` sind mit KI erzeugt (fobizz, Stimmen Seraphina, Florian und Ada) und nicht Teil der MIT-Lizenz. Lokale Testaufnahmen mit der macOS-Stimme Anna sind gemäß den [Nutzungsbedingungen für Systemstimmen](https://images.apple.com/legal/sla/docs/macOS27.pdf) von der Veröffentlichung ausgeschlossen.

Das 3D-Dorf nutzt [three.js](https://threejs.org) 0.182.0 (MIT-Lizenz, siehe [three/LICENSE](three/LICENSE)). Die beiden Dateien im Ordner `three/` stammen unverändert aus dem npm-Paket. Alle 3D-Modelle sind eigene und entstehen zur Laufzeit im Code.

Die Schulschrift ist [ABeeZee](https://github.com/google/fonts/tree/main/ofl/abeezee) von Anja Meiners. Sie steht unter der SIL Open Font License 1.1, siehe [schrift/OFL.txt](schrift/OFL.txt). Sie hat ein einstöckiges a und l und t mit Bogen, so wie die Druckschrift in der Grundschule. Die Datei liegt im Ordner `schrift/` und wird nicht von einem fremden Server geladen.
