/**
 * Whether a key press belongs to what has focus, not to the page's shortcuts: typing in a field, or Enter and Space
 * on a button reached with Tab. A button that was only clicked doesn't count, so Space still flips after a click.
 */
export function keyIsTaken(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return true;
  const target = event.target;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return true;
  if (event.key !== "Enter" && event.key !== " ") return false;
  return ["BUTTON", "A"].includes(target.tagName) && target.matches(":focus-visible");
}
