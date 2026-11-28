# Recall

Flashcard app for programming concepts (JavaScript 55 cards, Python 26, PHP 19, Go 22) with SM-2
spaced repetition, a quiz mode, bookmarks and notes. React 18 + Vite 5, no backend, no tests.

## Run and deploy

- Dev: `npm run dev` (port 5173).
- Hosted on the Mac mini (`shady-mac-mini`): https://shady-mac-mini.taila545c3.ts.net:8449 (tailnet only).
  - `npm run deploy` builds and rsyncs `dist/` to `~/Sites/recall/`. Hard-reload after; the bundle
    name (`assets/index-<hash>.js`) changes on every build, so check it to confirm the new build is live.
  - LaunchAgent `com.webdevmario.recall` (copy in `deploy/`, installed in `~/Library/LaunchAgents/`)
    runs `python3 -m http.server 5560 --bind 127.0.0.1` on `~/Sites/recall`. Same pattern as Word Quest.
  - `tailscale serve --bg --https=8449 http://127.0.0.1:5560` adds HTTPS on the tailnet.
  - Logs: `~/Library/Logs/recall.log`.
- Springboard tile: Learning category in `~/Documents/development/projects/springboard/public/apps.json`.

## How it works

- Cards: `src/data/<lang>.json`. Each card has `front`, `explanation`, `code`, `tags`, and `quiz`
  (`options` is 4 strings, `answer` is an index). The quiz shuffles options at runtime, so `answer`
  placement in the JSON doesn't matter.
- State lives in localStorage under `recall:v1:*` (`progress`, `bookmarks`, `notes`, `prefs`).
  It's per browser and per origin: the tailnet site, localhost dev and each phone have separate data.
  See `src/hooks/useLocalStorage.js`.
- SM-2 is in `src/hooks/useSpacedRepetition.js`. Only rated cards are stored. "Due" deck = overdue
  cards (most overdue first) then never-seen cards in deck order. "All" deck = browse everything.
- Highlighting uses highlight.js core with js/python/php/go registered in `src/components/Card.jsx`.
  A new language needs: the JSON file, `ALL_CARDS` in `App.jsx`, `LANGUAGES` in `Header.jsx`, and
  `hljs.registerLanguage` in `Card.jsx`.

## Gotchas

- New Python cards were run on Python 3.12 (`uv python find 3.12`) and the new Go cards
  compile and pass `go vet` as written. PHP isn't installed on the Mac mini, so PHP cards are
  checked against the docs only.
- Older Go and some JS snippets are fragments (bare expressions with `// result` comments), not
  compilable programs. That's intentional for a reference card, but anything claiming to run should.
- The built-in browser pane blocks sub-resources from the tailnet host; verify the served build at
  http://127.0.0.1:5560 instead.

## Open work

Priority order. Last updated 2026-11-28.

1. **Waiting on Mario: pick improvements** (proposed 2026-11-28):
   - Re-show "Hard" cards later in the same session (right now Hard = 12h and the card leaves the deck).
   - ~~Fill the thin decks~~: done 2026-11-28 on branch `fill-decks` (+11 Python, +10 PHP, +13 Go).
   - Export/import progress + notes as JSON (localStorage is per device, so this is the only backup).
   - Search cards by keyword/tag.
   - TypeScript deck.
2. Possible next cards: Python (itertools, typing.Protocol, logging, pathlib), PHP (readonly
   classes 8.2, first-class callables `strlen(...)`, attributes), Go (iterators 1.23, embed, slog).
3. Content review leftovers (2026-11-28 fact-check fixed ~60 issues; these were judged optional):
   JS cards js-misc-03 is still a grab-bag snippet; Go snippets mix package-level and statement code.
4. No tests or lint. If the app grows, add Vitest for `calculateNext`/`getDueCards` first.
