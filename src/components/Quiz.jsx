import React, { useState, useEffect, useCallback } from 'react';
import { shuffle } from '../utils/helpers.js';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

/**
 * Build a shuffled round. Options are shuffled per question too: in the card
 * data the correct answer is almost always B or C and never D.
 */
function buildRound(cards) {
  return shuffle(cards.filter((c) => c.quiz)).map((card) => {
    const order = shuffle(card.quiz.options.map((_, i) => i));
    return {
      card,
      options: order.map((i) => card.quiz.options[i]),
      answer: order.indexOf(card.quiz.answer),
    };
  });
}

/** Remounted by App (via `key`) when language or category changes. */
export default function Quiz({ cards }) {
  const [round, setRound] = useState(() => buildRound(cards));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const hasAnswered = selectedOption !== null;
  const item = round[currentIndex];

  const restart = useCallback(() => {
    setRound(buildRound(cards));
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setIsFinished(false);
  }, [cards]);

  const handleSelect = useCallback(
    (index) => {
      if (hasAnswered || !item || index >= item.options.length) return;
      setSelectedOption(index);
      if (index === item.answer) setScore((s) => s + 1);
    },
    [hasAnswered, item]
  );

  const handleNext = useCallback(() => {
    if (currentIndex < round.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setIsFinished(true);
    }
  }, [currentIndex, round.length]);

  useEffect(() => {
    function handleKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (isFinished) {
        if (e.key === 'Enter') restart();
        return;
      }
      if (!hasAnswered) {
        const k = e.key.toLowerCase();
        const idx = ['1', '2', '3', '4'].indexOf(k) !== -1 ? Number(k) - 1 : ['a', 'b', 'c', 'd'].indexOf(k);
        if (idx !== -1) handleSelect(idx);
      } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [hasAnswered, isFinished, handleSelect, handleNext, restart]);

  if (round.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">?</div>
        <div className="empty-state-text">No quiz questions available</div>
        <div className="empty-state-hint">Add quiz data to cards to enable quiz mode.</div>
      </div>
    );
  }

  if (isFinished) {
    const pct = Math.round((score / round.length) * 100);
    return (
      <div className="quiz-container fade-in">
        <div className="quiz-question-card">
          <div className="quiz-results">
            <div className="quiz-results-score">{pct}%</div>
            <div className="quiz-results-label">
              {score} of {round.length} correct
            </div>
            <button className="quiz-restart-btn" onClick={restart}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { card, options, answer } = item;
  const isCorrect = selectedOption === answer;

  return (
    <div className="quiz-container fade-in">
      <div className="card-progress-row">
        <div className="card-counter">
          Question <span>{currentIndex + 1}</span> / {round.length}
        </div>
        <span className={`difficulty-badge ${card.difficulty}`}>{card.difficulty}</span>
      </div>

      <div className="quiz-question-card">
        <div className="quiz-question-num">
          {card.category} — {card.topic}
        </div>
        <div className="quiz-question-text">{card.quiz.question}</div>

        <div className="quiz-options">
          {options.map((option, idx) => {
            let className = 'quiz-option';
            if (hasAnswered) className += ' quiz-option-disabled';
            if (hasAnswered && idx === answer) className += ' correct';
            if (hasAnswered && idx === selectedOption && !isCorrect) className += ' incorrect';

            return (
              <button
                type="button"
                key={idx}
                className={className}
                onClick={() => handleSelect(idx)}
                disabled={hasAnswered}
              >
                <span className="quiz-option-key">{OPTION_KEYS[idx]}</span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div
            className={`quiz-feedback ${isCorrect ? 'correct-feedback' : 'incorrect-feedback'} slide-up`}
          >
            <strong>{isCorrect ? 'Correct!' : 'Not quite.'}</strong> {card.explanation}
          </div>
        )}
      </div>

      {hasAnswered && (
        <div className="quiz-nav slide-up">
          <button className="quiz-next-btn" onClick={handleNext}>
            {currentIndex < round.length - 1 ? 'Next Question →' : 'See Results'}
          </button>
        </div>
      )}
    </div>
  );
}
