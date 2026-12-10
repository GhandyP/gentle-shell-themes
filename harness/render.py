#!/usr/bin/env python3
"""Render harness/scene.js output to a 2x2 preview grid PNG (like previews/<stem>.png).

Usage: python3 harness/render.py <frames.json> <out.png> [--pane]
--pane draws a mock glass conversation pane in the middle to judge readability.
"""
import json, math, sys
import cairo

src, out = sys.argv[1], sys.argv[2]
pane = '--pane' in sys.argv
data = json.load(open(src))
theme = data['theme']
W, H = data['report']['size']
bgd = theme.get('background', {})


def hexrgb(c):
    c = c.lstrip('#')
    if len(c) == 3:
        c = ''.join(ch * 2 for ch in c)
    return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))


def set_m(cr, m):
    cr.set_matrix(cairo.Matrix(*m))


def build_path(cr, ops):
    cr.new_path()
    for op in ops:
        k = op[0]
        if k == 'M': cr.move_to(op[1], op[2])
        elif k == 'L': cr.line_to(op[1], op[2])
        elif k == 'Q':
            x0, y0 = cr.get_current_point()
            cx, cy, x, y = op[1:]
            cr.curve_to(x0 + 2 / 3 * (cx - x0), y0 + 2 / 3 * (cy - y0), x + 2 / 3 * (cx - x), y + 2 / 3 * (cy - y), x, y)
        elif k == 'C': cr.curve_to(*op[1:])
        elif k == 'Z': cr.close_path()
        elif k == 'A':
            cx, cy, r, a0, a1 = op[1:]
            (cr.arc if a1 >= a0 else cr.arc_negative)(cx, cy, r, a0, a1)
        elif k == 'E':
            cx, cy, rx, ry = op[1:]
            cr.new_sub_path(); cr.save(); cr.translate(cx, cy); cr.scale(max(rx, 1e-6), max(ry, 1e-6))
            cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore(); cr.close_path()
        elif k == 'R':
            cr.new_sub_path(); cr.rectangle(*op[1:])


def lin(cr, x, y, w, h, ang, c0, c1):
    # angle 180 = top to bottom, 90 = left to right
    a = math.radians(ang)
    dx, dy = math.sin(a), -math.cos(a)
    cx, cy = x + w / 2, y + h / 2
    L = abs(w * dx) / 2 + abs(h * dy) / 2
    g = cairo.LinearGradient(cx - dx * L, cy - dy * L, cx + dx * L, cy + dy * L)
    g.add_color_stop_rgba(0, *c0); g.add_color_stop_rgba(1, *c1)
    return g


def draw_frame(cr, frame):
    sky = bgd.get('sky') or [theme['bg']]
    g = cairo.LinearGradient(0, 0, 0, H)
    for i, c in enumerate(sky):
        g.add_color_stop_rgb(i / max(1, len(sky) - 1), *hexrgb(c))
    cr.set_source(g); cr.paint()
    for c in frame['cmds']:
        set_m(cr, c['m'])
        k = c['k']
        if k in ('rect',):
            cr.new_path()
            r = c.get('r', 0)
            if r:
                x, y, w, h = c['x'], c['y'], c['w'], c['h']; r = min(r, w / 2, h / 2)
                cr.new_sub_path(); cr.arc(x + w - r, y + r, r, -math.pi / 2, 0); cr.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
                cr.arc(x + r, y + h - r, r, math.pi / 2, math.pi); cr.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); cr.close_path()
            else:
                cr.rectangle(c['x'], c['y'], c['w'], c['h'])
            cr.set_source_rgba(*c['c']); cr.fill()
        elif k == 'circle':
            cr.new_path(); cr.arc(c['x'], c['y'], max(c['r'], 0), 0, 2 * math.pi); cr.set_source_rgba(*c['c']); cr.fill()
        elif k == 'ellipse':
            build_path(cr, [['E', c['x'], c['y'], c['rx'], c['ry']]]); cr.set_source_rgba(*c['c']); cr.fill()
        elif k in ('line', 'polyline'):
            p = c['p']; cr.new_path(); cr.move_to(p[0], p[1])
            for i in range(2, len(p), 2): cr.line_to(p[i], p[i + 1])
            cr.set_line_width(c['w']); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND)
            cr.set_source_rgba(*c['c']); cr.stroke()
        elif k == 'poly':
            p = c['p']; cr.new_path(); cr.move_to(p[0], p[1])
            for i in range(2, len(p), 2): cr.line_to(p[i], p[i + 1])
            cr.close_path(); cr.set_source_rgba(*c['c']); cr.fill()
        elif k == 'glow':
            r = max(c['r'], 1e-3); col = c['c']
            gr = cairo.RadialGradient(c['x'], c['y'], 0, c['x'], c['y'], r)
            for s, f in ((0, 1), (.25, .55), (.5, .22), (.75, .06), (1, 0)):
                gr.add_color_stop_rgba(s, col[0], col[1], col[2], col[3] * f)
            cr.new_path(); cr.arc(c['x'], c['y'], r, 0, 2 * math.pi); cr.set_source(gr); cr.fill()
        elif k == 'grad':
            cr.new_path(); cr.rectangle(c['x'], c['y'], c['w'], c['h'])
            cr.set_source(lin(cr, c['x'], c['y'], c['w'], c['h'], c['ang'], c['c0'], c['c1'])); cr.fill()
        elif k == 'text':
            cr.select_font_face('monospace', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if c['bold'] else cairo.FONT_WEIGHT_NORMAL)
            cr.set_font_size(c['size']); ext = cr.text_extents(c['s'])
            cr.move_to(c['x'] - ext.width / 2 - ext.x_bearing, c['y'] - ext.height / 2 - ext.y_bearing)
            cr.set_source_rgba(*c['c']); cr.show_text(c['s'])
        elif k in ('pfill', 'pstroke', 'pgrad'):
            build_path(cr, c['ops'])
            if k == 'pfill':
                cr.set_source_rgba(*c['c']); cr.fill()
            elif k == 'pstroke':
                cr.set_line_width(c['w']); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND)
                cr.set_source_rgba(*c['c']); cr.stroke()
            else:
                x1, y1, x2, y2 = cr.fill_extents() if False else cr.path_extents()
                cr.set_source(lin(cr, x1, y1, x2 - x1, y2 - y1, c['ang'], c['c0'], c['c1'])); cr.fill()
    cr.identity_matrix()
    # veil: calm the middle toward bg
    veil = bgd.get('veil', 0.5)
    bg = hexrgb(theme['bg'])
    vg = cairo.LinearGradient(0, 0, W, 0)
    for s, f in ((0, 0), (.22, .15), (.38, 1), (.62, 1), (.78, .15), (1, 0)):
        vg.add_color_stop_rgba(s, *bg, veil * f)
    cr.rectangle(0, 0, W, H); cr.set_source(vg); cr.fill()
    if pane:
        x, y, w, h = W * .27, H * .08, W * .46, H * .84
        cr.rectangle(x, y, w, h); cr.set_source_rgba(*bg, .55); cr.fill()
        cr.select_font_face('monospace'); cr.set_font_size(15); cr.set_source_rgb(*hexrgb(theme['text']))
        lines = ['> Hola GDG Caracas!', '', 'Gentle Shell GPUI renders this scene', 'behind glass panes. Text must stay', 'readable at 7:1 over the veil.', '',
                 'fn main() {', '    println!("DevFest 2026");', '}']
        for i, s in enumerate(lines):
            cr.move_to(x + 24, y + 48 + i * 26); cr.show_text(s)
        cr.set_source_rgb(*hexrgb(theme['accent'])); cr.move_to(x + 24, y + 48 + len(lines) * 26 + 10); cr.show_text('accent ● link ● focus')


surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
grid = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
gcr = cairo.Context(grid)
for i, fr in enumerate(data['frames'][:4]):
    cr = cairo.Context(surf)
    draw_frame(cr, fr)
    gcr.save(); gcr.translate((i % 2) * W / 2, (i // 2) * H / 2); gcr.scale(.5, .5)
    gcr.set_source_surface(surf, 0, 0); gcr.paint(); gcr.restore()
    gcr.set_source_rgb(1, 1, 1); gcr.select_font_face('monospace'); gcr.set_font_size(12)
    gcr.move_to((i % 2) * W / 2 + 8, (i // 2) * H / 2 + 16); gcr.show_text(f"t={fr['t']:.0f}s")
    if '--single' in sys.argv and i == 0:
        surf.write_to_png(out.replace('.png', '.t2.png'))
grid.write_to_png(out)
print('wrote', out)
