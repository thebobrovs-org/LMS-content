"""Narrate an explainer: script.json (display text) -> voice.wav + timeline.json.

    python3 narrate.py <video dir> <build dir>

Each beat in script.json is written as the captions and the transcript should read
(ADK, lookup_ticket, .env). The spoken form comes from pronunciations.json, the
script's own "say" map, and the automatic rules below. Kokoro (kokoro-onnx, voice
af_heart) reads phonemes, so spelled-out acronyms get exact letter phonemes.
"""
import json, os, re, sys
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
VDIR, OUT = sys.argv[1], sys.argv[2]
MODEL_DIR = os.environ.get("KOKORO_DIR", "/tmp/kokoro")
SR = 24000; LEAD = 0.4; BEAT_GAP = 0.3; SCENE_GAP = 0.5; TAIL = 2.0
VOICE, SPEED = "af_heart", 1.08

LETTER = {"A":"ˈeɪ","B":"bˈiː","C":"sˈiː","D":"dˈiː","E":"ˈiː","F":"ˈɛf","G":"dʒˈiː","H":"ˈeɪtʃ","I":"ˈaɪ","J":"dʒˈeɪ",
          "K":"kˈeɪ","L":"ˈɛl","M":"ˈɛm","N":"ˈɛn","O":"ˈoʊ","P":"pˈiː","Q":"kjˈuː","R":"ˈɑːɹ","S":"ˈɛs","T":"tˈiː",
          "U":"jˈuː","V":"vˈiː","W":"dˈʌbəljuː","X":"ˈɛks","Y":"wˈaɪ","Z":"zˈiː","two":"tˈuː"}
SPECIAL = {"J-SON": "dʒˈeɪsən"}
SPELLED = re.compile(r"\b((?:[A-Z]|two)(?:-(?:[A-Z]|two))+|J-SON)('?s)?\b")

def spoken(text, lex):
    """Display text -> the words the voice reads (still plain text, with spelled acronyms as A-D-K)."""
    keys = sorted(lex, key=len, reverse=True)
    pat = re.compile("|".join(r"(?<![\w.])" + re.escape(k) + r"(?![\w])" if k[0].isalnum() or k[0] in "_" else re.escape(k) + r"(?![\w])" for k in keys))
    s = pat.sub(lambda m: lex[m.group(0)], text)
    s = re.sub(r"\b([A-Za-z_]+)\.([a-z_]+)\b", r"\1 dot \2", s)                     # tool_context.state -> tool_context dot state
    s = re.sub(r"\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b", lambda m: m.group(0).replace("_", " "), s)   # snake_case
    s = re.sub(r"\b[A-Z][a-z]+(?:[A-Z][a-z]+)+\b", lambda m: re.sub(r"(?<!^)(?=[A-Z])", " ", m.group(0)), s)  # CamelCase
    s = re.sub(r"(?<![-\w])([A-Z]{2,5})(s?)\b", lambda m: "-".join(m.group(1)) + ("'s" if m.group(2) else ""), s)     # ADK -> A-D-K
    return s

def phonemes(text, tok):
    out, pos = [], 0
    for m in SPELLED.finditer(text):
        chunk = text[pos:m.start()]
        if chunk.strip(): out.append(tok.phonemize(chunk, "en-us"))
        word = m.group(1)
        if word in SPECIAL: ph = SPECIAL[word]
        else:
            parts = [LETTER[p] for p in word.split("-")]
            ph = " ".join([p.replace("ˈ", "ˌ") for p in parts[:-1]] + [parts[-1]])
        out.append(ph + ("z" if m.group(2) else "")); pos = m.end()
    chunk = text[pos:]
    if chunk.strip(): out.append(tok.phonemize(chunk, "en-us"))
    return re.sub(r" ([,.;:!?])", r"\1", " ".join(o.strip() for o in out if o.strip()))

def main():
    script = json.load(open(os.path.join(VDIR, "script.json")))
    lex = {k: v for k, v in json.load(open(os.path.join(HERE, "pronunciations.json"))).items() if not k.startswith("_")}
    lex.update(script.get("say", {}))
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(MODEL_DIR, "kokoro-v1.0.onnx"), os.path.join(MODEL_DIR, "voices-v1.0.bin"))
    scenes, chunks, t = [], [np.zeros(int(LEAD * SR), dtype=np.float32)], LEAD
    spoken_log = []
    for si, s in enumerate(script["scenes"]):
        sc = {"id": s["id"], "start": t - (LEAD if si == 0 else SCENE_GAP / 2), "beats": []}
        for bi, txt in enumerate(s["beats"]):
            say = spoken(txt, lex); spoken_log.append(say)
            a, sr = k.create(phonemes(say, k.tokenizer), voice=VOICE, speed=SPEED, lang="en-us", is_phonemes=True)
            assert sr == SR
            a = a.astype(np.float32); d = len(a) / SR
            sc["beats"].append({"t": round(t, 3), "d": round(d, 3)})
            chunks.append(a); t += d
            last = si == len(script["scenes"]) - 1 and bi == len(s["beats"]) - 1
            gap = TAIL if last else BEAT_GAP if bi < len(s["beats"]) - 1 else SCENE_GAP
            chunks.append(np.zeros(int(gap * SR), dtype=np.float32)); t += gap
        scenes.append(sc)
    total = sum(len(c) for c in chunks) / SR
    for i, sc in enumerate(scenes): sc["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else total
    os.makedirs(OUT, exist_ok=True)
    sf.write(os.path.join(OUT, "voice.wav"), np.concatenate(chunks), SR)
    json.dump({"total": total, "scenes": scenes}, open(os.path.join(OUT, "timeline.json"), "w"), indent=1)
    open(os.path.join(OUT, "spoken.txt"), "w").write("\n".join(spoken_log) + "\n")
    print(f"narrated {len(spoken_log)} beats, {total:.1f} s")

if __name__ == "__main__":
    main()
