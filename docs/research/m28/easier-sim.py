"""Easier days for Tilt, measured (docs/milestones/M28-letter-values.md, 28j): how high letters go, how long the day's word is, and how many everyday words must work.

Two bots under 28i's rules (5 free misses, then every miss reveals a letter; the page works out what totals tell), stopped at 20
guesses. The careful one also keeps all the arithmetic a guess gives; the casual one only the values it is shown. Bots, not
players. Same seed, same table. Needs numpy and guess-sim.py's word list, unpacked the same way:
    python3 docs/research/m28/easier-sim.py <path to package/>
"""
import json
import sys

import numpy as np

DAYS, CAP, FREE, KNOWN_WORDS = 400, 20, 5, 2000
FREQUENT = "etaoinshrdlucmfwyp"
ACODE = 97


def load(package):
    words = set()
    for size in (10, 20, 35):
        for region in ("english", "american"):
            with open(f"{package}/{region}-words-{size}.json") as f:
                words |= {w for w in json.load(f) if w.isascii() and w.isalpha() and w.islower() and len(w) >= 3}
    return sorted(words)


WORDS = load(sys.argv[1].rstrip("/"))
COUNTS = np.array([[w.count(chr(ACODE + i)) for i in range(26)] for w in WORDS])
LENGTH, DIFFERENT = COUNTS.sum(1), (COUNTS > 0).sum(1)
SORTED = np.array(["".join(sorted(w)) for w in WORDS])


def deduce(rows, known):
    """The page's own sums (src/app/tilt-notes.ts, toldValues): the only letter apart between two words, or in one."""
    known, found = set(known), True
    while found:
        left = np.vstack([np.zeros(26, int), rows])
        left[:, list(known)] = 0
        apart = left[:, None] != left[None]
        new = set(np.argmax(apart, 2)[apart.sum(2) == 1].tolist())
        found = bool(new)
        known |= new
    return known


def draw(rng, top, low, high, different, floor):
    """A day as src/content/letter-values.ts draws it, and how many everyday words work."""
    clues = np.flatnonzero((LENGTH >= low) & (LENGTH <= high) & (DIFFERENT >= different))
    while True:
        values, clue = rng.integers(1, top + 1, 26), rng.choice(clues)
        works = ((COUNTS @ values == COUNTS[clue] @ values) & (SORTED != SORTED[clue])).sum()
        if works >= floor:
            break
    given = {ord(rng.choice(list("aeiou"))) - ACODE}
    while len(given) < 3:
        given.add(ord(rng.choice(list(FREQUENT))) - ACODE)
    return values, clue, given, works


def play(rng, top, day, careful):
    """Guesses the day takes, CAP + 1 when it isn't won."""
    values, clue, told, _ = day
    target = COUNTS[clue] @ values
    mean, cov = np.full(26, (1 + top) / 2), np.eye(26) * (top * top - 1) / 12

    def learn(row, total):
        nonlocal mean, cov
        g = cov @ row
        s = row @ g
        if s > 1e-6:
            mean, cov = mean + g * (total - row @ mean) / s, cov - np.outer(g, g) / s

    rows, known, seen = [COUNTS[clue]], set(), set()

    def tell(letters):
        nonlocal known
        known = deduce(np.array(rows), known | letters)
        for letter in known - seen:
            learn(np.eye(26)[letter], values[letter])
            seen.add(letter)

    if careful:
        learn(COUNTS[clue], target)
    tell(set(told))
    vocabulary, used = rng.choice(len(WORDS), KNOWN_WORDS, replace=False), {clue}
    for n in range(1, CAP + 1):
        options = np.array([i for i in rng.choice(vocabulary, 200 if careful else 40, replace=False) if i not in used and SORTED[i] != SORTED[clue]])
        tried = COUNTS[options]
        if careful:
            spread = np.einsum("ij,jk,ik->i", tried, cov, tried) + 0.08
            pick = options[np.argmax(-0.5 * (tried @ mean - target) ** 2 / spread - 0.5 * np.log(spread))]
        else:
            pick = options[np.argmin(abs(tried @ mean - target))]
        used.add(pick)
        total = COUNTS[pick] @ values
        if total == target:
            return n
        rows.append(COUNTS[pick])
        if careful:
            learn(COUNTS[pick], total)
        tell(set())
        if n > FREE:
            own = [l for l in np.flatnonzero(COUNTS[pick]) if l not in known]
            common = [l for l in (ord(c) - ACODE for c in FREQUENT) if l not in known]
            rest = own or common or [l for l in range(26) if l not in known]
            if rest:
                tell({int(rng.choice(rest))})
    return CAP + 1


print("values | word | works at least | target middle, 90% under | works middle, 10% under | " + " | ".join(f"{who}: middle, won by 6, won by 20, average points" for who in ("careful", "casual")))
for top, low, high, different, floor in ((9, 8, 10, 6, 50), (7, 8, 10, 6, 50), (9, 5, 7, 5, 50), (7, 5, 7, 5, 50), (7, 6, 8, 5, 50), (7, 5, 7, 5, 1000), (7, 6, 8, 5, 1000), (5, 5, 7, 5, 50)):
    rng = np.random.default_rng(28)
    days = [draw(rng, top, low, high, different, floor) for _ in range(DAYS)]
    targets, works = np.array([COUNTS[d[1]] @ d[0] for d in days]), np.array([d[3] for d in days])
    out = [f"1-{top} | {low}-{high} | {floor} | {np.median(targets):.0f}, {np.percentile(targets, 90):.0f} | {np.median(works):.0f}, {np.percentile(works, 10):.0f}"]
    for careful in (True, False):
        g = np.array([play(rng, top, d, careful) for d in days])
        points = np.where(g <= CAP, 1000 - 50 * np.maximum(0, g - 1 - FREE), 0)
        out.append(f"{np.median(g):.0f}, {(g <= 6).mean():.0%}, {(g <= CAP).mean():.0%}, {points.mean():.0f}")
    print(" | ".join(out), flush=True)
