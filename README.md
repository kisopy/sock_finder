# 🧦 Sock Finder

Point your camera at socks spread out on the bed. Matching pairs get a green
box and the same pair number; a sock with no partner in frame gets a dashed
amber box. Tap any sock to highlight just its partner.

Everything runs in the browser. No uploads, no server, no dependencies — the
camera frames never leave the device.

## Run it locally

```bash
npm start          # http://localhost:5173
```

## How it finds the socks

1. **Fit the light.** The sheet is never lit evenly, so a cubic surface is fitted
   through the pixels that look like sheet — "sheet colour" varies across frame.
2. **Cut out the socks.** Anything far enough from that surface is foreground.
   Deliberately *not* clever about shadows: a grey sock on a white sheet **is**
   "the sheet, but darker", so any shadow rule throws grey socks away too.
3. **Drop the shadows by their edges.** A crease fades in over many pixels; a
   sock has a hard outline. Soft-edged blobs are shadows and get discarded.
4. **Fingerprint each sock** — hue histogram, saturation, brightness, texture,
   edge density, size.
5. **Pair them up** by closest fingerprint, each sock used once. Hue is weighted
   down when both socks are near-greyscale, so white/grey/black socks are matched
   on brightness and texture instead.

Two sliders under the ⚙︎ button: **detection sensitivity** (how faint a sock can
be) and **match strictness** (how alike two socks must be to count as a pair).

## Publish it on GitHub Pages

`index.html` is a fully self-contained build of the app, which is exactly what
Pages wants. Rebuild it whenever you edit `sockfinder.html`:

```bash
npm run build
```

Then:

```bash
gh repo create sock-finder --public --source=. --push
```

or, without the `gh` CLI, create an empty repo on github.com and:

```bash
git remote add origin https://github.com/<you>/sock-finder.git
git push -u origin main
```

Finally, on github.com: **Settings → Pages → Source: Deploy from a branch →
`main` / `(root)` → Save**. A minute later it's live at
`https://<you>.github.io/sock-finder/`.

That URL is **https**, which matters: browsers only hand over the camera on
`https` or `localhost`. A plain `http://192.168.x.x` address will load the page
but the camera will stay dark.

## Files

| file | what it is |
|---|---|
| `sockfinder.html` | the whole app — markup, styles, and the vision code |
| `index.html` | built static copy, served by GitHub Pages (`npm run build`) |
| `server.js` | local dev server |
| `shell.js` | the HTML document both of the above wrap the app in |

## Tips

- Spread the socks out so they don't touch — two touching socks read as one blob.
- Shoot straight down, and keep your own shadow off the bed if you can.
- Patterned socks match best when both are lying the same way up.
