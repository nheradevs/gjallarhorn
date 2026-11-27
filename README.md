# Gjallarhorn | Immersive 3D Exhibition

A single-page 3D exhibition about the Viking Age in Europe (793-1066), built as a portfolio piece.

The interaction model and the scene recipe follow the PeachWeb exhibition format: a fixed WebGL
stage behind scrolling editorial panels, a scroll-driven camera rig, and a museum-style palette.

## How it works

- **Stage**: fixed full-viewport `<canvas>`, `aria-hidden`, behind the text layer.
- **Camera**: a rig on a keyframed path sampled by scroll progress (7 keys, smoothstep eased),
  framing the figure right of centre so the text column stays clean.
- **Lighting**: HDRI environment for image-based lighting, an orange point key light, a white
  spotlight with shadows, a cool rim and a whisper of hemisphere ambient. ACES tone mapping.
- **Post**: UnrealBloom with a high threshold so only real highlights bloom, plus a CSS grain layer.
- **Language**: English at `/`, Spanish at `/es/`, each with its own canonical and a hreflang pair.
- **Text**: real DOM, never baked into the canvas, so it stays selectable, indexable and readable
  with the 3D layer disabled.
- **Crossfade**: each panel's opacity is computed from its distance to the viewport centre.

## Stack

- three.js, bundled with esbuild. No CDN at runtime.
- Fonts self-hosted: Zodiak (display), Sentient (body, incl. italic)
- Model: `assets/viking-warrior.glb` (100k tris, 1.4 MB, meshopt + WebP)
- Environment: `assets/studio.hdr` (1k, Poly Haven)

Rebuild the bundle after editing `build/entry.js`:

```sh
cd build && npm install && npx esbuild entry.js --bundle --minify --format=esm --target=es2020 --outfile=../assets/scene.js
```

## Accessibility

Skip link, `:focus-visible` ring, reduced-motion mode with a fixed camera and no idle animation,
decorative canvas hidden from assistive tech. Every text token is measured against `#1a1a1d`:
headings 15.7:1, body 11.8:1, captions 8.3:1, labels 7.0:1, so nothing falls below AA.
One `h1` per page, one `h2` per section, no skipped levels.

## Credits and licenses

- 3D model: **Viking Warrior** by **illustros** on Sketchfab, Free Standard license (attribution required)
- Environment: **studio_small_09** by Poly Haven, CC0
- Typefaces: **Zodiak** and **Sentient** by Indian Type Foundry, free license
- Site: Karen Gil, https://nheradev.com

The original exhibition uses Camelot Caps, HV Florentino and Morris Initials, which are commercial
licenses. This build uses free equivalents and reproduces the drop caps with CSS instead.

## Deploy

Cloudflare Pages: framework preset None, build command empty, output directory `/`.
If the final URL differs from `https://gjallarhorn.pages.dev/`, update the canonical, the hreflang
pair, `og:url`, `og:image`, `robots.txt` and `sitemap.xml`.
