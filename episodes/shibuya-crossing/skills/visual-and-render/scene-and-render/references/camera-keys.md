# Camera keys used on the Shibuya Crossing Short

36 s loop, 120 BPM, keys in milliseconds. For a new place, ask tempo and loop length and design the beat grid first: [rhythm-and-sound](../../../sound-and-packaging/rhythm-and-sound/SKILL.md), Step 1. Shot fields are metres and degrees, horizontal `fov`, as in `show.js` on this film. `nr` is the near-plane distance in front of the focus. `H` is an optional vertical offset of the focus; only `deep` uses it (`H: -0.5`).

| Name | x | y | zf | W | fov | H | el | yaw | nr | Role |
|---|---|---|---|---|---|---|---|---|---|---|
| flat | 1 | 16.7 | −14 | 62 | 2 | — | 28 | 0 | 78 | Whole crossing as one elevation |
| deep | 4.2 | 3.3 | 8 | 17 | 60 | −0.5 | 0 | 0 | 70 | Over the heads on the diagonal, QFRONT towering |
| nT | −12 | 29 | −44 | 48 | 3 | — | 9 | −8 | 84 | Corner view, long lens, reads flat again |
| nishi | −25 | 2.5 | −49 | 37 | 38 | — | 2 | −8 | 70 | Opens: Nishimura fruit parlour |
| sbux | 12.4 | 3 | −25.5 | 36 | 42 | — | 0 | −31 | 70 | Square on to QFRONT, Starbucks window band |
| dT | −45 | 32 | −40 | 50 | 3 | — | 7 | 49 | 58 | Dogenzaka axis, long lens: sign stack + 109 cylinder |
| loc | −42.4 | 2 | −11.8 | 33 | 40 | — | 0 | 74 | 70 | Opens: Ekimae building, café on 2–3F |
| ushi | −42.4 | 5.5 | −11.8 | 28 | 36 | — | 0 | 66 | 70 | Push up to 4F, yakiniku |
| magT | 40 | 28 | 10 | 56 | 3 | — | 20 | −80 | 62 | Long lens on the MAGNET corner |
| mag | 43 | 18 | 9 | 50 | 40 | — | 24 | −80 | 70 | Opens: the roof deck |

Each hold has a drift sibling so the camera breathes. Drift is applied as `W' = W × factor` and additive deltas on the other fields:

| Sibling | W × | other deltas |
|---|---|---|
| flat2 | 0.965 | — |
| deep2 | 0.93 | x −0.3 |
| nT2 | 0.96 | yaw −2 |
| nishi2 | 0.94 | yaw −3 |
| sbux2 | 0.94 | yaw +4 |
| dT2 | 0.96 | yaw +2 |
| loc2 | 0.95 | yaw −3 |
| ushi2 | 0.95 | yaw −3 |
| magT2 | 0.97 | yaw +2 |
| mag2 | 0.93 | yaw +6 |

Key times (ms → shot): 0 flat2, 1500–2000 flat, 3000 deep, 4000 deep2, 5000 nT, 6000 nT2, 7000 nishi, 10000 nishi2, 11000 sbux, 14000 sbux2, 15500 dT, 16500 dT2, 17500 loc, 20500 loc2, 21500 ushi, 24500 ushi2, 26000 magT, 26500 magT2, 27500 mag, 30500 mag2, 32500 flat, 35500–36000 flat2.

Venue-card windows: 7.0–10.75, 11.0–14.9, 17.5–21.25, 21.5–25.4, 27.5–31.5 s.
