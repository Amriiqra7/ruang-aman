'use client';

import { useCallback, useEffect, useState } from 'react';

// The campus a Super Admin page is scoped to. It survives a reload so a table
// is not empty again after a refresh, and each page keeps its own choice: the
// campus chosen for Direktori is not silently reused on Pengguna.
const KEY_PREFIX = 'ra_admin_university:';

export function readUniversityFilter(scope) {
  if (typeof window === 'undefined') return '';
  try {
    return window.sessionStorage.getItem(KEY_PREFIX + scope) || '';
  } catch {
    return '';
  }
}

export function useUniversityFilter(scope = 'default') {
  const [value, setValue] = useState('');

  // Read after mount: sessionStorage is not available during SSR.
  useEffect(() => {
    setValue((cur) => cur || readUniversityFilter(scope));
  }, [scope]);

  const update = useCallback(
    (next) => {
      setValue(next || '');
      try {
        if (next) window.sessionStorage.setItem(KEY_PREFIX + scope, next);
        else window.sessionStorage.removeItem(KEY_PREFIX + scope);
      } catch {}
    },
    [scope]
  );

  return [value, update];
}
