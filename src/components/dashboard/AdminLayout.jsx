'use client';

import { Chart2, People, FolderOpen, Book1, Grid1 } from 'iconsax-react';
import RoleGuard from '@/components/common/RoleGuard';
import PortalShell from '@/components/dashboard/PortalShell';

const NAV = [
  { href: '/admin/dashboard', label: 'Ringkasan', icon: Chart2 },
  { href: '/admin/artikel', label: 'Artikel edukasi', icon: Book1 },
  { href: '/admin/direktori', label: 'Direktori bantuan', icon: FolderOpen },
  { href: '/admin/pengguna', label: 'Pengguna', icon: People },
  { href: '/', label: 'Situs publik', icon: Grid1 },
];

export default function AdminLayout({ children }) {
  return (
    <RoleGuard roles={['super_admin']}>
      <PortalShell nav={NAV} roleLabel="Admin">
        {children}
      </PortalShell>
    </RoleGuard>
  );
}