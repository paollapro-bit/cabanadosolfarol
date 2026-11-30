# Notes for future sessions

## What this is

An accessible spoken menu for Restaurante Veneza Gourmet (the repository name
still says Cabana do Sol, the restaurant it was first planned for). Read
`PLAN.md` first and continue from the lowest unfinished milestone — Milestones 1
and 2 are built; next is Milestone 3 (the managed catalog).

## Current direction (read first)

The user chose the single-file restaurant-app template (dark wine and gold,
carousel, order, reservations) as THE app. It lives in `veneza-app/`:
`template.html` (styles and markup), `app.js` (the template's code, with a
`CONFIG` block for contact data) and `scripts/build-veneza-app.mjs`, which
injects the menu from `app/data/catalog.ts` and the logo and writes
`veneza-app/index.html` (`npm run veneza:html`). Edit the menu only in
`catalog.ts`, then regenerate. Empty `CONFIG` fields (WhatsApp, phone, address,
own delivery link, hours) hide the features that need them; never fill them
with invented values. Dish photos live in `veneza-app/fotos/` (cropped from
the restaurant's Canva story design) and are linked to items in the `PHOTOS`
map in `catalog.ts`; publish them alongside `index.html`. The TanStack Start app below is the earlier version and
is still what `netlify.toml` builds.

## Intended architecture

- TanStack Start app on Netlify, hand-scaffolded with `srcDirectory: 'app'`
  (see `vite.config.ts`). The index route renders the menu itself.
- `app/data/catalog.ts` — the menu fixture: `categories` and `items`, typed, in
  one module so Milestone 3 can swap it for a database read behind the same
  shape. Do not scatter menu content through components.
- `app/lib/speech.ts` — everything touching the Web Speech API: utterance
  construction, the sequential reading queue, the price-to-words formatter and
  voice recognition. Keep it out of components so it can be tested directly.
- `app/lib/readings.ts` — what each "Ouvir" button reads (segment lists).
- `app/lib/reader.tsx` — React wrapper around the queue plus the single
  `aria-live` region (`announce`). `app/lib/preferences.tsx` — theme, contrast,
  large text and voice rate, applied as `data-*` attributes on `<html>`.
- `db/schema.ts` — Drizzle schema, from Milestone 3 onward.
- `netlify/functions/` — catalog read and admin mutations, from Milestone 3.

## Conventions and non-obvious decisions

- **All UI copy is Brazilian Portuguese.** No English strings reach the screen
  or the speech synthesiser.
- **Prices are integer cents** (`priceCents`). They are displayed with
  `Intl.NumberFormat('pt-BR', {currency: 'BRL'})` and separately spoken as words;
  floats would corrupt the spoken form.
- **Spoken text is composed, with an override.** A dish is normally read as
  category → name → service type → description → options → price. If the record
  has `spokenText`, that wins verbatim — it exists so staff can fix awkward
  pronunciations.
- **Accessibility is the product, not a layer.** Every action must be reachable
  by keyboard and announced; state changes go through a single `aria-live`
  region; the Atkinson Hyperlegible typeface, high-contrast mode and large-text
  mode are requirements, not preferences.
- **Speech APIs are optional in the browser.** Every call site needs a spoken
  and visible fallback; never leave a blind user with silence and no explanation.
- The logo (`app/assets/logo-veneza.png`) is white-on-transparent lettering cut out
  of page 1 of the restaurant's Canva design "Postagem - VENEZA (Story)". It is
  used as a CSS mask (`.logo-mark`, `app/components/Logo.tsx`) so it takes the
  text colour of each theme. It is decorative: always pair it with real text.
- Menu content was transcribed from screenshots of the restaurant's Canva menu;
  page 10 is still missing.
- On navigation, focus moves to the new page's `<h1>` (see `__root.tsx`) so
  screen readers announce the page; keep exactly one `<h1>` per route.
