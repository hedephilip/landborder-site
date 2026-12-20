# Deploying to Cloudflare Pages

The build in `dist/` is a static site: 7 files, 207 KB, no server, no functions, no environment
variables. `index.html` sits at the root of the archive, which is what Pages Direct Upload expects.

## What I could not do for you

Cloudflare is connected to this workspace as a **DNS and cache** integration only. It exposes
zone listing, DNS records and cache purge. It has no Pages deployment capability, and no Cloudflare
API credentials are stored for your account — `check_cloudflare_credentials` returns
"No Credentials Found". So nothing was deployed, and no Pages project was created.

That is a limitation of the integration, not of the build. The upload itself is two minutes of
clicking.

## Option A — Direct Upload (no account setup, no CLI)

1. Open `https://dash.cloudflare.com/` and pick your account.
2. Left sidebar → **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
3. Project name: `landborder-verify` (this becomes `<name>.pages.dev`).
4. Drag the **contents** of `dist/` in, or drop the provided ZIP.
   Important: `index.html` must be at the top level, not inside a folder. The ZIP is already
   built that way — drop it as-is.
5. **Deploy site**. You get `https://landborder-verify.pages.dev` immediately.

## Option B — Wrangler (repeatable, better for updates)

```powershell
npm install -g wrangler
wrangler login
cd "C:\Users\Surface Pro 7 Plus\AccioWork\2026-12-20-09-16-27-033-19773d9e\lbv-cinematic"
wrangler pages deploy dist --project-name landborder-verify
```

Every later deploy is the last command only.

## Option C — Git integration (best long term)

Push the project to GitHub, then in Pages choose **Connect to Git**, pick the repo, and set:

- Framework preset: **Vite**
- Build command: `npm run build`
- Build output directory: `dist`

Every push then redeploys automatically.

## Custom domain

Pages → your project → **Custom domains** → **Set up a domain**. If the domain is already on
Cloudflare, the CNAME is created for you. DNS records on this account can also be managed from
this workspace once Cloudflare credentials are added.

## After deploying, check these

| Check | Expected |
|---|---|
| `https://<name>.pages.dev` | Hero renders in under a second, no layout shift |
| DevTools → Network, filter "Font" | Three `.woff2` from your own origin, all 200 |
| DevTools → Network, filter "Third-party" | Empty. There are no external requests |
| Resize to 390 px | No horizontal scroll; the hero bar scrolls sideways |
| Tab from the top | Skip link first, then wordmark, then hero segments |
| `/assets/...js` response header | `cache-control: public, max-age=31536000, immutable` (Pages default) |

## Notes

- The site has no `_redirects` or `_headers` file because it is a single page with no client-side
  router. If a route is ever added, add an SPA fallback then.
- `assets/images/placeholder.svg` is inherited from the starter template and unreferenced. It can
  be deleted before uploading; it costs nothing either way.
- No analytics, no cookies, no third-party scripts. Nothing to disclose in a privacy notice for the
  page itself.
