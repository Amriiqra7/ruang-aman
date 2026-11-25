'use client';

import { Suspense } from 'react';
import { People, FolderOpen } from 'iconsax-react';
import RoleGuard from '@/components/common/RoleGuard';
import PortalShell from '@/components/dashboard/PortalShell';

const NAV = [
  { href: '/admin-universitas/satgas', label: 'Satgas kampus', icon: People },
  { href: '/admin-universitas/direktori', label: 'Direktori bantuan', icon: FolderOpen },
];

export default function CampusAdminLayout({ children }) {
  return (
    <RoleGuard roles={['admin']}>
      <Suspense fallback={null}>
        <PortalShell nav={NAV} roleLabel="Admin kampus">
          {children}
        </PortalShell>
      </Suspense>
    </RoleGuard>
  );
}
