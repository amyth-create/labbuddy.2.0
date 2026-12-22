# Lab Buddy 2.0

The product definition of the ideal Lab Buddy. Start with `README.md`. The working proof of concept (firmware, lab PC
server, web app, Joey's 3D model) is the separate repository `amyth-create/lab-buddy`; keep the two projects apart.

## Rules

- Names: the project and the device are **Lab Buddy**; the character is **Joey**. Never "Tare".
- Product decisions live in `docs/decisions.md`. A new decision goes there with its reason; don't contradict one
  without the user saying so.
- Models only through Azure AI Foundry. No other hosted model APIs in designs or code.
- Every figure here is a target or an estimate until measured. Say which, and never present one as measured.
- `docs/product-brief.md` has a Claude Doc twin ("Lab Buddy: product brief and technical sheet"), and `brochure/`
  is served as a Claude artifact ("Lab Buddy: landing page"). A change to either goes to both places.
- Made-up names, sample ids and notes only. Never commit keys or passwords.
- Report what was run and what was not.
