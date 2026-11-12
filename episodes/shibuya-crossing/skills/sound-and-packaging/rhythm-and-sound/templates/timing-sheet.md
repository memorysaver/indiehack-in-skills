# Picture-to-beat timing sheet

One sheet per film. Fill the **Score decisions** block first (the Step 0 interview in [../SKILL.md](../SKILL.md)), then the grid, then one row per picture event. The cue file (`score-cues.json`) is written from this sheet, and this sheet is written from `show.js`. Never the other way round.

**Where it lives:** always `$PROJ/out/TIMING.md`. The pipeline, the synth guard (`check_timing_sheet.py`) and QA look for it there.

**Starting a new place:** copy this file to `$PROJ/out/TIMING.md` at pipeline step 3, when the camera keys are written. Keep the column headings. Clear the "Answer" column in the decisions block. Delete every row under "Worked example". Keep the worked example open in the repo copy as a reference.

Notation:

- `t` is seconds from the loop start. `show.js` uses milliseconds; `score-cues.json` uses seconds.
- `Frame` is `t × fps` (30 fps on this film). Half frames mean the cue falls between two frames.
- `Bar.beat` counts from 1. Bar *n* starts at `(n − 1) × 4 × beat`. "+150 ms" means 150 ms after that beat, off the grid.

## Score decisions (Step 0)

Asked on: ____ · Answered by: ____ · "Use defaults" chosen: yes / no / mixed

Q3 is asked at pipeline step 3, together with the number of stops, and only confirmed at step 5. The rest are asked at step 5. Answers may mix: write the user's answer where they gave one and "default" where they did not. Every Answer cell must be filled before `synth_score.py` runs.

| # | Question | Answer | Shibuya default |
|---|---|---|---|
| 1 | Music mood |  | Bright, light mid-tempo groove in F major on the "royal road" progression (B♭maj7–C7–Am7–Dm7, one bar each): soft pad, e-piano stabs, synth bass, kick / snare / clap, lightly swung 16th hats; a pentatonic bell arpeggio joins from 18 s. Intro and return bars are pad + off-beat hats only |
| 2 | Licensed or own track, or fully synthesised (changes the plate if not the default) |  | Fully synthesised with `synth_score.py`. No samples, no licensed music |
| 3 | Tempo and loop length (changes the plate if not the default; asked at step 3 with the number of stops) |  | 120 BPM, 4/4, 36 s = 18 bars (1 intro + 16 groove + 1 return), 500 ms beat = 15 frames at 30 fps |
| 4 | SFX density |  | As shipped: a whoosh on each move to a new shot (9), riser into the drop, drop impact, pre-riser + pop + bell + open hat on each card entrance (5), end riser + impact, one bell per landing pin (5), a tick on each caption entrance that has no bigger hit (4). Nothing on drifts, holds or card exits |
| 5 | Place ambience and signature sound |  | Synthesised street murmur, louder under the flat intro and return, plus a stylised two-note pedestrian-signal chirp, four times, in the intro and return bars |
| 6 | Card and pin sound |  | Pitched pop per card, rising C5 D5 F5 G5 A5 (MIDI 72 74 77 79 81); the same five notes as bells when the pins land, 250 ms apart |
| 7 | Loudness and delivery |  | Mux normalises to −14 LUFS integrated, −1.5 dBTP, LRA 11, 48 kHz AAC 256 kb/s. The synth WAV is 44.1 kHz, 16-bit stereo, peak −1.0 dBFS |
| 8 | End bumper with its own audio after the loop |  | No. The base editions are a 36 s loop with no musical ending |

## Grid

| Loop (s) | BPM | Beats / bar | Bars | Beat (ms) | Frames / beat | Intro bars | Groove bars | Return bars |
|---|---|---|---|---|---|---|---|---|
|  |  |  |  |  |  |  |  |  |
| *Shibuya:* 36 | 120 | 4 | 18 | 500 | 15 at 30 fps | 1 | 2–17 | 18 |

## Segment budget (beats)

List the picture in order and give each segment a length in beats. The total must be a whole number of bars. See Step 1 in the skill.

| # | Segment | Keys (show.js) | Beats | Seconds |
|---|---|---|---|---|
|  |  |  |  |  |

*Shibuya:* intro 4 · drop + drift 4 · move to telephoto 2 · telephoto drift 2 · open move 2 · stop hold 6 × 5 · direct move between stops 2 × 2 · axis swing 3 × 2 · telephoto hold 2 + 1 · open from telephoto 2 × 2 · return 4 · end hold 7 = **72 beats = 18 bars**.

## Timing sheet

| t (s) | Frame | Bar.beat | Picture event | Source in `show.js` | Sound layer | Cue-file field |
|---|---|---|---|---|---|---|
|  |  |  |  |  |  |  |

## Worked example — Shibuya Crossing Short (delete these rows for a new place)

Copied from `show.js` (`KEYS`, `VENUES`, `CAPTIONS`, `END`, `endCard()`) and `score-cues.json`. Rows marked † come from cue key `pickups` (on in the film's cue file).

| t (s) | Frame | Bar.beat | Picture event | Source in `show.js` | Sound layer | Cue-file field |
|---|---|---|---|---|---|---|
| 0.00 | 0 | 1.1 | Loop start; flat picture drifting back to `flat` | `KEYS` 0 `flat2` | Pad (Dm7, intro level), off-beat hats, loud street murmur; the tail of 36–39 s folded in | `groove_bars` [2, 17] |
| 0.10 | 3 | 1.1 +100 ms | — | — | Riser, 1.9 s, ends at the drop | `riser` [0.1, 1.9] |
| 0.15 | 4.5 | 1.1 +150 ms | Hook caption in | `CAPTIONS` hook 150 | Tick | `ticks` |
| 0.35 | 10.5 | 1.1 +350 ms | Flat picture | — | Signal chirp | `piyo` |
| 1.25 | 37.5 | 1.3 +250 ms | Flat picture | — | Signal chirp | `piyo` |
| 1.50 | 45 | 1.4 | Settles on `flat` | `KEYS` 1500 `flat` | — | — |
| 2.00 | 60 | 2.1 | **Drop.** Dolly-zoom opens `flat` → `deep`; "push" caption in | `KEYS` 2000 → 3000; `CAPTIONS` push 2000 | Impact, air noise, 1.0 s rise-and-fall whoosh (300 ↔ 3000 Hz); groove starts; side-chain duck on | `drop` 2.0 |
| 3.00 | 90 | 2.3 | `deep` arrives, drifts to `deep2` | `KEYS` 3000, 4000 | — (groove) | — |
| 4.00 | 120 | 3.1 | Move `deep2` → `nT` (1.0 s), re-flattens at a new yaw | `KEYS` 4000 → 5000 | Whoosh pair, velocity 0.5 | `whooshes` [4.0, 1.0, 0.5] |
| 4.70 | 141 | 3.2 +200 ms | "turn" caption in | `CAPTIONS` turn 4700 | Tick | `ticks` |
| 5.00 | 150 | 3.3 | Telephoto `nT`, drifts to `nT2` | `KEYS` 5000, 6000 | — | — |
| 6.00 | 180 | 4.1 | Open move `nT2` → `nishi` (1.0 s) | `KEYS` 6000 → 7000 | Whoosh pair, 0.6 | `whooshes` [6.0, 1.0, 0.6] |
| 6.50 | 195 | 4.2 | — | — | Card pre-riser (0.5 s, up) | from `card_hits` |
| 7.00 | 210 | 4.3 | **Card 1 in** (Nishimura); hold drifts `nishi` → `nishi2` for 3 s | `VENUES` nishi t0 7000; `KEYS` 7000, 10000 | Pop + bell C5 + octave bell + open hat | `card_hits` [7.0, 72] |
| 7.50 | 225 | 4.4 | (hold) | — | Snare pickup into 8.0 s † | — |
| 10.00 | 300 | 6.1 | Move `nishi2` → `sbux` (1.0 s) | `KEYS` 10000 → 11000 | Whoosh pair, 0.5 | `whooshes` [10.0, 1.0, 0.5] |
| 10.49–10.75 | 314.7–322.5 | 6.1 +490 ms – 6.2 +250 ms | Card 1 exits (260 ms) | `VENUES` nishi t1 10750 | None (exits are silent) | — |
| 11.00 | 330 | 6.3 | **Card 2 in** (Starbucks); hold to `sbux2` | `VENUES` sbux t0 11000; `KEYS` 11000, 14000 | Pop + bell D5 | `card_hits` [11.0, 74] |
| 14.00 | 420 | 8.1 | Axis swing `sbux2` → `dT` (1.5 s), Dogenzaka telephoto | `KEYS` 14000 → 15500 | Whoosh pair, 1.5 s, 0.65 | `whooshes` [14.0, 1.5, 0.65] |
| 14.64–14.90 | 439.2–447 | 8.2 +140 ms – 8.2 +400 ms | Card 2 exits | `VENUES` sbux t1 14900 | None | — |
| 15.30 | 459 | 8.3 +300 ms | "Dogenzaka" caption in (low) | `CAPTIONS` dogenzaka 15300 | Tick | `ticks` |
| 15.50 | 465 | 8.4 | Telephoto `dT`, drifts to `dT2` | `KEYS` 15500, 16500 | Snare pickup into 16.0 s † | — |
| 16.50 | 495 | 9.2 | Open move `dT2` → `loc` (1.0 s) | `KEYS` 16500 → 17500 | Whoosh pair, 0.6 | `whooshes` [16.5, 1.0, 0.6] |
| 17.50 | 525 | 9.4 | **Card 3 in** (L'Occitane); hold to `loc2` | `VENUES` loc t0 17500; `KEYS` 17500, 20500 | Pop + bell F5 | `card_hits` [17.5, 77] |
| 18.00 | 540 | 10.1 | (hold) | — | Pentatonic bell arpeggio starts (bars 10–17) | `lift_bar` 10 |
| 20.50 | 615 | 11.2 | Push up `loc2` → `ushi` (1.0 s) | `KEYS` 20500 → 21500 | Whoosh pair, 0.5 | `whooshes` [20.5, 1.0, 0.5] |
| 20.99–21.25 | 629.7–637.5 | 11.2 +490 ms – 11.3 +250 ms | Card 3 exits | `VENUES` loc t1 21250 | None | — |
| 21.50 | 645 | 11.4 | **Card 4 in** (USHIHACHI); hold to `ushi2` | `VENUES` ushi t0 21500; `KEYS` 21500, 24500 | Pop + bell G5 | `card_hits` [21.5, 79] |
| 23.50 | 705 | 12.4 | (hold) | — | Snare pickup into 24.0 s † | — |
| 24.50 | 735 | 13.2 | Rise and turn `ushi2` → `magT` (1.5 s) | `KEYS` 24500 → 26000 | Whoosh pair, 1.5 s, 0.6 | `whooshes` [24.5, 1.5, 0.6] |
| 25.14–25.40 | 754.2–762 | 13.3 +140 ms – 13.3 +400 ms | Card 4 exits | `VENUES` ushi t1 25400 | None | — |
| 25.70 | 771 | 13.4 +200 ms | "roof" caption in | `CAPTIONS` roof 25700 | Tick | `ticks` |
| 26.00 | 780 | 14.1 | Telephoto `magT`, drifts to `magT2` (0.5 s) | `KEYS` 26000, 26500 | — | — |
| 26.50 | 795 | 14.2 | Open move `magT2` → `mag` (1.0 s) | `KEYS` 26500 → 27500 | Whoosh pair, 0.65 | `whooshes` [26.5, 1.0, 0.65] |
| 27.50 | 825 | 14.4 | **Card 5 in** (MAG8 roof); hold to `mag2` | `VENUES` mag8 t0 27500; `KEYS` 27500, 30500 | Pop + bell A5 | `card_hits` [27.5, 81] |
| 30.50 | 915 | 16.2 | Return `mag2` → `flat` (2.0 s) | `KEYS` 30500 → 32500 | Whoosh pair, 2.0 s, 0.7 | `whooshes` [30.5, 2.0, 0.7] |
| 31.24–31.50 | 937.2–945 | 16.3 +240 ms – 16.4 | Card 5 exits | `VENUES` mag8 t1 31500 | None; snare pickup into 32.0 s † | — |
| 31.60 | 948 | 16.4 +100 ms | — | End riser, 0.9 s, ends on the impact | from `end_impact` |
| 32.50 | 975 | 17.2 | **Return.** Flat picture; "end" caption; end list starts | `KEYS` 32500 `flat`; `END` t0 32500; `CAPTIONS` end | Impact (0.7) | `end_impact` 32.5 |
| 32.65 – 33.65 | 979.5, 987, 994.5, 1002, 1009.5 | 17.2 +150 ms … 17.4 +150 ms | Pins 1–5 drop onto the facades, 250 ms apart | `endCard()`: `END.t0 + 150 + i × 250` | Bells C5 D5 F5 G5 A5, panned left → right | `pin_bells`, `pin_notes` |
| 33.50 | 1005 | 17.4 | — | — | Street murmur starts rising | `murmur_ramps` (derived: last bar − 0.5 s) |
| 34.00 | 1020 | 18.1 | Return bar | — | Groove stops; pad + off-beat hats only | `groove_bars` |
| 34.30 | 1029 | 18.1 +300 ms | Flat picture | — | Signal chirp | `piyo` |
| 35.20 | 1056 | 18.3 +200 ms | Flat picture | — | Signal chirp | `piyo` |
| 35.50 | 1065 | 18.4 | Drift to `flat2` | `KEYS` 35500 | — | — |
| 35.49–35.75 | 1064.7–1072.5 | 18.3 +490 ms – 18.4 +250 ms | End list, pins, caption out | `END` t1 35750 | None | — |
| 36.00 | 1080 = 0 | 1.1 | Loop | `LOOP` 36000 | Everything that rings past 36 s is folded onto 0–3 s | (fold, in the script) |
