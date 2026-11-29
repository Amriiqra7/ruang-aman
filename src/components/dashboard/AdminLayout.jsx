'use client';

import { Suspense } from 'react';
import { Chart2, People, FolderOpen, Book1, Building4, Buildings2, Map1, Category } from 'iconsax-react';
import RoleGuard from '@/components/common/RoleGuard';
import PortalShell from '@/components/dashboard/PortalShell';

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: Chart2 },
  { href: '/admin/pengajuan-universitas', label: 'Pengajuan universitas', icon: Building4 },
  { href: '/admin/universitas', label: 'Universitas', icon: Buildings2 },
  { href: '/admin/heatmap', label: 'Area rawan', icon: Map1 },
  { href: '/admin/artikel', label: 'Artikel edukasi', icon: Book1 },
  { href: '/admin/direktori', label: 'Direktori bantuan', icon: FolderOpen },
  {
    label: 'Kategori',
    icon: Category,
    children: [
      { href: '/admin/kategori-insiden', label: 'Pelaporan' },
      { href: '/admin/kategori-direktori', label: 'Direktori' },
      { href: '/admin/kategori-artikel', label: 'Artikel' },
    ],
  },
  { href: '/admin/pengguna', label: 'Pengguna', icon: People },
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