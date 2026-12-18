// Renders docs/FEATURE-MATRIX-V9.md from docs/spec-coverage.json (the same file feeds the report for the head).
// Run: node tools/spec-coverage/render.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const data = JSON.parse(fs.readFileSync(path.join(root, "docs/spec-coverage.json"), "utf8"));
const order = Object.keys(data.statuses);
const count = Object.fromEntries(order.map((s) => [s, data.items.filter((i) => i.status === s).length]));
const esc = (s) => String(s).replaceAll("|", "\\|");

let md = `# Feature matrix v9: the head's master spec, item by item\n\n`;
md += `Generated from \`docs/spec-coverage.json\` on ${data.asOf} by \`tools/spec-coverage/render.mjs\`. Do not edit by hand.\n`;
md += `Every evidence path is checked by \`src/engines/v9.test.ts\`, so nothing below is marked built without a file behind it.\n\n`;
md += `**Cut-off:** ${data.cutoff}\n\n## Totals\n\n| Status | Meaning | Items |\n|---|---|---|\n`;
for (const s of order) md += `| ${s} | ${data.statuses[s]} | ${count[s]} |\n`;
md += `| **all** | | **${data.items.length}** |\n\n## By part\n\n| Part | Section | Item | Status | Evidence | Note |\n|---|---|---|---|---|---|\n`;
for (const i of [...data.items].sort((a, b) => (a.part || 99) - (b.part || 99))) {
  md += `| ${i.part || "–"} | ${esc(i.section)} | ${esc(i.item)} | ${i.status} | ${i.evidence.map((e) => `\`${e}\``).join("<br>") || "–"} | ${esc(i.note)} |\n`;
}
fs.writeFileSync(path.join(root, "docs/FEATURE-MATRIX-V9.md"), md);
console.log("wrote docs/FEATURE-MATRIX-V9.md", count);
