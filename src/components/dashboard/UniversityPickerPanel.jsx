'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Buildings2, InfoCircle } from 'iconsax-react';
import UniversitySelect from './UniversitySelect';
import { C } from './PortalUI';

// The "pick a campus first" state. It replaces the whole page body for Super
// Admin lists whose data is campus-scoped, so nothing else is reachable until
// a campus is chosen — and the empty state still explains itself.
export default function UniversityPickerPanel({
  value,
  onChange,
  universities = [],
  title = 'Pilih universitas',
  description = 'Data di halaman ini dikelompokkan per kampus. Pilih salah satu untuk memuat datanya.',
  note = 'Data lintas kampus tidak ditampilkan sekaligus demi menjaga privasi.',
}) {
  return (
    <Box
      sx={{
        py: { xs: 6, md: 9 },
        px: 2,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 470,
          bgcolor: C.surface,
          border: `1px solid ${C.line}`,
          borderRadius: '12px',
          p: { xs: 3, sm: 4 },
          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '14px',
            bgcolor: C.plumSoft,
            color: C.plum,
            display: 'grid',
            placeItems: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <Buildings2 size={24} variant="Bulk" color="currentColor" />
        </Box>

        <Typography
          sx={{
            fontFamily: 'var(--font-plus-jakarta), sans-serif',
            fontSize: '1.05rem',
            fontWeight: 700,
            color: C.ink,
          }}
        >
          {title}
        </Typography>
        <Typography sx={{ fontSize: '0.82rem', color: C.muted, lineHeight: 1.6, mt: 0.75, mb: 2.5 }}>
          {description}
        </Typography>

        <Box sx={{ textAlign: 'left' }}>
          <Typography sx={{ fontSize: '0.76rem', fontWeight: 600, color: C.ink, mb: 0.75 }}>
            Universitas
          </Typography>
          <UniversitySelect
            value={value}
            onChange={onChange}
            universities={universities}
            placeholder={
              universities.length ? 'Cari universitas' : 'Belum ada universitas'
            }
          />
        </Box>

        <Stack
          direction="row"
          spacing={0.75}
          sx={{
            alignItems: 'flex-start',
            textAlign: 'left',
            mt: 2.5,
            p: 1.5,
            borderRadius: '8px',
            bgcolor: C.subtle,
          }}
        >
          <Box sx={{ color: C.meta, display: 'flex', pt: '1px', flexShrink: 0 }}>
            <InfoCircle size={14} variant="Linear" color="currentColor" />
          </Box>
          <Typography sx={{ fontSize: '0.74rem', color: C.meta, lineHeight: 1.55 }}>{note}</Typography>
        </Stack>
      </Box>
    </Box>
  );
}
