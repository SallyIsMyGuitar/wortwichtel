# Wortwichtel

Diese Regeln gelten für Codex, Claude und Vibe.

- Änderungen im Team nach Dateien aufteilen. Aufgaben und Texte auf Deutsch für Leseanfänger schreiben.
- Statische Dateien im Stammordner von main halten. Relative Pfade verwenden und unter /wortwichtel/ testen. Kein Build, keine eigenen Deployment-Workflows, keine Schlüssel und kein Tracking.
- Spielstand lokal unter wortwichtel: speichern. Bestehende Spielstände erhalten. Keine Namen oder Sprachaufnahmen erfassen.
- Ansagen über die Sprachdateien in `stimme/` abspielen, Web Speech nur als Ersatz. Neue oder geänderte Texte brauchen neue Dateien (siehe README). Keine Aufnahmen von Systemstimmen veröffentlichen. Datenschutz bei Änderungen nachziehen.
- Tasten mindestens 56 × 56 CSS-Pixel groß halten. Stummmodus, Vorlesen, falsche Antworten, Wiederholung, Dorf und Neuladen bei schmalem und breitem Fenster testen.
- Vor dem Push git diff --check ausführen und die Liste der veröffentlichten Dateien prüfen.
