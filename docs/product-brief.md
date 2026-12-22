# Lab Buddy: product brief and technical sheet

2026-12-22 · Concept product, target specifications. The same text, with comments and an editable architecture
diagram, is kept as a Claude Doc ("Lab Buddy: product brief and technical sheet"); keep the two in step.

## The pitch

**Lab Buddy is a pocket lab notebook you talk to, with a research partner inside.** Press, speak, and the note is
written, checked and kept on an audit trail. Ask a question, and Joey, the small robot on its screen, answers from
everything you have recorded and read.

**The problem.** At the bench, hands are gloved and busy. Observations go on glove backs, sticky notes or memory, and
reach the notebook hours later, if at all. Past results sit in notebooks nobody searches. Thinking a result through
means finding a free colleague.

**The product.** One device per researcher, worn on the lab coat:

- **Notebook:** dictate at the bench; Joey reads the draft back; one press files it, timestamped and audited.
- **Research partner:** recall, connect, critique and propose the next experiment, every claim with its source.
- **Quietly proactive:** a vibration and one line on the screen when a run finishes or a follow-up is due. Joey never
  speaks unprompted.
- **Yours to manage, the institute's to keep:** each entry private or shared; full export; the institute owns the
  record, as with a paper notebook.

## A day with Lab Buddy

A researcher's day, with sample names and times made up for illustration.

| Time | What happens |
| --- | --- |
| 08:30 | Undock at the desk, enter the PIN once. The screen shows the morning brief: two runs today, one follow-up due, one new paper matching an open question. |
| 09:15 | At the bench, gloves on. Hold the button: "K-17, dissolved 20 mg in 4 mL THF, slightly cloudy." Joey reads it back; one press files it. |
| 10:40 | Two soft taps: "SEC done · K-17 · peak +0.3 min". A press plays it in the earbud. |
| 11:00 | "Why is the peak broader than in March?" Joey: "Both runs changed temperature and concentration, so the two effects can't be separated (#412, #431). Want a proposal?" |
| 11:02 | Joey proposes two runs to separate the effects, checked against the notes, the inventory and the safety data sheets. Saved as a private proposal. |
| 15:30 | "Keep the K-17 notes private, share the SEC result with Maya." Done, and logged. |
| 17:45 | Dock. The end-of-day recap lists 6 entries, 1 open proposal, and tomorrow's follow-up. |

## Key features

### Lab notebook with an audit trail

- Press to talk; nothing is recorded otherwise.
- Joey reads the draft back; one press confirms it. Nothing is filed without that press.
- Entries are never overwritten: each edit is a new version, and the old one stays readable.
- Kinds: observation, run, result, idea, conversation summary, attachment.
- Original audio and transcript are kept with each dictated entry.
- Speech recognition is tuned to lab vocabulary and adapts to the owner's voice and corrections.

### Research partner

| Level | What Joey does |
| --- | --- |
| Recall | Finds and summarises the owner's entries |
| Connect | Links notes, colleagues' shared entries and papers |
| Critique | Questions reasoning and experimental design, with evidence |
| Propose | Suggests next experiments as structured entries: question, proposal, rationale, expected outcomes, cost, prior attempts, safety check, confidence, alternatives |

Joey never acts alone: no booking, ordering or filing plans without the owner's confirmation. Proposals stay inside
the lab's chemicals, instruments and SOPs, and anything new is flagged for review. Outcomes are tracked, so each
proposal's usefulness is measured.

Every factual claim carries a source: a note id, a paper with its DOI and page, a tool result, or "general knowledge,
unverified". Numbers come from calculation tools; compound names are resolved to structures.

### Proactive nudges

| Level | Examples | Delivery | Limit |
| --- | --- | --- | --- |
| Now | Owner's timer, instrument error, failed run | Three strong pulses, repeated every 2 min until pressed (max 5) | Only these kinds |
| Soon | Run finished, follow-up due, contradiction between entries | One soft double tap + one screen line | 3 an hour, 10 a day |
| Later | Papers, connections, low stock, one proposal a day | Morning brief, end-of-day recap, next wake | 5 a day |

Triggers come only from the owner's own data, commitments and instruments. Joey never speaks unprompted; a press plays
the item. Nudges wait during dictation and conversation, in busy mode and in quiet hours. Three dismissals of a kind in
a row prompt one question: "Fewer of these?"

### Joey

A small robot in a lab coat, written as a sharp lab colleague: brief, honest, pushes back once with reasons, never
flatters, never nags.

- Spoken replies of 1 to 3 sentences, at most 40 words, unless asked to go deeper.
- "Not sure" and "no source found" instead of guesses.
- Character carried by animation: listening, writing, a puzzled tilt, a raised hand for a contradiction, a cheer for a
  saved entry.
- Owner can tune length, humour and how much he pushes back.
- Never says: "Great question", "Happy to help", "As an AI…"; no praise for routine work, no exclamation marks in
  text, no emoji, no comments on mood or productivity.

## Privacy and ownership

The institute owns the notebook, as it owns paper notebooks; the researcher controls who sees each entry while working
there and can export everything.

| Rule | Lab Buddy |
| --- | --- |
| Visibility | Set per entry: private, shared with named people or a group, or lab-wide. Ideas and conversation summaries start private; runs and results start shared with the group |
| Audit trail | Every event, private entries included: versions, confirmations, signatures, visibility changes, shares, exports, metadata views. Checksum-chained, with trusted timestamps |
| PI and lab manager | See only metadata of private entries while the researcher works there: that an entry exists, its date, kind, version count and integrity. Titles count as content |
| Ownership | The institute |
| Export | Full copy at any time: PDF/A for reading, JSON or Markdown with attachments and audio, plus the checksum chain so integrity can be verified without Lab Buddy |
| On leaving | 30-day review to export and re-file entries; nothing can be deleted; private entries then become readable by the PI, like a paper notebook handed over |
| Joey's reach | Uses the owner's private entries only in the owner's conversations; never another person's private entries |
| Keys | Each researcher's private content is encrypted with their own key plus an institute key used at handover; every key use is logged |

The first time an entry is marked private, Lab Buddy says what private means: hidden from colleagues and the PI during
the researcher's time at the institute, and handed to the PI when they leave.

## Technical sheet: hardware

A 45 mm, 45 g round device built for gloved, solvent-heavy labs, running a full day and more on a 600 mAh cell. All
values are target specifications.

| Part | Specification |
| --- | --- |
| Size and weight | Round, about 45 mm across and 14 mm thick; about 45 g |
| Wearing | Lab-coat clip, lanyard, magnetic mount for bench or fume-hood sash |
| Housing | Solvent-resistant polypropylene/PBT-family plastic (not polycarbonate, which cracks under acetone); IP65; 1.5 m drop; wipeable with 70% isopropanol |
| Controls | One large talk button usable in nitrile gloves; side button for busy mode |
| Processor | Wearable-class chip with a neural processing unit, 2 GB RAM: on-device noise and echo cancellation, and on-device speech to text so dictation works when Wi-Fi drops |
| Storage | 32 GB, encrypted: weeks of offline notes and audio |
| Security | Secure element for device identity and keys; secure boot; entries signed by the device |
| Unlock | 4 to 6 digit PIN once at undocking, on a large 3 x 4 keypad (about 10 mm keys) usable in gloves; relocks after 60 min unused or when docked; 10 wrong attempts erase local keys and unsynced data, and the erase is logged |
| Display | 1.8 in round AMOLED, at least 1000 nits, always-on dimmed mode, touch through nitrile gloves |
| Microphones | 3-microphone array with beamforming, for fume hoods at about 55 to 65 dB |
| Audio out | Small speaker at low volume; Bluetooth LE Audio earbuds |
| Haptics | Linear resonant actuator for distinct Now and Soon patterns |
| Radios | Wi-Fi 6 with WPA2/WPA3-Enterprise (eduroam); Bluetooth 5.3 |
| Battery | About 600 mAh lithium-ion; 1.5 to 2 days typical |
| Charging | Desk dock with magnetic pogo pins; USB-C |
| Not included | Camera, barcode or NFC scanner, cellular modem, location beacons |

**Power budget for a 10-hour day (estimate)**

| Use | Power | Time | Energy |
| --- | --- | --- | --- |
| Always-on dimmed screen | 8 mW | 10 h | 80 mWh |
| Idle with Wi-Fi connected | 15 mW | 10 h | 150 mWh |
| Talking: screen, audio, Wi-Fi, NPU | 600 mW | 1 h | 600 mWh |
| Nudges, haptics, wake-ups | | | 50 mWh |
| **Total** | | | **about 0.9 Wh, or 230 mAh at 3.85 V** |

The 600 mAh cell doubles that for battery ageing, cold and heavy days.

## Technical sheet: software and cloud

The device captures and talks; Lab Buddy core runs in the institute's own Azure and holds the notebook, memory, models
and audit trail; the desk is where entries are reviewed, shared, signed and exported.

```mermaid
flowchart LR
  D["Lab Buddy device<br/>press to talk, Joey, haptics<br/>speech to text on board<br/>offline queue, signed entries"]
  subgraph C["Lab Buddy core, in the institute's Azure"]
    S["Speech"] --- O["Orchestrator"] --- M["Models (Azure AI Foundry)"]
    T["Exact tools"] --- N["Notebook and memory"] --- P["Proactive engine"] --- A["Audit trail and keys"]
  end
  D <-- "encrypted Wi-Fi link" --> C
  C <--> I["Integrations<br/>lab notebook (NOMAD), instruments<br/>inventory, calendar, email, literature"]
  C <--> K["Audit desk<br/>review, share, sign<br/>export, PI metadata view"]
```

| Layer | Specification |
| --- | --- |
| Hosting | The institute's Azure; all models through Azure AI Foundry deployments |
| Speech | Speech to text tuned to lab vocabulary and the owner's voice; on-device fallback; natural text to speech |
| Models | A strong model for research talk and proposals; a small fast one for routing and drafting |
| Exact tools | Unit, dilution and stoichiometry calculations; name-to-structure; PubChem lookups; safety data sheets |
| Memory | One graph of entries, runs, samples and papers; answers cite entry ids, DOIs and pages |
| Literature | Crossref, PubMed, arXiv and ChemRxiv; the institute's licensed databases where an API is allowed |
| Security | Per-device identity; TLS on every link; per-user encryption keys plus an institute key in Azure Key Vault |
| Integrations | NOMAD and other lab notebooks, instrument software and data files, inventory, calendar, email |
| Desk | Browser or PC: review, correct, share, sign, export, metadata view for the PI |

## Performance targets

Every release is held to these numbers; a pilot of 3 to 5 researchers over 4 to 6 weeks measures them in real use.

| Area | Measure | Target |
| --- | --- | --- |
| Notebook | Words misheard on lab vocabulary | 3 to 5% at most |
| Notebook | Entries filed without a confirmation | 0 |
| Conversation | Delay to Joey's first spoken word | under 1 s |
| Research partner | Claims carrying a correct source | at least 95% |
| Research partner | Recall questions answered correctly from the owner's notes | at least 90% |
| Research partner | Compound names resolved to the right structure | at least 98% |
| Joey | Spoken replies over 40 words without "go deeper" | 5% at most |
| Joey | Banned phrases; claims without a source tag | 0 |
| Nudges | Soon nudges acted on | at least 50% |
| Nudges | Later items opened | at least 30% |
| Nudges | Nudges a day per person (median) | 8 at most |
| Nudges | Missed timers or instrument errors | 0 |
| Device | Battery life, typical day | at least 1.5 days |

Also tracked without a target: proposals made, run, and answering their question; conversations saved as summaries;
"fewer of these" answers.

## Price, certification and limits

An estimated $250 to $350 per device plus a per-seat service fee, built from about $70 to $90 of parts and assembly at
10,000 units.

| Item | Estimate |
| --- | --- |
| Processor module | $25 to $40 |
| Display | $10 to $15 |
| Enclosure | $5 to $8 |
| Battery | about $3 |
| Audio, haptics, power, board, assembly | the rest of $70 to $90 |
| Cloud service | per seat per month, to be set from pilot usage |

**Certification:** FCC (US), CE/RED (EU) and UKCA for the radios; IEC 62368-1 for electrical safety; UN 38.3 for
battery transport; IP65 tested to IEC 60529; in-house wipe and splash tests with common lab solvents. An intrinsically
safe version for hazardous zones would be a separate product.

**What Lab Buddy does not do:** listen without a press, take pictures, scan samples, run on cellular, speak
unprompted, control instruments, or book, order or file anything without the owner's confirmation.

**Estimates in this sheet:** prices, power figures, battery life and part costs come from published component classes
and typical values, not from a built device. Every target is to be confirmed in a pilot.
