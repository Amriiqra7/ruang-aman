'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const DisguiseContext = createContext({
  isDisguised: false,
  activateDisguise: () => {},
  deactivateDisguise: () => {},
});

export function DisguiseProvider({ children }) {
  const [isDisguised, setIsDisguised] = useState(false);

  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem('ra_disguised');
      if (stored === 'true') setIsDisguised(true);
    } catch {}
  }, []);

  // Tab title must not reveal the real site while disguised.
  useEffect(() => {
    if (!isDisguised) return;
    const previous = document.title;
    document.title = 'Catatan';
    return () => {
      document.title = previous;
    };
  }, [isDisguised]);

  const activateDisguise = () => {
    setIsDisguised(true);
    try {
      window.sessionStorage.setItem('ra_disguised', 'true');
    } catch {}
  };

  const deactivateDisguise = () => {
    setIsDisguised(false);
    try {
      window.sessionStorage.removeItem('ra_disguised');
    } catch {}
  };

  return (
    <DisguiseContext.Provider value={{ isDisguised, activateDisguise, deactivateDisguise }}>
      {children}
    </DisguiseContext.Provider>
  );
}

export function useDisguise() {
  return useContext(DisguiseContext);
}
