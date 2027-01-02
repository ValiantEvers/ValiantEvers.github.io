# evers.no — Design System

Living reference for the visual and interaction identity of evers.no. Attach this file to any prompt that builds a new page or updates an existing sub-page, so the look and feel stays coherent across the site.

---

## Voice

Half-Belgian, half-Norwegian, Client Services Manager at Euronext Securities Oslo, MSc Finance (BI). Since 2026-10 the site is a **creative outlet** — the place he builds things he is curious about — not a job-search portfolio. It should read as competent but warm — not corporate-fintech, not startup-template.

Three principles underpin the visual identity:

1. **Calm blue authority.** A single functional blue (`#0067db`, was `#0070ed` until 2026-10-18) used sparingly — on the homepage as a line and as text, never as a surface. Most of the page is near-black ink on warm paper.
2. **Refined motion.** Short durations, one strong easing curve, tactile press feedback. No decoration without purpose.
3. **Personal warmth.** Small persistent details that reward visitors who linger — cursor dot, grain texture, the medieval easter-egg, the Glimt photo carousel that appears after a while. Refined ≠ sterile.

> **Two states of the editorial core (2026-10-17).** The homepage (`index.html`) was redesigned to the layout below in *Homepage 2026-10*, and `cv.html` and the `prosjekter/` gallery followed the same day (see *CV* and *Prosjekter* below). The other sub-pages (`prosjekter/masteroppgave/`, the tools, …) still follow the older core described in the rest of this file until they are migrated. When you touch a sub-page, follow the older rules; when you migrate one, use *Homepage 2026-10* and record it in the changelog.

---

## Homepage 2026-10 (variant C, `index.html`)

Chosen by Valiant on 2026-10-17 from the 2026-08-17 design lab (`projects/_designlab-2026-08-17/`): variant C's layout (European private-bank restraint), A's command palette, C's large images in «Litt om meg», C's navy footer. Blue kept from the evers.no identity instead of C's copper.

**Tokens** (`:root`; dark and medieval redefine the same names):

| Token | Light | Used for |
| --- | --- | --- |
| `--bg` / `--bg-raised` | `#f7f6f4` / `#fdfcfb` | Paper; raised = image frames, palette, menus |
| `--text` / `--text-2` / `--muted` | `#231f20` / `#4c4a47` / `#5f5d5a` | Ink; secondary text (≥ 7:1); hints (≥ 4.5:1) |
| `--rule` / `--rule-strong` | `#d3d1cd` / `#231f20` | Hairlines; full-ink table rows (timeline) |
| `--accent` / `--accent4` | `#0067db` / `#004eaa` | Line accent + section numbers / link text (≥ 4.5:1 on `--bg` and `--pale`) |
| `--pale` | `#e7edf6` | The ONE pale field (Om meg) + palette selection |
| `--ground` / `--on-ground` | `#162b4b` / `#f7f6f4` | Navy footer, primary button, carousel pill |
| `--font-display` | `= --font-serif` | Headings (medieval swaps it to Unifraktur) |

**Type.** Newsreader for headings *and* body (19px, `opsz` 14; 17px on mobile). Hanken Grotesk only for UI and labels ≤ 15px (nav, buttons, metadata). Headings are weight 400 — hierarchy from size, not weight. Section labels are `01` (serif, accent) + label (sans 13px, no caps, no tracking).

**Layout.** `.band` + `.wrap`: edge `max(20px, …)`, content 1200px, section rhythm `--sec` (60–100px). One grid for the homepage: three equal columns with 32px gaps (left edges 120, 531 and 941 at 1440px); portrait, projects, timeline and contact all sit on it. No cards, no shadows, no rounded corners on content: separation is hairline + air. Projects are one large (`.pl`, text one column, screenshot two) and three small (`.p3`), with real screenshots (`/prosjekter/screenshots/`); the timeline is full-ink table rows.

**Components.** `.btn` (navy fill), `.btn-q` (text + 1px underline), `.link` (sans 14px accent4 + hairline). Sticky top bar with lowercase nav links ending in a dot (`om meg.`). Live finance bar is a light hairline strip — no red/green, the sign carries direction.

**Interaction.** «Gå til» command palette: `Ctrl/⌘ K` or `/` (bare `K` is deliberately NOT a shortcut — it would hijack the «viking» egg). It replaces the hamburger on mobile. Keystrokes inside the palette and carousel dialogs `stopPropagation()` so the easter-egg listeners never see them. Travel map: `Ctrl/⌘ + scroll` zooms, plain scroll passes to the page; on touch one finger scrolls the page, two fingers move/zoom the map. Theme toggle shows line icons (moon in light, sun in dark) drawn with CSS masks, because the theme JS and the prins egg write emoji into the button.

**Glimt.** After 35 s of visible time a navy pill «Fortsatt her? Se noen bilder» opens a full-screen carousel of `/glimt/*.webp` (19 photos, EXIF/GPS stripped, loaded only on open, auto-advance 5.5 s until touched, none under reduced motion). Slide 20 is a muted ski film (720p H.264, a portrait file on tall screens): it plays only while visible, stops the auto-advance and never autoplays under reduced motion. `?bilder=na` shows the pill immediately. Not counted by the egg hunter.

**Motion.** Colour and opacity only — no reveal transforms, no hero parallax, no card tilt. Easter eggs keep their own motion. Never put `scroll-behavior: smooth` on `html`: `veScrollTo()` animates anchor links and the back-to-top button itself, and CSS smooth scrolling makes the two fight (measured 2026-10-17: the button never reached the top within 2 s).

### CV (`cv.html`, migrated 2026-10-17)

Same tokens, fonts, top bar, links and navy footer as the homepage, copied into the page (one file per page). What differs on a sub-page:

- **Header:** `Curriculum vitae` label, name (Newsreader 400, up to 92px), contact line in sans, citizenship + PDF link, and the 4:5 portrait at 168px on the right (104px on mobile). The profile is a `.stmt` with the blue top line.
- **Sections** are plain `h2.sec-title`, no numbers. Order: Erfaring (with the Meny recommendation as a `.quote`) → Utdanning → Forskning → Prosjekter → Nøkkelkvalifikasjoner → Sertifiseringer.
- **Rows:** `.rows` is the homepage timeline (date column + body). Full-ink rules for the timelines (Erfaring, Utdanning, Forskning), hairlines (`.rows.light`) for Prosjekter; skills and certificates use the hairline `.skills` / `.certs` lists.
- **Project status is text only** («Aktiv», «Fullført», «Pauset», «Under arbeid») in the date column — no coloured badges.
- **Courses** sit in `<details>`; a `beforeprint` script opens them (Chromium does not print closed `<details>`) and `afterprint` closes them again.
- **Print:** black on white, 10.5pt, no nav, footer reduced to the copyright line, about 4 A4 pages.
- Rough Notation (hand-drawn marks on «MSc» and «750», added 2026-06-04) was removed: it animated on every visit.
- **Menu up to 820px (every sub-page with this top bar, 2026-12-24):** the five links sit in their own 44px row under the logo. On `/cv`, `prosjekter/`, `leie-eller-eie/` and the 404 page the row stays when you scroll; on `klima/` and `efaktura-radar/` it scrolls away.

### Prosjekter (`prosjekter/index.html`, migrated 2026-10-17)

Same top bar, tokens and navy footer as the CV. The page is a gallery, not a timeline:

- **Header:** `Prosjekter` label, «Alle prosjekter» (up to 92px), one lead sentence. The three «Hva prosjektene viser» columns are gone: they were job-search copy («det samme jeg vil gjøre i en samtale med en kunde»).
- **Controls** under a hairline: search field with an ink underline, «Kort / Tabell» and the topic buttons as 6px-radius hairline buttons; active = navy fill. Only topics shared by at least two projects become buttons (30 → 8); single-project topics are found by search.
- **Cards:** 16:10 screenshot with a 1px rule, title (h3), description clamped to four lines, «Åpne ↗». No card surface, shadow or lift. Three columns, two under 1020px, one under 640px. A project without a screenshot gets a pale tile with its URL. Medieval hides the screenshots and shows the project emoji (the egg's own look).
- **Static cards:** `scripts/build_projects_static.py` bakes the same markup as `makeCard()` in the page. Change both together.
- **Table view:** hairline rows, title in serif, category and up to three topics in sans, no emoji.

---

## Color tokens

Defined as CSS custom properties on `:root` and `[data-theme="dark"]`. Always reference tokens — never hardcode hex except inside theme-specific overrides.

### Light mode (`:root`)

| Token | Value | Used for |
| --- | --- | --- |
| `--bg` | `#fafaf9` | Page background |
| `--text` | `#0a0a0a` | Body text |
| `--muted` | `#737373` | Secondary text, captions |
| `--accent` | `#0067db` | Primary blue. Links, label-gradient start, CTA gradient start. |
| `--accent2` | `#3b82f6` | Label-gradient end |
| `--accent3` | `#e7e5e4` | Subtle borders, tag backgrounds |
| `--accent4` | `#004eaa` | Deep blue. Banner cards, CTA gradient end. |
| `--card-bg` | `#ffffff` | Card surfaces |
| `--card-shadow` | `0 1px 2px rgba(0,0,0,0.04)` | Default card shadow |

### Dark mode (`[data-theme="dark"]`)

| Token | Value |
| --- | --- |
| `--bg` | `#0a0a0a` |
| `--text` | `#fafaf9` |
| `--muted` | `#a3a3a3` |
| `--accent` | `#5b9eff` |
| `--accent2` | `#3b82f6` |
| `--accent3` | `#262626` |
| `--accent4` | `#7ab0ff` |
| `--card-bg` | `#171717` |
| `--card-shadow` | `0 1px 2px rgba(0,0,0,0.4)` |

### Easing tokens

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
```

### Rules

- Blue is functional: it draws the eye to actions and identity surfaces. Never paint backgrounds blue.
- Two-stop gradients on `.btn-primary` (`135deg, --accent → --accent4`), on `.section-label` text (`90deg, --accent → --accent2`), and on `.cv-banner-read` (`135deg, --accent → --accent4`) are the only allowed gradient patterns.
- `.thesis-banner` uses near-black gradient `linear-gradient(135deg, #001233, #002f6c)` — keep as the academic-banner pattern.
- Tag color variants use hardcoded rgba in the `(0,112,237,…)` / `(105,150,255,…)` / `(0,78,170,…)` / `(170,190,255,…)` families to match `--accent` exactly. Don't introduce new tag colors.

---

## Typography

**Self-hosted, no third-party font calls** (no `fonts.googleapis.com` / `fonts.gstatic.com`). Each page declares its `@font-face` blocks inline, pointing at `/fonts/*.woff2`, driven by three `:root` variables shared across the editorial core (`index.html`, `cv.html`, `prosjekter/index.html`, `prosjekter/finansielle-maler/`, `prosjekter/forretningsenhet-dashboard/`, `rekrutterer/`):

```
--font-serif : Newsreader     (variable opsz+wght; font-optical-sizing:auto)  -> headings
--font-sans  : Hanken Grotesk (variable wght)                                 -> body / UI
--font-mono  : JetBrains Mono  (variable)                                     -> metadata labels
Noto Sans JP (content-subset) -- inside BOTH text vars (per-glyph JP fallback)
MedievalSharp / UnifrakturMaguntia -- medieval theme only
```

This is an **FT-style editorial system** — serif headlines over a grotesque body. It replaced the former Inter-everywhere core (see changelog 2026-07-23).

### Usage

| Element | Family | Weight | Notes |
| --- | --- | --- | --- |
| Headings (`.hero h1`, `.section-title`, card `h3/h4`, `.nav-logo`, `.quote-mark`) | `var(--font-serif)` — Newsreader | 600–800 | serif; set via one high-specificity `body …` selector, `font-optical-sizing:auto` |
| Body / UI / nav links | `var(--font-sans)` — Hanken Grotesk | 400–600 | `line-height: 1.6` |
| Small metadata labels (`.cv-lang`, `.thesis-sub`, `.cert-issuer`, `.lb-label`, `.section-label`) | `var(--font-mono)` — JetBrains Mono | 400–500 | `font-size: .7–.75rem`, `letter-spacing: 0` |
| Medieval theme headings | `UnifrakturMaguntia, MedievalSharp, cursive` | — | Scoped to `[data-theme="medieval"]` |
| Japanese mode | Noto Sans JP (inside the text vars) | — | no separate rule needed (per-glyph fallback) |

### Rules

- **Headings are serif (Newsreader); body/UI is sans (Hanken Grotesk).** This split is the editorial identity — don't flatten it back to one family.
- Reference `--font-serif` / `--font-sans` / `--font-mono`; never hardcode a family outside the `@font-face` / `:root` declarations.
- All fonts are **self-hosted** — never add a `fonts.googleapis.com` link. New weights/subsets go through `@fontsource*` woff2 in `/fonts/` (see `fonts/README.md`).
- JetBrains Mono is for short technical metadata only. Never for body or headings.
- Heads-up: several heading rules still carry a redundant `font-family:var(--font-sans)` that the higher-specificity `body …{font-family:var(--font-serif)}` rule overrides — harmless dead declarations, safe to delete on next touch.
- **Two coexisting systems (deliberate — not drift).** The editorial core above (Newsreader/Hanken + blue, light + dark) is the default. Cream-skinned sub-pages — `personligokonomi/`, `pensjonskalkulator(-src)/` and `formuessamtalen/` — deliberately run a warmer **calculator-cream** family instead: Fraunces (serif headings) + Manrope (sans) on `#FAF6EF`, accent `#FF4E2F` (`#FF5436` until 2026-10-18), text-accent `#B03418`, dark text on the accent. Each such page carries its own self-hosted `@font-face` (see `fonts/README.md`) and a self-contained cream token set. When building or editing one of these pages, match the cream family — don't force the editorial core onto it, and don't back-port cream tokens into the core. (`fra-null-til-investor{,2,3}/` were listed here, but they actually run Cormorant Garamond + Manrope with a dark navy hero and mint italics. Valiant decided on 2026-10-17 to leave the three guides as they are; reopen only on his ask.)
- **Calm rules for the cream family (2026-10-17, after Valiant called personligokonomi «litt AI slop»).** No glow blobs (`blur-3xl` circles, radial «light» behind text), no coloured drop shadows on buttons, cards or chosen cells, no lift-on-hover, no scroll-in reveals or entrance animations (motion only where a number or bar answers a control). Labels in sentence case, not letter-spaced caps. One accent for the main figure; a second colour only for a comparison. No emoji or icon cards as decoration. Assumptions as a small note under a hairline, not a box. Copy without the «Lite. Helt til …» / «Poenget er ikke X. Poenget er Y.» / «Det er hele greia» rhythm and without long dashes. Applied to `personligokonomi/` (source repo, rules also in its `CLAUDE.md`), `pensjonskalkulator-src/` (+ mirror repo) and `formuessamtalen/`.
- **Contrast in the cream family (measured 2026-10-18).** Secondary text is the Tailwind `muted` token, now `#766F65` = 4.61:1 on cream and 4.96 on white. It was `#7A7268` = 4.40, and that one token carried 102 of personligokonomi's 123 AA failures and 37 of the calculator's 38. Don't add `text-muted/80`, `/70` or `/60` variants: anything lighter than the token fails AA, so the quieter level was removed. Formuessamtalen's hint token `--subtle` is .61 / .51 / .57 alpha (light / dark / medieval) for the same reason, and its medieval `--muted` is .62 like the legacy pages. **The accent, decided the same evening (Valiant: «ok»):** `#FF5436` was 2.97:1 on cream, under even the 3:1 that large text needs, and white or cream text on it was 3.19 / 2.97. It is now `#FF4E2F` (HSL lightness 60.6 → 59.3 %, same hue), 3.05:1, so the big figures keep the coral. Small accent text (section numerals, amounts in a sentence, the «Avanserte innstillinger» summary, error text) uses `accent-ink` `#B03418` (5.82:1), as formuessamtalen already did. Text on an accent surface (primary buttons, the chosen card, the highlighted matrix cell) is dark: ink `#1A1A1A` = 5.29:1 in light, `#171310` = 7.21:1 on the dark-mode `#FF7A5E`, via formuessamtalen's `--on-accent`. The alternative, keeping white text, needed `#E52200` (white 4.60:1, cream text still 4.27), a much redder brand colour, so it was not taken. Result: 0 AA failures on all three pages, in every theme they have.

---

## Motion

### Duration table

| Element | Duration |
| --- | --- |
| Button press feedback (`:active`) | 100–160 ms |
| Hover state changes | 160 ms |
| Tooltips, small popovers | 125–200 ms |
| Card reveal, fade-in | 200–240 ms |
| Modal/drawer (none in use yet) | 200–300 ms |

**Hard rule:** every UI animation runs under 300 ms. If it needs to be longer, question whether it should animate at all.

### Frequency framework

Before adding an animation, ask: how often will a visitor see it?

| Frequency | Treatment |
| --- | --- |
| 100+ times/day (keyboard shortcuts, persistent UI) | No animation |
| 10s of times/day (hover, list nav) | Minimal or none |
| Occasional (modals, page transitions) | Standard motion |
| Rare (onboarding, celebration, easter-eggs) | Delight allowed |

This is why the homepage has no loader, no typewriter, no word-by-word fade, no floating blobs — those are seen on every page load.

### Allowed motion

- Card reveal on scroll: `opacity: 0; transform: translateY(8px)` → visible, 200 ms `var(--ease-out)`.
- Hover lift on cards: `translateY(-6px)` plus deeper shadow, **gated** inside `@media (hover:hover) and (pointer:fine)`.
- `:active` press: `transform: scale(0.97)` on buttons, `scale(0.98)` on cards.
- Scroll-hint chevron bounce: homepage hero only, fades in after load, infinite bounce.
- Cursor dot follow: desktop only, gated to fine-pointer devices.
- Grain texture overlay: static, no motion.
- Theme transitions: ~320 ms `ease` on the body morph.

### Forbidden motion

- Page-load loader screens
- Typewriter effects on copy
- Word-by-word title fade-ins
- Floating parallax decorations (blobs)
- Conic-gradient ring spins, glow pulses
- Scrolling marquee tickers as decoration
- Hover lifts without `(hover:hover)` gating
- Springy/overshoot easing (e.g. `cubic-bezier(.34,1.56,.64,1)`) on routine UI
- `transition: all`
- Animations on keyboard-initiated actions

---

## Components

### Button

```css
.btn {
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  padding: .8rem 1.6rem;
  border-radius: 50px;
  font-weight: 600;
  font-size: .95rem;
  border: none;
  cursor: pointer;
  transition: transform 160ms var(--ease-out),
              box-shadow 160ms var(--ease-out),
              background-color 160ms ease,
              color 160ms ease;
}
.btn:active { transform: scale(0.97); }

.btn-primary {
  background: linear-gradient(135deg, var(--accent), var(--accent4));
  color: #fff;
}
.btn-secondary {
  background: transparent;
  color: var(--text);
  border: 2px solid rgba(0,18,51,.15);
}

@media (hover:hover) and (pointer:fine) {
  .btn-primary:hover {
    transform: translateY(-3px) scale(1.03);
    box-shadow: 0 10px 30px rgba(0,112,237,.35);
  }
  .btn-secondary:hover {
    border-color: var(--accent2);
    color: var(--accent2);
    transform: translateY(-3px);
  }
}
```

Dark mode: `[data-theme="dark"] .btn-primary { color: #fff; }` is explicit (to override any inherited dark text).

### Card (cv, cert, thesis, about, fact)

- Background: `var(--card-bg)`
- Border-radius: 16–20 px (16 for dense card grids, 20 for hero cards)
- Shadow: `var(--card-shadow)` default; deeper on hover (gated)
- Enter: `opacity: 0; transform: translateY(8px)` → visible, 200 ms `var(--ease-out)`
- `:active`: `transform: scale(0.98)`
- Hover (gated): `translateY(-6px)`, shadow `0 16–20px 40–50px rgba(0,18,51,0.12)`

### Tag (pill chip)

Four color variants. Same shape, different blue family. Don't add new variants.

```css
.tag { padding: .35rem .9rem; border-radius: 50px; font-size: .8rem; font-weight: 600; }
.tag.blue  { background: rgba(0,112,237,.08); border: 1.5px solid rgba(0,112,237,.2);  color: var(--accent); }
.tag.light { background: rgba(105,150,255,.1); border: 1.5px solid rgba(105,150,255,.2); color: var(--accent2); }
.tag.dark  { background: rgba(0,78,170,.08);   border: 1.5px solid rgba(0,78,170,.2);  color: var(--accent4); }
.tag.soft  { background: rgba(170,190,255,.2); border: 1.5px solid rgba(170,190,255,.3); color: #002f6c; }
```

### Section label

```css
.section-label {
  display: inline-block;
  font-size: .75rem;
  text-transform: uppercase;
  letter-spacing: 3px;
  font-weight: 600;
  background: linear-gradient(90deg, var(--accent), var(--accent2));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
```

On the homepage, labels are numbered (`01 · Om meg`, `02 · Erfaring`, …) because the homepage walks the visitor through a sequence. On sub-pages, skip the number unless the page has its own ordered narrative.

### Banner card

Large emoji or icon centered in a colored panel, with a small text block beside it.

- Brand-blue banner (CV-read, "open me" feel): `linear-gradient(135deg, var(--accent), var(--accent4))`
- Academic / research banner: `linear-gradient(135deg, #001233, #002f6c)`

Banner emoji is `font-size: 2.5–4rem`, centered with flex. The text block uses small uppercase JetBrains Mono label + Newsreader (serif) heading + Hanken Grotesk (sans) body.

### Nav

Fixed top bar. Logo "V." in `var(--font-serif)` (Newsreader) weight 800 in `var(--accent)`. Right side: link list (`var(--font-sans)`, weight 500, `.9rem`), then theme toggle (sun/moon), then language switcher button.

Background appears on scroll via `nav.scrolled` rule: `rgba(225,231,255,.72)` with `backdrop-filter: blur(24px) saturate(1.4)`. Sub-pages inherit the same nav verbatim.

---

## Decorative layer

### Site-wide (every page, including sub-pages)

- Warm off-white background, near-black text, blue accents.
- Grain texture overlay (`body::after` with `feTurbulence` SVG, opacity .028 light / .04 dark).
- Custom cursor dot (`#cursorDot`, mix-blend-mode difference, gated to fine-pointer).
- Live finance ticker bar at very top (S&P, OSEBX, EUR/NOK, vinnere/tapere). Optional on sub-pages — drop if it competes for attention.
- Nav (logo, links, theme toggle, language switcher).

### Homepage only

See *Homepage 2026-10* above. In short:

- Hero: name (Newsreader 400, up to 112px) + lead with links to two projects + two quiet `.btn-q`. The one `.btn` on the page belongs to the large project. Portrait (`profile.jpg`, 576×720) in the third column, 4:5 at every width (Valiant 2026-12-25), so the comic in the medieval photo is not cut. Above 900px it hangs down beside the «Utvalgte prosjekter» heading (`margin-bottom:-45%`), so it does not push the projects down. No scroll hint.
- Numbered section labels `01`–`04`, in this order: Prosjekter → Om meg (with two timeline rows + the link to `/cv` in the third column) → Personlig (bilder, reisekart, videoer) → Kontakt. The old addresses still land: `#forskning` on the thesis project, `#erfaring`, `#cv` and `#sertifiseringer` in Om meg. Under Prosjekter: Renteriket large, Dagen smaller below (a calendar leaf that turns to the date typed in its field), then one line pointing to `/prosjekter/` (Valiant 2027-01-02). `#forskning` lands on that line.
- Scroll landing is set in one place: `scroll-padding-top` on `html`, minus the section's own top padding. Menu, palette and `/#` links land alike.
- Navy footer with the hidden-ish links (Letterboxd, GARMIN, 🚗) and the 🥚 egg badge.

### Sub-page baseline

A typical sub-page keeps: tokens, fonts, motion, button/card/tag/label/banner components, nav, grain, cursor dot.

A typical sub-page drops: hero with profile, scroll-hint, numbered section labels.

**Pages with their own style** (`fra-null-til-investor{,2,3}/`, `garmin/`, `examprep/`, `dagen/`, `quinze/`) don't get the nav, but they need a way home (2026-12-24): the 44px `.ve-hjem` strip as the first element in `body`, with the wordmark to `/` and «alle prosjekter.» to `/prosjekter/`. It sits in the flow and scrolls away, takes its colours from the page's own variables and is hidden in print on `garmin/` and `examprep/`. A start screen that fills the window then needs `calc(100vh - 44px)`. `prosjekter/masteroppgave/` has the same two links as a pill in its top bar. The wordmark is `/evers.svg`, used as a mask, so it follows the text colour.

---

## Theme variants

Toggled via `data-theme` attribute on `<html>` or `<body>`.

| Theme | Trigger | Notes |
| --- | --- | --- |
| Light | default | Off-white bg, dark text |
| Dark | `data-theme="dark"`, via theme toggle | Near-black bg, off-white text, lighter blue accents |
| Medieval | `data-theme="medieval"`, easter-egg (type "prins") | Brown palette, Fraktur fonts, sword cursor. On the homepage it only redefines tokens (incl. `--font-display/-serif/-sans`); the components inherit. Has its own internal taste system — do not retrofit Emil's rules to it. |
| Japanese | `html[lang="ja"]`, via language switcher | Noto Sans JP fallback font, otherwise same palette |

When adding a new theme, define the full color token set under `[data-theme="newtheme"]`. Match the structure of existing variants. Don't introduce new tokens beyond what's in `:root`.

---

## Accessibility

- `@media (prefers-reduced-motion: reduce)` collapses entrance transforms to `opacity: 1; transform: none`, and removes constant-motion animations. The site already does this; extend the selector list when you add new animated elements.
- All hover transforms must be gated behind `@media (hover:hover) and (pointer:fine)` to prevent sticky states on touch devices.
- Color contrast (measured 2026-10-18, WCAG 2 relative luminance): `--accent` used as small text (section numbers, active nav link, klima's source links) was `#0070ed` = 4.28:1 on paper `#f7f6f4` and 3.93:1 on `--pale`, i.e. below AA. Darkened to `#0067db` (HSL lightness 46.5 % → 42.9 %, same hue): 4.91:1 on paper, 4.50:1 on pale, and white on it 5.30:1 (was 4.62:1 — AA, never AAA as this line used to say). Dark and medieval themes are unchanged (dark `--accent` `#5b9eff` on `#0a0a0a` is 7.3:1). Dark-mode primary button is white on `#5b9eff` = 2.70:1, which fails even AA-large (3:1); not changed here.

---

## Checklist for building a new page or sub-page

When you (or Claude Code) extend the site, work through this in order:

1. **Read this file.** Treat it as the source of truth.
2. **Inherit the nav and the live ticker bar** from `index.html`. Copy verbatim, including the language switcher and theme toggle wiring.
   Copy the theme script in `<head>` from `404.html` too: set at the bottom of the page, the dark theme flashes light first on a slow network.
3. **Use the tokens.** Reference `var(--accent)`, never hardcode hex except in dark-mode-specific or medieval-theme overrides.
4. **Use the `--font-serif` / `--font-sans` / `--font-mono` vars** (Newsreader / Hanken Grotesk / JetBrains Mono). Don't introduce a new family.
5. **Buttons get `:active` press states.** No exceptions.
6. **Hover transforms get `@media (hover:hover)` gating.** No exceptions.
7. **Transitions stay under 300 ms** and reference `var(--ease-out)` or `var(--ease-in-out)` tokens.
8. **No decorative motion** unless it serves a purpose (frequency framework). When in doubt, leave it out.
9. **No new gradients** unless they match the existing two-stop patterns.
10. **Verify the medieval theme still renders.** If your new page has interactive elements, ensure they look right under `data-theme="medieval"` too.
11. **Grain and cursor dot stay site-wide.** Include them.
12. **Extend `prefers-reduced-motion`.** Add new animated classes to the existing media query.

---

## How to use this file in prompts

When asking Claude Code to build or update a page, paste or attach this file with a line like:

> Read `DESIGN.md` at the project root. Apply the tokens, typography, motion, and component patterns when updating `cv.html` (or `prosjekter/index.html`, or wherever). Follow the sub-page checklist at the bottom.

That single instruction should be enough for the agent to stay coherent with the rest of the site.

---

## Changelog

- **2026-05-23** — Initial design system documented after the refined-minimal pass (replaced Outfit + Syne with Inter + JetBrains Mono, introduced easing tokens, tightened durations under 300 ms, added `:active` press states, gated hover transforms, removed decoration-without-purpose).
- **2026-05-26** — Sub-pages aligned. `cv.html` og `prosjekter/index.html` brakt i samsvar med designsystemet etter forsiden-redesignet: Outfit+Syne erstattet med Inter+JetBrains Mono, gamle lyseblå tokens (`--bg:#e1e7ff`) erstattet med varm off-white (`--bg:#fafaf9`), nav byttet til fixed med scrolled-state, cursor dot og medieval theme lagt til, springy easing og floating blobs fjernet fra `/prosjekter`. Ticker droppet på begge sub-pages — DESIGN.md-prinsippet om at den er valgfri og bør droppes hvis den konkurrerer om oppmerksomheten, gjelder begge. Cursor-dot, grain og medieval-tema arvet site-wide.

- **2026-07-23** — Doc re-synced with the live site + small additions. **Correction:** the core type system is no longer Inter — it is self-hosted **Newsreader (serif headings) + Hanken Grotesk (sans body)** (the FT-emulation shipped ~2026-07; this file had lagged). **Added (vanilla, no build):** cross-document **View Transitions** (`@view-transition{navigation:auto}` + a 240 ms root cross-fade, reduced-motion-guarded) for native page-to-page continuity; `text-wrap: pretty` on `p,li,figcaption`; and a themed `::selection` via `color-mix()`.

- **2026-10-17** — **Homepage redesign (variant C).** `index.html` moved to the *Homepage 2026-10* system above: paper/ink tokens with the evers blue as line, Newsreader body, hairlines instead of cards, numbered sections 01–06 in a new order (Bakgrunn merges erfaring + anbefaling + CV + sertifikater), navy footer, «Gå til» command palette (`Ctrl/⌘ K`, `/`), Glimt photo carousel (`/glimt/`), new 4:5 portrait (`profile.jpg`), Ctrl+scroll / two-finger map. Removed: reveal transforms, hero parallax + every-frame rAF loop, card tilt, bg-morph, scroll hint, the mjød and Konami easter eggs (Valiant). Sub-pages still on the older core — see the note under *Voice*.
- **2026-10-17** — **`cv.html` migrated** to the same system (see *CV* under *Homepage 2026-10*): top bar, `.stmt` profile, timeline rows, text-only project status, navy footer, 4:5 portrait instead of the circle. Erfaring now comes first and carries the Meny recommendation that left the homepage. Removed: cards, coloured status badges, Rough Notation, the nav «scrolled» state.
- **2026-10-17** — **`prosjekter/` gallery migrated** (see *Prosjekter* under *Homepage 2026-10*): screenshot grid without card surfaces, hairline controls, topic buttons cut to shared topics, navy footer, no hamburger (nav links hide under 820px as on the CV). The «Hva prosjektene viser» value props were removed. New captures for the three Fra null til investor guides; personligokonomi re-captured after its cleanup.
- **2026-10-17** — **Project pages cleaned** (plan C, Valiant away; reviewed before commit). `leie-eller-eie/` moved fully to the 2026-10 system (Syne/Outfit, lavender, floating circles and gradient eyebrow out; underlined serif inputs, hairline metrics where the winner gets an accent rule *and* the word «høyest», chart eie = ink solid / leie = blue dashed). `pensjonskalkulator-src/` and `formuessamtalen/` got the cream calm rules above. `prosjekter/masteroppgave/`: scroll cue and gradient title out, tracking reduced, horizontal overflow from `.outro::before` (150vw) fixed with `overflow-x:clip` on `main` — on `html` it broke the sticky scrollytelling. Its WebGL particle field was removed on 2026-10-18 (Valiant): ~14,800 points recomputed on the CPU every frame while the tab was visible, idle or not (~8 % of one core at 60 fps, measured headless), on a requested high-performance GPU; `vendor/three-0.160.0.module.min.js` (670 KB, no other user) went with it. The dark radial `.backdrop` stays. `prosjekter/efaktura-radar/` and `klima/` got the 2026-10 top bar and paper/ink tokens only (no copy changes on klima); klima's section rail had inherited `left:0` from a bare `nav{}` rule and covered the full width. On efaktura-radar the 82/18 proportion bar went from green/red to ink blue against neutral grey (red-green colour blindness; the text labels were already there). Measured with the oppgjorsrommet method (Viénot 1999 + CIE76, surface floor dE 8): the old surfaces were dE 1.0 / 1.7 / 1.3 under deuteranopia in light / dark / medieval, the new ones 83.9 / 71.4 / 48.8. `prosjekter/finansielle-maler/` (unlisted) got the same top bar plus emoji out of the cards and meta lines, a plain eyebrow that no longer repeats the h1, and the «not downloaded templates in disguise» close rewritten (no + en).
- **2026-11-11** — **`404.html` migrated** to the 2026-10 system: paper/ink tokens, the sub-page top bar (no language or theme button, the page is Norwegian only), `404` as a section number above a 400-weight heading, the lead under the blue `.stmt` line, `.btn` + `.btn-q`, navy footer. It is no longer dark by default: it follows the same theme rule as `/cv` (saved dark or medieval, else the system's dark mode, else light paper). Removed: the gradient numerals, the 12px-radius buttons with coloured shadows and hover lift. Copy unchanged.
- **2026-11-11** — **`prosjekter/efaktura-radar/` migrated** to the 2026-10 system (it had only the top bar and paper/ink tokens since 2026-10-17): left-aligned header like `leie-eller-eie/`, Newsreader body, headings at 400, the meta chips as plain text with mid-dots, numbered steps as hairline rows with serif numerals, the three cards as hairline rows, the callout as a small note under a hairline, a flat terminal frame, `.btn` + `.btn-q`, sources under a hairline and the navy footer. Removed: gradient caps label, pills, circles, rounded corners, shadows, scroll-in reveal. The `kan_motta` status in the terminal is ink blue like the bar, not green. Copy unchanged.
- **2026-11-13** — **`klima/` migrated** to the 2026-10 system (it had only the top bar and paper/ink tokens since 2026-10-17). CSS only; markup, copy, numbers and sources are untouched: left-aligned in the 1200 frame (prose to 700px, figures and lists to 860px, the key figures full width), Newsreader body at 19px, headings at 400, the section label as a small sans line above the title, the key figures, cost rows and myths as hairline rows instead of cards, the charts under a hairline, sans 13px source links, a 2px blue reading-progress line. Removed: gradient caps label, centred hero, rounded corners, shadows, scroll-in movement. The section rail shows only above 1360px, where it fits outside the frame. Medieval link colour `#d4a54a` as on `/cv` (`#8b6914` was 3.3:1 as text).
- **2026-11-13** — **`klima/` footer and bars.** The one-line footer became the navy `.site-foot` used on `/cv`, `leie-eller-eie/` and `efaktura-radar/` (same five links; no translation keys, the page is Norwegian only). **Without the employer and degree line** the other pages carry: it does not sit under an article about climate. The bars lost their inline colours (five red, green and grey gradients and one accent blue): every bar is flat ink blue from the stylesheet, and the row label and the value say what the bar is, not the colour.
- **2026-12-24** — **Homepage reordered.** The site became a creative outlet in October, but the order still came from the job search: the first project was 2 100px down. Projects now come first, as one large and three small on a shared three-column grid; Forskning folded into the thesis project; Bakgrunn folded into Om meg, which took over the pale field; Personlig swipes on phones; section air down from 130 to 100px. 9.5 screens became 6.3 on a 1440×900 desktop, 11.9 became 7.5 on a 390px phone. The four project images are hand-framed (see `prosjekter/screenshots/README.md`). The calm variant C style is unchanged.
