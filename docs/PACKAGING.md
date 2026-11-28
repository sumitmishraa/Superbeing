# Packaging (v6 capsule range)

## What the site shows today
The CM handoff documents specify the pack for all six capsules:
- a white opaque HDPE bottle, induction-sealed, with a molecular-sieve canister
- 60 capsules (30 days)
- a child-resistant closure on the iron products: Indian Vegetarian Complete, Hair Root 2.0 and Women Monthly Nutrition

The pack studio renders that bottle with our own interim label. The renders live in `tools/pack-studio/studio.js`, under `buildCapsuleBottle`, `drawCapsuleFront` and `drawCapsuleWrap`.

The label carries:
- the logo and the line (For him / For her / Unisex)
- a need stripe and the product name
- the active count
- the bead-colour dots (the powder plus each coated bead group)
- "Health Supplement", the veg mark, and "60 CAPSULES · 30 DAYS"
- the full dose table on the back

## When the final artwork arrives (Biocon / Viacon)
1. Export the label artwork for each product as a flat PNG wrap. Use the full label width, with the front panel centred. Save each file as `tools/pack-studio/labels/<slug>.png`. The slugs are:
   - `super-men-cleartone`
   - `massbuild`
   - `stresscalm-nutrition`
   - `indian-vegetarian-complete`
   - `hair-root`
   - `women-monthly-nutrition`
2. In `drawCapsuleWrap`, draw that image when it exists instead of the generated label. It is a one-line `drawImage` of the PNG, scaled to the wrap.
3. Re-render every view:
   ```
   node --import tsx tools/pack-studio/render.mjs --only <slug> --views front,back,macro,turn,plinth,plinth-back
   ```
4. Delete `.next/cache/images` locally so the dev server stops serving cached old renders. Vercel builds start clean.

If the final bottle shape differs from the CM spec (height, shoulder, cap), adjust `R`, `H` and the lathe points in `buildCapsuleBottle`.

## Open items
- **Women Monthly Nutrition:** there is no CM handoff document yet. It keeps its earlier formula, and its product page has no bead diagram until the document arrives.
- **IVC pack size:** the price sheet lists Indian Vegetarian Complete as "30 tablets". The CM document says 60 capsules for 30 days, and the site follows the document.
