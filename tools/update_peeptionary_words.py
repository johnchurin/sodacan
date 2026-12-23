#!/usr/bin/env python3
"""Copy Peeptionary's word lists from the tionary repo, leaving out blocked words.

The tionary repo (github.com/johnchurin/tionary) generates easy_words.json, hard_words.json
and good_seeds.json in its words/ folder. This copies them into chicktionary/peeptionary/,
removing the words in chicktionary/peeptionary-blocklist.txt from the answers (easy words)
and the seed words, and adding them to the hard words instead.

Run from the repo root:  python3 tools/update_peeptionary_words.py /path/to/tionary/words
then rebuild:            cd chicktionary && npm run build:peeptionary
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "chicktionary/peeptionary"
BLOCKLIST = ROOT / "chicktionary/peeptionary-blocklist.txt"

if len(sys.argv) != 2:
    sys.exit(__doc__)
src = Path(sys.argv[1])

blocked = set()
for line in BLOCKLIST.read_text().splitlines():
    word = line.split("#", 1)[0].strip().upper()
    if word:
        blocked.add(word)

def load(name):
    return json.loads((src / name).read_text())

def save(name, words):
    (OUT / name).write_text(json.dumps(sorted(words), indent=2) + "\n")

easy, hard, seeds = load("easy_words.json"), load("hard_words.json"), load("good_seeds.json")
dropped = sorted(set(easy) & blocked)
save("easy_words.json", set(easy) - blocked)
save("hard_words.json", set(hard) | set(dropped))
save("good_seeds.json", set(seeds) - blocked)
print(f"easy: {len(easy)} -> {len(set(easy) - blocked)}, hard: {len(hard)} -> {len(set(hard) | set(dropped))}, "
      f"seeds: {len(seeds)} -> {len(set(seeds) - blocked)}")
print("blocked:", " ".join(dropped))
