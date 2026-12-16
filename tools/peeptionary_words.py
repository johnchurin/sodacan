#!/usr/bin/env python3
"""Build Peeptionary's word list.

Keeps the words from chicktionary/peeptionary-source/google-10000-english-no-swears.txt
(from github.com/first20hours/google-10000-english) that are also in Chicktionary's
dictionary (chicktionary/public/wordlist.txt). This drops the abbreviations, names,
brands and fragments the web-based list contains. Writes chicktionary/peeptionary/words.txt,
then rebuild with `npm run build:peeptionary` in chicktionary/.

Run from the repo root:  python3 tools/peeptionary_words.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "chicktionary/peeptionary-source/google-10000-english-no-swears.txt"
DICTIONARY = ROOT / "chicktionary/public/wordlist.txt"
OUT = ROOT / "chicktionary/peeptionary/words.txt"

dictionary = {line.split("\t", 1)[0].strip().upper() for line in DICTIONARY.read_text().splitlines()}
words = [w.strip().upper() for w in SOURCE.read_text().splitlines() if w.strip()]
kept = [w for w in words if w in dictionary]
OUT.write_text("\n".join(kept) + "\n")
print(f"{len(words)} words in source, {len(kept)} kept, {len(words) - len(kept)} dropped")
