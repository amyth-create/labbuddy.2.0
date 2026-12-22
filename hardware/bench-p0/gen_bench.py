#!/usr/bin/env python3
"""Generate the Lab Buddy bench prototype (P0) schematic and wiring table.

The connections below are the single source. Running this script writes:
  labbuddy-bench-p0.kicad_sch   KiCad 7 schematic (opens in KiCad 7 or later)
  wiring.csv                    one row per connection
and rewrites the wiring table in README.md between its two marker lines.

Usage: python3 gen_bench.py
"""
import csv
import pathlib
import re
import uuid

HERE = pathlib.Path(__file__).resolve().parent
NAME = "labbuddy-bench-p0"
NS = uuid.UUID("6f1d1a52-5a0e-4a8b-9a53-1c2b3d4e5f60")
ROOT = str(uuid.uuid5(NS, "root"))
G = 2.54  # pin pitch, mm


def uid(key):
    return str(uuid.uuid5(NS, key))


# --- FRDM i.MX 93 expansion header P11 -------------------------------------
# Pin -> signal. The header follows the Raspberry Pi layout with processor pad
# GPIO_IOnn on the pin that carries BCM GPIO nn. "basis" says how each pin
# used here was confirmed; see README.md.
P11 = {
    1: "VEXP_3V3", 2: "VEXP_5V", 3: "GPIO_IO02", 4: "VEXP_5V", 5: "GPIO_IO03",
    6: "GND", 7: "GPIO_IO04", 8: "GPIO_IO14", 9: "GND", 10: "GPIO_IO15",
    11: "GPIO_IO17", 12: "GPIO_IO18", 13: "GPIO_IO27", 14: "GND",
    15: "GPIO_IO22", 16: "GPIO_IO23", 17: "VEXP_3V3", 18: "GPIO_IO24",
    19: "GPIO_IO10", 20: "GND", 21: "GPIO_IO09", 22: "GPIO_IO25",
    23: "GPIO_IO11", 24: "GPIO_IO08", 25: "GND", 26: "GPIO_IO07",
    27: "GPIO_IO00", 28: "GPIO_IO01", 29: "GPIO_IO05", 30: "GND",
    31: "GPIO_IO06", 32: "GPIO_IO12", 33: "GPIO_IO13", 34: "GND",
    35: "GPIO_IO19", 36: "GPIO_IO16", 37: "GPIO_IO26", 38: "GPIO_IO20",
    39: "GND", 40: "GPIO_IO21",
}
MANUAL = "Board manual, as indexed by web search"
PATTERN = "Header numbering pattern; check with a meter"
# pin: (net, processor function, basis for the pin number)
P11_USE = {
    1: ("+3V3", "Switched 3.3 V supply", MANUAL),
    2: ("+5V", "Switched 5 V supply", PATTERN),
    3: ("I2C4_SDA", "LPI2C4_SDA", "NXP Community post on the board schematic"),
    5: ("I2C4_SCL", "LPI2C4_SCL", PATTERN),
    6: ("GND", "Ground", PATTERN),
    7: ("PDM_CLK", "PDM_CLK", PATTERN),
    8: ("HAPTIC_EN", "GPIO2_IO14, output", MANUAL),
    27: ("BTN_TALK", "GPIO2_IO00, input, pull-up", MANUAL),
    28: ("BTN_BUSY", "GPIO2_IO01, input, pull-up", MANUAL),
    29: ("PDM_D0", "PDM_BIT_STREAM0", MANUAL),
    31: ("PDM_D1", "PDM_BIT_STREAM1", MANUAL),
    35: ("AMP_SD", "GPIO2_IO19, output", MANUAL),
    36: ("I2S_BCLK", "SAI3_TX_BCLK", MANUAL),
    37: ("I2S_LRCLK", "SAI3_TX_SYNC", MANUAL),
    39: ("GND", "Ground", MANUAL),
    40: ("I2S_DOUT", "SAI3_TX_DATA0", MANUAL),
}

# --- Parts on the bench ------------------------------------------------------
# kind -> (description, left pins, right pins). Pin names are generic; match
# them to the printing on the breakout board that is bought.
KINDS = {
    "PDM_MIC": ("PDM MEMS microphone breakout", ["3V", "GND", "SEL", "CLK", "DAT"], []),
    "I2S_AMP": ("I2S class-D amplifier breakout, MAX98357A class",
                ["VIN", "GND", "BCLK", "LRC", "DIN", "SD", "GAIN"], ["OUT+", "OUT-"]),
    "HAPTIC_DRV": ("Haptic driver breakout, DRV2605L class",
                   ["VIN", "GND", "SCL", "SDA", "EN", "IN"], ["OUT+", "OUT-"]),
    "SPEAKER": ("Micro speaker, 4 to 8 ohm", ["+", "-"], []),
    "LRA": ("Linear resonant actuator, 8 mm class", ["+", "-"], []),
    "BUTTON": ("Push button, normally open", ["A"], ["B"]),
}
# ref: (kind, role, x, y, {pin: net or None for not connected})
PARTS = {
    "MK1": ("PDM_MIC", "Microphone 1 (left slot of data line 0)", 71.12, 55.88,
            {"3V": "+3V3", "GND": "GND", "SEL": "GND", "CLK": "PDM_CLK", "DAT": "PDM_D0"}),
    "MK2": ("PDM_MIC", "Microphone 2 (right slot of data line 0)", 71.12, 93.98,
            {"3V": "+3V3", "GND": "GND", "SEL": "+3V3", "CLK": "PDM_CLK", "DAT": "PDM_D0"}),
    "MK3": ("PDM_MIC", "Microphone 3 (left slot of data line 1)", 71.12, 132.08,
            {"3V": "+3V3", "GND": "GND", "SEL": "GND", "CLK": "PDM_CLK", "DAT": "PDM_D1"}),
    "SW1": ("BUTTON", "Talk button", 71.12, 172.72, {"A": "BTN_TALK", "B": "GND"}),
    "SW2": ("BUTTON", "Busy button", 71.12, 195.58, {"A": "BTN_BUSY", "B": "GND"}),
    "U1": ("I2S_AMP", "Speaker amplifier", 325.12, 60.96,
           {"VIN": "+5V", "GND": "GND", "BCLK": "I2S_BCLK", "LRC": "I2S_LRCLK",
            "DIN": "I2S_DOUT", "SD": "AMP_SD", "GAIN": None,
            "OUT+": "SPK_P", "OUT-": "SPK_N"}),
    "LS1": ("SPEAKER", "Speaker", 381.0, 60.96, {"+": "SPK_P", "-": "SPK_N"}),
    "U2": ("HAPTIC_DRV", "Haptic driver, I2C address 0x5A", 325.12, 121.92,
           {"VIN": "+3V3", "GND": "GND", "SCL": "I2C4_SCL", "SDA": "I2C4_SDA",
            "EN": "HAPTIC_EN", "IN": None, "OUT+": "LRA_P", "OUT-": "LRA_N"}),
    "M1": ("LRA", "Vibration motor", 381.0, 121.92, {"+": "LRA_P", "-": "LRA_N"}),
}
J1_AT = (198.12, 124.46)
NOTES = [
    (120.0, 22.0, 2.2, "Lab Buddy bench prototype P0: FRDM i.MX 93 board with audio, haptics and buttons"),
    (120.0, 28.0, 1.4, "Not built, not tested. Header pin numbers: see the basis column in README.md before wiring."),
    (120.0, 196.0, 1.4, "J1 is header P11 on the FRDM i.MX 93 board. 3.3 V logic."),
    (120.0, 200.0, 1.4, "Its 3.3 V and 5 V pins are switched: the device-tree overlay turns them on."),
    (120.0, 204.0, 1.4, "Pad GPIO_IO04 (pin 7) also drives a board LED; the overlay disables that."),
    (120.0, 212.0, 1.4, "Not on this sheet: display on connector P7 (Waveshare 7 in DSI LCD (C), supported"),
    (120.0, 216.0, 1.4, "by NXP's kernel) and a power analyser on the board's USB-C input."),
    (300.0, 160.0, 1.4, "U1 SD high selects the left channel: play mono on the left."),
    (300.0, 164.0, 1.4, "U1 GAIN open: default gain. U2 IN unused."),
    (300.0, 168.0, 1.4, "MK1 and MK2 share one data line; SEL picks the clock edge."),
]


# --- KiCad writer ------------------------------------------------------------
def q(s):
    return '"' + str(s).replace('"', "'") + '"'


FONT = "(effects (font (size 1.27 1.27)))"
HIDE = "(effects (font (size 1.27 1.27)) hide)"


def pins_y(n):
    top = G * (n // 2)
    return [top - i * G for i in range(n)]


def lib_symbol(name, ref, left, right, width, numbers=True):
    """left/right: lists of (number, pin name). Returns (text, {number: (x, y)})."""
    rows = max(len(left), len(right), 1)
    half_h = G * (rows // 2) + G
    hw = width / 2
    px = hw + G
    pos, pins = {}, []
    for side, plist, x, ang in (("L", left, -px, 0), ("R", right, px, 180)):
        for (num, pname), y in zip(plist, pins_y(len(plist))):
            pos[num] = (x, y)
            pins.append(
                f'(pin passive line (at {x:.2f} {y:.2f} {ang}) (length {G})\n'
                f'          (name {q(pname)} {FONT}) (number {q(num)} {FONT}))')
    body = "\n        ".join(pins)
    hide = "" if numbers else "(pin_numbers hide) "
    text = f'''    (symbol {q("labbuddy_bench:" + name)} {hide}(pin_names (offset 1.016)) (in_bom yes) (on_board yes)
      (property "Reference" {q(ref)} (at 0 {half_h + 2.54:.2f} 0) {FONT})
      (property "Value" {q(name)} (at 0 {-half_h - 2.54:.2f} 0) {FONT})
      (property "Footprint" "" (at 0 0 0) {HIDE})
      (property "Datasheet" "" (at 0 0 0) {HIDE})
      (symbol {q(name + "_0_1")}
        (rectangle (start {-hw:.2f} {half_h:.2f}) (end {hw:.2f} {-half_h:.2f})
          (stroke (width 0.254) (type default)) (fill (type background))))
      (symbol {q(name + "_1_1")}
        {body}))'''
    return text, pos, half_h


def build():
    out, libs, placed = [], {}, []
    # library symbols
    odd = [(str(p), P11[p]) for p in range(1, 41, 2)]
    even = [(str(p), P11[p]) for p in range(2, 41, 2)]
    libs["FRDM_IMX93_P11"] = lib_symbol("FRDM_IMX93_P11", "J", odd, even, 40.64)
    for kind, (_, left, right) in KINDS.items():
        libs[kind] = lib_symbol(kind, {"PDM_MIC": "MK", "SPEAKER": "LS", "LRA": "M",
                                       "BUTTON": "SW"}.get(kind, "U"),
                                [(n, n) for n in left], [(n, n) for n in right],
                                10.16 if kind in ("SPEAKER", "LRA", "BUTTON") else 20.32,
                                numbers=False)

    def place(ref, kind, value, x, y, nets):
        _, pos, half_h = libs[kind]
        pin_uuids = "\n    ".join(f'(pin {q(n)} (uuid {uid(ref + "pin" + n)}))' for n in pos)
        out.append(f'''  (symbol (lib_id {q("labbuddy_bench:" + kind)}) (at {x:.2f} {y:.2f} 0) (unit 1)
    (in_bom yes) (on_board yes) (dnp no)
    (uuid {uid(ref)})
    (property "Reference" {q(ref)} (at {x:.2f} {y - half_h - 3.81:.2f} 0) {FONT})
    (property "Value" {q(value)} (at {x:.2f} {y + half_h + 2.54:.2f} 0) {FONT})
    (property "Footprint" "" (at {x:.2f} {y:.2f} 0) {HIDE})
    (property "Datasheet" "" (at {x:.2f} {y:.2f} 0) {HIDE})
    {pin_uuids}
    (instances (project {q(NAME)} (path {q("/" + ROOT)} (reference {q(ref)}) (unit 1)))))''')
        for num, (px, py) in pos.items():
            sx, sy = x + px, y - py
            net = nets.get(num)
            if net is None:
                out.append(f'  (no_connect (at {sx:.2f} {sy:.2f}) (uuid {uid(ref + "nc" + num)}))')
                continue
            left_side = px < 0
            ex = sx - 5.08 if left_side else sx + 5.08
            out.append(f'  (wire (pts (xy {sx:.2f} {sy:.2f}) (xy {ex:.2f} {sy:.2f}))'
                       f' (stroke (width 0) (type default)) (uuid {uid(ref + "w" + num)}))')
            ang, just = (180, "right") if left_side else (0, "left")
            out.append(f'  (label {q(net)} (at {ex:.2f} {sy:.2f} {ang})'
                       f' (effects (font (size 1.27 1.27)) (justify {just} bottom))'
                       f' (uuid {uid(ref + "l" + num)}))')
            placed.append((net, ref, num))

    place("J1", "FRDM_IMX93_P11", "FRDM i.MX 93 header P11", *J1_AT,
          {str(p): (P11_USE[p][0] if p in P11_USE else None) for p in P11})
    for ref, (kind, role, x, y, nets) in PARTS.items():
        place(ref, kind, KINDS[kind][0], x, y, nets)
    for i, (x, y, size, text) in enumerate(NOTES):
        out.append(f'  (text {q(text)} (at {x:.2f} {y:.2f} 0)'
                   f' (effects (font (size {size} {size})) (justify left bottom)) (uuid {uid("note%d" % i)}))')

    lib_text = "\n".join(t for t, _, _ in libs.values())
    sch = f'''(kicad_sch (version 20230121) (generator eeschema)
  (uuid {ROOT})
  (paper "A3")
  (title_block
    (title "Lab Buddy bench prototype P0")
    (date "2026-12-22")
    (rev "0.1")
    (comment 1 "FRDM i.MX 93 with 3 PDM microphones, I2S speaker amplifier, haptic driver, 2 buttons")
    (comment 2 "Generated by gen_bench.py. Not built, not tested."))
  (lib_symbols
{lib_text})
{chr(10).join(out)}
  (sheet_instances (path "/" (page "1"))))
'''
    return sch, placed


def wiring_rows():
    """One row per connection from a part pin to the header or to another part."""
    by_net = {}
    for p, (net, func, basis) in P11_USE.items():
        by_net.setdefault(net, []).append((p, func, basis))
    rows = []
    for ref, (kind, role, _, _, nets) in PARTS.items():
        for pin, net in nets.items():
            if net is None:
                rows.append([ref, role, pin, "", "not connected", "", "", ""])
            elif net in by_net:
                hits = by_net[net]
                p, func, basis = hits[0]
                if len(hits) > 1:
                    basis = "; ".join(f"pin {hp}: {hb}" for hp, _, hb in hits)
                rows.append([ref, role, pin, net,
                             "P11 pin " + " or ".join(str(h[0]) for h in hits),
                             P11[p], func, basis])
            else:
                other = [f"{r} {pn}" for r, (_, _, _, _, ns) in PARTS.items()
                         for pn, n in ns.items() if n == net and (r, pn) != (ref, pin)]
                rows.append([ref, role, pin, net, ", ".join(other), "", "", ""])
    return rows


def main():
    sch, placed = build()
    (HERE / f"{NAME}.kicad_sch").write_text(sch)
    head = ["part", "role", "part_pin", "net", "connects_to", "header_signal",
            "processor_function", "pin_number_basis"]
    rows = wiring_rows()
    with open(HERE / "wiring.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(head)
        w.writerows(rows)
    md = ["| Part | Pin | Net | Connects to | Processor function | Pin number basis |",
          "| --- | --- | --- | --- | --- | --- |"]
    for r in rows:
        to = r[4] + (f" ({r[5]})" if r[5] else "")
        md.append(f"| {r[0]} | {r[2]} | {r[3]} | {to} | {r[6]} | {r[7]} |")
    readme = HERE / "README.md"
    if readme.exists():
        text = readme.read_text()
        block = "<!-- wiring:start -->\n" + "\n".join(md) + "\n<!-- wiring:end -->"
        text, n = re.subn(r"<!-- wiring:start -->.*?<!-- wiring:end -->", lambda m: block,
                          text, flags=re.S)
        if n:
            readme.write_text(text)
    nets = {}
    for net, ref, pin in placed:
        nets.setdefault(net, []).append(f"{ref}.{pin}")
    for net in sorted(nets):
        print(f"{net:10s} {' '.join(sorted(nets[net]))}")
    print(f"{len(nets)} nets, {len(rows)} wiring rows")


if __name__ == "__main__":
    main()
