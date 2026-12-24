"""M28's bot guesser: how many guesses a day of the letter-values game takes (docs/milestones/M28-letter-values.md).

A bot, not a player: it keeps the exact arithmetic every guess gives it, which a person does by eye. Same seed, same table.
Needs numpy and the npm package wordlist-english 1.2.1 unpacked somewhere outside the repo:
    npm pack wordlist-english@1.2.1 && tar xzf wordlist-english-1.2.1.tgz
    python3 docs/research/m28/guess-sim.py <path to package/>
"""
import json
import sys
from collections import Counter

import numpy as np

PACKAGE = sys.argv[1].rstrip("/")
DAYS = 700
CAP = 60  # guesses after which the bot stops
VOWELS = "aeiou"
FREQUENT = "etaoinshrdlucmfwyp"  # the given letters besides the vowel come from these


def load(sizes):
    words = set()
    for size in sizes:
        for region in ("english", "american"):
            with open(f"{PACKAGE}/{region}-words-{size}.json") as f:
                words |= {w for w in json.load(f) if w.isascii() and w.isalpha() and w.islower() and len(w) >= 3}
    return sorted(words)


everyday = load([10, 20, 35])
every = load([10, 20, 35, 40, 50, 55, 60, 70])
counts = np.array([[w.count(chr(97 + i)) for i in range(26)] for w in everyday], float)
clues = [i for i, w in enumerate(everyday) if 8 <= len(w) <= 10 and len(set(w)) >= 6]
rng = np.random.default_rng(27)


def draw(given):
    values = rng.integers(1, 10, 26).astype(float)
    letters = {ord(rng.choice(list(VOWELS))) - 97}
    while len(letters) < given:
        letters.add(ord(rng.choice(list(FREQUENT))) - 97)
    return values, rng.choice(clues), letters


def play(given, totals_shown, vocabulary):
    values, clue, letters = draw(given)
    target = counts[clue] @ values
    mean, cov = np.full(26, 5.0), np.eye(26) * 80 / 12

    def learn(row, total):
        nonlocal mean, cov
        gain = cov @ row
        spread = row @ gain
        if spread > 1e-6:
            mean, cov = mean + gain * (total - row @ mean) / spread, cov - np.outer(gain, gain) / spread

    for i in letters:
        learn(np.eye(26)[i], values[i])
    learn(counts[clue], target)
    known = rng.choice(len(everyday), vocabulary, replace=False)
    used = {clue}
    for guess in range(1, CAP + 1):
        # 200 words come to mind; it says the one likeliest to hit the target.
        minded = np.array([i for i in rng.choice(known, 200, replace=False) if i not in used])
        rows = counts[minded]
        spread = np.einsum("ij,jk,ik->i", rows, cov, rows) + 0.08
        word = minded[np.argmax(-0.5 * (rows @ mean - target) ** 2 / spread - 0.5 * np.log(spread))]
        used.add(word)
        total = counts[word] @ values
        if total == target:
            return guess
        if totals_shown:
            learn(counts[word], total)
    return CAP + 1


anagrams = Counter("".join(sorted(w)) for w in every)
print(f"{len(everyday)} everyday words, {len(clues)} possible clue words")
print(f"clue words with an anagram: {100 * np.mean([anagrams[''.join(sorted(everyday[i]))] > 1 for i in clues]):.1f}%")
fits = []
for _ in range(DAYS):
    values, clue, _letters = draw(3)
    sums = counts @ values
    fits.append(int((sums == sums[clue]).sum()) - 1)
print(f"everyday words that open a day: fewest {min(fits)}, middle {int(np.median(fits))}")
for given, shown, vocabulary in [(3, True, 2000), (3, True, 500), (3, False, 2000), (5, True, 2000), (7, True, 2000)]:
    r = np.array([play(given, shown, vocabulary) for _ in range(DAYS)])
    p = [int(x) for x in np.percentile(r, [10, 25, 50, 75, 90, 95])]
    print(f"{given} given, totals {'shown' if shown else 'hidden'}, knows {vocabulary} words: first try {100 * np.mean(r == 1):.0f}%, 10/25/50/75/90/95th percentile {p}, not opened in {CAP}: {(r > CAP).sum()} of {DAYS}")
