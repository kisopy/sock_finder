import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, renderPage } from "./shell.js";

const out = join(ROOT, "index.html");
const html = await renderPage();
await writeFile(out, html);
console.log(`built index.html — ${(html.length / 1024).toFixed(1)} kB, no dependencies, no build tools`);
console.log("GitHub Pages serves this file as-is. Commit it after every change to sockfinder.html.");
