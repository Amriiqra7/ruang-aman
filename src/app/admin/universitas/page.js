'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { Add } from 'iconsax-react';
import { superAdminService, formatDate } from '@/services/services';
import {
  C,
  EmptyState,
  StatusDotBadge,
  SurfaceCard,
  primaryBtnSx,
  secondaryBtnSx,
} from '@/components/dashboard/PortalUI';

export default function AdminUniversitasPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailRow, setDetailRow] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    superAdminService
      .universities()
      .then((data) => setRows(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat universitas.');
      });
  }, []);

  const openDetail = async (row) => {
    setDetailRow(row);
    setDetail(null);
    setDetailLoading(true);
    try {
      const res = await superAdminService.universityDetail(row.id);
      setDetail(res?.data || res);
    } catch (e) {
      setError(e.message || 'Detail universitas tidak dapat dimuat.');
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          component={Link}
          href="/admin/universitas/new"
          variant="contained"
          startIcon={<Add size={16} />}
          sx={primaryBtnSx}
        >
          Tambah universitas
        </Button>
      </Box>

      {error && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: '8px', fontSize: '0.82rem' }}>
          {error}
        </Alert>
      )}

      <SurfaceCard noPadding>
        {!rows ? (
          <Skeleton variant="rectangular" height={200} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="Belum ada universitas"
            description="Setujui pengajuan kampus atau tambahkan universitas secara langsung."
          />
        ) : (
          <Stack>
            {rows.map((row, idx) => (
              <Stack
                key={row.id}
                direction="row"
                spacing={1.75}
                sx={{
                  alignItems: 'center',
                  px: 2.5,
                  py: 2,
                  borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: C.ink }} noWrap>
                    {row.name}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: C.meta, mt: 0.25 }} noWrap>
                    {[row.city, row.province].filter(Boolean).join(', ') || 'Lokasi belum diisi'}
                    {row.created_at_iso ? ` · ${formatDate(row.created_at_iso)}` : ''}
                  </Typography>
                </Box>
                <StatusDotBadge
                  label={row.is_active === false ? 'Nonaktif' : 'Aktif'}
                  tone={row.is_active === false ? 'neutral' : 'success'}
                />
                <Button
                  size="small"
                  onClick={() => openDetail(row)}
                  sx={{ ...secondaryBtnSx, py: 0.4, px: 1.25, fontSize: '0.75rem', flexShrink: 0 }}
                >
                  Detail
                </Button>
              </Stack>
            ))}
          </Stack>
        )}
      </SurfaceCard>

      {/* Super Admin reads the campus profile, its admins and its incident
          locations here; location CRUD itself belongs to the campus admin. */}
      <Dialog
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        fullWidth
        maxWidth="sm"
        slotProps={{ paper: { sx: { borderRadius: '16px' } } }}
      >
        {detail && (
          <>
            <Box
              sx={{
                height: 4,
                bgcolor: detailRow?.is_active === false ? C.meta : C.emerald,
                borderTopLeftRadius: '16px',
                borderTopRightRadius: '16px',
              }}
            />
            <DialogTitle sx={{ pb: 0.5 }}>
              <Typography
                sx={{
                  fontFamily: 'var(--font-plus-jakarta), sans-serif',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: C.ink,
                }}
              >
                {detailRow?.name || 'Universitas'}
              </Typography>
              <Typography sx={{ fontFamily: C.mono, fontSize: '0.72rem', color: C.meta, mt: 0.25 }}>
                {detailRow?.id}
              </Typography>
            </DialogTitle>
            <DialogContent>
              {detailLoading ? (
                <Skeleton variant="rounded" height={180} />
              ) : (
                <Stack spacing={2.5}>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                      gap: 1.75,
                      pt: 1,
                    }}
                  >
                    {[
                      ['Wilayah', [detailRow?.city, detailRow?.province].filter(Boolean).join(', ') || '—'],
                      ['Status', detailRow?.is_active === false ? 'Nonaktif' : 'Aktif'],
                      [
                        'Koordinat',
                        detailRow?.latitude != null
                          ? `${Number(detailRow.latitude).toFixed(5)}, ${Number(detailRow.longitude).toFixed(5)}`
                          : 'Belum diisi',
                      ],
                      ['Radius', detailRow?.radius != null ? `${detailRow.radius} m` : '—'],
                      ['Domain email', detailRow?.email_domain || 'Tanpa pembatasan domain'],
                    ].map(([label, value]) => (
                      <Box key={label}>
                        <Typography sx={{ fontSize: '0.7rem', color: C.meta, fontWeight: 600 }}>
                          {label}
                        </Typography>
                        <Typography sx={{ fontSize: '0.85rem', color: C.ink, mt: 0.25 }}>
                          {value}
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  <Box sx={{ pt: 2, borderTop: `1px solid ${C.hairline}` }}>
                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: C.ink, mb: 1 }}>
                      Admin kampus ({detail?.admins?.length || 0})
                    </Typography>
                    {(detail?.admins || []).length === 0 ? (
                      <Typography sx={{ fontSize: '0.8rem', color: C.meta }}>
                        Belum ada admin terafiliasi.
                      </Typography>
                    ) : (
                      detail.admins.map((a) => (
                        <Stack key={a.id || a.user_id} direction="row" spacing={1.25} sx={{ alignItems: 'center', py: 0.75 }}>
                          <Typography sx={{ fontSize: '0.82rem', color: C.ink, flex: 1 }} noWrap>
                            {a.display_name || a.username}
                          </Typography>
                          <Typography sx={{ fontSize: '0.75rem', color: C.meta }} noWrap>
                            {a.email || `@${a.username}`}
                          </Typography>
                        </Stack>
                      ))
                    )}
                  </Box>

                  <Box sx={{ pt: 2, borderTop: `1px solid ${C.hairline}` }}>
                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: C.ink, mb: 1 }}>
                      Lokasi kejadian ({detail?.locations?.length || 0})
                    </Typography>
                    {(detail?.locations || []).length === 0 ? (
                      <Typography sx={{ fontSize: '0.8rem', color: C.meta }}>
                        Belum ada lokasi. Admin kampus menambahkannya di portal kampus.
                      </Typography>
                    ) : (
                      detail.locations.map((l) => (
                        <Stack key={l.id} direction="row" spacing={1.25} sx={{ alignItems: 'center', py: 0.75 }}>
                          <Typography sx={{ fontSize: '0.82rem', color: C.ink, flex: 1 }} noWrap>
                            {l.name}
                          </Typography>
                          <Typography sx={{ fontFamily: C.mono, fontSize: '0.72rem', color: C.meta }} noWrap>
                            {l.latitude != null
                              ? `${Number(l.latitude).toFixed(4)}, ${Number(l.longitude).toFixed(4)}`
                              : '—'}
                          </Typography>
                        </Stack>
                      ))
                    )}
                  </Box>
                </Stack>
              )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={() => setDetail(null)} sx={secondaryBtnSx}>
                Tutup
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
