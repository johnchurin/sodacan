#!/usr/bin/env python3
"""Build definitions.json for the Homonyms game.

Looks up every word in public/games/homonyms/homonyms.json in Chicktionary's
dictionary (public/games/chicktionary/wordlist.txt). "@BASE pos" entries are
resolved to "(pos) form of BASE: <base definition>".

Run from the repo root:  python3 tools/homonyms_defs.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GAME = ROOT / "public/games/homonyms"
WORDLIST = ROOT / "public/games/chicktionary/wordlist.txt"

words = {w for entry in json.loads((GAME / "homonyms.json").read_text()) for w in entry["words"]}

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
