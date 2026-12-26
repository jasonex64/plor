"""M28's two shortcuts, measured (docs/milestones/M28-letter-values.md, 28i): swapping a letter of the day's word, and typing words at random.

Bots, not players. Same seed, same table. Needs numpy and guess-sim.py's word list, unpacked the same way:
    python3 docs/research/m28/shortcuts-sim.py <path to package/>
"""
import json
import sys

import numpy as np

PACKAGE = sys.argv[1].rstrip("/")
FREE, FIRST, STEP = 5, 1000, 50  # LETTER_VALUES_POINTS in src/config/tunables.ts
CAP = 80  # guesses after which the spammer stops


def load(sizes):
    words = set()
    for size in sizes:
        for region in ("english", "american"):
            with open(f"{PACKAGE}/{region}-words-{size}.json") as f:
                words |= {w for w in json.load(f) if w.isascii() and w.isalpha() and w.islower() and len(w) >= 3}
    return sorted(words)


def rows(words):
    return np.array([[w.count(chr(97 + i)) for i in range(26)] for w in words])


everyday, every = load([10, 20, 35]), load([10, 20, 35, 40, 50, 55, 60, 70])
EVERYDAY, EVERY = rows(everyday), rows(every)
clues = [i for i, w in enumerate(everyday) if 8 <= len(w) <= 10 and len(set(w)) >= 6]

rng = np.random.default_rng(1)
one, anything, six, days = [], [], [], 600
for clue in EVERYDAY[rng.choice(clues, days, replace=False)]:
    values = rng.integers(1, 10, 26)
    hits = EVERY @ values == clue @ values
    swaps = hits[(np.abs(EVERY - clue).sum(1) == 2) & (EVERY.sum(1) == clue.sum())]
    anything.append(hits.mean())
    if len(swaps):
        one.append(swaps.mean())
    six.append(rng.permutation(swaps)[:6].any())
print(f"one letter swapped hits {np.mean(one):.1%} of the time, any word {np.mean(anything):.1%}; six swaps win {np.mean(six):.0%} of days")

rng, days = np.random.default_rng(27), 3000
tries = []
for _ in range(days):
    values, clue = rng.integers(1, 10, 26), EVERYDAY[rng.choice(clues)]
    hits = np.flatnonzero((EVERYDAY @ values)[rng.permutation(len(everyday))[:CAP]] == clue @ values)
    tries.append(hits[0] + 1 if len(hits) else CAP + 1)
misses = np.maximum(0, np.array(tries) - 1 - FREE)
for floor in (250, 50):
    print(f"random words, floor {floor}: average {np.maximum(floor, FIRST - STEP * misses).mean():.0f} points")
