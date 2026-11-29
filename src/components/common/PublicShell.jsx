'use client';

import { Suspense, ViewTransition, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Box from '@mui/material/Box';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import QuickExitButton from '@/components/common/QuickExitButton';
import DisguisedView from '@/components/common/DisguisedView';
import { useDisguise } from '@/context/DisguiseContext';

const QUIET_PREFIXES = ['/lapor', '/chat', '/lacak', '/login', '/daftar', '/masuk', '/pengajuan-universitas'];

function HeaderSlot() {
  const pathname = usePathname();
  if (!pathname) return null;
  const isQuietFlow = QUIET_PREFIXES.some((p) => pathname.startsWith(p));
  if (isQuietFlow) return null;
  return <Navbar />;
}

function FooterSlot() {
  const pathname = usePathname();
  if (!pathname) return null;
  const isQuietFlow = QUIET_PREFIXES.some((p) => pathname.startsWith(p));
  if (isQuietFlow) return null;
  return <Footer />;
}

export default function PublicShell({ children }) {
  const { isDisguised } = useDisguise();
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  if (isDisguised) {
    return <DisguisedView />;
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#FBF8FD' }}>
      <Suspense fallback={<Box sx={{ height: 84 }} />}>
        <HeaderSlot />
      </Suspense>
      <Box component="main" sx={{ flex: 1 }}>
        <ViewTransition
          enter={{
            'ra-nav-forward': 'ra-nav-forward',
            'ra-nav-back': 'ra-nav-back',
            default: 'ra-fade-in',
          }}
          exit={{
            'ra-nav-forward': 'ra-nav-forward',
            'ra-nav-back': 'ra-nav-back',
            default: 'none',
          }}
          default="none"
        >
          {children}
        </ViewTransition>
      </Box>
      <Suspense fallback={null}>
        <FooterSlot />
      </Suspense>
      <QuickExitButton />
    </Box>
  );
}
