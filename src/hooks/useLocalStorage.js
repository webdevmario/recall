import { useState, useEffect } from "react";

const PREFIX = "recall:v1:";

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * useState that survives reloads. Values are stored as JSON under
 * `recall:v1:<key>`. Storage failures (private mode, quota) fall back to
 * in-memory state so the app keeps working.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() =>
    read(key, typeof initialValue === "function" ? initialValue() : initialValue),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // ignore: storage unavailable or full
    }
  }, [key, value]);

  return [value, setValue];
}
