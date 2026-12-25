"""python3 export.py <repo root>: writes the 100 frames into the app, src/dabloons/frames.ts (id, name, tier, in the shop's order)
and src/app/frame-art/<id>.json (each frame's CSS and the HTML laid over its row). Run it from this folder after changing a frame.
The eight frames the first shop sold keep their ids, so what a player bought stays theirs."""
import json, re, sys, os
import flat_a, flat_b, flat_c, flat_d, flat_e, flat_g

OLD = {'Vines': 'vines', 'Frost': 'frost', 'Gilded': 'gilded', 'Neon': 'neon', 'Ticket': 'ticket', 'Taped note': 'tape', 'Molten': 'molten', 'Circuit': 'circuit'}
ORDER = ['uncommon', 'rare', 'epic', 'legendary']
frames = [x for x in flat_a.FRAMES + flat_b.FRAMES + flat_c.FRAMES + flat_d.FRAMES + flat_e.FRAMES + flat_g.FRAMES if x['no'] != '1b']
assert len(frames) == 100
art, rows = {}, []
for x in frames:
    aid = OLD.get(x['name']) or re.sub('[^a-z]', '', x['name'].lower())[:20]
    assert re.fullmatch('[a-z]{1,20}', aid) and aid not in art, aid
    css, html = x['css'].strip(), x['dec']
    if x.get('defs'): html = f'<svg class="dec" width="0" height="0" aria-hidden="true"><defs>{x["defs"]}</defs></svg>' + html
    old = re.escape('f-' + x['id']) + r'(?![\w-])'
    html = re.sub(old, 'f-' + aid, html)
    # Over the kit's own row rules, whatever order the two style sheets load in.
    css = re.sub(r'\.' + old, ':root .f-' + aid, css)
    # The row keeps the room frame.module.css gives it above and below; a frame only asks for room at its sides.
    css = re.sub(r'margin:0 ([\d.]+px) 0 ([\d.]+px)', r'margin-right:\1;margin-left:\2', css)
    css = re.sub(r'margin:0 ([\d.]+px)', r'margin-inline:\1', css)
    # Ticket's dotted stub is drawn on the row's points, which the app marks up itself (frame.module.css).
    css = re.sub(r':root \.f-%s \.pts\{[^}]*\}\n?' % aid, '', css)
    assert not re.search(r'margin:|\.(pts|nm|av|bd)\b', css), (aid, css)
    # A paper frame's faint tint of the row is left out: a row keeps its theme's fill, so its words keep the theme's contrast.
    css = re.sub(r':root \.f-%s\{background:color-mix\([^}]*\}\n?' % aid, '', css)
    # Neon, Ticket and Taped note fill their row: frame.module.css holds those three fills, where colors.test.ts reads them.
    css = re.sub(r'--surface:#[0-9a-f]{6};--text:#[0-9a-f]{3,6};?', '', css)
    css = css.replace(':root .f-%s{}\n' % aid, '').replace(':root .f-%s{}' % aid, '')
    assert '--surface:' not in css and '--text:' not in css, aid
    assert 'background' not in ''.join(re.findall(r':root \.f-%s\{[^}]*\}' % aid, css)), aid
    art[aid] = {'css': css, 'html': html}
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
