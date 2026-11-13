---
name: rhythm-and-sound
description: Use when designing or changing the music and sound effects for the Shibuya Crossing Short (or a film made the same way). Use it twice. First, Step 1 (the beat grid) when the camera keys are written, before the picture plate is rendered: ask tempo and loop length, then put moves, holds, cards, the drop and the loop return on bars and beats. Second, Steps 0 and 2–7 after the venue-card times are locked and before any score is synthesised: ask how the music and sound should be done, map picture events to sounds, layer synthesised effects, keep the loop seam clean, set loudness and check sync. If the user says "use defaults", reproduce the Shibuya score exactly.
---

# Rhythm and sound

## What this step does, in one paragraph

The picture already has a clock: `show.js` holds the loop length, the 500 ms beat, the camera keys, the card times and the caption times. This skill turns that clock into a score. You decide the tempo and the loop, give every picture event a bar and beat, choose which sound marks it, and write those times into a cue file that [`synth_score.py`](../picture-and-sound/scripts/synth_score.py) renders into a looping WAV. On the Shibuya Crossing Short this was a fully synthesised 36 s loop at 120 BPM: a light groove on four chords, a whoosh on every camera move, a drop when the flat picture opens, a pitched pop on each card, and five bells as the pins land. With the shipped cue file the script reproduces that published track bit for bit. Running the script, laying the overlay and muxing stay in [picture-and-sound](../picture-and-sound/SKILL.md). Card times come from [venue-cards](../venue-cards/SKILL.md).

**When this skill is used.** Twice in the pipeline:

| Pipeline step | Steps of this skill | Why then |
|---|---|---|
| 3 — camera keys and storyboard, before the plate | **Q3 of the interview** (tempo and loop length, asked with the number of stops), then **Step 1** (the grid) | The keys are baked into `base.mp4`. A new grid after the plate means a new plate. |
| 5 — after venue-card times are locked | **Step 0** (the rest of the interview; Q3 is only confirmed), then **Steps 2–7** | Card times drive the cues. Nothing is synthesised before the interview is written down. |

**The timing sheet lives at `$PROJ/out/TIMING.md`.** Copy [templates/timing-sheet.md](templates/timing-sheet.md) there at step 3. The pipeline, the synth guard and QA all look for it at that path.

**Do not write a cue file, edit `synth_score.py`, or synthesise a track until the interview below has been answered and written into `$PROJ/out/TIMING.md`** (or the user has said "use defaults", and that is written down).

## Step 0 — Ask how the music and sound should be done

Ask **all of the questions below in one message**, then wait for the reply. Put the answers in the "Score decisions" block of `$PROJ/out/TIMING.md`. Then fill the sheet.

Q3 (tempo and loop length) was already asked at pipeline step 3. Here, only confirm it: repeat the recorded answer in the message and ask whether it still stands.

If the user says **"use defaults"** (or "same as Shibuya", or "just do what the film did"), apply the default after each question, write those defaults into the sheet, and go on. Do not skip the write-down.

**Answers may mix.** Take each stated answer and the default for the rest, and write down which is which ("default" in the Answer cell where they gave none).

If they already answered some of the questions in the conversation, confirm those answers and only ask what is still open. Do not invent a style they did not pick.

**In a non-interactive or headless run, stop.** Never assume "use defaults" just to keep going. The one exception: the user has already said to reproduce this film with its defaults, the supplied base edition (「用預設」 at this STOP, or once for the whole run) — then apply the defaults and record them as the user's choice. The synth guard (Step 3) refuses to run until every answer is recorded.

1. **What should the music feel like?** Mood, genre, energy, any reference they like.
   *Default (this film): a bright, light mid-tempo groove in F major on the "royal road" progression (B♭maj7–C7–Am7–Dm7, one bar each — the film's code names it that; it is a staple of J-pop). Soft pad, e-piano stabs, synth bass, kick / snare / clap with a snare pickup every fourth bar, lightly swung 16th hats. A pentatonic bell arpeggio joins in the second half. The flat-picture intro and return bars carry only the pad and off-beat hats.*

2. **Licensed or their own track, or fully synthesised?** (changes the plate if not the default)
   *Default: fully synthesised with `synth_score.py`. No samples, no sample library, no licensed music. The credit line is "soundtrack: synthesised".*

3. **Tempo and loop length?** (BPM, and how long the loop is; changes the plate if not the default.) Asked at step 3 with the number of stops; confirmed here.
   *Default: 120 BPM in 4/4, a 36 s loop = 18 bars: one intro bar, sixteen groove bars (four 4-bar phrases), one return bar. A beat is 500 ms = 15 frames at 30 fps. Five stops.*

4. **How dense should the sound effects be?** Sparse (drop, cards, end only), as shipped, or busier.
   *Default: as shipped — a whoosh on each move to a new shot (9), a riser into the drop, the drop impact, a pre-riser + pop + bell + open hat on each card entrance (5), an end riser and impact, one bell per landing pin (5), and a tick on each caption entrance that has no bigger hit (4). Nothing on slow drifts, holds or card exits.*

5. **Place ambience and a signature sound?** Something that belongs to this place.
   *Default: a synthesised street murmur, louder under the flat intro and the return, plus a stylised two-note pedestrian-signal chirp, four times, in the intro and return bars. A new place's signature sound is synthesised too, unless the user owns a recording.*

6. **Card and pin sound?** Pitched or unpitched, rising or not.
   *Default: a pitched pop on each card, rising C5 D5 F5 G5 A5 (F-major pentatonic); the same notes, in card order, as bells when the pins land at the end, 250 ms apart and panned left to right.*

7. **Loudness and delivery?**
   *Default: the mux normalises to −14 LUFS integrated, −1.5 dBTP true peak, LRA 11, and writes 48 kHz AAC at 256 kb/s. The synthesised WAV is 44.1 kHz, 16-bit stereo, peaking at −1.0 dBFS.*

8. **Does any edition add an end bumper with its own audio after the loop?**
   *Default: no. The base editions are a 36 s loop with no musical ending. A bumper is a channel-edition choice; `synth_score.py` does not make one (see "The two scripts").*

### What each non-default answer changes

The cue file covers times, notes, which effects fire, and a few placement keys. Everything else is code in `synth_score.py`. Copy the script into your work directory before you edit it; do not change the repo copy.

| Answer | What to change |
|---|---|
| Another mood (Q1) | `CH` (chords) and `PENTA` in `arrange()`, the instrument functions, and the gains. Keep the grid. `clap` and `pickups` are cue keys. |
| A licensed or own track (Q2) | The film never did this, and a full procedure for conforming the picture to a track (beat detection, retiming keys) is **out of scope** for this skill. What follows from the answer: BPM and loop come from the track, so the keys and the plate depend on it; credit the track in [qa-and-publish](../../qa-and-publish/SKILL.md). `synth_score.py` has no effects-only mode; effects over a track need the bar loop removed from `arrange()` and your own mix. |
| Another tempo or loop length (Q3) | `LOOP`, `BEAT`, `KEYS`, `VENUES`, `CAPTIONS` and `END` in `show.js` (then a new plate); `bpm`, `bars`, `groove_bars` and every time in the cue file. Keep the loop a whole number of seconds. `LOOP` in the copied `work/show.js` is the one film length: `render_chunks.sh` (its `DUR`, and the `START`/`END` range), `render_portrait.mjs` (default `--to`) and `compose_overlay.mjs` (default `--duration`, and the range check for `--from`) all read it, so no extra flag is needed; `DUR=` / `--to=` / `--loop=` only override it. The score must match too: `bars` × 4 × `BEAT` = `LOOP`, so `synth_score.py` writes a WAV of that length. Placement in `synth_score.py`: the chord cycle restarts on `groove_bars[0]` (the drop bar; the code is `CH[(b - (lo - 1)) % 4]`, which on this film is `CH[(b - 1) % 4]`); the arpeggio starts at cue key `lift_bar`; the murmur ramps come from cue key `murmur_ramps`, or are derived as `drop + 0.2` and `start of last bar − 0.5`. Still hard-coded: if `pickups` is on, they fall in the last beat of every fourth bar counted from 0 s (`b % 4 == 0 and b > 1`), not counted from the drop; the extra kick on beat 4½ falls on every other bar (`b % 2`); the fold is 3 s; the murmur swell is 7.2 s. |
| Sparser or denser effects (Q4) | Add or delete rows in `whooshes`, `ticks`, `piyo`; `clap` / `pickups` true or false. Pre-riser and open hat on cards, and any sound on exits, are code. |
| Another ambience or signature (Q5) | Murmur bands and levels in `arrange()`; replace `piyo()` with your own synthesised function and keep the `piyo` list for its times. |
| Other card / pin notes (Q6) | `card_hits` notes and `pin_notes`. More than five stops: continue up the same scale (for F-major pentatonic: 84, 86 …). *Suggestion; the film had five.* |
| Another loudness target (Q7) | The `loudnorm=` string in `compose_overlay.mjs`. |
| A bumper (Q8) | `compose_overlay.mjs --tail=<clip> --audio=<longer wav>`: the WAV must cover loop + bumper. Write the bumper audio yourself. |

Any non-default answer means the published-track hash (in [references/checks.md](references/checks.md)) no longer applies. Layer-by-layer detail is in [references/sound-layers.md](references/sound-layers.md).

## Step 1 — Design the beat grid (pipeline step 3, before the plate)

Do this when the camera keys are written, not after the plate. **First stop and ask Q3 (tempo and loop length) together with the number of stops**, in one message, and wait; in a headless run, stop, unless the user has already chosen this film's defaults. With the defaults, this film's keys in `show.js` already sit on the grid; nothing new is written. Copy the timing sheet to `$PROJ/out/TIMING.md` and write the answer into Q3 of its "Score decisions" block and the "Grid" table.

This film's grid lives in `show.js` (`LOOP = 36000, BEAT = 500`) and was set when the camera keys were written. The procedure below is how to rebuild it for a new place. The reasons in italics are *inferred from the film's numbers; they were not written down at the time.*

1. **List the picture in order** from the storyboard, and give each segment a length in beats. Start from this film's lengths:

   | Segment | This film | Beats |
   |---|---|---|
   | Flat intro (hook readable) | 0–2.0 s | 4 (one bar) |
   | Drop: dolly-zoom open, then drift | 2.0–4.0 s | 4 |
   | Move to a telephoto corner view | 4.0–5.0 s | 2 |
   | Telephoto drift (reads flat) | 5.0–6.0 s | 2 |
   | Open move to the first stop | 6.0–7.0 s | 2 |
   | Each stop: slow-rotation hold, card on | 3.0 s × 5 | 6 each |
   | Direct move between stops | 10–11, 20.5–21.5 s | 2 |
   | Axis swing to a new telephoto view | 14–15.5, 24.5–26 s | 3 |
   | Telephoto hold on the new axis | 15.5–16.5 s; 26.0–26.5 s | 2; 1 |
   | Open move from telephoto to a stop | 16.5–17.5, 26.5–27.5 s | 2 |
   | Return to the flat picture | 30.5–32.5 s | 4 |
   | End hold: pins, list, credits | 32.5–36.0 s | 7 |
   | **Total** | | **72 = 18 bars** |

2. **Pick a BPM whose beat is a whole number of frames.** At 30 fps: 90 BPM = 20 frames, 100 = 18, 120 = 15, 150 = 12. 120 BPM gave 500 ms beats and 15-frame beats. *Inferred: whole-frame beats keep every key on a frame.*

3. **Check the holds in seconds.** A stop hold of 6 beats is 3.0 s of camera at 120 BPM; the card stays on 3.75–4.0 s because it runs on into the next move. Venue cards were held about 3.5–4 s and that is a floor. At a faster tempo, add beats to the hold; do not shorten the card.

4. **Round the total to whole bars.** Prefer one intro bar, whole 4-bar phrases, and one return bar (this film: 1 + 16 + 1). The groove then starts on the drop, the chord cycle restarts every four bars from the drop, and the seam falls inside two quiet bars. If you are a few beats short, lengthen a telephoto hold or the end hold, not the intro.

5. **Put the drop on bar 2, beat 1.** Here, 2.0 s. If you need a longer intro, set `groove_bars[0]` to the drop bar so the chords still restart there.

6. **Put every key on a beat, not necessarily on a bar.** On this film the 1.5 s Dogenzaka swing pushed everything after it by one beat. The first-half moves start on beat 1 (4.0, 6.0, 10.0, 14.0 s) and the second-half moves on beat 2 (16.5, 20.5, 24.5, 26.5, 30.5 s). Cards land on beat 3 (7.0, 11.0 s) or beat 4 (17.5, 21.5, 27.5 s). The film kept that.

7. **Write the keys and times into `show.js` first**, fill the segment budget in `$PROJ/out/TIMING.md`, then render the plate. Card times are locked later in venue-cards, and the score is derived after that. The score follows the picture; never retime a cue on its own.

When the number of stops or the hold lengths change, redo the segment table, re-add the beats, and go back to 2–4.

## Step 2 — Map picture events to sounds

Fill one row per event in `$PROJ/out/TIMING.md`. The template's worked example is the whole Shibuya sheet, with frame numbers and bar/beat for every row. The mapping rules this film used:

| Picture event | Sound | Rule on this film |
|---|---|---|
| Loop start, flat picture | Pad, off-beat hats, louder street murmur, signal chirps | No groove in bar 1 |
| Run-up to the open | Up-riser ending on the drop | 0.1 s → 2.0 s |
| Flat picture opens (dolly-zoom) | **Drop**: impact, air noise, a 1.0 s rise-and-fall whoosh (300 ↔ 3000 Hz); groove starts | On the first open move, bar 2 beat 1 |
| A move to a **different** shot | Whoosh pair, length = move length | Every `KEYS` pair whose next key is a different base shot, except the first open move (the drop has its own whoosh). None on drifts to a `…2` sibling |
| Slow-rotation hold | Nothing extra; the groove carries it | — |
| Card enters | 0.5 s pre-riser, pop on the card's note, open hat | On `VENUES[].t0`, which is also the open key |
| Card exits | Nothing | Exits run 260 ms and end off the grid (10.75, 14.9 s …) |
| Caption enters | Tick | Only captions with no bigger hit (0.15, 4.7, 15.3, 25.7 s). Off the grid; the tick follows the caption |
| Every fourth bar | Snare pickup in its last beat | 7.5, 15.5, 23.5, 31.5 s (`pickups`) |
| Second half | Pentatonic bell arpeggio | From bar 10 (18 s), just after card 3 (`lift_bar`) |
| Return to the flat picture | Up-riser, then impact | Impact on `END.t0` (32.5 s, bar 17 beat 2) |
| Pins land | One bell per pin, card notes in order, left → right | `END.t0 + 150 + 250·i` ms, as `endCard()` draws them |
| Return bar | Groove stops; pad, hats, murmur rises, chirps | Bar 18 (34 s) |

Whoosh velocities on this film were 0.5–0.7: 0.5 on short lateral moves, 0.6–0.65 on opens and axis swings, 0.7 on the 2 s return. *No rule was written down; that reading is inferred.*

## Step 3 — Write the cue file and synthesise

Copy [`score-cues.json`](../picture-and-sound/templates/score-cues.json) to your work directory and edit the copy from the timing sheet. Every time comes from `show.js` (milliseconds there, seconds here):

| Field | From | This film |
|---|---|---|
| `bpm`, `bars` | `BEAT`, `LOOP`: bars = LOOP / (4 × BEAT) | 120, 18 |
| `groove_bars` | `[drop bar, bars − 1]`, counted from 1 | [2, 17] |
| `lift_bar` | Bar where the bell arpeggio starts | 10 |
| `clap`, `pickups` | Q1 | true, true |
| `drop` | Start of the first open move | 2.0 |
| `riser` | `[0.1, drop − 0.1]` | [0.1, 1.9] |
| `whooshes` | `[key time, gap to next key, velocity]` for each move to a different shot, except the first open move | 9 rows |
| `card_hits` | `[VENUES[].t0, MIDI note]` | 7.0/72 … 27.5/81 |
| `end_impact` | `END.t0` | 32.5 |
| `pin_bells` | `END.t0 + 150 + 250·i` | 32.65 … 33.65 |
| `pin_notes` | Card notes in order | 72 74 77 79 81 |
| `ticks` | Caption `t0` without a bigger hit | 0.15, 4.7, 15.3, 25.7 |
| `piyo` | Inside the intro and return bars | 0.35, 1.25, 34.3, 35.2 |
| `murmur_ramps` (optional) | `[intro_end, return_start]`; omit to derive from `drop` and the last bar | omitted (→ 2.2, 33.5) |

Copy the template, then edit it:

```
cd $PROJ/work
cp $EPISODE/skills/sound-and-packaging/picture-and-sound/templates/score-cues.json score-cues.json
# edit score-cues.json from the timing sheet; leave it as is only for "use defaults"
```

**After the interview is written into the timing sheet** — the guard refuses to synthesise until `$PROJ/out/TIMING.md` exists with every "Score decisions" answer filled:

```
cd $PROJ/work
python3 $EPISODE/skills/sound-and-packaging/rhythm-and-sound/scripts/check_timing_sheet.py "$PROJ/out/TIMING.md" && \
python3 $EPISODE/skills/sound-and-packaging/picture-and-sound/scripts/synth_score.py \
  score-cues.json audio/track.wav
# -> wrote audio/track.wav 36.0 s  peak 0.89 rms …
```

Needs only Python 3 and numpy. It is deterministic: same cue file, same WAV. With the unedited film cue file it writes the published track exactly (peak 0.89, rms 0.249, hash in [references/checks.md](references/checks.md)).

## Step 4 — Layers

Three groups, two buses. Full recipes, gains and pans are in [references/sound-layers.md](references/sound-layers.md).

- **Music.** Pad, bass and e-piano on a *bed* bus that ducks under each kick (to about −7 dB, 70 ms recovery). Kick, snare, clap, pickups, hats and the bell arpeggio on the main bus. Groove bars only, except the pad.
- **Picture effects.** Whoosh pairs (band-passed noise swept up and back down, panned wide), risers (swept up, stopping dead on the hit), the impact (falling sub sine plus noise), pops (falling thump plus an FM bell and its octave), pin bells, ticks. None are ducked.
- **Place.** Two-band street murmur with a slow 7.2 s swell, louder in the intro and return; the signal chirp.

To change density or swap a layer, see the table at the end of that reference.

## Step 5 — Keep the loop seam clean

What the film did:

- **Fold.** The script renders 3 s past the loop end and adds those 3 s back onto the start before the soft limiter. Only two things actually cross the seam: the last pad's 0.25 s tail and the street murmur. Both continue as one sound.
- **Arrange around it.** The groove stops at the return bar and restarts on the drop, so the seam sits inside 4 s of pad, hats and street sound. Nothing percussive crosses it.
- **Make slow things periodic.** The murmur swell (7.2 s) divides 36 s exactly. *Inferred as intent.* If you change the loop, pick a swell period that divides it.
- **Mind the second edge.** The fold moves the buffer edge to 3.0 s: the folded 36–39 s murmur (at full return level) stops there abruptly, on top of the start's own murmur. On this film the drop and the groove hide it. Keep something busy there, or fade the last 3 s of slow layers, if your design is quiet after the drop.
- **Measure.** The film printed the first and last 50 ms RMS (0.126 / 0.16). Re-measured for this skill, the sample jump across the seam is 0.003 / 0.004, smaller than most ordinary steps between neighbouring samples (median 0.014): no click.

No listening pass is recorded in the film's files. Do one. The commands and the pass marks are in [references/checks.md](references/checks.md), section 4.

## Step 6 — Mix and loudness

Numbers actually used:

| Stage | Setting | Where |
|---|---|---|
| Synth master | Soft limit `tanh(1.5x)/tanh(1.5)`, then scale to peak 0.89 (−1.0 dBFS); 44.1 kHz, 16-bit stereo WAV | `synth_score.py` |
| Mux | `loudnorm=I=-14:TP=-1.5:LRA=11`, single pass, then `aresample=48000`; AAC 256 kb/s | `compose_overlay.mjs` |

| Measured | Integrated | True peak | LRA |
|---|---|---|---|
| First render, before the gain rebalance (then) | −10.9 LUFS | −1.0 dBTP | 1.1 LU |
| Shipped WAV (for this skill) | −10.6 LUFS | −1.0 dBTP | 1.1 LU |
| Published English edition (for this skill) | −14.0 LUFS | −3.4 dBTP | 1.1 LU |

Between the first render and the shipped one the film lowered kick and bass and raised e-piano, hats, snare, pad and bells after a band-energy check. The before/after table is in [references/sound-layers.md](references/sound-layers.md). Loudness is set once, at the mux; do not normalise in the synth as well.

## Step 7 — Check sync

The film's sync rested on copying times from `show.js` and then measuring. Run these in order (commands in [references/checks.md](references/checks.md)):

1. With "use defaults", confirm the published-track hash first.
2. Trace every cue-file time to `show.js`.
3. Frame check: at 30 fps, card *k*'s pop is on frame `t0 × 30` (210, 330, 525, 645, 825). On that frame the header dot for card *k* turns red (the frame-exact anchor); the card itself is first visible on the next frame. Pull those frames from an edition and look.
4. Onset check: energy in the 100 ms after each big cue vs before. The film read +5.0 to +9.5 dB.
5. Seam and loudness, as above.

## The two scripts

The packaged `synth_score.py` reproduces the published track exactly (36.000 s, SHA-256 in [references/checks.md](references/checks.md)); the original inline script is not shipped. **Run `synth_score.py`.**

The film first synthesised with an inline audio script whose cue times were written straight into the code. `synth_score.py` is that script with the cue times moved into `score-cues.json` and a few placement keys added (`groove_bars`, `lift_bar`, `clap`, `pickups`, `murmur_ramps`); their defaults in the shipped cue file give the same file, bit for bit. The inline script also had a brand bumper option for one channel edition (4.5 s after the loop, with its own whoosh, a landing hit and a held chord). That audio is not part of this method and is not in this repo.

## Quality bar

- [ ] Q3 (tempo and loop length) was asked at pipeline step 3 with the number of stops, before the plate
- [ ] The interview was asked in one message (or the user chose the defaults), never assumed in a headless run, and every answer is written in the "Score decisions" block of `$PROJ/out/TIMING.md`; `check_timing_sheet.py` passes
- [ ] "Use defaults" reproduces the published-track hash
- [ ] Loop length = bars × beats × beat length, and the beat is a whole number of frames
- [ ] Every camera key and card entrance is on a beat; card holds are still at least about 3.5 s
- [ ] Every cue-file time traces to `show.js`; no cue was retimed on its own
- [ ] Every move to a new shot (except the drop) has a whoosh of the move's length; drifts and exits are silent (unless the interview chose otherwise)
- [ ] The groove stops and restarts so the seam sits in a quiet stretch; the seam jump is about the size of an ordinary sample step; nothing steps at 3.0 s; the loop was listened to
- [ ] WAV is exactly the loop length; edition is −14 LUFS, ≤ −1.5 dBTP, 48 kHz
- [ ] Nothing in the track is sampled or licensed unless the interview said so, and then it is credited

## Hand-off

Give `audio/track.wav`, `$PROJ/out/TIMING.md` and your `score-cues.json` to [picture-and-sound](../picture-and-sound/SKILL.md) for the mux. Give the seam and loudness numbers to [qa-and-publish](../../qa-and-publish/SKILL.md), plus a credit line: "soundtrack: synthesised", or the licence of any track the user chose.
