#!/usr/bin/env python3
"""Synthesise a looping soundtrack on a beat grid (no samples, no licensed tracks).

The cues file is the one used on the Shibuya Crossing Short: 120 BPM, 18 bars,
whooshes on camera moves, a drop when the picture opens, pops on card hits,
bells when the pins land. See templates/score-cues.json. With that file
(clap and pickups on) the output is bit-identical to the published track.

Optional cue keys (defaults reproduce the film):
  groove_bars  [first, last] groove bar, counted from 1 (default [2, bars - 1]);
               the chord cycle restarts on the first groove bar (the drop bar)
  lift_bar     bar (from 1) where the pentatonic bell arpeggio starts (default 10)
  clap         clap layer 12 ms after each snare (default false)
  pickups      four 16th snares in the beat before every fourth bar (default false)
  murmur_ramps [intro_end, return_start] in seconds for the louder street bed
               (default [drop + 0.2, start of last bar - 0.5])

  python3 synth_score.py cues.json out.wav
"""
from __future__ import annotations

import json
import sys
import wave
from pathlib import Path

import numpy as np

SR = 44100


def env(n, a=0.005, d=0.2, curve=4.0, sr=SR):
    t = np.arange(n) / sr
    e = np.exp(-curve * t / max(d, 1e-4))
    k = max(1, int(a * sr))
    e[:k] *= np.linspace(0, 1, k)
    return e


class Score:
    def __init__(self, cues, sr=SR):
        self.sr = sr
        self.cues = cues
        self.bpm = float(cues["bpm"])
        self.bars = int(cues["bars"])
        self.beat = 60 / self.bpm
        self.bar = 4 * self.beat
        self.dur = self.bars * self.bar
        self.n = int(self.dur * sr)
        self.rng = np.random.default_rng(109)
        self.L = np.zeros(self.n + sr * 3)
        self.R = np.zeros(self.n + sr * 3)
        self.bed_L = np.zeros_like(self.L)
        self.bed_R = np.zeros_like(self.L)
        self.duck = np.ones(len(self.L))

    def add(self, sig, t, gain=1.0, pan=0.0, into=None):
        L, R = (self.bed_L, self.bed_R) if into == "bed" else (self.L, self.R)
        i = int(round(t * self.sr))
        n = min(len(sig), len(L) - i)
        if n <= 0 or i < 0:
            return
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        L[i : i + n] += sig[:n] * gain * l * 1.414
        R[i : i + n] += sig[:n] * gain * r * 1.414

    def bandnoise(self, n, lo, hi):
        x = self.rng.standard_normal(n)
        X = np.fft.rfft(x)
        f = np.fft.rfftfreq(n, 1 / self.sr)
        m = 1 / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6)
        y = np.fft.irfft(X * m, n)
        return y / (np.abs(y).max() + 1e-9)

    def kick(self, v=1.0):
        n = int(0.34 * self.sr)
        t = np.arange(n) / self.sr
        f = 46 + 110 * np.exp(-t * 34)
        ph = 2 * np.pi * np.cumsum(f) / self.sr
        return (np.sin(ph) * np.exp(-t * 9) + 0.35 * self.bandnoise(n, 1500, 6000) * np.exp(-t * 160)) * v

    def snare(self, v=1.0):
        n = int(0.26 * self.sr)
        t = np.arange(n) / self.sr
        return (
            self.bandnoise(n, 900, 8500) * np.exp(-t * 22) * 0.8
            + np.sin(2 * np.pi * 196 * t) * np.exp(-t * 30) * 0.5
            + self.bandnoise(n, 1800, 5200) * np.exp(-t * 60) * 0.5
        ) * v

    def hat(self, open_=False, v=1.0):
        n = int((0.2 if open_ else 0.05) * self.sr)
        t = np.arange(n) / self.sr
        return self.bandnoise(n, 7000, 16000) * np.exp(-t * (16 if open_ else 90)) * v

    def tone(self, f, n, harm, detune=0.0):
        t = np.arange(n) / self.sr
        y = np.zeros(n)
        for k, a in enumerate(harm, 1):
            if f * k < 15000:
                y += a * np.sin(2 * np.pi * f * k * (1 + detune) * t + k * 0.7)
        return y

    def midi(self, m):
        return 440 * 2 ** ((m - 69) / 12)

    def bass_note(self, m, dur, v=1.0):
        n = int(dur * self.sr)
        y = self.tone(self.midi(m), n, [1, 0.5, 0.28, 0.16, 0.09, 0.05]) + 0.5 * self.tone(self.midi(m - 12), n, [1])
        return y * env(n, 0.004, dur * 0.9, 3.2, self.sr) * v

    def epiano(self, m, dur, v=1.0):
        n = int(dur * self.sr)
        t = np.arange(n) / self.sr
        f = self.midi(m)
        mod = np.sin(2 * np.pi * f * 14 * t) * np.exp(-t * 26) * 0.9 + np.sin(2 * np.pi * f * t) * 1.1 * np.exp(-t * 3)
        return np.sin(2 * np.pi * f * t + mod) * env(n, 0.003, dur, 3.4, self.sr) * v

    def bell(self, m, dur=0.7, v=1.0):
        n = int(dur * self.sr)
        t = np.arange(n) / self.sr
        f = self.midi(m)
        return (np.sin(2 * np.pi * f * t + 1.4 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 9)) + 0.3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 6) * env(n, 0.002, dur, 1, self.sr) * v

    def pad(self, notes, dur, v=1.0):
        n = int(dur * self.sr)
        y = np.zeros(n)
        for m in notes:
            for d in (-0.004, 0.0, 0.005):
                y += self.tone(self.midi(m), n, [1, 0.32, 0.18, 0.08], d)
        a = int(0.25 * self.sr)
        e = np.ones(n)
        e[:a] = np.linspace(0, 1, a)
        e[-a:] = np.linspace(1, 0, a)
        return y * e * v / (len(notes) * 3)

    def whoosh(self, dur, f0=300, f1=5200, v=1.0, up=True):
        n = int(dur * self.sr)
        x = self.rng.standard_normal(n)
        out = np.zeros(n)
        t = np.arange(n) / n
        fc = f0 * (f1 / f0) ** (np.sin(np.pi * t) if not up else t ** 0.8)
        lp = bp = 0.0
        q = 0.28
        f = 2 * np.sin(np.pi * np.minimum(fc, self.sr / 6.2) / self.sr)
        for i in range(n):
            hp = x[i] - lp - q * bp
            bp += f[i] * hp
            lp += f[i] * bp
            out[i] = bp
        e = np.sin(np.pi * t) ** 1.6 if not up else (t ** 2.2) * np.where(t > 0.93, (1 - t) / 0.07, 1)
        return out / (np.abs(out).max() + 1e-9) * e * v

    def impact(self, v=1.0):
        n = int(1.6 * self.sr)
        t = np.arange(n) / self.sr
        f = 38 + 60 * np.exp(-t * 9)
        return (np.sin(2 * np.pi * np.cumsum(f) / self.sr) * np.exp(-t * 3.2) + self.bandnoise(n, 300, 9000) * np.exp(-t * 4.5) * 0.55) * v

    def pop(self, m, v=1.0):
        n = int(0.9 * self.sr)
        t = np.arange(n) / self.sr
        y = np.sin(2 * np.pi * (90 + 420 * np.exp(-t * 60)) * t) * np.exp(-t * 26) * 0.9
        b1 = self.bell(m, 0.9, 0.8)
        b2 = self.bell(m + 12, 0.7, 0.45)
        y[: len(b1)] += b1
        d = int(0.06 * self.sr)
        y[d : d + len(b2)] += b2[: n - d]
        return y * v

    def piyo(self, v=1.0):
        def chirp(f0, f1, dur):
            n = int(dur * self.sr)
            t = np.arange(n) / n
            f = f0 + (f1 - f0) * t
            return np.sin(2 * np.pi * np.cumsum(f) / self.sr) * np.sin(np.pi * t) ** 0.6

        gap = np.zeros(int(0.035 * self.sr))
        one = np.concatenate([chirp(2500, 3500, 0.05), gap, chirp(3100, 2250, 0.085)])
        return np.concatenate([one, np.zeros(int(0.12 * self.sr)), one]) * v

    def tick(self, v=1.0):
        n = int(0.05 * self.sr)
        t = np.arange(n) / self.sr
        return (np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 120) + self.bandnoise(n, 3000, 9000) * np.exp(-t * 200) * 0.4) * v

    def kick_at(self, t, v=1.0):
        self.add(self.kick(v), t, 0.8)
        i = int(t * self.sr)
        n = int(0.22 * self.sr)
        self.duck[i : i + n] = np.minimum(self.duck[i : i + n], 1 - 0.55 * np.exp(-np.arange(n) / (0.07 * self.sr)))

    def arrange(self):
        cues = self.cues
        groove = cues.get("groove_bars", [2, self.bars - 1])
        lo, hi = int(groove[0]), int(groove[1])
        lift_bar = int(cues.get("lift_bar", 10))
        clap = bool(cues.get("clap", False))
        pickups = bool(cues.get("pickups", False))
        CH = [
            dict(root=46, notes=[58, 62, 65, 69]),
            dict(root=48, notes=[58, 60, 64, 67]),
            dict(root=45, notes=[57, 60, 64, 67]),
            dict(root=50, notes=[57, 60, 62, 65]),
        ]
        PENTA = [65, 67, 69, 72, 74, 77, 79, 81]
        for b in range(self.bars):
            t0 = b * self.bar
            ch = CH[(b - (lo - 1)) % 4]
            full = lo - 1 <= b <= hi - 1
            lift = b >= lift_bar - 1
            self.add(self.pad(ch["notes"], self.bar + 0.25, 0.5 if full else 0.8), t0, 0.7, into="bed")
            if not full:
                for k in range(4):
                    self.add(self.hat(False, 0.5), t0 + k * self.beat + self.beat / 2, 0.25, 0.3)
                continue
            for k, v in [(0, 1), (1.5, 0.7), (2, 1), (3.5, 0.55 if b % 2 else 0)]:
                if v:
                    self.kick_at(t0 + k * self.beat, v)
            for k in (1, 3):
                self.add(self.snare(), t0 + k * self.beat, 0.6, -0.05)
                if clap:
                    n = int(0.09 * self.sr)
                    self.add(self.bandnoise(n, 1100, 3800) * env(n, 0.001, 0.07, 5, self.sr), t0 + k * self.beat + 0.012, 0.28, 0.2)
            for s in range(16):
                sw = 0.018 if s % 2 else 0
                self.add(self.hat(s % 4 == 2, 0.9 if s % 4 == 2 else (0.75 if s % 2 == 0 else 0.4)), t0 + s * self.beat / 4 + sw, 0.27 if s % 4 == 2 else 0.21, 0.35 if s % 2 else -0.25)
            r = ch["root"]
            for k, m, d in [(0, r - 12, 0.42), (0.75, r, 0.2), (1.5, r - 12, 0.3), (2, r - 5, 0.3), (2.75, r, 0.2), (3.25, r - 12, 0.22), (3.5, r + (2 if b % 4 != 3 else -2), 0.22)]:
                self.add(self.bass_note(m, d * 1.6, 0.9), t0 + k * self.beat, 0.25, into="bed")
            for k, d in [(0, 0.5), (1.5, 0.3), (2.5, 0.5), (3.5, 0.25)]:
                for j, m in enumerate(ch["notes"]):
                    self.add(self.epiano(m, d * 2.2, 0.5), t0 + k * self.beat + j * 0.004, 0.27, -0.4 + j * 0.27, into="bed")
            if lift:
                for s in range(8):
                    m = PENTA[(s * 3 + b * 2) % 8]
                    self.add(self.bell(m, 0.34, 0.5), t0 + s * self.beat / 2 + 0.25 * self.beat, 0.17, 0.6 * (-1) ** s)
            if pickups and b % 4 == 0 and b > 1:
                for s in range(4):
                    self.add(self.snare(0.5 + 0.12 * s), t0 - self.beat + s * self.beat / 4, 0.3, 0.1)

        for t, d, v in cues.get("whooshes", []):
            self.add(self.whoosh(d, 260, 4800, v, up=False), t, 0.42, -0.6)
            self.add(self.whoosh(d, 400, 6500, v * 0.8, up=False), t + 0.03, 0.3, 0.6)
        if "riser" in cues:
            t, d = cues["riser"]
            self.add(self.whoosh(d, 180, 7000, 1.0, up=True), t, 0.5, 0)
        if "drop" in cues:
            t = cues["drop"]
            self.add(self.impact(), t, 0.8)
            self.add(self.bandnoise(int(1.8 * self.sr), 5000, 15000) * env(int(1.8 * self.sr), 0.002, 1.3, 3, self.sr), t, 0.2)
            self.add(self.whoosh(1.0, 300, 3000, 0.8, up=False), t, 0.4)
        for t, m in cues.get("card_hits", []):
            self.add(self.whoosh(0.5, 1500, 9000, 0.5, up=True), t - 0.5, 0.22, 0)
            self.add(self.pop(m), t, 0.55)
            self.add(self.hat(True, 1), t, 0.25)
        if "end_impact" in cues:
            self.add(self.whoosh(0.9, 600, 8000, 0.6, up=True), cues["end_impact"] - 0.9, 0.25)
            self.add(self.impact(0.7), cues["end_impact"], 0.5)
        pins = cues.get("pin_bells", [])
        notes = cues.get("pin_notes", [72, 74, 77, 79, 81])
        for j, t in enumerate(pins):
            self.add(self.bell(notes[j % len(notes)], 0.6, 0.7), t, 0.3, -0.5 + j * 0.25)
        for t in cues.get("ticks", []):
            self.add(self.tick(), t, 0.3)
        for t in cues.get("piyo", []):
            self.add(self.piyo(), t, 0.12, 0.5)

        mur = self.bandnoise(len(self.L), 120, 900) * 0.5 + self.bandnoise(len(self.L), 900, 3200) * 0.22
        tt = np.arange(len(self.L)) / self.sr
        intro_end, ret0 = cues.get("murmur_ramps", [cues.get("drop", 2.0) + 0.2, (self.bars - 1) * self.bar - 0.5])
        lvl = 0.028 + 0.03 * (np.clip(1 - tt / intro_end, 0, 1) + np.clip((tt - ret0) / (self.dur - ret0), 0, 1))
        mur *= lvl * (1 + 0.25 * np.sin(2 * np.pi * tt / 7.2))
        self.L += mur + self.bed_L * self.duck
        self.R += np.roll(mur, 911) + self.bed_R * self.duck
        for ch in (self.L, self.R):
            ch[: len(ch) - self.n] += ch[self.n :]
        out = np.stack([self.L[: self.n], self.R[: self.n]], 1)
        out = np.tanh(out * 1.5) / np.tanh(1.5)
        out *= 0.89 / np.abs(out).max()
        return out


def main(argv=None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    if len(argv) < 2:
        print("usage: python3 synth_score.py cues.json out.wav", file=sys.stderr)
        return 2
    cues = json.loads(Path(argv[0]).read_text(encoding="utf-8"))
    out = Score(cues).arrange()
    dest = Path(argv[1])
    dest.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(dest), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype("<i2").tobytes())
    print("wrote", dest, round(len(out) / SR, 2), "s  peak", round(float(np.abs(out).max()), 3), "rms", round(float(np.sqrt((out ** 2).mean())), 3))
    return 0


if __name__ == "__main__":
    sys.exit(main())
