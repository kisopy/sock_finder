import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const ROOT = dirname(fileURLToPath(import.meta.url));
export const PAGE = join(ROOT, "sockfinder.html");

/* sockfinder.html is authored as a fragment (title, styles, markup, script) so
   the same file can be served by server.js, baked into a static index.html for
   GitHub Pages, and published as a hosted artifact. This is the document it
   gets wrapped in. */
export function wrap(body) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#14151c">
<meta name="color-scheme" content="light dark">
<meta name="description" content="Point your camera at socks on the bed and it boxes up the matching pairs.">
<style>*{box-sizing:border-box}html,body{margin:0;padding:0}</style>
</head>
<body>
${body}
</body>
</html>
`;
}

export async function renderPage() {
  return wrap(await readFile(PAGE, "utf8"));
}
