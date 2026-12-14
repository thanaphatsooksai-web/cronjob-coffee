# Motion assets with Higgsfield

The site has two video slots: the **Hero** cup and the **Meet Cronny** 3D render. Until clips
exist, both fall back to the still images from the CI, so nothing breaks.

## Generate with the script (recommended)

`scripts/higgsfield/generate.mjs` calls the [Higgsfield API](https://docs.higgsfield.ai)
directly (image-to-video). It uploads the CI image as the start frame, submits it, polls until
done, downloads the MP4 into `public/media/` and points `src/data/site.ts` at it.

### 1. Credentials (once)

Create an API key at <https://console.higgsfield.ai>, then:

```bash
cp .env.example .env.local
```

Fill in `HF_API_KEY_ID` and `HF_API_KEY_SECRET` in `.env.local`. That file is git-ignored, so
never commit it. `HF_CREDENTIALS=<id>:<secret>` in the shell also works.

### 2. Preview what will be sent (free, no key needed)

```bash
npm run media -- all --dry-run
```

### 3. Generate

```bash
npm run media -- hero      # → public/media/cup-hand-loop.mp4
npm run media -- cronny    # → public/media/cronny-3d-run.mp4
npm run media -- all
```

| Option | Default | Notes |
| --- | --- | --- |
| `--model seedance\|kling` | `seedance` | Seedance 2.0 at 1080p, or Kling 3.0 Standard |
| `--duration <sec>` | `5` | Seedance 4–15, Kling 3–15 |
| `--no-apply` | off | Download only; don't edit `site.ts` |
| `--dry-run` | off | Print the request; send nothing |

Each run **uses Higgsfield credits**. The script sends an `Idempotency-Key` header, waits and retries
on `429`/`503` (Higgsfield doesn't charge for those), and stops on `failed` or `nsfw` with the reason.

Then check it with `npm run dev`. If you like it, commit `public/media/*.mp4` and `src/data/site.ts`.

### How the loop is made

The start image is also sent as the **end frame** (`end_image_url` / `last_image_url`), so the
clip returns to its first frame and loops seamlessly in the browser.

### Inputs

`scripts/higgsfield/inputs/`:
- `cup-hand-on-blue.jpg` — the transparent cup PNG flattened onto Primary Blue `#0053CC`, so the
  clip blends into the hero. The hero also feathers the video edges with a CSS mask.
- `cronny-3d.jpg` — the 3D Cronny render from the CI.

To change prompts, edit `JOBS` at the top of the script.

## Manual route

If you'd rather work in the Higgsfield web app, use the same input images and the prompts in
`JOBS`. Export a muted MP4 of 4–6 s, at most about 4 MB. Put it in `public/media/` and set
`media.heroLoop` / `media.cronnyLoop` in `src/data/site.ts`.

## Brand rules the clips must keep (CI v0.2)

- Cronny has **six arms, never five**. No mouth. The body stays Primary Blue and is never recoloured.
- Only brand colours: `#0053CC` `#0D317D` `#F5F4EE` `#171B25` `#B6D8FF`. Coffee brings the browns.
- No glitch, no hacker styling, no red, no "error" imagery.
- Don't regenerate the logo or sleeve text. Always start from the real artwork.

Review every clip before committing. Generated video can still distort the sleeve text or
Cronny's arm count.
