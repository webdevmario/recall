import { useState, useCallback } from 'react';

/**
 * Simplified SM-2 spaced repetition algorithm.
 *
 * Each card tracks:
 *   - ease:       Easiness factor (min 1.3, starts at 2.5)
 *   - interval:   Days until next review
 *   - nextReview: Timestamp for next scheduled review
 *   - reps:       Number of successful consecutive reviews
 *
 * Ratings:
 *   0 = Hard  → reset interval, decrease ease
 *   1 = Good  → standard interval growth
 *   2 = Easy  → accelerated interval growth
 */

const INITIAL_STATE = {
  ease: 2.5,
  interval: 0,
  nextReview: 0,
  reps: 0,
};

function calculateNext(cardState, rating) {
  const state = { ...cardState };

  if (rating === 0) {
    // Hard — reset progress
    state.reps = 0;
    state.interval = 0.5; // Review in 12 hours
    state.ease = Math.max(1.3, state.ease - 0.2);
  } else if (rating === 1) {
    // Good — standard progression
    state.reps += 1;
    if (state.reps === 1) {
      state.interval = 1;
    } else if (state.reps === 2) {
      state.interval = 3;
    } else {
      state.interval = Math.round(state.interval * state.ease);
    }
    state.ease = Math.max(1.3, state.ease - 0.05);
  } else {
    // Easy — accelerated progression
    state.reps += 1;
    if (state.reps === 1) {
      state.interval = 3;
    } else if (state.reps === 2) {
      state.interval = 7;
    } else {
      state.interval = Math.round(state.interval * state.ease * 1.3);
    }
    state.ease = Math.min(3.0, state.ease + 0.1);
  }

  state.nextReview = Date.now() + state.interval * 24 * 60 * 60 * 1000;
  return state;
}

export function useSpacedRepetition(cards) {
  const [cardStates, setCardStates] = useState(() => {
    const initial = {};
    cards.forEach((card) => {
      initial[card.id] = { ...INITIAL_STATE };
    });
    return initial;
  });

  const rateCard = useCallback((cardId, rating) => {
    setCardStates((prev) => {
      const current = prev[cardId] || { ...INITIAL_STATE };
      const next = calculateNext(current, rating);
      return { ...prev, [cardId]: next };
    });
  }, []);

  const getCardState = useCallback(
    (cardId) => cardStates[cardId] || { ...INITIAL_STATE },
    [cardStates]
  );

  /**
   * Get cards due for review, sorted by urgency.
   * Cards that have never been reviewed come first.
   */
  const getDueCards = useCallback(
    (allCards) => {
      const now = Date.now();
      return allCards
        .filter((card) => {
          const state = cardStates[card.id];
          if (!state || state.nextReview === 0) return true; // Never reviewed
          return state.nextReview <= now;
        })
        .sort((a, b) => {
          const stateA = cardStates[a.id] || INITIAL_STATE;
          const stateB = cardStates[b.id] || INITIAL_STATE;
          return stateA.nextReview - stateB.nextReview;
        });
    },
    [cardStates]
  );

  const getStats = useCallback(() => {
    const states = Object.values(cardStates);
    const reviewed = states.filter((s) => s.reps > 0).length;
    const mastered = states.filter((s) => s.interval >= 7).length;
    const struggling = states.filter(
      (s) => s.reps > 0 && s.ease <= 1.5
    ).length;
    return { reviewed, mastered, struggling, total: states.length };
  }, [cardStates]);

  const resetAll = useCallback(() => {
    const fresh = {};
    cards.forEach((card) => {
      fresh[card.id] = { ...INITIAL_STATE };
    });
    setCardStates(fresh);
  }, [cards]);

  return { rateCard, getCardState, getDueCards, getStats, resetAll };
}
