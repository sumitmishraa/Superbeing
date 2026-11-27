# Higgsfield credit log: v5 "Clear Blue" redesign

Budget set by the user: **≤ 300 credits**. Balance before: **647.06**. Balance now: **605.22**.
**Spent: 41.84 credits** (v5: 33.84, v5.1: 8.00).

| Batch | Model | Jobs | Credits (approx.) | Used for |
|---|---|---|---|---|
| Hero model options (4 her, 4 him) | `soul_2` 2k, 3:4 | 8 | ~1 | User picked her #1 (white tank) and him #7 (navy top, grey beard) |
| 360° turntables | `magi_2` 1080p, 6 s, start = end frame | 2 | 30 | `public/media/hero/{her,him}/00–47.webp` via `tools/hero-frames/extract.mjs` |
| Problem cards, need tiles, shop hero, how-it-works, real days | `soul_2` 2k | 18 + 2 retries | ~2.5 | `public/media/v5/*.webp` |
| Replacements (garbled sachet text, odd hairbrush pose, unclear bloat shot) | `soul_2` 2k | 6 | ~0.7 | `problem-bloat`, `problem-hair`, `how-routine` |
| v5.1 hero product scenes (empty plinth, no pack, no text; real pack layered in code) | `gpt_image_2_6` high 2k 16:9 | 4 | 8 | `public/media/v5/hero/{slug}.webp` |

Not used: the Seedance fallback (MAGI's turntables were clean on the first try) and GPT Image pack-in-hand shots.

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
