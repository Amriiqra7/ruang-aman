'use client';

import { Suspense } from 'react';
import { Chart2, People, FolderOpen, Book1, Building4, Buildings2, Grid1 } from 'iconsax-react';
import RoleGuard from '@/components/common/RoleGuard';
import PortalShell from '@/components/dashboard/PortalShell';

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: Chart2 },
  { href: '/admin/pengajuan-universitas', label: 'Pengajuan universitas', icon: Building4 },
  { href: '/admin/universitas', label: 'Universitas', icon: Buildings2 },
  { href: '/admin/artikel', label: 'Artikel edukasi', icon: Book1 },
  { href: '/admin/direktori', label: 'Direktori bantuan', icon: FolderOpen },
  { href: '/admin/pengguna', label: 'Pengguna', icon: People },
  { href: '/', label: 'Situs publik', icon: Grid1 },
];

export default function AdminLayout({ children }) {
  return (
    <RoleGuard roles={['super_admin']}>
      <Suspense fallback={null}>
        <PortalShell nav={NAV} roleLabel="Admin">
          {children}
        </PortalShell>
      </Suspense>
    </RoleGuard>
  );
}