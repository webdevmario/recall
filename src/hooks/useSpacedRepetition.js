import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage.js';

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
 *
 * Only cards that have been rated are stored (keyed by card id) and the map is
 * persisted to localStorage, so progress survives reloads.
 */

export const INITIAL_STATE = Object.freeze({
  ease: 2.5,
  interval: 0,
  nextReview: 0,
  reps: 0,
});

const DAY_MS = 24 * 60 * 60 * 1000;

export function calculateNext(cardState, rating, now = Date.now()) {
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

  state.nextReview = now + state.interval * DAY_MS;
  return state;
}

export function useSpacedRepetition() {
  const [cardStates, setCardStates] = useLocalStorage('progress', {});

  const rateCard = useCallback(
    (cardId, rating) => {
      setCardStates((prev) => {
        const current = prev[cardId] || INITIAL_STATE;
        return { ...prev, [cardId]: calculateNext(current, rating) };
      });
    },
    [setCardStates]
  );

  const getCardState = useCallback(
    (cardId) => cardStates[cardId] || INITIAL_STATE,
    [cardStates]
  );

  /**
   * Cards due for review: never-seen cards keep their deck order and come
   * after overdue cards, which are sorted most-overdue first.
   */
  const getDueCards = useCallback(
    (cards, now = Date.now()) => {
      const overdue = [];
      const fresh = [];
      for (const card of cards) {
        const state = cardStates[card.id];
        if (!state) fresh.push(card);
        else if (state.nextReview <= now) overdue.push(card);
      }
      overdue.sort((a, b) => cardStates[a.id].nextReview - cardStates[b.id].nextReview);
      return [...overdue, ...fresh];
    },
    [cardStates]
  );

  /** Stats for the given set of cards (e.g. the current language). */
  const getStats = useCallback(
    (cards, now = Date.now()) => {
      let reviewed = 0;
      let mastered = 0;
      let struggling = 0;
      let due = 0;
      for (const card of cards) {
        const s = cardStates[card.id];
        if (!s) {
          due += 1;
          continue;
        }
        if (s.nextReview <= now) due += 1;
        if (s.reps > 0 || s.interval > 0) reviewed += 1;
        if (s.interval >= 7) mastered += 1;
        if (s.ease <= 1.5) struggling += 1;
      }
      return { reviewed, mastered, struggling, due, total: cards.length };
    },
    [cardStates]
  );

  const resetAll = useCallback(() => setCardStates({}), [setCardStates]);

  return { cardStates, rateCard, getCardState, getDueCards, getStats, resetAll };
}
