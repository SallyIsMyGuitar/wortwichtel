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


# Kurze Silben buchstabiert die Stimme sonst („Fe“ als „F E“). So geschrieben spricht sie die Silbe.
LAUTE = {"Fe": "Feh", "Ga": "Gah", "Gi": "Gie", "Ki": "Kie", "Kä": "Käh", "Lö": "Löh", "Lu": "Luh", "Ma": "Mah",
         "Mo": "Moh", "Mu": "Muh", "Mö": "Möh", "Na": "Nah", "No": "Noh", "Pi": "Pie", "Pu": "Puh", "Ra": "Rah",
         "Ro": "Roh", "Sa": "Sah", "Ti": "Tih", "To": "Toh", "Wa": "Wah", "Ze": "Zeh", "Zi": "Zie", "Ba": "Bah",
         "Bo": "Boh", "Da": "Dah", "Do": "Doh", "Fa": "Fah", "Ha": "Hah", "Ho": "Hoh", "Ka": "Kah", "La": "Lah",
         "Schu": "Schuh", "Eu": "Oi"}
GETRENNT = {"Ba-na-ne": "Bah-nah-ne", "Ha-se": "Haase", "Ho-se": "Hoh-se", "Kä-se": "Kääse", "Na-se": "Naase",
            "Ra-ke-te": "Rakeete", "Ze-bra": "Zeh-bra", "Ro-se": "Rohse", "Lö-we": "Löhwe", "Wol-ke": "Wolke",
            "Nu-deln": "Nuh-deln", "Gi-tar-re": "Gitarre"}


def sprechbar(text):
    text = re.sub(r"[„“]", "", text)
    if text == "Ohr.":
        return "Ohr"   # mit Punkt hängt die Stimme ein Geräusch an
    text = re.sub(r"(beginnt mit |Wo steht )(\w+)", lambda m: m[1] + LAUTE.get(m[2], m[2]), text)
    return re.sub(r"\w+(?:-\w+)+", lambda m: GETRENNT.get(m[0], m[0]), text)


def name(teil):
    return teil["s"] + "-" + hashlib.sha1((STIMMEN[teil["s"]] + "|" + sprechbar(teil["t"])).encode()).hexdigest()[:10]


async def arbeiter(nr, schlange, roh, server, fehler):
    ausgabe = roh / f"arbeiter{nr}"   # eigener Ordner: der Server benennt Dateien nur sekundengenau
    ausgabe.mkdir(parents=True, exist_ok=True)
    p = StdioServerParameters(command=server, args=[], env={**os.environ, "FOBIZZ_OUTPUT_DIR": str(ausgabe)})
    async with stdio_client(p) as (r, w), ClientSession(r, w) as s:
        await s.initialize()
        while schlange:
            teil = schlange.pop(0)
            for versuch in range(3):
                antwort = await s.call_tool("konverter", {"art": "vorlesen", "text": sprechbar(teil["t"]), "sprache": "de",
                                                          "stimme": STIMMEN[teil["s"]]})
                text = " ".join(getattr(c, "text", "") for c in antwort.content)
                m = re.search(r"Audiodatei: (.+\.mp3)", text)
                if m:
                    shutil.move(m[1], roh / (name(teil) + ".mp3"))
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
