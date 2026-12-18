// Slice a tall full-page screenshot into columns laid side by side, for review: node tools/v10/strip.mjs in.png out.jpg [sliceHeight]
import sharp from "sharp";
const [, , inp, out, sh = "1800"] = process.argv;
const img = sharp(inp); const { width, height } = await img.metadata();
const H = Math.min(+sh, height); const n = Math.ceil(height / H); const gap = 12;
const parts = [];
for (let i = 0; i < n; i++) { const top = i * H; const h = Math.min(H, height - top);
  parts.push({ input: await sharp(inp).extract({ left: 0, top, width, height: h }).toBuffer(), left: i * (width + gap), top: 0 }); }
await sharp({ create: { width: n * (width + gap), height: H, channels: 3, background: "#888" } }).composite(parts).jpeg({ quality: 70 }).toFile(out);
console.log(out, n, "columns");
