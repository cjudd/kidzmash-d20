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
- Kids install Arduino IDE + ESP8266 board package + libraries on site; venue Wi-Fi is fine. Installs start at the door, overlapping the hook
- Randomness: ESP8266 hardware random register (`random()` without `randomSeed()`)
- Kits go home with each learner: handout repo needs a home-setup guide and take-home challenges
- Learner tool: Arduino IDE 2.3.x (latest) with board package esp8266 by ESP8266 Community, writing `.ino` sketches
- Speaker authoring: PlatformIO in VS Code (same sketches)
- Handout repo: https://github.com/cjudd/kidzmash-d20-workshop (public; Arduino sketches + PlatformIO project + markdown instructions with a generated web page)
- Handout local path: `../kidzmash-d20-workshop`
- Code profile: arduino-platformio (code-generator skill)
- Model deck: infrared.pptx (KidzMash 2026, speaker's favourite)

## Hardware
Every outcome, build and sketch uses only this kit.

- Board: ESP8266 NodeMCU, 30 pins (15 per side; "ESP8266" on the metal can; confirmed by Chris 2026-12-13), 1 per learner
  - PlatformIO: `platform = espressif8266`, `board = nodemcuv2`, `framework = arduino`
  - Arduino IDE: add `https://arduino.esp8266.com/stable/package_esp8266com_index.json` to Additional boards manager URLs, install "esp8266 by ESP8266 Community", board "NodeMCU 1.0 (ESP-12E Module)"
  - Logic level 3.3 V; on-board LED on D4 (GPIO 2), active LOW (LOW = on). Buttons: FLASH (GPIO 0) and RST
  - Code uses the D labels printed on the board (`D5`, `D7`…), not GPIO numbers
  - USB-serial chip: WCH CH9102 (USB VID 0x1a86, PID 0x55d4; confirmed from Chris's Mac). macOS: built-in driver, port shows as `/dev/cu.usbmodem…`. Windows: usually auto-installs, otherwise WCH CH343SER driver; put the link in the pre-event email
  - Pin rules: nothing on D3, D4, D8 (boot pins); D0 (GPIO 16) has no pull-up, so it drives an LED, never a button
- Parts (per learner):
  - 0.91" OLED, SSD1306, 128×32, I2C address `0x3C` (first sketch runs an I2C scan to verify): SDA → D2, SCL → D1, VCC → 3V3, GND → GND
  - Push buttons ×2: ROLL on D5, DIE-TYPE on D6. Each pin → button → GND, `INPUT_PULLUP` (pressed reads `LOW`). No free pull-up pin for a third button
  - LEDs: white and blue, no resistors (Chris's practice; ~3 V forward voltage on 3.3 V GPIO is self-limiting). White = highest roll ("critical hit") on D7, blue = a 1 on D0. LED anode (long leg) → pin, cathode → GND. Safety slide: never do this with red/green LEDs or on a 5 V board; use 220–330 Ω there
  - Randomness: esp8266 core `random()` reads the hardware register RANDOM_REG32 unless `randomSeed()` was called (then srand/rand); no extra setup call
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
