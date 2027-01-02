# evers.no

Personal website for Valiant Evers. Vanilla HTML on GitHub Pages, custom domain `evers.no`. A push to `main` publishes.

## How the site is built

- **One file per page, on purpose:** all CSS, JS and HTML inline. No build step, bundler or framework on the main site.
  Theming runs on CSS variables at `:root`.
- Never load a library from a CDN. Download it into `vendor/`; exceptions and licences are in `vendor/README.md`.
- New page or redesign: read `DESIGN.md` first and follow the checklist at the bottom.
- `personligokonomi/`, `pensjonskalkulator(-src)/` and `formuessamtalen/` are the cream family (Fraunces and Manrope on
  `#FAF6EF`), with their own calm rules in `DESIGN.md`. `fra-null-til-investor{,2,3}/` keep their own style.

## Generated files: change the source

| Generated | Source |
|---|---|
| Static text in the `data-i` elements in `index.html` | The `T.no` dictionary in the same file, baked by `scripts/build_index_static.py` (`--check` reports drift) |
| Cards between the `<!--STATIC-CARDS-->` markers in `prosjekter/index.html` | `prosjekter/projects.json`, baked by `scripts/build_projects_static.py` |
| `pensjonskalkulator/` | `pensjonskalkulator-src/`, which has its own `CLAUDE.md` |
| `personligokonomi/` | The `personligokonomi` repo |
| `RUNS` and `ANALYTICS` in `garmin/` | `scripts/build_garmin.py`. The prose analysis has numbers typed in, so rewrite it after a refresh |
| `og-image-2.png` (link card for the homepage and `/prosjekter/`) | `scripts/og-image-2.html`, rendered by hand |
| `hq/` | Encrypted page, published from outside this repo |

`samtale_grid.json` in `formuessamtalen/` is computed offline: tax maths never runs in the browser.

## Text and languages

New and changed copy goes in **no + en, plus medieval** where the string has a medieval version. Strings are `data-i` attributes
and a JS dictionary. The fr, de and ja dictionaries are frozen (Valiant 2026-08-14): leave them in the code, don't update
them, and don't bring the buttons back without asking.

## This repo is public

The commit history can't be taken back, so write folder names and commit messages that give nothing away.

- **Email and phone** are built from character codes after page load. The HTML source has only an empty `<a>` with an
  empty `<span>`, on every page: no `mailto:`, no `tel:`, no plain text.
- **Photos:** strip EXIF and GPS. **`garmin/`:** never lat/lon in `RUNS`, because the start points reveal where he lives.
- **Preparation pages for interviews and the like:** neutral folder names and messages («prep: oppdatert innhold»), never
  an employer's name, and no password that can be guessed from the context. Consider a private repo first.
- **Unlisted pages** stay out of `sitemap.xml`, `robots.txt`, the eslint lists, the gallery and internal links:
  `hq/`, `nb-watch/`, `prosjekter/finansielle-maler/`. Commits about `hq/` say only «oppdatert intern side».

## Easter eggs

They are personality, not bugs. Ask before you change one, and read `docs/paskeegg.md` before you touch an egg, a
dialog or a keyboard shortcut on the homepage.

- Typed on the keyboard, desktop only: `prins`/`prince`, `run`, `waffle`/`vaffel`, `thesis`, `viking`, `penger`, `tangen`,
  `disco`. Three clicks on the profile photo also start medieval mode. The eight are counted by the egg hunter.
- A new or changed egg must also be updated in `EGGS` and `WORDS` at the bottom of `index.html`.
- `leilighet` and `ingrid` are private: no hints, never in `EGGS`, `WORDS` or the console greeting.
- A new `<dialog>` must call `stopPropagation()` on key presses, or typing in it triggers eggs. No shortcut may be a
  plain letter: `K` alone would break «viking».
- `mjød` and the Konami code were removed on purpose. Don't bring them back without asking.

## Live parts

- Finance bar: S&P 500 (`^GSPC`), OSEBX (`OSEBX.OL`, not `^OSEAX`) and EUR/NOK.
- Letterboxd and the macro data come from GitHub Actions.
- Travel map: Leaflet. The tile key is locked to evers.no, so a grey map on localhost is expected.
- `llms.txt` describes the public pages for AI assistants, and `llm.txt` only points to it. A page added to or removed from
  `sitemap.xml` must change there too. Unlisted pages never go in.
- Visitor counter: the script marked `<!-- besøksmåler -->` before `</body>`. Copy it to every new public page. Details:
  `finance-proxy/README.md`.
- Glimt carousel: images in `glimt/`. The film is silent on purpose, because its music isn't licensed. Read
  `docs/glimt.md` before you change either.

## Status of the pages

- Taken down or retired, kept so old links work: `aksjeskatt/` and `prosjekter/efaktura-radar/` (stubs, stay down until Valiant says otherwise),
  `rekrutterer/`, `jobs/`. `nb-watch/` is frozen: its data no longer updates.
- `wc2026`, `renteriket`, `cars` and `paul` are separate repos served under evers.no, not folders here.
- `fra-null-til-investor/`, `2/` and `3/` are three parts of one series. All stay live.

## Commits and publishing

Commit messages in Norwegian, no `Co-Authored-By`. Nothing goes to `main` without a yes from Valiant. The rules for all his
repos are in `../hub/REGLER.md`, which a cloud session with only this repo can't see.

Review the diff, try the easter eggs, and check no, en and medieval if you changed text. Leave `CNAME`, `og-image.png` and
`favicon.svg` alone unless asked.
