# Venue-stop table

Fill this after the interview in [the venue-cards skill](../SKILL.md). If the user said "use defaults", copy the Shibuya answers already written below and keep the five worked rows as the pattern (replace them when you are making a new film).

## Card decisions (interview)

| # | Question | Answer (this film's default in italics, if unchanged) |
|---|---|---|
| 1 | Kinds of spots (restaurants / landmarks / viewpoints / legends / mix) | *Restaurants and one rooftop viewpoint; must be identifiable in a dated photo from the stop* |
| 2 | How many cards / positions | *Five cards, five holds, at four camera positions (two venues share one facade)* |
| 3 | Fields on (name, name2, tag, address, hours, phone, note, mini-map, illustration) | *All of them. Phone is data in `VENUES[].tel`* |
| 4 | Language(s) | *English and Traditional Chinese, each a locale file* |
| 5 | Card style, colour, position | *Cream `#f6efe2`, ink shadow, 34 px corners, no accent edge; 872×452 at x 44, y 1040; outline `#ffc531`, accent `#e8432a`* |
| 6 | Illustration source (none / own / generated) | *Generated tiles from [tile-prompts.md](tile-prompts.md), not official food photos; check generator terms* |
| 7 | Pin + yellow outline on or off | *On* |
| 8 | Timing / hold length | *380 ms in, ~3.5–4 s on screen, 260 ms out; times on the 500 ms beat grid, starting at the open shot* |
| 9 | Venues or stops already in mind? | *No — choose from the research pack using the visibility rule* |
| 10 | Re-read official pages today, or start from the 2026-11-10 copy? | *Start from that copy, then re-read official pages before publishing* |
| 11 | End list, header dots, end-card credits | *All on* |
| 12 | Edition | *Base (hook caption at 0.15 s, no frame-0 hook card)* |

## Stops

One row per card. "Why this angle" should name the viewing angle or special spot that the camera hold is for, not just the venue name.

| # | Stop / time (s) | Camera keys | Venue id | Venue | Why this angle | Visible in (photo, date, licence) | `bld` tag | Outline (face, metres, heights or roof) | Facts + source (date read) | Card copy (locale keys) | `t0–t1` (ms) |
|---|---|---|---|---|---|---|---|---|---|---|---|
|  |  |  |  |  |  |  |  |  |  |  |  |

## This film's five cards (worked example)

Facts below were copied from official pages on 2026-11-10. Re-read before you publish; hours change. Photo links are Wikimedia Commons file pages (reference only; this repo ships no image files). Facades were painted from these photos, not composited.

| # | Stop / time (s) | Camera keys | Venue id | Venue | Why this angle | Visible in (photo, date, licence) | `bld` tag | Outline | Facts + source (date read) | Card copy | `t0–t1` (ms) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 7.0–10.75 | `nishi` → `nishi2` | nishi | Shibuya Nishimura Fruits Parlour (2F) | The long-lens NW corner opens and the cream-and-green parlour bay separates from the bookshop and the big screen | [File:Shibuya_Crossing,_Tokyo,_20240822_0931_5358.jpg](https://commons.wikimedia.org/wiki/File:Shibuya_Crossing,_Tokyo,_20240822_0931_5358.jpg), 2024-08-22, CC BY 4.0, Jakub Hałun (reference only) | nwblock | South face, metres 5.2–15.4, height 0 to building height, 0.3 m out | 22-2 Udagawacho, Shibuya 2F; parlour 10:30–21:00 (Sun & hols from 10:00), LO 20:20, no reservations; TEL 03-3476-2002. Official parlour pages, 2026-11-10. 1F fruit-shop hours conflicted — off the card, in GAPS | tag: Fruit shop since 1910 · parfaits on 2F. name: SHIBUYA NISHIMURA. name2: Fruits Parlour · 渋谷西村フルーツパーラー. See locale template for addr/hours/note/short | 7000–10750 |
| 2 | 11.0–14.9 | `sbux` → `sbux2` | sbux | Starbucks SHIBUYA TSUTAYA (QFRONT 2F) | Square on to QFRONT; the 2F window band (100 seats over the crossing) is the readable frontage | [File:Tokyo-Shibuya---2026-03-13_081.jpg](https://commons.wikimedia.org/wiki/File:Tokyo-Shibuya---2026-03-13_081.jpg), 2026-03-13, CC BY 4.0, RuinDig/Yuki Uchida (reference only) | qfront | South face, full width, height 4.6–9.4 (2F band) | QFRONT 2F, 21-6 Udagawacho; 2F 7:00–22:30, 1F takeaway from 8:00; cashless only, open every day; 2F TEL 03-6416-3857. Official store locator + building FAQ, 2026-11-10 (an older feature article had the two floors swapped — not used) | tag: 100 seats looking down on the crossing. name: STARBUCKS. name2: SHIBUYA TSUTAYA · QFRONT 2F | 11000–14900 |
| 3 | 17.5–21.25 | `loc` → `loc2` | loc | L'Occitane Café SHIBUYA TOKYO (2–3F) | After the Dogenzaka long-lens flatten, the Ekimae east face opens; the café sign is on 2–3F | [File:Shibuya._(55097345367).jpg](https://commons.wikimedia.org/wiki/File:Shibuya._(55097345367).jpg), 2026-02-14, CC BY 4.0, MIKI Yoshihito; and [File:Shibuya_Crossing_(54542568780).jpg](https://commons.wikimedia.org/wiki/File:Shibuya_Crossing_(54542568780).jpg), 2024-09-21, CC BY 2.0, Dick Thomas Johnson (reference only) | ekimae | East face, full width, height 4.2–11.7. `pin: "left"` | Shibuya Ekimae Bldg 2–3F, 2-3-1 Dogenzaka; 10:00–23:00 (LO 22:00); one order per person, no seat requests; TEL 03-5428-1563. Official café page, 2026-11-10. A "crossing view" claim existed only in third-party listings — left off the card | tag: A café whose sign faces the crossing. name: L'OCCITANE CAFÉ. name2: SHIBUYA TOKYO · ロクシタンカフェ | 17500–21250 |
| 4 | 21.5–25.4 | `ushi` → `ushi2` | ushi | USHIHACHI 極 (4F, same building) | Same stop, camera pushes up two floors; the yakiniku fascia is a separate band on the same sign stack | Same photos as #3 | ekimae | East face, full width, height 11.7–15.6. `pin: "left"` | Same building 4F; Mon–Fri 11:00–15:30 / 17:00–23:00, Sat/Sun & hols 11:00–23:00, open every day; TEL 03-3464-0929. Official restaurant page, 2026-11-10 | tag: Same building, two floors up. name: USHIHACHI 極. name2: Wagyu yakiniku · 渋谷 和牛焼肉 | 21500–25400 |
| 5 | 27.5–31.5 | `mag` → `mag2` | mag8 | MAG8 rooftop lounge | The last hold looks up at the MAGNET roof deck; the whole crossing is the view, not a shop window | [File:City_view_at_Shibuya_Crossing_up_from_the_Magnet_building_in_Shibuya,_Tokyo,_Japan,_2024_May.jpg](https://commons.wikimedia.org/wiki/File:City_view_at_Shibuya_Crossing_up_from_the_Magnet_building_in_Shibuya,_Tokyo,_Japan,_2024_May.jpg), 2024-05-20, CC BY-SA 4.0, Ximonic (Simo Räsänen) (reference only) | magnet | Roof polygon at deck height (five points in `city.js`), not a wall rectangle | MAGNET by SHIBUYA109 rooftop, 1-23-10 Jinnan; 10:00–22:00, last entry 21:30; ¥1,800 incl. 1 drink, no booking; TEL 080-9194-6496. Official MAG8 page, 2026-11-10. A viewpoint card, not a food card | tag: The whole crossing from the roof. name: MAG8. name2: Crossing View & Rooftop Lounge | 27500–31500 |

Reserved, not shown: a MAGNET-floor café that was not confirmed in any photo in the pack; other QFRONT floors as optional sub-cards; other chains on the Ekimae stack used as wall typography only.
