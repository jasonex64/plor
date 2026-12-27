"""python3 export.py <repo root>: writes the frames into the app, src/dabloons/frames.ts (id, name, tier and flavor text, in the shop's order, the founder's last)
and src/app/frame-art/<id>.json (each frame's CSS, the HTML laid over its row, and what that names). Run it from this folder after changing a frame.
The eight frames the first shop sold keep their ids, so what a player bought stays theirs."""
import json, re, sys, os
import flat_a, flat_b, flat_c, flat_d, flat_e, flat_g, flat_h, flat_i, flat_j, flat_i_kit, founder, legend
from flavor import FLAVOR, HOW

OLD = {'Vines': 'vines', 'Frost': 'frost', 'Gilded': 'gilded', 'Neon': 'neon', 'Ticket': 'ticket', 'Taped note': 'tape', 'Molten': 'molten', 'Circuit': 'circuit'}
ORDER = ['uncommon', 'rare', 'epic', 'legendary']
frames = [x for x in flat_a.FRAMES + flat_b.FRAMES + flat_c.FRAMES + flat_d.FRAMES + flat_e.FRAMES + flat_g.FRAMES + flat_h.FRAMES if x['no'] != '1b']
assert len(frames) == 125
# 34n's fifty, their names and flavor text GPT's (flat_i.py and flat_j.py draw them), after the rest of their tier.
frames += [flat_i_kit.FRAMES[n] for n in sorted(flat_i_kit.FRAMES)]
assert len(frames) == 175
# The legendaries drawn again (34m) take the place of the drawings of the same name, so their ids and owners stay (legend.py).
assert set(legend.REDRAWN) <= {x['name'] for x in frames if x['tier'].lower() == 'legendary'}, set(legend.REDRAWN)
frames = [legend.REDRAWN.get(x['name'], x) for x in frames]
# The founder's frame (34h, drawn fuller in 34o): the last one, never for sale (src/dabloons/frames.ts, SPECIAL_FRAMES).
frames.append(dict(founder.I6FRAMES[0], name='Founder'))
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
    # A frame never moves its row or what is in it (the human, 2026-12-25: "i dont really want frames to shift the actual text
    # in leaderboards"): the row keeps the room frame.module.css gives it above and below, and no room of its own at its sides.
    # What a drawing sticks out by there lies over the page, which never scrolls sideways (globals.css).
    css = re.sub(r'(:root \.f-%s\{)([^}]*)\}' % aid, lambda m: m.group(1) + re.sub(r'(?:^|(?<=;))(margin|padding)(-right|-left)?:[^;}]*;?', '', m.group(2)) + '}', css)
    css = re.sub(r':root \.f-%s\{\}\n?' % aid, '', css)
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
# Every frame has its line of flavor text, and no line is left over from a frame that is gone (flavor.py).
assert {name for _, _, _, name, _ in rows} == set(FLAVOR), {name for _, _, _, name, _ in rows} ^ set(FLAVOR)
lines = '\n'.join(f'  {{ id: "{aid}", name: "{name}", tier: "{tier}", flavor: {json.dumps(FLAVOR[name])} }},' for _, _, aid, name, tier in rows)
ids = {name: aid for _, _, aid, name, _ in rows}
how = '\n'.join(f'  {ids[name]}: {json.dumps(text)},' for name, text in HOW.items())
with open(os.path.join(root, 'src/dabloons/frames.ts'), 'w') as f:
    f.write(f'''// The shop's frames (docs/milestones/M34-dabloons.md, 34d and 34e), in the order the human judged them. Written by
// docs/research/mocks/34e/export.py with each frame's art (src/app/frame-art/<id>.json): change a frame there, not here.
// A frame's price is its tier's (FRAME_PRICES).
import type {{ FRAME_PRICES }} from "@/config/tunables";

export type Tier = keyof typeof FRAME_PRICES;
export const FRAMES = [
{lines}
] as const satisfies readonly {{ id: string; name: string; tier: Tier; flavor: string }}[];
export type FrameId = (typeof FRAMES)[number]["id"];

// The special frames (docs/milestones/M34-dabloons.md, 34h and 34k): shown in the shop, never offered or sold, and given by
// a migration's rows: the founder's to its one owner (20261225230000_founder_frame.sql), Knitted scarf to every account
// there was on Christmas 2026 (20261226010600_special_knitted_scarf.sql).
// Each says how it is got (34l), in the order they are listed.
export const SPECIAL_HOW: Partial<Record<FrameId, string>> = {{
{how}
}};
export const SPECIAL_FRAMES = Object.keys(SPECIAL_HOW) as FrameId[];
''')
print(len(art), 'frames,', sum(len(v['css']) + len(v['html']) for v in art.values()), 'bytes of art')
