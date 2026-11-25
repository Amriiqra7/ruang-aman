'use client';

import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import LinearProgress from '@mui/material/LinearProgress';
import { Map1, ShieldTick, InfoCircle, Danger, Warning2, ShieldSecurity } from 'iconsax-react';
import { publicService } from '@/services/services';

const RISK_TONE = {
  tinggi: { color: '#8E3A26', bg: '#FBE6E0' },
  sedang: { color: '#9A6A12', bg: '#FBF1DD' },
  rendah: { color: '#3F7D5A', bg: '#E4F2E9' },
};

export default function PetaPanasPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    publicService
      .heatmap(5)
      .then((res) => setData(res?.data || res))
      .catch((e) => setError(e.message));
  }, []);

  const areas = Array.isArray(data?.visible_areas) ? data.visible_areas : [];
  const distribution = data?.time_distribution || [];
  const maxCount = Math.max(1, ...distribution.map((d) => d.count || 0));

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
      <Stack direction="row" spacing={1.25}  sx={{ mb: 1.5, alignItems: 'center' }}>
        <Map1 size={22} variant="Bulk" color="#514B7D" />
        <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'text.secondary' }}>
          Peta panas kampus
        </Typography>
      </Stack>
      <Typography variant="h2" sx={{ mb: 1.5 }}>
        Gambaran area yang perlu perhatian
      </Typography>
      <Typography sx={{ color: 'text.secondary', fontSize: 15, mb: 3, maxWidth: 640 }}>
        Untuk melindungi pelapor, hanya area dengan jumlah laporan yang cukup banyak yang ditampilkan.
      </Typography>

      <Alert severity="info" icon={<ShieldTick size={20} variant="Bulk" />} sx={{ mb: 4 }}>
        {data?.privacy_notice ||
          'Area dengan laporan terlalu sedikit disamarkan agar tidak mengidentifikasi individu. Data bersifat agregat, tidak memuat identitas.'}
      </Alert>

      {error && (
        <Alert severity="info" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={2}>
            {!data && [0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={92} sx={{ borderRadius: 3 }} />)}

            {data && areas.length === 0 && (
              <Card sx={{ p: 4, textAlign: 'center' }}>
                <InfoCircle size={28} variant="Bulk" color="#8A85A6" />
                <Typography sx={{ fontWeight: 700, mt: 1.5, mb: 0.5 }}>Belum ada area yang bisa ditampilkan</Typography>
                <Typography sx={{ fontSize: 13.5, color: 'text.secondary' }}>
                  Laporan yang ada masih di bawah ambang privasi. Terima kasih sudah membantu menjaga kerahasiaan.
                </Typography>
              </Card>
            )}

            {areas.map((a) => {
              const tone = RISK_TONE[(a.risk_level || '').toLowerCase()] || RISK_TONE.sedang;
              return (
                <Card key={a.area || a.campus_area} sx={{ p: 2.5 }}>
                  <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography sx={{ fontWeight: 700, fontSize: 15.5 }}>{a.area || a.campus_area}</Typography>
                      <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.5 }}>
                        {a.report_count ?? a.count ?? 0} laporan agregat · {a.top_category || 'beragam kategori'}
                      </Typography>
                    </Box>
                    <Chip
                      icon={
                        (a.risk_level || '').toLowerCase() === 'tinggi' ? (
                          <Danger size={13} variant="Bold" />
                        ) : (a.risk_level || '').toLowerCase() === 'rendah' ? (
                          <ShieldSecurity size={13} variant="Linear" />
                        ) : (
                          <Warning2 size={13} variant="Bold" />
                        )
                      }
                      label={a.risk_level || 'Sedang'}
                      size="small"
                      sx={{
                        bgcolor: tone.bg,
                        color: tone.color,
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        '& .MuiChip-icon': { color: 'inherit', ml: '6px', mr: '-4px' },
                      }}
                    />
                  </Stack>
                </Card>
              );
            })}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ p: 2.75, mb: 3 }}>
            <Typography sx={{ fontWeight: 700, fontSize: 14.5, mb: 1.5 }}>Distribusi waktu</Typography>
            {distribution.length === 0 && <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>Data belum tersedia.</Typography>}
            <Stack spacing={1.5}>
              {distribution.map((d) => (
                <Box key={d.label || d.range}>
                  <Stack direction="row"  sx={{ mb: 0.5, justifyContent: 'space-between' }}>
                    <Typography sx={{ fontSize: 12.5 }}>{d.label || d.range}</Typography>
                    <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>{d.count}</Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={((d.count || 0) / maxCount) * 100}
                    sx={{ height: 7, borderRadius: 99, bgcolor: '#EFEBF6', '& .MuiLinearProgress-bar': { bgcolor: 'primary.main', borderRadius: 99 } }}
                  />
                </Box>
              ))}
            </Stack>
          </Card>

          <Card sx={{ p: 2.75, bgcolor: '#F7F4FC' }}>
            <Typography sx={{ fontWeight: 700, fontSize: 14.5, mb: 1 }}>Area disamarkan</Typography>
            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
              {data?.masked_areas_count ?? 0} area · {data?.masked_reports_total ?? 0} laporan disembunyikan untuk melindungi identitas pelapor.
            </Typography>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}