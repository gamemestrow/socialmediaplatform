import { useEffect, useState } from 'react';

/**
 * Delay updating a value until `delayMs` has elapsed without further changes.
 * Useful for avoiding excessive network requests during rapid user interactions.
 */
export const useDebounce = (value, delayMs = 300) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
};
