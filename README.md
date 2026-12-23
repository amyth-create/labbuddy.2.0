# Lab Buddy 2.0

The ideal Lab Buddy: a personal lab notebook you talk to, with a research partner inside. One device per researcher,
worn on the lab coat. Press, speak, and the note is written, read back and filed on an audit trail. Ask a question, and
Joey, the small robot on its screen, answers from everything you have recorded and read.

This repository is the **product definition**: what Lab Buddy 2.0 is, its target specifications, and the decisions
behind them. It is a concept: nothing here has been built or measured yet.

The working proof of concept (device firmware, lab PC server, web app, Joey's 3D model) is a separate project:
[amyth-create/lab-buddy](https://github.com/amyth-create/lab-buddy).

| Part | Where | What it is |
|---|---|---|
| Product brief and technical sheet | [`docs/product-brief.md`](docs/product-brief.md) | The pitch, a day of use, features, privacy model, hardware and software sheets, targets, price |
| Decision log | [`docs/decisions.md`](docs/decisions.md) | Every product decision made so far, with its reason |
| Electronics plan | [`docs/electronics-plan.md`](docs/electronics-plan.md) | Processor options, architecture, power and fit checks, parts cost estimate ([`bom-estimate.csv`](docs/electronics/bom-estimate.csv)), prototype path, open decisions |
| Bench prototype P0 | [`hardware/bench-p0/`](hardware/bench-p0/) | KiCad schematic, wiring table and device-tree overlay for the first bench build on the NXP FRDM i.MX 93 board; unbuilt |
| Housing model | [`hardware/housing/`](hardware/housing/) | The 52 mm housing as STL (GitHub shows it in 3D) and STEP, with pictures; a concept, unbuilt. The landing page shows it taken apart |
| Landing page | [`brochure/`](brochure/) | A one-page brochure with the real 3D Joey, hosted at [amyth-create.github.io/labbuddy.2.0](https://amyth-create.github.io/labbuddy.2.0/); see [`brochure/README.md`](brochure/README.md) |
| Product visuals | [`docs/visuals/`](docs/visuals/) | Lab Buddy clipped to a lab coat, 3200 x 2000 PNG |

## Names

The project and the pocket device are **Lab Buddy**; the character on the page and the device screen is **Joey**.
The old name "Tare" is retired.

## Status

| | State |
|---|---|
| Product definition | Drafted 2026-12-22 |
| Hardware | Target specifications, an electronics plan and a bench-prototype schematic; nothing built |
| Software | None written for 2.0; the proof of concept in `lab-buddy` covers dictation to a filed note |
| Figures | Prices, power, battery life and performance targets are estimates, to be confirmed in a pilot |
