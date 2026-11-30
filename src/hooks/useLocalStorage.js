import { useState, useEffect } from 'react';

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    const fallback =
      typeof initialValue === 'function' ? initialValue() : initialValue;
    try {
      const item = window.localStorage.getItem(key);
      if (item === null) return fallback;
      const parsed = JSON.parse(item);
      if (parsed === null || parsed === undefined) return fallback;
      // Guard against corrupted type mismatch (e.g. expected array, got object/string)
      if (Array.isArray(fallback) && !Array.isArray(parsed)) {
        return fallback;
      }
      if (
        typeof fallback === 'object' &&
        !Array.isArray(fallback) &&
        fallback !== null &&
        (typeof parsed !== 'object' || Array.isArray(parsed))
      ) {
        return fallback;
      }
      return parsed;
    } catch (error) {
      console.error(`Corrupted localStorage key "${key}", falling back:`, error);
      return fallback;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(`Error writing localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
