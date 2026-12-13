import { useCallback, useRef, useState } from "react";

function readValue(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// Keep each tab's selection local. Rebase only the requested mutation on the
// current persisted snapshot, under a same-origin lock when supported.
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readValue(key, initialValue));
  const [warning, setWarning] = useState(null);
  const local = useRef(value);
  const generation = useRef(0);
  const unsaved = useRef([]);

  const updateValue = useCallback(next => {
    const previous = local.current;
    const apply = saved => typeof next === 'function' ? next(saved, previous) : next;
    const update = resolved => {
      local.current = resolved;
      setValue(resolved);
    };
    // Monaco needs immediate acknowledgement and synchronous validation.
    const optimistic = apply(previous);
    const id = ++generation.current;
    update(optimistic);
    const save = () => {
      try {
        const latest = readValue(key, previous);
        const recovered = unsaved.current.reduce((state, retry) => retry(state), latest);
        const resolved = apply(recovered);
        window.localStorage.setItem(key, JSON.stringify(resolved));
        unsaved.current = [];
        if (id === generation.current) {
          update(resolved);
          setWarning(null);
        }
      } catch {
        unsaved.current.push(apply);
        setWarning('Zmiany są tylko w tej karcie. Nie udało się ich zapisać w przeglądarce.');
      }
    };
    if (navigator.locks?.request) {
      void navigator.locks.request(key, save).catch(() => {
        unsaved.current.push(apply);
        setWarning('Nie udało się zablokować zapisu. Zmiany są tylko w tej karcie.');
      });
    } else save();
  }, [key]);
  return [value, updateValue, warning];
}
