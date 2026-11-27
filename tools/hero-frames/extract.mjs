// Turns a Higgsfield turntable MP4 into 48 webp frames for the home hero (src/features/home/HumanHero.tsx).
// Usage: node tools/hero-frames/extract.mjs <her|him> <path/to/video.mp4>
// Needs an ffmpeg with libwebp; set FFMPEG=<path> or have `ffmpeg` on PATH. The pip package
// imageio-ffmpeg ships one (python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())").
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const [model, video] = process.argv.slice(2);
if (!["her", "him"].includes(model) || !video) {
  console.error("Usage: node tools/hero-frames/extract.mjs <her|him> <video.mp4>");
  process.exit(1);
}
const FRAMES = 48;
const ff = process.env.FFMPEG || "ffmpeg";
const out = join("public", "media", "hero", model);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
// Grade: lift mids/highlights and cool the backdrop so both models sit in the ice-blue palette.
// Crop 1.5% off each edge (the clips carry thin black film borders).
const GRADE = {
  her: "curves=all='0/0 0.45/0.52 0.75/0.85 1/1',colorbalance=bh=0.03:bm=0.01",
  him: "curves=all='0/0 0.45/0.52 0.75/0.86 1/1',colorbalance=bh=0.06:bm=0.03:rh=-0.02",
}[model];
// The clip is ~6 s for one full turn, so 8 fps gives 48 evenly spaced angles.
const vf = `crop=iw*0.97:ih*0.97,${GRADE},fps=8,scale=840:-2`;
execFileSync(ff, ["-y", "-loglevel", "error", "-i", video, "-vf", vf, "-frames:v", String(FRAMES), "-c:v", "libwebp", "-quality", "74", "-compression_level", "6", join(out, "f%02d.webp")]);
for (const f of readdirSync(out)) {
  const n = Number(f.slice(1, 3)) - 1;
  renameSync(join(out, f), join(out, `${String(n).padStart(2, "0")}.webp`));
}
console.log(`Wrote ${FRAMES} frames to ${out}`);
