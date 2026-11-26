'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Tooltip from '@mui/material/Tooltip';
import { Add, Edit2, Trash, Location } from 'iconsax-react';
import { withToast } from '@/services/toastAction';
import { FilterSelect } from './FilterSelect';
import {
  C,
  EmptyState,
  SurfaceCard,
  actionIconSx,
  primaryBtnSx,
  secondaryBtnSx,
  tableBodyCellSx,
  tableHeadCellSx,
} from './PortalUI';

// Shared list for /admin/locations (campus scope) and /admin/locations under
// super admin (optional university filter).
export default function LocationManager({ service, basePath, showUniversityFilter = false }) {
  const [rows, setRows] = useState(null);
  const [universities, setUniversities] = useState([]);
  const [universityFilter, setUniversityFilter] = useState('');
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    if (!showUniversityFilter) return;
    service
      .universities()
      .then((data) => setUniversities(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setUniversities([]));
  }, [service, showUniversityFilter]);

  const load = () => {
    const params = showUniversityFilter && universityFilter ? { university_id: universityFilter } : undefined;
    service
      .locations(params)
      .then((data) => setRows(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat lokasi kejadian.');
      });
  };

  useEffect(() => {
    load();
  }, [universityFilter]);

  const remove = async () => {
    if (!confirm) return;
    const target = confirm;
    setConfirm(null);
    const { ok } = await withToast(service.deleteLocation(target.id), {
      loading: 'Menghapus lokasi…',
      success: `Lokasi "${target.name}" dihapus.`,
    });
    if (ok) load();
  };

  const universityName = useMemo(() => {
    const map = new Map(universities.map((u) => [u.id, u.name]));
    return (id) => map.get(id) || '—';
  }, [universities]);

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ justifyContent: 'flex-end', mb: 2 }}>
        {showUniversityFilter && (
          <FilterSelect
            value={universityFilter}
            onChange={setUniversityFilter}
            label="Universitas"
            placeholder="Semua universitas"
            minWidth={220}
            options={[
              { value: '', label: 'Semua universitas' },
              ...universities.map((u) => ({ value: u.id, label: u.name })),
            ]}
          />
        )}
        <Button
          component={Link}
          href={`${basePath}/new`}
          variant="contained"
          startIcon={<Add size={16} />}
          sx={primaryBtnSx}
        >
          Tambah lokasi
        </Button>
      </Stack>

      {error && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: '8px', fontSize: '0.82rem' }}>
          {error}
        </Alert>
      )}

      <SurfaceCard noPadding>
        {!rows ? (
          <Skeleton variant="rectangular" height={240} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="Belum ada lokasi kejadian"
            description="Lokasi ini muncul sebagai pilihan pada formulir pelaporan dan peta panas kampus."
          />
        ) : (
          <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
            <Box component="thead">
              <Box component="tr">
                <Box component="th" sx={{ ...tableHeadCellSx, textAlign: 'left' }}>Lokasi</Box>
                {showUniversityFilter && (
                  <Box component="th" sx={{ ...tableHeadCellSx, textAlign: 'left' }}>Universitas</Box>
                )}
                <Box component="th" sx={{ ...tableHeadCellSx, textAlign: 'left' }}>Koordinat</Box>
                <Box component="th" sx={{ ...tableHeadCellSx, textAlign: 'right' }}>Aksi</Box>
              </Box>
            </Box>
            <Box component="tbody">
              {rows.map((row) => (
                <Box component="tr" key={row.id} sx={{ '&:hover': { bgcolor: C.subtle } }}>
                  <Box component="td" sx={tableBodyCellSx}>
                    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                      <Box
                        sx={{
                          width: 30,
                          height: 30,
                          borderRadius: '8px',
                          bgcolor: C.plumSoft,
                          color: C.plum,
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Location size={15} variant="Linear" color="currentColor" />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: C.ink }} noWrap>
                          {row.name}
                        </Typography>
                        <Typography sx={{ fontSize: '0.72rem', color: C.meta }} noWrap>
                          {row.description || 'Tanpa keterangan'}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                  {showUniversityFilter && (
                    <Box component="td" sx={{ ...tableBodyCellSx, color: C.muted }}>
                      {universityName(row.university_id)}
                    </Box>
                  )}
                  <Box component="td" sx={{ ...tableBodyCellSx, color: C.muted, whiteSpace: 'nowrap' }}>
                    {row.latitude != null && row.longitude != null
                      ? `${Number(row.latitude).toFixed(5)}, ${Number(row.longitude).toFixed(5)}`
                      : '—'}
                  </Box>
                  <Box component="td" sx={{ ...tableBodyCellSx, textAlign: 'right' }}>
                    <Stack direction="row" spacing={0.25} sx={{ justifyContent: 'flex-end' }}>
                      <IconButton
                        component={Link}
                        href={`${basePath}/${row.id}/edit`}
                        size="small"
                        aria-label={`Ubah ${row.name}`}
                        sx={actionIconSx(C.plum, C.plumSoft)}
                      >
                        <Edit2 size={16} variant="Linear" />
                      </IconButton>
                      <Tooltip title="Hapus lokasi">
                        <IconButton
                          size="small"
                          onClick={() => setConfirm(row)}
                          aria-label={`Hapus ${row.name}`}
                          sx={actionIconSx(C.rust, C.rustSoft)}
                        >
                          <Trash size={16} variant="Linear" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        )}
      </SurfaceCard>

      <Dialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        slotProps={{ paper: { sx: { borderRadius: '10px', p: 1, maxWidth: 420 } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', color: C.ink }}>Hapus lokasi?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.84rem', color: C.muted, lineHeight: 1.6 }}>
            <strong>{confirm?.name}</strong> akan dihapus dari master lokasi kampus. Laporan lama yang
            memakainya tidak berubah.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2 }}>
          <Button onClick={() => setConfirm(null)} sx={secondaryBtnSx}>
            Batal
          </Button>
          <Button
            variant="contained"
            onClick={remove}
            sx={{ ...primaryBtnSx, bgcolor: C.rust, '&:hover': { bgcolor: '#991B1B' } }}
          >
            Hapus
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
