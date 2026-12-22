# Bench prototype P0

2026-12-22 · The first Lab Buddy hardware step from the [electronics plan](../../docs/electronics-plan.md): an NXP
FRDM i.MX 93 development board with three microphones, a speaker, a vibration motor and the two buttons, wired on a
bench. No custom circuit board. **Nothing here has been built or tested.**

Its purpose is to measure what the plan rests on: sleep power, wake time, on-device speech to text, and the radio
against eduroam and LE Audio earbuds.

![Schematic](labbuddy-bench-p0.png)

| File | What it is |
| --- | --- |
| [`labbuddy-bench-p0.kicad_sch`](labbuddy-bench-p0.kicad_sch), [`.kicad_pro`](labbuddy-bench-p0.kicad_pro) | Schematic, KiCad 7 format; opens in KiCad 7 or later |
| [`labbuddy-bench-p0.pdf`](labbuddy-bench-p0.pdf), [`.png`](labbuddy-bench-p0.png) | The same schematic for reading without KiCad |
| [`wiring.csv`](wiring.csv) | One row per wire |
| [`labbuddy-bench-p0.dtso`](labbuddy-bench-p0.dtso) | Device-tree overlay that sets up the board's pins for this wiring |
| [`gen_bench.py`](gen_bench.py) | The single source: edit the connections there and run it to rewrite the schematic, the CSV and the table below |

## Parts

Part classes, not a shopping list: any breakout board of the class works if its pins match.

| Ref | Part | Notes |
| --- | --- | --- |
| J1 | NXP FRDM i.MX 93 board, expansion header P11 | 2 GB RAM, 32 GB storage, Wi-Fi 6 and Bluetooth module on board; $74 to $102 (distributor listings, 2026-12-22) |
| MK1 to MK3 | PDM MEMS microphone breakout, 3.3 V | Pins 3V, GND, SEL, CLK, DAT |
| U1 | I2S class-D amplifier breakout, MAX98357A class | No master clock needed |
| LS1 | Micro speaker, 4 to 8 ohm | |
| U2 | Haptic driver breakout, DRV2605L class, with the EN pin brought out | I2C address 0x5A |
| M1 | Linear resonant actuator, 8 mm class | Put its rated voltage in the overlay |
| SW1, SW2 | Push buttons | Talk and Busy |
| Not drawn | Waveshare 7 in DSI LCD (C) on board connector P7 | The display NXP's kernel supports on this board; it stands in for the round AMOLED |
| Not drawn | Power analyser on the board's USB-C input | For sleep and talking power |

## Wiring

<!-- wiring:start -->
| Part | Pin | Net | Connects to | Processor function | Pin number basis |
| --- | --- | --- | --- | --- | --- |
| MK1 | 3V | +3V3 | P11 pin 1 (VEXP_3V3) | Switched 3.3 V supply | Board manual, as indexed by web search |
| MK1 | GND | GND | P11 pin 6 or 39 (GND) | Ground | pin 6: Header numbering pattern; check with a meter; pin 39: Board manual, as indexed by web search |
| MK1 | SEL | GND | P11 pin 6 or 39 (GND) | Ground | pin 6: Header numbering pattern; check with a meter; pin 39: Board manual, as indexed by web search |
| MK1 | CLK | PDM_CLK | P11 pin 7 (GPIO_IO04) | PDM_CLK | Header numbering pattern; check with a meter |
| MK1 | DAT | PDM_D0 | P11 pin 29 (GPIO_IO05) | PDM_BIT_STREAM0 | Board manual, as indexed by web search |
| MK2 | 3V | +3V3 | P11 pin 1 (VEXP_3V3) | Switched 3.3 V supply | Board manual, as indexed by web search |
| MK2 | GND | GND | P11 pin 6 or 39 (GND) | Ground | pin 6: Header numbering pattern; check with a meter; pin 39: Board manual, as indexed by web search |
| MK2 | SEL | +3V3 | P11 pin 1 (VEXP_3V3) | Switched 3.3 V supply | Board manual, as indexed by web search |
| MK2 | CLK | PDM_CLK | P11 pin 7 (GPIO_IO04) | PDM_CLK | Header numbering pattern; check with a meter |
| MK2 | DAT | PDM_D0 | P11 pin 29 (GPIO_IO05) | PDM_BIT_STREAM0 | Board manual, as indexed by web search |
| MK3 | 3V | +3V3 | P11 pin 1 (VEXP_3V3) | Switched 3.3 V supply | Board manual, as indexed by web search |
| MK3 | GND | GND | P11 pin 6 or 39 (GND) | Ground | pin 6: Header numbering pattern; check with a meter; pin 39: Board manual, as indexed by web search |
| MK3 | SEL | GND | P11 pin 6 or 39 (GND) | Ground | pin 6: Header numbering pattern; check with a meter; pin 39: Board manual, as indexed by web search |
| MK3 | CLK | PDM_CLK | P11 pin 7 (GPIO_IO04) | PDM_CLK | Header numbering pattern; check with a meter |
| MK3 | DAT | PDM_D1 | P11 pin 31 (GPIO_IO06) | PDM_BIT_STREAM1 | Board manual, as indexed by web search |
| SW1 | A | BTN_TALK | P11 pin 27 (GPIO_IO00) | GPIO2_IO00, input, pull-up | Board manual, as indexed by web search |
| SW1 | B | GND | P11 pin 6 or 39 (GND) | Ground | pin 6: Header numbering pattern; check with a meter; pin 39: Board manual, as indexed by web search |
| SW2 | A | BTN_BUSY | P11 pin 28 (GPIO_IO01) | GPIO2_IO01, input, pull-up | Board manual, as indexed by web search |
| SW2 | B | GND | P11 pin 6 or 39 (GND) | Ground | pin 6: Header numbering pattern; check with a meter; pin 39: Board manual, as indexed by web search |
| U1 | VIN | +5V | P11 pin 2 (VEXP_5V) | Switched 5 V supply | Header numbering pattern; check with a meter |
| U1 | GND | GND | P11 pin 6 or 39 (GND) | Ground | pin 6: Header numbering pattern; check with a meter; pin 39: Board manual, as indexed by web search |
| U1 | BCLK | I2S_BCLK | P11 pin 36 (GPIO_IO16) | SAI3_TX_BCLK | Board manual, as indexed by web search |
| U1 | LRC | I2S_LRCLK | P11 pin 37 (GPIO_IO26) | SAI3_TX_SYNC | Board manual, as indexed by web search |
| U1 | DIN | I2S_DOUT | P11 pin 40 (GPIO_IO21) | SAI3_TX_DATA0 | Board manual, as indexed by web search |
| U1 | SD | AMP_SD | P11 pin 35 (GPIO_IO19) | GPIO2_IO19, output | Board manual, as indexed by web search |
| U1 | GAIN |  | not connected |  |  |
| U1 | OUT+ | SPK_P | LS1 + |  |  |
| U1 | OUT- | SPK_N | LS1 - |  |  |
| LS1 | + | SPK_P | U1 OUT+ |  |  |
| LS1 | - | SPK_N | U1 OUT- |  |  |
| U2 | VIN | +3V3 | P11 pin 1 (VEXP_3V3) | Switched 3.3 V supply | Board manual, as indexed by web search |
| U2 | GND | GND | P11 pin 6 or 39 (GND) | Ground | pin 6: Header numbering pattern; check with a meter; pin 39: Board manual, as indexed by web search |
| U2 | SCL | I2C4_SCL | P11 pin 5 (GPIO_IO03) | LPI2C4_SCL | Header numbering pattern; check with a meter |
| U2 | SDA | I2C4_SDA | P11 pin 3 (GPIO_IO02) | LPI2C4_SDA | NXP Community post on the board schematic |
| U2 | EN | HAPTIC_EN | P11 pin 8 (GPIO_IO14) | GPIO2_IO14, output | Board manual, as indexed by web search |
| U2 | IN |  | not connected |  |  |
| U2 | OUT+ | LRA_P | M1 + |  |  |
| U2 | OUT- | LRA_N | M1 - |  |  |
| M1 | + | LRA_P | U2 OUT+ |  |  |
| M1 | - | LRA_N | U2 OUT- |  |  |
<!-- wiring:end -->

Logic is 3.3 V. The breakout pin names are generic: match them to the printing on the boards that are bought.

## Where the pin numbers come from

NXP's site refused downloads from the session that wrote this, so the board manual (UM12181) and schematic were not
read directly. The header pin numbers rest on four sources:

| Source | What it gives |
| --- | --- |
| NXP's kernel, `imx93-11x11-frdm-aud-hat.dts` (linux-imx, branch lf-6.18.y) | The pads NXP itself uses on this header for PDM microphones (GPIO_IO04, 05, 06), I2C (GPIO_IO02, 03) and I2S (GPIO_IO16, 21, 26) |
| The board manual as indexed by web search | Header pins 1, 8, 27, 28, 29, 31, 35, 36, 37, 39 and 40 |
| An NXP Community post reading the board schematic | Header pin 3 |
| The pattern those pins follow | The header matches the Raspberry Pi layout, with pad GPIO_IOnn on the pin that carries Raspberry Pi GPIO nn. Pins 2, 5, 6 and 7 are taken from this pattern only |

**Before wiring, check pins 2, 5, 6 and 7 against the manual's P11 table or with a meter**: pin 2 should read 5 V and
pin 6 should be ground once the overlay is loaded.

## The overlay

| Check | Result |
| --- | --- |
| Compiles with `dtc` | Yes |
| Applies with `fdtoverlay` to NXP's `imx93-11x11-frdm.dts` (lf-6.18.y, tag lf-6.18.54-2.2.0) | Yes |
| Pads free in that base file | Yes, after the overlay disables the LED on GPIO_IO04 |
| Checked against the device-tree binding schemas | No |
| Loaded on a board | No |

Three things the overlay does that the wiring depends on: it turns on the header's switched 3.3 V and 5 V pins, it
frees pad GPIO_IO04 from board LED 1, and it makes the Talk button a wake source. The two vibration voltages in it are
placeholders.

To rebuild it, from a checkout of NXP's kernel with this file copied next to the board file:

```bash
D=arch/arm64/boot/dts/freescale
cpp -nostdinc -undef -D__DTS__ -x assembler-with-cpp -I include -I $D $D/labbuddy-bench-p0.dtso | dtc -@ -I dts -O dtb -o labbuddy-bench-p0.dtbo -
```

## What to measure

| Measurement | Target or question | From |
| --- | --- | --- |
| Board power asleep, Wi-Fi connected | The brief budgets 15 mW for the device; the battery target holds up to about 50 mW | Electronics plan |
| Press to first recorded audio sample | 50 ms or less (proposed) | Electronics plan |
| Press to screen responding | 500 ms or less (proposed) | Electronics plan |
| Power while talking | The brief budgets 600 mW; the battery target holds up to about 950 mW | Electronics plan |
| On-device speech to text | Speed, and words misheard on lab vocabulary | Product brief: 3 to 5% at most for the product |
| Wi-Fi | Joins eduroam with WPA2/WPA3-Enterprise | Product brief |
| Bluetooth | LE Audio with earbuds | Product brief |
| Three-microphone capture | All three channels record; noise in a fume hood | Product brief |

A caution for the power figures: the development board also powers two Ethernet ports, an HDMI converter and other
parts the product will not have, so power at its USB-C input overstates the product. Whether the board has points for
measuring the processor's own supply rails is not known from here.

## Not in P0

The round AMOLED display (it needs an adapter board and a panel driver), the battery, charger and dock, the secure
element, glove-touch tests, and any enclosure.
