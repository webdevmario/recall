import React, { useState, useRef, useEffect } from 'react';

export default function Settings({ onClearProgress, onClearBookmarks, onClearNotes, totalCards, reviewedCards }) {
  const [confirmAction, setConfirmAction] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  function handleAction(action) {
    if (confirmAction === action) {
      // Execute
      switch (action) {
        case 'progress':
          onClearProgress();
          break;
        case 'bookmarks':
          onClearBookmarks();
          break;
        case 'notes':
          onClearNotes();
          break;
        case 'all':
          onClearProgress();
          onClearBookmarks();
          onClearNotes();
          break;
      }
      clearTimeout(timer.current);
      setConfirmAction(null);
    } else {
      setConfirmAction(action);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setConfirmAction(null), 4000);
    }
  }

  return (
    <div className="settings-container fade-in">
      <h2 className="section-title">Settings</h2>

      <div className="settings-section">
        <div className="settings-section-title">Data Management</div>
        <p className="settings-description">
          Progress, bookmarks and notes are saved in this browser (localStorage), so each
          device keeps its own copy. These actions cannot be undone.
        </p>

        <div className="settings-actions">
          <div className="settings-action-row">
            <div className="settings-action-info">
              <div className="settings-action-name">Clear Spaced Repetition Progress</div>
              <div className="settings-action-desc">
                Reset all card ratings, intervals, and review schedules. Cards will appear as unreviewed.{' '}
                {reviewedCards} of {totalCards} cards have review history.
              </div>
            </div>
            <button
              className={`settings-btn ${confirmAction === 'progress' ? 'settings-btn-confirm' : 'settings-btn-danger'}`}
              onClick={() => handleAction('progress')}
            >
              {confirmAction === 'progress' ? 'Click again to confirm' : 'Clear Progress'}
            </button>
          </div>

          <div className="settings-action-row">
            <div className="settings-action-info">
              <div className="settings-action-name">Clear All Bookmarks</div>
              <div className="settings-action-desc">
                Remove all saved bookmarks and references across all languages.
              </div>
            </div>
            <button
              className={`settings-btn ${confirmAction === 'bookmarks' ? 'settings-btn-confirm' : 'settings-btn-danger'}`}
              onClick={() => handleAction('bookmarks')}
            >
              {confirmAction === 'bookmarks' ? 'Click again to confirm' : 'Clear Bookmarks'}
            </button>
          </div>

          <div className="settings-action-row">
            <div className="settings-action-info">
              <div className="settings-action-name">Clear All Notes</div>
              <div className="settings-action-desc">
                Remove all personal notes across all languages.
              </div>
            </div>
            <button
              className={`settings-btn ${confirmAction === 'notes' ? 'settings-btn-confirm' : 'settings-btn-danger'}`}
              onClick={() => handleAction('notes')}
            >
              {confirmAction === 'notes' ? 'Click again to confirm' : 'Clear Notes'}
            </button>
          </div>

          <div className="settings-action-row settings-action-row-heavy">
            <div className="settings-action-info">
              <div className="settings-action-name">Reset Everything</div>
              <div className="settings-action-desc">
                Clear all progress, bookmarks, and notes. Start completely fresh.
              </div>
            </div>
            <button
              className={`settings-btn ${confirmAction === 'all' ? 'settings-btn-confirm' : 'settings-btn-danger-heavy'}`}
              onClick={() => handleAction('all')}
            >
              {confirmAction === 'all' ? 'Click again to confirm' : 'Reset All Data'}
            </button>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">About Recall</div>
        <p className="settings-description">
          A flashcard-style reference app for programming concepts.
          Built to make reviewing core language fundamentals feel good.
        </p>
        <div className="settings-info-grid">
          <div className="settings-info-item">
            <span className="settings-info-label">Version</span>
            <span className="settings-info-value">1.1.0</span>
          </div>
          <div className="settings-info-item">
            <span className="settings-info-label">Languages</span>
            <span className="settings-info-value">JavaScript, Python, PHP, Go</span>
          </div>
          <div className="settings-info-item">
            <span className="settings-info-label">Total Cards</span>
            <span className="settings-info-value">{totalCards}</span>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Adding Content</div>
        <p className="settings-description">
          To add new flashcards, edit the JSON files in <code className="inline-code">src/data/</code>.
          Each language has its own file (e.g., <code className="inline-code">javascript.json</code>).
          Follow the existing card structure — the app will pick up new cards automatically.
        </p>
        <p className="settings-description" style={{ marginTop: '8px' }}>
          Tip: You can use Claude to generate new card data. Share your current JSON and ask for more concepts to add.
        </p>
      </div>
    </div>
  );
}
