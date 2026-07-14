# Mode B: Video-Hero — Autoplay-Video Landing Page (no scroll-scrub)

Proven end-to-end in production (client-approved, live). Adapt the anonymized exemplar at `templates/video-hero-exemplar.html` — don't rebuild from scratch.

## When to pick Mode B over the scroll-scrub default

- Client/reference wants "a video that just plays and walks you through the info" (reference model: https://caesar-palm-jumeirah.vercel.app/ — specifically its MOBILE branch)
- Lag risk matters (old phones, heavy footage): Mode B has NO frame-decode pipeline — it's one well-encoded `<video>`, so the entire scroll-perf problem class disappears
- The story fits a ~20s continuous walkthrough with 5 info beats fading over it

Mode A (scroll-scrub) still wins when the client wants the visitor to *control* the camera with scroll.

## Architecture (what the exemplar implements)

- `#hero` at `100vh` + `100lvh`; `<video muted loop playsinline autoplay preload="auto">`, `object-fit: cover`
- **Two native encodes, JS-swapped** — `matchMedia('(max-width: 767px)')` picks `PROFILES.mobile` (9:16 portrait) or `.desktop` (16:9); assign `video.src`/`poster` directly in JS (single-src sidesteps iOS `<source>`-order quirks). NEVER crop landscape to portrait — generate a native 9:16 chain.
- **5 info beats** = absolutely-stacked overlays, opacity+transform transitions only, windows in seconds in `PROFILES.*.beats`. Persistent stat bar bottom-left. Beat dots right edge.
- **Beat conductor = always-on rAF loop reading `video.currentTime`.** NOT `requestVideoFrameCallback` (halts on pause/seek/stall → beats freeze; this bit us during verification), NOT `timeupdate` (~4Hz, too coarse). Bail out when the resolved beat index hasn't changed. Loop-wrap detector (`t < lastT - 1`) increments a cycle counter; theatrical entrances (letter-split, stat count-up) fire cycle-0 only; last beat ends ~0.6s before `duration` so it fades before the wrap.
- **Autoplay fallback chain:** `play()` resolves → hide loader, conduct. Rejects (iOS Low Power, data-saver) → poster + beat 0 + stat bar + "Watch the walkthrough" tap-to-play retrying on hero `touchstart`. `prefers-reduced-motion` → **never assign `src`** (zero video download), swap in poster `<img>`, show beat 0 + full content.
- Loader dismissed on `canplaythrough` OR 2.5s timeout — slow networks land on poster + text, not a spinner.
- All Mode A perf laws still apply: zero `backdrop-filter` over the video (grep-check before ship), translucent `rgba(20,18,16,0.55)` panels, full-width vertical scrim + text-shadow on mobile.

## Generation (Higgsfield CLI, per higgsfield.md protocol)

Beat rhythm target: ~4–5s per beat → **4 landscape clips (24s) + 3 portrait clips (18s)**, 6s each.

1. Landscape hero ×3 takes (`gpt_image_2 --aspect_ratio 16:9 --quality high --resolution 2k`, 7cr each) → pick for: light matching the OPENING beat (morning), a camera path (open-plan), local anchor (skyline).
2. Portrait hero ×2 takes at `9:16` with the chosen landscape hero as `--image-references` → same space, vertical composition.
3. Chains via last-frame handoff (`extract_frames.py --last-frame`), every clip carries its hero as `--image-references`. Prompts: "single continuous stabilized gimbal move", one action per clip, "no people" (a gloved hand doing ONE microfiber wipe is the exception — client-loved, keep that beat in cleaning verticals).
4. **Loop-closer clip: same light as the opening + composition echoing clip 1's first frame.** In the proven run, the final landscape clip landed nearly pixel-close to clip 1 → invisible loop seam. Do NOT drift to golden hour on the closer.

**Quality tiers (live-quoted 2026-07; re-run `generate cost` before quoting):** 6s std clip = 54cr @1080p / 132cr @4K; `--bitrate_mode high` is free — always set; `--generate_audio false` always. **Default = hybrid (~775cr): 4K landscape + 1080p portrait.** 4K master → lanczos-downscaled 1080p delivery is the "4K look"; 4K portrait adds nothing on a 6" screen. Present tiers at Checkpoint 1 (all-1080p ≈467cr, all-4K ≈1,091cr, trim 3L+2P ≈305cr).

## Post-production

**Crossfade every clip boundary — hard rule.** Plain concat produces a visible "blip" where one clip's camera move reverses into the next (a real client complaint). 0.6s `xfade` dissolves fix it:

```
# per input: scale to delivery res, fps=30, format=yuv420p, settb=AVTB  (settb REQUIRED before xfade)
# offsets: offset_n = n * (clip_dur - fade). For 6.0417s clips, 0.6s fade:
#   o1=5.4417  o2=10.8833  o3=16.325   total = N*dur - (N-1)*fade
[v0][v1]xfade=transition=fade:duration=0.6:offset=5.441667[a]; [a][v2]xfade=...
# encode intermediate master at -crf 17
```

Delivery encodes (budget: ≤12MB desktop, ≤10MB mobile):
- Landscape: **2-pass** libx264 to a computed bitrate (`target_MB*8192/duration_s` kbps; e.g. 3850k for 11MB over 22.4s). CRF alone overshot (crf21 → 21MB on detail-heavy interiors).
- Portrait: `-crf 23 -preset slow` usually lands ≤10MB. Both: `-profile:v high -level 4.2 -pix_fmt yuv420p -movflags +faststart -an`.
- Posters: first frame → PNG → **Pillow** WebP q82 (`Image.open(p).save(out,'WEBP',quality=82,method=6)`) — Homebrew ffmpeg often ships WITHOUT libwebp.

## Verify (scripts in `scripts/`)

1. **Serve with `scripts/range_server.js`, NOT `python3 -m http.server`** — Python's server has no Range support → `video.seekable` = [0,0] → every programmatic seek lands at 0 and beat verification silently lies (looks "stuck on beat 0"). Netlify serves 206 in prod, so this is a local-verify-only trap.
2. `scripts/beat_shots.js <url> <outDir>` — pauses at each beat's midpoint + screenshots both viewports, then shoots each below-fold section (edit its section-ID list to match the page). READ every screenshot.
3. Forced-reject test for tap-to-play: `page.evaluateOnNewDocument` overriding `HTMLMediaElement.prototype.play` to reject — Chrome's `--autoplay-policy=user-gesture-required` does NOT block muted autoplay, so only the override exercises the catch branch.
4. Reduced-motion test: emulate `prefers-reduced-motion`, assert **zero .mp4 requests**.
5. Grep index.html for `backdrop-filter` (comments mentioning it are fine; CSS declarations are not).
6. Gate: poster <1s · playback <2.5s · every beat ≥3.5s readable · clean loop wrap · links live · payload in budget. A real-iPhone check is the only true test for iOS autoplay + smoothness — ask the user to check on their phone.

## Deploy — direct API only (CLI masks errors)

Requires `NETLIFY_AUTH_TOKEN` in your environment and your team slug in place of `YOUR_ACCOUNT_SLUG`.

```bash
# stage _deploy/ = index.html + media/ only, + _headers ("/media/*  Cache-Control: public, max-age=31536000, immutable")
curl -X POST https://api.netlify.com/api/v1/YOUR_ACCOUNT_SLUG/sites -H "Authorization: Bearer $NETLIFY_AUTH_TOKEN" \
  -H "Content-Type: application/json" -d '{"name":"<slug>-video"}'          # → site_id
cd _deploy && zip -r -q /tmp/site.zip . -x '.*'
curl -X POST https://api.netlify.com/api/v1/sites/<site_id>/deploys \
  -H "Authorization: Bearer $NETLIFY_AUTH_TOKEN" -H "Content-Type: application/zip" --data-binary @/tmp/site.zip
# poll /api/v1/deploys/<deploy_id> until state=ready, then: index 200, both mp4s 206 w/ Range, posters 200
```

Post-deploy headless smoke test on the LIVE url (both viewports): video playing, correct per-viewport src, beats advancing.

## Gotchas index (each cost real time in production)

| Trap | Fix |
|---|---|
| Higgsfield job JSON is an **array** | `d[0]['result_url']` |
| rVFC conductor freezes when paused/seeking | always-on rAF reading currentTime |
| python http.server: no Range → seeks land at 0 | `scripts/range_server.js` |
| crf-only landscape encode overshot budget 2× | 2-pass to computed bitrate |
| ffmpeg (Homebrew) lacks libwebp | Pillow for all WebP output |
| Hard concat cuts read as "blips" between clips | 0.6s xfade at every boundary (settb=AVTB first) |
| Chrome user-gesture policy still allows muted autoplay | override play() to reject to test tap-to-play |
| AI gallery stills undermined trust ("obviously not accurate") | don't ship AI stills as a "results" gallery; video reads as cinematic, stills read as fake claims |
| Golden-hour loop closer | keep closer in opening light, echo opening composition |

## Client content rules (learned in production, generalize)

- No AI-generated "results/gallery" sections — cut entirely unless the client supplies real photos.
- Keep the Booking/Phone/Email/Payment table as `#contact`; every tel/mailto tappable.
- AI interiors are "representative visuals" — disclose to the client before close (same rule as Mode A).
