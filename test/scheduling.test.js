import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { calculateNext, INITIAL_STATE, useSpacedRepetition } from "../src/hooks/useSpacedRepetition.js";
import { formatInterval, getCategories, getCategoryCounts, shuffle } from "../src/utils/helpers.js";

const DAY = 24 * 60 * 60 * 1000;
const [HARD, GOOD, EASY] = [0, 1, 2];
const rate = (...ratings) =>
  ratings.reduce((state, rating) => calculateNext(state, rating, 0), INITIAL_STATE);

describe("when a card comes back", () => {
  it.each([
    ["Good once", [GOOD], 1],
    ["Good twice", [GOOD, GOOD], 3],
    ["Good three times", [GOOD, GOOD, GOOD], 7], // 3 days × 2.4
    ["Easy once", [EASY], 3],
    ["Easy twice", [EASY, EASY], 7],
    ["Easy three times", [EASY, EASY, EASY], 25], // 7 days × 2.7 × 1.3
    ["Hard", [HARD], 0.5],
    ["Hard after a run of Goods", [GOOD, GOOD, GOOD, HARD], 0.5],
    ["Good after a Hard", [GOOD, GOOD, HARD, GOOD], 1],
  ])("%s", (_name, ratings, days) => {
    const state = rate(...ratings);
    expect(state.interval).toBe(days);
    expect(state.nextReview).toBe(days * DAY);
  });

  it("keeps the ease between 1.3 and 3", () => {
    expect(rate(...Array(20).fill(HARD)).ease).toBe(1.3);
    expect(rate(...Array(20).fill(EASY)).ease).toBe(3);
  });

  it("doesn't change the card it was given", () => {
    calculateNext(INITIAL_STATE, GOOD);
    expect(INITIAL_STATE).toEqual({ ease: 2.5, interval: 0, nextReview: 0, reps: 0 });
  });
});

describe("the decks", () => {
  const cards = ["a", "b", "c", "d"].map((id) => ({ id }));
  const now = 100 * DAY;

  beforeEach(() => {
    localStorage.setItem(
      "recall:v1:progress",
      JSON.stringify({
        a: { ease: 1.4, interval: 0.5, nextReview: now - DAY, reps: 0 },
        c: { ease: 2.5, interval: 7, nextReview: now + DAY, reps: 2 },
        d: { ease: 2.5, interval: 1, nextReview: now - 2 * DAY, reps: 1 },
      }),
    );
  });

  it("put the most overdue first, then new cards, and leave out what isn't due", () => {
    const { result } = renderHook(() => useSpacedRepetition());
    expect(result.current.getDueCards(cards, now).map((card) => card.id)).toEqual(["d", "a", "b"]);
  });

  it("count each kind of card", () => {
    const { result } = renderHook(() => useSpacedRepetition());
    expect(result.current.getStats(cards, now)).toEqual({
      reviewed: 3,
      mastered: 1,
      struggling: 1,
      due: 3,
      total: 4,
    });
  });

  it("save a rating", () => {
    const { result } = renderHook(() => useSpacedRepetition());
    act(() => result.current.rateCard("b", GOOD));
    expect(JSON.parse(localStorage.getItem("recall:v1:progress")).b).toMatchObject({ interval: 1, reps: 1 });
  });
});

describe("small helpers", () => {
  it.each([
    [0.5, "< 1 day"],
    [1, "1 day"],
    [29, "29 days"],
    [30, "1 month"],
    [60, "2 months"],
    [365, "1 year"],
    [800, "2 years"],
  ])("%s days reads %s", (days, text) => expect(formatInterval(days)).toBe(text));

  it("shuffles a copy and loses nothing", () => {
    const list = [1, 2, 3, 4, 5];
    expect(shuffle(list).toSorted()).toEqual(list);
    expect(list).toEqual([1, 2, 3, 4, 5]);
  });

  it("lists categories in card order, with counts", () => {
    const cards = [{ category: "B" }, { category: "A" }, { category: "B" }];
    expect(getCategories(cards)).toEqual(["B", "A"]);
    expect(getCategoryCounts(cards)).toEqual({ B: 2, A: 1 });
  });
});
