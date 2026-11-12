# Scout-prompt template

A first pass over the claims list, used to gather *candidate* source cards — not facts. On this film that pass returned at most 12 cards, then a second pass focused on venues and current facade changes. Every surviving URL was fetched and read afterwards. Tool or assistant names do not matter; the steps do.

Copy and fill:

```
You are scouting sources for a short film about <PLACE>.
Do not treat anything you find as a fact. Return at most 12 source cards.

Claims to cover (from claims.md):
- C1 …
- C2 …

For each card give:
- title
- URL
- date (publication or access)
- one-line summary
- claim ids it might support
- primary | secondary | opinion | unknown
- whether the page was actually fetched

Prefer official pages: the city, building owners, venue sites, the national
geospatial agency, primary news. Drop forums for hard facts. Record failed
fetches. Do not contact anyone. Do not invent dimensions, hours, or phone
numbers.

Return the cards in the sources.md template shape, ready to be verified.
```
