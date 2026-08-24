import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { networkInterfaces } from "node:os";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = dirname(fileURLToPath(import.meta.url));
const PAGE = join(ROOT, "sockfinder.html");
const PORT = Number(process.env.PORT) || 5173;

/* The page is authored as a fragment (title, styles, markup, script) so the
   same file can be served here and published as a hosted artifact. We wrap it
   in a document on the way out — one source of truth, no build step. */
const SHELL_HEAD = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#14151c">
<meta name="color-scheme" content="light dark">
<style>*{box-sizing:border-box}html,body{margin:0;padding:0}</style>
</head>
<body>
`;
const SHELL_FOOT = `
</body>
</html>
`;

// Re-read only when the file actually changed, so edits show up on refresh.
let cache = { mtime: 0, html: "" };
async function renderPage() {
  const { mtimeMs } = await stat(PAGE);
  if (mtimeMs !== cache.mtime) {
    const body = await readFile(PAGE, "utf8");
    cache = { mtime: mtimeMs, html: SHELL_HEAD + body + SHELL_FOOT };
  }
  return cache.html;
}

function send(res, status, type, body) {
  res.writeHead(status, {
    "content-type": type,
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store",
    // getUserMedia is gated behind this policy in some embedding contexts
    "permissions-policy": "camera=(self)",
  });
  res.end(body);
}

const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  try {
    if (path === "/" || path === "/index.html") {
      return send(res, 200, "text/html; charset=utf-8", await renderPage());
    }
    if (path === "/sockfinder.html") {
      return send(res, 200, "text/html; charset=utf-8", await readFile(PAGE, "utf8"));
    }
    if (path === "/healthz") {
      return send(res, 200, "application/json", JSON.stringify({ ok: true }));
    }
    send(res, 404, "text/plain; charset=utf-8", "Not found");
  } catch (err) {
    console.error(err);
    send(res, 500, "text/plain; charset=utf-8", "Server error");
  }
});

function lanAddresses() {
  const out = [];
  for (const list of Object.values(networkInterfaces())) {
    for (const net of list ?? []) {
      if (net.family === "IPv4" && !net.internal) out.push(net.address);
    }
  }
  return out;
}

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is taken. Start it on another one:  PORT=5174 npm start`);
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, () => {
  console.log(`\n  🧦  Sock Finder\n`);
  console.log(`  On this Mac    http://localhost:${PORT}`);
  for (const ip of lanAddresses()) {
    console.log(`  On your LAN    http://${ip}:${PORT}   (camera blocked — see below)`);
  }
  console.log(`
  Browsers only hand over the camera on localhost or https, so the LAN
  address will load the page but not the camera. To use a phone, open the
  hosted link instead — or tap "Use a photo" and pick a picture.

  Ctrl+C to stop.
`);
});

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => server.close(() => process.exit(0)));
}
