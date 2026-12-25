# Recall

A flashcard-style reference app for programming concepts. Built to make reviewing core language fundamentals feel good.

## Features

- **Flashcard Mode** — Flip cards to reveal explanations and syntax-highlighted code snippets
- **Quiz Mode** — Multiple choice with shuffled answers (keys 1–4 or A–D)
- **Spaced Repetition** — SM-2 algorithm with a **Due** deck (what's due now) and an **All** deck (browse everything)
- **Saved locally** — Progress, bookmarks, notes and your last language/mode persist in localStorage
- **Multi-Language** — JavaScript (55 cards), Python (26), PHP (19), Go (22) — with room to grow
- **Syntax Highlighting** — Accurate, beautiful code rendering via Highlight.js (Tokyo Night theme)
- **Bookmarks** — Save links to docs, articles, and tutorials with personal notes per language
- **Personal Notes** — Add your own study notes, observations, and things to rehearse
- **Settings** — Clear progress, bookmarks, or notes for specific content resets
- **Keyboard Navigation** — Space to flip, arrows to navigate, 1/2/3 to rate

## Getting Started

```bash
git clone https://github.com/webdevmario/recall.git
cd recall
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
recall/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── App.jsx          # Root — language state, mode routing
│   │   ├── Card.jsx         # Flashcard with flip animation + syntax highlighting
│   │   ├── CardStack.jsx    # Card navigation, rating, keyboard shortcuts
│   │   ├── Header.jsx       # Mode tabs, language selector, stats
│   │   ├── Sidebar.jsx      # Category nav, progress bar
│   │   ├── Quiz.jsx         # Multiple-choice quiz with scoring
│   │   ├── Bookmarks.jsx    # Save links/references with notes
│   │   ├── Notes.jsx        # Personal study notes (create, edit, delete)
│   │   └── Settings.jsx     # Data management and reset controls
│   ├── data/
│   │   ├── javascript.json  # 55 cards across 15 categories
│   │   ├── python.json      # 26 cards
│   │   ├── php.json         # 19 cards
│   │   └── go.json          # 22 cards
│   ├── hooks/
│   │   └── useSpacedRepetition.js  # SM-2 algorithm
│   ├── styles/
│   │   └── index.css        # Design system + all component styles
│   ├── utils/
│   │   └── helpers.js       # Shuffle, groupBy, formatting
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
└── README.md
```

## Adding New Cards

Cards live in `src/data/` as JSON files. Each card follows this shape:

```json
{
  "id": "js-closures-01",
  "language": "javascript",
  "category": "Functions",
  "topic": "Closures",
  "difficulty": "intermediate",
  "front": "What is a closure?",
  "explanation": "A closure is a function that retains access to...",
  "code": "function outer() {\n  let count = 0;\n  return () => ++count;\n}",
  "tags": ["scope", "functions", "closures"],
  "quiz": {
    "question": "What makes a closure special?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": 1
  }
}
```

**Tip:** You can use Claude to expand your card sets. Share your existing JSON and ask for more concepts in a specific category or difficulty level.

## Adding a New Language

1. Create `src/data/newlang.json` following the card structure above
2. In `src/components/App.jsx`, import the file and add it to `ALL_CARDS`
3. In `src/components/Header.jsx`, add the language to the `LANGUAGES` array
4. In `src/components/Card.jsx`, register the Highlight.js language
5. The sidebar, categories, and quiz will auto-populate from the data

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run validate` | Lint, formatting and tests |
| `npm run deploy` | Build and copy to `~/Sites/recall` with devkit's `deploy-static` (served on the Mac mini; see CLAUDE.md) |

## Tech Stack

- **React 19** — UI framework
- **Vite** — Build tool and dev server
- **Highlight.js** — Syntax highlighting (JS, Python, PHP, Go)
- **CSS Custom Properties** — Design tokens and theming

## Roadmap

- [x] Persist progress/bookmarks/notes to localStorage
- [ ] Add TypeScript card set
- [ ] Add Rust card set
- [ ] Search / filter cards by keyword or tag
- [ ] Import/export card data as JSON
- [ ] Dark/light theme toggle
- [x] Mobile-optimized layout
- [ ] Statistics dashboard with review charts

## License

MIT
