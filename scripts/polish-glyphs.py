#!/usr/bin/env python3
"""Adds the Polish letters (ąćęłńóśźż + capitals) to the bitmap fonts in public/fonts.

The R95 fonts are pixel grids: accents are built from the font's own ´ ¸ . glyphs, the stroke of ł/Ł from
single pixels. ms-sans-serif.ttf has no accents at all, so its accents are drawn from pixels too.
Idempotent: letters the font already has are left alone.   pip install fonttools brotli; python3 scripts/polish-glyphs.py
"""
import glob, math, os
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'fonts')
# letter -> (base letter, mark, capital?)
LETTERS = {'ą': ('a', 'ogonek'), 'ć': ('c', 'acute'), 'ę': ('e', 'ogonek'), 'ł': ('l', 'stroke'), 'ń': ('n', 'acute'),
           'ó': ('o', 'acute'), 'ś': ('s', 'acute'), 'ź': ('z', 'acute'), 'ż': ('z', 'dot')}
LETTERS |= {k.upper(): (v[0].upper(), v[1]) for k, v in list(LETTERS.items())}


def patch(path, p, drawn_marks):
    t = TTFont(path)
    cm = t.getBestCmap(); gs = t.getGlyphSet(); hm = t['hmtx']; glyf = t['glyf']
    todo = {ch: v for ch, v in LETTERS.items() if ord(ch) not in cm}
    if not todo: return 0

    def bounds(name):
        bp = BoundsPen(gs); gs[name].draw(bp); return bp.bounds
    def b(ch): return bounds(cm[ord(ch)])
    snap = lambda v: int(round(v / p) * p)
    p = float(p)
    dot_b = None
    xh, cap = b('o')[3], b('O')[3]                  # x-height / cap height tops
    thick = (lambda bb: bb[3] - bb[1])(b('-'))      # stroke thickness of the font (1 pixel in the R95 fonts)
    # accent top sits one pixel above the letter, like in Windows' own ó
    acute_top = {False: xh + 2 * p, True: cap + 2 * p}
    if not drawn_marks:
        ac = b('´'); dy_low = (b('ó')[3] - ac[3]); dy_cap = (b('Ó')[3] - ac[3])
        acute_top = {False: ac[3] + dy_low, True: ac[3] + dy_cap}

    def rect(pen, x0, y0, x1, y1):
        x0, y0, x1, y1 = (int(round(v)) for v in (x0, y0, x1, y1))
        pen.moveTo((x0, y0)); pen.lineTo((x0, y1)); pen.lineTo((x1, y1)); pen.lineTo((x1, y0)); pen.closePath()
    def place(pen, ch, dx, dy):
        dx, dy = int(round(dx)), int(round(dy))
        gs[cm[ord(ch)]].draw(TransformPen(pen, (1, 0, 0, 1, dx, dy)))

    for ch, (base, mark) in todo.items():
        up = ch.isupper(); bn = cm[ord(base)]; bb = bounds(bn)
        cx = (bb[0] + bb[2]) / 2
        pen = TTGlyphPen(gs); gs[bn].draw(pen)
        if mark == 'acute':
            top = acute_top[up]
            if drawn_marks:                      # two pixels, rising to the right
                x = snap(cx) - p
                rect(pen, x, top - 2 * p, x + p, top - p); rect(pen, x + p, top - p, x + 2 * p, top)
            else:
                a = b('´'); place(pen, '´', snap(cx - (a[0] + a[2]) / 2), top - a[3])
        elif mark == 'dot':
            top = acute_top[up]
            if drawn_marks:
                x = snap(cx - p / 2); rect(pen, x, top - 2 * p, x + p, top - p)
            else:
                d = b('.'); a = b('´'); mid = (a[1] + a[3]) / 2 + top - a[3]
                place(pen, '.', snap(cx - (d[0] + d[2]) / 2), snap(mid - (d[1] + d[3]) / 2))
        elif mark == 'ogonek':
            if drawn_marks:
                rect(pen, snap(bb[2] - p), -p, snap(bb[2]), 0); rect(pen, snap(bb[2]), -2 * p, snap(bb[2]) + p, -p)
            else:
                o = b('¸'); place(pen, '¸', snap(bb[2] - o[2]), 0)
        elif mark == 'stroke':                   # diagonal through the stem, rising to the right
            lb = b('l'); dot = b('.'); stem = max(thick, dot[2] - dot[0])        # the period is about as wide as a stem
            x0 = bb[0] + (lb[0] + lb[2]) / 2 - lb[0] - stem / 2; x1 = x0 + stem   # stem position (serifs make Ł wider than its stem)
            sq = max(thick, snap(stem / 2)); ym = snap(bb[3] / 2)
            rect(pen, x0 - sq, ym - sq, x0, ym); rect(pen, x1, ym, x1 + sq, ym + sq)
        name = 'uni%04X' % ord(ch)
        g = pen.glyph(); glyf.glyphs[name] = g
        t.glyphOrder = list(t.getGlyphOrder()) + [name]; glyf.glyphOrder = t.glyphOrder
        adv = hm[bn][0]
        hm.metrics[name] = (adv, int(bb[0] if mark != 'stroke' else bb[0] - sq))
        for sub in t['cmap'].tables:
            if sub.isUnicode(): sub.cmap[ord(ch)] = name
        gs = t.getGlyphSet(); cm = t.getBestCmap()
    t['maxp'].numGlyphs = len(t.glyphOrder)
    t.save(path)
    return len(todo)


def pixel_grid(path):
    """the size of one font pixel in font units: the gcd of the outline coordinates of a few simple glyphs"""
    t = TTFont(path); cm = t.getBestCmap(); gs = t.getGlyphSet(); g = 0
    for ch in '.-lolIHEx':
        bp = BoundsPen(gs); gs[cm[ord(ch)]].draw(bp)
        for v in bp.bounds: g = math.gcd(g, int(round(abs(v))))
    return g or 1


for f in sorted(glob.glob(ROOT + '/r95/*.woff2')):
    p = pixel_grid(f); print(os.path.basename(f), 'pixel =', p, patch(f, p, False))
f = ROOT + '/ms-sans-serif.ttf'
t = TTFont(f); bp = BoundsPen(t.getGlyphSet()); t.getGlyphSet()['period'].draw(bp)   # one pixel = the period
print('ms-sans-serif', patch(f, bp.bounds[2] - bp.bounds[0], True))
