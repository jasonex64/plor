"""M28 28f's two bot guessers, before and after free misses and reveals (docs/milestones/M28-letter-values.md, Evidence, 28f).

The careful bot keeps all the arithmetic a guess gives it; the casual one keeps only the values it is shown. Bots, not players.
Same seed, same table. Needs numpy and guess-sim.py's word list, unpacked the same way:
    python3 docs/research/m28/reveal-sim.py <path to package/>
"""
import json
import sys

import numpy as np

DAYS = 500
CAP = 60  # guesses after which a bot stops
TOP = 9  # a letter is worth 1 to this
KNOWN_WORDS = 2000


def load(package):
    words = set()
    for size in (10, 20, 35):
        for region in ("english", "american"):
            with open(f"{package}/{region}-words-{size}.json") as f:
                words |= {w for w in json.load(f) if w.isascii() and w.isalpha() and w.islower() and len(w) >= 3}
    return sorted(words)


WORDS = load(sys.argv[1].rstrip("/"))
COUNTS = np.array([[w.count(chr(97 + i)) for i in range(26)] for w in WORDS], float)
CLUES = [i for i, w in enumerate(WORDS) if 8 <= len(w) <= 10 and len(set(w)) >= 6]


def play(rng, free, careful):
    """How many guesses a day takes. free: misses before each reveals a letter; None for no reveals."""
    values = rng.integers(1, TOP + 1, 26).astype(float)
    told = {ord(rng.choice(list("aeiou"))) - 97}
    while len(told) < 3:
        told.add(ord(rng.choice(list("etaoinshrdlucmfwyp"))) - 97)
    clue = rng.choice(CLUES)
    target = COUNTS[clue] @ values
    mean, cov = np.full(26, (1 + TOP) / 2), np.eye(26) * (TOP * TOP - 1) / 12

    def learn(row, total):
        nonlocal mean, cov
        g = cov @ row
        s = row @ g
        if s > 1e-6:
            mean, cov = mean + g * (total - row @ mean) / s, cov - np.outer(g, g) / s

    for letter in told:
        learn(np.eye(26)[letter], values[letter])
    learn(COUNTS[clue], target)
    known, used = rng.choice(len(WORDS), KNOWN_WORDS, replace=False), {clue}
    for n in range(1, CAP + 1):
        options = np.array([i for i in rng.choice(known, 200 if careful else 40, replace=False) if i not in used])
        rows = COUNTS[options]
        if careful:
            spread = np.einsum("ij,jk,ik->i", rows, cov, rows) + 0.08
            pick = options[np.argmax(-0.5 * (rows @ mean - target) ** 2 / spread - 0.5 * np.log(spread))]
        else:
            pick = options[np.argmin(abs(rows @ mean - target))]
        used.add(pick)
        total = COUNTS[pick] @ values
        if total == target:
            return n
        if careful:
            learn(COUNTS[pick], total)
        new = [ord(c) - 97 for c in WORDS[pick] if ord(c) - 97 not in told]
        if free is not None and n > free and new:
            letter = new[rng.integers(len(new))]
            told.add(letter)
            learn(np.eye(26)[letter], values[letter])
    return CAP + 1


for name, free, free_misses in (("before", None, 0), ("28f", 5, 5)):
    for careful in (True, False):
        rng = np.random.default_rng(27)
        guesses = np.array([play(rng, free, careful) for _ in range(DAYS)])
        points = np.maximum(250, 1000 - 50 * np.maximum(0, guesses - 1 - free_misses))
        middle, most = np.percentile(guesses, [50, 90])
        print(f"{'careful' if careful else 'casual'}, {name}: middle {middle:.0f}, 90% within {most:.0f}, average {points.mean():.0f} points")
