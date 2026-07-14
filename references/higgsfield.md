# Higgsfield Generation Protocol

## PRIMARY PATH: Higgsfield CLI (proven in production)

`@higgsfield/cli` installs locally into this skill's folder via `npm install` (binary at `<skill-dir>/node_modules/.bin/higgsfield`). If your agent harness requires permission rules for new binaries, add one for that path.

Protocol:
1. Auth once: `higgsfield auth login` (browser OAuth; persists). Then `higgsfield workspace list` → `workspace set <id>` (REQUIRED before account/generate calls).
2. Cost check before spend: `higgsfield generate cost <model> --prompt t --duration 6 --resolution 1080p --mode std`. Known (mid-2026 — re-verify): Seedance 2.0 1080p std = 45cr/5s · 54cr/6s · 72cr/8s; gpt_image_2 = 7cr. **Default to 6s clips** — 3×6s = 18s journey matches the proven scroll pacing and keeps a full run ≈183cr.
3. Hero takes: `generate create gpt_image_2 --prompt "..." --aspect_ratio 16:9 --quality high --resolution 2k --wait --json` ×3, parse `result_url`, curl down, view, pick. **`--json` output is a JSON ARRAY of job objects, not a dict — parse `json.load(f)[0]['result_url']`.** Redirect stdout to a per-take file and background each job so takes generate in parallel (~30–90s each).
4. Clips: `generate create seedance_2_0 --prompt "..." --start-image <png> --image-references <hero.png> --duration 6 --resolution 1080p --mode std --aspect_ratio 16:9 --generate_audio false --wait --wait-timeout 25m --json` — local paths auto-upload. **`--generate_audio false` always** (defaults true and costs more).
5. Chain: `extract_frames.py --last-frame` between clips; run each generation as a background shell command with the full binary path first in the command.
6. **Seedance 2.0 works from the US via the CLI** — a geo-block rumor circulated in 2026 but did not materialize in testing.

**Account:** `higgsfield account status` prints the signed-in email + credit balance. Credits are billed to whoever's account is authed — always check whose account you're spending from and frame cost estimates accordingly at the checkpoint.

## FALLBACK: MCP (untested)

The official hosted MCP (`https://mcp.higgsfield.ai/mcp`, added via `claude mcp add --transport http --scope user higgsfield https://mcp.higgsfield.ai/mcp`) exposes ~5 tools covering image + video generation across models (Seedance 2.0, Kling 3.0, Veo 3.1, Soul V2, GPT Image 2, Flux 2, Nano Banana Pro).

At Step 5, check whether higgsfield MCP tools are available. Three states:
- **Tools found** → MCP path.
- **Server configured but "Needs authentication"** → tell the user: run `/mcp` → higgsfield → OAuth in browser (~30s), then continue. If they can't now, fall back to manual path.
- **Nothing** → manual path.

## Model choice

- **Seedance 2.0 preferred** — best start/end-frame chaining support for short cinematic clips. If unavailable or blocked in your region, use **Kling 3.0** (also supports start/end frames).
- Hero **images**: Higgsfield image models (GPT Image 2 / Flux 2), or any other image-gen tool you have — proofread any generated text in images (URLs and repeated phrases drift often).

## Credit math (2026 pricing — re-verify before quoting the user)

- Seedance 2.0 ≈ 25 credits / 5s → ~40–60 credits per 8–10s clip (std, 1080p)
- Plans: $9/mo = 120 cr · $47/mo = 1,200 cr · $129/mo = 3,000 cr
- **Default run: 1 hero image (2–3 takes) + 3×8s clips ≈ 130–200 credits ≈ $1.50–$15** depending on plan
- Subscription credits don't roll over — if month-end is near and credits will expire, that's a reason to batch demo generation, not skip it

**Guardrails:** written shot list + credit estimate approved at Checkpoint 1 before ANY spend · std/1080p/8s/no-audio defaults · cap 1 image + 3 clips per run · 2–3 takes on hero clip only · 4K only on explicit request.

## MCP path

1. Generate hero image (2–3 takes) → save to `demos/<slug>-3d/source/hero-take-N.png` → show the user (open the files), they pick.
2. Clip 1: prompt from the archetype shot list; image reference = chosen hero image; start frame = best real business photo if the archetype calls for it.
3. `extract_frames.py --input source/clip-01.mp4 --last-frame source/clip-01-last.png` → clip 2's start image. Repeat for clip 3.
4. Download every result to `demos/<slug>-3d/source/clip-0N.mp4` (curl the returned URL). Verify each file >1MB and probes as video before proceeding.
5. Generations are async — poll politely, don't hammer. If a generation fails twice, drop to the manual path for that clip rather than burning credits on retries.

## Manual path (drop folder)

Print each brief in this exact copy-paste format:

```
────────────────────────────────────────
HIGGSFIELD BRIEF — CLIP 1 OF 3: "[NAME]"
Model: Seedance 2.0 (fallback: Kling 3.0)
Mode: std · 1080p · 16:9 · 8s · no audio
Image reference: hero.png (attach)
Start frame: [assets/source/interior.jpg] (attach)

PROMPT:
[full shot description]
────────────────────────────────────────
```

Then:
1. Create `demos/<slug>-3d/source/` and tell the user the exact filenames to save: `hero.png`, `clip-01.mp4`, `clip-02.mp4`, `clip-03.mp4`.
2. For chained clips, tell them to use Higgsfield's "use last frame" feature in the UI, or wait — after they drop clip-01, generate the last-frame PNG for them to attach to clip 2.
3. Pause. Resume when they say the clips are in. Verify files exist and probe as video before continuing.

## Fallback matrix

| Problem | Action |
|---|---|
| No ffmpeg | `brew install ffmpeg` (macOS) / `apt install ffmpeg` (Linux), halt until done |
| MCP unauthenticated | `/mcp` → OAuth, or manual path |
| Seedance geo-blocked | Kling 3.0 (same chaining) |
| Credits exhausted | manual path on another account, or pause the run |
| Generation fails 2× | manual path for that clip |
| Business has no usable photos | OG images → Google Maps photos → fully-generated "representative visuals" (MUST be flagged at Checkpoint 1 — never imply generated interiors are real) |
| Payload over budget | ladder in `scroll-engine.md` |
| Clip looks off-brand/wrong subject | regenerate ONLY that clip with the hero image reference re-attached — never proceed with an inconsistent subject (Law 1) |
