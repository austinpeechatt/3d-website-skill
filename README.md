# 3D Website Skill for Claude Code

Turn any outdated local-business website into a **cinematic AI-video landing page** — the kind of demo that makes a business owner stop scrolling. This is a reusable [Claude Code](https://claude.com/claude-code) skill: install it once, then run `/3d-website [url]` and Claude walks the entire pipeline with you — scrape → concept → AI video generation → build → verify → deploy.

**Two output modes:**
- **Mode A — Scroll-scrub:** the AI hero video plays frame-by-frame as the visitor scrolls, with 6 content sections that "dwell" over the right moments. WebP frames + canvas, 60fps, works on phones.
- **Mode B — Video-hero:** a full-screen autoplay video walks through the business with 5 timed info beats. No scrubbing, lag-immune, great on old phones.

Both rebuild **100% of the business's real content** (services, prices, hours, contact) into a luxury design system. These are $2k+ deliverables if you sell web design or run demo-based cold outreach.

---

## 🚀 Install (3 steps)

**1. Put this folder in your Claude Code skills directory:**

```bash
# from wherever you downloaded/cloned this repo:
cp -R 3d-website-skill ~/.claude/skills/3d-website
```

(The folder must be named `3d-website` inside `~/.claude/skills/`.)

**2. Install the JS dependencies** (Puppeteer for screenshot verification + the Higgsfield CLI for video generation):

```bash
cd ~/.claude/skills/3d-website && npm install
```

**3. Connect your Higgsfield account** (this is what generates the AI video — you need an account at [higgsfield.ai](https://higgsfield.ai) with credits):

```bash
cd ~/.claude/skills/3d-website
./node_modules/.bin/higgsfield auth login     # opens browser OAuth
./node_modules/.bin/higgsfield workspace list # then: workspace set <id>
```

That's it. Open Claude Code in any project and run:

```
/3d-website https://some-local-business.com
```

## Requirements

| Tool | Why | Install |
|---|---|---|
| Claude Code | runs the skill | [claude.com/claude-code](https://claude.com/claude-code) |
| Node.js 18+ | Puppeteer verification + Higgsfield CLI | nodejs.org |
| Python 3 + Pillow | frame extraction (`pip3 install Pillow`) | python.org |
| ffmpeg | video processing | `brew install ffmpeg` (macOS) / `apt install ffmpeg` (Linux) |
| Higgsfield account | AI video generation | higgsfield.ai (paid credits — see costs below) |
| Netlify account (optional) | one-command deploy | netlify.com (free tier works) |

## 💰 What a run costs

The skill **never spends credits without showing you a written shot list + credit estimate first** (Checkpoint 1). Typical runs:

- **Mode A default:** 1 hero image (2–3 takes) + 3×6s clips ≈ **~183 Higgsfield credits**
- **Mode B hybrid (4K landscape + 1080p portrait):** ≈ **~775 credits**
- Higgsfield plans (2026): $9/mo = 120 cr · $47/mo = 1,200 cr · $129/mo = 3,000 cr

## Placeholders to fill in

Two spots reference **your** accounts — search for these before deploying:

- `YOUR_ACCOUNT_SLUG` (in `SKILL.md` and `references/video-hero.md`) — your Netlify team slug (app.netlify.com → Team settings → General)
- `NETLIFY_AUTH_TOKEN` — a Netlify personal access token, set as an environment variable (never hardcode it)

If you deploy elsewhere (Vercel, Cloudflare Pages), just tell Claude at the deploy step — the output is a static folder.

## What's in the box

```
SKILL.md                        ← the workflow Claude follows (12 steps, 2 approval checkpoints)
references/
  shot-archetypes.md            ← 8 business verticals → ready-to-use AI shot lists
  design-system.md              ← the luxury dark design language (tokens, layers, sections)
  scroll-engine.md              ← how the scroll-scrub engine works + tuning knobs
  higgsfield.md                 ← video generation protocol, costs, fallbacks
  video-hero.md                 ← Mode B architecture, encoding, deploy
scripts/
  extract_frames.py             ← video → WebP frame sets (+ concat, last-frame chaining)
  scroll_screenshots.js         ← Mode A verification (screenshots at 6 scroll depths × 2 viewports)
  beat_shots.js                 ← Mode B verification (screenshots at each info beat)
  range_server.js               ← local server with HTTP Range support (needed to verify video seeking)
templates/
  template.html                 ← Mode A single-file site — fill the {{TOKENS}}
  video-hero-exemplar.html      ← Mode B production exemplar (business details anonymized)
```

## Good to know

- **The skill only runs when you invoke it** (`disable-model-invocation: true`) — Claude won't trigger video spend on its own.
- **Two hard checkpoints:** nothing generates before you approve the concept + cost, and nothing ships before you rate the local preview.
- **Disclose AI visuals.** Generated interiors are "representative visuals" — tell the client before they buy. Never present AI imagery as real photos of their space.
- All example business data in the templates is fictional.
- Works best on businesses with a visual story (restaurants, salons, gyms, real estate, detailing). Pure B2B with nothing to film → the skill will tell you to do a normal rebuild instead.

## License

MIT — use it, modify it, sell sites with it. No warranty; AI-generation costs are yours.
