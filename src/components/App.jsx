import React, { useMemo, useCallback } from "react";
import Header from "./Header.jsx";
import Sidebar from "./Sidebar.jsx";
import CardStack from "./CardStack.jsx";
import Quiz from "./Quiz.jsx";
import Bookmarks from "./Bookmarks.jsx";
import Notes from "./Notes.jsx";
import Settings from "./Settings.jsx";
import { useSpacedRepetition } from "../hooks/useSpacedRepetition.js";
import { useLocalStorage, useSaveFailed } from "../hooks/useLocalStorage.js";
import { getCategories, getCategoryCounts } from "../utils/helpers.js";

import javascriptCards from "../data/javascript.json";
import pythonCards from "../data/python.json";
import phpCards from "../data/php.json";
import goCards from "../data/go.json";

const ALL_CARDS = {
  javascript: javascriptCards,
  python: pythonCards,
  php: phpCards,
  go: goCards,
};

const MODES = ["flashcard", "quiz", "bookmarks", "notes", "settings"];

export default function App() {
  const saveFailed = useSaveFailed();
  const [prefs, setPrefs] = useLocalStorage("prefs", {});
  const mode = MODES.includes(prefs.mode) ? prefs.mode : "flashcard";
  const language = ALL_CARDS[prefs.language] ? prefs.language : "javascript";
  const deck = prefs.deck === "all" ? "all" : "due";
  const currentCards = ALL_CARDS[language];
  const activeCategory = getCategories(currentCards).includes(prefs.category) ? prefs.category : null;

  const setPref = useCallback((key, value) => setPrefs((p) => ({ ...p, [key]: value })), [setPrefs]);

  const [bookmarks, setBookmarks] = useLocalStorage("bookmarks", []);
  const [notes, setNotes] = useLocalStorage("notes", []);

  const { cardStates, rateCard, getCardState, getDueCards, getStats, resetAll } = useSpacedRepetition();

  const categoryCards = useMemo(
    () => (activeCategory ? currentCards.filter((c) => c.category === activeCategory) : currentCards),
    [currentCards, activeCategory],
  );

  // In "due" mode the deck shrinks as cards are rated, so it depends on cardStates.
  const deckCards = useMemo(
    () => (deck === "due" ? getDueCards(categoryCards) : categoryCards),
    [deck, categoryCards, getDueCards],
  );

  const stats = getStats(currentCards);
  const categoryStats = getStats(categoryCards);
  const totalTracked = Object.keys(cardStates).length;

  const handleLanguageChange = useCallback(
    (lang) => setPrefs((p) => ({ ...p, language: lang, category: null })),
    [setPrefs],
  );

  const addBookmark = useCallback((bm) => setBookmarks((prev) => [bm, ...prev]), [setBookmarks]);
  const removeBookmark = useCallback(
    (id) => setBookmarks((prev) => prev.filter((b) => b.id !== id)),
    [setBookmarks],
  );

  const addNote = useCallback((note) => setNotes((prev) => [note, ...prev]), [setNotes]);
  const removeNote = useCallback((id) => setNotes((prev) => prev.filter((n) => n.id !== id)), [setNotes]);
  const updateNote = useCallback(
    (id, updates) => setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...updates } : n))),
    [setNotes],
  );

  const showSidebar = mode === "flashcard" || mode === "quiz";
  const categories = getCategories(currentCards);
  const counts = getCategoryCounts(currentCards);

  return (
    <div className={`app-layout ${!showSidebar ? "app-layout-full" : ""}`}>
      <div className="app-header">
        <Header
          mode={mode}
          onModeChange={(m) => setPref("mode", m)}
          language={language}
          onLanguageChange={handleLanguageChange}
          stats={stats}
        />
      </div>

      {showSidebar && (
        <Sidebar
          categories={categories}
          counts={counts}
          total={currentCards.length}
          activeCategory={activeCategory}
          onCategoryChange={(c) => setPref("category", c)}
          stats={stats}
        />
      )}

      <main className="main-content">
        {saveFailed && (
          <p className="save-warning" role="alert">
            Recall can't save in this browser right now. Changes will be gone when you close the page.
          </p>
        )}
        {showSidebar && (
          <div className="mobile-filter">
            <select
              className="language-select mobile-category-select"
              value={activeCategory || ""}
              onChange={(e) => setPref("category", e.target.value || null)}
              aria-label="Category"
            >
              <option value="">All categories ({currentCards.length})</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c} ({counts[c]})
                </option>
              ))}
            </select>
          </div>
        )}
        {mode === "flashcard" && (
          <CardStack
            key={`${language}|${activeCategory}|${deck}`}
            cards={deckCards}
            deck={deck}
            onDeckChange={(d) => setPref("deck", d)}
            dueCount={categoryStats.due}
            totalCount={categoryCards.length}
            onRate={rateCard}
            getCardState={getCardState}
          />
        )}
        {mode === "quiz" && <Quiz key={`${language}|${activeCategory}`} cards={categoryCards} />}
        {mode === "bookmarks" && (
          <Bookmarks
            bookmarks={bookmarks}
            onAdd={addBookmark}
            onRemove={removeBookmark}
            language={language}
          />
        )}
        {mode === "notes" && (
          <Notes
            notes={notes}
            onAdd={addNote}
            onRemove={removeNote}
            onUpdate={updateNote}
            language={language}
          />
        )}
        {mode === "settings" && (
          <Settings
            onClearProgress={resetAll}
            onClearBookmarks={() => setBookmarks([])}
            onClearNotes={() => setNotes([])}
            totalCards={Object.values(ALL_CARDS).flat().length}
            reviewedCards={totalTracked}
          />
        )}
      </main>
    </div>
  );
}
