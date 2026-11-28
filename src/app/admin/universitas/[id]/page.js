'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import { ArrowLeft, Location, Eye } from 'iconsax-react';
import { superAdminService, formatDate } from '@/services/services';
import CampusMap from '@/components/dashboard/CampusMap';
import {
  C,
  EmptyState,
  StatusDotBadge,
  SurfaceCard,
  actionIconSx,
  monoTextSx,
  secondaryBtnSx,
} from '@/components/dashboard/PortalUI';

function Row({ label, value, mono = false }) {
  return (
    <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', py: 1 }}>
      <Typography sx={{ fontSize: '0.78rem', color: C.meta, flexShrink: 0 }}>{label}</Typography>
      <Typography
        sx={{
          fontSize: '0.82rem',
          color: C.ink,
          textAlign: 'right',
          wordBreak: 'break-word',
          ...(mono ? monoTextSx : {}),
        }}
      >
        {value || '—'}
      </Typography>
    </Stack>
  );
}

export default function UniversitasDetailPage() {
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  // The map cannot be clicked (it is a viewer), so a row's eye button is what
  // moves it to that location.
  const [focusArea, setFocusArea] = useState(null);

  useEffect(() => {
    let alive = true;
    superAdminService
      .universityDetail(id)
      .then((res) => {
        const data = res?.data || res;
        if (alive) setDetail(data || {});
      })
      .catch((e) => alive && setError(e.message || 'Detail universitas tidak dapat dimuat.'));
    return () => {
      alive = false;
    };
  }, [id]);

  const uni = detail?.university;
  const admins = detail?.admins || [];
  const locations = detail?.locations || [];
  const hasPoint =
    uni && Number.isFinite(Number(uni.latitude)) && Number.isFinite(Number(uni.longitude));

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 1.5 }}>
        <Button
          component={Link}
          href="/admin/universitas"
          startIcon={<ArrowLeft size={15} variant="Linear" />}
          sx={secondaryBtnSx}
        >
          Kembali
        </Button>
        {uni && (
          <StatusDotBadge
            label={uni.is_active === false ? 'Nonaktif' : 'Aktif'}
            tone={uni.is_active === false ? 'neutral' : 'success'}
          />
        )}
      </Box>

      {error && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: '8px', fontSize: '0.82rem' }}>
          {error}
        </Alert>
      )}

      {!detail && !error && <Skeleton variant="rounded" height={420} sx={{ borderRadius: '8px' }} />}

      {detail && !uni && !error && (
        <SurfaceCard>
          <EmptyState
            title="Universitas tidak ditemukan"
            description="Data kampus tidak tersedia atau sudah dihapus."
          />
        </SurfaceCard>
      )}

      {uni && (
        <Stack spacing={2.5}>
          <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2.5} sx={{ alignItems: 'stretch' }}>
            <SurfaceCard title="Profil kampus" sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: '1rem', fontWeight: 700, color: C.ink }}>{uni.name}</Typography>
              <Typography sx={{ ...monoTextSx, color: C.meta, mt: 0.25, mb: 1.5 }}>{uni.id}</Typography>
              <Divider sx={{ borderColor: C.hairline, mb: 1 }} />
              <Row label="Wilayah" value={[uni.city, uni.province].filter(Boolean).join(', ')} />
              <Row label="Status" value={uni.is_active === false ? 'Nonaktif' : 'Aktif'} />
              <Row label="Domain email" value={uni.email_domain || 'Tanpa pembatasan domain'} />
              <Row
                label="Koordinat"
                value={
                  uni.latitude != null
                    ? `${Number(uni.latitude).toFixed(5)}, ${Number(uni.longitude).toFixed(5)}`
                    : 'Belum diisi'
                }
                mono
              />
              <Row label="Radius" value={uni.radius != null ? `${uni.radius} m` : '—'} />
              <Row label="Dibuat" value={uni.created_at ? formatDate(uni.created_at) : '—'} />
            </SurfaceCard>

            <SurfaceCard title="Titik dan radius kampus" sx={{ flex: 1, minWidth: 0 }}>
              {hasPoint ? (
                <CampusMap
                  latitude={uni.latitude}
                  longitude={uni.longitude}
                  radius={Number(uni.radius) || 0}
                  areas={locations}
                  height={300}
                  focusArea={focusArea}
                  activeAreaId={focusArea?.id || null}
                />
              ) : (
                <Typography sx={{ fontSize: '0.82rem', color: C.meta }}>
                  Kampus ini belum menyetel titik lokasi.
                </Typography>
              )}
            </SurfaceCard>
          </Stack>

          <SurfaceCard title={`Admin kampus (${admins.length})`} noPadding>
            {admins.length === 0 ? (
              <EmptyState
                title="Belum ada admin terafiliasi"
                description="Tetapkan akun admin lewat menu Pengguna."
              />
            ) : (
              <Stack divider={<Divider sx={{ borderColor: C.hairline }} />}>
                {admins.map((a) => (
                  <Stack
                    key={a.id}
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: 'center', px: 2.5, py: 1.5 }}
                  >
                    <Avatar sx={{ width: 30, height: 30, fontSize: '0.75rem', bgcolor: C.plum }}>
                      {(a.display_name || a.username || 'A')[0].toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography noWrap sx={{ fontSize: '0.84rem', fontWeight: 600, color: C.ink }}>
                        {a.display_name || a.username}
                      </Typography>
                      <Typography noWrap sx={{ fontSize: '0.72rem', color: C.meta }}>
                        {a.email || `@${a.username}`}
                        {a.phone ? ` · ${a.phone}` : ''}
                      </Typography>
                    </Box>
                    <StatusDotBadge
                      label={a.is_active === false ? 'Nonaktif' : 'Aktif'}
                      tone={a.is_active === false ? 'neutral' : 'success'}
                    />
                  </Stack>
                ))}
              </Stack>
            )}
          </SurfaceCard>

          <SurfaceCard title={`Lokasi kejadian (${locations.length})`} noPadding>
            {locations.length === 0 ? (
              <EmptyState
                title="Belum ada lokasi"
                description="Admin kampus menambahkan titik lokasi di portal kampus."
              />
            ) : (
              <Stack divider={<Divider sx={{ borderColor: C.hairline }} />}>
                {locations.map((l) => (
                  <Stack
                    key={l.id}
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: 'center', px: 2.5, py: 1.5 }}
                  >
                    <Box
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: '8px',
                        bgcolor: C.plumSoft,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Location size={15} variant="Linear" color={C.plum} />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography noWrap sx={{ fontSize: '0.84rem', fontWeight: 600, color: C.ink }}>
                        {l.name}
                      </Typography>
                      <Typography noWrap sx={{ fontSize: '0.72rem', color: C.meta }}>
                        {l.description || 'Tanpa keterangan'}
                      </Typography>
                    </Box>
                    <Typography sx={{ ...monoTextSx, fontSize: '0.72rem', color: C.meta }} noWrap>
                      {l.latitude != null
                        ? `${Number(l.latitude).toFixed(4)}, ${Number(l.longitude).toFixed(4)}`
                        : '—'}
                    </Typography>
                    <Typography sx={{ fontSize: '0.72rem', color: C.meta, minWidth: 56, textAlign: 'right' }}>
                      {l.radius ? `${l.radius} m` : '—'}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => setFocusArea(l)}
                      aria-label={`Tampilkan ${l.name} di peta`}
                      aria-pressed={focusArea?.id === l.id}
                      sx={actionIconSx(C.plum, C.plumSoft)}
                    >
                      <Eye size={16} variant="Linear" />
                    </IconButton>
                  </Stack>
                ))}
              </Stack>
            )}
          </SurfaceCard>
        </Stack>
      )}
    </Box>
  );
}
