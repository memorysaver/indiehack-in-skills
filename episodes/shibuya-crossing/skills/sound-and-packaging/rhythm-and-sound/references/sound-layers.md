# Sound layers, as synthesised on this film

Every sound in the Shibuya score is made in code with numpy: sines, filtered noise and envelopes. There are no samples. The numbers below are copied from [`synth_score.py`](../../picture-and-sound/scripts/synth_score.py), the packaged script. With the film's cue file it reproduces the published track bit for bit (hash in [checks.md](checks.md)).

Read this when you want to change density, swap one layer, or retune a sound without guessing. Change the cue file first. Change code only for what the cue file cannot express, and do it in your own copy of the script.

## Conventions in the script

- **Sample rate** 44 100 Hz. **Output** 16-bit stereo WAV, exactly `bars × 4 × 60 / BPM` seconds (36.000 s = 1 587 600 samples on this film).
- **Random noise** comes from one generator seeded with `109`, so the same script and cue file always give the same file.
- **Placement:** `add(signal, t, gain, pan)` mixes a mono signal into stereo at `t` seconds. Pan is constant-power: left `cos((pan + 1)·π/4)`, right `sin((pan + 1)·π/4)`, both × 1.414, so a centred sound has unity gain on each side. Pan −1 is hard left.
- **Two buses.** The *bed* bus (pad, bass, e-piano) is ducked by the kick. The *main* bus (drums, bells, all effects) is not. The street murmur is added after ducking.
- **Envelopes:** `env(n, a, d, curve)` is a linear attack of `a` seconds, then `exp(−curve · t / d)`.
- **Filtered noise:** `bandnoise(n, lo, hi)` is white noise shaped in the frequency domain by a 6th-order high-pass at `lo` and low-pass at `hi`, normalised to peak 1.
- **Whoosh filter:** a state-variable band-pass (q 0.28) run sample by sample on white noise, its centre frequency swept over the sound. This loop is the slow part of the script (about 3 s total for the film's cue file on the machine used to write this skill).

## Music (the groove)

Groove bars are `groove_bars` in the cue file (this film: bars 2–17). The other bars get only the pad and four off-beat closed hats (gain 0.25, pan +0.3).

| Layer | Bus | How it is made | Placement on this film | Gain / pan |
|---|---|---|---|---|
| Chords | — | "Royal road" progression in F, one chord per bar: B♭maj7 – C7 – Am7 – Dm7 (MIDI roots 46, 48, 45, 50). Chord index is `(bar − first groove bar) mod 4` (the code: `CH[(b - (lo - 1)) % 4]`, `lo` = `groove_bars[0]`), so each 4-bar phrase starts on the drop bar (2, 6, 10, 14 on this film). Bar 1 is Dm7; bar 18 is B♭maj7 | Chords hard-coded in `arrange()`; phase follows `groove_bars` | — |
| Pad | bed | Four chord tones, each three voices detuned −0.4 %, 0, +0.5 %, harmonics 1 / 0.32 / 0.18 / 0.08. Lasts one bar + 0.25 s with 0.25 s linear fade in and out, so bars cross-fade | Every bar, from the downbeat | Velocity 0.5 in groove bars, 0.8 in intro / return; bus gain 0.7 |
| Bass | bed | Six harmonics (1, 0.5, 0.28, 0.16, 0.09, 0.05) plus a sine one octave down at half level; attack 4 ms | Beats 1, 1¾, 2½, 3, 3¾, 4¼, 4½ of each groove bar (offsets 0, 0.75, 1.5, 2, 2.75, 3.25, 3.5 beats): root −12, root, root −12, root −5, root, root −12, root +2 (−2 in bars 4, 8, 12 and 16, on Am7; the code tests `b % 4 != 3` with bars counted from 0) | 0.25, centre |
| E-piano | bed | Phase-modulated sine (modulator at 14× decaying fast, plus 1× decaying slowly), attack 3 ms | Chord stabs at 0, 1.5, 2.5, 3.5 beats into each groove bar, notes strummed 4 ms apart | 0.27; chord tones spread from pan −0.4 to +0.41 |
| Kick | main, drives the duck | Sine sweeping 156 → 46 Hz, decay `e^(−9t)`, 340 ms, plus a 1.5–6 kHz noise click | Beats 1, 2½, 3; plus 4½ (velocity 0.55) on every other bar | 0.8; velocities 1, 0.7, 1 |
| Snare | main | Noise 0.9–8.5 kHz + 196 Hz sine + noise 1.8–5.2 kHz, 260 ms | Beats 2 and 4 | 0.6, pan −0.05 |
| Clap | main | Cue key `clap` (on in the film's cue file). 90 ms noise 1.1–3.8 kHz, 12 ms after each snare, emitted inside the snare loop | Beats 2 and 4 | 0.28, pan +0.2 |
| Snare pickup | main | Cue key `pickups` (on in the film's cue file). Four 16th-note snares with rising velocity (0.5 → 0.86) in the last beat of bars 4, 8, 12 and 16 (the code: `b % 4 == 0 and b > 1`, bars counted from 0, only when that bar is a groove bar), emitted after the arpeggio. The film's original comment says "into each new phrase"; the times are every fourth bar counted from 0 s, which is one bar before the chord phrase restarts. The rule is not tied to `groove_bars` | 7.5, 15.5, 23.5, 31.5 s | 0.3, pan +0.1 |
| Hats | main | Closed: 50 ms noise 7–16 kHz, fast decay. Open: 200 ms, slower decay | Every 16th of each groove bar; odd 16ths are 18 ms late (light swing); an open hat on the "and" of each beat | Open 0.27, closed 0.21; velocity 0.9 open, 0.75 on 8ths, 0.4 on off 16ths; pan −0.25 / +0.35 alternating |
| Bell arpeggio ("lift") | main | Bell (below), 0.34 s, F-major pentatonic F4…A5 (MIDI 65 67 69 72 74 77 79 81), note `(3·s + 2·(bar − 1)) mod 8`, counting bars from 1 and `s` = 0…7 | Eight per bar on the off 16ths (0.125 s after each 8th), from cue key `lift_bar` (10 on this film) to the last groove bar: bars 10–17 (18–34 s) | 0.17, pan ±0.6 alternating |

**Side-chain duck.** Each kick writes a dip into a gain curve that multiplies the bed bus: depth 55 % (the bed drops to 0.45, about −7 dB) at the kick, recovering with a 70 ms time constant over 220 ms. Drums, effects, bells and murmur are not ducked. Bass is on the bed bus, so it ducks too.

## Effects tied to the picture

| Layer | How it is made | Cue-file field | Gain / pan |
|---|---|---|---|
| Camera whoosh | Two whooshes per move. Centre frequency rises and falls over the move (`f0·(f1/f0)^sin(πt)`), envelope `sin(πt)^1.6`, so the loudest point is mid-move. The camera eases between keys (a monotone cubic through all keys in `scene.html`), so mid-move is roughly where it moves fastest (*inferred match; not written down*). Layer A 260 → 4800 Hz; layer B 400 → 6500 Hz at 0.8 velocity, 30 ms later | `whooshes`: `[start, duration, velocity]` | A 0.42 pan −0.6; B 0.3 pan +0.6 |
| Intro riser | Up-sweep: centre `f0·(f1/f0)^(t^0.8)`, 180 → 7000 Hz, envelope `t^2.2`, the last 7 % ramps to silence so it stops dead on the drop | `riser`: `[start, duration]` | 0.5, centre |
| Drop | Impact (sine sweeping 98 → 38 Hz, decay `e^(−3.2t)`, plus noise 0.3–9 kHz, 1.6 s) + "air" noise 5–15 kHz for 1.8 s + a 1.0 s rise-and-fall whoosh, 300 ↔ 3000 Hz (the same shape as a camera whoosh), centred | `drop` | Impact 0.8, air 0.2, whoosh 0.4 |
| Card hit | A 0.5 s up-riser 1500 → 9000 Hz ending on the hit; a **pop** (a thump sweeping 510 → 90 Hz, plus the bell at the card's note, plus the bell an octave up 60 ms later); an open hat | `card_hits`: `[time, MIDI note]` | Riser 0.22; pop 0.55; hat 0.25; centre |
| Bell | Phase-modulated sine: modulator at 3.01× the note, index 1.4 decaying `e^(−9t)`, plus 0.3 of the 2nd harmonic, decay `e^(−6t)` | used by pops, pins, arpeggio | — |
| End impact | A 0.9 s up-riser 600 → 8000 Hz ending on the hit, then impact at 0.7 velocity | `end_impact` | Riser 0.25, impact 0.5 |
| Pin bells | Bell, 0.6 s, 0.7 velocity, one per pin, notes from `pin_notes` in order | `pin_bells`, `pin_notes` | 0.3; pan −0.5, −0.25, 0, +0.25, +0.5 (left to right) |
| Tick | 50 ms, 2100 Hz sine with a fast decay plus a 3–9 kHz noise click | `ticks` | 0.3, centre |
| Signal chirp ("piyo") | A stylised audible pedestrian signal: chirp 2500 → 3500 Hz (50 ms), 35 ms gap, chirp 3100 → 2250 Hz (85 ms); the pair, a 120 ms gap, the pair again | `piyo` | 0.12, pan +0.5 |

## Place ambience

**Street murmur.** Two noise bands, 120–900 Hz (×0.5) and 900–3200 Hz (×0.22), one long render for the whole buffer. Level `0.028 + 0.03 × (intro ramp + return ramp)`: the intro ramp falls from 1 to 0 over the first 2.2 s, the return ramp rises from 0 at 33.5 s to 1 at the loop end (36 s). A slow swell of ±25 % with a 7.2 s period. The right channel is the same noise delayed by 911 samples (about 21 ms) for width.

The 7.2 s period divides the 36 s loop exactly five times, so the swell is continuous across the seam. *Inferred: no note says this was deliberate, but it is what the numbers do.* The 7.2 s period is hard-coded. The ramp times come from cue key `murmur_ramps` `[intro_end, return_start]`; if it is absent they are derived as `drop + 0.2` and `start of last bar − 0.5`, which gives the film's 2.2 s and 33.5 s.

**Fold edge at 3.0 s.** The murmur is rendered for the whole 39 s buffer, so the fold adds the 36–39 s murmur, at full return level, onto 0–3 s. Over 0–3 s the murmur is two independent noises added together, and the folded copy stops abruptly at 3.0 s. On this film the drop (2.0 s) and the groove hide it. In a quieter design it would be an audible step 3 s after the seam.

## Master

1. Murmur and the ducked bed bus are added to the main bus.
2. **Fold:** every buffer is 3 s longer than the loop. The last 3 s are added onto the first 3 s (see the seam section in the skill). The fold length is hard-coded (`sr * 3`).
3. **Soft limit:** `tanh(1.5·x) / tanh(1.5)`. Full scale stays at full scale; louder peaks are rounded off.
4. **Peak scale:** multiply by `0.89 / peak`, so the file peaks at 0.89 (−1.0 dBFS).
5. Write 16-bit PCM.

Loudness normalisation is not done here. It happens once, at the mux, in `compose_overlay.mjs`.

## How the mix was balanced on this film

The film synthesised, measured, rebalanced once, and measured again. The first render measured −10.9 LUFS integrated, −1.0 dBTP, LRA 1.1 LU (ffmpeg `loudnorm` used only as a meter). A band-energy check on 5–15 s of the left channel read the low end hottest: 93.0 / 94.8 / 90.4 / 84.0 / 81.0 / 82.0 / 76.1 dB (20–60, 60–150, 150–400, 400–1k, 1–3k, 3–8k, 8–16k Hz; arbitrary reference). Gains were then changed in one pass:

| Layer | Before | After |
|---|---|---|
| Kick | 0.95 | 0.8 |
| Bass | 0.34 | 0.25 |
| E-piano | 0.17 | 0.27 |
| Bell arpeggio | 0.11 | 0.17 |
| Hats (open / closed) | 0.2 / 0.16 | 0.27 / 0.21 |
| Snare | 0.5 | 0.6 |
| Pad bus | 0.5 | 0.7 |

After the change the same bands read 92 / 93 / 92 / 86 / 82 / 83 / 78 dB (20–60, 60–150, 150–400, 400–1k, 1–3k, 3–8k, 8–16k Hz): less sub, more mids and top. The shipped values are the "after" column. *Why: not written down. Inferred: a lighter low end for phone speakers and to leave room for the effects.*

## Swapping or thinning a layer

| You want to… | Do this |
|---|---|
| Fewer whooshes | Delete rows from `whooshes`. Keep the ones on axis swings and the return. |
| No card pre-riser or open hat | Code: the three `add` lines under `card_hits` in `arrange()` |
| Sound on card exits | Not in the film. Code: add a new cue list and a short falling sweep |
| A different signature sound | Replace `piyo()` with your own synthesised function, keep the `piyo` list for times. Do not paste in a field recording you do not have rights to |
| Different chords or key | Edit `CH` and `PENTA` in `arrange()`, and choose `card_hits` / `pin_notes` from the new scale |
| No groove at all (ambient) | Set `groove_bars` to an empty range (for example `[99, 0]`); pads and off-beat hats remain in every bar. The chord phase follows `groove_bars[0]`, so the chord order shifts too |
| No clap or no pickups | Set `"clap": false` or `"pickups": false` in the cue file. The noise sequence changes, so the file is then no longer bit-identical to the published track |
| The arpeggio earlier or later | `lift_bar` in the cue file (bar counted from 1) |
