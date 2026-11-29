'use client';

import { useMemo } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Skeleton from '@mui/material/Skeleton';
import { Location } from 'iconsax-react';
import { C, SurfaceCard, monoTextSx } from './PortalUI';

// Every recorded point of the campus, including the ones the heatmap masks.
// Kept separate from the heat data so a masked area still shows up here as a
// place (name and coordinates only, never a report count).
export default function CampusLocations({ rows = null, campus = null, loading = false }) {
  const placed = useMemo(
    () => (rows || []).filter((r) => r.latitude != null && r.longitude != null),
    [rows]
  );

  if (loading) {
    return (
      <SurfaceCard title="Lokasi di kampus ini" noPadding>
        <Skeleton variant="rectangular" height={140} />
      </SurfaceCard>
    );
  }

  const list = rows || [];

  return (
    <SurfaceCard title={`Lokasi di kampus ini${rows ? ` · ${list.length}` : ''}`} noPadding>
      {list.length === 0 ? (
        <Box sx={{ px: 2.5, py: 3 }}>
          <Typography sx={{ fontSize: '0.84rem', fontWeight: 600, color: C.muted }}>
            Belum ada lokasi terdaftar
          </Typography>
          <Typography sx={{ fontSize: '0.78rem', color: C.meta, mt: 0.4, lineHeight: 1.6 }}>
            Lokasi kejadian diisi oleh admin kampus. Laporan tanpa lokasi tetap masuk agregat,
            tetapi tidak bisa dipetakan.
          </Typography>
        </Box>
      ) : (
        <Stack>
          {list.map((r, idx) => (
            <Stack
              key={r.id || r.name || idx}
              direction="row"
              spacing={1.5}
              sx={{
                alignItems: 'center',
                px: 2.5,
                py: 1.35,
                borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
              }}
            >
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '8px',
                  bgcolor: C.plumSoft,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Location size={14} variant="Linear" color={C.plum} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ fontSize: '0.84rem', fontWeight: 600, color: C.ink }}>
                  {r.name || r.campus_area || 'Lokasi tanpa nama'}
                </Typography>
                {r.description && (
                  <Typography noWrap sx={{ fontSize: '0.72rem', color: C.meta, mt: 0.15 }}>
                    {r.description}
                  </Typography>
                )}
              </Box>
              {r.latitude != null && r.longitude != null ? (
                <Typography
                  sx={{ ...monoTextSx, fontSize: '0.7rem', color: C.meta, flexShrink: 0 }}
                  noWrap
                >
                  {Number(r.latitude).toFixed(4)}, {Number(r.longitude).toFixed(4)}
                </Typography>
              ) : (
                <Typography sx={{ fontSize: '0.7rem', color: C.meta, flexShrink: 0 }}>
                  tanpa titik
                </Typography>
              )}
              {r.radius ? (
                <Typography
                  sx={{
                    fontSize: '0.7rem',
                    color: C.meta,
                    flexShrink: 0,
                    minWidth: 46,
                    textAlign: 'right',
                  }}
                >
                  {r.radius} m
                </Typography>
              ) : null}
            </Stack>
          ))}
        </Stack>
      )}

      {rows && campus ? (
        <Box
          sx={{
            px: 2.5,
            py: 1.4,
            borderTop: `1px solid ${C.hairline}`,
            bgcolor: C.canvas,
          }}
        >
          <Typography sx={{ fontSize: '0.72rem', color: C.meta }}>
            {placed.length} dari {list.length} lokasi punya koordinat
            {campus.name ? ` · ${campus.name}` : ''}
            {campus.radius ? ` · radius kampus ${campus.radius} m` : ''}
          </Typography>
        </Box>
      ) : null}
    </SurfaceCard>
  );
}
