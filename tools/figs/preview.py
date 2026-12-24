#!/usr/bin/env python3
"""Render src/figs/<name>.svg to /tmp/figprev/<name>.png with the day theme's colours, to look at."""
import sys, re, pathlib, cairosvg
ROOT = pathlib.Path(__file__).resolve().parents[2]
CSS = '''<style>
text{font-family:DejaVu Sans Mono,monospace}
.v-cell{fill:#fffdf8;stroke:#1b2232;stroke-width:2}.v-cell.mut{fill:#efeadf;stroke:#d8d1c1}
.v-cell.hi{fill:#cfd8f0}.v-cell.hot{fill:#fcd89a}.v-cell.ok{fill:#bfe3cc}.v-cell.bad{fill:#f3c3c3}.v-cell.dim{opacity:.35}
.v-t{fill:#1b2232;font-size:15px;font-weight:600}.v-s{fill:#646c7e;font-size:11px}.v-lab{fill:#233a8a;font-size:12px;font-weight:700}
.v-edge{stroke:#646c7e;stroke-width:2;fill:none}.v-edge.hi{stroke:#233a8a;stroke-width:4}.v-edge.hot{stroke:#f59f00;stroke-width:4}.v-edge.ok{stroke:#1f8a4c;stroke-width:4}.v-edge.bad{stroke:#c43c3c;stroke-width:4}.v-edge.dim{opacity:.3}
.v-arr{fill:#646c7e}
</style>'''
out = pathlib.Path('/tmp/figprev'); out.mkdir(exist_ok=True)
for name in sys.argv[1:]:
    s = (ROOT / 'src/figs' / f'{name}.svg').read_text()
    s = re.sub(r'<svg([^>]*)>', lambda m: '<svg xmlns="http://www.w3.org/2000/svg"' + m.group(1) + '>' + CSS, s, count=1)
    s = s.replace('currentColor', '#1b2232')
    cairosvg.svg2png(bytestring=s.encode(), write_to=str(out / f'{name}.png'), background_color='#fffdf8', scale=1.3)
    print(out / f'{name}.png')
