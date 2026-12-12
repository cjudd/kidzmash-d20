# KidzMash · Roll for Initiative: Build Your Own Digital D20

Workshop-design workspace. Private: never copy these files into the handout repo.

## Defaults
- Context: kids workshop (slide-generator `contexts/kids-workshop.md`; live, hands-on)
- Event: KidzMash, Friday Jan 15 2027, 9:30 AM
- Title: Roll for Initiative: Build Your Own Digital D20
- Sessionize summary: build and program an electronic dice roller (D4 to D20; workshop builds D2 to D20) with a microcontroller, OLED display and buttons; how code meets hardware, how buttons and displays work, how computers make random numbers. No prerequisites.
- Speaker: Christopher Judd
- Audience: kids and teens, first-time makers, ages 10–18 (confirmed); slides at ~5th-grade reading level; Dreyfus: novice. Wide range: every lab has 3 tiers (core / level up / boss level)
- Length: 120 minutes wall clock, labs counted
- Seats: 20 kits (1 per learner)
- Learner computers: bring your own Windows or Mac laptop (listing says so). Chromebooks unsupported: Chris brings 2 loaners; beyond that, pair learners
- Parents required in the room, non-technical: each gets a printed co-pilot card (install, read wiring aloud, troubleshooting list)
- Kids install Arduino IDE + ESP32 package + libraries on site; venue Wi-Fi is fine. Installs start at the door, overlapping the hook
- Randomness: ESP32 hardware RNG (`random()` without `randomSeed()`); enable the entropy source at startup since Wi-Fi is off
- Kits go home with each learner: handout repo needs a home-setup guide and take-home challenges
- Learner tool: Arduino IDE 2.3.x (latest) with board package esp32 by Espressif 3.x, writing `.ino` sketches
- Speaker authoring: PlatformIO in VS Code (same sketches)
- Handout repo: https://github.com/cjudd/kidzmash-d20-workshop (public; Arduino sketches + PlatformIO project + markdown instructions with a generated web page)
- Handout local path: `../kidzmash-d20-workshop`
- Code profile: arduino-platformio (code-generator skill)
- Model deck: infrared.pptx (KidzMash 2026, speaker's favourite)

## Hardware
Every outcome, build and sketch uses only this kit.

- Board: NodeMCU ESP32 (NodeMCU-32S), 1 per learner
  - PlatformIO: `platform = espressif32`, `board = nodemcu-32s`, `framework = arduino`
  - Arduino IDE: board package "esp32 by Espressif", board "NodeMCU-32S"
  - Logic level 3.3 V; on-board LED on GPIO 2
  - USB-serial chip: WCH CH9102 (USB VID 0x1a86, PID 0x55d4; confirmed from Chris's Mac). macOS: built-in driver, port shows as `/dev/cu.usbmodem…`. Windows: usually auto-installs, otherwise WCH CH343SER driver; put the link in the pre-event email
  - Pin rules: no buttons on GPIO 0, 2, 12 (boot pins); 34–39 are input-only with no pull-ups
- Parts (per learner):
  - 0.91" OLED, SSD1306, 128×32, I2C address `0x3C` (first sketch runs an I2C scan to verify): SDA → GPIO 21, SCL → GPIO 22, VCC → 3V3, GND → GND
  - Push buttons ×2 (minimum): ROLL on GPIO 4, DIE-TYPE on GPIO 18 (GPIO 19 reserved for an optional third). Each GPIO → button → GND, `INPUT_PULLUP` (pressed reads `LOW`). Avoid GPIO 5 (strapping pin)
  - LEDs: white and blue, no resistors (Chris's practice; ~3 V forward voltage on 3.3 V GPIO is self-limiting). White = natural-20 "critical hit" on GPIO 25, blue = natural-1 on GPIO 26. LED anode (long leg) → GPIO, cathode → GND. Safety slide: never do this with red/green LEDs or on a 5 V board; use 220–330 Ω there
  - Half-size (400-point) breadboard and jumper wires (Chris test-fitting the board)
  - Micro-USB to USB-A cable (USB-C laptops need an adapter)
  - Nothing else in the kit
- Libraries: Adafruit SSD1306 (`adafruit/Adafruit SSD1306`) and Adafruit GFX (`adafruit/Adafruit GFX Library`); same names in the Arduino IDE Library Manager
- Serial: 115200 baud

## How to work here
- Brief → outline (one review, pedagogy plan + slide list together) → code-generator writes the sketches, wiring tables and hardware checklist → slide-generator builds the deck
- Skills (from the expert-presenter plugin): pedagogy → slide-generator (+ code-generator) → personal-presentation-style
- `pio run` can't run in a cloud session: Claude gives the local verify commands
- Ask questions one at a time
- Target: outline approved by Dec 23 2026
