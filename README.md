# cronjob coffee

> The first cron you need is "coffee".

Website for **cronjob coffee**, a home café that started as a Saturday ritual (`0 9 * * 6`).
Built from the brand CI v0.2: royal blue, deep blue, off-white, ink, and light blue, plus
Nunito, Sometype Mono and a pixel font, with Cronny as the mascot.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · [Motion](https://motion.dev) · CSS Modules.
No UI kit. Every component is styled from the CI tokens in `src/app/globals.css`.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static production build
npm run media -- all --dry-run   # Higgsfield video clips (see docs/HIGGSFIELD.md)
```

## What's on the page

| Section | Interaction |
| --- | --- |
| Boot intro | One-time terminal boot (`cronjob --run coffee`) that wipes away. Skipped with reduced motion. |
| Hero | Typed command line, pointer-parallax 3D tilt on the cup, scroll-driven spinning asterisk, **Cronny's eyes follow the cursor**, he blinks on his own and bounces when clicked |
| Nav | Live countdown to the next Saturday batch, frosted bar after scrolling, mobile sheet |
| Schedule | Real five-field cron parser. Pick a schedule, the tiles flip and a live countdown shows the next run (Bangkok time) |
| Menu | Packaging-label cards with filter tabs (layout animations), 3D tilt and glare |
| Brew | Clickable terminal: choose a drink, `▶ run`, logs and a progress bar stream in, delivery Cronny slides in |
| Blue screen | `CAFFEINE_NOT_FOUND`, a retro promo whose progress bar fills as you scroll |
| Meet Cronny | 3D render with parallax, a live Cronny with moods, and a flipbook from the animation strip |
| Gallery | Pinned section: vertical scroll drives a horizontal film strip |
| Story / Order / Footer | Brand story, delivery schedules, CTAs |

`prefers-reduced-motion` is respected everywhere (`MotionConfig reducedMotion="user"` + CSS).

## Structure

```
src/
  app/            layout (fonts, metadata), globals.css (design tokens), page
  components/     one component + CSS module per section; Cronny, Asterisk, Reveal
  data/           site.ts (links, media), menu.ts, schedules.ts   ← edit content here
  lib/            cron.ts (parser / next run), useNow.ts
public/
  brand/          wordmark, app icons
  cronny/         body (eyeless, for the live eyes), animation strip frames, delivering pose
  photos/         product photography from the CI
scripts/higgsfield/  Higgsfield API script + input frames
docs/HIGGSFIELD.md  how to generate the motion clips
```

## Before launch (TODO)

- [ ] Real LINE MAN and Instagram links → `src/data/site.ts`
- [ ] Confirm the menu items marked `draft: true` → `src/data/menu.ts`
- [ ] FC Mee Sakul licence for Thai type (currently Noto Sans Thai Looped as stand-in)
- [ ] Fixedsys Excelsior licence check (currently VT323 as the web fallback, per CI)
- [ ] Higgsfield motion clips: add an API key to `.env.local`, then `npm run media -- all` (see `docs/HIGGSFIELD.md`)
- [ ] `site.url` once the domain is set (used for OpenGraph)

## Brand rules baked in

- The asterisk always has **six arms**. It is only typed in Sometype Mono, or drawn with `<Asterisk/>`.
- Terminal copy never shows `[ERROR]`/`FATAL` and always ends in `[SUCCESS]`.
- Pixel type only at 16/32/48/64 px, in short lines.
- One HTML-tag device per layout; the slogan is set exactly as written.
