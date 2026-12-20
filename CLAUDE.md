# evers.no

## What this is
Single-file vanilla HTML personal website for Valiant Evers. Deployed via GitHub Pages, custom domain `evers.no`. No build step, no frameworks, no bundler.

## Structure
- `index.html` — main page with everything (CSS in `<style>`, JS at bottom). Den statiske teksten i `data-i`-elementene bakes fra `T.no` av `scripts/build_index_static.py` (workflow: `update-index-static.yml`, 2026-10-25) så forsiden er lesbar uten JS — rediger `T.no`, aldri den statiske teksten for hånd; `--check` melder drift
- `profile.jpg`, `og-image.png`, `favicon.svg` — assets in root
- `CNAME` — points to evers.no (do not delete or modify)
- `cv.html` — CV page (single file at root, not a directory)
- `rekrutterer/index.html` — meta-refresh stub to `/cv` (noindex). The recruiter landing page was retired 2026-08-24 after the Euronext signing; kept so old links don't 404
- `strategi.html` — private internal job-search strategy tracker (noindex, nofollow — not for public)
- `prosjekter/` — project gallery (`index.html` + `projects.json` + `screenshots/`). Kortene bakes OGSÅ statisk inn mellom `<!--STATIC-CARDS-->`-markørene av `scripts/build_projects_static.py` (workflow: `update-projects-static.yml`) så galleriet er lesbart for crawlere/AI-screenere uten JS — rediger aldri mellom markørene for hånd, endre `projects.json` og la baken kjøre with subpage `masteroppgave/` (scrollytelling thesis presentation). Subpage `finansielle-maler/` is UNLISTED as of 2026-07-09: live at its URL but noindex, no gallery card (`synlig:false` in projects.json), no links, not in sitemap — flip `synlig` back and re-add sitemap/section to relaunch. `forretningsenhet-dashboard/` was REMOVED 2026-07-31 (page, screenshot and projects.json entry) because it claimed SQL/SQLite skills that overstate what I can do; the folder is archived outside the repo under `_til sletting/`.
- `aksjeskatt/` — after-tax return comparison depot vs ASK vs holdingselskap; reads pre-computed `aksjeskatt_grid.json` (deterministic tax engine runs offline, not in the browser)
- `formuessamtalen/` — interaktiv rådgivningsdemo (wealth-management-samtalen: egnethet → kontovalg → møtereferat); reads pre-computed `samtale_grid.json` (same offline skatt-optimizer engine pattern as `aksjeskatt/`, tax math never in the browser). Cream-skin, norsk-only, medieval «prins»-easter-egg
- `klima/` — climate status/myths page, every number with a source reference
- `leie-eller-eie/` — rent-vs-buy interactive calculator (Chart.js 4.4.3, self-hosted from `/vendor/`)
- `nb-watch/` — Norges Bank Watch macro dashboard. DISCONTINUED 2026-07-09: the auto-refresh pipeline (`.github/workflows/refresh-nb-watch-data.yml`) was deleted (restore from git history if ever revived); last data is frozen static. Page is unlisted (noindex, out of sitemap) but stays live at its URL
- `nb-watch-src/` — frozen source for nb-watch (Vite + React + Tailwind; crawl-blocked in robots.txt)
- `osebx/` og `wc2026/` — IKKE mapper i dette repoet: egne prosjekt-repoer (ValiantEvers/osebx, ValiantEvers/wc2026) servert under evers.no-stiene via GitHub Pages prosjektside-ruting
- `personligokonomi/` — separate sub-app (built from personligokonomi repo)
- `pensjonskalkulator/` — bygd output for pensjonskalkulator (generert av GitHub Actions, ikke rediger direkte)
- `pensjonskalkulator-src/` — kildekode for pensjonskalkulatoren (Vite + React + Tailwind + Recharts). Har egen `CLAUDE.md` (auto-lastes ved arbeid i mappa): modellvalg, årlige konstanter, mirror-synk, deploy
- `fra-null-til-investor/`, `fra-null-til-investor2/`, `fra-null-til-investor3/` — deliberate 3-part FNTI series (all three stay live — parts, not superseded iterations)
- `examprep/` — GRA6546 (Financial Institutions and Crises) exam-prep hub: quiz, flashcards, timeline, Cytoscape mind-map, mock exams. React UMD + Babel standalone from `/vendor/`, JSX modules in `js/`, no build step
- `garmin/` — løpedashbord (inline `RUNS` + `ANALYTICS`, Chart.js). Data bygges av `scripts/build_garmin.py` (Garmin Connect → RUNS, analysene rekonstruert og verifisert med `--check`). **Aldri lat/lon i RUNS** (fjernet 2026-10-03: startpunktene røpet bosted). «Skriftlig analyse»-prosaen har hardkodede tall og skrives om for hånd etter en refresh
- `jobs/` — meta-refresh redirect stub to `/strategi.html` (noindex; kept so old links don't 404)
- `travel/` — compressed travel photos used in Leaflet map
- `glimt/` — 19 bilder til Glimt-karusellen på forsiden (WebP ≤1600 px). EXIF/GPS er strippet — gjør det samme for nye bilder (repoet er offentlig). Kilder (HEIC/JPG) ligger utenfor repoet i `projects/Bilder til evers.no/`.
  Lysbilde 20 er filmen «2018 — 2024» (byttet inn 2026-10-25 etter Valiants ønske; erstattet skifilmen «Vinter 2023» fra 18.10): `film-2018-2024.mp4` 1280×720, 142,6 s, H.264 CRF 28, ca. 16,5 MB, metadata strippet (`-map_metadata -1`), plakat `film-2018-2024.webp` (tittelkortet ved 19 s). Kilde: `GoPro-lokal/2018-2024 v5.mp4` i brukermappa (flyttet ut av OneDrive 2026-11-14; lå i `OneDrive/Documents/Div/GoPro/`). **Ingen stående variant:** montasjen har tekster (stedsnavn, rulletekst) som en stående beskjæring ville kuttet, så den liggende fila brukes på alle skjermer. **Stum med vilje og uten lydspor:** legg aldri inn lyd uten en lisens som tillater det. **Med lyd** finnes kun som lenke under filmen («Se med lyd på YouTube ↗», `#glimtYt`, i18n-nøkkel `glimtYt`) til en uoppført video på Valiants kanal: https://youtu.be/QbbA7nDUiXs (lastet opp 2026-10-25 fra originalfila; YouTube meldte «claimed content found», altså Content ID-krav på musikken, som for Vinter 2023-filmen). Ingen innebygd spiller, ingen tredjepartskall før klikk. Vinter 2023 ligger fortsatt uoppført på https://youtu.be/rVhxjLB_U_I, men lenkes ikke lenger fra siden. Oppskrift: `ffmpeg -i <kilde> -an -sn -dn -map_metadata -1 -map_chapters -1 -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -crf 28 -profile:v high -pix_fmt yuv420p -movflags +faststart`
- `profile.jpg` — portrett 576×720 (4:5) siden 2026-10-17; brukes av forsidens hero, av middelalderegget (som legger det tilbake ved avslutning) og som 4:5-portrett øverst i `cv.html`
- `.github/workflows/` — Letterboxd + makro m.fl. (Strava-integrasjonen fjernet 2026-10-03: Strava-API-et krever nå betalt abonnement)
- `vendor/` — self-hostede tredjepartsbiblioteker (twemoji, Leaflet, Chart.js ×2,
  web-vitals, React/Babel/Cytoscape). Se `vendor/README.md` for proveniens, SRI-bevis og
  lisenser. **Ingen side skal laste et bibliotek fra en ekstern CDN** — last det ned dit i
  stedet. Bevisste unntak (kartfliser, egen Worker) er listet i den README-en.
- `thumbs/` — self-hostede miniatyrbilder for de eksterne videolenkene på forsiden

## Conventions
- ALL CSS, JS, HTML stays in single file per page (no extracted .css/.js — this is intentional, not a bug)
- Custom-property-driven theming (CSS vars at `:root`)
- Language support: no, en, fr, de, ja + medieval (easter egg). Strings driven by `data-i` attributes + JS dictionary.
  BESLUTTET 2026-07-04: dette 5-språksettet (med ja, uten es/nl) er det BEVISSTE valget for
  index.html og cv.html — ikke forsømt rydding. Ikke legg til es/nl uten eksplisitt ønske.
  **FRYST 2026-08-14 (supersederer over):** fr/de/ja er frosset — knappene er fjernet fra
  språkmenyene og lagret `ve-lang` faller tilbake til no, men ordbøkene BESTÅR i koden for
  reversibilitet. Nytt/endret innhold vedlikeholdes kun i **no + en (+ medieval)** — ikke
  oppdater fr/de/ja-strenger, og ikke re-eksponer knappene uten eksplisitt ønske.
  Bakgrunn: hver tekstendring kostet 6 redigeringer (motstandsgjennomgang 2026-08-14).
- Email is JS-rendered from character codes after page load. The HTML source must contain only an empty `<a>` element with an empty `<span>` inside — no plain mailto: href and no visible email text. This pattern bypasses Cloudflare email obfuscation entirely. Apply to every page that exposes the email.
- Telefonnummeret følger samme mønster (2026-08-14): tomt `<a>` + `<span>`, `tel:`-href og visningstekst bygges fra tegnkoder i `setPhone()` etter load. Aldri `tel:`-href eller nummer i klartekst i HTML-kilden.

## Offentlig repo — hygiene (stående påminnelse fra Valiant, 2026-08-14)

Dette repoet er OFFENTLIG, og commit-historikken kan ikke trekkes tilbake. Motstandsgjennomgangen
2026-08-14 fant at prep-sidene røpet jobbsøket i sanntid: mappenavnene (`unifor/`, `oslobors/`)
sa HVOR det ble intervjuet, og commit-meldinger som «personlig quiz (generalprøvens feilsvar som
distraktorer)» og «nytt passord» sa HVA og NÅR. Reglene for alt lignende i framtiden:

- **Prep-/intervjuinnhold:** nøytrale mappenavn og nøytrale commit-meldinger («prep: oppdatert
  innhold» — aldri arbeidsgivernavn, aldri intervjudetaljer, aldri passordhint).
- **Passord:** aldri hentet fra intervjukonteksten (gate, tema, navn) — de eneste som finner
  sidene er akkurat de som kan gjette slike passord.
- **Vurder privat repo/Workers** (jobblogg-mønsteret) før neste prep-hub bygges her.
- strategi.html serverer scoringen (PROFILE/priorityCompanies) i klartekst — dette er en
  AKSEPTERT risiko (Valiants beslutning 2026-08-14), men ikke utvid hva som ligger der.

## Easter eggs (DO NOT BREAK)
Desktop keyboard triggers (ALL gated behind a touch-device check — deliberately do not fire on mobile):
- Type "prins"/"prince" (or "prins valiant"/"prince valiant") → Prins Valiant medieval mode (CSS theme switch + GIF/APNG transitions, name + language swap). "prince" spelling added 2026-07-06 so the clue works in en/fr.
- Type "run", "waffle" (or "vaffel"), "thesis", "viking" → ride-across-screen + emoji-rain effects
- Type "penger" → money-emoji rain
- Type "tangen" → opens ft.com (Nicolai Tangen nod)
- Type "jobb" → opens /strategi.html — PRIVATE tracker (noindex). Deliberately UNHINTED; never advertise or add a clue for this one.
- Type "leilighet" → opens /hq/ — PRIVATE, encrypted page (noindex), built and published daily from outside this repo. Unhinted like "jobb", never in `EGGS`/`WORDS`. `hq/` has a standing push approval for that folder only (Valiant 28.10.2026); never in sitemap.xml, robots.txt, eslint lists or internal links; commit messages stay neutral («hq: oppdatert intern side»).
- Type "ingrid" (or open `/#ingrid`, which also works on phones) → `visIngrid()` lazy-loads `/ingrid-egg.js` and plays «Fire dager i København»: a ~55 s canvas film (Tue–Fri of the Copenhagen trip, iris vignettes, particles spell the name) with an original WebAudio score composed in code — no assets, no licensed audio. Esc/✕ closes, M toggles sound, reduced motion shows the final frame silent. PRIVATE like "jobb": unhinted, never in `EGGS`/`WORDS` or the console greeting.
- Type "disco" (or open `/#disco`, which also works on phones) → `visDisco()` lazy-loads `/disco-egg.js` (2026-12-20, egg 8, COUNTED): the page itself becomes a disco — dark room tokens on `html[data-disco]` (not over medieval). Choreography: the room dims, the mirror ball comes down on its rod, a warm pin spot finds it and throws the first white reflections; on the drop (beat 0, with a riser and crash) volumetric beams in drifting haze, coloured reflections, a glowing dance floor in perspective and confetti come on, and cards sway on the beat. The wall reflections are computed (every facet reflects three lights), the beams are their own low-res canvas layer, and the floor is re-projected only when its tiles change. The pill reads «Disco Valiant» with a live equalizer (AnalyserNode). Original WebAudio disco loop (122 BPM, 8 bars in A minor) composed in code — no assets, no licensed audio. The AudioContext is created inside the key press in `visDisco(true)` so browsers allow sound; `#disco` and reduced motion start silent with a sound button. M toggles sound, Esc/✕/«disco» again ends it. **Photosensitivity rule (WCAG 2.3.1): never strobe**, colours cross-fade, floor tiles change at most once per two beats, no saturated red. Reduced motion: a still frame. `data-disco` = intro → party → out; the sway only runs on `party`. Measured 2026-12-20: 0 contrast failures (145 text elements) from both light and dark start. Test hook: `discoEgg._render(seconds)` renders the loop offline (level check: peak −6 dBFS, RMS −20 dBFS).
- FJERNET 2026-10-17 (Valiant): «mjød»/«mjod» og Konami-koden. Konami var i praksis ødelagt — spinnet roterte hele `body` rundt midten av en ~9000 px høy side, så skjermen ble hvit og konfettien fulgte med ut. Ikke gjeninnfør uten å spørre. `.mjod-emoji` i CSS er emojiRain-klassen for alle eggene, ikke mjød-egget.
Click trigger (works on mobile too):
- Triple-click profile photo (#heroImg) → same medieval mode

Discoverability clues (intentional, keep subtle — added 2026-07-06):
- Prins clue is baked into the fact-card copy (data-i="ff1d") in no/en/fr — points at typing his "title"
- Waffle clue is in the Belgia fact-card copy (data-i="ff3d") in no/en
- Console greeting (inline <script> right after #pageFlash) nudges toward a few triggers
- penger/tangen are left unhinted on purpose — rewards for the persistent (the console greeting names prins and viking)

These are personality features, not bugs. If a refactor risks breaking them, ASK before proceeding.

Egg-jegeren (2026-08-14): en diskret 🥚-teller i footeren (`#eggBadge`, localStorage `ve-eggs`)
som dukker opp først når det FØRSTE egget er funnet, med gåtehint for resten. Den bruker EGNE
lyttere (egen buffer + egen konami-speiling + MutationObserver på `data-theme` for medieval) og
rører aldri trigger-koden — men endres/legges det til et egg, MÅ `EGGS`/`WORDS`-listene i
egg-jeger-scriptet nederst i index.html oppdateres. «jobb»-egget telles ALDRI og skal aldri inn
i listene (privat). Touch-gates som resten av eggene. Teller 8 egg etter 2026-12-20 (disco telles via `data-disco`, uansett inngang); lagrede `mjod`/`konami`
fra eldre besøk filtreres bort ved lasting, så telleren aldri viser 9/7.

Tastatur og nye funksjoner på forsiden (2026-10-17) som må leve side om side med eggene:
- «Gå til»-paletten åpnes med `Ctrl/⌘ K` eller `/`. Ren `K` er BEVISST ikke en snarvei: den ville kapret «viking».
  Snarveien lyttes i capture-fasen på `window` og stoppes der — ellers havner «k» i egg-bufferne, og «prins»
  rett etter en palett-runde blir «kprins» og utløser ingenting (funnet i testen 2026-10-17).
- Paletten og Glimt-karusellen er `<dialog>` som kaller `stopPropagation()` på tastetrykk, så egg-lytterne på
  `document` aldri ser det som skrives i søkefeltet eller piltastene i karusellen. Nye dialoger må gjøre det samme.
- Glimt (ikke et egg, telles ikke): etter 35 s synlig tid dukker en pille opp som åpner en karusell med `/glimt/*.webp`.
  `?bilder=na` viser den med en gang (testkrok). Siste lysbilde er en stum video: kilden settes først ved åpning
  (samme liggende fil på alle skjermer siden 2026-10-25), den spiller bare mens den er synlig, stopper autoblaingen og
  starter ikke av seg selv med redusert bevegelse.

## Live integrations
- Letterboxd via GitHub Actions. Strava FJERNET 2026-10-03 (API-et bak betalingsmur; kort, JS, CSS, workflow og strava.json ut)
- Besøksmåler (2026-10-03): inline-script markert `<!-- besøksmåler -->` før `</body>` på de offentlige sidene → `finance-proxy` `/hit` (Analytics Engine `evers_hits`); privat oversikt på `/stats?k=…`. Fra 2026-12-20 også på personligokonomi, pensjonskalkulatoren (ikke innebygd, `?embed=1`) og i Renteriket (bare selve spillet, ikke undersidene). `?nostats` stopper både besøksmåleren og web-vitals. Ny offentlig side: kopier snippeten. Detaljer og personvern: `finance-proxy/README.md`
- Live finance bar: S&P 500 (Yahoo `^GSPC`), OSEBX (`OSEBX.OL` — NOT `^OSEAX`), EUR/NOK
- Leaflet travel map with markers from compressed `/travel/` images. `Ctrl/⌘ + scroll` zoomer, vanlig scroll ruller siden; på berøring flytter to fingre kartet. CARTO-flisene har en nøkkel låst til evers.no, så kartet er grått på localhost — ikke en feil.

## Deploy
- Push to main → auto-deployed by GitHub Pages
- Manual: `git push` (no build step)
- Pre-flight: review diff, verify Easter eggs, check all 6 language variants if i18n was touched

## Hands off
- Do not extract CSS/JS to separate files (gjelder hovedsiten — sub-appene
  som `personligokonomi/` og `pensjonskalkulator-src/` har egne build-steg)
- Do not introduce a build step / bundler / framework for hovedsiten
- Do not change Easter eggs without explicit ask
- Do not modify `CNAME`, `og-image.png`, `favicon.svg` without ask

## Regelfiler (les ved behov)

| Situasjon | Les først |
|---|---|
| Arbeid på pensjonskalkulatoren (kildekode, deploy-workflow, mirror-synk) | `pensjonskalkulator-src/CLAUDE.md` — auto-lastes når du jobber i mappa |
| Bygge ny side eller redesigne en eksisterende | `DESIGN.md` — følg sjekklisten nederst |

Cream-familien: `personligokonomi/`, `pensjonskalkulator(-src)/` og `formuessamtalen/` bruker
Fraunces + Manrope på cream `#FAF6EF` — ikke Inter-kjernen — med de rolige reglene fra 2026-10-17.
`fra-null-til-investor{,2,3}/` har sin egen stil (Cormorant Garamond + Manrope) og står som de er
(Valiant 2026-10-17). Detaljer: DESIGN.md § Typography (to familier er bevisst, ikke drift).
