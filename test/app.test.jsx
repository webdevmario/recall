import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/components/App.jsx";
import ErrorScreen from "../src/components/ErrorScreen.jsx";
import cards from "../src/data/javascript.json";

const KEY = "recall:v1:";
const saved = (key) => JSON.parse(localStorage.getItem(KEY + key));
const button = (name) => screen.getByRole("button", { name });
const topic = () => document.querySelector(".card-front-topic").textContent;

let user;
const open = (stored = {}) => {
  for (const [key, value] of Object.entries(stored)) localStorage.setItem(KEY + key, JSON.stringify(value));
  user = userEvent.setup();
  return render(<App />);
};

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("flashcards", () => {
  it("rates a card and moves on, and remembers it after a reload", async () => {
    open();
    expect(topic()).toBe(cards[0].topic);
    await user.click(button("Reveal Answer"));
    await user.click(button(/^Good/));
    expect(topic()).toBe(cards[1].topic);
    expect(saved("progress")[cards[0].id].reps).toBe(1);
    cleanup();
    open();
    expect(topic()).toBe(cards[1].topic);
  });

  it("works from the keyboard: Space flips, 1 to 3 rate only once flipped", async () => {
    open();
    await user.keyboard("2");
    expect(saved("progress")).toEqual({});
    await user.keyboard(" ");
    await user.keyboard("3");
    expect(saved("progress")[cards[0].id].interval).toBe(3);
    await user.keyboard("{ArrowRight}");
    expect(topic()).toBe(cards[2].topic);
  });

  it("filters by category from the sidebar, with Tab and Enter too", async () => {
    open();
    const sidebar = within(document.querySelector(".sidebar"));
    const other = cards.find((card) => card.category !== cards[0].category).category;
    const item = sidebar.getByRole("button", { name: new RegExp(`^${other}`) });
    vi.spyOn(item, "matches").mockReturnValue(true); // jsdom has no :focus-visible
    item.focus();
    await user.keyboard("{Enter}");
    expect(saved("prefs").category).toBe(other);
    expect(document.querySelector(".card-front-label").textContent).toBe(other);
    expect(screen.queryByText("Reveal Answer")).toBeTruthy(); // Enter didn't flip the card as well
  });

  it("leaves the arrow keys to the language list while it has focus", async () => {
    open();
    screen.getByRole("combobox", { name: "" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(topic()).toBe(cards[0].topic);
  });

  it("says when nothing is due", () => {
    const later = { ease: 2.5, interval: 3, nextReview: Date.now() + 1e9, reps: 1 };
    open({ progress: Object.fromEntries(cards.map((card) => [card.id, later])) });
    expect(screen.getByText("All caught up!")).toBeTruthy();
  });
});

describe("the quiz", () => {
  it("scores a whole round", async () => {
    const [first] = cards;
    const few = cards.filter((card) => card.category === first.category);
    open({ prefs: { mode: "quiz", category: first.category } });
    for (let i = 0; i < few.length; i++) {
      const question = document.querySelector(".quiz-question-text").textContent;
      const { quiz } = few.find((card) => card.quiz.question === question);
      const right = quiz.options[quiz.answer];
      const wrong = quiz.options[(quiz.answer + 1) % 4];
      const options = [...document.querySelectorAll(".quiz-option")];
      const pick = i === 0 ? wrong : right;
      await user.click(options.find((option) => option.lastChild.textContent === pick));
      expect(screen.getByText(i === 0 ? "Not quite." : "Correct!")).toBeTruthy();
      await user.keyboard("{Enter}");
    }
    expect(screen.getByText(`${few.length - 1} of ${few.length} correct`)).toBeTruthy();
  });
});

describe("notes and bookmarks", () => {
  it("adds, edits and removes a note", async () => {
    open({ prefs: { mode: "notes" } });
    await user.click(button("+ New Note"));
    await user.type(screen.getByLabelText("Title *"), "Hoisting");
    await user.type(screen.getByLabelText("Content"), "vars go up");
    await user.click(button("Save Note"));
    expect(saved("notes")).toMatchObject([
      { title: "Hoisting", content: "vars go up", language: "javascript" },
    ]);
    await user.click(button("Edit"));
    await user.type(screen.getByLabelText("Title *"), " again");
    await user.click(button("Update Note"));
    expect(saved("notes")).toMatchObject([{ title: "Hoisting again", content: "vars go up" }]);
    await user.click(button("✕"));
    expect(saved("notes")).toEqual([]);
  });

  it("adds a bookmark with its tags", async () => {
    open({ prefs: { mode: "bookmarks" } });
    await user.click(button("+ Add Bookmark"));
    await user.type(screen.getByLabelText("Title *"), "MDN");
    await user.type(screen.getByLabelText("URL"), "https://example.com");
    await user.type(screen.getByLabelText("Tags (comma-separated)"), "a, b,,");
    await user.click(button("Save Bookmark"));
    expect(saved("bookmarks")).toMatchObject([{ title: "MDN", tags: ["a", "b"] }]);
    expect(screen.getByRole("link").getAttribute("href")).toBe("https://example.com");
  });
});

describe("clearing data", () => {
  it("takes a second click, and clears only what it says", async () => {
    const progress = { [cards[0].id]: { ease: 2.5, interval: 1, nextReview: 1, reps: 1 } };
    const notes = [{ id: "n", title: "Keep", content: "", language: "javascript", updatedAt: 1 }];
    open({ prefs: { mode: "settings" }, progress, notes });
    await user.click(button("Clear Progress"));
    expect(saved("progress")).toEqual(progress);
    await user.click(button("Click again to confirm"));
    expect(saved("progress")).toEqual({});
    expect(saved("notes")).toEqual(notes);
  });
});

describe("saving", () => {
  it("says when the browser can't save, until it can", async () => {
    vi.spyOn(console, "error").mockReturnValue(undefined);
    const full = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    open();
    expect(screen.getByRole("alert").textContent).toContain("can't save");
    full.mockRestore();
    await user.click(button("Reveal Answer"));
    await user.click(button(/^Good/));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("sets unreadable data aside instead of saving over it", () => {
    vi.spyOn(console, "error").mockReturnValue(undefined);
    localStorage.setItem(`${KEY}notes`, "[{broken");
    localStorage.setItem(`${KEY}bookmarks`, "null");
    open({ prefs: { mode: "notes" } });
    expect(screen.getByText("No notes yet")).toBeTruthy();
    expect(localStorage.getItem(`${KEY}notes:unreadable`)).toBe("[{broken");
    expect(localStorage.getItem(`${KEY}bookmarks:unreadable`)).toBe("null");
  });

  it("keeps up with another tab, so neither saves over the other", async () => {
    open({ prefs: { mode: "notes" } });
    const theirs = [
      { id: "n", title: "From the other tab", content: "", language: "javascript", updatedAt: 1 },
    ];
    localStorage.setItem(`${KEY}notes`, JSON.stringify(theirs));
    const newValue = JSON.stringify(theirs);
    fireEvent(window, new StorageEvent("storage", { key: `${KEY}notes`, newValue }));
    expect(screen.getByText("From the other tab")).toBeTruthy();
    await user.click(button("+ New Note"));
    await user.type(screen.getByLabelText("Title *"), "Mine");
    await user.click(button("Save Note"));
    expect(saved("notes").map((note) => note.title)).toEqual(["Mine", "From the other tab"]);
  });

  it("shows a message instead of a blank page when the page breaks", () => {
    vi.spyOn(console, "error").mockReturnValue(undefined);
    const Broken = () => {
      throw new Error("broken");
    };
    render(
      <ErrorScreen>
        <Broken />
      </ErrorScreen>,
    );
    expect(screen.getByRole("alert").textContent).toContain("didn't open");
  });
});
