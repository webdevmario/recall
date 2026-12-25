import { describe, expect, it } from "vitest";
import go from "../src/data/go.json";
import javascript from "../src/data/javascript.json";
import php from "../src/data/php.json";
import python from "../src/data/python.json";

const decks = { javascript, python, php, go };
const all = Object.values(decks).flat();

describe("the card files", () => {
  it("give every card its own id, since progress is saved under it", () => {
    const ids = all.map((card) => card.id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  });

  it.each(Object.entries(decks))("%s cards are complete", (language, cards) => {
    for (const card of cards) {
      expect(card, card.id).toMatchObject({ language });
      for (const field of ["category", "topic", "front", "explanation", "code"])
        expect(card[field], `${card.id} ${field}`).toBeTruthy();
      expect(["beginner", "intermediate", "advanced"], card.id).toContain(card.difficulty);
      expect(new Set(card.quiz.options).size, `${card.id} options`).toBe(4);
      expect(card.quiz.options[card.quiz.answer], `${card.id} answer`).toBeTruthy();
    }
  });
});
