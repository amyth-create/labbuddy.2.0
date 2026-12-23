# Decision log

Product decisions for Lab Buddy 2.0, newest area last. All were made on 2026-12-22 while defining the ideal product
(not the roadmap from the current proof of concept). Each line says what was decided and why.

## Product and platform

| Decision | Why |
|---|---|
| A proactive lab assistant that takes notes and that you can discuss research ideas with; the handheld device is enough on its own, and the PC is only for audit and a second check | The device is the whole experience during the working day |
| Listens only while the button is pressed; no always-on listening | Privacy in a shared lab; no wake word |
| Models only through Azure AI Foundry, in the institute's own Azure | Agreed with the supervisor: no work leaves the institute's control |
| Wi-Fi only; no cellular, no camera | The lab always has Wi-Fi; a camera is not wanted |
| A personal assistant for one researcher, not a shared lab system | Memory that grows with one person is the product |

## Notebook and data

| Decision | Why |
|---|---|
| No sample-ID scanning (no NFC or barcode reader) | Not wanted; context comes from what is said and from instrument software |
| In the lab it is a lab notebook with a full audit trail | Entries must stand as a record |
| The researcher can export everything | The institute's rules allow it |
| One notebook with visibility set per entry (private, shared, lab-wide), not two separate stores | Lab notebook entries are not always public; the researcher regulates what is shared |
| The PI sees only metadata of private entries (existence, date, kind, integrity; titles count as content) | Privacy while working, with enough for audits |
| The data belongs to the institute, as with paper lab notebooks | Institute ownership rules |
| When the researcher leaves, the PI can read their private entries, like a paper notebook handed over; a 30-day review comes first and nothing can be deleted | Same rule as paper notebooks |

## Research partner, nudges and Joey

| Decision | Why |
|---|---|
| Joey recalls, connects, critiques and proposes experiments, but never acts alone (no booking, ordering or filing plans without confirmation) | Proposals are useful; actions need the researcher |
| Joey never speaks unprompted; nudges come by vibration and screen, and a press plays them | A shared lab; private matters stay private |
| Joey is a "sharp lab colleague": brief, honest, pushes back once with reasons, no flattery, no streaks or guilt | Most useful for research talk; respects time |

## Hardware

| Decision | Why |
|---|---|
| Unlock with a PIN on screen, entered once at undocking | Fingerprints do not work through gloves; a badge reader was not wanted |
| Round device with a 1.75 in display, solvent-resistant IP65 housing, NPU for noise and echo cancelling, 3 microphones, vibration motor (LRA), always-on AMOLED, Wi-Fi 6 Enterprise and Bluetooth, about 600 mAh | Follows from the decisions above; see the technical sheet |
| The prototype is built on the NXP i.MX 93 processor with a separate NXP Wi-Fi 6 and Bluetooth module, starting on the FRDM i.MX 93 development board (route B in the [electronics plan](electronics-plan.md)) | Every part can be bought in single units, processor and radio share one vendor's software, and sleep power can be measured on a bench before a custom board exists. Battery life on this chip is unproven until that measurement; the Snapdragon W5+ stays the benchmark for it |
| The device is 52 mm across, not 45 mm, with a 1.75 in round display in place of 1.8 in | A round display of that class is about 46 mm wide as a part, so it cannot sit in a 45 mm housing; the other choice was a 1.43 in display with PIN keys under 8 mm. The size was first set at about 50 mm, for PIN keys of about 9 mm and room for the board, the cell and the speaker. The housing model then showed a rim 0.2 mm thick beside the display's flex tail at 50 mm and a lens glue seat 0.4 mm wide at 51 mm; 52 mm gives a 0.9 mm seat for the IP65 seal |
| No magnetic mount: the device is worn on the lab-coat clip or a lanyard | Mount magnets in the back sit against the chest. The review of the housing model calculated a field of at least 1 mT out to about 33 mm behind them, a level that can affect an implanted heart device. The clip and a lanyard cover wearing without magnets |

## Claims taken out

| Decision | Why |
|---|---|
| Lab Buddy does not claim offline dictation or on-device speech to text, does not claim to keep the original audio with each entry, and does not claim calculation tools for numbers | Removed from the landing page and the brief by the user on 2026-12-22 |
| Size and display set to 50 mm across and 1.75 in | Changed on the landing page by the user on 2026-12-22; the size was set to 52 mm later that day, see Hardware |
