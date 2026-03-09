import React, { useState, useEffect, useMemo } from 'react';
import { shuffle } from '../utils/helpers.js';

export default function Quiz({ cards }) {
  const quizCards = useMemo(
    () => shuffle(cards.filter((c) => c.quiz)),
    [cards]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // Reset quiz when cards change
  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setHasAnswered(false);
    setScore(0);
    setIsFinished(false);
  }, [cards]);

  if (quizCards.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">?</div>
        <div className="empty-state-text">No quiz questions available</div>
        <div className="empty-state-hint">
          Add quiz data to cards to enable quiz mode.
        </div>
      </div>
    );
  }

  if (isFinished) {
    const pct = Math.round((score / quizCards.length) * 100);
    return (
      <div className="quiz-container fade-in">
        <div className="quiz-question-card">
          <div className="quiz-results">
            <div className="quiz-results-score">{pct}%</div>
            <div className="quiz-results-label">
              {score} of {quizCards.length} correct
            </div>
            <button
              className="quiz-restart-btn"
              onClick={() => {
                setCurrentIndex(0);
                setSelectedOption(null);
                setHasAnswered(false);
                setScore(0);
                setIsFinished(false);
              }}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const card = quizCards[currentIndex];
  const quiz = card.quiz;
  const isCorrect = selectedOption === quiz.answer;
  const optionKeys = ['A', 'B', 'C', 'D'];

  function handleSelect(index) {
    if (hasAnswered) return;
    setSelectedOption(index);
    setHasAnswered(true);
    if (index === quiz.answer) {
      setScore((s) => s + 1);
    }
  }

  function handleNext() {
    if (currentIndex < quizCards.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setHasAnswered(false);
    } else {
      setIsFinished(true);
    }
  }

  // Keyboard shortcuts
  function handleKeyDown(e) {
    if (!hasAnswered) {
      if (e.key === '1' || e.key === 'a') handleSelect(0);
      if (e.key === '2' || e.key === 'b') handleSelect(1);
      if (e.key === '3' || e.key === 'c') handleSelect(2);
      if (e.key === '4' || e.key === 'd') handleSelect(3);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleNext();
    }
  }

  return (
    <div
      className="quiz-container fade-in"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className="card-progress-row">
        <div className="card-counter">
          Question <span>{currentIndex + 1}</span> / {quizCards.length}
        </div>
        <span className={`difficulty-badge ${card.difficulty}`}>
          {card.difficulty}
        </span>
      </div>

      <div className="quiz-question-card">
        <div className="quiz-question-num">
          {card.category} — {card.topic}
        </div>
        <div className="quiz-question-text">{quiz.question}</div>

        <div className="quiz-options">
          {quiz.options.map((option, idx) => {
            let className = 'quiz-option';
            if (hasAnswered) className += ' quiz-option-disabled';
            if (hasAnswered && idx === quiz.answer) className += ' correct';
            if (hasAnswered && idx === selectedOption && !isCorrect)
              className += ' incorrect';
            if (!hasAnswered && idx === selectedOption) className += ' selected';

            return (
              <div
                key={idx}
                className={className}
                onClick={() => handleSelect(idx)}
              >
                <span className="quiz-option-key">{optionKeys[idx]}</span>
                <span>{option}</span>
              </div>
            );
          })}
        </div>

        {hasAnswered && (
          <div
            className={`quiz-feedback ${
              isCorrect ? 'correct-feedback' : 'incorrect-feedback'
            } slide-up`}
          >
            <strong>{isCorrect ? 'Correct!' : 'Not quite.'}</strong>{' '}
            {card.explanation}
          </div>
        )}
      </div>

      {hasAnswered && (
        <div className="quiz-nav slide-up">
          <button className="quiz-next-btn" onClick={handleNext}>
            {currentIndex < quizCards.length - 1 ? 'Next Question →' : 'See Results'}
          </button>
        </div>
      )}
    </div>
  );
}
