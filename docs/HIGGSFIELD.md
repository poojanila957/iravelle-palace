# Higgsfield: prompts, budget and credit log

## Credit log
| Date | Item | Credits | Balance |
|---|---|---|---|
| 2026-12-24 | 8 photoreal stills, one version each (Nano Banana 3, 1k). All approved and on the site (`src/assets/photos/`) | 4 | 549 |
| 2026-12-24 | 9 more photoreal stills, one version each (Nano Banana 3, 1k). On the site; 16 places plus the aerial view are now photoreal | 4.5 | 544.5 |
| 2026-12-24 | 8 extra room angles (Nano Banana 3, 1k). All stills on the site are now photoreal | 4 | 540.5 |
| 2026-12-24 | Credit pack added (1,000), less 10 frozen season credits | +990 | 1530.5 |
| 2026-12-24 | 360 test of Sal Gate, two tries (Nano Banana Pro, 2k 21:9) | 4 | 1526.5 |
| 2026-12-24 | 15 tour panoramas and dusk/night frames (Nano Banana Pro, 2k) | 34 | |
| 2026-12-24 | 8 film scenes, 49 s after editing (Cinema Studio Video 3.0, 1080p), no preview round | 689 | |
| 2026-12-24 | Music, 60 s instrumental (ElevenLabs Music v2.5) | 8.72 | 794.78 |

## Budget (recommended plan, quoted 2026-12-24)
About 1,334 credits: final clips 713, previews 106, retakes 357, stills 132, music 26. A $49 pack of 1,000 credits is needed before final video; packs expire after 90 days.

Order: render the camera view from the 3D model, make a photoreal still from it (Nano Banana 3), approve the stills, preview motion (Grok Imagine Video 1.5 Lite), then finals (Seedance 2.6 for scene 1, Cinema Studio Video 3.0 for the rest; music ElevenLabs Music v2.5).

## Shared blocks (append to every prompt)
**Style:** Photoreal architectural film of one consistent fictional Indian palace estate. Warm sandstone, ivory lime plaster, deep forest green textiles, brushed brass. Cusped arches and small domed pavilions. Natural light, true material texture, restrained cinematic grade, steady camera.

**Avoid:** people, text, logos, watermarks, warped or bending walls, changing window or arch counts, extra domes, fantasy elements, oversaturation, fisheye, handheld shake, cuts.

All scenes 16:9, audio off, one continuous shot, approved still as start frame.

## Scenes
1. **Aerial reveal, 8 s.** Aerial view at golden hour of a sandstone palace estate on a single north-south axis: domed gateway, grand lobby, square courtyard with four water channels, long swimming pool and formal gardens, surrounded by forest. Slow forward glide, gently descending.
2. **Sal Gate, 6 s.** Slow walk-up to a monumental sandstone gateway with one tall cusped arch and two domed pavilions, tall sal trees on both sides, late afternoon sun raking across carved stone, brass lamps beginning to glow.
3. **Courtyard reveal, 8 s.** Camera passes through a shaded arch to reveal a symmetrical palace courtyard, four narrow water channels meeting at a square basin, mature neem trees, arcades on all sides, small domed pavilions at the corners, morning light.
4. **Lobby, 6 s.** Grand palace lobby with carved sandstone columns, suspended deep green fabric canopies, polished inlaid stone floor, low brass tables with flowers, soft daylight from high latticed windows. Slow lateral track.
5. **Suite, 6 s.** Heritage suite living room with ivory lime plaster walls, champa flower stone inlay, terracotta textiles, teak furniture, bedroom visible to one side, doors open to a private veranda overlooking a small courtyard, warm morning light. Gentle push.
6. **Fine dining, 5 s.** Intimate fine-dining room in amber candlelight, one table set with fine porcelain and brass, arched niches, deep green velvet chairs, soft focus beyond, faint candle flicker. Slow push.
7. **Pool and gardens, 6 s.** Long rectangular palace swimming pool with still turquoise-green water, sandstone deck, shaded daybeds, formal four-part gardens beyond, palace reflected in the water, clear late morning light. Low glide.
8. **Sunset to night, 8 s.** Sandstone palace frontage reflected in water as sunset fades to deep blue night, warm lamps lighting arches and domes one after another, stars faintly appearing, architecture unchanged. Dusk start frame, night end frame.

Reference views for the stills are in `renders/reference/` (made by `scripts/references.py`).
