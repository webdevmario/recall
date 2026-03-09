import React, { useState, useEffect, useCallback } from 'react';
import Card from './Card.jsx';
import { formatInterval } from '../utils/helpers.js';

export default function CardStack({ cards, onRate, getCardState }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentCard = cards[currentIndex];

  // Reset flip state when card changes
  useEffect(() => {
    setIsFlipped(false);
  }, [currentIndex]);

  // Reset index if cards change (e.g., category switch)
  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [cards]);

  const goNext = useCallback(() => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, cards.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  const handleRate = useCallback(
    (rating) => {
      onRate(currentCard.id, rating);
      goNext();
    },
    [currentCard, onRate, goNext]
  );

  // Keyboard navigation
  useEffect(() => {
    function handleKey(e) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight' || e.key === 'l') {
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'h') {
        goPrev();
      } else if (isFlipped) {
        if (e.key === '1') handleRate(0);
        if (e.key === '2') handleRate(1);
        if (e.key === '3') handleRate(2);
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev, handleRate, isFlipped]);

  if (!currentCard) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">✓</div>
        <div className="empty-state-text">All caught up!</div>
        <div className="empty-state-hint">No cards due for review right now.</div>
      </div>
    );
  }

  const cardState = getCardState(currentCard.id);
  const nextInterval = {
    hard: formatInterval(0.5),
    good: cardState.reps === 0 ? formatInterval(1) : formatInterval(Math.round((cardState.interval || 1) * cardState.ease)),
    easy: cardState.reps === 0 ? formatInterval(3) : formatInterval(Math.round((cardState.interval || 1) * cardState.ease * 1.3)),
  };

  return (
    <div className="card-stack fade-in">
      {/* Progress Row */}
      <div className="card-progress-row">
        <div className="card-counter">
          <span>{currentIndex + 1}</span> / {cards.length}
        </div>
        <span className={`difficulty-badge ${currentCard.difficulty}`}>
          {currentCard.difficulty}
        </span>
      </div>

      {/* Card */}
      <Card
        card={currentCard}
        isFlipped={isFlipped}
        onFlip={() => setIsFlipped((f) => !f)}
      />

      {/* Navigation / Rating */}
      {isFlipped ? (
        <div className="rating-buttons slide-up">
          <button className="rating-btn hard" onClick={() => handleRate(0)}>
            <span className="rating-label">Hard</span>
            <span className="rating-interval">{nextInterval.hard}</span>
          </button>
          <button className="rating-btn good" onClick={() => handleRate(1)}>
            <span className="rating-label">Good</span>
            <span className="rating-interval">{nextInterval.good}</span>
          </button>
          <button className="rating-btn easy" onClick={() => handleRate(2)}>
            <span className="rating-label">Easy</span>
            <span className="rating-interval">{nextInterval.easy}</span>
          </button>
        </div>
      ) : (
        <div className="card-nav">
          <button
            className="card-nav-btn"
            onClick={goPrev}
            disabled={currentIndex === 0}
          >
            ← Previous
          </button>
          <button
            className="card-nav-btn"
            onClick={() => setIsFlipped(true)}
          >
            Reveal Answer
          </button>
          <button
            className="card-nav-btn"
            onClick={goNext}
            disabled={currentIndex === cards.length - 1}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
