import React, { useState, useEffect, useCallback } from 'react';
import Card from './Card.jsx';
import { formatInterval } from '../utils/helpers.js';
import { calculateNext } from '../hooks/useSpacedRepetition.js';

const RATINGS = [
  { value: 0, key: '1', label: 'Hard', className: 'hard' },
  { value: 1, key: '2', label: 'Good', className: 'good' },
  { value: 2, key: '3', label: 'Easy', className: 'easy' },
];

/**
 * Flashcard deck. Remounted (via `key` in App) whenever language, category or
 * deck mode changes, so index/flip state start fresh.
 *
 * deck === 'due': rated cards drop out of `cards`, so the index stays put and
 *                 the next due card slides into place.
 * deck === 'all': the list is fixed; rating advances to the next card.
 */
export default function CardStack({
  cards,
  deck,
  onDeckChange,
  dueCount,
  totalCount,
  onRate,
  getCardState,
}) {
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentIndex = Math.min(index, Math.max(cards.length - 1, 0));
  const currentCard = cards[currentIndex];

  useEffect(() => {
    setIsFlipped(false);
  }, [currentCard?.id]);

  const goNext = useCallback(() => {
    setIndex((i) => Math.min(i + 1, cards.length - 1));
  }, [cards.length]);

  const goPrev = useCallback(() => {
    setIndex((i) => Math.max(Math.min(i, cards.length - 1) - 1, 0));
  }, [cards.length]);

  const handleRate = useCallback(
    (rating) => {
      if (!currentCard) return;
      onRate(currentCard.id, rating);
      if (deck === 'all') goNext();
      else setIsFlipped(false);
    },
    [currentCard, onRate, goNext, deck]
  );

  useEffect(() => {
    function handleKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!currentCard) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight' || e.key === 'l') {
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'h') {
        goPrev();
      } else if (isFlipped) {
        const r = RATINGS.find((x) => x.key === e.key);
        if (r) handleRate(r.value);
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev, handleRate, isFlipped, currentCard]);

  const deckToggle = (
    <div className="deck-toggle" role="group" aria-label="Deck">
      <button
        className={`deck-toggle-btn ${deck === 'due' ? 'active' : ''}`}
        onClick={() => onDeckChange('due')}
      >
        Due <span className="deck-toggle-count">{dueCount}</span>
      </button>
      <button
        className={`deck-toggle-btn ${deck === 'all' ? 'active' : ''}`}
        onClick={() => onDeckChange('all')}
      >
        All <span className="deck-toggle-count">{totalCount}</span>
      </button>
    </div>
  );

  if (!currentCard) {
    return (
      <div className="card-stack fade-in">
        <div className="card-progress-row">{deckToggle}</div>
        <div className="empty-state">
          <div className="empty-state-icon">✓</div>
          <div className="empty-state-text">All caught up!</div>
          <div className="empty-state-hint">
            No cards due right now. Switch to <strong>All</strong> to browse anyway.
          </div>
        </div>
      </div>
    );
  }

  const cardState = getCardState(currentCard.id);
  const preview = (rating) => formatInterval(calculateNext(cardState, rating).interval);

  return (
    <div className="card-stack fade-in">
      <div className="card-progress-row">
        {deckToggle}
        <div className="card-progress-meta">
          <div className="card-counter">
            {deck === 'due' ? (
              <>
                <span>{cards.length}</span> left
              </>
            ) : (
              <>
                <span>{currentIndex + 1}</span> / {cards.length}
              </>
            )}
          </div>
          <span className={`difficulty-badge ${currentCard.difficulty}`}>
            {currentCard.difficulty}
          </span>
        </div>
      </div>

      <Card
        card={currentCard}
        isFlipped={isFlipped}
        onFlip={() => setIsFlipped((f) => !f)}
      />

      {isFlipped ? (
        <div className="rating-buttons slide-up">
          {RATINGS.map((r) => (
            <button
              key={r.value}
              className={`rating-btn ${r.className}`}
              onClick={() => handleRate(r.value)}
            >
              <span className="rating-label">{r.label}</span>
              <span className="rating-interval">{preview(r.value)}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="card-nav">
          <button className="card-nav-btn" onClick={goPrev} disabled={currentIndex === 0}>
            ← <span className="nav-label">Previous</span>
          </button>
          <button className="card-nav-btn card-nav-primary" onClick={() => setIsFlipped(true)}>
            Reveal Answer
          </button>
          <button
            className="card-nav-btn"
            onClick={goNext}
            disabled={currentIndex === cards.length - 1}
          >
            <span className="nav-label">Next</span> →
          </button>
        </div>
      )}
    </div>
  );
}
