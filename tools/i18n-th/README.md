# Thai translation pipeline (one-off)

Used once to add the third (Thai) argument to every `tr(korean, english)` call in `src/`.
Kept for reference; the translations now live inline in the source.

- `extract.mjs` lists unique English strings (`keys.json`, `{n}` marks template expressions).
- `t00..t06.mjs` map string id to Thai text; `traw.mjs` holds full template code for strings
  whose English version embeds English fragments inside expressions.
- `inject.mjs` writes the Thai text as the third `tr()` argument.

New text: just write `tr("한국어", "English", "ไทย")` by hand.
