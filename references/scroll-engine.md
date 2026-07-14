# Scroll Engine — Internals, Tuning, Troubleshooting

The engine lives complete in `templates/template.html`. This file explains how it works so you can tune it, not so you can rewrite it.

## Scroll-Dwell Remap (the "magic" feel)

Linear scroll→frame mapping feels mechanical. The dwell engine creates "almost stops" at each content section — scroll slows there (time to read), speeds up between.

1. **Dwell centers** = the six `data-show-at` positions (default: 0.065, 0.21, 0.365, 0.525, 0.685, 0.89). They MUST match the overlay attributes or the stops land in the wrong places.
2. At each center a Gaussian density peaks: `density(p) = 1 + Σ DWELL_PEAK · exp(-((p - cᵢ)² / (2·DWELL_WIDTH²)))`
3. Build a cumulative integral lookup table (REMAP_N = 2000 samples), normalize to [0,1].
4. Invert it: actual scroll position → effective progress. More scroll distance is consumed per unit of progress near the centers → the video "pauses" while text is readable.

**Parameters:**
- `DWELL_WIDTH` 0.045 — width of the slow zone (smaller = tighter pause)
- `DWELL_PEAK` 3.5 — how much slower at the peak (higher = more dramatic stop)

## Frame Pipeline

- **Progressive loading:** load ~12 critical frames first (evenly spaced), draw frame 0 immediately, hide loader; stream the rest (encoded only) in batches of 10.
- **Two-tier frame store:** every frame keeps its encoded `Image` (~50KB); decoded ImageBitmaps fill a window around the scrub position via `ensureWindow()`, pressure-gated so decode never competes with a janking scroll. The ~12 critical frames stay decoded forever as anchors. `WINDOW` is memory-tiered: phones + low-`deviceMemory` machines get ±24 (~85MB peak); other desktops decode everything (~1GB — fine with plentiful RAM, keeps the scrub per-frame exact).
- **LERP scrub:** time-based — `k = 1 - (1 - LERP_FACTOR)^(dt/16.7)` so tracking feels identical at 60Hz and 120Hz (ProMotion). `LERP_FACTOR` 0.22 mobile (touch expects tight tracking) / 0.16 desktop. Draw `Math.round(currentFrame)`.
- **Frame resolver:** exact bitmap, else nearest decoded bitmap (anchors guarantee one within ~8 frames), else the encoded Image — never draw blank.
- **Scroll progress:** `-rect.top / (rect.height - innerHeight)` clamped [0,1] on the animation section, read ONCE per frame into `sectionRect` and reused by `sectionOnScreen()`.
- **Canvas:** DPR capped at min(2, sourceFrameWidth / clientWidth) — a backing buffer bigger than the source adds raster cost, zero detail. `getContext('2d', {alpha:false})`. Resize handler ignores no-op size changes (mobile URL-bar churn). `drawFrame` skips when the resolved image is unchanged.
- **Mobile:** `matchMedia('(max-width: 768px)')` picks `frames/mobile/`; `FRAME_STEP = 2` loads every 2nd frame; gallery `<img>` srcs swap to `frames/mobile/` too. The canvas and overlays are sized `100lvh` so the mobile URL-bar toggle never reallocates the canvas or relayouts text mid-scroll.
- **Reduced motion:** `prefers-reduced-motion` → draw first frame statically, force all overlays visible, skip particles/cursor.

## Performance Rules (measured on a real production build)

Violating these re-introduces the lag that was debugged out (desktop scroll p95 67ms → 18ms):

1. **Never put `backdrop-filter` over the scrub canvas.** Every canvas repaint re-blurs the glass — this alone cost 12fps during scroll on desktop. Use translucent ink panels (`rgba(20,18,16,0.55)`); against dark footage they read the same.
2. **One conductor rAF loop.** Particles render at half rate from the main loop (velocities doubled to compensate) and only while the animation section is on screen; gallery parallax is IntersectionObserver-gated; the cursor-ring loop stops when settled. No subsystem gets its own free-running loop.
3. **Skip work when inputs haven't changed.** `drawFrame` bails when the resolved image is unchanged; `updateUI` bails when `raw.toFixed(4)` + section-visibility key is unchanged. An idle page must do near-zero work per frame or phones thermal-throttle and everything degrades.
4. **Overlay transitions = opacity + transform only.** No `filter: blur()` transitions — they repaint large regions per frame at every section boundary.
5. **Mobile scrim is full-width vertical.** The desktop left-edge scrim leaves full-width mobile text illegible over bright footage; the mobile media query overrides `#grad-left` top-to-bottom and adds text-shadows.
6. **Memory-tier the decoded frames.** Full up-front decode = ~1GB on desktop / ~190MB on phones — jetsam/GC jank on real devices that short synthetic runs never show. But the sliding window has its own cost: drawing a freshly-decoded bitmap loses 2-3 vsyncs on desktop-size canvases (measured; a tiny-canvas pre-touch does NOT avoid it). Hence the tier: tight window where memory is scarce and canvases small (phones), full decode where memory is plentiful (desktops), `deviceMemory <= 4` catches weak laptops.
7. **Decode yields to frame pressure.** New `createImageBitmap` calls only start when the rAF-delta EMA is under ~22ms — decode work must never compete with an actively janking scroll.
8. **`100lvh` for the canvas + overlays.** The mobile URL-bar toggle otherwise reallocates the canvas backing buffer and relayouts overlay text exactly mid-scroll.

## Tuning Table

| Feeling | Knob | Direction |
|---|---|---|
| Scroll too fast overall | animation section height | 650vh → 900vh |
| Scroll too slow / boring | section height | 650vh → 450vh |
| Sections feel sticky/gluey | DWELL_PEAK | 3.5 → 2.5 |
| Sections fly past, can't read | DWELL_PEAK 3.5 → 4.5 or DWELL_WIDTH 0.045 → 0.06 | |
| Scrub feels laggy/floaty | LERP_FACTOR (0.22 mobile / 0.16 desktop) | raise by ~0.06 |
| Scrub feels twitchy | LERP_FACTOR | lower by ~0.06 |
| Text appears at wrong video moment | shift that section's data-show-at AND the matching dwell center | keep them equal |

Scroll height comes from the manifest (`recommended_scroll_height`, ~3.3vh per frame, min 300vh) — trust it as the starting point.

## Payload Budget Ladder

**Owned sites vs. cold-outreach demos.** The <10MB target below is for pitch demos loaded once over unknown connections. For sites YOU own, don't crush to q50/1440 for a tight budget — it reads cheap/grainy on Retina (the canvas renders at ~half native res, so q50 artifacts compound). Go **1920×1080 @ q75+** and lean on the progressive critical-frames loader; ~18MB desktop / ~8MB mobile is fine there.

Target (cold demos): desktop <10MB, mobile <5MB (manifest.json reports both). In order:
1. `--quality 60`
2. `--desktop-res 1600x900` (add `--desktop-only` if mobile already passed — keeps the mobile set)
3. `--frames 90` (last resort — frame count IS the scrub smoothness; drop resolution before frames)

Real-world calibration: an 18s, 3-clip interior-heavy video (tin ceilings, wood grain) needed steps 1+2 — quality 80 → 16.6MB, quality 60 → 11.4MB, +1600x900 → 9.2MB. Expect the ladder on interior-heavy verticals.

Never ship the MP4; frames ARE the compressed delivery format (~90% smaller than naive video embedding and scrubbable without decode-seek jank).

## Troubleshooting

| Issue | Fix |
|---|---|
| FFmpeg not found | `brew install ffmpeg` (macOS) / `apt install ffmpeg` (Linux) |
| No libwebp in ffmpeg | script auto-falls back to PNG→Pillow; or `brew reinstall ffmpeg` |
| Animation stutters | check Performance Rules above first (backdrop-filter creep is the usual culprit); then fewer frames |
| White flash between frames | nearest-frame fallback broken — check frame paths/naming |
| Canvas blank on mobile | `frames/mobile/` missing or FRAME_DIR switch broken |
| Loading bar stuck | a frame 404'd — check console, verify count matches FRAME_COUNT |
| Dwell stops misaligned | data-show-at ≠ dwell centers — they must be identical arrays |
| Tempted to add glass blur | don't — see Performance Rules #1; translucent panels only |
| CORS error locally | serve via `python3 -m http.server 8080`, never file:// |
| Cursor jittery | ring LERP 0.15 → 0.2 |
