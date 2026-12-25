/**
 * Shuffle an array using Fisher-Yates algorithm.
 * Returns a new array (does not mutate the original).
 */
export function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Group an array of objects by a key.
 * Returns an object with keys as group names and values as arrays.
 */
export function groupBy(array, key) {
  return array.reduce((groups, item) => {
    const value = item[key];
    if (!groups[value]) groups[value] = [];
    groups[value].push(item);
    return groups;
  }, {});
}

/**
 * Format an interval in days to a human-readable string.
 */
export function formatInterval(days) {
  if (days < 1) return "< 1 day";
  if (days === 1) return "1 day";
  if (days < 30) return `${Math.round(days)} days`;
  const [count, unit] = days < 365 ? [Math.round(days / 30), "month"] : [Math.round(days / 365), "year"];
  return `${count} ${unit}${count === 1 ? "" : "s"}`;
}

/**
 * Get unique categories from card data.
 */
export function getCategories(cards) {
  return [...new Set(cards.map((c) => c.category))];
}

/**
 * Get count of cards per category.
 */
export function getCategoryCounts(cards) {
  return cards.reduce((acc, card) => {
    acc[card.category] = (acc[card.category] || 0) + 1;
    return acc;
  }, {});
}
