'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { useAuth } from '@/context/AuthContext';

export default function RoleGuard({ roles, children }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !ready) return;
    const token = typeof window !== 'undefined' ? window.localStorage.getItem('ra_token') : null;
    if (!user || !token) {
      router.replace('/login');
      return;
    }
    if (roles && !roles.includes(user.role)) {
      router.replace('/');
    }
  }, [user, ready, mounted, roles, router]);

  // On client after hydration: if checked and unauthorized, render checking state while redirecting
  if (mounted && ready && (!user || (typeof window !== 'undefined' && !window.localStorage.getItem('ra_token')) || (roles && !roles.includes(user.role)))) {
    return (
      <Box
        sx={{
          display: 'grid',
          placeItems: 'center',
          minHeight: '80vh',
          gap: 2,
        }}
      >
        <CircularProgress size={30} sx={{ color: '#514B7D' }} />
        <Typography sx={{ fontSize: 13.5, color: '#626477', fontWeight: 500 }}>
          Memverifikasi sesi aman…
        </Typography>
      </Box>
    );
  }

  // During SSR / static analysis pass: render children so Next.js can validate instant navigation without dropping segment
  return children;
}
