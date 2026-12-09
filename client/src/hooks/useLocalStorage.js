import { useState, useEffect } from 'react';
import { loadJSON, saveJSON } from '../lib/storage';

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => loadJSON(key, initialValue));

  useEffect(() => {
    saveJSON(key, value);
  }, [key, value]);

  return [value, setValue];
}

