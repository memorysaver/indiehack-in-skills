# Sync, seam and loudness checks

What this film checked, the numbers it got, and the same checks written so you can run them on a new score. Nothing here is a separate tool. The film ran short inline snippets after synthesising; these are those snippets, tidied.

Run them from the work directory, after `synth_score.py` has written `audio/track.wav` and, for the last section, after `compose_overlay.mjs` has written an edition.

## 0. Reproduction hash

The published track is 36.000 s, 44.1 kHz, 16-bit stereo, SHA-256
`bca056ac86e03d2cec081399f0dd9f2dbee8916de08f9810eb38cce26197293d`.

`synth_score.py` with the shipped [`score-cues.json`](../../picture-and-sound/templates/score-cues.json) (`clap` and `pickups` on) reproduces it bit for bit. Use this to confirm your install before you change anything:

```
python3 $EPISODE/skills/sound-and-packaging/picture-and-sound/scripts/synth_score.py \
  $EPISODE/skills/sound-and-packaging/picture-and-sound/templates/score-cues.json shibuya_check.wav
# -> wrote shibuya_check.wav 36.0 s  peak 0.89 rms 0.249
sha256sum shibuya_check.wav   # or: shasum -a 256 on macOS
rm shibuya_check.wav
```

A different hash with the unchanged cue file means a different numpy FFT or random-generator build, or an edited script. The sound is still correct if the onset, seam and loudness checks below pass.

Labels used below:

- **Measured then**: printed during the film's build, 2026-11-10.
- **Measured for this skill**: re-measured from the film's shipped files while writing this skill.
- **Not recorded**: the film's files hold no trace of it. It is a recommendation, not a record.

## 1. Cue file against `show.js` (by eye)

The score has no timing of its own. Every cue time is a copy of a time in `show.js`. Before you synthesise, check each line of the cue file against its source, using the timing sheet:

| Cue field | Must equal |
|---|---|
| `bpm`, `bars` | `LOOP` and `BEAT`: `bars × 4 × BEAT = LOOP` (18 × 4 × 500 = 36 000) |
| `drop` | The time the first open move starts (`KEYS` 2000 `flat` → 3000 `deep`) |
| each `whooshes` row | A `KEYS` time where the next key is a different base shot, except the first open move (the drop has its own whoosh); duration = gap to that next key |
| each `card_hits` time | `VENUES[].t0 / 1000`, same order |
| `end_impact` | `END.t0 / 1000` |
| `pin_bells` | `(END.t0 + 150 + 250 × i) / 1000`, the start of each pin in `endCard()` |
| `ticks` | `CAPTIONS[].t0 / 1000` for captions that do not already start on the drop or the end impact |

If a time changed in `show.js` (a hold got longer, a stop was added), change it here too. On this film every row matched.

## 2. Frame check (picture side)

At 30 fps a 500 ms beat is 15 frames and a bar is 60. Frame *n* is drawn at `n × 1000 / 30` ms (that is how `compose_overlay.mjs` steps the overlay).

Worked through for card 1 (`t0` = 7000 ms, frame 210):

- Frame 210: card alpha 0, so the card is **not yet visible**; header dot 1 turns red and pops (the header uses `ms >= t0`). The pop starts on this frame. The dot is the frame-exact sync anchor.
- Frame 211 (7033 ms): first frame with the card, at about 20 % opacity.
- Frame 222 (7400 ms): the 380 ms entrance has settled.

So the pop lands with the header dot and leads the first visible card frame by one frame (33 ms). That is how the film shipped. The same holds for each pin bell: pin 1's bell is at 32.65 s (frame 979.5), and the pin is first drawn on frame 980.

To look at it, pull the frames around a cue from an edition and read them:

```
ffmpeg -i ../out/shibuya-scramble_en.mp4 \
  -vf "select='between(n\,209\,212)+eq(n\,222)'" -fps_mode passthrough \
  -frame_pts 1 stills/sync_card1_%04d.png
```

With `-frame_pts 1` each file is named by its frame number (`sync_card1_0210.png` is frame 210). Without it, `%04d` just counts the files written (0001–0005), so `…_0005.png` would be frame 222. Older ffmpeg builds without `-fps_mode` take `-vsync 0` instead.

Repeat for each card hit, the drop (frame 60), the return (frame 975) and the first pin (frames 979–981). If a card appears before its pop, or more than a couple of frames after it, the cue file and `VENUES` disagree.

## 3. Onset check (sound side)

The film compared the energy in the 100 ms after each big cue with the 100 ms before it. A cue that is really in the file shows a clear rise.

```
python3 - <<'EOF'
import json, wave, numpy as np
cues = json.load(open("score-cues.json"))
w = wave.open("audio/track.wav"); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2) / 32768
rms = lambda a, b: np.sqrt((x[int(a*sr):int(b*sr)] ** 2).mean()) + 1e-9
for t in [cues["drop"], *[c[0] for c in cues["card_hits"]], cues["end_impact"]]:
    print(f"{t:6.2f}s  {20*np.log10(rms(t, t+.1) / rms(t-.1, t)):+.1f} dB")
EOF
```

| Cue (s) | 2.0 | 7.0 | 11.0 | 17.5 | 21.5 | 27.5 | 32.5 |
|---|---|---|---|---|---|---|---|
| Measured then (original audio script) | +9.3 | +9.5 | +8.6 | +5.0 | +5.4 | +5.0 | +6.1 |
| Measured for this skill (`synth_score.py`, film cue file: identical file, identical values) | +9.3 | +9.5 | +8.6 | +5.0 | +5.4 | +5.0 | +6.1 |

No pass mark was written down. The cards from 17.5 s on read about 4 dB lower; they land on beat 4 instead of beat 3, which is the obvious difference (not investigated further). *Suggestion, not a film rule:* treat a cue that rises less than about +3 dB as buried, and raise its gain or thin what is around it.

## 4. Loop seam

**How the seam is made.** The script renders into buffers 3 s longer than the loop. Only two things ring past the loop end: the last pad's 0.25 s tail (bar 18 runs 34 s + 2.25 s = 36.25 s) and the street murmur from 36 to 39 s. Both are added back onto the first 3 s before the soft limiter. The last chirp (35.2 s, 0.46 s long) ends at 35.66 s, inside the loop. The music also helps: the groove stops at the start of the return bar (34 s) and restarts on the drop (2 s), so the seam sits in the middle of 4 s of pad, hats and street sound, with nothing percussive across it. The murmur swell (7.2 s) divides the loop exactly.

**The second edge, at 3.0 s.** The fold moves the buffer edge to 3.0 s: over 0–3 s the murmur is two independent noises, and the folded copy stops abruptly at 3.0 s. On this film the drop and the groove hide it. Keep something busy there, or fade the last 3 s of slow layers, if your design is quiet after the drop.

**Measured then:** RMS of the first and last 50 ms of `track.wav`: 0.126 and 0.16. The film printed these and moved on.

**Measured for this skill:** in the shipped `track.wav` the jump from the last sample to the first is 0.003 / 0.004 (left / right): smaller than about 85 % of the ordinary steps between neighbouring samples in the same file (median 0.014, 99th percentile 0.20 / 0.17). `synth_score.py` with the film's cue file writes the same file, so the same numbers. With `clap` and `pickups` off the jump was 0.015 / 0.008, about the median. Neither has a click.

```
python3 - <<'EOF'
import wave, numpy as np
w = wave.open("audio/track.wav"); x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2) / 32768
print("first / last 50 ms rms", np.sqrt((x[:2205]**2).mean()).round(3), np.sqrt((x[-2205:]**2).mean()).round(3))
d = np.abs(np.diff(x, axis=0))
print("seam jump", np.abs(x[0] - x[-1]).round(4), " neighbour step median", np.median(d, axis=0).round(4), " p99", np.percentile(d, 99, axis=0).round(3))
EOF
```

Pass (*suggested; the film wrote no threshold*): the seam jump is well inside the ordinary neighbour steps (below their 99th percentile; this film's renders sit near or below the median), and the two 50 ms RMS values are in the same range.

**Listening:** *not recorded* in the film's files. Do it anyway: `ffplay -loop 0 -nodisp audio/track.wav` and listen through the seam at least three times, then once more on the muxed edition (the video player's loop is what viewers hear). Listen for a click, a gap, or a level jump in the street murmur.

The picture seam is checked separately by `qc_loop.py` in [qa-and-publish](../../../qa-and-publish/SKILL.md).

## 5. Loudness and format

**Synth output.** Measure the WAV before the mux:

```
ffmpeg -hide_banner -i audio/track.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=summary -f null - 2>&1 | grep -E "Input (Integrated|True Peak|LRA)"
```

| File | Integrated | True peak | LRA | Format |
|---|---|---|---|---|
| First render, before rebalance (measured then) | −10.9 LUFS | −1.0 dBTP | 1.1 LU | 44.1 kHz, 16-bit stereo |
| Shipped `track.wav` (measured for this skill) | −10.6 LUFS | −1.0 dBTP | 1.1 LU | 44.1 kHz, 16-bit stereo, 36.000 s |
| `synth_score.py` with the film cue file | identical file (see section 0) | | | |

**Mux.** `compose_overlay.mjs` runs `loudnorm=I=-14:TP=-1.5:LRA=11` (single pass) then `aresample=48000`, and encodes AAC at 256 kb/s. ffmpeg's `loudnorm` works at a high internal sample rate, which is why the explicit resample follows it (*inferred reason; the code does not say*).

| Published file (measured for this skill) | Integrated | True peak | LRA | Audio |
|---|---|---|---|---|
| English edition, 36.0 s | −14.0 LUFS (`loudnorm` meter); −13.9 (`ebur128`) | −3.4 dBTP | 1.0–1.1 LU | AAC, 48 kHz, stereo |
| Traditional Chinese edition | −13.9 LUFS (`ebur128`) | — | 1.0 LU | AAC, 48 kHz |
| A channel edition with a 4.5 s bumper | −14.1 LUFS (`ebur128`) | — | 3.4 LU | AAC, 48 kHz, 40.5 s |

To measure an edition:

```
ffmpeg -hide_banner -nostats -i ../out/shibuya-scramble_en.mp4 -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p'
ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate,channels,codec_name,duration -of compact=p=0 ../out/shibuya-scramble_en.mp4
```

Pass (*suggested; the film set the targets in the mux but wrote no tolerance*): integrated within about ±0.5 LU of −14, true peak at or below −1.5 dBTP, 48 kHz, audio duration equal to the picture (36.000 s on a loop edition).

## Checklist

- [ ] With "use defaults": the WAV's SHA-256 matches the published track (section 0)
- [ ] Every cue-file time traced to `show.js` (section 1)
- [ ] Card frames: the pop and the header dot both land on frame `t0 × 30`; the card is visible from the next frame (section 2)
- [ ] Every big cue shows a clear energy rise (section 3)
- [ ] Seam jump well inside the ordinary neighbour steps; listened through the loop three times (section 4)
- [ ] WAV length = loop length to the sample; edition at −14 LUFS, ≤ −1.5 dBTP, 48 kHz (section 5)
