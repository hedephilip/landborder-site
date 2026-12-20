# Land Border Verify — site

Static product site for an offline document-and-holder verification core built for land border
crossings.

**Live:** https://hedephilip.github.io/landborder-site/

## What is on the page

Three things actually run in the browser rather than being illustrated:

- **Decision engine** — the ordered rule set from `policy.decide()`, ported to JavaScript. Change
  the evidence and the band falls; nothing promotes it back.
- **Check-digit explorer** — ICAO Doc 9303 arithmetic recomputed per keystroke across all five
  check digits of a TD3 line, including the composite.
- **The chain** — the eight verification stages in their enforced order.

Everything else is a claim, and every claim traces to the core repository or to a cited source.

## Design

Dark cinematic opening, then paper. The hero light is built from gradients and one static SVG
noise tile: **no photography, no stock, no image requests.** Zero third-party requests in total.

See `DESIGN.md` for the token system and the anti-pattern list, and `ASSETS.md` for why there
are no raster assets.

## Build

```
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # -> dist/
```

`base` in `vite.config.js` is set to `/landborder-site/` for the GitHub project page. Building
for a root domain (Cloudflare Pages, custom domain) requires changing it to `/`.

## Deploy

The live site is served from the `gh-pages` branch. To update it:

```
npm run build
# copy dist/ to the gh-pages branch and push
```

Cloudflare Pages instructions are in `DEPLOY-CLOUDFLARE.md`.

## Status

The verification core is at **120 passing tests** and is not certified for operational use. The
page lists its own gaps in the Readiness section, including the ones that would block a real
deployment: no presentation-attack detection, an unevaluated face embedding, and no anchor against
whole-file ledger deletion.
