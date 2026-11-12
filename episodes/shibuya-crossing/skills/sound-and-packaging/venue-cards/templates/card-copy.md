# Card copy template

One block per venue, in the shape of `locales/<lang>.json` → `venues`. Translate values, not keys. Keep phones and cue times in `show.js` (`VENUES[].tel`, `t0`, `t1`). Stay at or under the longest strings used on this film (see the venue-cards skill) so type does not squeeze past 58%.

```json
{
  "id": "nishi",
  "tag": "",
  "name": "",
  "name2": "",
  "addr": "",
  "hours": "",
  "note": "",
  "short": ""
}
```

| Key | What to write | This film's English for card 1 (Nishimura) |
|---|---|---|
| `tag` | One line of context, not the name | Fruit shop since 1910 · parfaits on 2F |
| `name` | The name a viewer would look for | SHIBUYA NISHIMURA |
| `name2` | Gloss: subtitle, local-script name, or floor | Fruits Parlour · 渋谷西村フルーツパーラー |
| `addr` | Street address and floor | 22-2 Udagawacho, Shibuya · 2F |
| `hours` | Official hours; weekend / last-order exceptions if the official page states them | 10:30–21:00 (Sun & hols from 10:00) |
| `note` | One qualifier (booking, cashless, price of entry, last order already in hours, …) | Last order 20:20 · No reservations |
| `short` | End-card list name, still specific | Shibuya Nishimura Fruits Parlour |

Phone for this card, stored in code: `03-3476-2002`.

Checklist before you lock a language:

- [ ] Every fact has a fact-check row (source + date read)
- [ ] Conflicts are narrowed; unverified claims are absent
- [ ] No official slogan or marketing line is quoted as a measured fact
- [ ] The translated file has been overlaid and the cards have been watched for overflow
