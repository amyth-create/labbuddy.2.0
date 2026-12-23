# Housing model

2026-12-23 · The Lab Buddy housing as a 3D model: a round case 52 mm across and 14 mm thick, built like a watch. A
case ring carries the lens, display, board and both buttons; a screwed-on back cover with a seal carries the cell,
speaker, vibration motor, dock contacts and clip. A lanyard ear on the rim makes it 57.25 mm tall overall.

**This is a concept model. Nothing has been built or tested.** Drop, sealing, mould draft and printing are
unchecked, and the findings of its review are in the [electronics plan](../../docs/electronics-plan.md). Have
someone qualified check the design before it is used, and a battery-safety engineer before a live cell goes in.

| Front | Back | Taken apart |
| --- | --- | --- |
| ![Front](housing-front.png) | ![Back](housing-back.png) | ![Taken apart](housing-apart.png) |

## Files

| File | What it is |
| --- | --- |
| [`labbuddy-housing.stl`](labbuddy-housing.stl) | The assembled model, 25,228 triangles. GitHub shows it in 3D on the file's page; it has one colour and no part names |
| [`labbuddy-housing.step`](labbuddy-housing.step) | The same model as solids, for CAD software and for a moulder or machinist |
| [`bodies.json`](bodies.json) | The 29 bodies in the order the STL holds them, with each one's bounding box and triangle count, and the 17 parts with their colours |
| [`make_web_model.py`](make_web_model.py) | Makes the landing page's model, `brochure/models/labbuddy-housing.glb`, from the STL and `bodies.json` |
| `housing-*.png` | The pictures above, taken from the landing page's viewer |

The model itself is edited as the Claude artifact "Lab Buddy: housing model". These files are exports of it and go
stale when it changes.

## Figures from the model

| Item | Figure |
| --- | --- |
| Case | 52 mm across, 14 mm thick, 1.8 mm side wall |
| Overall height with the lanyard ear | 57.25 mm |
| Weight with all parts | 46.1 g, against the 45 g target |
| Parts | 29 bodies of 17 kinds |
| Lens | 50.2 mm glass, 1 mm thick, on a glue seat 0.9 mm wide at its narrowest |
| Display | 1.75 in round module, 45.93 x 46.35 mm |
| Cell | Round, 35 mm x 6 mm, drawn with a stand-in tab strip; held by ribs 0.3 mm clear all round |

## Exporting again

From the 3D design, export the assembled model as STL and STEP into this folder. If parts were added, removed or
reordered, update `bodies.json` from the design's build listing: the script stops if a piece does not match its
bounding box. Then, from the repository root:

```bash
python3 hardware/housing/make_web_model.py hardware/housing/labbuddy-housing.stl hardware/housing/bodies.json brochure/models/labbuddy-housing.glb
```

The script needs numpy. The landing page and its Claude artifact both carry the `.glb`, so it goes to both places.
