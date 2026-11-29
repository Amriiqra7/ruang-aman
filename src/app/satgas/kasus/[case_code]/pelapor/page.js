'use client';

import { useParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import KasusTabShell from '@/components/dashboard/KasusTabShell';
import { useKasusReport } from '@/hooks/useKasusReport';
import { formatDate } from '@/services/services';
import { C, SurfaceCard } from '@/components/dashboard/PortalUI';

const PRIVACY_LABEL = {
  anonim: 'Anonim penuh',
  anonim_terlindung: 'Anonim terlindung',
  teridentifikasi: 'Teridentifikasi',
};

export default function KasusPelaporPage() {
  const params = useParams();
  const caseCode = decodeURIComponent(params?.case_code || '');
  const { report } = useKasusReport(caseCode);

  const rows = report
    ? [
        ['Tipe pelapor', report.reporter_type === 'saksi' ? 'Saksi insiden' : 'Penyintas / korban'],
        ['Mode privasi', PRIVACY_LABEL[report.privacy_mode] || 'Teridentifikasi'],
        [
          'Nama kontak',
          report.contact_name || (report.privacy_mode === 'anonim' ? 'Tidak dicantumkan' : 'Belum diisi'),
        ],
        [
          'Kanal kontak aman',
          report.contact_channel ||
            (report.privacy_mode === 'anonim' ? 'Tidak bersedia membuka kontak' : 'Belum diisi'),
        ],
        ['Tanggal laporan', formatDate(report.created_at_iso)],
      ]
    : [];

  return (
    <KasusTabShell active="pelapor" title="Informasi pelapor">
      <SurfaceCard>
        <Stack spacing={0}>
          {rows.map(([label, value], idx) => (
            <Box
              key={label}
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '200px 1fr' },
                gap: { xs: 0.25, sm: 2 },
                py: 1.5,
                borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
              }}
            >
              <Typography sx={{ fontSize: '0.78rem', color: C.meta }}>{label}</Typography>
              <Typography sx={{ fontSize: '0.84rem', color: C.ink, wordBreak: 'break-word' }}>
                {value}
              </Typography>
            </Box>
          ))}
        </Stack>
      </SurfaceCard>
    </KasusTabShell>
  );
}
