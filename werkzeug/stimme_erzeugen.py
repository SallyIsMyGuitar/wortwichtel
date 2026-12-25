"""Erzeugt fehlende Sprachdateien mit dem fobizz-MCP-Server und schreibt stimme/liste.js.

Aufruf: python stimme_erzeugen.py liste.json ROHORDNER --server /pfad/zu/fobizz/start.sh [--nur N]
Die Liste kommt aus werkzeug/stimme-liste.js. Schon vorhandene Rohdateien werden nicht neu erzeugt.
Braucht das Paket mcp und ffmpeg. Keine Zugangsdaten in diesem Ordner: die verwaltet der MCP-Server.
"""
import argparse, asyncio, hashlib, json, os, re, shutil, subprocess, sys
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

STIMMEN = {"v": "azure_speech_seraphina", "w": "openai_fable", "m": "azure_speech_ada"}
LAUTER = {"v": 6, "w": 6, "m": 0}   # dB, damit alle Stimmen gleich laut klingen
ZIEL = Path(__file__).resolve().parent.parent / "stimme"
ARBEITER = 3


# Kurze Silben buchstabiert die Stimme sonst („Fe“ als „F E“, „Mah“ sogar als Milliamperestunden). So geschrieben spricht sie die Silbe.
LAUTE = {"Fe": "Fee", "Ga": "Gah", "Ki": "Kie", "Kä": "Käh", "Lö": "Löh", "Lu": "Luh", "Ma": "Maah",
         "Mo": "Moh", "Mu": "Muh", "Mö": "Möö", "Na": "Nah", "No": "Noh", "Pi": "Pie", "Pu": "Puh", "Ra": "Rah",
         "Ro": "Roh", "Sa": "Sah", "Ti": "Tih", "To": "Toh", "Wa": "Wah", "Ze": "Zeh", "Zi": "Zie", "Ba": "Bah",
         "Bo": "Boh", "Da": "Dah", "Do": "Doh", "Fa": "Fah", "Ha": "Hah", "Ho": "Hoh", "Ka": "Kah", "La": "Lah",
         "Schu": "Schuh", "Eu": "Oi"}
GETRENNT = {"Ba-na-ne": "Bah-nah-ne", "Ha-se": "Haase", "Ho-se": "Hoh-se", "Kä-se": "Kääse", "Na-se": "Naase",
            "Ra-ke-te": "Rakeete", "Ze-bra": "Zeh-bra", "Ro-se": "Rohse", "Lö-we": "Löhwe", "Wol-ke": "Wolke",
            "Nu-deln": "Nuh-deln", "Gi-tar-re": "Gitarre"}


def sprechbar(text):
    text = re.sub(r"[„“]", "", text)
    text = re.sub(r"^1 von", "Einer von", text).replace("hast 1 von", "hast einen von")
    if text == "Ohr.":
        return "Ohr"   # mit Punkt hängt die Stimme ein Geräusch an
    text = re.sub(r"(beginnt mit |Wo steht )(\w+)", lambda m: m[1] + LAUTE.get(m[2], m[2]), text)
    return re.sub(r"\w+(?:-\w+)+", lambda m: GETRENNT.get(m[0], m[0]), text)


# Einzelne Wörter wie „Krone“ oder „Tiger“ spricht die Vorlesestimme sonst englisch aus.
# Ein deutscher Satz davor hält sie im Deutschen. Er wird nach dem Erzeugen abgeschnitten.
VORSATZ = "Jetzt hörst du ein deutsches Wort. "
# Diese Wörter klingen mit einem anderen Satz davor deutlicher.
VORSATZ_2 = "Hör gut zu, wir lesen zusammen: "
MIT_VORSATZ_2 = {"Löwe.", "Wolf.", "Pferd.", "Eule.", "Bus.", "Baum."}


def auftrag(teil):
    text = sprechbar(teil["t"])
    kurz = len(text.split()) <= 4 and not re.search(r"[.!?:] ", text)
    return (VORSATZ_2 if text in MIT_VORSATZ_2 else VORSATZ) + text if teil["s"] == "v" and kurz else text


def name(teil):
    return teil["s"] + "-" + hashlib.sha1((STIMMEN[teil["s"]] + "|" + auftrag(teil)).encode()).hexdigest()[:10]


def vorsatz_abschneiden(quelle, ziel):
    """Schneidet hinter der längsten Pause nach dem Vorsatz. False, wenn keine Pause zu finden ist."""
    e = subprocess.run(["ffmpeg", "-i", quelle, "-af", "silencedetect=n=-40dB:d=0.12", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    dauer = float(re.search(r"Duration: 00:00:([\d.]+)", e)[1])
    pausen = [(float(lang), float(ende)) for ende, lang in re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", e)]
    pausen = [x for x in pausen if 1.2 < x[1] < dauer - 0.2]
    if not pausen:
        return False
    start = max(pausen)[1] - 0.12
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", quelle, "-af",
                    f"atrim=start={start:.3f},asetpts=PTS-STARTPTS,asetnsamples=1152", "-b:a", "128k", str(ziel)], check=True)
    return True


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
                ziel = roh / (name(teil) + ".mp3")
                if m and not auftrag(teil).startswith((VORSATZ, VORSATZ_2)):
                    shutil.move(m[1], ziel)
                    break
                if m and vorsatz_abschneiden(m[1], ziel):
                    break
                print("Fehler:", teil, text[:200], flush=True)
                await asyncio.sleep(5 * (versuch + 1))
            else:
                fehler.append(teil)
                if len(fehler) >= 10:
                    schlange.clear()   # vermutlich Limit erreicht
            if len(schlange) % 50 == 0:
                print("noch", len(schlange), flush=True)


def umwandeln(teil, roh):
    """Mono, Stille am Rand weg (leise Zischlaute wie bei „Schiff“ bleiben), gleich laut, kleine Datei."""
    ziel = ZIEL / (name(teil) + ".mp3")
    stille = "silenceremove=start_periods=1:start_threshold=-65dB:start_silence=0.08"
    laut = f"volume={LAUTER[teil['s']]}dB,alimiter=limit=0.9:level=false"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(roh / ziel.name), "-af",
                    f"{stille},areverse,{stille.replace('0.08', '0.15')},areverse,{laut}", "-ac", "1", "-ar", "24000",
                    "-b:a", "48k", "-map_metadata", "-1", str(ziel)], check=True)


async def main():
    a = argparse.ArgumentParser()
    a.add_argument("liste"); a.add_argument("roh"); a.add_argument("--server", required=True); a.add_argument("--nur", type=int)
    a = a.parse_args()
    roh = Path(a.roh); roh.mkdir(parents=True, exist_ok=True); ZIEL.mkdir(exist_ok=True)
    alle = json.loads(Path(a.liste).read_text())
    offen = [t for t in alle if not (roh / (name(t) + ".mp3")).exists() and not (ZIEL / (name(t) + ".mp3")).exists()][:a.nur]
    print(len(alle), "Sätze,", len(offen), "zu erzeugen", flush=True)
    fehler = []
    if offen:
        await asyncio.gather(*(arbeiter(i, offen, roh, a.server, fehler) for i in range(min(ARBEITER, len(offen)))))
    liste = {s: {} for s in STIMMEN}
    for t in alle:
        n = name(t)
        if (roh / (n + ".mp3")).exists() and not (ZIEL / (n + ".mp3")).exists():
            umwandeln(t, roh)
        if (ZIEL / (n + ".mp3")).exists():
            liste[t["s"]][t["t"]] = n
    gebraucht = {n for l in liste.values() for n in l.values()}
    (ZIEL / "liste.js").write_text("// Erzeugt von werkzeug/stimme_erzeugen.py. Nicht von Hand ändern.\nwindow.stimmDateien = "
                                   + json.dumps(liste, ensure_ascii=False, indent=0) + ";\n")
    print("fertig:", len(gebraucht), "Dateien, Fehler:", len(fehler))
    print("nicht mehr gebraucht:", *[f.name for f in ZIEL.glob("*.mp3") if f.stem not in gebraucht])

asyncio.run(main())
