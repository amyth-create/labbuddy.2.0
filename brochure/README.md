# Lab Buddy landing page

A one-page brochure for Lab Buddy 2.0 (concept product, target specifications), served as a Claude artifact titled
"Lab Buddy: landing page". It shows the real Joey model with the 3D renderer from the proof of concept.

| File | What it is |
|---|---|
| `index.html` | The page: HTML, CSS and script in one file |
| `img/labbuddy-lab-coat.jpg` | The lab coat visual, shown on the page |
| `scenes.html` | Source of the lab coat visual in `docs/visuals/` |
| `js/device3d.js` | The housing viewer in the technical sheet: turns the model and takes it apart |
| `models/labbuddy-housing.glb` | The housing model the viewer shows, made by `hardware/housing/make_web_model.py` |
| `img/labbuddy-housing.jpg` | The still picture shown until the viewer starts, and kept where there is no WebGL |
| `js/companion3d.js` | Joey's 3D renderer, copied unchanged from `amyth-create/lab-buddy` (`js/companion3d.js`) |
| `js/companion-model.js` | Joey's model and animation table, copied unchanged from the same place |
| `js/vendor-three.js` | three.js r187, MIT licence (notice at the top of the file), copied unchanged from the same place |

If Joey's model changes in `lab-buddy`, copy the three `js/` files again.

## Preview

```bash
cd brochure && python3 -m http.server 8931     # then open http://127.0.0.1:8931/
```

## Publish

**Website:** `.github/workflows/pages.yml` publishes `index.html`, `js/`, `img/` and `models/` to GitHub Pages on every push to
`main` that touches `brochure/`. One-time setup: repository Settings -> Pages -> Source: GitHub Actions. The site is
public, at https://amyth-create.github.io/labbuddy.2.0/ (a private repository needs a paid GitHub plan for Pages).

**Claude artifact:** Publish `index.html`, the two `img/` pictures, `models/labbuddy-housing.glb` and the four `js/` files together, at those paths: `js/companion3d.js` loads the other two by
relative path. A change to the page goes to two places: this repository and the artifact.

Checked on 2026-12-22 in Chromium at 1360 px, at 390 px and in dark mode: 3D Joey renders, no console errors, no
sideways scroll. The housing viewer was checked on 2026-12-23 the same way, and by keyboard, by dragging,
and with WebGL turned off, where the still picture stays. Sample names, ids and times on the page are made up.

## Product visuals

`docs/visuals/labbuddy-lab-coat.png` is rendered from `scenes.html` at 2x, with Joey held on one animation frame.
`img/labbuddy-lab-coat.jpg` is the same picture at 2000 px for the landing page
(`ffmpeg -i docs/visuals/labbuddy-lab-coat.png -vf scale=2000:-1 -q:v 3 brochure/img/labbuddy-lab-coat.jpg`). To render them again, from the repository root:

```bash
(cd brochure && python3 -m http.server 8932 &) ; node docs/visuals/render.js
```
