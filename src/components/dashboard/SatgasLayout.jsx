'use client';

import { Suspense } from 'react';
import { DocumentText, Map1 } from 'iconsax-react';
import RoleGuard from '@/components/common/RoleGuard';
import PortalShell from '@/components/dashboard/PortalShell';

const NAV = [
  { href: '/satgas/dashboard', label: 'Daftar kasus', icon: DocumentText },
  { href: '/satgas/heatmap', label: 'Area rawan', icon: Map1 },
];


export default function SatgasLayout({ children }) {
  return (
    <RoleGuard roles={['satgas', 'super_admin']}>
      <Suspense fallback={null}>
        <PortalShell nav={NAV} roleLabel="Satgas">
          {children}
        </PortalShell>
      </Suspense>
    </RoleGuard>
  );
}