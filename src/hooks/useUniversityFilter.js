'use client';

import { useCallback, useEffect, useState } from 'react';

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
