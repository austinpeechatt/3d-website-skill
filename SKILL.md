---
name: 3d-website
description: "Use when the user wants a cinematic 3D video demo site built from an existing business website. Triggered by: '/3d-website [url]', 'make a 3D site for [url]', '3D website', 'cinematic scroll site for [business]', 'scroll-video demo for [url]', 'video landing page for [business]'. Takes a (usually outdated) local-business URL, generates an AI hero video via Higgsfield (Seedance/Kling), and rebuilds ALL the business's real content into either (A) a scroll-scrubbed canvas site or (B) an autoplay video-hero landing page with timed info beats."
argument-hint: "[url of the business website]"
disable-model-invocation: true
---

# 3D Website — Cinematic Video Demo Sites

Turn a bad local-business website into a cinematic demo with the business's REAL content (services, menu, hours, contact) rebuilt in a luxury design system. Sales weapon for demo-pitching — a $2k+ deliverable.

**Two modes — pick at Step 3 (concept), confirm at Checkpoint 1:**
- **Mode A · scroll-scrub (default, Steps 1–12 below):** the AI hero video plays frame-by-frame as the visitor scrolls (WebP frames + canvas).
- **Mode B · video-hero:** a full-screen autoplay video "walks through" the info with timed overlay beats — no scrubbing, no frame pipeline, lag-immune. Read `references/video-hero.md` and adapt `templates/video-hero-exemplar.html` (a proven production build, anonymized). Choose B when the client/reference wants "a video that just plays" (e.g. caesar-palm-jumeirah.vercel.app style) or when scroll-lag risk matters. Steps 1–4 (scrape → classify → concept → Checkpoint 1) and Step 12 are shared; generation/build/verify/deploy specifics live in video-hero.md.

**Reference files (read on demand, not upfront):**
- `references/shot-archetypes.md` — vertical → shot-list mapping + paste-ready generation briefs
- `references/design-system.md` — palette tokens, layer stack, section specs
- `references/scroll-engine.md` — dwell engine internals, tuning table, troubleshooting
- `references/higgsfield.md` — CLI + manual generation paths, credit guardrails, fallbacks
- `references/video-hero.md` — Mode B: architecture, dual-orientation generation, xfade post, range-server verify, direct-API deploy, gotchas

**Output location:** `demos/<slug>-3d/` inside the current project (Mode B: `demos/<slug>-video/`), single-file `index.html`. Deployed as `<slug>-3d.netlify.app` / `<slug>-video.netlify.app` (or your host of choice).

---

## Hard Rules (non-negotiable)

1. **Zero generation spend before Checkpoint 1 approval.** No Higgsfield calls, no exceptions.
2. **Hero-image-first.** Generate ONE hero image, pass it as image reference to EVERY clip. Consistency beats quality — a softer clip where the subject is identical across shots feels more expensive than beautiful clips of four different subjects.
3. **Real photos as start frames** whenever the business has usable photos — Seedance animates THEIR space, not an invented one.
4. **Credit defaults (Mode A):** std mode, 1080p, 16:9, ~8s, no audio. Cap: 1 hero image + 3 clips. Multiple takes (2–3) on the hero clip ONLY; first-acceptable everywhere else. 4K only with explicit approval — Mode B's hybrid tier (4K landscape + 1080p portrait, ~775cr) counts as approved when the user picks it at Checkpoint 1.
5. **Nothing from the old site gets dropped.** Every service, price, hour, phone, address, and paragraph of substance lands on the new site.
6. **Raw generation MP4s never deploy — they stay in `source/`.** Mode A delivers WebP frames; Mode B delivers re-encoded, budgeted MP4s from a clean `_deploy/` dir.
7. **Verify every render visually** — read the screenshots, don't spot-check.

---

## Workflow

### Step 1: Scrape the source site

WebFetch the homepage, then discover and fetch sub-pages: about, services/menu, team, contact, gallery. Preserve every paragraph of substance verbatim. Extract:

- Brand name, tagline, one-line positioning
- ALL services/menu items with prices
- Hours, phone, address, booking/social links
- Owner/team names, testimonials, years in business, ratings
- Real numbers for the stat bar (years open, services count, star rating, clients)

Download the logo and 3–6 best real photos (interior, product, team, signature work) to `demos/<slug>-3d/assets/source/`. Check OG images and Google Maps photos if the site is image-poor.

### Step 2: Classify vertical → archetype + accent

Read `references/shot-archetypes.md`. Map the business to an archetype (Restaurant, Product Reveal, Journey, Chained Tour, Gym, E-com Drop, SaaS, Studio) and an accent palette. When ambiguous, pick the archetype whose scroll narrative best matches what the business sells emotionally.

### Step 3: Write the concept doc (in-chat)

Present, in this order:

1. **Scrape summary** — brand, vertical, content inventory (what will populate each section)
2. **Hero image brief** — one paragraph, specific (subject, lighting, mood, composition)
3. **Numbered shot list** — 3 chained ~8s clips with the chaining plan (which real photo starts clip 1; each clip's final frame starts the next)
4. **Scroll narrative map** — which clip second lands under which of the 6 dwell sections
5. **Credit estimate** — clips × ~40–60 credits + hero takes, with dollar range
6. **Recommended accent + fonts**

### Step 4: CHECKPOINT 1 — approval gate

Single AskUserQuestion call: confirm content summary, approve/adjust visual concept, approve clip count + credit estimate. **Do not generate anything before this.**

### Step 5: Generate visuals

Read `references/higgsfield.md` for the full protocol. Two paths:

**CLI path (PRIMARY — proven):** `node_modules/.bin/higgsfield` inside this skill's folder (run `higgsfield auth login` once; then `workspace set` first). Per higgsfield.md:
1. `generate cost` check → generate hero image (gpt_image_2, 2–3 takes, 7cr each) → view, pick best
2. Clip 1: `generate create seedance_2_0 --start-image <hero> --duration 6 --resolution 1080p --mode std --generate_audio false --wait --json` (54cr)
3. After each clip: `extract_frames.py --last-frame` → next clip's `--start-image` (+ `--image-references <hero>`)
4. Parse `result_url` from JSON, curl each MP4 to `demos/<slug>-3d/source/clip-0N.mp4`, verify it probes as video

**Manual path** (CLI unauthenticated and the user unavailable to fix):
1. Print each brief as a formatted block the user pastes into the Higgsfield web UI (model, mode, resolution, duration, image refs by name, full prompt)
2. Tell them: save results as `demos/<slug>-3d/source/clip-01.mp4` … `clip-03.mp4` (and `hero.png`)
3. Stop the session politely; resume when they say the clips are in

### Step 6: Concatenate clips

```bash
python3 ~/.claude/skills/3d-website/scripts/extract_frames.py \
  --concat "demos/<slug>-3d/source/clip-*.mp4" \
  --concat-output "demos/<slug>-3d/source/journey.mp4"
```

Normalizes codec/fps/resolution and joins in filename order. Skip if there's only one clip.

### Step 7: Extract frames

```bash
python3 ~/.claude/skills/3d-website/scripts/extract_frames.py \
  --input "demos/<slug>-3d/source/journey.mp4" \
  --output "demos/<slug>-3d/frames" \
  --quality 80
```

Show the manifest summary. **Payload ladder** if over budget (>10MB desktop or >5MB mobile): `--quality 60` → `--desktop-res 1600x900` (+`--desktop-only` if mobile passed) → `--frames 90` last resort (frame count = scrub smoothness). Re-run until under budget. Particle/data-dense abstract visuals compress far worse than they look — budget 2–3 extraction iterations on those.

**Owned sites skip the tight budget.** The 10MB target is for cold-outreach demos over unknown connections. For sites you own, q50/1440 reads grainy on Retina (canvas renders ~half-native, artifacts compound) — extract at **1920×1080 q75+** (~18MB desktop / ~8MB mobile is fine) and lean on the progressive loader. See `references/scroll-engine.md` Payload Budget Ladder.

### Step 8: Build the site

Copy `templates/template.html` → `demos/<slug>-3d/index.html` and fill every `{{TOKEN}}`:

- **Tokens:** brand name, slug, accent colors (from archetype), Google Fonts, `FRAME_COUNT`, scroll height (from manifest `recommended_scroll_height`), dwell centers, tint colors
- **6 scroll overlays** with REAL copy: Hero (name + tagline + stat bar with real numbers) · Vision (owner quote or best about-page line) · Details (signature services w/ real prices) · Grid (6 service/menu highlights) · Context (location, hours, neighborhood) · CTA (phone, booking link, address)
- **Below-the-fold sections** carrying ALL remaining content: full services/menu, about/story, gallery (mix extracted frames + real photos from `assets/source/`), hours + map link, contact footer
- Every button must work: `tel:`, `mailto:`, booking URLs, map links

Design rules live in `references/design-system.md`. Engine internals and tuning in `references/scroll-engine.md`.

### Step 9: Verify locally

```bash
cd demos/<slug>-3d && python3 -m http.server 8080
```

Then:

```bash
node ~/.claude/skills/3d-website/scripts/scroll_screenshots.js http://localhost:8080 demos/<slug>-3d/_verify
```

Captures 0/20/40/60/80/100% scroll at desktop (1440×900) and mobile (390×844). **Read every screenshot.** Check against the quality checklist below. Iterate until it passes.

### Step 10: CHECKPOINT 2 — user reviews

Point the user at `http://localhost:8080`. They rate /10. Iterate on feeling-based notes ("hero 20% slower" → raise section vh; "too sticky" → lower DWELL_PEAK; see the tuning table in `references/scroll-engine.md`). Ship at 9+.

### Step 11: Deploy to Netlify

PAT flow — requires `NETLIFY_AUTH_TOKEN` in your environment (create one at app.netlify.com → User settings → Applications → Personal access tokens) and your team slug in place of `YOUR_ACCOUNT_SLUG` (Team settings → General):

```bash
site_json=$(npx netlify-cli api createSite --data '{"name":"<slug>-3d","account_slug":"YOUR_ACCOUNT_SLUG"}')
# If name ignored, PATCH rename:
curl -X PATCH https://api.netlify.com/api/v1/sites/<site_id> \
  -H "Authorization: Bearer $NETLIFY_AUTH_TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"<slug>-3d"}'
npx netlify-cli deploy --prod --dir="demos/<slug>-3d" --site=<site_id>
```

Do NOT deploy `source/` — deploy from a clean dir if needed, or keep source outside the deploy dir. Verify the live URL loads and the first frame appears <1s.

### Step 12: Pitch hook

If this demo is for outreach, offer to draft the pitch email: live URL up top (pattern interrupt), before/after framing, price anchor. Draft only — never send without explicit approval.

---

## Quality Checklist (Step 9 gate)

- [ ] 60fps scrub, no jank
- [ ] First frame visible <1s (progressive load working)
- [ ] Dwell "almost-stops" align with the 6 overlay sections
- [ ] Payloads: desktop <10MB, mobile <5MB (check manifest.json)
- [ ] Mobile frames load on narrow viewport (FRAME_DIR switch works)
- [ ] `prefers-reduced-motion` → static first frame + visible content
- [ ] No blank/white frames anywhere in the scrub
- [ ] Letter-split hero animates; stat counters count up with real numbers
- [ ] All 6 overlays appear/disappear at correct positions
- [ ] Below-fold sections carry 100% of the source site's content
- [ ] Every button/link works (tel/mailto/booking/map)
- [ ] Gallery loads with parallax; loader exits cleanly
- [ ] Custom cursor desktop-only; particles subtle

## Common Iteration Requests

| User says | Change |
|---|---|
| "Slower scroll" | Increase animation section height (650vh → 900vh) |
| "Too sticky at sections" | DWELL_PEAK 3.5 → 2.5 |
| "Smoother" | LERP_FACTOR 0.16 → 0.10 |
| "More responsive" | LERP_FACTOR 0.16 → 0.22 |
| "Feels flat" | Add one cursor interaction or raise particle opacity slightly |
| "Laggy / stuttery scroll" | Check `scroll-engine.md` Performance Rules — usually backdrop-filter crept back in over the canvas |

## What This Skill Is NOT For

- Regular (non-video) site rebuilds → use a standard site-remodel workflow
- Embedding a plain video player in an otherwise normal site → just use `<video>` (Mode B is a full cinematic landing build, not an embed)
- Sites where the business has no visual story (pure B2B services with nothing to film) → flag it, suggest a standard rebuild instead
