# Technical notes

## Stack
Astro (static output), React, three.js with react-three-fiber and drei, Tailwind CSS. No server, database or third-party requests.

## Layout
- `src/content/site.ts`: brand, navigation, rooms, dining, experiences, spa, celebrations
- `src/pages/`: website pages and the standalone `/explore/` route
- `src/three/places.ts`: the 16 places, map positions, markers and viewpoints
- `src/three/kit.ts`: procedural textures, materials and building parts
- `src/three/zones.ts`: geometry for each place and exterior shells
- `src/three/Explorer.tsx`: movement, markers, estate map, full screen, fallback tour

## 3D model
The model is generated in code in the browser. This is a first pass and differs from the approved technical plan, which proposed Blender modelling, baked shadows and glTF files. There is no baked lighting, so the look is stylised rather than photoreal.

Controls: drag to look; tap or click the floor to move; WASD or arrow keys; Q and E turn. Places 13 to 16 are viewpoints. Without WebGL2 a still-image tour is shown.

`/explore/?place=champa` opens a place directly.

## Re-rendering the images
The website images are screenshots of the model. After changing the model, rebuild first (the preview serves `dist/`):

    npm run build && npm run preview
    python3 scripts/stills.py            # or name shots: python3 scripts/stills.py hall vana

Needs Python with Playwright and Pillow. It writes `src/assets/stills/` and `public/stills/`.

Photoreal views in `src/assets/photos/` take priority over the render of the same name. Re-rendering does not touch them.

## Demo safeguards
The enquiry form sends and stores nothing. WhatsApp is a message preview with no number. `noindex` and `robots.txt` block indexing. Form actions raise an `iravelle:analytics` browser event; nothing listens to it.

## Checked so far
Chromium only, in a cloud machine without a graphics card: desktop (1366x800) and phone-size (390x844) page layout, navigation between places, markers, keyboard movement, estate map, full screen, form validation, type check.

Not yet checked: real Android or iPhone devices, Safari, Firefox, touch gestures, frame rate, accessibility audit, page-weight budgets.

## Deployment
Not deployed. See `DEPLOYMENT.md`.

## Baked 3D models

The walkthrough first builds each place in code, then swaps in a baked model from `public/world/` (compressed glTF plus a light-map JPEG). If a file fails to load, the code-built version stays.

Re-bake after changing anything in `src/three/kit.ts` or `zones.ts`:

```
pip install bpy opencv-python-headless
npx esbuild scripts/bake/export.ts --bundle --platform=node --format=esm --outfile=build/export.mjs
node build/export.mjs
python3 scripts/bake/bake.py            # all places; about 2 to 3 minutes each on 2 CPU cores
for f in build/*.glb; do npx gltf-transform meshopt "$f" "public/world/$(basename "$f")"; done
```

Light is baked for surfaces only. Trees, water, lamps and brass are lit live in the browser.
