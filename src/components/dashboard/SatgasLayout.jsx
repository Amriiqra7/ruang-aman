'use client';

import { DocumentText, Grid1 } from 'iconsax-react';
import RoleGuard from '@/components/common/RoleGuard';
import PortalShell from '@/components/dashboard/PortalShell';

const NAV = [
  { href: '/satgas/dashboard', label: 'Daftar kasus', icon: DocumentText },
  { href: '/', label: 'Situs publik', icon: Grid1 },
];

export default function SatgasLayout({ children }) {
  return (
    <RoleGuard roles={['satgas', 'super_admin']}>
      <PortalShell nav={NAV} roleLabel="Satgas">
        {children}
      </PortalShell>
    </RoleGuard>
  );
}