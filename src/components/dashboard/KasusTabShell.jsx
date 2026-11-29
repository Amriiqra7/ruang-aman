'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import { ArrowLeft } from 'iconsax-react';
import KasusSections from '@/components/dashboard/KasusSections';
import { useKasusReport } from '@/hooks/useKasusReport';
import { C, monoTextSx } from '@/components/dashboard/PortalUI';

// Shared shell for the case's sub-pages. The record is read here too, so every
// tab shows the same code, category, and status line as the detail page.
export default function KasusTabShell({ active, title, subtitle, children }) {
  const params = useParams();
  const caseCode = decodeURIComponent(params?.case_code || '');
  const { report, error } = useKasusReport(caseCode);

  return (
    <Box>
      <Button
        component={Link}
        href={`/satgas/kasus/${encodeURIComponent(caseCode)}`}
        size="small"
        startIcon={<ArrowLeft size={15} variant="Linear" />}
        sx={{ color: C.muted, fontSize: '0.78rem', fontWeight: 500, px: 0.5, mb: 1.5 }}
      >
        Kembali ke detail kasus
      </Button>

      <Box sx={{ mb: 2.5 }}>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'baseline', flexWrap: 'wrap' }}>
          <Typography component="h1" sx={{ fontSize: '1.25rem', fontWeight: 700, color: C.ink, letterSpacing: '-0.02em' }}>
            {title}
          </Typography>
          <Typography sx={{ ...monoTextSx, fontSize: '0.78rem', color: C.meta }}>
            {caseCode}
          </Typography>
        </Stack>
        <Typography sx={{ fontSize: '0.82rem', color: C.muted, mt: 0.4 }}>
          {report
            ? `${report.incident_category || report.category || 'Insiden umum'} · ${report.status || 'Diterima'}${subtitle ? ` · ${subtitle}` : ''}`
            : subtitle || ''}
        </Typography>
        {error && (
          <Typography sx={{ fontSize: '0.8rem', color: C.rust, mt: 0.5 }}>{error}</Typography>
        )}
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.9fr) minmax(280px, 1fr)' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          {report || error ? children : <Skeleton variant="rounded" height={400} sx={{ borderRadius: '8px' }} />}
        </Box>
        <KasusSections caseCode={caseCode} active={active} />
      </Box>
    </Box>
  );
}
