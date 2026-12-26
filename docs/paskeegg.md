# Påskeeggene: hvordan hvert av dem virker

Flyttet ordrett fra `CLAUDE.md` 2026-12-22. Les før du endrer eller legger til et egg, en dialog eller en tastatursnarvei.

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
- On touch screens (2026-12-24) the script right after the `T` dictionary rewrites both in no/en: the Prins clue points at three taps on the portrait, and the waffle sentence goes. It replaces the exact sentence, so change both places together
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
