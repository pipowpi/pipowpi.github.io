#!/usr/bin/env python3
"""Draws a 1200x630 share card (Open Graph image) for every page.

    python3 scripts/og.py [dist]          # after a build: replaces dist/assets/og/<key>.png
    python3 scripts/og.py --default       # redraws assets/img/og.png (the fallback) from the Home card

The build lists the cards in <dist>/assets/og/cards.json (key, kicker, tone, title; see ogCards in
src/entry-server.jsx) and copies the fallback image under each name, so a build without this step
still has working images. CI runs this step on every deploy. Needs Playwright (pip install playwright).
"""
import base64
import html
import json
import os
import sys

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'assets/fonts')
TONES = {'accent': '#FFB224', 'pink': '#FF8FB1', 'teal': '#38C9B0', 'coral': '#FF6B57', 'lime': '#C3E26B'}  # dark theme
PI = 'M4.6 8.4C5.9 7.2 7.3 6.8 9 6.8H19.6M9.7 7.1C9.7 11.2 9.1 15.6 7.4 18.7M15.3 7.1V16.3C15.3 18 16.1 18.8 17.3 18.8C18.1 18.8 18.7 18.4 19.2 17.7'


def font(name):
    with open(os.path.join(FONTS, name), 'rb') as f:
        return 'data:font/woff2;base64,' + base64.b64encode(f.read()).decode()


def card(c, faces):
    tone = TONES.get(c['tone'], TONES['accent'])
    size = 58 if len(c['title']) <= 72 else 50 if len(c['title']) <= 110 else 44
    kicker = f'<p class="kicker">{html.escape(c["kicker"])}</p>' if c['kicker'] else ''
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{faces}
* {{ margin: 0; box-sizing: border-box; }}
body {{ width: 1200px; height: 630px; background: #121316; color: #EEEDEA; font-family: Fira; position: relative; overflow: hidden; }}
.grid {{ position: absolute; inset: 0; background-image: linear-gradient(rgb(238 237 234 / .07) 1px, transparent 1px), linear-gradient(90deg, rgb(238 237 234 / .07) 1px, transparent 1px), linear-gradient(rgb(238 237 234 / .035) 1px, transparent 1px), linear-gradient(90deg, rgb(238 237 234 / .035) 1px, transparent 1px); background-size: 120px 120px, 120px 120px, 24px 24px, 24px 24px; -webkit-mask-image: linear-gradient(to bottom, #000, rgb(0 0 0 / .25)); }}
.wash {{ position: absolute; inset: 0; background: radial-gradient(70% 70% at 15% -20%, color-mix(in srgb, {tone} 18%, transparent), transparent 60%), radial-gradient(50% 60% at 100% 0%, rgb(56 201 176 / .10), transparent 70%); }}
.in {{ position: absolute; inset: 72px 80px; display: flex; flex-direction: column; }}
.top {{ display: flex; align-items: center; gap: 18px; }}
.mark {{ width: 64px; height: 64px; border-radius: 10px; background: #FFB224; display: flex; align-items: center; justify-content: center; }}
.name {{ font: 600 30px Bitter; }}
.role {{ font: 400 20px Anon; color: #A2A3A0; margin-top: 4px; letter-spacing: .02em; }}
.kicker {{ font: 400 26px Anon; color: {tone}; margin-top: 56px; }}
h1 {{ font: 600 {size}px/1.12 Bitter; margin-top: {18 if kicker else 64}px; max-width: 1000px; letter-spacing: -.01em; }}
.strip {{ display: flex; gap: 8px; margin-top: auto; }}
.strip span {{ height: 14px; border-radius: 3px; }}
.dash {{ background: repeating-linear-gradient(90deg, #FFB224 0 10px, transparent 10px 16px); }}
.foot {{ display: flex; justify-content: space-between; margin-top: 18px; font: 400 21px Anon; color: #A2A3A0; }}
.foot b {{ color: #FFB224; font-weight: 400; }}
</style></head><body><div class="grid"></div><div class="wash"></div>
<div class="in">
  <div class="top"><div class="mark"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#121316" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="{PI}"/></svg></div><div><p class="name">Gopi Krishna Kanugula</p><p class="role">Software and systems engineer</p></div></div>
  {kicker}<h1>{html.escape(c['title'])}</h1>
  <div class="strip"><span style="flex:1;background:#FF8FB1"></span><span style="flex:2;background:#38C9B0"></span><span style="flex:3;background:#FF6B57"></span><span style="flex:1.5;background:#C3E26B"></span><span class="dash" style="flex:1"></span></div>
  <div class="foot"><span>8 years at Abzooba and NVIDIA. <b>Now an MS in CS at Stony Brook.</b></span><span>pipowpi.github.io</span></div>
</div></body></html>"""


def main():
    default = '--default' in sys.argv
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    dist = os.path.join(ROOT, args[0] if args else 'dist')
    manifest = os.path.join(dist, 'assets/og/cards.json')
    if not os.path.exists(manifest):
        sys.exit(f'No {os.path.relpath(manifest, ROOT)}: run the build first.')
    with open(manifest) as f:
        cards = json.load(f)
    if default:
        cards = [c for c in cards if c['key'] == 'home']
    faces = '\n'.join([
        f"@font-face {{ font-family: Bitter; src: url('{font('plus-jakarta-sans-600.woff2')}'); font-weight: 400 900; }}",
        f"@font-face {{ font-family: Fira; src: url('{font('plus-jakarta-sans-400.woff2')}'); font-weight: 400; }}",
        f"@font-face {{ font-family: Fira; src: url('{font('plus-jakarta-sans-600.woff2')}'); font-weight: 600; }}",
        f"@font-face {{ font-family: Anon; src: url('{font('ibm-plex-mono-400.woff2')}'); }}",
    ])
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 1200, 'height': 630})
        for c in cards:
            page.set_content(card(c, faces))
            page.evaluate('document.fonts.ready')
            out = os.path.join(ROOT, 'assets/img/og.png') if default else os.path.join(dist, f'assets/og/{c["key"]}.png')
            page.screenshot(path=out)
        browser.close()
    if not default:
        os.remove(manifest)  # build input only; not part of the published site
    print(f'Drew {len(cards)} share card{"s" if len(cards) != 1 else ""}.')


if __name__ == '__main__':
    main()
