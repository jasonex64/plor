"""python3 export.py <repo root>: writes the frames into the app, src/dabloons/frames.ts (id, name, tier, in the shop's order)
and src/app/frame-art/<id>.json (each frame's CSS, the HTML laid over its row, and what that names). Run it from this folder after changing a frame.
The eight frames the first shop sold keep their ids, so what a player bought stays theirs."""
import json, re, sys, os
import flat_a, flat_b, flat_c, flat_d, flat_e, flat_g, flat_h

OLD = {'Vines': 'vines', 'Frost': 'frost', 'Gilded': 'gilded', 'Neon': 'neon', 'Ticket': 'ticket', 'Taped note': 'tape', 'Molten': 'molten', 'Circuit': 'circuit'}
SIDES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sides.json')))
ORDER = ['uncommon', 'rare', 'epic', 'legendary']
frames = [x for x in flat_a.FRAMES + flat_b.FRAMES + flat_c.FRAMES + flat_d.FRAMES + flat_e.FRAMES + flat_g.FRAMES + flat_h.FRAMES if x['no'] != '1b']
assert len(frames) == 125
art, rows = {}, []
for x in frames:
    aid = OLD.get(x['name']) or re.sub('[^a-z]', '', x['name'].lower())[:20]
    assert re.fullmatch('[a-z]{1,20}', aid) and aid not in art, aid
    css, html = x['css'].strip(), x['dec']
    # What a drawing names (a texture, a cut-out, a shade) is kept apart from its pieces: the app puts it on the page once
    # for a frame, where no hidden copy of a row can take the name (src/app/frame.tsx).
    named = []
    def lift(m):
        if m.group(0) not in named: named.append(m.group(0))
        return ''
    html = re.sub(r'<(clipPath|filter|linearGradient|radialGradient|pattern|mask|symbol) id="[^"]+"[\s\S]*?</\1>', lift, html)
    html = re.sub(r'<defs>\s*</defs>', '', html)
    assert ' id="' not in html, aid
    defs = x.get('defs', '') + ''.join(named)
    old = re.escape('f-' + x['id']) + r'(?![\w-])'
    html = re.sub(old, 'f-' + aid, html)
    # Over the kit's own row rules, whatever order the two style sheets load in.
    css = re.sub(r'\.' + old, ':root .f-' + aid, css)
    # The row keeps the room frame.module.css gives it above and below. At its sides it keeps what its art sticks out by
    # (sides.json, from measure.mjs), less the 12px every place a row is shown has clear beside it, so no page scrolls sideways.
    css = re.sub(r'(:root \.f-%s\{)([^}]*)\}' % aid, lambda m: m.group(1) + re.sub(r'margin(-right|-left)?:[^;}]*;?', '', m.group(2)) + '}', css)
    css = re.sub(r':root \.f-%s\{\}\n?' % aid, '', css)
    left, right = (max(0, v - 12) for v in SIDES[x['id']])
    room = ''.join(f'margin-{side}:{v}px;' for side, v in (('left', left), ('right', right)) if v)
    if room: css = (css + '\n' if css else '') + ':root .f-%s{%s}' % (aid, room)
    # Ticket's dotted stub is drawn on the row's points, which the app marks up itself (frame.module.css).
    css = re.sub(r':root \.f-%s \.pts\{[^}]*\}\n?' % aid, '', css)
    assert not re.search(r'\.(pts|nm|av|bd)\b', css), (aid, css)
    # A paper frame's faint tint of the row is left out: a row keeps its theme's fill, so its words keep the theme's contrast.
    css = re.sub(r':root \.f-%s\{background:color-mix\([^}]*\}\n?' % aid, '', css)
    # Neon, Ticket and Taped note fill their row: frame.module.css holds those three fills, where colors.test.ts reads them.
    css = re.sub(r'--surface:#[0-9a-f]{6};--text:#[0-9a-f]{3,6};?', '', css)
    css = css.replace(':root .f-%s{}\n' % aid, '').replace(':root .f-%s{}' % aid, '')
    assert '--surface:' not in css and '--text:' not in css, aid
    assert 'background' not in ''.join(re.findall(r':root \.f-%s\{[^}]*\}' % aid, css)), aid
    art[aid] = {'css': css, 'html': html, 'defs': defs}
    rows.append((ORDER.index(x['tier'].lower()), len(rows), aid, x['name'], x['tier'].lower()))
root = sys.argv[1]
out = os.path.join(root, 'src/app/frame-art')
os.makedirs(out, exist_ok=True)
for aid, v in art.items():
    with open(os.path.join(out, aid + '.json'), 'w') as f: json.dump(v, f); f.write('\n')
lines = '\n'.join(f'  {{ id: "{aid}", name: "{name}", tier: "{tier}" }},' for _, _, aid, name, tier in rows)
with open(os.path.join(root, 'src/dabloons/frames.ts'), 'w') as f:
    f.write(f'''// The shop's frames (docs/milestones/M34-dabloons.md, 34d and 34e), in the order the human judged them. Written by
// docs/research/mocks/34e/export.py with each frame's art (src/app/frame-art/<id>.json): change a frame there, not here.
// A frame's price is its tier's (FRAME_PRICES).
import type {{ FRAME_PRICES }} from "@/config/tunables";

export type Tier = keyof typeof FRAME_PRICES;
export const FRAMES = [
{lines}
] as const satisfies readonly {{ id: string; name: string; tier: Tier }}[];
export type FrameId = (typeof FRAMES)[number]["id"];
''')
print(len(art), 'frames,', sum(len(v['css']) + len(v['html']) for v in art.values()), 'bytes of art')
