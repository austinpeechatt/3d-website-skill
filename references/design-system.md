# Design System — Luxury Scroll-Video Sites

Warm, dark, cinematic. Every element serves the video: surrounding effects (grain, particles, vignette) add depth without competing with the frames. Accents adapt per vertical (see `shot-archetypes.md` table).

## Tokens

```css
:root {
  --concrete: #d4cfc8;       /* muted warm gray */
  --concrete-dim: #9e9890;   /* secondary text */
  --stone: #706050;          /* decorative accents */
  --charcoal: #1a1816;       /* card backgrounds */
  --ink: #0e0d0c;            /* page background */
  --warm-white: #f4f0ea;     /* primary text */
  --warm-white-dim: #c8c0b4; /* emphasized secondary */
  --accent: #c89848;         /* SWAP per vertical */
  --accent-glow: rgba(200, 152, 72, 0.35);
  --accent-soft: rgba(200, 152, 72, 0.08);
  --secondary-accent: #d4a0b0;
  --heading: 'Playfair Display', 'Georgia', serif;
  --body: 'DM Sans', -apple-system, sans-serif;
}
```

The warm-dark base (`--ink`, `--warm-white`) stays constant — it makes video frames pop. Only `--accent` (+glow/soft variants) and fonts change per brand. If the business has a strong existing brand color, use it as accent unless it's ugly on dark (then pick the archetype default).

**Full base override (strong existing brand).** When a client owns a palette that isn't warm-dark, swap the whole base, not just the accent: every palette token line above, the hardcoded `rgba(14,13,12,…)` / `rgba(244,240,234,…)` literals scattered in component CSS, the footer bg, hardcoded section headings, and — easy to miss — **the `<meta name="theme-color" content="#0e0d0c">` in `template.html`** (swap it whenever the base changes, or mobile browser chrome stays warm-black). A small Python fill script with a `RAW_SWAPS` dict of literal string replacements works well. Append brand CSS overrides before `</style>` for anything structural (e.g. tier grids, team cards).

## Typography

- Headings: Playfair Display 300 (light = elegant), italic for emphasis words
- Body: DM Sans 300–500, generous letter-spacing
- Labels/overlines: DM Sans 8–9px, weight 500, 0.25–0.35em tracking, uppercase
- Hero title: `clamp(42px, 5.5vw, 76px)`, weight 300, letter-split animated
- Iron Arc / Machine Run swap heading to a heavy condensed face (Oswald 600 / Archivo Expanded)

## Z-Layer Stack

| z | Element | Notes |
|---|---|---|
| 9999 | Loader | branded, progress bar, exits with opacity 0 + blur(8px) |
| 9998/9997 | Custom cursor dot + ring | desktop only; dot mix-blend-mode: difference; ring LERP-trails, expands 36→56px on hover |
| 100 | Film grain | SVG feTurbulence, 256px tile, opacity 0.035 |
| 99 | Vignette | radial, transparent 50% → rgba(14,13,12,.45) edges |
| 50 | Chapter markers | fixed right, 6 dots + progress lines, active dot accent glow |
| 15 | Ambient particles | 32 dots desktop / 14 mobile, 0.3–1.8px, slow drift, warm-white 5–35% opacity, wrap at edges; rendered at half rate from the main loop, only while the scrub section is on screen |
| 10 | Scroll-text overlays | the 6 content sections |
| 5 | Dynamic tint | 4–6% opacity gradient wash, hue shifts per section |
| 1 | Readability gradients | left gradient + bottom gradient over canvas |
| 0 | Video canvas | the scroll-driven frame animation |

## The 6 Scroll Overlays (during the scrub)

All fade in with opacity + `translateX(-20px→0)` (never filter blur — it repaints large regions per frame); `.visible` toggled by scroll progress vs `data-show-at`/`data-hide-at`.

1. **Hero** (left, 6% inset) — brand name letter-split, tagline, key metric. Glass stat bar bottom: 4–5 REAL numbers (years open, services, rating, clients) with count-up animation.
2. **Vision** (left) — oversized decorative quote mark, italic serif quote (owner quote or the best line from their about page), divider, attribution.
3. **Details** (left) — overline label, serif title, short body, 3–4 signature services with real prices, icon list with subtle borders.
4. **Grid** (left) — overline, 2-column glass grid of 6 services/menu highlights with one-line descriptions.
5. **Context** (left) — overline, serif title, location story, distance/hours list with dotted connector lines.
6. **CTA** (centered) — large serif title with italic emphasis, subtitle, primary filled button (tel: or booking) + secondary outline button, contact card (address, phone, hours).

## Below-the-Fold Sections (after the scrub — REAL content, zero loss)

Same language: ink background, glass cards, serif headings, generous whitespace.

- **Full services/menu** — every item + price from the source site, two-column editorial layout (menus: paired columns)
- **About/story** — full about copy, owner/team names, years in business
- **Gallery** — masonry-ish 3-col grid mixing 6–7 extracted video frames + real photos; IntersectionObserver reveals; rAF parallax via data-parallax; hover zoom scale(1.03)
- **Hours + location** — table + "Get Directions" (Google Maps link)
- **Contact footer** — brand serif mark, phone/email/socials, minimal legal line, bg slightly lighter than ink

## Components

**Translucent panels (NOT glass morphism):** `background: rgba(20,18,16,0.55)` · `border: 1px solid rgba(244,240,234,0.06)` · hover: bg `rgba(30,27,24,0.65)`, border accent tint. NEVER `backdrop-filter` over the scrub canvas — re-blurring the animating backdrop every frame is the engine's #1 jank source (see `scroll-engine.md` Performance Rules).

**Branded loader:** centered uppercase letter-spaced brand mark, decorative lines above/below, 140px progress bar with accent→secondary gradient fill, percentage counter.

**Chapter markers:** 6 dots, connecting lines fill with intra-section progress, labels on hover.

**Stat counters:** ease-out cubic over ~1.5s from 0 to `data-target`; handle commas, "+", "★" suffixes.

**Buttons:** primary = accent fill, ink text, subtle glow on hover; secondary = 1px warm-white-dim outline. All CTAs are real links (`tel:`, `mailto:`, booking URL, maps).

## Mobile

- Custom cursor hidden; particles reduced (14)
- Overlays: full-width with 8% inset, font clamps shrink
- `#grad-left` becomes a full-width vertical scrim + overlay text gets text-shadow — the desktop left-edge scrim leaves full-width mobile text illegible over bright footage
- Stat bar wraps 2×2; Grid becomes single column
- Menu/services collapse to single elegant column
- Frames dir switches to `frames/mobile/` under 768px; `FRAME_STEP = 2` loads every 2nd frame; gallery imgs swap to mobile frames
