import React, { useState, useMemo, useCallback } from 'react';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import CardStack from './CardStack.jsx';
import Quiz from './Quiz.jsx';
import Bookmarks from './Bookmarks.jsx';
import Notes from './Notes.jsx';
import Settings from './Settings.jsx';
import { useSpacedRepetition } from '../hooks/useSpacedRepetition.js';

import javascriptCards from '../data/javascript.json';
import pythonCards from '../data/python.json';
import phpCards from '../data/php.json';
import goCards from '../data/go.json';

const ALL_CARDS = {
  javascript: javascriptCards,
  python: pythonCards,
  php: phpCards,
  go: goCards,
};

export default function App() {
  const [mode, setMode] = useState('flashcard');
  const [language, setLanguage] = useState('javascript');
  const [activeCategory, setActiveCategory] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [notes, setNotes] = useState([]);

  const currentCards = ALL_CARDS[language] || [];
  // Flatten all cards for spaced repetition tracking
  const allCards = useMemo(
    () => Object.values(ALL_CARDS).flat(),
    []
  );

  const { rateCard, getCardState, getDueCards, getStats, resetAll } =
    useSpacedRepetition(allCards);

  const filteredCards = useMemo(() => {
    let cards = currentCards;
    if (activeCategory) {
      cards = cards.filter((c) => c.category === activeCategory);
    }
    return cards;
  }, [currentCards, activeCategory]);

  const stats = getStats();

  // Reset category when language changes
  const handleLanguageChange = useCallback((lang) => {
    setLanguage(lang);
    setActiveCategory(null);
  }, []);

  // Bookmark handlers
  const addBookmark = useCallback((bm) => {
    setBookmarks((prev) => [bm, ...prev]);
  }, []);

  const removeBookmark = useCallback((id) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  }, []);

  // Note handlers
  const addNote = useCallback((note) => {
    setNotes((prev) => [note, ...prev]);
  }, []);

  const removeNote = useCallback((id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const updateNote = useCallback((id, updates) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates } : n))
    );
  }, []);

  // Settings handlers
  const clearProgress = useCallback(() => {
    resetAll();
  }, [resetAll]);

  const clearBookmarks = useCallback(() => {
    setBookmarks([]);
  }, []);

  const clearNotes = useCallback(() => {
    setNotes([]);
  }, []);

  const showSidebar = mode === 'flashcard' || mode === 'quiz';

  return (
    <div className={`app-layout ${!showSidebar ? 'app-layout-full' : ''}`}>
      <div className="app-header">
        <Header
          mode={mode}
          onModeChange={setMode}
          language={language}
          onLanguageChange={handleLanguageChange}
          stats={stats}
        />
      </div>

      {showSidebar && (
        <Sidebar
          cards={currentCards}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          stats={stats}
        />
      )}

      <main className="main-content">
        {mode === 'flashcard' && (
          <CardStack
            cards={filteredCards}
            onRate={rateCard}
            getCardState={getCardState}
          />
        )}
        {mode === 'quiz' && <Quiz cards={filteredCards} />}
        {mode === 'bookmarks' && (
          <Bookmarks
            bookmarks={bookmarks}
            onAdd={addBookmark}
            onRemove={removeBookmark}
            language={language}
          />
        )}
        {mode === 'notes' && (
          <Notes
            notes={notes}
            onAdd={addNote}
            onRemove={removeNote}
            onUpdate={updateNote}
            language={language}
          />
        )}
        {mode === 'settings' && (
          <Settings
            onClearProgress={clearProgress}
            onClearBookmarks={clearBookmarks}
            onClearNotes={clearNotes}
            stats={stats}
          />
        )}
      </main>
    </div>
  );
}
