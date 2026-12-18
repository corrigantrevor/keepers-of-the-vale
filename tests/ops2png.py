#!/usr/bin/env python3
"""Draw the recorded canvas ops (from simsvg.js with JSONOUT=1) into a PNG, at 2x, to look at a simulator's layout."""
import json, sys, re
from PIL import Image, ImageDraw, ImageFont
d = json.load(open(sys.argv[1])); S = 2
W, H = d['W'], d['H']
img = Image.new('RGBA', (W*S, H*S), '#10282a'); dr = ImageDraw.Draw(img, 'RGBA')

def col(c):
    c = str(c).strip()
    m = re.match(r'rgba?\(([^)]*)\)', c)
    if m:
        v = [float(x) for x in m.group(1).split(',')]
        a = int(v[3]*255) if len(v) > 3 else 255
        return (int(v[0]), int(v[1]), int(v[2]), a)
    return c

def font(sz):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
        try: return ImageFont.truetype(f, int(sz*S))
        except Exception: pass
    return ImageFont.load_default()

for o in d['ops']:
    t = o['t']
    if t in ('fill', 'stroke'):
        for q in o['sub']:
            if 'circ' in q:
                x, y, r = q['circ']; bb = [(x-r)*S, (y-r)*S, (x+r)*S, (y+r)*S]
                if t == 'fill': dr.ellipse(bb, fill=col(o['c']))
                else: dr.ellipse(bb, outline=col(o['c']), width=max(1, int(o['w']*S)))
            elif 'ell' in q:
                x, y, rx, ry = q['ell']; bb = [(x-rx)*S, (y-ry)*S, (x+rx)*S, (y+ry)*S]
                if t == 'fill': dr.ellipse(bb, fill=col(o['c']))
                else: dr.ellipse(bb, outline=col(o['c']), width=max(1, int(o['w']*S)))
            else:
                pts = [(p[0]*S, p[1]*S) for p in q['pts']]
                if len(pts) < 2: continue
                if t == 'fill': dr.polygon(pts, fill=col(o['c']))
                else:
                    if q.get('closed'): pts = pts + [pts[0]]
                    dr.line(pts, fill=col(o['c']), width=max(1, int(o['w']*S)))
    elif t == 'frect':
        x, y, w, h = o['r']; dr.rectangle([x*S, y*S, (x+w)*S, (y+h)*S], fill=col(o['c']))
    elif t == 'srect':
        x, y, w, h = o['r']; dr.rectangle([x*S, y*S, (x+w)*S, (y+h)*S], outline=col(o['c']), width=max(1, int(o['w']*S)))
    elif t == 'text':
        f = font(o['sz']); tw = dr.textlength(o['s'], font=f)
        x = o['x']*S - (tw/2 if o['al'] == 'center' else tw if o['al'] == 'right' else 0)
        dr.text((x, o['y']*S - o['sz']*S*0.85), o['s'], font=f, fill=col(o['c']))
img.save(sys.argv[2])
