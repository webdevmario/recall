import React from 'react';

const MODES = [
  { id: 'flashcard', label: 'Flashcards' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'bookmarks', label: 'Bookmarks' },
  { id: 'notes', label: 'Notes' },
  { id: 'settings', label: 'Settings' },
];

const LANGUAGES = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'python', label: 'Python' },
  { id: 'php', label: 'PHP' },
  { id: 'go', label: 'Go' },
];

export default function Header({ mode, onModeChange, language, onLanguageChange, stats }) {
  return (
    <header className="header">
      <div className="header-brand">
        <div className="header-logo">{'<Recall />'}</div>
        <select
          className="language-select"
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
        >
          {LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      <div className="header-modes">
        {MODES.map((m) => (
          <button
            key={m.id}
            className={`mode-btn ${mode === m.id ? 'active' : ''}`}
            onClick={() => onModeChange(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="header-stats">
        <div className="stat-pill">
          Reviewed <span className="stat-value">{stats.reviewed}</span>
        </div>
        <div className="stat-pill">
          Mastered <span className="stat-value">{stats.mastered}</span>
        </div>
      </div>
    </header>
  );
}
