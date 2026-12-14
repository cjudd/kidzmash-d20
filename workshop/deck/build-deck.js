// Roll for Initiative: Build Your Own Digital D20 (KidzMash 2027)
// Kids hands-on workshop deck. Built from the approved brief+outline, the code manifest
// (../code-manifest.md, quoted verbatim) and snippets.json (expected behaviour).
//
//   node build-deck.js <pptx-skill-dir> <assets-dir> <out.pptx>
//   python3 mark-decorative.py <out.pptx> <final.pptx>
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const SK = process.argv[2], A = process.argv[3], OUT = process.argv[4];
const { applyTheme } = require(path.join(SK, "scripts/apply_theme.js"));
const asset = (p) => path.join(A, p);

// ---------- palette (personal-presentation-style §3 defaults) ----------
// CodeMash / KidzMash palette, sampled from the CodeMash logo (orange F58021, lime 8CC63F, black, gear blue 29ABE2).
// White on orange is only 2.6:1, so orange is a fill with black text, and orange TEXT uses the darker cmText (5.2:1).
const K = {
  bg: "FFFFFF", deep: "141414", ink: "1F1F1F", accent: "B84A00", hi: "F26522", hiText: "B5420A",
  muted: "595959", panel: "F2F2F0", def: "D4EEF9", warn: "FDD9B5", ok: "DCEFC4", light: "D4EEF9",
  cm: "F58021", lime: "8CC63F", blue: "29ABE2",
  kw: "0033B3", str: "056A14", num: "1750EB", field: "871094", code: "080808",
};
const HEAD = "Cambria", BODY = "Calibri", MONO = "JetBrains Mono NL";
// Tabletop look: free OFL font from Google Fonts; ink and rust read well on parchment.
const FANTASY = "Cinzel Decorative", INK = "3B2412", RUST = "8A3B12";
const THEME = {
  name: "Personal", headFontFace: HEAD, bodyFontFace: BODY,
  colors: { dk1: K.ink, lt1: "FFFFFF", dk2: K.deep, lt2: K.panel, accent1: K.accent, accent2: K.lime,
    accent3: K.def, accent4: K.warn, accent5: K.ok, accent6: K.muted, hlink: K.muted, folHlink: K.muted },
};

// ---------- code manifest (verbatim slide code) ----------
const manifest = fs.readFileSync(path.join(__dirname, "..", "code-manifest.md"), "utf8");
const SNIP = {};
for (const part of manifest.split(/^### /m).slice(1)) {
  const id = part.split("\n")[0].trim();
  const m = part.match(/```cpp\n([\s\S]*?)\n```/);
  if (!m) continue;
  const cite = (part.match(/- Cite: `([^`]+)`/) || [])[1];
  const hl = [...part.matchAll(/- Highlight: slide line (\d+) \(`([^`]+)`\)/g)].map(x => ({ line: +x[1], text: x[2] }));
  SNIP[id] = { code: m[1], cite, hl };
}
const spec = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "snippets.json"), "utf8"));
const EXPECT = Object.fromEntries(spec.builds.map(b => [b.id, b.expect]));
const LINK = "github.com/cjudd/kidzmash-d20-workshop";

// ---------- deck ----------
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
pres.title = "Roll for Initiative: Build Your Own Digital D20";
pres.author = "Christopher M. Judd";
const W = 13.333, M = 0.6;

pres.defineSlideMaster({ title: "Dark", background: { color: K.deep },
  objects: [{ rect: { x: 0, y: 0, w: W, h: 0.14, fill: { color: K.cm } } }, { rect: { x: 0, y: 0.14, w: W, h: 0.05, fill: { color: K.lime } } },{ placeholder: { options: { name: "title", type: "title", x: M, y: 1.6, w: 7.4, h: 2.0,
    fontFace: HEAD, fontSize: 48, bold: true, color: "FFFFFF", valign: "bottom", align: "left", margin: 0 }, text: "" } }] });
pres.defineSlideMaster({ title: "Quest", background: { path: asset("fantasy/parchment.jpg") },
  objects: [{ placeholder: { options: { name: "title", type: "title", x: M + 0.35, y: 1.25, w: 7.6, h: 1.9,
    fontFace: FANTASY, fontSize: 54, bold: true, color: INK, valign: "bottom", align: "left", margin: 0 }, text: "" } }] });
pres.defineSlideMaster({ title: "Content", background: { color: K.bg },
  objects: [{ rect: { x: 0, y: 0, w: W, h: 0.12, fill: { color: K.cm } } }, { rect: { x: 0, y: 0.12, w: W, h: 0.04, fill: { color: K.lime } } },{ placeholder: { options: { name: "title", type: "title", x: M, y: 0.72, w: W - 2 * M, h: 1.05,
    fontFace: HEAD, fontSize: 30, bold: true, color: K.deep, valign: "top", align: "left", margin: 0 }, text: "" } }] });

let deco = 0;
const D = () => `deco_${++deco}`;
const seen = new Set();
const sec = (t) => { if (!seen.has(t)) { seen.add(t); pres.addSection({ title: t }); } return t; };

function content(eyebrow, headline, notes, section) {
  const s = pres.addSlide({ masterName: "Content", sectionTitle: sec(section) });
  s.addText(headline, { placeholder: "title" });
  if (eyebrow) s.addText(eyebrow, { x: M, y: 0.34, w: 9, h: 0.34, fontFace: BODY, fontSize: 14, bold: true,
    charSpacing: 1.5, color: K.accent, margin: 0, isTextBox: true, objectName: "Eyebrow" });
  s.addNotes(notes.trim());
  return s;
}
function questTitle(headline, notes, section) {
  const s = pres.addSlide({ masterName: "Quest", sectionTitle: sec(section) });
  s.addText(headline, { placeholder: "title" });
  s.addNotes(notes.trim());
  return s;
}
function questTag(s, text) {
  img(s, "fantasy/parchment-tag.png", { x: W - M - 2.7, y: 0.1, w: 2.7, h: 0.54, name: D() });
  s.addText(text, { x: W - M - 2.7, y: 0.1, w: 2.7, h: 0.54, fontFace: FANTASY, fontSize: 16, bold: true, color: INK,
    align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "Quest tag" });
}
function dark(headline, notes, section) {
  const s = pres.addSlide({ masterName: "Dark", sectionTitle: sec(section) });
  s.addText(headline, { placeholder: "title" });
  s.addNotes(notes.trim());
  return s;
}
const CARD_FILL = { DEFINITION: K.def, "WORD TO KNOW": K.def, "WATCH OUT": K.warn, "NOT WORKING?": K.warn,
  "DO THIS": K.ok, "IT WORKS WHEN": K.ok, "BIG IDEA": K.deep, "IN INDUSTRY": K.panel, "DONE EARLY?": K.panel,
  "MODERN PRACTICE": K.panel, "TRY IT": K.panel };
// Every card: label 14 pt bold caps, body CARD_FS, top-aligned, height fitted to its text (o.h is a minimum).
const CARD_FS = 18, CARD_LABEL = 14, CARD_PAD = 8;
function cardHeight(lines, w, fs) {
  const inner = w - 28 / 72;
  let n = 0;
  lines.forEach(ln => {
    const parts = Array.isArray(ln) ? ln : [{ text: ln }];
    let x = 0; n++;
    parts.forEach(p => p.text.split(/(\s+)/).forEach(word => {
      const ww = word.length * fs * (p.mono ? 0.6 : 0.5) / 72;
      if (x + ww > inner && x > 0 && word.trim()) { n++; x = /\s/.test(word) ? 0 : ww; } else x += ww;
    }));
  });
  return (2 * CARD_PAD + CARD_LABEL * 1.2 + 2 + n * fs * 1.2 + lines.length * 2) / 72 + 0.08;
}
function card(s, label, body, o) {
  const fill = CARD_FILL[label], darkc = label === "BIG IDEA", c = darkc ? "FFFFFF" : K.ink, fs = CARD_FS;
  const runs = [{ text: label, options: { fontFace: BODY, fontSize: CARD_LABEL, bold: true, charSpacing: 1.5, color: c, breakLine: true } }];
  const lines = Array.isArray(body) ? body : [body];
  lines.forEach((ln, i) => {
    const parts = Array.isArray(ln) ? ln : [{ text: ln }];
    parts.forEach((p, j) => runs.push({ text: p.text, options: { fontFace: p.mono ? MONO : BODY,
      fontSize: fs, bold: !!p.b, color: c, breakLine: j === parts.length - 1 && i < lines.length - 1 } }));
  });
  const h = Math.max(cardHeight(lines, o.w, fs), o.minH || 0);
  s.addText(runs, { x: o.x, y: o.y, w: o.w, h, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08,
    fill: { color: fill }, margin: [CARD_PAD, 14, CARD_PAD, 14], valign: "top", paraSpaceAfter: 2, objectName: `Card ${label}` });
  return h;
}
// C++ tokens in IntelliJ Light colours (style §3)
const KW = new Set("const int void if else for return bool true false while long unsigned char String".split(" "));
function codeRuns(src, fs) {
  const runs = [];
  src.split("\n").forEach((line, i, arr) => {
    const re = /("(?:\\.|[^"\\])*")|(\b0x[0-9A-Fa-f]+\b|\b\d+\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([^A-Za-z_\s"\d]+)/g;
    let m, any = false;
    while ((m = re.exec(line))) {
      any = true;
      let color = K.code;
      if (m[1]) color = K.str; else if (m[2]) color = K.num;
      else if (m[3] && KW.has(m[3])) color = K.kw;
      else if (m[3] && /^[A-Z][A-Z0-9_]+$/.test(m[3])) color = K.field;
      runs.push({ text: m[0], options: { color, fontFace: MONO, fontSize: fs } });
    }
    if (!any) runs.push({ text: " ", options: { fontFace: MONO, fontSize: fs } });
    runs[runs.length - 1].options.breakLine = i < arr.length - 1;
  });
  return runs;
}
// Code box quoted from the manifest, with highlight boxes from its slide line numbers.
function code(s, id, o, opts = {}) {
  const sn = SNIP[id]; if (!sn) throw new Error("no snippet " + id);
  const fs = opts.fs || 18, lh = fs * 1.2 / 72, pad = 0.15, cw = fs * 0.6 / 72;
  const lines = sn.code.split("\n");
  const h = o.h || (pad * 2 + lines.length * lh + 0.05);
  const need = Math.max(...lines.map(l => l.length)) * cw + pad * 2 + 0.25;
  o = { ...o, w: Math.max(o.w || 0, need) };
  if (o.x + o.w > W - 0.3) console.warn(`code ${id} too wide: ${o.w.toFixed(2)}in`);
  s.addText(codeRuns(sn.code, fs), { x: o.x, y: o.y, w: o.w, h, fill: { color: K.panel }, margin: pad * 72,
    valign: "top", isTextBox: true, objectName: `Code ${id}`, lineSpacing: fs * 1.2 });
  if (opts.cite !== false) s.addText(sn.cite, { x: o.x, y: o.y + h + 0.06, w: o.w, h: 0.32, fontFace: MONO,
    fontSize: 14, color: K.muted, margin: 0, isTextBox: true, objectName: "Source file" });
  const want = opts.hl === undefined ? sn.hl : sn.hl.filter(x => opts.hl.includes(x.text));
  for (const x of want) {
    const ln = lines[x.line - 1], col = ln.indexOf(x.text);
    s.addShape(pres.shapes.RECTANGLE, { x: o.x + pad + col * cw - 0.05, y: o.y + pad + (x.line - 1) * lh - 0.02,
      w: x.text.length * cw + 0.1, h: lh + 0.04, line: { color: K.hi, width: 2.5 }, fill: { type: "none" }, objectName: D() });
  }
  return { h, lh, w: o.w, x: o.x, y: o.y, pad, cw, lines };
}
function consoleBox(s, text, o) {
  s.addText(text, { x: o.x, y: o.y, w: o.w, h: o.h, fill: { color: "000000" }, color: "FFFFFF", fontFace: MONO,
    fontSize: o.fs || 16, margin: 12, valign: "top", isTextBox: true, objectName: "Serial Monitor output" });
}
function label(s, text, o) {
  s.addText(text, { x: o.x, y: o.y, w: o.w, h: o.h || 0.4, fontFace: BODY, fontSize: o.fs || 16, bold: true,
    color: o.color || K.muted, margin: 0, isTextBox: true, align: o.align || "left", objectName: o.name || "Label",
    valign: "top" });
}
function img(s, file, o, alt) {
  s.addImage({ path: asset(file), x: o.x, y: o.y, w: o.w, h: o.h, altText: alt,
    sizing: o.contain ? { type: "contain", w: o.w, h: o.h } : undefined, objectName: o.name || "Picture" });
}
function imageFrame(s, desc, o) {
  const i = 0.06;
  s.addShape(pres.shapes.RECTANGLE, { x: o.x + i, y: o.y + i, w: o.w - 2 * i, h: o.h - 2 * i,
    fill: { color: "FDF0E8" }, line: { color: K.hi, width: 1.5, dashType: "dash" }, objectName: D() });
  s.addText(`IMAGE: ${desc}`, { x: o.x + 0.2, y: o.y + 0.15, w: o.w - 0.4, h: 0.6, fontFace: BODY, fontSize: 14,
    bold: true, color: K.hiText, margin: 0, valign: "top", isTextBox: true, objectName: D(), fill: { color: "FDF0E8" } });
}
function steps(s, items, o) {
  s.addText(items.map((t, j) => ({ text: t, options: { bullet: { type: "number" }, breakLine: j < items.length - 1,
    paraSpaceAfter: o.gap || 10 } })), { x: o.x, y: o.y, w: o.w, h: o.h, fontFace: BODY, fontSize: o.fs || 20, color: K.ink,
    margin: 0, valign: "top", isTextBox: true, objectName: o.name || "Steps" });
}
function bullets(s, items, o) {
  s.addText(items.map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < items.length - 1,
    paraSpaceAfter: 10 } })), { x: o.x, y: o.y, w: o.w, h: o.h, fontFace: BODY, fontSize: o.fs || 20, color: K.ink,
    margin: 0, valign: "top", isTextBox: true, objectName: o.name || "List" });
}
function table(s, rows, o, colW) {
  const hdr = rows[0].map(t => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: K.deep } } }));
  const body = rows.slice(1).map((r, ri) => r.map(c => ({ text: c, options: { fill: { color: ri % 2 ? K.panel : K.bg },
    fontFace: /^GPIO|^3V3|^GND|^0x/.test(c) ? MONO : BODY } })));
  s.addTable([hdr, ...body], { x: o.x, y: o.y, w: o.w, colW, fontFace: BODY, fontSize: o.fs || 18, color: K.ink,
    border: { type: "solid", color: "BFBFBF", pt: 0.75 }, margin: [5, 10, 5, 10], valign: "middle", rowH: o.rowH });
}
// Mission map strip (kids-workshop §6): 5 quests, the current one highlighted.
const QUESTS = ["Blink", "Button", "Screen", "Roll", "Dice bag"];
function strip(s, current, o = {}) {
  questTag(s, current ? `Quest ${current} of 5` : "Your quest");
  const y = o.y || 6.62, h = 0.56, gap = 0.18, w = o.w || 1.86, x0 = o.x || (W - M - (w * 5 + gap * 4));
  QUESTS.forEach((q, i) => {
    const on = i + 1 === current, done = i + 1 < current;
    s.addText(`${i + 1}  ${q}`, { x: x0 + i * (w + gap), y, w, h, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.1,
      fill: { color: on ? K.cm : (done ? K.ok : K.panel) }, color: K.ink, fontFace: BODY,
      fontSize: 16, bold: on, align: "center", valign: "middle", margin: 0, objectName: `Quest ${i + 1}${on ? " (now)" : ""}` });
  });
}
function oled(s, file, o, alt) {
  img(s, `oled/${file}.png`, { x: o.x, y: o.y, w: o.w, h: o.w * 320 / 1088 }, alt);
}
const WIRE_ALT = {
  2: "Wiring for Project 2. ROLL button from D5 to the GND rail. White LED: long leg to D7, short leg to the GND rail. Board GND to the GND rail. New parts are boxed.",
  3: "Wiring for Project 3, adding the OLED screen: VCC to 3V3 (red), GND to the GND rail (black), SDA to D2 (yellow), SCL to D1 (green). The ROLL button and white LED stay. The screen is boxed.",
  4: "Wiring for Project 4, adding the blue LED: long leg to D0, short leg to the GND rail. Everything from Projects 2 and 3 stays. The blue LED is boxed.",
  5: "Finished dice bag wiring, adding the DIE-TYPE button from D6 to the GND rail. Also: ROLL on D5, white LED on D7, blue LED on D0, OLED SDA D2, SCL D1, VCC 3V3, all grounds on the GND rail. DIE-TYPE is boxed.",
};
const WMAP = {};
for (const p of [1, 2, 3, 4, 5]) WMAP[p] = JSON.parse(fs.readFileSync(asset(`wiring-big/wiring-p${p}.json`), "utf8"));
// Breadboard drawing fitted inside a box (contain). Returns pt(pin) -> slide inches for arrows.
function wiring(s, p, box, alt) {
  const [vx, vy, vw, vh] = WMAP[p].viewBox, r = vw / vh;
  let w = box.w, h = box.w / r;
  if (h > box.h) { h = box.h; w = h * r; }
  const x = box.align === "left" ? box.x : box.align === "right" ? box.x + box.w - w : box.x + (box.w - w) / 2;
  const y = box.y;
  img(s, `wiring-big/wiring-p${p}.png`, { x, y, w, h }, alt || WIRE_ALT[p]);
  return { x, y, w, h, pt: (pin) => { const [px, py] = WMAP[p].pins[pin];
    return [x + (px - vx) * w / vw, y + (py - vy) * h / vh]; } };
}
// Arrow from the end of a code line to a pin on the breadboard drawing (Chris's Button & LED style).
function pinArrow(s, cb, line, wb, pin, target = pin) {
  const txt = cb.lines[line - 1], col = txt.lastIndexOf(pin);
  const y1 = cb.y + cb.pad + (line - 0.5) * cb.lh;
  s.addShape(pres.shapes.RECTANGLE, { x: cb.x + cb.pad + col * cb.cw - 0.04, y: y1 - cb.lh / 2 - 0.02, w: pin.length * cb.cw + 0.08,
    h: cb.lh + 0.04, line: { color: "D62828", width: 2.5 }, fill: { type: "none" }, objectName: D() });
  s.addShape(pres.shapes.LINE, { x: cb.x + cb.pad + (col + pin.length) * cb.cw + 0.04, y: y1, w: cb.x + cb.w - (cb.x + cb.pad + (col + pin.length) * cb.cw + 0.04),
    h: 0.001, line: { color: "D62828", width: 2, dashType: "dash" }, objectName: D() });
  const x1 = cb.x + cb.w;
  const [x2, y2] = wb.pt(target);
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.max(Math.abs(y2 - y1), 0.001),
    flipH: x2 < x1, flipV: (y2 < y1) !== (x2 < x1),
    line: { color: "D62828", width: 3, endArrowType: "triangle" }, objectName: `Arrow to ${pin}` });
}
// Build-step slide (style §4.11)
function build(p, headline, stepList, expectId, doneEarly, notes, extra = {}) {
  const s = content(`PART ${p} · BUILD IT`, headline, notes, sec(`Part ${p}`));
  steps(s, stepList, { x: M, y: 1.7, w: 6.6, h: 2.05, fs: 18, gap: 4 });
  let cy = 3.85;
  cy += card(s, "IT WORKS WHEN", EXPECT[expectId], { x: M, y: cy, w: 6.6 }) + 0.08;
  cy += card(s, "DONE EARLY?", doneEarly, { x: M, y: cy, w: 6.6 }) + 0.08;
  if (extra.stuck) cy += card(s, "NOT WORKING?", extra.stuck, { x: M, y: cy, w: 6.6 });
  if (cy > 7.3) console.warn(`build slide ${headline}: cards end at ${cy.toFixed(2)} in`);
  wiring(s, p, { x: 7.4, y: 1.5, w: 5.5, h: 5.75 }, p === 1 ?
    "The ESP8266 board on the breadboard. The tiny blue light on the silver chip blinks, so Project 1 needs no wires." : undefined);
  return s;
}

// ======================================================================
// OPENING
// ======================================================================
{ // 1 Title
  const s = questTitle("Roll for Initiative", `
Welcome everyone as they come in. While kids and parents start the installs from the co-pilot card, say: "Today you're going to build a real dice roller: a tiny computer, a screen, buttons and lights. And it comes home with you."

Point at the screen: "That dragon is the start-up screen of the gadget you'll finish today."

The big thing today is that every kid builds a gadget they own and control, and it goes home with them. For returning KidzMash kids: they've built with LEDs, infrared and buttons in earlier years. The screen is what's new this year, so call that out: "If you were here before, you've done lights and buttons. Today you add a screen."

❓ ASK: Fist-to-five: "How sure are you that you could build a gadget that reacts to a button?" Fist = no idea, five fingers = totally sure. Note roughly how the room looks. (We ask again at the end.)

⏱️ TIME: Whole session 120 minutes. Run sheet with clock targets:
0:00 Doors, installs start, hook, safety, kit (slides 1–5)
0:10 Part 1 Blink: board, setup, upload (slides 6–10). By 0:25 every board blinks.
0:25 Part 2 Button light: pins, pull-up, turn and tell, build (slides 11–17). By 0:40 every white LED lights on ROLL.
0:40 Part 3 Hello KidzMash: tiny screens, I2C, scan, hello (slides 18–24). By 1:00 every screen says Hello KidzMash.
1:00 Part 4 Roll a D20 (slides 25–28). By 1:15 every board rolls 1–20.
1:15 Break (slide 29)
1:20 Part 5 Random + Dice bag: predict, seed demo, two kinds of random, build (slides 30–35). By 1:45 the dragon intro runs and DIE-TYPE works.
1:45 Dice duel (slide 36)
1:50 Look what you built, reflection, take it home, pack up (slides 37–38)
Cut line: if setup overruns, Part 5's core shrinks to the D6 and the D20 and the tiers become take-home quests. The seed demo (slide 31) can drop to a 2-minute speaker demo.

🛠️ PREP:
☐ 20 kits checked against the hardware checklist (handout docs/hardware-checklist.md), plus spares: 2 boards, 2 screens, buttons, LEDs, jumpers, 2 cables.
☐ 2 loaner laptops with Arduino IDE 2.3.x, esp8266 by ESP8266 Community and Adafruit SSD1306 + GFX installed and tested.
☐ 4–5 USB-C to USB-A adapters. Power strips for 20 laptops.
☐ USB stick with the IDE installers and the handout ZIP in case Wi-Fi struggles.
☐ Pull the handout repo and run: pio run (all 5 environments build). Upload 05_dice_bag to your demo kit.
☐ Run the private hardware checklist (workshop/hardware-checklist.md) on one real kit; record the five seed-42 rolls for slide 31's notes.
☐ Handout page live at ${LINK} (GitHub Pages turned on for /docs).
☐ 20 printed co-pilot cards, one per seat.
☐ Demo dice bag powered, ready to power-cycle for the dragon intro (slide 2).
☐ Font: titles and quest tags use Cinzel Decorative (free, from Google Fonts). Install it before you embed fonts.
☐ Font: the speaker name on this slide uses Rastanty Cortez. Install it before you embed fonts, or PowerPoint swaps in a plain font.
☐ Font: this deck uses JetBrains Mono NL for code. Install it from https://www.jetbrains.com/lp/mono/ (the NL files are in the download). Without it, code falls back to Consolas.
☐ Images still to insert: slides 2, 3, 5 (ESP8266 and OLED), 7, 18 (two), 32.

📝 TODO: Insert the photos marked IMAGE on slides 2, 3, 5, 7, 18 and 32, then check each one's alt text. Embed fonts (File → Options → Save → Embed fonts) and run the Accessibility Checker before presenting.`, "Opening");
  s.addShape(pres.shapes.RECTANGLE, { x: 0.3, y: 0.3, w: W - 0.6, h: 7.5 - 0.6, fill: { type: "none" },
    line: { color: RUST, width: 3 }, objectName: D() });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.42, y: 0.42, w: W - 0.84, h: 7.5 - 0.84, fill: { type: "none" },
    line: { color: RUST, width: 1 }, objectName: D() });
  s.addText("A KIDZMASH QUEST FOR BRAVE MAKERS", { x: M + 0.35, y: 0.95, w: 7.6, h: 0.4, fontFace: BODY, fontSize: 16,
    bold: true, charSpacing: 2, color: RUST, margin: 0, isTextBox: true, objectName: "Eyebrow" });
  s.addText("Build your own magic dice that glow, roll and breathe fire", { x: M + 0.35, y: 3.35, w: 7.4, h: 1.0, fontFace: BODY,
    fontSize: 22, color: INK, margin: 0, isTextBox: true, objectName: "Hook", valign: "top" });
  s.addText("KidzMash 2027", { x: M + 0.35, y: 4.95, w: 6, h: 0.45, fontFace: BODY, fontSize: 18, color: RUST, margin: 0, isTextBox: true, objectName: "Event" });
  // Chris's signature font. Install Rastanty Cortez on the presenting machine and embed fonts on save.
  s.addText("Christopher M. Judd", { x: M + 0.35, y: 5.45, w: 7, h: 0.9, fontFace: "Rastanty Cortez", fontSize: 40, color: INK, margin: 0, isTextBox: true, objectName: "Speaker", valign: "top" });
  img(s, "fantasy/d20.png", { x: 8.55, y: 0.7, w: 4.1, h: 4.1 },
    "A red twenty-sided die with gold numbers, showing 20.");
  img(s, "oled/dragon_title.png", { x: 8.6, y: 5.25, w: 4.0, h: 4.0 * 320 / 1088 },
    "The finished dice bag's screen: a pixel-art dragon next to the words KidzMash D20.");
}
{ // 2 Hook
  const s = content("", "Your dice. Your code. Your rules.", `
Hold up the finished dice bag and power-cycle it so the room watches the dragon fly in and breathe fire.

"This is a dice roller I built. Today you build your own, and it goes home with you. It's yours: you wire it, you write the code, and you decide how it works."

"Want the dragon to say your name? Want a lucky die that rolls higher? Want a light that flashes on a 1? That's your call. Your dice, your code, your rules."

❓ ASK: "If you made the rules for your dice, what's the first thing you'd change?" Take three answers and promise: "The level-up and boss-level quests let you do exactly that."

💻 DEMO: Press ROLL a few times so the room sees the dice tumble, and the white LED light on the highest number if you get lucky.

🔗 ANALOGY: A game master makes the rules for the table. Today every kid is the game master of their own dice.

⏱️ TIME: 2 minutes.

📝 TODO: Insert a close-up photo of the finished dice bag with the dragon on its screen (alt text: "The finished dice bag on a breadboard, its small screen showing a pixel-art dragon breathing fire").`, "Opening");
  imageFrame(s, "the finished dice bag with the dragon on its screen", { x: M, y: 1.75, w: 7.8, h: 5.2 });
  oled(s, "dragon_title", { x: 8.75, y: 2.6, w: 4.0 }, "The dice bag's screen: a pixel-art dragon next to the words KidzMash D20.");
  label(s, "You build it. You code it. You take it home.", { x: 8.75, y: 4.0, w: 4.0, h: 1.2, fs: 20, color: K.ink });
}
{ // 3 Today you'll build + mission map
  const s = content("TODAY YOU'LL BUILD", "Five quests turn a bare board into a dice bag", `
"Here's the plan. Five quests. Each one adds a part and a little code. If you fall behind, you can jump ahead: every quest has its own finished sketch."

Read the four lines aloud with energy. Point at the strip: "This strip shows up again at the start of each quest so you know how far you've come."

🎯 ADULT OBJECTIVES (for you, parents and organisers; not on the slide). By the end, learners can:
• Wire an LED, a button and an I2C screen to a microcontroller from a pin table (Apply)
• Explain why a pressed INPUT_PULLUP button reads LOW (Understand)
• Change constants in a sketch to change how a device behaves (Apply)
• Compare a seeded random sequence with the chip's hardware random numbers (Analyze)
• Debug a build that doesn't work, using the troubleshooting checklist (Analyze)
• Feel confident they can build a control device (affective; fist-to-five at start and end)

❓ ASK: "Who has used a screen like this before?" (Watches, game controllers. We'll see some real ones in quest 3.)

⏱️ TIME: 1 minute.

📝 TODO: Insert a photo of the finished build: board, screen showing KidzMash D20, two buttons and two LEDs on the half-size breadboard (alt text: "The finished dice bag: an ESP8266 on a breadboard with a small screen, two buttons and a white and a blue LED").`, "Opening");
  imageFrame(s, "the finished dice bag build", { x: M, y: 1.8, w: 5.6, h: 4.4 });
  s.addText("Today you will:", { x: 6.6, y: 1.85, w: 6.1, h: 0.5, fontFace: BODY, fontSize: 20, bold: true,
    color: K.deep, margin: 0, isTextBox: true, objectName: "Lead-in" });
  bullets(s, ["Make lights flash at the press of a button", "Put your own words and pictures on a screen",
    "Roll any die from a D2 to a D20", "Unleash a fire-breathing dragon"], { x: 6.6, y: 2.45, w: 6.1, h: 2.8 });
  s.addText(LINK, { x: 6.6, y: 5.55, w: 6.1, h: 0.45, fontFace: MONO, fontSize: 16, color: K.muted, margin: 0,
    isTextBox: true, objectName: "Handout link", hyperlink: { url: "https://" + LINK } });
  strip(s, 0);
}
{ // 4 Safety
  const s = content("SAFETY · BEFORE YOU START", "Six habits keep you and your board safe", `
Say each rule with its why, before anyone opens a bag.

1. Unplug before you rewire: a wire in the wrong hole while powered can short the board.
2. 3V3 straight to GND is a short circuit: the board gets hot and can die. This is the one that breaks kits.
3. Screen to 3V3, not 5V: this board runs on 3.3 volts.
4. The screen is glass: hold it by the edges.
5. Hot or smelly? Unplug and raise your hand.
6. The LED card: "Our white and blue LEDs skip the resistor only because this board is 3.3 volts and these LEDs need about 3 volts. With red or green LEDs, or a 5-volt board like an Arduino Uno, you always add a 220 to 330 ohm resistor."

⚠️ WATCH OUT: Helpers watch for wires plugged into the power rail by mistake, cables yanked out with the board still attached, and kids pressing on the OLED glass.

⏱️ TIME: 2 minutes.`, "Opening");
  const rules = [["DO THIS", "Unplug the USB cable before you move a wire"], ["WATCH OUT", "Never wire 3V3 straight to GND: that's a short circuit"],
    ["DO THIS", "Plug the screen into 3V3, never 5V"], ["DO THIS", "Hold the screen by its edges: it's glass"],
    ["DO THIS", "Hot or smelly? Unplug and raise your hand"], ["WATCH OUT", "No resistor is OK only for our white and blue LEDs on this 3.3 V board. Red or green LEDs, or a 5 V board? Add a 220–330 Ω resistor"]];
  const cw = 5.95, rowH = [0, 2, 4].map(i => Math.max(cardHeight([rules[i][1]], cw, CARD_FS), cardHeight([rules[i + 1][1]], cw, CARD_FS)));
  let ry = 1.95;
  rules.forEach(([label, t], i) => {
    const r = Math.floor(i / 2);
    card(s, label, t, { x: M + (i % 2) * 6.15, y: ry, w: cw, minH: rowH[r] });
    if (i % 2) ry += rowH[r] + 0.2;
  });
}
{ // 5 Kit
  const s = content("MEET YOUR KIT", "Seven parts make one dice bag", `
"Open your bag now and lay the parts out like this." Walk through each part and its job in one line.

- ESP8266 board: the brain. A tiny computer that runs your code.
- OLED screen: shows numbers and pictures. It's glass, edges only.
- 2 buttons: ROLL and DIE-TYPE.
- White and blue LEDs: white means critical hit, blue means fumble. The long leg is plus.
- Breadboard: like a LEGO plate for wires.
- Jumper wires: colour doesn't change how they work, but we'll use red for power and black for ground.
- Micro-USB cable: power and code from your laptop.

❓ ASK: "Hold up the part that will show your dice roll." (The screen.)

⚠️ WATCH OUT: Missing parts: hand out spares now, not mid-build.

⏱️ TIME: 3 minutes.

📚 SOURCE: Photos of the button, LED, breadboard, jumper wires and cable reused from infrared.pptx (KidzMash 2026).

📝 TODO: Insert photos of the ESP8266 NodeMCU board and the 0.91" OLED from the kit (alt text: "ESP8266 NodeMCU board with two rows of pins" and "0.91 inch OLED screen with four pins: GND, VCC, SCL, SDA").`, "Opening");
  const cells = [["ESP8266 board", "the brain", null], ["OLED screen", "shows numbers", null], ["2 buttons", "ROLL and DIE-TYPE", "ir/button.jpg"],
    ["White + blue LEDs", "long leg is +", "ir/led.jpg"], ["Breadboard", "holds the wires", "ir/breadboard.jpg"],
    ["Jumper wires", "connect parts", "ir/jumpers.jpg"], ["Micro-USB cable", "power + code", "ir/usb.jpg"]];
  const cw = 2.85, ch = 2.35, gx = 0.22;
  cells.forEach(([n, job, f], i) => {
    const r = Math.floor(i / 4), c = i % 4, x = M + c * (cw + gx) + (r ? (cw + gx) / 2 : 0), y = 1.8 + r * (ch + 0.3);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cw, h: ch, rectRadius: 0.08, fill: { color: K.panel }, line: { type: "none" }, objectName: D() });
    if (f) img(s, f, { x: x + 0.3, y: y + 0.12, w: cw - 0.6, h: 1.35, contain: true }, `${n} from the kit`);
    else imageFrame(s, n, { x: x + 0.15, y: y + 0.1, w: cw - 0.3, h: 1.4 });
    s.addText([{ text: n, options: { bold: true, breakLine: true, fontSize: 16 } }, { text: job, options: { fontSize: 16 } }],
      { x: x + 0.1, y: y + 1.55, w: cw - 0.2, h: 0.75, fontFace: BODY, color: K.ink, align: "center", margin: 0,
        fill: { color: K.panel }, isTextBox: true, objectName: `Part ${n}`, valign: "top" });
  });
}

// ======================================================================
// PART 1 · BLINK
// ======================================================================
{ // 6
  const s = content("PART 1 · BLINK", "The ESP8266 is a tiny computer with 30 pins", `
"This is the brain. It's a whole computer, smaller than a candy bar. The pins down each side are how it talks to the world: your code can switch each one on or off."

"Each pin has a name printed next to it: D0, D1, D2 and so on. Our code uses those same names, so you can match the code to the board by eye. There's also a tiny blue light on the silver chip, up near the gold zig-zag antenna. That light is our first target, and it needs no wires."

Why the code says D4: inside the board, that light is wired to the same pin as D4 (GPIO 2). Arduino also calls it LED_BUILTIN. Kids don't need to touch the D4 pin.

🔗 ANALOGY: The pins are like light switches your code can flip. Some switches turn things on; some listen for a press.

❓ ASK: "Find the tiny blue light on the silver chip." (Top corner of the chip, by the antenna. It flickers when the board starts.)

⏱️ TIME: Clock target: Part 1 runs 0:10 to 0:25. By 0:25 every board blinks. This slide: 1 minute.

🔄 TRANSITION: "Hands off your boards, eyes up here. Let's get your laptop talking to it."`, "Part 1");
  wiring(s, 1, { x: 4.5, y: 1.5, w: 8.2, h: 5.0 },
    "The ESP8266 board on the breadboard with its 30 pins labelled. The tiny blue light on the silver chip is circled: it blinks with no wires.");
  card(s, "WORD TO KNOW", [[{ text: "Pin", b: true }, { text: ": a metal leg the code can switch on or off" }]], { x: M, y: 1.8, w: 3.6, h: 2.2, fs: 20 });
  strip(s, 1);
}
{ // 7 Setup
  const s = content("PART 1 · SETUP", "Five checks get your laptop ready", `
Most kids started the install at the door with their co-pilot. This slide is the check, not the tutorial: the step-by-step screenshots are on the co-pilot card and in the handout's setup guide.

Read the five checks. "Raise a hand when you've got all five ticks."

⚠️ WATCH OUT: The esp8266 board package is a big download. If a laptop is still downloading, pair that kid with a neighbour for Project 1 and let the download finish.

⚠️ WATCH OUT: No port on Windows usually means the CH9102 driver (next slide's fix). On a Mac the port looks like /dev/cu.usbmodem….

⏱️ TIME: Up to 8 minutes, overlapping with helpers floating.

📝 TODO: Insert one annotated screenshot of the Arduino IDE with the Tools menu open, Board set to NodeMCU 1.0 (ESP-12E Module) and Port picked, the Port item outlined in orange (alt text: "Arduino IDE Tools menu with Board NodeMCU 1.0 (ESP-12E Module) and a port selected").`, "Part 1");
  steps(s, ["Arduino IDE 2.3 installed", "esp8266 boards installed", "Adafruit SSD1306 library installed",
    "Board: NodeMCU 1.0 (ESP-12E Module)", "Port: the one that appears when you plug in"], { x: M, y: 1.95, w: 5.9, h: 4.0 });
  imageFrame(s, "Arduino IDE Tools menu: Board and Port", { x: 6.8, y: 1.85, w: 5.95, h: 4.9 });
}
{ // 8 Blink code
  const s = content("PART 1 · CODE", "Change 500 to 100 and the light blinks faster", `
"Open 01_blink from the handout folder. Don't type it: it's already written. This is the whole program."

Walk it top to bottom: "setup runs once, when the board wakes up. loop runs over and over, forever. delay means wait, in milliseconds. And here's a surprise: this little light is wired backwards, so LOW turns it on and HIGH turns it off."

Point at the box: "This number is how long it waits. 500 milliseconds is half a second."

❓ ASK: "If I change 500 to 100, faster or slower?" (Faster: shorter waits.)

🔗 ANALOGY: delay is like counting "one Mississippi" before flipping the switch again.

⚠️ WATCH OUT: Kids sometimes change only one of the two delay lines. Here both read WAIT_TIME, so one change does both.

⏱️ TIME: 2 minutes.`, "Part 1");
  const cb = code(s, "blink", { x: M, y: 1.75, w: 6.2 });
  s.addText([{ text: "setup()", options: { fontFace: MONO, bold: true } }, { text: " runs once   ", options: {} },
    { text: "loop()", options: { fontFace: MONO, bold: true } }, { text: " runs forever", options: { breakLine: true } },
    { text: "LOW", options: { fontFace: MONO, bold: true } }, { text: " = on,  ", options: {} },
    { text: "HIGH", options: { fontFace: MONO, bold: true } }, { text: " = off (this light is backwards!)", options: {} }],
    { x: M, y: cb.y + cb.h + 0.4, w: 6.6, h: 0.55, fontFace: BODY, fontSize: 16, color: K.ink, margin: 0, isTextBox: true, objectName: "Key", paraSpaceAfter: 4 });
  card(s, "TRY IT", "1000 = one second. What number makes it flash like crazy?", { x: M, y: cb.y + cb.h + 0.98, w: 6.6, h: 0.62, fs: 14 });
  const wb = wiring(s, 1, { x: 7.6, y: 1.5, w: 5.3, h: 5.75 }, "The board on the breadboard. An arrow runs from LED_PIN = D4 in the code to the tiny blue light on the silver chip.");
  pinArrow(s, cb, 1, wb, "D4", "LED");
}
build(1, "Upload Blink, then make it yours", ["Plug in the board", "Open 01_blink", "Click Upload (the arrow)",
  "Wait for \"Done uploading\"", "Change 500, upload again"], "blink",
  [[{ text: "Level up: ", b: true }, { text: "pick your own speed." }], [{ text: "Boss: ", b: true }, { text: "flash your initials in Morse code." }]], `
Leave this slide up for the whole build.

🧪 LAB: Helpers walk the room checking, in order: board picked (NodeMCU 1.0 (ESP-12E Module)), port picked, "Done uploading" in the black output panel, blue light blinking.

⚠️ WATCH OUT: Upload stuck at "Connecting…": hold the FLASH button on the board until the upload starts, then let go.

⚠️ WATCH OUT: A kid stuck for more than 2 minutes: pair them with a neighbour whose board works; their laptop install may still be finishing.

❓ ASK: When most boards blink: "Who made it faster? Who made it slower? Show me." (The show-me moment: scan the room for blinking lights.)

⏱️ TIME: 8 minutes. Target: by 0:25 every board blinks.

🔄 TRANSITION: "Boards stay plugged in. Eyes up: let's make it listen to you."`,
  { stuck: "Stuck at Connecting…? Hold FLASH until it uploads." });
{ // 10 Board not showing
  const s = content("PART 1 · NOT WORKING?", "No port usually means the cable or the driver", `
Show this slide whenever a few kids have no port.

"Our boards use a chip called CH9102 to talk over USB. Macs already know it. Some Windows laptops need a small driver."

The co-pilot card has the driver link: wch-ic.com, file CH343SER.

⚠️ WATCH OUT: Some cables only charge and carry no data. If a second cable makes the port appear, the first one goes in the spares bin with a piece of tape on it.

❓ ASK: "Unplug your board. Which port disappeared from the list?" (That's the board.)

⏱️ TIME: As needed, 1–2 minutes.`, "Part 1");
  table(s, [["Problem", "Fix"], ["No port on Windows", "Install the CH343SER driver, then replug"], ["No port on any laptop", "Try another cable: some only charge"],
    ["Mac with only USB-C", "Use a USB-C adapter"], ["Which port is it?", "Unplug: the one that vanishes is the board"]],
    { x: M, y: 1.95, w: 12.1, fs: 20, rowH: 0.75 }, [4.6, 7.5]);
}

// ======================================================================
// PART 2 · BUTTON LIGHT
// ======================================================================
{ // 11
  const s = content("PART 2 · BUTTON LIGHT", "A pin can push power out or listen for a press", `
"Every gadget you own does three things: something goes in, the code decides, something comes out. In: a button. Out: a light."

"When a pin is an OUTPUT, it pushes power out, like blinking our light. When it's an INPUT, it listens."

🔗 ANALOGY: OUTPUT is talking, INPUT is listening. A pin can do one at a time, and pinMode tells it which.

❓ ASK: "A doorbell: which part is the input and which is the output?" (Button in, chime out.)

⏱️ TIME: Clock target: Part 2 runs 0:25 to 0:40. By 0:40 every white LED lights when ROLL is held. This slide: 1 minute.

🔄 TRANSITION: "Hands off your boards. Let's look inside a button."`, "Part 2");
  img(s, "concept/pins.png", { x: 1.6, y: 1.9, w: 10.1, h: 10.1 * 450 / 1040 },
    "Two panels. OUTPUT: an arrow from the pin to an LED, labelled digitalWrite. INPUT: an arrow from a button to the pin, labelled digitalRead.");
  strip(s, 2);
}
{ // 12
  const s = content("PART 2 · HOW BUTTONS WORK", "Pressing a button closes a gap in the wire", `
"A button is just a gap with a metal bridge on a spring. Not pressed: there's a gap, nothing can flow. Pressed: the bridge touches both sides and makes a path."

🔗 ANALOGY: A drawbridge. Up, nobody crosses. Down, cars drive across.

❓ ASK: "When does electricity get through?" (Only while pressed.)

⏱️ TIME: 1 minute.`, "Part 2");
  img(s, "concept/button-open-closed.png", { x: 2.15, y: 1.9, w: 9.0, h: 9.0 * 480 / 1000 },
    "Two button drawings. Not pressed: the metal bridge sits above a gap, labelled no path. Pressed: the bridge touches both contacts, labelled path.");
}
{ // 13
  const s = content("PART 2 · THE HIDDEN RESISTOR", "Pressed reads LOW: the button connects to GND", `
"The chip has a resistor hidden inside. When we write INPUT_PULLUP, we switch it on. It gently pulls the pin up to 3.3 volts, so a button that's not pressed reads HIGH."

"Press the button and the pin connects straight to ground, zero volts. So pressed reads LOW. It sounds backwards, and that's OK: just remember pressed equals LOW."

"Bonus: no extra parts. Two wires per button."

🔗 ANALOGY: A door with a spring that keeps it shut (HIGH). Push it open (pressed) and it reads the other way (LOW).

⚠️ WATCH OUT: The most common bug today is writing if (buttonState == HIGH) and wondering why the light is on when the button isn't pressed.

⏱️ TIME: 2 minutes.`, "Part 2");
  img(s, "concept/pullup.png", { x: M, y: 1.8, w: 8.6, h: 8.6 * 590 / 1040 },
    "Two panels showing the ESP8266's hidden resistor pulling D5 up to 3.3 volts. Not pressed: the pin reads HIGH. Pressed: the button connects D5 to GND and the pin reads LOW; the button path is boxed.");
  card(s, "WORD TO KNOW", [[{ text: "INPUT_PULLUP", mono: true, b: true }], [{ text: "listen, with the hidden resistor switched on" }]], { x: 9.45, y: 2.2, w: 3.3, h: 2.4, fs: 20 });
  card(s, "DO THIS", "Two wires per button. No extra parts.", { x: 9.45, y: 4.85, w: 3.3, h: 1.4, fs: 18 });
}
{ // 14 Turn and tell
  const s = content("PART 2 · TURN AND TELL", "Tell your neighbour: why does pressed read LOW?", `
👥 PAIR-SHARE: (Know → Do → Show → Explain) Turn to the person next to you. One of you explains why a pressed button reads LOW; the other says if they agree. Then swap and explain what INPUT_PULLUP does.

Listen in on two or three pairs. Expected answer: "The hidden resistor holds the pin HIGH; pressing connects it to GND, which is LOW."

❓ ASK: Cold-call one pair to share. If they say "because the button is backwards", ask "what is the button connected to?" (GND.)

⏱️ TIME: 2 minutes.`, "Part 2");
  img(s, "concept/pullup.png", { x: 2.6, y: 1.85, w: 8.1, h: 8.1 * 590 / 1040 },
    "Reminder of the hidden resistor: not pressed reads HIGH, pressed connects the pin to GND and reads LOW.");
}
{ // 15 Wiring
  const s = content("PART 2 · WIRING", "Two wires per button, two legs per LED", `
"Unplug first. Then four connections: the button from pin D5 to the blue rail, the white LED's long leg to pin D7 and its short leg to the blue rail, and one wire from a GND pin to the blue rail."

Read the diagram aloud slowly. Co-pilots read it again at the table, one row at a time.

⚠️ WATCH OUT: Our small buttons have four legs, joined in pairs inside. The button sits on one side of the breadboard with its legs in two rows, one empty row between. If the light is always on, the joined legs ended up in different rows: turn the button a quarter turn.

⚠️ WATCH OUT: LED backwards = no light, no damage. Long leg to the pin.

⏱️ TIME: 1 minute (the build slide stays up during wiring).`, "Part 2");
  wiring(s, 2, { x: M, y: 1.6, w: W - 2 * M, h: 5.7 });
}
{ // 16 Code
  const s = content("PART 2 · CODE", "If the button reads LOW, the light turns on", `
"Open 02_button_led. Read loop with me: read the button. If it's LOW, which means pressed, turn the light on. Otherwise, off."

"That's input, decide, output. Follow the red arrows: ROLL_BUTTON is D5 in the code, and there's the D5 pin on your board. WHITE_LED is D7."

❓ ASK: "What happens if we change LOW to HIGH here?" (The light is on when you're NOT pressing.) Let a fast finisher try it.

⏱️ TIME: 2 minutes.`, "Part 2");
  const cb = code(s, "button-full", { x: M, y: 1.6, w: 6.4 }, { fs: 15 });
  const wb = wiring(s, 2, { x: 7.6, y: 1.5, w: 4.3, h: 5.75 }, "Project 2 on the breadboard. Arrows run from ROLL_BUTTON = D5 to the D5 pin and from WHITE_LED = D7 to the D7 pin.");
  pinArrow(s, cb, 1, wb, "D5");
  pinArrow(s, cb, 2, wb, "D7");
  img(s, "ir/button.jpg", { x: 11.75, y: 0.2, w: 1.15, h: 1.15, contain: true }, "A push button from the kit.");
}
build(2, "Wire ROLL and make the light obey", ["Unplug the USB cable", "Wire ROLL: pin D5 to GND rail", "Wire white LED: long leg to D7",
  "Plug in and upload 02_button_led", "Hold ROLL"], "button",
  [[{ text: "Level up: ", b: true }, { text: "press once on, again off." }], [{ text: "Boss: ", b: true }, { text: "count your presses. Does one press ever count as two? Find out why!" }]], `
🧪 LAB: Helpers check: USB unplugged while wiring; one GND pin wired to the blue rail; button legs in rows 7 and 9; LED long leg in D7's row; light on only while held.

⚠️ WATCH OUT: Light stays on all the time: the button's joined legs are in different rows. Pull it out, turn it a quarter turn, push it back in.

⚠️ WATCH OUT: Boss level finishers will see the count jump by 2 or 3 per press. Reveal: that's button bounce, the metal contacts wobble for a few milliseconds after a press. Ask them why first; then tell them the fix is to wait a moment (debounce), which Project 4 does with a short wait.

Stuck more than 2 minutes: check the wiring with the co-pilot card's table, then give them a working neighbour to compare with.

⏱️ TIME: 10 minutes. Target: by 0:40 every white LED lights while ROLL is held.

🔄 TRANSITION: "Lights off, eyes up. Next we make the gadget talk with words."`,
  { stuck: "Light always on? Turn the button a quarter turn." });

// ======================================================================
// PART 3 · HELLO KIDZMASH
// ======================================================================
{ // 18 Everyday tiny screens (Chris's request)
  const s = content("PART 3 · EVERYDAY SCREENS", "You've already met an OLED screen", `
"OLED screens are everywhere. In an OLED, every pixel makes its own light, so black is truly black and the screen stays thin."

"The Arduboy is a game console the size of a credit card. Its screen is a tiny 1.3-inch, 128 by 64 OLED, and people program it in the Arduino IDE, just like you're about to do."

"The Nintendo Switch OLED model uses the same idea, just much bigger and in colour."

🔗 ANALOGY: Each OLED pixel is a tiny light bulb. Our screen has 128 × 32 = 4,096 of them.

❓ ASK: "Where else have you seen a little screen like this?" (Fitness bands, gaming keyboards, pulse oximeters at the doctor's. Many custom gaming keyboards use the exact 0.91-inch, 128×32 screen in your kit.)

⏱️ TIME: Clock target: Part 3 runs 0:40 to 1:00. By 1:00 every screen says Hello KidzMash. This slide: 1 minute.

📚 SOURCE: Arduboy: 1.3-inch 128×64 1-bit OLED, ATmega32u4 microcontroller, open platform programmed with the Arduino IDE. Wikipedia, "Arduboy", https://en.wikipedia.org/wiki/Arduboy (accessed Dec 2026).

📚 SOURCE: Nintendo Switch OLED model (2021), 7-inch OLED screen. Nintendo, https://www.nintendo.com/us/switch/oled-model/ (accessed Dec 2026).

📝 TODO: Insert an Arduboy photo (Arduboy press kit or Wikimedia Commons, check the licence; alt text "Arduboy, a credit-card-sized game console with a tiny OLED screen") and a Nintendo Switch OLED photo (Nintendo press image; alt text "Nintendo Switch OLED model").`, "Part 3");
  imageFrame(s, "Arduboy game console", { x: M, y: 1.85, w: 5.9, h: 3.6 });
  imageFrame(s, "Nintendo Switch OLED model", { x: 6.85, y: 1.85, w: 5.9, h: 3.6 });
  label(s, "Arduboy: 1.3\" OLED, made with Arduino", { x: M, y: 5.55, w: 5.9, h: 0.5, fs: 18, color: K.ink });
  label(s, "Switch OLED model: same idea, bigger", { x: 6.85, y: 5.55, w: 5.9, h: 0.5, fs: 18, color: K.ink });
  label(s, "Sources: Wikipedia \"Arduboy\"; nintendo.com", { x: M, y: 6.05, w: 6, h: 0.35, fs: 14, name: "Source" });
  strip(s, 3);
}
{ // 19 I2C
  const s = content("PART 3 · I2C", "Two wires let the board talk to the screen", `
"The screen connects with just two talking wires. SDA carries the data, the words. SCL is the clock, the beat that keeps both sides in step."

"You could hang more gadgets on the same two wires. Each one has an address, like a house number. Our screen lives at 0x3C."

🔗 ANALOGY: A street with houses. The mail carrier (the ESP8266) walks one street (two wires) and delivers by house number.

❓ ASK: "If two gadgets share the wires, how does the board know who it's talking to?" (The address.)

⏱️ TIME: 2 minutes.`, "Part 3");
  img(s, "concept/i2c.png", { x: M, y: 1.85, w: 8.3, h: 8.3 * 590 / 1000 },
    "The ESP8266 with two wires, SDA on D2 and SCL on D1, running to the OLED at address 0x3C (boxed) and to two dashed example devices not in the kit.");
  card(s, "WORD TO KNOW", [[{ text: "Address", b: true }, { text: ": a device's house number, like " }, { text: "0x3C", mono: true }]],
    { x: 9.2, y: 2.2, w: 3.55, h: 2.2, fs: 18 });
}
{ // 20 wiring
  const s = content("PART 3 · WIRING", "Four wires connect the screen", `
"Unplug first. Keep your button and white LED. Add four wires to the screen: GND to the blue rail, VCC to 3V3, SCL to D1, SDA to D2."

"Read the letters printed on your screen: some screens put the pins in a different order."

⚠️ WATCH OUT: VCC on 5V instead of 3V3, and SDA and SCL swapped, cause almost every blank screen today.

⏱️ TIME: 1 minute.`, "Part 3");
  wiring(s, 3, { x: M, y: 1.6, w: W - 2 * M, h: 5.7 });
}
{ // 21 I2C scan
  const s = content("PART 3 · CODE", "The scan lists every device that answers", `
"Before we write on the screen, we check it's there. The scan knocks on every address from 1 to 126. When endTransmission comes back 0, someone answered."

"Open the Serial Monitor at 115200 and press the RST button on the board. You should see 0x3C."

❓ ASK: "What would the scan print with the screen unplugged?" (Nothing found.)

⏱️ TIME: 2 minutes.`, "Part 3");
  code(s, "i2c-scan", { x: M, y: 1.95, w: 7.6 }, { fs: 16 });
  label(s, "Serial Monitor · 115200", { x: M, y: 5.7, w: 6, h: 0.4 });
  consoleBox(s, "Scanning I2C...\n  Found a device at 0x3C", { x: M, y: 6.1, w: 6.0, h: 0.95, fs: 16 });
}
{ // 22 Hello
  const s = content("PART 3 · CODE", "Change \"KidzMash\" and your own word appears", `
"Open 03_hello_kidzmash. Clear the screen, pick the text size, move the cursor, print. Nothing shows until display.display(): that sends it all at once."

"Change KidzMash to your name. Keep it to 10 letters at this size."

❓ ASK: "Why does nothing appear until the last line?" (The code draws in memory first, then sends the whole picture.)

🔗 ANALOGY: Like drawing a page in your notebook, then holding it up for everyone at once.

⏱️ TIME: 2 minutes.

📚 SOURCE: Screen picture is a pixel-accurate mock-up from the 03_hello_kidzmash sketch at the screen's real 128×32 size.`, "Part 3");
  code(s, "hello", { x: M, y: 1.95, w: 7.4 }, { fs: 16 });
  oled(s, "hello", { x: 8.35, y: 2.0, w: 4.4 }, "The OLED screen showing Hello on the top line and KidzMash on the bottom line.");
}
build(3, "Find the screen and say hello", ["Unplug the USB cable", "Wire the screen's four pins", "Upload 03_hello_kidzmash",
  "Open Serial Monitor at 115200", "Press RST, look for 0x3C"], "hello",
  [[{ text: "Level up: ", b: true }, { text: "your name, big and centred." }], [{ text: "Boss: ", b: true }, { text: "a scrolling banner." }]], `
🧪 LAB: Helpers check: VCC on 3V3, SDA on D2, SCL on D1, GND on the rail; Serial Monitor at 115200; scan shows 0x3C; words on the screen.

⚠️ WATCH OUT: Compile error "Adafruit_SSD1306.h: No such file": the library isn't installed. Library Manager, search Adafruit SSD1306, Install All.

Stuck more than 2 minutes: run the scan. 0x3C found but no words means the code; nothing found means the wires. Then use the next slide.

❓ ASK: Show-me moment: "Hold your board up if your screen says hello."

⏱️ TIME: 12 minutes. Target: by 1:00 every screen says Hello KidzMash.`,
  { stuck: "Blank screen? Next slide's checklist." });
{ // 24 Screen blank
  const s = content("PART 3 · NOT WORKING?", "A blank screen is almost always one of four wires", `
Work down the table with the room. "Check one wire at a time with your co-pilot."

The Serial Monitor tells you which kind of problem: "Found a device at 0x3C" means the wires are fine and it's the code or library; "Nothing found" means the wires.

⚠️ WATCH OUT: The OLED pin order differs between screen makers. Always read the letters printed on the screen, not the position.

🔄 TRANSITION: "Screens working? Let's turn this into a dice roller."

⏱️ TIME: As needed.`, "Part 3");
  table(s, [["Screen pin", "Goes to", "Common mistake"], ["VCC", "3V3", "Plugged into 5V or GND"], ["GND", "GND rail", "Rail not wired to the board's GND"],
    ["SDA", "D2", "Swapped with SCL"], ["SCL", "D1", "Swapped with SDA"]], { x: M, y: 1.95, w: 12.1, fs: 20, rowH: 0.72 }, [2.6, 3.0, 6.5]);
  card(s, "TRY IT", "Serial Monitor says 0x3C? The wires are fine: check the code.", { x: M, y: 5.8, w: 12.1, h: 0.95, fs: 18 });
}

// ======================================================================
// PART 4 · ROLL A D20
// ======================================================================
{ // 25 wiring
  const s = content("PART 4 · ROLL A D20", "One more LED shows a fumble", `
"In D&D, rolling a 20 is a critical hit and rolling a 1 is a fumble. White LED for the 20, blue LED for the 1."

"Unplug, then add the blue LED: long leg to 26, short leg to the blue rail."

⚠️ WATCH OUT: D0 is at the far end of the board from D7. Make sure white is on D7 and blue on D0, or the lights swap.

⏱️ TIME: Clock target: Part 4 runs 1:00 to 1:15. By 1:15 every board rolls 1 to 20. This slide: 1 minute.

🔄 TRANSITION: from the screen build: "Your screen can show any number. Let's make it pick one."`, "Part 4");
  wiring(s, 4, { x: M, y: 1.55, w: W - 2 * M, h: 4.95 });
  strip(s, 4);
}
{ // 26 Roll code
  const s = content("PART 4 · CODE", "random(1, SIDES + 1) picks a number from 1 to 20", `
"Open 04_roll_d20. rollDie flashes ten quick random numbers for the tumble, then picks the real one."

"random(1, 21) gives 1 up to 20. The top number is never included, which is why we write SIDES + 1."

❓ ASK: "What would random(1, 20) do?" (It could never roll a 20: no critical hits!)

⚠️ WATCH OUT: Off-by-one is the classic bug here. Let a fast finisher try it and see.

⏱️ TIME: 2 minutes.`, "Part 4");
  code(s, "roll", { x: M, y: 1.95, w: 7.4 });
  oled(s, "roll17", { x: 8.35, y: 2.0, w: 4.4 }, "The OLED screen showing D20 in the corner and a big 17.");
}
{ // 27 Crit code
  const s = content("PART 4 · CODE", "A 20 lights white and a 1 lights blue", `
"showCriticalLights checks the result. If it equals SIDES, 20, the white LED goes on. If it's 1, the blue LED goes on. Anything else, both off."

"Read the question mark like this: is result 20? Yes: HIGH. No: LOW."

❓ ASK: "How often should you see the white light?" (About 1 roll in 20.)

⏱️ TIME: 2 minutes.

📚 SOURCE: Serial line is the sketch's real print format; the number in it is a sample.`, "Part 4");
  const cp = code(s, "roll-pins", { x: M, y: 1.6, w: 5.6 }, { fs: 16 });
  code(s, "crit", { x: M, y: 1.6 + cp.h + 0.5, w: 7.0 }, { fs: 14 });
  oled(s, "roll20", { x: M, y: 4.6, w: 4.2 }, "The OLED screen showing D20 and a big 20: a critical hit.");
  consoleBox(s, "Rolled a 20", { x: M, y: 6.0, w: 4.2, h: 0.6, fs: 16 });
  const wb = wiring(s, 4, { x: 7.7, y: 1.5, w: 5.2, h: 5.75 }, "Project 4 on the breadboard. Arrows run from ROLL_BUTTON to D5, WHITE_LED to D7 and BLUE_LED to D0.");
  pinArrow(s, cp, 1, wb, "D5");
  pinArrow(s, cp, 2, wb, "D7");
  pinArrow(s, cp, 3, wb, "D0");
  img(s, "ir/led.jpg", { x: 11.75, y: 0.2, w: 1.15, h: 1.15, contain: true }, "A white and a blue LED from the kit.");
}
build(4, "Add the blue LED and roll", ["Unplug the USB cable", "Blue LED: long leg to D0", "Upload 04_roll_d20",
  "Press ROLL", "Keep rolling for a 20"], "roll",
  [[{ text: "Level up: ", b: true }, { text: "show CRITICAL! and FUMBLE." }], [{ text: "Boss: ", b: true }, { text: "hold ROLL to keep rolling." }]], `
🧪 LAB: Helpers check: blue LED long leg in D0's row; ROLL shows a number; white LED on 20 and blue on 1 (ask the kid to keep rolling until one happens).

⚠️ WATCH OUT: Lights swapped: the LEDs are on each other's pins (D7/D0).

Stuck more than 2 minutes: load the finished 04_roll_d20 again unchanged and upload; if that works, compare their edits.

❓ ASK: Show-me moment: "Shout CRITICAL when you roll a 20!"

⏱️ TIME: 10 minutes. Target: by 1:15 every board rolls.

🔄 TRANSITION: "Leave everything plugged in. Five-minute break."`,
  { stuck: "Lights swapped? White on D7, blue on D0." });
{ // 29 Break
  const s = dark("Stretch break", `
"Five minutes. Leave your board plugged in so it's ready. Stretch, get water, then come back to your seat."

Use the break to help anyone behind: load 04_roll_d20 on their board so they rejoin at Part 5.

⏱️ TIME: 5 minutes, 1:15 to 1:20.`, "Break");
  s.addText("Leave your board plugged in", { x: M, y: 3.75, w: 7.2, h: 0.7, fontFace: BODY, fontSize: 24, color: "FFFFFF",
    margin: 0, isTextBox: true, objectName: "Subtitle" });
  img(s, "oled/dragon_fly.png", { x: 8.3, y: 2.5, w: 4.5, h: 4.5 * 320 / 1088 }, "The pixel-art dragon flying in on the screen.");
}

// ======================================================================
// PART 5 · DICE BAG (random + build)
// ======================================================================
{ // 30 Predict
  const s = content("PART 5 · PREDICT!", "Can a computer roll a fair die?", `
"Computers follow instructions exactly. Same instructions, same answer, every time. So how can one roll a dice fairly?"

❓ ASK: Thumbs up: "a computer can roll fairly". Thumbs down: "it's faking it". (Most say faking it. Both are partly right: some computer random is a math trick, and the ESP8266 also has a built-in random number maker that nobody can predict. The next two slides show both.)

👥 PAIR-SHARE: (metacognition) "Tell your neighbour your guess and why. After the demo, check: what surprised you?"

⏱️ TIME: Clock target: Part 5 runs 1:20 to 1:45. By 1:45 the dragon intro plays and DIE-TYPE switches dice. This slide: 1 minute.`, "Part 5");
  oled(s, "ready", { x: 3.2, y: 2.2, w: 6.9 }, "The screen asking: Press ROLL!");
  label(s, "Thumbs up: fair.   Thumbs down: faking it.", { x: M, y: 4.6, w: 12.1, h: 0.6, fs: 24, color: K.ink, align: "center" });
  strip(s, 5);
}
{ // 31 Seed demo
  const s = content("PART 5 · ROOM DEMO", "Same seed, same numbers on every board", `
"Everybody: open 04_roll_d20. Change false to true. Upload. Roll five times and write your numbers down."

"Now compare with your neighbour." (Gasps: everyone has the same five numbers.)

"randomSeed(42) switches to a math formula. Same starting number, the seed, same formula, same answers. It only looks random."

"Now change it back to false and upload. Compare again." (Different numbers: the chip is picking its own random numbers again.)

❓ ASK: "Why did everyone get the same numbers?" (Same seed, same formula.) "Why are they different now?" (The chip picks each number, and nobody can predict it.)

⚠️ WATCH OUT: Kids who leave SEED_DEMO on get the same rolls after every restart. The troubleshooting guide covers it.

⏱️ TIME: 5 minutes. Cut line: if short on time, do it on your demo kit only and show the room your five numbers.

🛠️ PREP: Record your five seed-42 rolls during the hardware check so you can confirm the room's numbers: ☐ ____ ____ ____ ____ ____`, "Part 5");
  code(s, "seed-const", { x: M, y: 1.95, w: 6.3 });
  code(s, "seed-setup", { x: M, y: 3.2, w: 6.3 });
  table(s, [["Roll", "1", "2", "3", "4", "5"], ["You", "", "", "", "", ""], ["Neighbour", "", "", "", "", ""]],
    { x: 7.2, y: 1.95, w: 5.55, fs: 18, rowH: 0.7 }, [1.8, 0.75, 0.75, 0.75, 0.75, 0.75]);
  card(s, "WORD TO KNOW", [[{ text: "Seed", b: true }, { text: ": the starting number for a math-trick random" }]], { x: 7.2, y: 4.45, w: 5.55, h: 1.3, fs: 18 });
}
{ // 32 Minecraft seeds (Chris's request, kept light)
  const s = content("PART 5 · RANDOM IN GAMES", "A seed makes the same world every time", `
"You already know seeds from Minecraft. Type the same world seed and you get the same world, every mountain and cave. That's exactly what randomSeed(42) did to your dice."

"Your dice bag uses no seed, so the chip picks a new number on every roll."

❓ ASK: "When do you WANT the same 'random' every time?" (Sharing a cool world with a friend.) "When do you NOT want it?" (Rolling dice in a game.)

⏱️ TIME: 2 minutes. Keep it quick: the screen and the build are the stars of Part 5.

📚 SOURCE: Minecraft Wiki, "Seed (level generation)": "Setting and reusing a seed from one world generates the same world." https://minecraft.fandom.com/wiki/Seed_(level_generation)

📚 SOURCE: ESP8266 Arduino core WMath.cpp: random() uses the chip's hardware random number register (RANDOM_REG32) unless randomSeed() was called. https://github.com/esp8266/Arduino/blob/master/cores/esp8266/WMath.cpp

📝 TODO: Insert a Minecraft world screenshot (your own, from a seed you choose; alt text "A Minecraft world generated from a seed").`, "Part 5");
  imageFrame(s, "Minecraft world from a seed", { x: M, y: 1.85, w: 7.2, h: 4.0 });
  s.addText([{ text: "Same seed", options: { bold: true, breakLine: true } }, { text: "Same world, every time" }],
    { x: 8.25, y: 2.0, w: 4.5, h: 1.1, fontFace: BODY, fontSize: 22, color: K.ink, margin: 0, isTextBox: true, objectName: "Seed caption" });
  s.addText([{ text: "No seed", options: { bold: true, breakLine: true } }, { text: "The chip picks something new" }],
    { x: 8.25, y: 3.6, w: 4.5, h: 1.1, fontFace: BODY, fontSize: 22, color: K.ink, margin: 0, isTextBox: true, objectName: "No seed caption" });
  card(s, "DO THIS", "Your dice bag uses no seed, so every roll is a surprise.", { x: M, y: 6.0, w: 12.1, h: 0.8, fs: 18 });
  label(s, "Source: Minecraft Wiki \"Seed (level generation)\"", { x: M, y: 6.9, w: 12.1, h: 0.35, fs: 14, name: "Source" });
}
{ // 33 Wiring DIE-TYPE
  const s = content("PART 5 · WIRING", "A second button picks the die", `
"Last part. Unplug, then add the DIE-TYPE button: pin D6 to the blue rail, same as ROLL."

⚠️ WATCH OUT: Pin 18 is in the right-hand row, five pins above pin D5. Count from the printed labels.

⏱️ TIME: 1 minute.`, "Part 5");
  wiring(s, 5, { x: M, y: 1.6, w: W - 2 * M, h: 5.7 });
}
{ // 34 Dice bag code
  const s = content("PART 5 · CODE", "DIE-TYPE moves to the next die in the list", `
"Open 05_dice_bag. The dice bag is a list, an array: 2, 4, 6, 8, 10, 12, 20. dieIndex says which one you're on."

"Press DIE-TYPE and dieIndex goes up by one. Past the end? Back to the start."

"Then there's a second tab, dragon.h. That's the power-on dragon, already written for you. Open it: the dragon is drawn with # signs, a grid of dots. Animation is a flipbook: draw, show, erase, move a little, draw again, about 30 times a second. Two pictures, wings up and wings down, make it fly."

❓ ASK: "How would you add a D100?" (Add 100 to the list and change NUMBER_OF_DICE to 8.)

⏱️ TIME: 3 minutes.`, "Part 5");
  code(s, "dice-array", { x: M, y: 1.95, w: 7.6 }, { fs: 16 });
  code(s, "dice-type", { x: M, y: 3.05, w: 7.6 }, { fs: 16 });
  oled(s, "d4", { x: 8.6, y: 2.0, w: 4.15 }, "The screen after pressing DIE-TYPE: D4, press ROLL.");
  oled(s, "dragon_fire", { x: 8.6, y: 3.6, w: 4.15 }, "The dragon breathing fire across the screen to reveal KidzMash D20.");
  label(s, "dragon.h draws the dragon", { x: 8.6, y: 4.95, w: 4.15, h: 0.45, fs: 16, color: K.ink });
}
build(5, "Add DIE-TYPE and finish your dice bag", ["Unplug the USB cable", "Wire DIE-TYPE: pin D6 to GND rail",
  "Upload 05_dice_bag", "Watch the dragon", "Pick a die, then ROLL"], "dice-bag",
  [[{ text: "Level up: ", b: true }, { text: "fire reveals every roll." }], [{ text: "Boss: ", b: true }, { text: "draw your own sprite, or test fairness." }]], `
🧪 LAB: Helpers check: DIE-TYPE on D6 and the rail; dragon plays at power-on; DIE-TYPE cycles D2 to D20; ROLL respects the die; white LED on the highest number, blue on a 1.

⚠️ WATCH OUT: Compile error about dragon.h: the kid opened only the .ino file outside its folder. Open the whole 05_dice_bag folder so both tabs show.

⚠️ WATCH OUT: Cut line: if time is short, the core is just D6 and D20 working; tiers become take-home quests.

Stuck more than 2 minutes: re-download 05_dice_bag and upload it unchanged.

❓ ASK: Show-me moment: "Hold up your board when the dragon breathes fire."

⏱️ TIME: 10 minutes. Target: by 1:45 every dragon flies.`,
  { stuck: "No dragon? Open the whole 05_dice_bag folder." });
{ // 36 Dice duel
  const s = content("SHOW · DICE DUEL", "Roll off against your partner, then show your upgrade", `
👥 PAIR-SHARE: (Show → Explain) Partners face off: both pick D20 and roll three times; highest total wins. Then each shows one thing they changed or added today and explains how they did it.

❓ ASK: Ask two or three volunteers to demo a tier feature to the room: a custom sprite, a fire reveal, a toggle.

⏱️ TIME: 5 minutes, 1:45 to 1:50.`, "Show");
  steps(s, ["Both pick D20", "Roll three times each", "Add up: highest total wins", "Show your partner one upgrade",
    "Explain how you built it"], { x: M, y: 1.95, w: 6.2, h: 4.2, fs: 22 });
  oled(s, "roll17", { x: 7.3, y: 2.0, w: 5.45 }, "One player's screen: D20, 17.");
  oled(s, "roll20", { x: 7.3, y: 3.9, w: 5.45 }, "The other player's screen: D20, 20.");
}
{ // 37 Look what you built + reflection
  const s = content("LOOK WHAT YOU BUILT", "You built a gadget that senses, decides and shows", `
Read the list in a proud voice: "Look at everything you did today."

👥 PAIR-SHARE: (metacognition) Reflection card or show of hands: "What was hardest, and what did you do when you got stuck?" Listen for "I checked the wires", "I used the checklist", "I asked my neighbour": praise the strategy, not just the result.

❓ ASK: Fist-to-five again: "How sure are you now that you could build a gadget that reacts to a button?" Compare with the start. Then: "What would you build next?" Take three answers.

Thank the parents and co-pilots, the KidzMash organisers and volunteers.

⏱️ TIME: 4 minutes.`, "Wrap");
  bullets(s, ["You made a computer blink", "You read a button with a hidden resistor", "You talked to a screen over two wires",
    "You drew a dragon on your own screen", "You fixed your own bugs"], { x: M, y: 1.95, w: 7.0, h: 3.6, fs: 22 });
  oled(s, "dragon_title", { x: 7.9, y: 2.0, w: 4.85 }, "The finished dice bag's screen: dragon and KidzMash D20.");
  questTag(s, "Quest complete!");
  card(s, "BIG IDEA", "Gadgets aren't magic. You can build them.", { x: M, y: 5.75, w: 12.1, h: 1.1, fs: 24 });
}
{ // 38 Take it home
  const s = content("TAKE IT HOME", "The kit is yours: keep building", `
"Everything we did today is on the handout page: setup for your home computer, every sketch, the wiring and these quests."

"Your kit goes home with you. Start with advantage and disadvantage: roll two D20s and keep the higher or the lower one."

Unplug and pack: "Board, screen and wires can stay on the breadboard. Unplug the cable and put it all back in the bag."

⏱️ TIME: 2 minutes, then pack up by 2:00.

📝 TODO: Add where parents can buy the parts and the rough kit cost (from your bill of materials), or say "ask Chris" here. The handout's hardware checklist lists every part.`, "Wrap");
  table(s, [["Quest", "Build"], ["Core", "Advantage: roll 2 D20s, keep the higher"], ["Level up", "Add a D100 to the dice bag"],
    ["Boss level", "Roll history and average on screen"]], { x: M, y: 1.95, w: 8.0, fs: 20, rowH: 0.8 }, [2.2, 5.8]);
  s.addText(LINK, { x: M, y: 5.5, w: 8.0, h: 0.5, fontFace: MONO, fontSize: 16, color: K.muted, margin: 0, isTextBox: true,
    objectName: "Handout link", hyperlink: { url: "https://" + LINK } });
  card(s, "DO THIS", "Ask your gadget a new question: what will you control next?", { x: 9.0, y: 1.95, w: 3.75, h: 3.1, fs: 20 });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
