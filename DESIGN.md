# DESIGN.md

The design system behind [shashanksn.xyz](https://shashanksn.xyz), documented from the code as it stands on `main`.

**Scope.** Only pages that are live and listed in the deployed `sitemap.xml` are covered. Unlisted or noindex pages (`/old-pages/`, `/roast*`, `/tata-aia/`, `/proposal/`, `/gostocks-presentation/`) are out of scope. This document describes what the CSS does today. Where the code is inconsistent, it says so in [Known inconsistencies](#12-known-inconsistencies) instead of idealising it.

**Source of truth.**

| File | Role |
|---|---|
| `styles.css` | Tokens, reset, shell (topbar, progress, footer), the letter homepage, interactive components |
| `thoughts/essay.css` | Essay pages and the archive index. Loaded after `styles.css` |
| `websites-and-apps/work.css` | Portfolio page. Loaded after `styles.css` |
| `script.js` | Homepage interactions (brand toy, hero, peeks, notes, signature, reveal) |
| `scroll-progress.js` | Reading progress and skip-link focus helper for subpages |
| `fonts/AlloVariable.woff2` | The only webfont |

---

## 1. Principles

These are inferred from the code and copy, not written down anywhere else.

1. **A letter, not a landing page.** The homepage reads as a first-person letter in a single narrow column. Layout never competes with the prose.
2. **One typeface, many voices.** Allo is a variable font. Hierarchy comes from size, weight and the roundness axis, not from mixing families.
3. **Dark, quiet, one warm accent.** Neutral near-black surfaces, soft white text, and amber for everything interactive or emphasised.
4. **Playful details, serious structure.** Hover peeks, a waving hand, a stamp logo that morphs and a signature that writes itself sit on top of conventional, accessible markup.
5. **Motion is optional.** Every animation has a `prefers-reduced-motion` fallback.
6. **Lowercase voice.** See [Voice and content](#10-voice-and-content).

---

## 2. Where the system applies

| Page | Stylesheets | Notes |
|---|---|---|
| `/` (`index.html`) | `styles.css` | Letter homepage. Uses `script.js` |
| `/thoughts/` | `styles.css` + `essay.css` | Archive. Cards defined in `essay.css` |
| `/thoughts/<slug>/` (12 essays) | `styles.css` + `essay.css` | See `thoughts/posts.json` for the list |
| `/websites-and-apps/` | `styles.css` + `work.css` | 7 product cards |
| `/first-officer/` | `styles.css` + `essay.css` + `first-officer.css` | Essay shell plus a sticker layer ([section 15](#15-sticker-layer-first-officer-page)). Uses `first-officer.js` and `stickers.js` |
| `404.html` | `styles.css` + small inline block | Centered 404 |

Live pages **outside** the system, each with its own inline `<style>`: `/cbo/`, `/ghost` (`ghost.html`), `/opensource/`, `/holdyourvoice/`, `/brand-engine/`, `/newsletter-engine/` (and `/community/`), `/signal-engine/`. See [section 11](#11-live-pages-outside-the-system).

---

## 3. Color

Defined in `:root` in `styles.css` (lines 8 to 25). The site is dark only. There is no light theme and no `prefers-color-scheme` handling.

### 3.1 Surfaces and borders

| Token | Value | Use |
|---|---|---|
| `--bg` | `#111111` | Page background (`body`) |
| `--surface` | `#181818` | Cards, open note items, pager links, footer icon hover |
| `--surface-hover` | `#212121` | Card hover, peek tooltip background |
| `--border` | `rgba(255,255,255,0.08)` | Default 1px borders |
| `--pill-bg` / `--pill-ink` | `#ffffff` / `#111111` | Skip link pill |

Border strength is also expressed with raw values in the CSS: `rgba(255,255,255,0.06)` for subtle dividers and `rgba(255,255,255,0.18)` for card hover borders. These are not tokens yet (see inconsistencies).

### 3.2 Text

| Token | Value | Use |
|---|---|---|
| `--ink` | `#f5f5f5` | Headings, strong text, active states |
| `--ink-soft` | `#d4d4d4` | Body paragraphs in prose, essays and cards |
| `--muted` | `#a1a1a1` | Meta, captions, footer, secondary labels |

### 3.3 Accents

| Token | Value | Where it appears |
|---|---|---|
| `--accent-amber` | `#fb923c` | **Primary accent.** Progress bar, kickers, card meta lines, active `+` toggle, "read" links, essay quote rule, footer link underline, text selection (at 28% alpha) |
| `--accent-sky` | `#38bdf8` | Keyboard focus ring only (plus sky pen underline) |
| `--accent-coral` | `#ff6b5b` | Pen underline variant, logo burst, brand stamp |
| `--accent-mint` | `#34d399` | Pen underline variant, logo burst |
| `--accent-gold` | `#facc15` | Pen underline variant, logo burst |

Rule of thumb: amber means "this is interactive or important". The other four colours are decoration, used to tell links apart inside a paragraph (see [pen underlines](#71-pen-underlines)).

### 3.4 Contrast (computed against WCAG relative luminance)

| Foreground | on `--bg` `#111` | on `--surface` `#181818` | on `--surface-hover` `#212121` |
|---|---|---|---|
| `--ink` `#f5f5f5` | 17.3 | 16.3 | 14.8 |
| `--ink-soft` `#d4d4d4` | 12.7 | 12.0 | 10.9 |
| `--muted` `#a1a1a1` | 7.3 | 6.9 | 6.2 |
| `--accent-amber` | 8.3 | 7.9 | 7.1 |
| `--accent-sky` | 8.8 | 8.3 | 7.5 |
| `--accent-coral` | 6.8 | 6.4 | 5.8 |

Every text/background pair in the system passes AA for body text (4.5:1) and most pass AAA (7:1).

### 3.5 Hard-coded colours outside the tokens

| Value | Location | Purpose |
|---|---|---|
| `#0b0b0b` | `work.css` `.work-shot` | Screenshot letterbox background |
| `#0c0c0c` | `essay.css` `.essay-cover img` | Cover image background |
| `#ffffff` | `styles.css` `.hero-portrait-frame` | Portrait background behind the cutout |
| `rgba(0,0,0,0.42 to 0.62)` | `styles.css` | Hero text shadow, portrait shadow, pen shadow |
| `#ff8a6b`, `#e85d44`, `#b83b27`, `#7c1d12`, `#fff7ed` | Inline SVG in each page's topbar | Wax-stamp logo gradient |
| `#ff6b5b #34d399 #38bdf8 #fb923c #facc15` | `script.js` `burstColors` | Logo click burst (copies of the accents) |

---

## 4. Typography

### 4.1 Typeface

```css
@font-face {
  font-family: "Allo";
  src: url("fonts/AlloVariable.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}
--font: "Allo", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

Allo is self-hosted and preloaded on every page in the system (`<link rel="preload" ... crossorigin>`). Beyond weight it exposes two custom axes, used through `font-variation-settings`:

- **`ROND`**: roundness of the letterforms. Higher is softer.
- **`opsz`**: optical size. Set to match roughly the rendered size.

### 4.2 Axis recipes

| Recipe | Where |
|---|---|
| `"ROND" 15, "opsz" 16` | Body text (`body` in `styles.css`) |
| `"ROND" 20, "opsz" 16` | Image captions (`essay-cover figcaption`) |
| `"ROND" 45, "opsz" 24` | Section heads, essay h2, work signoff h2 |
| `"ROND" 50, "opsz" 24` | Work card titles, essay stat numbers |
| `"ROND" 55, "opsz" 32` | Hero greeting, essay title, work title |
| `"ROND" 65, "opsz" 16 or 20` | Brand wordmark, wave bubble |
| `"ROND" 100, "opsz" 32` | Hero "well" letters when the portrait is hovered (the playful maximum) |

### 4.3 Type scale in use

There is no formal scale. These are the actual roles and values.

| Role | Size | Line height | Weight | Tracking | File |
|---|---|---|---|---|---|
| Body | `18px` (`16.5px` under 720px) | 1.72 (1.68) | 420 | none | `styles.css` |
| Hero greeting (h1) | `clamp(40px, 5.4vw, 68px)` | 1.04 | 660 | `-0.03em` | `styles.css` |
| Essay title (h1) | `clamp(32px, 4.4vw, 52px)` | 1.08 | 660 | `-0.028em` | `essay.css` |
| Work title (h1) | `clamp(32px, 4.6vw, 52px)` | 1.06 | 660 | `-0.028em` | `work.css` |
| Section head (h2) | `clamp(22px, 2.5vw, 26px)` | 1.24 | 630 | `-0.015em` | `styles.css` |
| Essay h2 | `clamp(21px, 2.3vw, 25px)` | 1.24 | 630 | `-0.015em` | `essay.css` |
| Work signoff h2 | `clamp(22px, 2.6vw, 28px)` | 1.24 | 630 | `-0.02em` | `work.css` |
| Work card h2 | `clamp(21px, 2.3vw, 25px)` | 1.22 | 640 | `-0.02em` | `work.css` |
| Archive card h2 | `20px` | 1.3 | 600 | none | `essay.css` |
| Lead paragraph | `clamp(19px, 2.1vw, 21px)` | 1.58 | 460 | none | `styles.css` |
| Essay dek | `clamp(18px, 2vw, 21px)` | 1.54 | inherited | none | `essay.css` |
| Work dek | `clamp(17.5px, 2vw, 20px)` | 1.56 | inherited | none | `work.css` |
| Card body | `15.5px` | 1.56 to 1.6 | inherited | none | all |
| Kicker / meta line | `13.5px` (`12.5px` on cards) | n/a | 560 | `0.01em` | `essay.css`, `work.css` |
| Footer / meta | `14px` | n/a | inherited | none | `styles.css` |
| Essay quote | `19px` | 1.55 | inherited | none | `essay.css` |
| Peek tooltip | `13px` | 1.4 | 520 | none | `styles.css` |

Other typographic rules:

- `text-wrap: balance` on h1 titles and `text-wrap: pretty` on body paragraphs, deks and card copy.
- Emphasis is an oblique, not an italic: `font-style: oblique 10deg` on `.prose-block em` and `.work-title em`.
- Links inside prose are weight 540 and `--ink`, with a coloured pen underline (see below).
- `-webkit-font-smoothing: antialiased` is set on `body`.

### 4.4 Weights in use

Weights are set to arbitrary values within the variable range: 420, 460, 520, 540, 550, 560, 580, 600, 620, 630, 640, 660. In practice they cluster into body (420 to 460), UI labels and links (520 to 580) and headings (600 to 660).

---

## 5. Spacing and layout

### 5.1 No spacing scale

Spacing is written as one-off `px` values and `clamp()` ranges. Recurring values:

| Purpose | Value |
|---|---|
| Page gutter (topbar and sheet) | `clamp(20px, 4vw, 48px)`; `clamp(18px, 4vw, 32px)` under 900px; `16px` under 480px |
| Sheet padding | `clamp(24px, 5vw, 60px)` top, `clamp(56px, 8vw, 96px)` bottom |
| Gap between letter sections | `clamp(48px, 7vw, 78px)` (`.prose-block`) |
| Gap between paragraphs | `18px` (`p + p`) |
| Section head to body | `18px` bottom margin |
| Hero to first section | `clamp(32px, 4.8vw, 48px)` |
| Signoff top margin | `clamp(48px, 7vw, 76px)` |
| Card grid gap | `14px` (archive), `20px` (work) |
| Notes list gap | `6px` |
| Card padding | `16px 18px` (archive), `20px` (work), `16px 18px` (pager) |

### 5.2 Containers

| Token or value | Where | Purpose |
|---|---|---|
| `--measure: 60ch` | `.letter`, `.work-header`, `.work-signoff` | Reading column |
| `max-width: 840px` | `.work-wrap` | Portfolio grid container |
| `max-width: 440px` | `404.html` `.wrap` | 404 content |

Essay pages use the same `.sheet` and `.letter` wrappers as the homepage, so essays inherit the 60ch measure.

### 5.3 Layout patterns

- **Letter column**: single centered column, `margin: 0 auto`, no sidebars, no grid.
- **Salutation**: flex row with the rotated portrait overlapping the greeting by `-22px` (`margin-right`).
- **Archive card**: two-column grid, `148px 1fr` (`132px 1fr` under 900px, single column under 640px).
- **Work card**: two-column grid, `1.08fr 1fr` with `24px` gap, collapses to one column under 760px.
- **Essay stats**: three equal columns, one column under 640px.
- **Essay pager**: two equal columns (previous and next), one column under 640px.
- **Footer bar**: flex, wrapping, `justify-content: space-between`.

### 5.4 Radius

There is no radius scale. Values by role:

| Radius | Used for |
|---|---|
| `6px` | Focus ring corners |
| `9px` | Footer icon buttons |
| `10px` | Peek tooltip, archive thumbnails, 404 button |
| `12px` | Work screenshot, essay cover (mobile), card media |
| `14px` | Note items, essay cover, pager links |
| `16px` | Archive cards, work card (mobile) |
| `18px` | Work card |
| `22px`, `32px`, `42px` | Hero portrait frame (mobile / desktop) and its hover target |
| `999px` | Pills (skip link, brand button) |

Convention in practice: media sits 2 to 6px tighter than the container that holds it (work card `18px` holds a `12px` screenshot).

### 5.5 Elevation

The system avoids shadows for structure. Depth comes from the surface ramp (`--bg`, `--surface`, `--surface-hover`) and 1px borders. Shadows appear only on the hero portrait (`0 14px 30px rgba(0,0,0,.42)`, deeper on hover), the hero text shadow (for legibility over the overlapping portrait) and the signature pen.

---

## 6. Motion

### 6.1 Easing tokens

```css
--ease-out:    cubic-bezier(0.22, 1, 0.36, 1);   /* settle, no overshoot */
--ease-spring: cubic-bezier(0.34, 1.4, 0.64, 1); /* slight overshoot, the playful curve */
```

Use `--ease-spring` for transforms that should feel physical (hover lifts, scale, rotation, letter hops). Use `--ease-out` for reveals, expanders and slides. Use plain `ease` for colour and opacity.

### 6.2 Duration conventions

| Duration | Use |
|---|---|
| `140 to 200ms` | Colour, opacity, press feedback |
| `220 to 280ms` | Hover transforms, underline growth |
| `320 to 420ms` | Expanding panels, portrait and brand transitions |
| `540 to 640ms` | Letter hops, scroll reveal, hand wave |
| `620ms` (JS) | Anchor scroll animation, cubic ease-out |

### 6.3 Named animations (`styles.css`)

`letter-hop` (brand wordmark), `burst-pop` (logo click particles), `well-letter-hop` (hero letters), `hand-wave`, `fx-swish`, `fx-drive`, `fx-pull`, `fx-ripple` (inline cricket and basketball micro-animations).

### 6.4 Scroll reveal

Elements matched in `script.js` (`revealSelectors`) get `.reveal-item` and then `.in` once visible: `opacity 0 to 1`, `translateY(14px) to 0`, `640ms var(--ease-out)`. The hidden state only exists inside `@media (prefers-reduced-motion: no-preference)`, so content is never hidden for people who opt out.

### 6.5 Reduced motion

`@media (prefers-reduced-motion: reduce)` in `styles.css`:

- `scroll-behavior: auto`
- all animation and transition durations forced to `0.01ms`
- `.scroll-progress` hidden
- `.reveal-item` forced visible
- hero hover transforms removed

`script.js` also checks the same media query before running its JS scroll animation and uses `scrollIntoView()` without easing when reduced motion is on.

---

## 7. Components

### 7.1 Pen underlines

Hand-drawn wavy underlines for links and emphasis inside prose. Implemented as a background image (inline SVG path) at the bottom of the text, not a `border` or `text-decoration`.

```html
<a class="pen-link p-amber" href="...">text</a>
<button type="button" class="pen-mark p-sky">text</button>
```

- `.pen-link` and `.pen-mark`: colour `--ink`, weight 540, `padding-bottom: 4px`, `background-size: 100% 6px`, grows to `8px` on `.pen-link:hover`.
- Colour variants: `.p-amber`, `.p-sky`, `.p-mint`, `.p-coral`, `.p-gold`. Each has a slightly different curve so a paragraph with several does not look stamped.
- `box-decoration-break: clone` keeps the underline correct when a link wraps across lines.
- Defined in `styles.css`.

### 7.2 Hover peek

A tooltip generated from a data attribute. Add `.has-peek` and `data-peek="..."` to a link or button.

- Renders through `::after` above the element, `max-width: min(260px, calc(100vw - 32px))`.
- Surface `--surface-hover`, 1px `--border`, radius `10px`, `13px` text, weight 520.
- Opens on hover, `:focus-visible`, and `[data-open="true"]` (touch tap, set by `script.js`).
- `script.js` `clampPeekOffset()` sets `--peek-shift` so the tooltip never leaves the viewport.
- Because it is CSS-generated content, the text is not part of the accessibility tree reliably. Do not put information only in a peek.

### 7.3 Brand toy (topbar)

A pill-shaped button holding a wax-stamp SVG and the lowercase wordmark `shashank sn`, one `<span>` per letter.

- Click cycles the logo state (`.brand-svg.active`), hops the letters (`letter-hop`), shows a whisper label in amber (`.brand-whisper`) and fires a burst of dots in the five accent colours (`.burst-dot`, 640ms).
- On subpages the same markup is an `<a>` back to the homepage (`aria-label="back to shashank sn homepage"`). The animation classes are shared.
- Wordmark: 16px, weight 620, tracking `-0.015em`, `"ROND" 65, "opsz" 20`.
- Stamp stage: `34 x 34px`.

### 7.4 Hero salutation (homepage only)

Rotated portrait (`-4deg`, `clamp(94px, 13vw, 134px)` square, radius `32px`) overlapping a large greeting. On hover, focus or tap (`.is-parted`), the portrait slides left and the greeting slides right to reveal extra letters and push `ROND` to 100. A wave badge (`.wave-badge`) with an amber bubble sits in the name row.

### 7.5 Notes list (accordion)

`.notes-list` > `.note-item` > `button.note-trigger` + `.note-body`.

- Collapsed rows are transparent. Hover or open gives `--surface`, radius `14px`.
- The `+` (`.note-plus`) rotates `45deg` and turns amber when open.
- The panel animates `grid-template-rows: 0fr to 1fr` over `320ms` with `--ease-out`.
- Behaviour contract: `aria-expanded` on the trigger, `data-open` on the item, Escape closes (in `script.js`).
- Panel content: a muted `15.5px` summary and an amber `note-read-link` ("read the full piece →", `14.5px`, weight 580, nudges `3px` right on hover).

### 7.6 Section head

`h2.sec-head` is a flex row: a `30px` PNG icon (`assets/icons/icon-*.png`) plus the title. The icon tilts and scales on section hover (`rotate(-8deg) scale(1.12)`). Icons are transparent PNGs, decorative in practice, but they currently have descriptive `alt` text.

### 7.7 Signature

An SVG signature revealed by a stroke mask (`sigMaskPath`), with a pen image (`.signature-pen`) following the stroke. Inverted for dark mode with `filter: invert(1) brightness(0.95)`, width `min(220px, 60vw)`. Click replays it.

### 7.8 Footer bar

`.footer-bar`: muted `14px` flex row. Text links (`.social-links a`) get an amber 1.5px underline that scales in from the left on hover. Icon links (`.footer-icon-link`): `34px` square, radius `9px`, `17px` SVG, lift `2px` on hover.

### 7.9 Scroll progress and skip link

- `.scroll-progress`: fixed `2px` bar at the top, `z-index: 90`, amber, scaled with `transform: scaleX()` from `script.js` (home) or `scroll-progress.js` (subpages). Hidden under reduced motion.
- `.skip-link`: off-screen until focused, then a white pill at `left: 16px, top: 12px`, `z-index: 100`. Every page has one, pointing at the main content, and the click handler moves focus to the target.

### 7.10 Essay components (`essay.css`)

| Class | Spec |
|---|---|
| `.essay-nav` | Back link, `14.5px`, muted, nudges `3px` left on hover |
| `.essay-kicker` | Amber `13.5px` label row with muted `.sep` dividers |
| `.essay-title` / `.essay-dek` / `.essay-meta-row` | Title, muted dek, meta row with a bottom border at `rgba(255,255,255,.08)` |
| `.essay-cover` | `figure`; image max height `460px`, radius `14px`, 1px border, `figcaption` `13px` muted |
| `.essay-body` | h2, paragraphs (`--ink-soft`, `18px` between), lists |
| `.essay-quote` | `2.5px` amber left rule, `20px` left padding, `19px` text in `--ink` |
| `.essay-stats` / `.stat-cell` | Three-up figures between hairlines; numbers `24px` weight 660, labels `13px` muted |
| `.essay-pager` / `.pager-link` | Previous and next cards: `--surface`, 1px border, radius `14px`, lift `2px` and brighter border on hover; direction label amber `12.5px` |
| `.archive-list` / `.archive-card` | List of cards with `148 x 93px` thumbnail (radius `10px`), amber meta row, `20px` title, muted `15.5px` summary. Card radius `16px` |

### 7.11 Portfolio components (`work.css`)

| Class | Spec |
|---|---|
| `.work-sheet` / `.work-wrap` | Page padding and the `840px` container |
| `.back-nav` | Same pattern as `.essay-nav` |
| `.work-kicker` / `.work-title` / `.work-dek` | Intro stack. `em` in the title is an oblique |
| `.work-cta-row` | Wrapping row of pen links, `15.5px`, `14px 22px` gap |
| `.work-card` | Whole-card link. `--surface`, 1px border, radius `18px`, padding `20px`. Hover: `translateY(-3px)`, `--surface-hover`, border `rgba(255,255,255,.18)` |
| `.work-shot` | `16 / 10` crop, radius `12px`, `object-position: top center`, image zooms to `1.025` on hover |
| `.work-card-meta` | Amber `12.5px` line (`01 · ai writing review`) with a muted `.work-role` on the right |
| `.work-visit` | Muted `13.5px` link that turns amber and moves `3px` on card hover |
| `.work-signoff` | Top-bordered closing block, `--measure` wide |
| `.work-footer-bar` | Same as the homepage footer, with a `rgba(255,255,255,.06)` top border |

### 7.12 404 page

Inline block in `404.html`. Centered flex layout. The `404` numeral is `72px`, weight 660, muted. Heading `26px`. The button (`.home-btn`) is the one filled-surface button in the system: `--surface`, 1px border, radius `10px`, padding `10px 20px`, border brightens to `rgba(255,255,255,.2)` on hover.

---

## 8. Responsive behaviour

Mobile adaptations are `max-width` overrides, written desktop first.

| Breakpoint | File | Changes |
|---|---|---|
| `900px` | `styles.css` | Smaller gutters (`clamp(18px, 4vw, 32px)`) |
| `900px` | `essay.css` | Archive thumbnail column `132px` |
| `760px` | `work.css` | Work card to one column, `16px` padding |
| `720px` | `styles.css` | Body `16.5px / 1.68`, smaller hero (`clamp(26px, 7.2vw, 40px)`) and portrait, note triggers stack |
| `640px` | `essay.css` | Essay title `clamp(27px, 7.6vw, 38px)`, stats and pager to one column, archive cards stack with a `16 / 9` thumbnail |
| `480px` | `styles.css` | Gutters `16px`, hero `clamp(20.5px, 6.2vw, 31px)`, `.narrow-only` extra letters hidden |
| `480px` | `work.css` | Page padding `18px 16px 52px`, title `clamp(27px, 7.6vw, 36px)`, footer stacks |

Hero letters use `.mid-only` and `.narrow-only` helper classes to drop decorative characters at small widths so the greeting never wraps.

---

## 9. Accessibility

What is already in place:

- Landmarks and heading order: one `h1` per page, `h2` for sections.
- **Skip links** on every page, with focus transfer to the target (`tabindex="-1"` on `main` or `.sheet`, `:focus { outline: none }` on the container).
- **Real controls.** Interactive widgets are `<button>` elements, not `div`s: brand toy, wave badge, hero portrait, note triggers, signature, player marks.
- **State attributes.** `aria-expanded` on accordions and peek buttons, toggled in `script.js`. Escape closes open peeks, notes and the wave bubble.
- **Focus ring.** `a:focus-visible, button:focus-visible { outline: 2px solid var(--accent-sky); outline-offset: 3px; border-radius: 6px; }`. Sky is the only place it is used as a solid, so it stands out from amber hover states.
- **Hover parity.** Hover reveals (peeks, wave bubble, hero parting) are mirrored on `:focus-visible` and on click or tap.
- **Reduced motion** is honoured in CSS and JS ([section 6.5](#65-reduced-motion)).
- **Decorative elements** (`.scroll-progress`, brand SVGs, `+` glyphs) carry `aria-hidden="true"`.
- **Contrast** passes AA everywhere in the shared system ([section 3.4](#34-contrast-computed-against-wcag-relative-luminance)).
- **Images** have `alt`, explicit `width` and `height` (no layout shift) and `loading="lazy"` below the fold.
- `html { -webkit-text-size-adjust: 100%; overflow-x: clip; }` and `lang="en"` on every page.

Gaps worth knowing about:

- Peek text lives in `::after` and a `data-peek` attribute, so assistive tech may not announce it.
- Section icons have long descriptive `alt` text although they are decorative. `alt=""` would be quieter.
- Touch targets: footer icon buttons are `34px`, below the 44px guideline.
- There is no visible focus state specific to the wave badge or hero portrait beyond the shared ring.

---

## 10. Voice and content

The visual system and the copy are designed together. Keep these when adding pages.

- **Everything is lowercase.** Titles, nav labels, kickers, buttons, page titles (`from the stupid corner - shashank sn`), card meta. Proper nouns stay lowercase too (`ellora`, `guvi`, `chennai`). Exceptions are acronyms and quotations (`AI`, `AA`) where meaning needs them.
- **First person, direct, a little self-deprecating.** "writing to you from chennai." "from the stupid corner." The persona is "the stupidpreneur".
- **Plain, concrete claims with numbers.** "80% of first-time buyers never come back." "two guinness world records."
- **Arrows as the call to action.** `&rarr;` at the end of links (`read the full piece →`), `&larr;` for back links (`← back to the letter`). No buttons labelled "click here" or "learn more".
- **Meta lines use middle dots.** `01 · ai writing review`, `co-founder · product design`. Cards number their entries.
- **Entities.** Use `&rsquo;` for apostrophes, `&amp;` for ampersands and `&middot;` for dots in HTML.
- **Titles are statements, not labels.** Pages describe an argument ("interfaces that make the *argument* visible.") instead of a category name.
- **Writing for machines too.** Every HTML route has a markdown twin (`.md`) generated by `scripts/build-cloudflare-assets.mjs`, plus `llms.txt`, `llms-full.txt` and `ai.txt`. New pages need the `rel="alternate" type="text/markdown"` link and entries in the build script's `publicPaths`.

---

## 11. Live pages outside the system

These live pages define their own tokens inline and do not use `styles.css`. They are listed so they are not mistaken for part of the system.

| Page | Look | Fonts |
|---|---|---|
| `/cbo/`, `/opensource/`, `/ghost`, `/holdyourvoice/`, `/brand-engine/` | Dark: `--bg #08090a`, `--surface #0d0e10`, text `#f7f8f8`, muted `#8a8f98`, dim `#62666d`. Accents: amber `#f0a54a`, sky `#6ba4d1`, mint `#6db89a` (and rose, red, yellow on holdyourvoice) | Google Sans (Google Fonts) |
| `/newsletter-engine/` (and `/community/`) | Light: `#FFFFFF`, ink `#0A0A0A`, accent `#FF4500` | Space Grotesk (Google Fonts) |
| `/signal-engine/` | Light: `#ffffff`, `#f7f6f3`, accent `#d4820f` | Space Grotesk, Phosphor icons from unpkg |

For `/ghost`, the stylesheet details come from `ghost.html` in the repo.

Closest to the main system: the `#08090a` group. They share the dark editorial mood and an amber accent but use different hex values, different token names (`--text`, `--amber`) and a different typeface.

---

## 12. Known inconsistencies

Ordered roughly by impact.

1. **Two dark palettes.** Letter pages use `#111 / #181818 / #f5f5f5` with amber `#fb923c`. Service pages use `#08090a / #0d0e10 / #f7f8f8` with amber `#f0a54a`. Same family, different values, different token names.
2. **Typeface split.** The README says Allo is shared across the site. It is only used on the five page types in [section 2](#2-where-the-system-applies). Service pages use Google Sans or Space Grotesk, loaded from Google Fonts. `signal-engine` also loads icons from unpkg, which conflicts with the "zero dependencies" positioning.
3. **Tokens are bypassed in the shared CSS.** `essay.css` and `work.css` repeat `rgba(255,255,255,0.08)` (5 times in essay.css), `0.18` (hover border), `0.06` (dividers) and `#0b0b0b` / `#0c0c0c` instead of tokens. `script.js` duplicates the accent colours in `burstColors`.
4. **No scales.** Font sizes use about 16 different `px` values (`12.5`, `13`, `13.5`, `14`, `14.5`, `15`, `15.5`, `16`, `16.5`, `17`, `18`, ...). Weights run through about 12 values. Radii use 11 values. Spacing is entirely ad hoc.
5. **Breakpoints differ per file.** `900/720/480` in `styles.css`, `900/640` in `essay.css`, `760/480` in `work.css`. A card that stacks at 760 on one page stacks at 640 on another.
6. **Near-duplicate card patterns.** `.work-card`, `.archive-card a` and `.pager-link` repeat the same surface, border, hover-lift and hover-border rules with small differences (radius `18 / 16 / 14`, lift `3px / 2px / 2px`, transition durations).
7. **Duplicate declaration.** `.prose-block` declares `margin-top: clamp(48px, 7vw, 78px)` twice.
8. **Duplicate JS.** Scroll progress logic exists in `script.js` and again in `scroll-progress.js`. Both measure the same thing.
9. **`!important` use.** `.lead { color: var(--ink) !important }` and `.notes-archive-row { margin-top: 20px !important }` exist to beat `.prose-block p`. A more specific selector would remove the need.
10. **Manual cache-busting.** `styles.css?v=8`, `essay.css?v=5`, `work.css?v=2` are bumped by hand per file. A missed bump serves stale CSS.
11. **No light mode.** There is no `prefers-color-scheme` handling and no `color-scheme: dark` declaration, so native controls and scrollbars render in their light default.
12. **Low-contrast text on service pages.** `--dim #62666d` on `#08090a` computes to about 3.5:1, below AA for body text. The shared system does not have this problem.
13. **Page chrome is duplicated, not shared.** The topbar and wax-stamp SVG are copied into every page rather than included, so a logo change is a multi-file edit.
14. **404 styles are inline** with hard-coded `rgba(255,255,255,.2)` and sizes instead of reusing system classes.

---

## 13. Suggested direction

If this system gets tidied, the lowest-risk order is:

1. Add scale tokens to `:root` in `styles.css`: `--border-strong`, `--border-subtle`, `--radius-sm / md / lg / pill`, `--space-*`, `--text-*` and `--weight-*`.
2. Replace the raw `rgba(255,255,255,…)` and hex values in `essay.css`, `work.css`, `404.html` and `script.js` with those tokens.
3. Extract one `.card` base (surface, border, radius, hover lift) and have `.work-card`, `.archive-card a` and `.pager-link` extend it.
4. Align breakpoints across the three files.
5. Move the dark service pages (`/cbo/`, `/opensource/`, `/ghost`, `/holdyourvoice/`, `/brand-engine/`) onto `styles.css` tokens and Allo.
6. Add `color-scheme: dark` and decide whether a light theme is wanted.

---

## 14. Checklist for a new page

1. Copy the `<head>` from `thoughts/index.html`: canonical, `rel="alternate" type="text/markdown"`, OG and Twitter tags, favicons, Allo preload, then `styles.css` and the page-specific CSS.
2. Include the `.scroll-progress` element, a `.skip-link` that points at `main`, and the topbar brand link.
3. Wrap content in `main.sheet > .letter` (or `.work-sheet > .work-wrap`). Give `main` `tabindex="-1"` and an `id` for the skip link.
4. Use the type recipes from [section 4.2](#42-axis-recipes) for headings. Do not add a second font.
5. Use amber for interactive emphasis. Use pen underlines (`.pen-link` + one colour class) for links inside paragraphs.
6. Add `scroll-progress.js` at the end of `body`.
7. Write the copy in lowercase and end calls to action with an arrow.
8. Add the route to `scripts/build-cloudflare-assets.mjs` (`publicPaths`) so the markdown twin, sitemap and `llms.txt` pick it up. Add an `_headers` or `_redirects` entry only if needed.
9. Check reduced motion, keyboard focus and the 480px width before shipping.

---

## 15. Sticker layer (first officer page)

`/first-officer/` is the one page with a second, intentional palette: a retro airline sticker sheet on top of the dark editorial base. The page itself stays `--bg` / Allo / lowercase. Stickers are the accent layer. The tokens are scoped to `first-officer/first-officer.css` and must not leak into other pages.

| Token | Value | Use |
|---|---|---|
| `--stk-navy` / `--stk-navy-2` | `#12335c` / `#0c2340` | Sticker bodies, scoreboard tiles, outlines |
| `--stk-orange` | `#f0892a` | Mode 01, sticker accents |
| `--stk-cream` | `#f5eddc` | Die-cut edge, sticker paper, text on navy |
| `--stk-sky` | `#86b8d8` | Mode 02, sticker accents |
| `--stk-green` | `#62a642` | Small accents |
| `--stk-mustard` | `#ecbb2e` | Mode 03, highlights |

Rules:

- Panels (`.fo-sect`, `.fo-mode`, `.fo-board`, `.fo-close`, `.stk-sheet`) are separated by space and tinted surfaces, never divider lines. Each mode sets `--mc` for its colour.
- A sticker is `.stk` > `.stk-body` (+ `.stk-curl` flap) holding inline SVG. Placement uses `.stk-float`, `.stk-float-l` (wide screens, negative margins) or `.stk-block`. Floats become centred blocks at 600px and below.
- Position and rotation use the individual CSS properties `translate` and `rotate`, so hover and entrance animations do not overwrite drag state. The peel corner is `--curl`, registered with `@property`.
- Interaction: pointer drag (mouse and touch) with capture, edge auto-scroll, wheel rotates the lifted sticker, last-touched sticker stacks on top. Keyboard: Tab to focus, arrows move 10px (40px with Shift), `[` and `]` rotate 8 degrees, Enter or Space lifts or drops, Escape sends it home. The "put them all back" button resets the sheet.
- Reduced motion: no slap-on entrance, no velocity tilt, no hover scale transitions, no hero flight. The page renders in its finished state. Motion classes (`fo-anim`) are added by JS only when motion is allowed.
- Every sticker is original vector artwork with the person's own content. Dot-matrix lettering and barcodes are generated in `stickers.js` from `data-dots` and `data-barcode` attributes.
