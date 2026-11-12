---
name: source-and-licence
description: Use when verifying facts, dated photos and licences for the Shibuya Crossing Short (or a film made the same way) — building a source-backed research pack and mapping each camera stop to a real photograph.
---

# Facts, photos and licences

## The rule, in one paragraph

Nothing goes on screen as fact unless it was read from a primary source and written into `FACTS.md` with a source id. Photographs are downloaded only from places that state a licence (or from an official page, kept as reference). Each camera stop points at a dated photo that actually shows that angle. Unsourced or conflicting items stay in `GAPS.md`. Nobody is contacted for comment unless you have already decided to do that yourself; this film copied hours and phone numbers from official pages only.

## Quick start

Deliver a research pack in this shape (this is what the Shibuya film produced). The working pack used a `restaurants.md` file, renamed `venues.md` here, and a production `BRIEF.md` that is not part of this public set:

```
research/
  claims.md          # C1, C2, … the questions
  sources.md         # S01… numbered cards: title, url, date, one line, claim ids, primary|secondary|opinion|unknown, fetched?
  FACTS.md           # only verified facts, each with source ids
  GAPS.md            # everything not verified
  STATUS.md          # what was done, what is still open
  scene-inventory.md # corners, axes, furniture, reveals
  venues.md          # places visible from a camera angle, with contacts
  assets/MANIFEST.csv
  assets/*.jpg       # originals, unedited
  raw/               # scout notes, Overpass extract, Commons listings, fetches
```

Templates for claims, sources, the manifest and the camera-stop table are in `templates/`.

## Step 1: Write claims, then collect source cards

On this film the claims were: official name and streets (C1), geometry in metres (C2), each corner’s building and facade (C3), street furniture (C4), usable long-camera axes (C5), repeated depth elements (C6), what a yaw reveals (C7), signal rhythm (C8), current facade or construction changes (C9), venues actually visible from an axis (C10–C12), image licences (C13), and coordinate sources (C14).

A first scout pass returned at most 12 source cards, then a second pass focused on venues and current changes. A reusable prompt for that pass is in [templates/scout-prompt.md](templates/scout-prompt.md). Cards were not treated as fact. Every surviving URL was fetched and read. Forums were dropped for hard facts. Failed fetches were recorded. Prefer official pages: the city, building owners, venue sites, the national geospatial agency, primary news.

## Step 2: Facts, gaps, and current state

- Put a sentence in `FACTS.md` only when a source supports it. Keep the source id on the line.
- If two official pages disagree (this film had conflicting hours on one shop), write the conflict in `GAPS.md` and put only the agreed part on the card.
- Check dated photos for anything that would make an older picture wrong. This film dropped a rooftop department-store logo that had already come down, and used construction photos from the same month.
- Do not invent pedestrian counts, signal timings, or dimensions. A 2021 signal cycle was labelled as a historical model; 2026 timings were never found.

## Step 3: Photographs and licences

- Wikimedia Commons: list files from relevant categories, review them visually, and record the **per-file** licence (this film used a mix of CC0, CC BY, and CC BY-SA). There is no category-wide licence. Keep originals; do not edit the archived file.
- Official venue or press photos: download only if you need them as reference, mark them “all rights reserved / reference only”, and do not put them on screen without permission. This film did not use official food photos on screen; card illustrations were generated. Check the image generator’s terms before you publish those tiles, and keep the prompts.
- Commons photos used as **painting reference** for facades: this film treated them as reference only, never traced or composited onto the wall. If you trace or composite a CC BY or CC BY-SA photograph, its credit and share-alike terms apply.
- Fill `assets/MANIFEST.csv` with: filename, source URL, licence, credit, date, claim ids, what it shows, notes.
- A venue qualifies only if its frontage, sign or window is on a building that faces the chosen axis **and** is identifiable in a dated photo. Famous places with a view of the crossing but no readable frontage from the camera were dropped.

## Step 4: Map stops to photos

Fill [templates/camera-stops.md](templates/camera-stops.md) so each storyboard beat names: the axis and yaw, what appears, the photo file and licence, and the facts that may go on the card. How those facts become on-screen cards — and the interview to run before they do — is in [venue-cards](../../sound-and-packaging/venue-cards/SKILL.md). Facades in the 3D scene were painted from those photos. This film did not superimpose the source photograph on the frame; the photo was the reference for the drawing and the proof that the stop is real.

## Quality bar

- [ ] Every fact in `FACTS.md` has a source id whose URL was fetched
- [ ] `GAPS.md` still holds anything unsourced or in conflict
- [ ] `MANIFEST.csv` has one row per downloaded image, with licence and credit
- [ ] Official photos are marked reference-only unless permission exists
- [ ] Every planned camera stop cites a dated photo of that angle
- [ ] Venue hours, phones and addresses were copied from official pages on a recorded date, and conflicts were narrowed

## Hand-off

Give the pack to [perspective-illusion](../../visual-and-render/perspective-illusion/SKILL.md) and [scene-and-render](../../visual-and-render/scene-and-render/SKILL.md) for the storyboard and facades, and to [qa-and-publish](../../qa-and-publish/SKILL.md) for on-screen credits and a final fact check of copy.
