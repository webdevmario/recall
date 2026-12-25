import { useState, useEffect, useSyncExternalStore } from "react";

const PREFIX = "recall:v1:";

const sameShape = (a, b) => a !== null && typeof a === typeof b && Array.isArray(a) === Array.isArray(b);

/** What's stored under `key`. Something unreadable is set aside under `<key>:unreadable`, not overwritten. */
function read(key, fallback) {
  let raw = null;
  try {
    raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    if (sameShape(value, fallback)) return value;
  } catch (error) {
    console.error(`Couldn't read the saved ${key}`, error);
  }
  if (raw !== null) write(`${key}:unreadable`, raw);
  return fallback;
}

// ---------- whether saving works, for the message at the top of the page ----------

let saveFailed = false;
const listeners = new Set();

function setSaveFailed(failed) {
  if (failed === saveFailed) return;
  saveFailed = failed;
  for (const listener of listeners) listener();
}

function write(key, text) {
  try {
    window.localStorage.setItem(PREFIX + key, text);
    setSaveFailed(false);
  } catch (error) {
    console.error(`Couldn't save the ${key}`, error);
    setSaveFailed(true);
  }
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** True while the last save didn't work (storage is full or turned off). */
export function useSaveFailed() {
  return useSyncExternalStore(subscribe, () => saveFailed);
}

/**
 * useState that survives reloads and follows other open tabs. Values are stored as JSON under
 * `recall:v1:<key>`. If storage doesn't work the app keeps going from memory, and `useSaveFailed` says so.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => read(key, initialValue));

  useEffect(() => write(key, JSON.stringify(value)), [key, value]);

  // Without this, a tab left open would save its old notes over the ones added in another.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === PREFIX + key && event.newValue !== null) setValue(read(key, initialValue));
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
    // oxlint-disable-next-line react/exhaustive-deps -- initialValue is a new [] or {} on every render
  }, [key]);

  return [value, setValue];
}
