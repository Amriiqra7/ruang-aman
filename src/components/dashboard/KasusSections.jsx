'use client';

import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import {
  ArrowLeft,
  MessageText,
  DocumentText,
  ClipboardText,
  User,
} from 'iconsax-react';
import { C, SurfaceCard } from '@/components/dashboard/PortalUI';

// One entry per area of a case: the detail page shows the record, the other
// tabs hold the work that would otherwise stack into one long page.
const SECTIONS = [
  {
    key: 'obrolan',
    href: (code) => `/satgas/kasus/${encodeURIComponent(code)}/obrolan`,
    label: 'Obrolan',
    description: 'Ruang obrolan terenkripsi dengan pelapor.',
    icon: MessageText,
  },
  {
    key: 'bukti',
    href: (code) => `/satgas/kasus/${encodeURIComponent(code)}/bukti`,
    label: 'Bukti lampiran',
    description: 'Foto, tangkapan layar, dan dokumen dari pelapor.',
    icon: DocumentText,
  },
  {
    key: 'catatan',
    href: (code) => `/satgas/kasus/${encodeURIComponent(code)}/catatan`,
    label: 'Catatan penanganan',
    description: 'Catatan internal tim Satgas dan Admin.',
    icon: ClipboardText,
  },
  {
    key: 'pelapor',
    href: (code) => `/satgas/kasus/${encodeURIComponent(code)}/pelapor`,
    label: 'Informasi pelapor',
    description: 'Tipe pelapor, mode privasi, dan kanal kontak aman.',
    icon: User,
  },
];

export default function KasusSections({ caseCode, active }) {
  const router = useRouter();

  return (
    <SurfaceCard title="Bagian kasus">
      <Stack spacing={0.5} sx={{ m: -1 }}>
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          const selected = s.key === active;
          return (
            <Box
              key={s.key}
              component="button"
              type="button"
              onClick={() => router.push(s.href(caseCode))}
              aria-current={selected ? 'page' : undefined}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 1.25,
                width: '100%',
                textAlign: 'left',
                font: 'inherit',
                borderRadius: '8px',
                border: 'none',
                bgcolor: selected ? C.plumSoft : 'transparent',
                cursor: 'pointer',
                '&:hover': { bgcolor: selected ? 'rgba(81, 75, 125, 0.12)' : C.subtle },
                '&:focus-visible': { outline: `2px solid ${C.plum}`, outlineOffset: 2 },
              }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '8px',
                  bgcolor: selected ? C.plum : C.subtle,
                  color: selected ? '#FFFFFF' : C.plum,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={16} variant={selected ? 'Bold' : 'Linear'} color="currentColor" />
              </Box>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  sx={{ fontSize: '0.84rem', fontWeight: 600, color: selected ? C.plum : C.ink }}
                >
                  {s.label}
                </Typography>
                <Typography sx={{ fontSize: '0.72rem', color: C.meta }}>{s.description}</Typography>
              </Box>
            </Box>
          );
        })}
      </Stack>
    </SurfaceCard>
  );
}

export { SECTIONS };
