#!/usr/bin/env python3
"""Build definitions.json for the Compound Words game.

Collects every word the game can show (hidden stems, visible stems and compound
words) from public/games/compound-words/words.json and looks each up in
Chicktionary's dictionary (public/games/chicktionary/wordlist.txt). "@BASE pos"
entries are resolved to "(pos) form of BASE: <base definition>".

Run from the repo root:  python3 tools/compound_words_defs.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GAME = ROOT / "public/games/compound-words"
WORDLIST = ROOT / "public/games/chicktionary/wordlist.txt"

entries = json.loads((GAME / "words.json").read_text())
words = set()
for key, entry in entries.items():
    words.update(piece.strip(" -") for piece in key.split(","))
    for h in entry["hidden"]:
        words.add(h["stem_word"])
        words.update(w.strip() for w in h["compound_words"].split(","))
words.discard("")

defs = {}
for line in WORDLIST.read_text().splitlines():
    word, tab, d = line.partition("\t")
    if tab:
        defs[word.strip().upper()] = d.strip()

def define(w):
    d = defs.get(w)
    if d is None:
        return None
    m = re.match(r"^@([A-Z]+)\s*(.*)$", d)
    if m:
        base = re.sub(r"^\([^)]*\)\s*", "", re.sub(r"^@\S+\s*", "", defs.get(m[1], "")))
        d = (f"({m[2]}) " if m[2] else "") + f"form of {m[1]}" + (f": {base}" if base else "")
    return d

out = {w: d for w in sorted(words) if (d := define(w))}
(GAME / "definitions.json").write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
print(f"{len(words)} words, {len(out)} with definitions ({len(out) * 100 // len(words)}%)")
