#!/usr/bin/env python3
"""Concept diagrams for the D20 deck (SVG). Usage: concept_diagrams.py <outdir>"""
import sys
from pathlib import Path

INK, DEEP, HI, HIT, MUTED = "#1F1F1F", "#141414", "#F26522", "#B5420A", "#595959"
YEL, GRN, RED, BLK, BLUE = "#e9b500", "#2a9d4b", "#d62828", "#222222", "#2b59c3"
FONT = 'font-family="Calibri, Arial, Helvetica, sans-serif"'


def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" {FONT}>'
            f'<rect width="{w}" height="{h}" fill="#ffffff"/>{body}</svg>\n')


def t(x, y, s, size=34, anchor="middle", weight="bold", color=INK):
    return f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}" fill="{color}">{s}</text>'


def line(pts, color=BLK, w=8):
    d = " ".join(f"{x},{y}" for x, y in pts)
    return f'<polyline points="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'


def button_switch(cx, cy, closed):
    """Push button drawn as a switch: two contacts and a cap that bridges them when pressed."""
    out = f'<circle cx="{cx-60}" cy="{cy}" r="12" fill="{BLK}"/><circle cx="{cx+60}" cy="{cy}" r="12" fill="{BLK}"/>'
    if closed:
        out += line([(cx - 72, cy - 14), (cx + 72, cy - 14)], BLK, 10)
        out += line([(cx, cy - 14), (cx, cy - 60)], BLK, 8) + f'<rect x="{cx-50}" y="{cy-82}" width="100" height="24" rx="6" fill="{BLK}"/>'
    else:
        out += line([(cx - 72, cy - 54), (cx + 72, cy - 54)], BLK, 10)
        out += line([(cx, cy - 54), (cx, cy - 100)], BLK, 8) + f'<rect x="{cx-50}" y="{cy-122}" width="100" height="24" rx="6" fill="{BLK}"/>'
    return out


def open_closed():
    b = ""
    for i, (closed, title, sub) in enumerate([(False, "Not pressed", "gap: no path"), (True, "Pressed", "metal bridge: path!")]):
        ox = 40 + i * 520
        b += f'<rect x="{ox}" y="20" width="480" height="440" rx="18" fill="#F2F2F0"/>'
        b += t(ox + 240, 80, title, 40)
        b += line([(ox + 60, 300), (ox + 168, 300)], "#f77f00", 10) + line([(ox + 312, 300), (ox + 420, 300)], BLK, 10)
        b += button_switch(ox + 240, 300, closed)
        b += t(ox + 240, 400, sub, 32, color=HIT if closed else MUTED)
    return svg(1000, 480, b)


def pullup():
    b = ""
    for i, (closed, title, reads) in enumerate([(False, "Not pressed", "reads HIGH"), (True, "Pressed", "reads LOW")]):
        ox = 30 + i * 520
        b += f'<rect x="{ox}" y="10" width="480" height="560" rx="18" fill="#F2F2F0"/>'
        b += t(ox + 240, 62, title, 40)
        # chip outline with the hidden resistor
        b += f'<rect x="{ox+40}" y="90" width="200" height="330" rx="14" fill="#1f2a44"/>'
        b += t(ox + 140, 132, "ESP8266", 30, color="#ffffff")
        b += t(ox + 140, 172, "3.3 V", 30, color="#ffd166")
        zz = [(ox + 140, 185), (ox + 140, 205)]
        for k in range(6):
            zz.append((ox + 115 if k % 2 == 0 else ox + 165, 220 + k * 16))
        zz += [(ox + 140, 316), (ox + 140, 340)]
        b += line(zz, "#ffd166", 6)
        b += t(ox + 140, 395, "hidden resistor", 24, weight="normal", color="#cfd6e6")
        b += line([(ox + 140, 340), (ox + 240, 340)], "#ffd166", 6)
        b += f'<circle cx="{ox+240}" cy="340" r="10" fill="#ffd166"/>'
        b += t(ox + 300, 325, "D5", 30, color=HIT)
        # wire to button, button to GND
        b += line([(ox + 240, 340), (ox + 300, 340), (ox + 300, 470), (ox + 318, 470)], "#f77f00", 8)
        b += button_switch(ox + 378, 470, closed)
        b += line([(ox + 438, 470), (ox + 455, 470), (ox + 455, 540)], BLK, 8)
        b += t(ox + 455, 565, "GND", 26)
        # current path when pressed
        if closed:
            b += f'<rect x="{ox+290}" y="352" width="180" height="140" rx="12" fill="none" stroke="{HI}" stroke-width="5"/>'
        b += t(ox + 140, 520, reads, 40, color=HIT if closed else DEEP)
    return svg(1040, 590, b)


def pins():
    b = ""
    panels = [("OUTPUT", "the pin pushes power out", "LED", "#4ea8de", True),
              ("INPUT", "the pin listens", "button", "#f77f00", False)]
    for i, (mode, sub, part, col, out) in enumerate(panels):
        ox = 30 + i * 520
        b += f'<rect x="{ox}" y="10" width="480" height="430" rx="18" fill="#F2F2F0"/>'
        b += t(ox + 240, 70, mode, 44, color=DEEP)
        b += t(ox + 240, 115, sub, 30, weight="normal")
        b += f'<rect x="{ox+40}" y="170" width="150" height="200" rx="14" fill="#1f2a44"/>'
        b += t(ox + 115, 285, "pin", 32, color="#ffd166")
        ax0, ax1 = (ox + 200, ox + 330) if out else (ox + 330, ox + 200)
        b += line([(ax0, 270), (ax1, 270)], HI, 10)
        tip = ax1
        dx = -24 if out else 24
        b += f'<polygon points="{tip},{270} {tip+dx},{250} {tip+dx},{290}" fill="{HI}"/>' if False else ""
        head = (tip + (0 if out else 0))
        if out:
            b += f'<polygon points="{ox+345},270 {ox+315},248 {ox+315},292" fill="{HI}"/>'
        else:
            b += f'<polygon points="{ox+190},270 {ox+220},248 {ox+220},292" fill="{HI}"/>'
        if out:
            b += f'<circle cx="{ox+400}" cy="270" r="40" fill="{col}" stroke="{BLK}" stroke-width="4"/>'
        else:
            b += f'<rect x="{ox+360}" y="230" width="80" height="80" rx="10" fill="#e9ecef" stroke="{BLK}" stroke-width="4"/>'
            b += f'<circle cx="{ox+400}" cy="270" r="22" fill="{col}"/>'
        b += t(ox + 400, 360, part, 32)
        b += t(ox + 240, 415, "digitalWrite" if out else "digitalRead", 30, weight="normal", color=MUTED)
    return svg(1040, 450, b)


def i2c():
    b = '<rect x="40" y="120" width="230" height="260" rx="16" fill="#1f2a44"/>'
    b += t(155, 230, "ESP8266", 38, color="#ffffff")
    b += t(155, 278, "SDA D2", 28, color=YEL) + t(155, 318, "SCL D1", 28, color="#7bd389")
    b += line([(270, 210), (960, 210)], YEL, 10) + line([(270, 290), (960, 290)], GRN, 10)
    b += t(960, 190, "SDA = data", 30, "end", color="#8a6d00") + t(290, 335, "SCL = clock (the beat)", 30, "start", color=GRN)
    devs = [(470, "OLED", "0x3C", True), (690, "sensor", "0x76", False), (880, "clock", "0x68", False)]
    for x, name, addr, real in devs:
        b += line([(x - 20, 210), (x - 20, 400)], YEL, 6) + line([(x + 20, 290), (x + 20, 400)], GRN, 6)
        dash = '' if real else ' stroke-dasharray="12 8"'
        fill = "#0b132b" if real else "#ffffff"
        b += f'<rect x="{x-80}" y="400" width="160" height="110" rx="12" fill="{fill}" stroke="{INK}" stroke-width="3"{dash}/>'
        b += t(x, 445, name, 30, color="#8ecae6" if real else MUTED)
        b += t(x, 488, addr, 32, color="#ffffff" if real else MUTED)
        if not real:
            b += t(x, 535, "(not in kit)", 22, weight="normal", color=MUTED)
    b += f'<rect x="384" y="392" width="172" height="126" rx="14" fill="none" stroke="{HI}" stroke-width="5"/>'
    b += t(500, 572, "Two wires, many devices, each with its own address", 28, weight="normal", color=MUTED)
    b += t(155, 90, "talks", 30, color=DEEP)
    return svg(1000, 590, b)


if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for name, fn in (("button-open-closed", open_closed), ("pullup", pullup), ("pins", pins), ("i2c", i2c)):
        (out / f"{name}.svg").write_text(fn())
        print("wrote", out / f"{name}.svg")
