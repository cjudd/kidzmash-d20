# Workshop build files (private)

- Approved brief + outline: https://claude.ai/artifact/WAd9Xx9N5FQc2SZKRVdpCW (approved Dec 12 2026)
- `snippets.json` → `code-manifest.md`: code quoted on slides (code-generator, arduino-platformio profile)
- `hardware-checklist.md`: run on a real kit before the event
- `KidzMash-D20-Roll-for-Initiative.pptx`: the deck (38 slides)
- `deck/build-deck.js`: rebuild the deck
  `NODE_PATH=<dir with pptxgenjs> node deck/build-deck.js <pptx-skill-dir> deck/assets out.pptx`
  then `python3 deck/mark-decorative.py out.pptx final.pptx`
- `deck/concept_diagrams.py`: button, pull-up, pins and I2C diagrams
- Wiring diagrams come from the handout repo: `python3 tools/make_wiring.py --slides deck/assets/wiring-big` (writes SVG + pin-map JSON; render PNGs at 2x)
- OLED pictures are pixel-accurate renders of the real sketches, made with a host-side mock of the
  Adafruit SSD1306 API (not committed).
