'use client';

import { useCallback, useEffect, useRef } from 'react';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import { useDisguise } from '@/context/DisguiseContext';

export default function QuickExitButton({ inline = false }) {
  const { activateDisguise } = useDisguise();
  const lastEsc = useRef(0);

  const handleExit = useCallback(() => {
    activateDisguise();
  }, [activateDisguise]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      const now = Date.now();
      if (now - lastEsc.current < 800) handleExit();
      lastEsc.current = now;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleExit]);

  return (
    <Button
      onClick={handleExit}
      variant="contained"
      className="ra-pressable"
      aria-label="Keluar Cepat dari situs demi keamanan"
      sx={{
        width: 129,
        height: 38,
        minWidth: 129,
        p: 0,
        bgcolor: '#514B7D',
        color: '#FFFFFF',
        borderRadius: '999px',
        fontWeight: 650,
        fontSize: '12px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        boxShadow: '0 4px 14px rgba(81, 75, 125, 0.25)',
        '&:hover': {
          bgcolor: '#3E3960',
        },
        ...(inline
          ? {}
          : {
              position: 'fixed',
              right: { xs: 16, md: 32 },
              bottom: { xs: 16, md: 32 },
              zIndex: 1400,
            }),
      }}
    >
      <Box
        component="svg"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        sx={{ flexShrink: 0 }}
      >
        <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M11 8H2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14 3V13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </Box>
      Keluar Cepat
    </Button>
  );
}
