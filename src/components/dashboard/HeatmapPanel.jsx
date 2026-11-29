'use client';

import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import { Danger, Warning2, ShieldSecurity, ShieldTick, InfoCircle } from 'iconsax-react';
import CampusMap from './CampusMap';
import CampusLocations from './CampusLocations';
import { C, EmptyState, SurfaceCard, monoTextSx } from './PortalUI';

const RISK = {
  tinggi: { color: '#8E3A26', bg: '#FBE6E0', icon: Danger },
  sedang: { color: '#9A6A12', bg: '#FBF1DD', icon: Warning2 },
  rendah: { color: '#3F7D5A', bg: '#E4F2E9', icon: ShieldSecurity },
};

// Circles are not part of the payload. The server's `radius` is the only
// trusted size; this is just the floor for an area with no location record.
const AREA_RADIUS = 110;

// Read-only risk view shared by every role. The campus always comes from the
// account (JWT), except for Super Admin which must pass one in. `campus` is the
// campus point from the public university list and frames the map; `locations`
// is the campus' own location list, listed even when reports are masked.
export default function HeatmapPanel({
  service,
  universityId = '',
  requiresUniversity = false,
  height = 340,
  campus = null,
  locations = null,
}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (requiresUniversity && !universityId) {
      setData(null);
      setError('');
      return undefined;
    }
    let alive = true;
    setData(null);
    setError('');
    service
      .heatmap({ k: 5, university_id: universityId || undefined })
      .then((res) => alive && setData(res?.data || res))
      .catch((e) => alive && setError(e.message || 'Area rawan belum dapat dimuat.'));
    return () => {
      alive = false;
    };
  }, [service, universityId, requiresUniversity]);

  const areas = Array.isArray(data?.visible_areas) ? data.visible_areas : [];

  // A heat circle must cover the same ground as the location it describes, so
  // its radius comes from the location record — first the one the server sent
  // with the area, then the campus location list, then the floor above.
  const radiusByLocation = useMemo(() => {
    const map = new Map();
    (locations || []).forEach((l) => {
      if (l.id) map.set(String(l.id), Number(l.radius) || 0);
    });
    return map;
  }, [locations]);

  // Reported spots, ordered by how many reports they hold.
  const spots = useMemo(
    () =>
      areas
        .filter((a) => a.latitude != null && a.longitude != null)
        .map((a) => ({
          id: a.location_id || a.campus_area,
          name: a.campus_area || a.area_name,
          latitude: a.latitude,
          longitude: a.longitude,
          radius:
            Number(a.radius || a.location_radius) ||
            radiusByLocation.get(String(a.location_id)) ||
            AREA_RADIUS,
          reports_count: a.report_count ?? a.reports_count ?? 0,
          risk_level: a.risk_level,
        })),
    [areas, radiusByLocation]
  );

  // Time bands live per area, so the chart sums them across visible areas.
  const distribution = useMemo(() => {
    const totals = {};
    areas.forEach((a) => {
      Object.entries(a.time_distribution || {}).forEach(([band, count]) => {
        totals[band] = (totals[band] || 0) + (Number(count) || 0);
      });
    });
    return Object.entries(totals).map(([label, count]) => ({ label, count }));
  }, [areas]);

  // Pins for every registered campus location. Report counts stay out: a
  // masked location must not leak how many reports it holds, only where it is.
  // A location that already has a heat circle is skipped — drawing both left
  // two circles of different sizes on the same spot.
  const placePins = useMemo(() => {
    const reported = new Set(spots.map((s) => String(s.id)));
    return (locations || [])
      .filter((l) => l.latitude != null && l.longitude != null)
      .filter((l) => !reported.has(String(l.id)))
      .map((l) => ({
        id: l.id || l.name,
        name: l.name || l.campus_area || 'Lokasi',
        latitude: l.latitude,
        longitude: l.longitude,
        radius: Number(l.radius) || 120,
      }));
  }, [locations, spots]);

  const maxCount = Math.max(1, ...distribution.map((d) => d.count || 0));

  if (requiresUniversity && !universityId) {
    return (
      <SurfaceCard noPadding>
        <EmptyState
          title="Pilih universitas dulu"
          description="Peta area rawan dibaca per kampus. Pilih universitas yang ingin dilihat."
        />
      </SurfaceCard>
    );
  }

  if (!data && !error) {
    return (
      <Stack spacing={2}>
        <Skeleton variant="rounded" height={height} sx={{ borderRadius: '10px' }} />
        <Skeleton variant="rounded" height={72} sx={{ borderRadius: '10px' }} />
      </Stack>
    );
  }

  if (error) {
    return (
      <Alert severity="info" sx={{ borderRadius: '8px', fontSize: '0.82rem' }}>
        {error}
      </Alert>
    );
  }

  return (
    <Stack spacing={2}>
      {/* The map always draws; the privacy text below is the only caveat, shown
          as a note rather than replacing the map. The campus point keeps the
          viewport on the right campus when every area is still masked. */}
      <CampusMap
        areas={[...spots, ...placePins]}
        height={height}
        latitude={campus?.latitude}
        longitude={campus?.longitude}
        radius={campus?.radius || 0}
      />

      <Alert
        severity="info"
        icon={<ShieldTick size={18} variant="Bulk" />}
        sx={{
          borderRadius: '8px',
          fontSize: '0.8rem',
          py: 0.5,
          alignItems: 'center',
          '& .MuiAlert-icon': { alignItems: 'center', mr: 1 },
          '& .MuiAlert-message': { py: 0.4 },
        }}
      >
        {data?.privacy_notice ||
          'Area dengan laporan terlalu sedikit disamarkan agar tidak mengidentifikasi individu.'}
      </Alert>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.7fr) minmax(0, 1fr)' },
        }}
      >
        <SurfaceCard title="Area yang perlu diwaspadai" noPadding>
          {areas.length === 0 ? (
            <EmptyState
              title="Belum ada area"
              description="Laporan pada kampus ini belum mencapai ambang privasi."
            />
          ) : (
            <Stack>
              {areas.map((a, idx) => {
                const tone = RISK[String(a.risk_level || '').toLowerCase()] || RISK.sedang;
                const RiskIcon = tone.icon;
                const count = a.report_count ?? a.reports_count ?? 0;
                return (
                  <Stack
                    key={a.location_id || a.campus_area || idx}
                    direction="row"
                    spacing={1.5}
                    sx={{
                      alignItems: 'flex-start',
                      px: 2.5,
                      py: 1.6,
                      borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: C.ink }}>
                        {a.campus_area || a.area_name || 'Area kampus'}
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: C.meta, mt: 0.25 }}>
                        {count} laporan agregat
                        {a.meets_k_anonymity === false ? ' · di bawah ambang privasi' : ''}
                      </Typography>
                      {a.time_distribution && Object.keys(a.time_distribution).length > 0 && (
                        <Typography sx={{ fontSize: '0.72rem', color: C.meta, mt: 0.3 }}>
                          {Object.entries(a.time_distribution)
                            .map(([band, n]) => `${band} ${n}`)
                            .join(' · ')}
                        </Typography>
                      )}
                      {a.latitude != null && a.longitude != null && (
                        <Typography
                          sx={{ ...monoTextSx, fontSize: '0.68rem', color: C.meta, mt: 0.4 }}
                        >
                          {Number(a.latitude).toFixed(5)}, {Number(a.longitude).toFixed(5)}
                        </Typography>
                      )}
                    </Box>
                    <Chip
                      icon={<RiskIcon size={13} variant="Bold" />}
                      label={a.risk_level || 'Sedang'}
                      size="small"
                      sx={{
                        bgcolor: tone.bg,
                        color: tone.color,
                        fontWeight: 700,
                        fontSize: '0.7rem',
                        height: 22,
                        textTransform: 'capitalize',
                        flexShrink: 0,
                        '& .MuiChip-icon': { color: 'inherit', ml: '6px', mr: '-4px' },
                      }}
                    />
                  </Stack>
                );
              })}
            </Stack>
          )}
        </SurfaceCard>

        <Stack spacing={2}>
          <SurfaceCard title="Kapan laporan muncul">
            {distribution.length === 0 ? (
              <Typography sx={{ fontSize: '0.8rem', color: C.meta }}>
                Data belum tersedia.
              </Typography>
            ) : (
              <Stack spacing={1.4}>
                {distribution.map((d) => (
                  <Box key={d.label}>
                    <Stack direction="row" sx={{ mb: 0.5, justifyContent: 'space-between' }}>
                      <Typography sx={{ fontSize: '0.78rem', color: C.muted }}>{d.label}</Typography>
                      <Typography sx={{ ...monoTextSx, fontSize: '0.78rem', color: C.meta }}>
                        {d.count}
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={((d.count || 0) / maxCount) * 100}
                      sx={{
                        height: 6,
                        borderRadius: 99,
                        bgcolor: C.subtle,
                        '& .MuiLinearProgress-bar': { bgcolor: C.plum, borderRadius: 99 },
                      }}
                    />
                  </Box>
                ))}
              </Stack>
            )}
          </SurfaceCard>

          <SurfaceCard title="Area disamarkan">
            <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
              <Box sx={{ color: C.meta, mt: '1px' }}>
                <InfoCircle size={15} variant="Bulk" />
              </Box>
              <Typography sx={{ fontSize: '0.78rem', color: C.muted, lineHeight: 1.6 }}>
                <strong>{data?.masked_areas_count ?? 0} area</strong> ·{' '}
                {data?.masked_reports_total ?? 0} laporan disembunyikan supaya identitas pelapor
                tidak bisa dilacak.
              </Typography>
            </Stack>
          </SurfaceCard>
        </Stack>
      </Box>

      {/* Every recorded point of the campus, masked ones included: the heat view
          hides counts, this one only hides nothing about places. */}
      <CampusLocations rows={locations} campus={campus} />
    </Stack>
  );
}
