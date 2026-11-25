'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ArrowRight2 } from 'iconsax-react';
import { C } from './PortalUI';

const LABELS = {
  admin: 'Admin',
  dashboard: 'Ringkasan',
  artikel: 'Artikel edukasi',
  direktori: 'Direktori bantuan',
  pengguna: 'Pengguna',
  universitas: 'Universitas',
  'pengajuan-universitas': 'Pengajuan universitas',
  satgas: 'Satgas kampus',
  new: 'Baru',
  edit: 'Ubah',
};

const labelOf = (part) => LABELS[part] || part;

// Breadcrumb from the pathname; every segment maps to a real route by
// construction, so the trail never links to a page that does not exist.
export function Breadcrumb() {
  const pathname = usePathname() || '';
  const parts = pathname.split('/').filter(Boolean);
  const root = parts[0] === 'admin-universitas' ? 'Portal kampus' : 'Admin';

  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.5 }}>
      <Typography sx={{ fontSize: '0.75rem', color: C.meta }}>{root}</Typography>
      {parts.slice(1).map((part, i) => {
        const href = `/${parts.slice(0, i + 2).join('/')}`;
        const last = i === parts.length - 2;
        return (
          <Stack key={href} direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <ArrowRight2 size={11} variant="Linear" color={C.meta} />
            {last ? (
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: C.ink }}>
                {labelOf(part)}
              </Typography>
            ) : (
              <Box
                component={Link}
                href={href}
                sx={{ fontSize: '0.75rem', color: C.meta, textDecoration: 'none', '&:hover': { color: C.plum } }}
              >
                {labelOf(part)}
              </Box>
            )}
          </Stack>
        );
      })}
    </Stack>
  );
}

// Page title comes from the same map as the breadcrumb, so a page never shows
// a heading that disagrees with the trail above it.
export function usePageTitle() {
  const pathname = usePathname() || '';
  const parts = pathname.split('/').filter(Boolean);
  return labelOf(parts[parts.length - 1]) || 'Ringkasan';
}
