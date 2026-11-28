'use client';

import { DocumentText } from 'iconsax-react';
import RoleGuard from '@/components/common/RoleGuard';
import PortalShell from '@/components/dashboard/PortalShell';

const NAV = [
  { href: '/satgas/dashboard', label: 'Daftar kasus', icon: DocumentText },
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