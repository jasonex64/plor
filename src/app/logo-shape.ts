// The shape of Plor's logo: three leaning petals in a rounded square, and the word "Plor" in Outfit. Every number is the
// one drawn on the sheet the human picked from (docs/research/mocks/M32/4-petals-in-a-square.html;
// docs/milestones/M32-logo.md, answers 3 and 4), the icon in a 64 by 64 box.
export const BOX = 64;

// One petal (the sheet's `PETAL`; answer 3: "we can do the petals").
export const PETAL = "M32 34C27 22 31 8 41 5C51 2 56 12 52 21C48 29 40 33 32 34Z";

export const PETALS = {
  // docs/research/mocks/M32/4-petals-in-a-square.html, `petals`: one for each daily game, a third of a turn apart.
  turns: [0, 120, 240],
  // docs/research/mocks/M32/4-petals-in-a-square.html, `petals`: the point they meet at and turn about.
  about: [32, 34],
  // docs/research/mocks/M32/4-petals-in-a-square.html, `tile`: their size in the square.
  scale: 0.62,
  // docs/research/mocks/M32/4-petals-in-a-square.html, `tile`: this point of the petals' drawing
  from: [32, 33],
  // docs/research/mocks/M32/4-petals-in-a-square.html, `tile`: goes to this point of the square.
  at: [33.5, 32.5],
};

// The square's corner radius, 28% of its side (docs/research/mocks/M32/4-petals-in-a-square.html, `tile`; answer 3: "a
// square with that shillouette in there").
export const CORNER = 18;

// The word, answer 4's Outfit at weight 700: the outlines of P, l, o and r from Google's `Outfit[wght].ttf` at 100 units
// to the em, set by the font's own spacing less the sheet's -0.01em between letters (SOURCES.md, Google Fonts, Outfit,
// which says how they were taken). The path starts at the P's left and sits on the baseline, y = 0, with y growing down.
export const WORD = {
  d: "M18.8 -25.7V-37.9H34Q36.93 -37.9 39.29 -39.09Q41.65 -40.28 43.05 -42.58Q44.45 -44.88 44.45 -48.15Q44.45 -51.42 43.05 -53.72Q41.65 -56.02 39.29 -57.21Q36.93 -58.4 34 -58.4H18.8V-70.6H36.25Q43 -70.6 48.4 -67.88Q53.8 -65.15 56.95 -60.13Q60.1 -55.12 60.1 -48.16Q60.1 -41.25 56.95 -36.2Q53.8 -31.15 48.4 -28.43Q43 -25.7 36.25 -25.7ZM6.75 0V-70.6H22.5V0ZM67.2 0V-72.6H82.5V0ZM115.7 1.1Q108.15 1.1 102.12 -2.25Q96.1 -5.6 92.6 -11.4Q89.1 -17.2 89.1 -24.4Q89.1 -31.6 92.58 -37.3Q96.05 -43 102.08 -46.35Q108.1 -49.7 115.65 -49.7Q123.25 -49.7 129.25 -46.38Q135.25 -43.05 138.75 -37.33Q142.25 -31.6 142.25 -24.4Q142.25 -17.2 138.78 -11.4Q135.3 -5.6 129.3 -2.25Q123.3 1.1 115.7 1.1ZM115.65 -12.8Q118.95 -12.8 121.45 -14.25Q123.95 -15.7 125.33 -18.33Q126.7 -20.95 126.7 -24.35Q126.7 -27.75 125.28 -30.32Q123.85 -32.9 121.4 -34.35Q118.95 -35.8 115.65 -35.8Q112.45 -35.8 109.95 -34.33Q107.45 -32.85 106.05 -30.28Q104.65 -27.7 104.65 -24.3Q104.65 -20.95 106.05 -18.33Q107.45 -15.7 109.95 -14.25Q112.45 -12.8 115.65 -12.8ZM148.9 0V-48.6H164.2V0ZM164.2 -26.65 157.75 -31.65Q159.65 -40.2 164.2 -44.9Q168.75 -49.6 176.65 -49.6Q180.15 -49.6 182.82 -48.55Q185.5 -47.5 187.5 -45.3L178.4 -33.8Q177.4 -34.9 175.92 -35.48Q174.44 -36.05 172.5 -36.05Q168.7 -36.05 166.45 -33.71Q164.2 -31.38 164.2 -26.65Z",
  // The four letters' advances, 628, 261, 576 and 444 thousandths of an em, less three gaps of -0.01em.
  width: 187.9,
};

// The icon beside the word, in the word's units, 100 to the em.
export const LOCKUP = {
  // docs/research/mocks/M32/4-petals-in-a-square.html, `.lock svg`: the icon is 1.12em square.
  icon: 112,
  // docs/research/mocks/M32/4-petals-in-a-square.html, `.lock`: 0.26em between the icon and the word.
  gap: 26,
  // docs/research/mocks/M32/4-petals-in-a-square.html, `.lock`: a line of height 1 centred on the icon. Outfit's line is
  // 1.26em, 1em of it above the baseline, so the baseline is 0.87em under the line's top, and the icon's top 0.06em above it.
  baseline: 93,
};
