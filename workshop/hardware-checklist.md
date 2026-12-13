# Hardware checklist (speaker, private)

Run on one real kit before Jan 15 2027. Claude couldn't run a board; every sketch compiled
only against mock headers in the cloud. Photograph each working build for slides 2, 3 and 5.

First: `pio run` in the handout repo (all five environments build), then
`python3 <expert-presenter>/skills/code-generator/scripts/manifest.py workshop/snippets.json`
to add the flash/RAM build section to `code-manifest.md`.

☐ 01_blink: no wiring (on-board LED, GPIO 2). Upload. Expect: The blue light on the board blinks on and off every half second.
☐ 02_button_led: ROLL GPIO 4 → button → GND rail; white LED long leg GPIO 25, short leg GND rail; board GND → rail. Upload. Expect: The white LED is on only while you hold ROLL.
☐ 03_hello_kidzmash: add OLED VCC → 3V3, GND → rail, SDA → 21, SCL → 22. Upload, Serial Monitor 115200, press EN. Expect: The Serial Monitor shows 0x3C and the screen says Hello KidzMash.
☐ 04_roll_d20: add blue LED long leg GPIO 26, short leg rail. Upload. Expect: Press ROLL: a number from 1 to 20 appears. White LED on a 20, blue on a 1.
☐ 04_roll_d20 seed demo: set SEED_DEMO = true, upload, roll 5 times, record: ___ ___ ___ ___ ___ (copy into slide 31's PREP note). Reset to false.
☐ 05_dice_bag: add DIE-TYPE GPIO 18 → button → rail. Upload. Expect: The dragon reveals KidzMash D20. DIE-TYPE picks D2 to D20 and ROLL rolls it.
☐ LED brightness with no resistor looks right on GPIO 25/26 (not dim, not hot).
☐ Test-fit: NodeMCU-32S on the half-size breadboard leaves a free hole beside each pin row.
☐ Windows laptop without the CH343SER driver: does the port appear on its own?
