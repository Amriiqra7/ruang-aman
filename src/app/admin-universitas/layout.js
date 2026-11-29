'use client';

import { Suspense } from 'react';
import { People, FolderOpen, Location, Map1 } from 'iconsax-react';
import RoleGuard from '@/components/common/RoleGuard';
import PortalShell from '@/components/dashboard/PortalShell';

const NAV = [
  { href: '/admin-universitas/satgas', label: 'Satgas kampus', icon: People },
  { href: '/admin-universitas/direktori', label: 'Direktori bantuan', icon: FolderOpen },
  { href: '/admin-universitas/kategori-direktori', label: 'Kategori direktori', icon: FolderOpen },
  { href: '/admin-universitas/lokasi', label: 'Lokasi kejadian', icon: Location },
  { href: '/admin-universitas/heatmap', label: 'Area rawan', icon: Map1 },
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
