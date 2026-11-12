# Perspective illusion: extras

Optional layers described in the upstream skill (simcraft, MIT, Copyright (c) 2026 Simran Sachdeva):

https://github.com/dotslashsimran/simcraft/blob/main/skills/video/perspective-illusion/reference.md

That page covers matching a reference video, a night look (moonlight, wet ground, glow, rain), crowd construction, sign and ad cut-outs, and render speed (`mergeGeometries`, `renderMany`, preview settings).

## What this film actually used

- A day, illustrated look: ink lines, two-tone shading, hatched cast shadows, a painted sky. No rain, no wet-ground reflections, no night grade.
- A walking crowd as a small set of archetypes, wrapping during a fast camera move, a whole number of step cycles in the 36 s loop. People were shape-built, not a third-party character library.
- Ads on screens: made-up brands, composed in code, sliding a whole number of times per loop. On this film the six boards used simcraft's sample cut-outs (MIT, Copyright (c) 2026 Simran Sachdeva). Those PNGs are not in this repo; for a new film, make your own.
- Text on signs and cards drawn in code with real fonts.
- Static meshes merged by material at load. Walkers, glowing screens and anything that moves stayed out of the merge.
- Portrait preview at half size, 30 fps, light anti-aliasing, JPEG frames, before the full 1080×1920 plate.
