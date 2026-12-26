"""Erzeugt Sprachdateien mit dem fobizz-MCP-Server und schreibt stimme/liste.js.

Aufruf: python stimme_erzeugen.py liste.json ROHORDNER --server /pfad/zu/fobizz/start.sh [--neu AUSWAHL] [--nur N] [--aufraeumen]
Die Liste kommt aus werkzeug/stimme-liste.js. Braucht das Paket mcp und ffmpeg.
Keine Zugangsdaten in diesem Ordner: die verwaltet der MCP-Server.

Ohne --neu entsteht nur, was in stimme/liste.js fehlt. Vorhandene Aufnahmen bleiben, wie sie sind.
--neu AUSWAHL   erzeugt gezielt neu, ohne alte Rohdateien oder MP3-Dateien zu verwenden. AUSWAHL ist „alle“ oder eine
                Textdatei mit einem Dateinamen (v-1234567890) oder Satz pro Zeile. Jede neue Aufnahme bekommt einen neuen
                Dateinamen. liste.js zeigt erst darauf, wenn die Aufnahme fertig und geprüft ist.
--aufraeumen    löscht MP3-Dateien, die in liste.js nicht mehr vorkommen.
"""
import argparse, array, asyncio, hashlib, json, math, os, re, shutil, subprocess, sys, time
from pathlib import Path
from xml.sax.saxutils import escape

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

STIMMEN = {"v": "azure_speech_seraphina", "w": "azure_speech_florian", "m": "azure_speech_ada"}
# Die Azure-Stimmen sind mehrsprachig und raten die Sprache: „Dose.“ oder „Note.“ allein klingt dann englisch.
# Sie verstehen SSML, wenn der ganze Text ein SSML-Dokument ist. Nur Teile davon würden vorgelesen.
# Die OpenAI-Stimmen von fobizz verstehen kein SSML und klingen auf Deutsch leicht englisch. Deshalb hier nur Azure.
AZURE = {"azure_speech_seraphina": "de-DE-SeraphinaMultilingualNeural",
         "azure_speech_florian": "de-DE-FlorianMultilingualNeural", "azure_speech_ada": "en-GB-AdaMultilingualNeural"}
PEGEL = -16.5   # dBFS in den lauten Teilen, damit alle Aufnahmen gleich laut klingen
ZIEL = Path(__file__).resolve().parent.parent / "stimme"
ARBEITER = 4

# Lautschrift (IPA). Jede Silbe klingt wie im Lernwort der Aufgabe, zum Beispiel Ki wie in Kino.
# Ä steht ohne Längenzeichen: „ɛː“ allein zieht die Stimme zu „ey“, „ɛ“ bleibt ein klares Ä.
SILBEN = {"Au": "aʊ̯", "Ba": "baː", "Bo": "boː", "Da": "daː", "Do": "doː", "Ei": "aɪ̯", "Eu": "ɔʏ̯", "Fa": "faː", "Fe": "feː",
          "Ga": "ɡaː", "Gi": "ɡiː", "Ha": "haː", "Ho": "hoː", "Ka": "kaː", "Ki": "kiː", "Kä": "kɛ", "La": "laː", "Lu": "luː",
          "Lö": "løː", "Ma": "maː", "Mo": "moː", "Mu": "muː", "Mö": "møː", "Na": "naː", "No": "noː", "Pi": "piː", "Pu": "puː",
          "Ra": "ʁaː", "Rau": "ʁaʊ̯", "Ro": "ʁoː", "Sa": "zaː", "Schau": "ʃaʊ̯", "Schu": "ʃuː", "Sei": "zaɪ̯", "So": "zoː",
          "Ti": "tiː", "To": "toː", "Wa": "vaː", "Ze": "tseː", "Zi": "tsiː"}
GETRENNT = {"Ba-na-ne": "baː naː nə", "Gi-tar-re": "ɡiː ta ʁə", "Ha-se": "haː zə", "Ho-se": "hoː zə", "Ka-mel": "kaː meːl",
            "Kä-se": "kɛ zə", "La-ma": "laː maː", "Lö-we": "løː və", "Me-lo-ne": "meː loː nə", "Na-se": "naː zə",
            "Nu-deln": "nuː dəln", "Ra-di-o": "ʁaː diː oː", "Ra-ke-te": "ʁaː keː tə", "Ro-se": "ʁoː zə", "So-fa": "zoː faː",
            "Ti-ger": "tiː ɡɐ", "To-ma-te": "toː maː tə", "Wol-ke": "vɔl kə", "Ze-bra": "tseː bʁaː", "Zi-tro-ne": "tsiː tʁoː nə"}
SELBSTLAUTE = {"ah": "aː", "eh": "eː", "ih": "iː", "oh": "oː", "uh": "uː", "äh": "ɛ", "öh": "øː", "üh": "yː"}
ANLAUTE = {"Sch": "ʃ", "St": "ʃt"}
WOERTER = {"Dose": "ˈdoːzə", "Note": "ˈnoːtə", "Ei": "aɪ̯", "Frosch": "fʁɔʃ", "Pe": "peː", "Schaf": "ʃaːf", "Küken": "ˈkyːkən", "Bello": "ˈbɛlo"}
PAUSE = '<break time="1ms"/>'   # ergibt hörbar etwa eine Viertelsekunde und trennt die Silbe sauber vom Satz


def laut(ipa, text):
    return f'<phoneme alphabet="ipa" ph="{ipa}">{text}</phoneme>'


def ssml(text, stimme):
    """Ganzer Satz auf Deutsch, Silben und Selbstlaute in Lautschrift. Fehlt eine Silbe oben, bricht es hier ab."""
    def silbe(m):
        if m[2].endswith("ö"):   # neben einer Pause rutscht „Mö“ zu „Mü“
            return m[1] + laut(SILBEN[m[2]], m[2]) + ("" if m[3] else ".")
        return f'{m[1]}{PAUSE}<prosody rate="-20%">{laut(SILBEN[m[2]], m[2])}</prosody>{PAUSE if m[3] else "."}'
    def getrennt(m):
        return PAUSE.join(laut(i, s) for i, s in zip(GETRENNT[m[0]].split(), m[0].split("-"), strict=True))
    t = escape(re.sub(r"[„“]", "", text))
    # Punkt statt Fragezeichen: Steigt die Stimme auf der Silbe, klingt „Mo“ wie „Mu“.
    t = re.sub(r"(beginnt mit |Wo steht )(\w+)(?:\?|( am Anfang\?))", lambda m: silbe(m) + (m[3] or ""), t)
    t = re.sub(r"\b(?:[A-ZÄÖÜ]\w*)(?:-\w+)+", getrennt, t)
    t = re.sub(r"(zu: |macht )([aeiouäöü]h)\b", lambda m: m[1] + laut(SELBSTLAUTE[m[2]], m[2]), t)
    t = re.sub(r"(Buchstaben nach )(Sch|St)\b", lambda m: m[1] + PAUSE + laut(ANLAUTE[m[2]], m[2]) + PAUSE, t)
    t = re.sub(r"(?<![\w>])(" + "|".join(WOERTER) + r")\b(?!<)", lambda m: laut(WOERTER[m[1]], m[1]), t)
    return ('<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="de-DE">'
            f'<voice name="{AZURE[stimme]}"><lang xml:lang="de-DE">{t}</lang></voice></speak>')


def auftrag(teil):
    text = re.sub(r"^1 von", "Einer von", teil["t"]).replace("hast 1 von", "hast einen von")
    return ssml(text, STIMMEN[teil["s"]])


def neuer_name(teil, belegt):
    """Der Name hängt von Stimme und Auftrag ab. Gibt es ihn schon, kommt eine Nummer dazu: Browser behalten sonst die alte Datei."""
    for nr in range(1000):
        roh = STIMMEN[teil["s"]] + "|" + auftrag(teil) + (f"|{nr}" if nr else "")
        n = teil["s"] + "-" + hashlib.sha1(roh.encode()).hexdigest()[:10]
        if n not in belegt:
            belegt.add(n)
            return n


async def arbeiter(nr, schlange, roh, server, fehler):
    ausgabe = roh / f"arbeiter{nr}"   # eigener Ordner: der Server benennt Dateien nur sekundengenau
    ausgabe.mkdir(parents=True, exist_ok=True)
    p = StdioServerParameters(command=server, args=[], env={**os.environ, "FOBIZZ_OUTPUT_DIR": str(ausgabe)})
    async with stdio_client(p) as (r, w), ClientSession(r, w) as s:
        await s.initialize()
        while schlange:
            teil = schlange.pop(0)
            for versuch in range(3):
                antwort = await s.call_tool("konverter", {"art": "vorlesen", "text": auftrag(teil), "sprache": "de",
                                                          "stimme": STIMMEN[teil["s"]]})
                text = " ".join(getattr(c, "text", "") for c in antwort.content)
                m = re.search(r"Audiodatei: (.+\.mp3)", text)
                if m:
                    shutil.move(m[1], roh / (teil["n"] + ".mp3"))
                    break
                print("Fehler:", teil["t"], text[:200], flush=True)
                await asyncio.sleep(5 * (versuch + 1))
            else:
                fehler.append(teil)
                if len(fehler) >= 10:
                    schlange.clear()   # vermutlich Limit erreicht
            if len(schlange) % 50 == 0:
                print("noch", len(schlange), flush=True)


def werte(datei):
    """Dekodiert nach 24 kHz mono. Leer, wenn ffmpeg einen Fehler meldet."""
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", str(datei), "-ac", "1", "-ar", "24000", "-f", "s16le", "-"], capture_output=True)
    return array.array("h", b"" if p.returncode or p.stderr else p.stdout)


def pegel(x):
    """Lautstärke in dBFS, gemessen nur dort, wo wirklich gesprochen wird. Pausen und kurze Wörter verfälschen sie so nicht."""
    e = [sum(v * v for v in x[i:i + 1200:3]) / 400 for i in range(0, len(x) - 1200, 1200)]
    laute = [v for v in e if v > max(e) / 30] if e and max(e) else []
    return 10 * math.log10(sum(laute) / len(laute) / 32768 ** 2) if laute else -99.0


def umwandeln(quelle, ziel):
    """Mono, Stille am Rand weg (leise Zischlaute wie bei „Schiff“ bleiben), gleich laut, kleine Datei."""
    stille = "silenceremove=start_periods=1:start_threshold=-65dB:start_silence=0.08"
    mono = ziel.with_name(ziel.stem + "-mono.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(quelle), "-ac", "1", "-ar", "24000", str(mono)], check=True)
    lauter = max(-12, min(18, PEGEL - pegel(werte(mono))))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mono), "-af",
                    f"{stille},areverse,{stille.replace('0.08', '0.15')},areverse,volume={lauter:.1f}dB,alimiter=limit=0.8:level=false",
                    "-b:a", "48k", "-map_metadata", "-1", str(ziel)], check=True)
    mono.unlink()


def mangel(teil, datei):
    """Technische Prüfung einer fertigen MP3-Datei. Leerer Text heißt: in Ordnung. Die Aussprache prüft das nicht."""
    x = werte(datei)
    if len(x) < 24000 * 0.25:
        return "beschädigt oder zu kurz"
    spitze = max(map(abs, x))
    if spitze < 2000:
        return "zu leise oder leer"
    if max(max(map(abs, x[:240])), max(map(abs, x[-240:]))) > spitze * 0.05:
        return "Anfang oder Ende abgeschnitten"
    dauer = len(x) / 24000
    if dauer > 1.8 + len(teil["t"]) * 0.13:   # so lang wird es nur, wenn etwas Fremdes vorgelesen wird
        return f"zu lang ({dauer:.1f} s)"
    return ""


def lies_liste():
    datei = ZIEL / "liste.js"
    if not datei.exists():
        return {}
    return json.loads(datei.read_text().split("window.stimmDateien = ")[1].rstrip().rstrip(";"))


def schreib_liste(liste):
    neu = ZIEL / "liste.js.neu"
    neu.write_text("// Erzeugt von werkzeug/stimme_erzeugen.py. Nicht von Hand ändern.\nwindow.stimmDateien = "
                   + json.dumps(liste, ensure_ascii=False, indent=0) + ";\n")
    neu.replace(ZIEL / "liste.js")


def schreib_pruefdaten(liste, neu):
    """Merkt für werkzeug/pruefseite.html, welche Aufnahmen neu sind und noch angehört werden müssen."""
    datei = Path(__file__).resolve().parent / "pruefdaten.js"
    alt = json.loads(datei.read_text().split("window.pruefDaten = ")[1].rstrip().rstrip(";")) if datei.exists() else {}
    daten = {n: neu.get(n) or alt.get(n) for l in liste.values() for n in l.values() if n in neu or n in alt}
    datei.write_text("// Erzeugt von werkzeug/stimme_erzeugen.py: neue Aufnahmen, die noch jemand anhören muss.\nwindow.pruefDaten = "
                     + json.dumps(daten, ensure_ascii=False, indent=0) + ";\n")


async def main():
    a = argparse.ArgumentParser()
    a.add_argument("liste"); a.add_argument("roh"); a.add_argument("--server", required=True); a.add_argument("--nur", type=int)
    a.add_argument("--neu"); a.add_argument("--aufraeumen", action="store_true")
    a = a.parse_args()
    ZIEL.mkdir(exist_ok=True)
    alle = json.loads(Path(a.liste).read_text())
    alt = lies_liste()
    for t in alle:
        n = alt.get(t["s"], {}).get(t["t"])
        t["alt"] = n if n and (ZIEL / (n + ".mp3")).exists() else None
    wahl = set() if a.neu in (None, "alle") else {z.strip().removesuffix(".mp3") for z in Path(a.neu).read_text().splitlines() if z.strip()}
    unbekannt = wahl - {t["alt"] for t in alle} - {t["t"] for t in alle}
    if unbekannt:
        sys.exit("Nicht in der Liste: " + ", ".join(sorted(unbekannt)))
    offen = [t for t in alle if not t["alt"] or a.neu == "alle" or t["alt"] in wahl or t["t"] in wahl][:a.nur]
    belegt = {f.stem for f in ZIEL.glob("*.mp3")}
    for t in offen:
        t["n"] = neuer_name(t, belegt)
    print(len(alle), "Sätze,", len(offen), "zu erzeugen", flush=True)

    roh = Path(a.roh).resolve() / time.strftime("%Y%m%d-%H%M%S")   # jeder Lauf hat eigene Rohdateien, nichts Altes wird benutzt
    roh.mkdir(parents=True)
    fehler, schlange = [], list(offen)
    if offen:
        await asyncio.gather(*(arbeiter(i, schlange, roh, a.server, fehler) for i in range(min(ARBEITER, len(offen)))))
    neu = {}
    for t in offen:
        quelle, probe = roh / (t["n"] + ".mp3"), roh / (t["n"] + "-fertig.mp3")
        if not quelle.exists():
            continue
        umwandeln(quelle, probe)
        m = mangel(t, probe)
        if m:
            print("Nicht übernommen:", t["t"], "–", m)
            fehler.append(t)
            continue
        shutil.copyfile(probe, ZIEL / (t["n"] + ".mp3"))
        t["alt"] = t["n"]   # erst jetzt gilt die neue Aufnahme
        neu[t["n"]] = f"{STIMMEN[t['s']]}, {time.strftime('%d.%m.%Y')}"
    liste = {s: {} for s in STIMMEN}
    for t in alle:
        if t["alt"]:
            liste[t["s"]][t["t"]] = t["alt"]
    schreib_liste(liste)
    schreib_pruefdaten(liste, neu)
    gebraucht = {n for l in liste.values() for n in l.values()}
    uebrig = [f for f in ZIEL.glob("*.mp3") if f.stem not in gebraucht]
    print("fertig:", len(gebraucht), "Dateien,", len(neu), "neu, Fehler:", len(fehler), "| Rohdateien:", roh)
    if a.aufraeumen and not fehler:
        for f in uebrig:
            f.unlink()
        print("gelöscht:", len(uebrig))
    else:
        print("nicht mehr gebraucht:", *[f.name for f in uebrig])
    sys.exit(1 if fehler else 0)


if __name__ == "__main__":
    asyncio.run(main())
