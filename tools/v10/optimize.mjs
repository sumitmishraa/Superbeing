// Converts the v10 Higgsfield PNGs into the two webp sizes the site serves.
import sharp from "sharp";
import fs from "node:fs";
const MAP = {
  "00-hairroot": "pdp/hair-root", "01-massbuild": "pdp/massbuild", "02-stresscalm": "pdp/stresscalm-nutrition",
  "03-ivc": "pdp/indian-vegetarian-complete", "04-cleartone": "pdp/super-men-cleartone", "05-women": "pdp/women-monthly-nutrition",
  "06-sorted": "tools/get-me-sorted", "07-thali": "tools/food-check", "08-play": "tools/super-play",
  "09-ideas": "tools/build-it-with-us", "10-space": "tools/my-space", "11-rights": "tools/rights",
};
for (const [src, dst] of Object.entries(MAP)) {
  const out = `public/media/v10/${dst}`;
  fs.mkdirSync(out.slice(0, out.lastIndexOf("/")), { recursive: true });
  await sharp(`tools/v10-raw/${src}.png`).resize({ width: 1440 }).webp({ quality: 74 }).toFile(`${out}.webp`);
  await sharp(`tools/v10-raw/${src}.png`).resize({ width: 720 }).webp({ quality: 72 }).toFile(`${out}-720.webp`);
  console.log(dst, fs.statSync(`${out}.webp`).size >> 10, "KB");
}
