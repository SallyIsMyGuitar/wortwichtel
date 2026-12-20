# Wortwichtel

[Wortwichtel spielen](https://sallyismyguitar.github.io/wortwichtel/) · [Datenschutz](https://sallyismyguitar.github.io/wortwichtel/datenschutz.html)

Ein deutsches Lesespiel für den Anfangsunterricht. Kinder helfen Wido beim Hausbau und richten das Wichteldorf ein. 18 Aufgaben führen von Anfangssilben über Wörter zu kurzen Sätzen. Pro Runde kommen bis zu zwei Wiederholungen aus früheren Fehlern hinzu.

## Lokal spielen

Repository herunterladen und im Projektordner `python3 -m http.server 8000 --bind 127.0.0.1` starten. Dann [das Spiel öffnen](http://127.0.0.1:8000/). Es gibt keine Paketinstallation und keinen Build. GitHub Pages veröffentlicht den Stammordner von `main` direkt.

## Mitwirken

- `index.html` enthält Oberfläche, SVG-Zeichnungen und Spielablauf.
- `tasks.js` enthält die Übungen. Jede Lösung hat einen nullbasierten Index.
- `lern.js` verwaltet Wiederholungen und die Sprachausgabe.
- `wald.js`, `wido.js` und `dorf.js` liefern die Geschichten und Belohnungen.

Vor Änderungen [AGENTS.md](AGENTS.md) lesen.

## Ton und Datenschutz

Der Spielstand bleibt im lokalen Browser-Speicher. Kein Konto, kein Tracking. GitHub Pages protokolliert IP-Adressen. Die Web Speech API bevorzugt lokale deutsche Stimmen. Je nach Anbieter können Ansagen und Spielwörter extern verarbeitet werden. Ohne unterstützte Stimme ist das Spiel auch visuell spielbar. [Details](datenschutz.html)

## Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE). Die Effekttöne erzeugt Web Audio zur Laufzeit. Es werden keine Stimmen oder Sprachaufnahmen mitgeliefert. Lokale Testaufnahmen mit der macOS-Stimme Anna sind gemäß den [Nutzungsbedingungen für Systemstimmen](https://images.apple.com/legal/sla/docs/macOS27.pdf) von der Veröffentlichung ausgeschlossen.
