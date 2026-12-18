# Higgsfield credit log: v5 "Clear Blue" redesign

Budget set by the user: **≤ 300 credits** (v5–v6), then a separate **≤ 200 credits** for the v7 trust layer (2 Dec 2026).
Balance before: **647.06**. Balance now: about **540**.
**Spent: about 107 credits** (v5: 33.84, v5.1: 8.00, v6: 19.08, v7: 42.00, v8.1: ~4).

| Batch | Model | Jobs | Credits (approx.) | Used for |
|---|---|---|---|---|
| Hero model options (4 her, 4 him) | `soul_2` 2k, 3:4 | 8 | ~1 | User picked her #1 (white tank) and him #7 (navy top, grey beard) |
| 360° turntables | `magi_2` 1080p, 6 s, start = end frame | 2 | 30 | `public/media/hero/{her,him}/00–47.webp` via `tools/hero-frames/extract.mjs` |
| Problem cards, need tiles, shop hero, how-it-works, real days | `soul_2` 2k | 18 + 2 retries | ~2.5 | `public/media/v5/*.webp` |
| Replacements (garbled sachet text, odd hairbrush pose, unclear bloat shot) | `soul_2` 2k | 6 | ~0.7 | `problem-bloat`, `problem-hair`, `how-routine` |
| v5.1 hero product scenes (empty plinth, no pack, no text; real pack layered in code) | `gpt_image_2_6` high 2k 16:9 | 4 | 8 | `public/media/v5/hero/{slug}.webp` |
| v6 hero scenes for the six capsules (ingredients from each formula, empty plinth) | `gpt_image_2_6` high 2k 16:9 | 6 | ~12 | `public/media/v6/hero/{slug}.webp` |
| v6 need tiles (5 used) and one rejected skin tile | `soul_2` 2k 3:4 | 7 | ~1 | `public/media/v6/need-*.webp` |
| v6 banners: first try rejected (fake text on boxes), redone without text | `soul_2` then `gpt_image_2_6` 16:9 | 2 + 2 | ~4.3 | `public/media/v6/{subscribe,bulk}.webp` |
| v6 skin tile redo (the soul tile had a printed t-shirt) | `gpt_image_2_6` high 2k 3:4 | 1 | ~2 | `public/media/v6/need-skin.webp` |

| v7 people holding each capsule bottle (pack front render uploaded as the reference; labels came out exact) | `gpt_image_2_6` high 2k 4:5 | 6 | ~12 | `public/media/v7/held/{slug}.webp` (PDP gallery "In hand") |
| v7 one capsule / two capsules in hand, a palm and two hands of mixed pills | `gpt_image_2_6` high 2k 1:1 | 5 | ~10 | `public/media/v7/{capsule,pills}/*.webp` (One formula vs a handful) |
| v7 bottle changing hands: couple at breakfast, two friends at the gym | `gpt_image_2_6` high 2k 16:9, pack references | 2 | ~4 | `public/media/v7/scene/*.webp` (Fact cards) |
| v8.1 redo after Women Monthly moved to the white bottle: in-hand photo and the couple scene | `gpt_image_2_6` high 2k, new white pack render as reference | 2 | ~4 | `held/women-monthly-nutrition.webp`, `scene/couple.webp` |
| v7 quality shots: capsule inspection, foil seal, balance | `gpt_image_2_6` high 2k 3:2 | 3 | ~6 | `public/media/v7/quality/*.webp`, NOT on the site until the CM confirms these steps |
| v7 ring silhouettes (2 kept; 2 rejected, they read as unclothed bodies) | `recraft_v4_1` vector 3:4 | 4 | ~10 | `public/media/v7/ring/{her,him}.png` alpha masks (Benefit ring) |

Not used: the Seedance fallback (MAGI's turntables were clean on the first try). v7 went the other way: GPT Image 2.6 with the real pack render as a reference reproduced every label faithfully, so pack-in-hand shots are now used.

## Rules followed
- Raw, documentary prompts: natural light, real skin, Indian people of different ages and body types, no logos or text.
- Every image was reviewed on a contact sheet before use. Rejected images are in `tools/hero-frames/src/` and are not shipped.
- No image shows a competitor's pack. Packs on the site are still our own pack-studio renders.

## Known imperfections
- The "him" turntable shows a small chest emblem on the training top, and his grey hair reads darker from the back.
- Both clips have slight sway, so hotspot positions are tuned by eye per model in `src/features/home/hotspots.ts`.

## Regenerating frames
```
FFMPEG=<path to ffmpeg with libwebp> node tools/hero-frames/extract.mjs her path/to/her.mp4
```
(`python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"` prints a usable ffmpeg.)

## v9 (December 2026): no images generated

- Budget agreed with the user: up to 100 credits, after checking the balance and quoting the cost.
- Balance check: the connected Higgsfield account is on the free plan with **0 credits**, so nothing was quoted or generated.
- What the site uses instead: the five worlds use the existing pack-studio renders, the 3D capsule hub (`src/three/Universe.tsx`) and drawn diagrams. No stock or third-party images were added. The spec's linked images were used only as mood references.
- To add world scenes later: top up the account, quote one scene per world (5 images) and log each prompt, model and cost here before it ships.

## v10 "Care" (18 December 2026): 12 real-life photos

- Budget agreed with the user: under 100 credits. Balance before: 444.68 (Plus plan). Quoted 2 credits per image before generating.
- Model `gpt_image_2_6`, high quality, 2K, 4:5. Each live pack's real front render (`public/packs/<slug>/front.webp`) was uploaded and passed as an image reference, so every label is the real label.
- One batch of 12 jobs, all accepted on the first pass (no retries). **Spent: about 24 credits.**
- Raw PNGs are kept out of git (`tools/v10-raw/`). Optimised with `node tools/v10/optimize.mjs` to `public/media/v10/{pdp,tools}/<name>.webp` (1440w) and `-720.webp`.

| Batch | Model | Jobs | Credits | Used for |
| --- | --- | --- | --- | --- |
| v10-pdp | gpt_image_2_6 high 2K 4:5 + pack ref | 6 | 12 | PDP "in your day" photo, one per live SKU (kitchen chai, gym bag, evening desk, tiffin packing, office desk, sofa planner) |
| v10-tools | gpt_image_2_6 high 2K 4:5 (2 with pack refs) | 6 | 12 | Tool page heroes: Get me sorted, Food check (thali, no pack), Super Play, Build it with us, My space, Your rights here |

Rules kept: Indian adults in ordinary daily moments, no white coats, no before/after, no body-shape framing, no health outcome implied. QC photos (`v7/quality`) are still never used on the site.
