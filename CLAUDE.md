# Recall

Flashcard app for programming concepts (JavaScript 55 cards, Python 26, PHP 19, Go 22) with SM-2
spaced repetition, a quiz mode, bookmarks and notes. Plain JavaScript, React 19 + Vite, no backend.

**This repo is public.** No hostnames or personal notes in code, commits, PRs or this file.

## Run and deploy

- Dev: `npm run dev` (port 5173).
- Hosted on the Mac mini, port 8449 (tailnet only; the full address is on its Springboard tile).
  - Deploys and the LaunchAgent use devkit (`~/Documents/development/projects/devkit`, private; its tools
    are on PATH in `~/.local/bin`). Moved onto it 2026-12-07.
  - `npm run deploy` builds and runs `deploy-static recall`, which copies `dist/` to `~/Sites/recall/`
    and prints the bundle name. Hard-reload after; compare that bundle name (`assets/index-<hash>.js`)
    with `curl -s http://127.0.0.1:5560/`.
  - LaunchAgent `com.webdevmario.recall` (template in `scripts/launchd/`) runs devkit's `serve-spa` on
    127.0.0.1:5560 for `~/Sites/recall`. Install or reinstall after changing the template:
    `install-agent com.webdevmario.recall`.
  - `tailscale serve --bg --https=8449 http://127.0.0.1:5560` adds HTTPS on the tailnet.
  - Logs: `~/Library/Logs/recall/serve.log`.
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

## Code standards

Rules: `~/Documents/claude/projects/code-standards/core.md`. `npm run format` writes the shared Prettier formatting (110
characters). `npm run validate` runs lint (Oxlint, shared rules), formatting and the tests; it passes before every commit, and
GitHub runs it plus the build on every PR.

Tests are in `test/`: when a card comes back, the decks, every card file (own id, four different quiz options, a right answer)
and the page itself.

## Gotchas

- Everything saved goes through `useLocalStorage`: it follows other open tabs, warns at the top of the page when saving fails,
  and sets unreadable data aside under `<key>:unreadable` instead of saving over it. Don't call `localStorage` directly.
- Shortcuts on `window` start with `keyIsTaken` (`src/utils/keys.js`), or Enter on a button reached with Tab also flips the card.

- New Python cards were run on Python 3.12 (`uv python find 3.12`) and the new Go cards
  compile and pass `go vet` as written. PHP isn't installed on the Mac mini, so PHP cards are
  checked against the docs only.
- Older Go and some JS snippets are fragments (bare expressions with `// result` comments), not
  compilable programs. That's intentional for a reference card, but anything claiming to run should.
- The built-in browser pane blocks sub-resources from the tailnet host; verify the served build at
  http://127.0.0.1:5560 instead.

## Open work

Priority order. As of 2026-12-24.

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

Code standards are done ([PR #5](https://github.com/webdevmario/recall/pull/5), 2026-12-24): formatting, lint, checks on
GitHub, a message when saving fails or the page breaks, and the first tests. Dependencies are up to date (2026-12-24).
