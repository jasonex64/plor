// Planted's words and its lines for late players (docs/milestones/M36-planted-live-game.md, M36-36c-more-clippings.md),
// written by Claude. Its clippings are in the database (src/live/planted/clippings.ts). Server only: a page is sent the
// three words a player is offered.

// Three tiers, plain, odd and weird, paying PLANTED_VALUES. Nouns, verbs and adjectives alike at every tier, so a reader
// can't just tap the odd noun (the human, 2026-12-25), and each in its plain form: a player may add an ending.
export const BANK: readonly (readonly string[])[] = [
  [
    "morning", "window", "laugh", "yellow", "garden", "forget", "quiet", "letter", "borrow", "kitchen",
    "slowly", "ticket", "narrow", "bridge", "listen", "sudden", "pocket", "gentle", "answer", "candle",
    "follow", "simple", "corner", "wander", "bright", "button", "gather", "empty", "market", "whisper",
  ],
  [
    "umbrella", "wobble", "pigeon", "grumpy", "mustard", "whistle", "ladder", "soggy", "violin", "tiptoe",
    "lantern", "itchy", "pretzel", "juggle", "velvet", "hiccup", "crooked", "parrot", "sneeze", "pickle",
    "bubbly", "trumpet", "shuffle", "fuzzy", "hammock", "giggle", "cactus", "squeaky", "dangle", "pajamas",
  ],
  [
    "walrus", "yodel", "zeppelin", "glittery", "bagpipes", "moonwalk", "flamingo", "radioactive", "kazoo", "hypnotize",
    "igloo", "haunted", "trampoline", "levitate", "jellyfish", "volcanic", "unicycle", "catapult", "werewolf", "invisible",
    "submarine", "somersault", "tarantula", "gigantic", "accordion", "teleport", "narwhal", "enchanted", "bulldozer", "karate",
  ],
];

// The sentence the server writes for a player with none when the time runs out (docs/milestones/M36-36b-match.md, "How
// it runs", 4): one of these, with the player's words where {w} stands, so it holds them whatever kind of word they
// are. It pays its writer nothing, so it needn't hide them. A clean player has no word, and gets a line without one.
export const FILLS: readonly string[] = [
  "Nobody said {w} out loud, not even once.",
  "For some reason somebody had chalked {w} on the pavement.",
  "A sign nearby just said {w} in fresh paint.",
  "Someone at the back kept shouting {w} until they were asked to stop.",
  "Witnesses could only remember somebody saying {w}.",
  "The reporter wrote {w} in the margin and moved on.",
  "A small child pointed and said {w} very loudly.",
  "Nobody could explain the note that said only {w}.",
];
export const CLEAN_FILLS: readonly string[] = [
  "Nobody mentioned anything else at all.",
  "The rest of the day passed without any fuss.",
  "Nothing more was said about the matter.",
  "Reporters at the scene had little to add.",
];
// n: any whole number, from the match's seed; the same n gives the same line.
export function fill(codes: string[], n: number): string {
  if (codes.length === 0) return CLEAN_FILLS[n % CLEAN_FILLS.length];
  return FILLS[n % FILLS.length].replace("{w}", codes.join(" and "));
}
