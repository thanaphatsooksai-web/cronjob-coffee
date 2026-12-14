# Motion assets with Higgsfield

The site is built to take short looping videos made in [Higgsfield](https://higgsfield.ai).
Until they exist, every slot falls back to the still images from the CI, so nothing breaks.

## How to plug a clip in

1. Generate the clip (prompts below), export **MP4 (H.264), muted, 4–6 s, seamless loop**, ≤ 4 MB.
2. Put it in `public/media/`.
3. Set the path in [`src/data/site.ts`](../src/data/site.ts):

```ts
media: {
  heroLoop: "/media/cup-hand-loop.mp4",   // Hero, replaces photos/cup-hand.png
  cronnyLoop: "/media/cronny-3d-run.mp4", // Meet Cronny, replaces photos/cronny-3d.jpg
},
```

The hero clip needs a **transparent-looking edge**: generate it on Primary Blue `#0053CC`
so it sits on the hero background without a visible box.

## Prompts

Use the CI image as the start frame (image-to-video) so the brand artwork stays exact.

### 1. Hero — `cup-hand-loop.mp4`
Start frame: `public/photos/cup-hand.png` composited on `#0053CC`.

> A hand gently lifts an iced cold brew in a royal-blue paper sleeve, ice cubes shift and
> condensation drips slowly. Flat royal blue (#0053CC) studio background, soft top light,
> product commercial, subtle slow camera push-in, seamless loop. Keep the sleeve artwork unchanged.

### 2. Meet Cronny — `cronny-3d-run.mp4`
Start frame: `public/photos/cronny-3d.jpg`.

> Glossy 3D blue mascot with six rounded arms and big googly eyes runs in place carrying a white
> coffee cup and a silver laptop, bouncy cartoon motion, eyes blink once, deep navy background
> (#0D317D), soft studio light, seamless loop.

### 3. Optional — menu stills for draft items
For *Monday Rescue Latte*, *Dirty, Merged* and *Saturday House Blend* (marked `draft` in
`src/data/menu.ts`): use `photos/photo-cup-iced.jpg` / `photos/photo-lineup.jpg` as the style
reference and keep the same cups and sleeves.

## Brand rules the clips must keep (CI v0.2)

- Cronny has **six arms, never five**. No mouth. Body stays Primary Blue — never recoloured.
- Only brand colours: `#0053CC` `#0D317D` `#F5F4EE` `#171B25` `#B6D8FF`. Coffee brings the browns.
- No glitch, no hacker styling, no red, no "error" imagery.
- Don't regenerate the logo or sleeve text — start from the real artwork.
