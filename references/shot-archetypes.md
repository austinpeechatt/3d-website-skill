# Shot Archetypes — Vertical → Visual Concept Mapping

Adapted from publicly-shared Higgsfield/Seedance prompt techniques (credit: Zubair Trabzada's prompt pack) to a 3-clip default budget with real-business grounding.

## The Three Laws

1. **Hero-image-first.** Generate ONE hero image before any video. Pass it as an image reference to EVERY clip. A slightly softer clip where the subject looks identical across shots feels more expensive than beautiful clips of four slightly different subjects. Never remove this step.
2. **Chain for one continuous move.** Seedance (and Kling) accept start_image / end_image. Use each clip's final frame (`extract_frames.py --last-frame`) as the next clip's start image → N clips scrub like one unbroken camera move.
3. **Real business photos as start frames / references.** The model animates THEIR space, product, or dish — not an invented one. This is what makes the demo land emotionally with the owner. If the site is image-poor, pull OG images and Google Maps photos before falling back to fully-generated visuals (and flag that to the user at Checkpoint 1 as "representative visuals").

## Vertical → Archetype → Accent

| Vertical | Archetype | Accent family | Fonts (heading / body) |
|---|---|---|---|
| Restaurant / cafe / bar | Restaurant Arc | Ember gold `#c89848` | Playfair Display / DM Sans |
| Salon / barber / spa / medspa | Craft Reveal | Champagne `#C9A84C` on near-black | Playfair Display / DM Sans |
| Dental / medical / wellness | Calm Journey | Soft violet `#7B61FF` or trust blue `#4a6aff` | Sora or Playfair / DM Sans |
| Real estate / property / hotel | Chained Tour | Champagne gold `#C9A84C`, ink bg | thin serif (Playfair 300) / DM Sans |
| Gym / fitness / martial arts | Iron Arc | Blood red `#E63B2E` on charcoal | heavy condensed (Oswald/Archivo) / DM Sans |
| Retail product / e-com | Product Reveal | Match brand; default gold on off-black | Playfair / DM Sans |
| Auto / detailing / machines | Machine Run | Electric cyan `#22d3ee` on black | ultrawide condensed / DM Sans |
| Software / SaaS / tech services | Signal Assembly | Violet `#7c3aed`, near-black → white body | geometric sans (Sora) / DM Sans |
| Generic local service (plumber, landscaper, cleaner) | Calm Journey through their work | Trust blue or brand color | Playfair / DM Sans |

When ambiguous: pick the archetype whose scroll narrative matches what the business sells *emotionally* (a wedding venue sells the walk-through → Chained Tour; a knife sharpener sells craft → Craft Reveal).

## Generation defaults (all archetypes)

- Model: Seedance 2.0 preferred; Kling 3.0 / Veo 3.1 fallback (see `higgsfield.md` for availability)
- std mode · 1080p · 16:9 · ~8s · **no audio**
- 2–3 takes of clip 1 (the hero scrub is 80% of the wow); first-acceptable for clips 2–3
- 4K only on explicit request for a final showpiece render

---

## Archetypes (hero brief + 3-clip shot list + dwell map)

Each shot list is written to be pasted into a generation brief with `[BUSINESS]` specifics filled in. The dwell map shows which clip beat sits under which overlay section (6 dwell centers: 0.065, 0.21, 0.365, 0.525, 0.685, 0.89).

### 1. Restaurant Arc (restaurants, cafes, bars)

**Hero image:** The signature dish/drink of [BUSINESS] in dramatic close-up — cinematic amber light, dark background, steam/embers, shallow depth of field. Use their real food photo as reference if available.

1. **THE FIRE/POUR** — slow-motion macro of the signature item being made (sear over flame / espresso pour / cocktail stir), embers or steam rising into darkness, cinematic amber light.
2. **THE ROOM** — slow dolly through the dining room at golden hour: real interior photo as start frame; candlelight, warm bokeh, a bartender or server moving in background.
3. **THE CRAFT** — overhead shot of hands plating/finishing a dish, steam curling, dark slate surface, ending on a held hero frame.

**Dwell map:** Hero + Vision over clip 1 · Details + Grid over clip 2 · Context + CTA over clip 3.

### 2. Craft Reveal (salons, barbers, spas, medspas)

**Hero image:** The signature moment of the craft — scissors mid-cut with hair suspended, straight razor on a leather strop, facial steam in a beam of light — moody, one warm key light, near-black room.

1. **THE RITUAL** — extreme slow-motion macro of the signature tool in action, particles (hair, mist, steam) drifting through a single shaft of light.
2. **THE SPACE** — slow dolly through the real interior (start frame = their best interior photo), warm mirror lights igniting one by one.
3. **THE FINISH** — client reveal moment: chair turn toward mirror / final brush-off, shallow focus, ending on a confident held frame.

**Dwell map:** Hero + Vision over clip 1 · Details + Grid over clip 2 · Context + CTA over clip 3.

### 3. Calm Journey (dental, medical, wellness, generic services)

**Hero image:** The practice's calmest, most premium visual — treatment room in soft morning light, or an abstract of their work (clear aligner catching light, hands in gloves arranging instruments) — bright, airy, one accent color.

1. **THE ARRIVAL** — glide from the entrance into the space (real reception photo as start frame), morning light, everything still and clean.
2. **THE CARE** — macro beauty shots of the work: instruments, technology, gentle hands — no clinical anxiety triggers (no needles, no drills mid-use).
3. **THE RESULT** — a genuine smile / relaxed patient / after-state in warm light, ending on a held portrait-adjacent frame.

**Dwell map:** Hero over clip 1 · Vision + Details over clip 2 · Grid + Context + CTA over clip 3.

### 4. Chained Tour (real estate, venues, hotels — STRICT chaining)

**Hero image:** The property exterior at dusk, lights igniting. Use the real listing/venue photo as the base reference.

1. **THE APPROACH** — aerial/drone curve toward the facade at dusk (start frame = real exterior photo), lights coming on.
2. **THE ARRIVAL** — through the entrance into the main space (start = clip 1's last frame; bias with a real interior photo reference), one continuous glide.
3. **THE REVEAL** — the money shot: terrace/ballroom/suite at night, city lights or landscape beyond, timelapse clouds, held final frame.

**Dwell map:** progress indicator names each space as you pass. Hero over clip 1 · Vision + Details + Grid over clip 2 · Context + CTA over clip 3. Realtors pay for exactly this — still photos turned into cinematic movement.

### 5. Iron Arc (gyms, fitness, martial arts)

**Hero image:** An athlete mid-ritual in their actual gym — chalked hands clapping in a shaft of light, wraps being tightened — charcoal darkness, one overhead beam.

1. **THE RITUAL** — slow motion: chalk clap / glove strike, the cloud blooming through a single overhead light.
2. **THE IRON** — macro tracking along equipment in their space (start frame = real gym photo): knurling, plates settling, cables under tension.
3. **THE GRIND** — a member mid-effort, camera tracking low and fast, breath visible, ending on a held finish-line frame.

**Dwell map:** Hero + Vision over clip 1 · Details + Grid over clip 2 · Context + CTA over clip 3.

### 6. Product Reveal (retail, e-com, single hero product)

**Hero image:** The hero product floating in a black void, dramatic rim lighting, faint particle dust. Real product photo as reference — the model animates THEIR product.

1. **HERO ORBIT** — slow, perfectly smooth 360° studio turntable of the product, rim light, dust drifting. (Scroll = rotation.)
2. **MACRO FLY-THROUGH** — extreme close-up glide across materials, stitching, engraving, light rippling on surfaces.
3. **THE ASSEMBLY / THE CONTEXT** — product assembling from floating components (if it has parts) OR the product in its natural habitat with a slow push-in.

**Dwell map:** Hero + Vision over the orbit · Details + Grid over macro · Context + CTA over clip 3.

### 7. Machine Run (auto, detailing, boats, drones, machinery)

**Hero image:** The machine low and wide at dawn/dusk, matte environment, light signature on.

1. **REVEAL** — dust/fog settles to reveal the machine motionless; lights ignite.
2. **THE RUN** — low tracking shot in motion through real terrain, environment ribboning past.
3. **NIGHT MODE** — darkness; only the light signature and reflections carving through, held final frame.

**Dwell map:** optional speed-style HUD climbing with scroll progress. Hero over reveal · Details + Grid over run · Context + CTA over night.

### 8. Signal Assembly (SaaS, software, tech services)

**Hero image:** Their actual dashboard/product UI floating in a dark void (screenshot as reference), data particles around it.

1. **ASSEMBLY** — thousands of glowing particles swirl and assemble into the product UI; a key metric pulses.
2. **THE SIGNAL** — macro glide across charts/numbers, one anomaly lighting up and being caught.
3. **THE CALM** — the product on a laptop in a bright minimal office, steam from coffee, everything under control. (Real screen recording beats generation here — generated hero + real product shots is the credibility combo.)

**Dwell map:** Hero over assembly · Vision + Details over signal · Grid + Context + CTA over calm; body can fade near-black → white after the scrub.

---

## Brief format (what Checkpoint 1 shows the user)

```
HERO IMAGE — [one specific paragraph: subject, lighting, mood, composition, which real photo is the reference]

CLIP 1 — [NAME] (8s, std, 1080p, 16:9, no audio)
  start: [real photo / hero image]   refs: hero image
  [shot description — one camera move, one subject, specific light]

CLIP 2 — [NAME] (8s, std, 1080p, 16:9, no audio)
  start: clip 1 final frame          refs: hero image
  [...]

CLIP 3 — [NAME] (8s, std, 1080p, 16:9, no audio)
  start: clip 2 final frame          refs: hero image
  [...]

CREDITS: ~[N] ([breakdown]) ≈ $[range]
```

One camera move per clip. One primary action per scene — Seedance degrades with compound actions.
