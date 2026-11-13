# Illustration tile prompts (this film)

These are the prompts used to generate the five card tiles on the Shibuya Crossing Short. The image-generation tool’s name is omitted. Tiles are 1024×1024 PNG files, saved as `$PROJ/work/gen/food_{parfait,cafe,yakiniku,coffee,rooftop}.png` (`gen/…` relative to `work/`, where `show.js` reads them). Check the generator’s terms before you publish, and keep a copy of the prompts you actually ran.

The renderer draws each tile at 250×250 px and crops 40 px from each edge of the source, onto a cream `#F4EBDD` back (`THEME.tileBg`).

## Shared style

Japanese city-pop flat illustration, clean uniform black ink outlines, flat two-tone cel shading (no gradients, no photo realism), limited palette of warm cream, coral red, mustard yellow, teal and soft navy, single subject centred with generous margin, plain solid warm-cream background (`#F4EBDD`), no text, no letters, no logos, no brand marks, no watermark.

## Per-tile prompts

1. `food_parfait.png` — a tall glass fruit parfait with musk melon balls, strawberries, whipped cream and a wedge of melon on top, on a small saucer with a long spoon.
2. `food_cafe.png` — a Provence-style café tray: a slice of lemon tart, a small pot of herbal tea with a cup, and a sprig of lavender in a tiny vase.
3. `food_yakiniku.png` — a round tabletop charcoal grill with slices of marbled wagyu beef sizzling, tongs resting on the side, a small dish of sauce and a plate of raw marbled beef slices next to it.
4. `food_coffee.png` — a takeaway coffee cup with a plain blank sleeve (no logo) and a latte in a ceramic cup on a window counter, with a simple view through the glass of a big zebra pedestrian crossing seen from the second floor.
5. `food_rooftop.png` — a tall glass of melon cream soda with a cherry and a striped straw standing on a rooftop railing ledge, with a simplified high view down onto a big diagonal zebra scramble crossing with tiny people below at dusk.

If the interview answer for illustration source is “generated” or “use defaults”, run these prompts (or close equivalents in the same shared style). If the answer is “none” or “your own”, do not run them.

How to run them, step by step (file list, sizes, the size check, and what to keep): [venue-cards, “Make the illustration tiles”](../SKILL.md#make-the-illustration-tiles). For each tile, send the shared style paragraph, then that tile’s prompt, to whatever image tool you use; save a 1024×1024 PNG at the path above. Never substitute an official food or venue photo.
