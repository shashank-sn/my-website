# shashanksn.xyz

Personal website, portfolio, and essay archive for [shashank sn](https://shashanksn.xyz), co-founder of [ellora](https://getellora.com) and [say about us](https://sayabout.us). Built with vanilla HTML, CSS, and JavaScript on the Allo variable typeface and deployed to Cloudflare Workers Static Assets via Wrangler.

## Pages

| Path | Description |
|---|---|
| `/` | Personal letter homepage with interactive badges, inline hover peeks, expandable essay previews, and stroke-by-stroke signature animation. |
| `/websites-and-apps/` | Seven shipped products, websites, and interfaces across product design, brand, and engineering. |
| `/first-officer/` | How shashank works as a trusted first officer for founders, with linked proof for each claim. |
| `/thoughts/` | Archive of 12 rewritten essays, case studies, and field notes from the stupid corner. |
| `/thoughts/<slug>/` | Long-form individual essay pages paired with clean agent-readable `.md` mirrors. |
| `/cbo/` | Fractional Chief Brand Officer service page. |
| `/ghost.html` | Shashank's Ghostwriter skill overview. |
| `/opensource/` | Open-source CLI tools, skills, and libraries. |
| `/holdyourvoice/`, `/brand-engine/`, `/newsletter-engine/`, `/signal-engine/` | Product and course pages preserved at canonical routes. |
| `/old-pages/` | Archived previous homepage, earlier 18 essays, old showcase page, and legacy SVG/PNG assets (`noindex`). |

## Tech and Architecture

- Zero frameworks: plain HTML, CSS (`styles.css`), and vanilla JavaScript (`script.js`, `scroll-progress.js`).
- Local variable typeface (`fonts/AlloVariable.woff2`) shared across the root letter, portfolio, and essay pages.
- Motion and accessibility: native `<button>` controls, explicit `aria-expanded` and `Escape` handling, skip links with focus transfer, and `@media (prefers-reduced-motion: reduce)` fallbacks.
- Discovery and agent mirrors: `scripts/build-cloudflare-assets.mjs` builds `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, `ai.txt`, `.well-known/*`, and `.md` twins for every HTML route.

## Local Preview and Build

Rebuild generated discovery files, Markdown twins, the thoughts index, and `cloudflare/dist/`, then run full release hygiene checks:

```bash
node scripts/build-cloudflare-assets.mjs
```

Preview the built static bundle locally:

```bash
python3 -m http.server 4173 --directory cloudflare/dist
```

Deploy via Wrangler (Cloudflare Workers Static Assets):

```bash
npx wrangler deploy
```

## Structure

```text
.
├── index.html                 # letter homepage
├── styles.css                 # shared dark editorial styles and Allo typography
├── script.js                  # letter micro-interactions, peeks, and signature animation
├── scroll-progress.js         # shared reading progress and skip-link helper for subpages
├── 404.html                   # custom 404 page
├── fonts/                     # AlloVariable.woff2
├── assets/
│   ├── icons/                 # transparent PNG section icons and signature raster
│   ├── work/                  # optimized product design previews
│   └── thoughts/              # essay cover art
├── websites-and-apps/         # 7 shipped product design builds
├── thoughts/                  # 12 essays + posts.json manifest + index.html
├── old-pages/                 # archived previous homepage, portfolio, 18 essays, and legacy assets
├── cbo/, opensource/, ghost.html, holdyourvoice/, brand-engine/, newsletter-engine/, signal-engine/
├── cloudflare/                # worker.mjs and gitignored dist/ output
├── scripts/                   # build, discovery, markdown mirror, and hygiene verification scripts
└── wrangler.jsonc             # Cloudflare deployment config
```
