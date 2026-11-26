'use client';

import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import LinearProgress from '@mui/material/LinearProgress';
import { Map1, ShieldTick, InfoCircle, Danger, Warning2, ShieldSecurity } from 'iconsax-react';
import { publicService, universityService } from '@/services/services';
import { C } from '@/components/dashboard/PortalUI';

const RISK_TONE = {
  tinggi: { color: '#8E3A26', bg: '#FBE6E0' },
  sedang: { color: '#9A6A12', bg: '#FBF1DD' },
  rendah: { color: '#3F7D5A', bg: '#E4F2E9' },
};

export default function PetaPanasPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [universities, setUniversities] = useState([]);
  const [universityId, setUniversityId] = useState('');

  useEffect(() => {
    universityService
      .list()
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.data || [];
        setUniversities(list);
        if (list.length) setUniversityId((cur) => cur || list[0].id);
      })
      .catch(() => setUniversities([]));
  }, []);

  useEffect(() => {
    if (!universityId) return;
    let alive = true;
    setData(null);
    setError('');
    publicService
      .heatmap(5, universityId)
      .then((res) => alive && setData(res?.data || res))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [universityId]);

  const areas = Array.isArray(data?.visible_areas) ? data.visible_areas : [];

  // Time bands live per area now, so the chart sums them across visible areas.
  const distribution = useMemo(() => {
    const totals = {};
    areas.forEach((a) => {
      Object.entries(a.time_distribution || {}).forEach(([band, count]) => {
        totals[band] = (totals[band] || 0) + (Number(count) || 0);
      });
    });
    return Object.entries(totals).map(([label, count]) => ({ label, count }));
  }, [areas]);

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

      <Alert severity="info" icon={<ShieldTick size={20} variant="Bulk" />} sx={{ mb: 3 }}>
        {data?.privacy_notice ||
          'Area dengan laporan terlalu sedikit disamarkan agar tidak mengidentifikasi individu. Data bersifat agregat, tidak memuat identitas.'}
      </Alert>

      {universities.length > 0 && (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'center' }, mb: 3 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#252538' }}>
            Kampus
          </Typography>
          <Select
            size="small"
            value={universityId}
            onChange={(e) => setUniversityId(e.target.value)}
            inputProps={{ 'aria-label': 'Pilih universitas' }}
            sx={{
              minWidth: 260,
              borderRadius: '10px',
              bgcolor: '#FFFFFF',
              fontSize: 13,
              '& fieldset': { borderColor: '#E7E3EB' },
            }}
          >
            {universities.map((u) => (
              <MenuItem key={u.id} value={u.id} sx={{ fontSize: 13 }}>
                {u.name}
              </MenuItem>
            ))}
          </Select>
        </Stack>
      )}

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
                <Card key={a.location_id || a.campus_area} sx={{ p: 2.5 }}>
                  <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: 15.5 }}>
                        {a.campus_area || a.area}
                      </Typography>
                      <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.5 }}>
                        {a.report_count ?? a.count ?? 0} laporan agregat
                        {a.meets_k_anonymity === false ? ' · di bawah ambang privasi' : ''}
                      </Typography>
                      {a.time_distribution && Object.keys(a.time_distribution).length > 0 && (
                        <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.5 }}>
                          {Object.entries(a.time_distribution)
                            .map(([band, n]) => `${band} ${n}`)
                            .join(' · ')}
                        </Typography>
                      )}
                      {a.latitude != null && a.longitude != null && (
                        <Typography sx={{ fontSize: 11.5, color: 'text.secondary', mt: 0.75, fontFamily: C.mono }}>
                          {Number(a.latitude).toFixed(5)}, {Number(a.longitude).toFixed(5)}
                        </Typography>
                      )}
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