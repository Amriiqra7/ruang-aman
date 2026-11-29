'use client';

import { Suspense } from 'react';
import { DocumentText, Map1 } from 'iconsax-react';
import RoleGuard from '@/components/common/RoleGuard';
import AppShell from '@/components/dashboard/AppShell';

const NAV = [
  { href: '/satgas/dashboard', label: 'Daftar kasus', icon: DocumentText },
  { href: '/satgas/heatmap', label: 'Area rawan', icon: Map1 },
];

export default function SatgasLayout({ children }) {
  return (
    <RoleGuard roles={['satgas', 'super_admin']}>
      <Suspense fallback={null}>
        <AppShell nav={NAV} roleLabel="Satgas">
          {children}
        </AppShell>
      </Suspense>
    </RoleGuard>
  );
}