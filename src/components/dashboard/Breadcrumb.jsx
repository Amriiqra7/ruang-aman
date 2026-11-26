'use client';

import Link from 'next/link';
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
  lokasi: 'Lokasi kejadian',
  new: 'Baru',
  edit: 'Ubah',
};

const labelOf = (part) => LABELS[part] || part;

// Breadcrumb from the pathname the shell already read. Taking it as a prop
// keeps this component free of URL hooks, so it renders during SSR instead of
// resolving through a streamed Suspense placeholder.
export function Breadcrumb({ pathname = '' }) {
  const parts = pathname.split('/').filter(Boolean);
  const root = parts[0] === 'admin-universitas' ? 'Portal kampus' : 'Admin';

  return (
    <Stack
      direction="row"
      spacing={0.75}
      sx={{ alignItems: 'center', flexWrap: 'nowrap', minWidth: 0, overflow: 'hidden' }}
    >
      <Typography sx={{ fontSize: '0.75rem', color: C.meta, flexShrink: 0 }}>{root}</Typography>
      {parts.slice(1).map((part, i) => {
        const href = `/${parts.slice(0, i + 2).join('/')}`;
        const last = i === parts.length - 2;
        return (
          <Stack
            key={href}
            direction="row"
            spacing={0.75}
            sx={{ alignItems: 'center', minWidth: 0, flexShrink: 0 }}
          >
            <ArrowRight2 size={11} variant="Linear" color={C.meta} />
            {last ? (
              <Typography
                noWrap
                sx={{ fontSize: '0.75rem', fontWeight: 600, color: C.ink, minWidth: 0 }}
              >
                {labelOf(part)}
              </Typography>
            ) : (
              <Box
                component={Link}
                href={href}
                noWrap
                sx={{
                  fontSize: '0.75rem',
                  color: C.meta,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  '&:hover': { color: C.plum },
                }}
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
// a heading that disagrees with the trail above it. Expects the pathname the
// caller already read, so no extra URL hook runs outside a Suspense boundary.
export function titleFor(pathname) {
  const parts = (pathname || '').split('/').filter(Boolean);
  return labelOf(parts[parts.length - 1]) || 'Ringkasan';
}
