# Lab Buddy: electronics plan

2026-12-22 · First pass at the electronics of the Lab Buddy device, derived from the hardware sheet in
[`product-brief.md`](product-brief.md). Nothing here has been built or measured. Every number is a target from the
brief, an estimate, or a figure from a public source; each table says which. This is a plan to choose a processor and
build a bench prototype, not a design ready for a circuit board.

## Summary

| Finding | Consequence |
| --- | --- |
| No single wearable chip found meets every line of the sheet. Qualcomm's Snapdragon W5+ Gen 1 has 802.11n Wi-Fi, not Wi-Fi 6 | Wi-Fi 6 needs a separate radio module, which favours a general-purpose processor |
| NXP's i.MX 93 with an NXP Wi-Fi 6 module covers the sheet on paper and can be bought in single units | Chosen for the prototype on 2026-12-22 (see the [decision log](decisions.md)) |
| A development board with that processor, 2 GB RAM, 32 GB storage and the Wi-Fi 6 radio sells for $74 to $102 | The main risks can be measured on a bench before any custom board exists |
| A 1.8 in round display does not fit a 45 mm housing: a 1.75 in panel is about 46 mm wide on its own | Decided 2026-12-22: the housing is 52 mm, with a 1.75 in display |
| Round panels found on sale are rated 350 to 700 nits, not 1000 | 1000 nits needs a custom or supplier-confirmed panel |
| The 15 mW idle figure only works if the processor sleeps between presses | Sleep power and wake time are the first things to measure |
| Parts cost estimate: $105 to $212 per device with dock, at about 1000 units | Against the $250 to $350 price estimate; tooling and certification not included |

## The sheet against available parts

"Checked" means checked against a public source on 2026-12-22 (listed at the end). "Recalled" means from general
knowledge of the part class and still to be confirmed in a datasheet.

| Sheet line | Finding | Basis | Status |
| --- | --- | --- | --- |
| Round, 52 mm across (was 45 mm) | Housing model: 1.8 mm side wall, 48.4 mm cavity, 44 mm board | Modelled | OK |
| 1.75 in round AMOLED (was 1.8 in) | Panel: active area 43.76 mm, module 45.93 x 46.35 mm. In the housing model the lens glue seat beside the display's flex tail is 0.9 mm wide at 52 mm (0.4 mm at 51 mm). The 1.43 in alternative (module 39.15 x 39.23 mm) was not chosen | Panel checked; seat modelled | OK at 52 mm |
| PIN keypad, 3 x 4, keys about 9 mm (was 10 mm) | Largest key pitch on the 1.75 in display: 8.8 mm in a 3 x 4 grid, 9.5 mm with 1 to 9 and a centred 0 | Calculated | OK |
| At least 1000 nits | Listings for round 466 x 466 panels: 350 to 700 nits | Checked | **Not found off the shelf** |
| Touch through nitrile gloves | Depends on touch controller tuning; ask the panel supplier | Recalled | Unverified |
| Chip with a neural processing unit, 2 GB RAM | i.MX 93: two Cortex-A55 at 1.7 GHz, a Cortex-M33 and an Ethos-U65 unit; modules list up to 2 GB | Checked | OK |
| On-device speech to text | No longer claimed: taken out of the brief on 2026-12-22 (see the [decision log](decisions.md)). For reference, NXP publishes speech-to-text results for the i.MX 93 on its two processor cores; an NXP employee states the neural unit is not used for it | Checked | Not required |
| 32 GB encrypted storage | Standard eMMC part; the FRDM board carries 32 GB | Checked | OK |
| Wi-Fi 6, WPA2/WPA3-Enterprise | Murata Type 2EL module (NXP IW612): Wi-Fi 6, 8.8 x 7.7 x 1.3 mm. Enterprise login is handled by software on the processor | Size checked; login recalled | Test on eduroam |
| Bluetooth 5.3, LE Audio earbuds | The same module lists Bluetooth 5.3 or 5.4 depending on the source; LE Audio support not confirmed | Checked | Unverified |
| About 600 mAh | Round cells 35 mm across and 5 to 6 mm thick are listed at 480 to 630 mAh. A common rectangular 600 mAh cell (35 x 25 x 6 mm, 43 mm diagonal) also fits the 48.4 mm cavity | Checked | OK |
| 14 mm thick | Stack estimate below comes to 13.5 mm before the speaker, the vibration motor and the clip | Estimate | **Very tight** |
| Idle with Wi-Fi 15 mW | The i.MX 93 awake and idle is reported at about 174 mW for chip and memory (a forum summary of NXP's measurement note). Sleep figures were not found | Checked, secondary source | **Must sleep; measure** |

## Processor options

| | A: Qualcomm Snapdragon W5+ | B: NXP i.MX 93 | C: NXP i.MX 8M Plus | D: Microcontroller with a neural unit |
| --- | --- | --- | --- | --- |
| Example | W5+ Gen 1 (SW5100) | MIMX93, 11 x 11 mm | MIMX8ML | Alif Ensemble E8 |
| Processor | 4 x Cortex-A53 at 1.7 GHz, 4 nm, plus an always-on Cortex-M55 chip | 2 x Cortex-A55 at 1.7 GHz, Cortex-M33, Ethos-U65 | 4 x Cortex-A53, 2.3 TOPS neural unit (recalled) | Cortex-M55 with Ethos-U85 |
| 2 GB RAM, 32 GB storage | Yes (recalled) | Yes | Yes | No |
| Wi-Fi 6 | No: 802.11n on Gen 1. Gen 2 is "dual-band"; standard not confirmed | Yes, with the IW612 module | Yes, with a module | Separate radio |
| Power when idle | Best: built for watches | Sleep needed; unmeasured | Higher than B (recalled) | Lowest |
| On-device speech to text (no longer required) | Likely (recalled) | Published by NXP on the processor cores; speed unverified | Likely, with headroom | Arm's own demo transcribed "this is a speech test" as "this is a inch testif" |
| Buying 10 to 100 | Through Qualcomm-licensed design houses or module vendors | Distributors; open datasheets | Distributors; many modules | Distributors |
| Software | Android or Wear OS (recalled) | Linux | Linux | Bare metal or a small real-time system |
| Fit to the sheet | Misses Wi-Fi 6 | Meets it on paper | Meets it; battery life at risk | Misses RAM |

**Decided 2026-12-22: route B for the bench prototype and the first custom board**, with route C as the fallback if
the i.MX 93 proves short of computing power, and route A kept as the benchmark for battery life if the product goes to volume. Reasons:
every part can be bought now, the processor and the radio come from one vendor with shared software, and a $74 to $102
board already combines them. The cost of B is power: it depends on a sleep state that has not been measured. The
decision is in [`decisions.md`](decisions.md).

On-device speech to text was taken out of the brief later the same day. That removes one reason for a Linux-class
processor. The sheet still asks for 2 GB RAM and a neural processing unit, so route B stands; if those two lines were
relaxed, route D would deserve a second look for its lower power.

## Architecture (route B)

```mermaid
flowchart LR
  subgraph PWR["Power"]
    DOCK["Dock pogo pins<br/>5 V"] --> PROT["Input protection"] --> CHG["Charger and power path"]
    BAT["Round cell<br/>about 600 mAh"] <--> CHG
    CHG --> PMIC["Power management IC"]
    GAUGE["Fuel gauge"] --- BAT
  end
  subgraph CPU["Compute"]
    SOC["i.MX 93<br/>2 x A55 + M33 + neural unit"]
    RAM["2 GB LPDDR4"] --- SOC
    EMMC["32 GB eMMC"] --- SOC
    SE["Secure element"] --- SOC
  end
  PMIC --> SOC
  SOC -- "MIPI-DSI + I2C" --> DISP["Round AMOLED<br/>with touch"]
  SOC -- "SDIO + UART" --> RADIO["Wi-Fi 6 + Bluetooth module"]
  RADIO --- ANT["Antenna"]
  MICS["3 x PDM microphone"] -- "PDM" --> SOC
  SOC -- "I2S" --> AMP["Speaker amplifier"] --> SPK["Speaker"]
  SOC -- "I2C" --> HAP["Haptic driver"] --> LRA["Vibration motor"]
  BTN["Talk button<br/>Busy button"] --> SOC
  HALL["Dock sensor"] --> SOC
```

**How it stays under the idle budget.** Between presses the two main cores sleep with memory held. Four things stay
alive: the display showing its dimmed image from its own frame memory, the radio module holding its Wi-Fi link, the
buttons, and the clock. A press, a nudge arriving over Wi-Fi, a timer or docking wakes the main cores. The small
Cortex-M33 core can start recording from the microphones at the moment of the press, so the first word is kept while
the main cores wake.

| Wake behaviour | Proposed target |
| --- | --- |
| Press to first recorded audio sample | 50 ms or less |
| Press to screen responding | 500 ms or less |
| Locked and undocked overnight | 2 mW or less (the brief's budget covers a 10-hour day only; 14 more hours at idle would add about 320 mWh) |

## Subsystems and candidate parts

Candidates name a part class to start from, not a final choice.

| Subsystem | Candidate | Notes | Basis |
| --- | --- | --- | --- |
| Processor | NXP i.MX 93, 11 x 11 mm package | A 9 x 9 mm package exists with fewer pins and slower memory | Checked |
| Power management | NXP PCA9451A class | The reference part for this processor | Recalled |
| RAM | 2 GB LPDDR4 or LPDDR4X | About 10 x 14.5 mm | Recalled |
| Storage | 32 GB eMMC 5.1 | About 11.5 x 13 mm; a combined RAM and storage package would save about 150 mm² | Recalled |
| Security | Secure element (NXP EdgeLock SE05x class) plus the processor's secure boot | Device identity, entry signing, key wipe after 10 wrong PINs | Recalled |
| Radio | Murata Type 2EL (NXP IW612) | Pre-certified module, 8.8 x 7.7 x 1.3 mm; includes an unused 802.15.4 radio | Checked |
| Display | Round AMOLED, 1.75 in, 466 x 466, MIPI-DSI, CO5300-class driver, on-cell touch | 700 nits as listed; brightness is an open decision | Checked |
| Microphones | 3 x PDM MEMS, signal-to-noise 65 dB or better, behind membrane vents | Spacing limited to about 35 mm by the housing | Recalled |
| Speaker | Micro speaker with an I2S class-D amplifier | Needs its own sealed vent and about 3 mm of height | Recalled |
| Haptics | Linear resonant actuator, 8 mm class, with a driver (TI DRV2605L class) | Now and Soon patterns stored in the driver | Recalled |
| Battery | Round lithium polymer, 35 mm x 6 mm, with protection circuit | Listed at up to 630 mAh | Checked |
| Charging | Switch-mode single-cell charger with power path; fuel gauge | A linear charger would put about 0.36 W of heat into a sealed housing at 300 mA | Calculated |
| Dock contacts | 4 pogo pins: 5 V, ground, USB data pair | Device pins are never powered outward; the dock enables 5 V only after it senses the device | Proposal |
| Controls | Talk button, busy button, dock sensor (magnet and hall switch) | Sealed switches | Proposal |

Not in the brief and left out: a motion sensor. It would allow wake on pick-up and drop logging; see open decisions.

## Interfaces on the processor

| Interface | Goes to | Basis |
| --- | --- | --- |
| LPDDR4 bus | RAM | Checked |
| SD/eMMC port 1, 8-bit | eMMC storage | Recalled |
| SD/eMMC port 2, SDIO | Wi-Fi | Checked (module side) |
| UART | Bluetooth | Checked (module side) |
| MIPI-DSI, up to 4 lanes | Display | Recalled |
| I2C bus 1 | Touch controller | Recalled |
| I2C bus 2 | Secure element, haptic driver, charger, fuel gauge | Recalled |
| PDM microphone input, 2 data lines | 3 microphones | Recalled |
| I2S | Speaker amplifier | Recalled |
| USB 2.0 | Dock pogo pins, for setup and factory programming | Recalled |
| General-purpose pins | 2 buttons, dock sensor, wake lines from radio, touch, charger and gauge | Proposal |
| Debug UART and JTAG | Test pads under the back cover | Proposal |

## Power

```mermaid
flowchart LR
  IN["Dock 5 V"] --> CHG["Charger and power path"]
  BAT["Cell 3.0 to 4.4 V"] <--> CHG
  CHG --> SYS["System rail"]
  SYS --> PMIC["Power management IC"]
  PMIC --> R1["About 0.8 V: processor core"]
  PMIC --> R2["1.1 V and 1.8 V: RAM"]
  PMIC --> R3["1.8 V and 3.3 V: logic, storage, radio, microphones"]
  SYS --> BIAS["AMOLED bias supply"] --> R4["Positive and negative panel rails"]
  SYS --> AMP["Speaker amplifier"]
  SYS --> HAP["Haptic driver"]
```

Rail voltages are typical for these part classes (recalled) and to be taken from the datasheets.

**The brief's budget and how far it can slip.** The brief estimates 880 mWh for a 10-hour day (8 mW screen, 15 mW
idle, 600 mW for 1 hour of talking, 50 mWh of nudges) against a 2.31 Wh cell. The table assumes 80% of the cell is
usable after ageing, cold and converter losses (an assumption). The brief's target is at least 1.5 days.

| Idle power | Talking power | Energy per day | Days per charge |
| --- | --- | --- | --- |
| 15 mW (brief) | 600 mW (brief) | 880 mWh | 2.1 |
| 40 mW | 600 mW | 1130 mWh | 1.6 |
| 60 mW | 600 mW | 1330 mWh | 1.4 |
| 15 mW | 800 mW | 1080 mWh | 1.7 |
| 15 mW | 1000 mW | 1280 mWh | 1.4 |
| 40 mW | 1000 mW | 1530 mWh | 1.2 |

Taken one at a time, idle may rise to about 50 mW, or talking to about 950 mW, before the 1.5-day target is lost. If the processor stayed
awake all day at the reported 174 mW, idle alone would take 1740 mWh.

## Fit

| Check | Figure | Basis |
| --- | --- | --- |
| Housing volume, 52 mm x 14 mm | 29.7 cm³ | Calculated |
| Board area, 44 mm round, one side | 1521 mm² | Calculated |
| Five largest parts (processor, RAM, storage, power IC, radio) | 532 mm², 35% of one side | Calculated from recalled package sizes |
| Board type | 8 to 10 layers with microvias, parts on both sides | Estimate |
| Thickness stack: lens 1.0, adhesive 0.15, panel 0.8, gap 0.3, board with parts 3.3, cell with swell room 6.4, back wall 1.5 | 13.5 mm of 14 mm | Estimate |

The stack has no layer for the speaker and the vibration motor (each about 3 mm tall). The housing model places them
beside a 35 mm cell pushed to the top of the 48.4 mm cavity, and comes to 46.1 g with all parts, against the 45 g target.
A lanyard ear on the rim makes the device 57.25 mm tall overall.
The model is the Claude artifact "Lab Buddy: housing model"; it is a concept, unbuilt, with printing, mould draft,
drop and sealing unchecked.

## Cost estimate

Unit prices are recalled typical prices at about 1000 units, not quotes; the line items are in
[`electronics/bom-estimate.csv`](electronics/bom-estimate.csv). Memory prices in particular move quickly.

| Subsystem | Low | High |
| --- | --- | --- |
| Compute (processor, power IC, RAM, storage, secure element) | $29.50 | $61.00 |
| Radio | $8.50 | $14.50 |
| Display | $20.30 | $40.50 |
| Audio | $5.90 | $12.70 |
| Haptics | $2.00 | $4.00 |
| Power (cell, charger, gauge, protection) | $6.00 | $12.50 |
| Buttons, sensor, contacts, lanyard eyelet | $2.00 | $5.00 |
| Board, small parts, assembly and test | $15.00 | $31.00 |
| Housing | $6.00 | $12.00 |
| **Device** | **$95.20** | **$193.20** |
| Dock | $8.00 | $15.00 |
| Packaging and cable | $2.00 | $4.00 |
| **Total** | **$105.20** | **$212.20** |

At the midpoints, parts are about half of the brief's price estimate ($159 against $300). Not estimated: moulding
tools, radio and safety certification, battery transport testing, and engineering time.

## Prototype path

| Step | What is built | What it measures or proves |
| --- | --- | --- |
| P0: bench ([schematic and wiring](../hardware/bench-p0/README.md)) | NXP FRDM i.MX 93 board ($74 to $102), 3 microphones, speaker, vibration motor and 2 buttons, wired on a bench; a 7 in display the board already supports stands in for the round AMOLED | Sleep power and wake time; talking power; noise and echo cancelling on the three microphones; login to eduroam; LE Audio with earbuds |
| P1: first custom board | Processor, RAM, storage and radio on a round board in the chosen size, with the round AMOLED | Fit, heat while charging, antenna performance inside the housing, microphone array in a real fume hood, glove touch |
| P2: pilot units | P1 revised, in moulded housings with the dock | The brief's pilot: 3 to 5 researchers over 4 to 6 weeks |

P0 needs no custom circuit board and answers the question the whole plan rests on: whether sleep power fits the
budget. P1 needs an electronics engineer or a design house for
the memory routing and the antenna.

## Open decisions

| Decision | Options | Recommendation |
| --- | --- | --- |
| Display brightness | Accept 700 nits, or ask suppliers for a 1000-nit panel | Ask two suppliers before deciding |
| Data on the dock pins | Power only, or power plus USB | Power plus USB, for setup and factory programming |
| Motion sensor | Leave out as in the brief, or add one | Leave out until a feature needs it |
| How the dock holds the device | The brief's dock has magnetic pogo pins, and the device no longer carries a magnet: a steel disc in the device with magnets in the dock, or a shaped cradle | Shaped cradle, so no steel sits near the dock contacts |

Decided so far, in the [decision log](decisions.md): the i.MX 93 route, a housing of 52 mm with a 1.75 in
display, and no magnetic mount. The brightness decision would change the hardware sheet. The housing model weighs 46.1 g with all parts, against the
45 g target.

## Housing model: review findings

A review of the housing model on 2026-12-22 measured and calculated the points below. All figures are estimates from
a concept model; nothing has been built or tested.

| Finding | Figure at review | State in the model |
| --- | --- | --- |
| Magnets in the back sit against the chest | Field of at least 1 mT out to about 33 mm (calculated) | Magnets and mount foot removed; lanyard ear added; a 0.8 mm guard wall stands around the dock contacts |
| The cell has no pocket and little clearance | Gaps to the cell: speaker 0.20 mm, talk switch 0.40 mm, case rim 0.98 mm, vibration motor 1.15 mm | Locating ribs on the back cover with a bay for the cell's tab and leads. Gaps now: speaker 1.42 mm, talk switch 0.89 mm, case rim 1.48 mm, vibration motor 1.88 mm. Sized for a guessed cell: the supplier's drawing comes first |
| The board is held at one side and sits over the cell | Board parts 0.6 mm above the cell; free edge moves about 2 mm in a 1.5 m drop (hand estimate) | Three rests on the back cover stop the board 0.1 mm behind its back face; a 0.25 mm polyimide shield covers the cell; brass inserts for the board screws. By hand estimate the board still moves about 0.2 mm in that drop, against 0.35 mm of room over the shield |
| Board screws | 1.2 mm of thread in plastic | Still 1.2 mm, now in brass: the display leaves room for an insert only 1.6 mm long |
| Dock contacts | Rigid pins 1.5 mm apart, stopping 0.2 mm short of the board pads | Open: sprung contacts; pins dead when off the dock |
| Plastic | No flame rating given | Open: a V-0 grade; printed nylon housings with a live cell for bench use only |
| Not drawn | Cell temperature cut-off, pressure vent | Open |

Not checked in the model: mould draft and fill of the thin ribs, drop, sealing, printing. Have a qualified
battery-safety engineer check the design before a live cell goes in.

## What was and was not done

- Done: public sources searched on 2026-12-22 for the parts marked "Checked"; fit, power and cost figures calculated
  from those and from the brief.
- Not done: no datasheet was read in full, no supplier was contacted, no price was quoted, nothing was built or
  measured, and no board layout exists. The only schematic is the bench wiring for P0, which is unbuilt.
- Three facts rest on a secondary source or disagree between sources: the 174 mW idle figure (a forum summary of NXP
  note AN13917), the Bluetooth version of the radio module (5.3 or 5.4), and the smallest i.MX 93 module size (25, 27
  or 29 mm).

## Sources

- Qualcomm, [Snapdragon W5+ and W5 Gen 1 product brief](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/Snapdragon-W5%2BW5-Gen1-platform-product-brief.pdf): 802.11n, processor
- CNX Software, [Snapdragon W5+ and W5 Gen 2](https://www.cnx-software.com/2025/08/21/snapdragon-w5-and-w5-gen-2-wearable-platforms-gain-nb-ntn-satellite-support/): dual-band Wi-Fi, Bluetooth 5.3
- NXP, [AN14012](https://nxp.com/docs/en/application-note/AN14012.pdf): i.MX 93 packages 11 x 11 and 9 x 9 mm
- NXP, [AN13917, i.MX 93 power consumption measurement](https://www.nxp.com/docs/en/application-note/AN13917.pdf), and the
  [NXP Community thread](https://community.nxp.com/t5/i-MX-Solutions/i-MX-93-EVK-Cannot-Access-LD-Mode/m-p/1848294) quoting about 174 mW
- NXP, [speech to text on i.MX](https://www.nxp.com/design/design-center/software/embedded-software/i-mx-software/speech-to-text:STT), and the
  [NXP Community thread](https://community.nxp.com/t5/Voice-Technology/Recommendations-for-ASR-TTS-and-Transformer/m-p/2109653) on the neural unit
- NXP, [FRDM i.MX 93 board](https://www.nxp.com/FRDM-IMX93); prices from NXP, DigiKey, Future Electronics and Avnet listings
- CNX Software, [Toradex OSM i.MX 93 modules](https://www.cnx-software.com/2026/03/31/toradex-osm-and-lino-soms-30x30mm-nxp-i-mx-93-i-mx-91-modules-with-solder-down-or-b2b-connector-designs/): 30 x 30 mm, up to 2 GB
- Murata, [Type 2EL](https://www.murata.com/en-global/products/connectivitymodule/wi-fi-bluetooth/overview/lineup/type2el), and
  [Future Electronics listing](https://www.futureelectronics.com/resources/featured-products/murata-type-2el-wifi-bluetooth-module): size, radios
- Tailor Pixels, [1.75 in panel TOH175XRT-01C](https://tailorpixels.com/wp-content/uploads/2024/08/TOH175XRT-01C_1.75-inch-AM-OLED-466X466-on-cell-touch-MIPI-QSPI.pdf) and
  [1.43 in panel TOH143XRT-01C](https://tailorpixels.com/wp-content/uploads/2024/10/TOH143XRT-01C.pdf): outlines and active areas
- Waveshare, [1.43 in AMOLED board](https://www.waveshare.com/esp32-c6-touch-amoled-1.43.htm): 350 nits; Youritech,
  [1.75 in panel](https://www.youritech.com/products/1-75-inch-circular-display-466x466-mipi-700nits-high-brightness-round-amoled-display-with-capacitive-touch.html): 700 nits
- Grepow, [round cells](https://www.grepow.com/wearables/smartwatch-battery.html) and
  [630 mAh round cell](https://grepow.com/battery-news/grepow-3-7v-630mah-1s1p-lipo-round-shaped-battery-6035033.html)
- Arm, [Conformer speech recognition on Alif Ensemble E8](https://learn.arm.com/learning-paths/embedded-and-microcontrollers/alif-conformer-asr/5-verify/)
