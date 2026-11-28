'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import IosSwitch from '@/components/dashboard/IosSwitch';
import TablePager from '@/components/dashboard/TablePager';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableContainer from '@mui/material/TableContainer';
import { Add, Edit2, SearchNormal1 } from 'iconsax-react';
import { campusAdminService, listRows, listMeta } from '@/services/services';
import { withToast } from '@/services/toastAction';
import {
  C,
  EmptyState,
  StatusDotBadge,
  SurfaceCard,
  actionIconSx,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
  tableBodyCellSx,
  tableHeadCellSx,
} from '@/components/dashboard/PortalUI';

const isActive = (u) => u.is_active ?? u.active ?? true;

export default function SatgasKampusPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [pendingToggle, setPendingToggle] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, totalItems: 0 });

  useEffect(() => {
    campusAdminService
      .satgas({ page, limit: 20 })
      .then((data) => {
        setRows(listRows(data));
        setMeta(listMeta(data));
      })
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat akun Satgas.');
      });
  }, [page]);

  const toggle = async () => {
    if (!pendingToggle) return;
    const target = pendingToggle;
    const wasActive = isActive(target);
    setPendingToggle(null);
    const { ok } = await withToast(campusAdminService.toggleSatgas(target.id || target.user_id), {
      loading: 'Mengubah status akun…',
      success: `Akun @${target.username} ${wasActive ? 'dinonaktifkan' : 'diaktifkan'}.`,
    });
    if (!ok) return;
    setRows((list) =>
      (list || []).map((u) =>
        (u.id || u.user_id) === (target.id || target.user_id) ? { ...u, is_active: !wasActive } : u
      )
    );
  };

  const filtered = useMemo(() => {
    if (!rows) return null;
    const q = search.trim().toLowerCase();
    return rows.filter(
      (u) =>
        !q ||
        u.username?.toLowerCase().includes(q) ||
        u.display_name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q)
    );
  }, [rows, search]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          component={Link}
          href="/admin-universitas/satgas/new"
          variant="contained"
          startIcon={<Add size={16} />}
          sx={primaryBtnSx}
        >
          Tambah Satgas
        </Button>
      </Box>

      {error && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: '8px', fontSize: '0.82rem' }}>
          {error}
        </Alert>
      )}

      <SurfaceCard noPadding>
        <Box sx={{ p: 2, borderBottom: `1px solid ${C.hairline}` }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Cari nama, username, atau email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchNormal1 size={15} variant="Linear" color={C.meta} />
                  </InputAdornment>
                ),
              },
            }}
            sx={inputSx}
          />
        </Box>

        {!filtered ? (
          <Skeleton variant="rectangular" height={220} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Belum ada akun Satgas"
            description="Tambahkan petugas Satgas agar mereka bisa menerima kasus kampus."
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={tableHeadCellSx}>Pengguna</TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                    Unit Lokasi
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                    Status
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, textAlign: 'right' }}>Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((u) => (
                  <TableRow
                    key={u.id || u.user_id}
                    hover
                    sx={{ '&:hover': { bgcolor: C.subtle }, '&:last-child td': { borderBottom: 'none' } }}
                  >
                    <TableCell sx={tableBodyCellSx}>
                      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                        <Avatar
                          sx={{ width: 30, height: 30, fontSize: '0.75rem', bgcolor: C.plum, color: '#fff' }}
                        >
                          {(u.display_name || u.username || 'S')[0].toUpperCase()}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography sx={{ fontSize: '0.84rem', fontWeight: 600, color: C.ink }} noWrap>
                            {u.display_name || u.username}
                          </Typography>
                          <Typography sx={{ fontSize: '0.72rem', color: C.meta }} noWrap>
                            @{u.username}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell
                      sx={{ ...tableBodyCellSx, color: C.muted, display: { xs: 'none', sm: 'table-cell' } }}
                    >
                      {u.location_name || '—'}
                    </TableCell>
                    <TableCell sx={{ ...tableBodyCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                      <StatusDotBadge
                        label={isActive(u) ? 'Aktif' : 'Nonaktif'}
                        tone={isActive(u) ? 'success' : 'neutral'}
                      />
                    </TableCell>
                    <TableCell sx={{ ...tableBodyCellSx, textAlign: 'right' }}>
                      <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end', alignItems: 'center' }}>
                        <IosSwitch
                          checked={isActive(u)}
                          onChange={() => setPendingToggle(u)}
                          slotProps={{ input: { 'aria-label': `Ubah status ${u.username}` } }}
                        />
                        <IconButton
                          component={Link}
                          href={`/admin-universitas/satgas/${u.id || u.user_id}/edit`}
                          size="small"
                          aria-label={`Ubah ${u.username}`}
                          sx={actionIconSx(C.plum, C.plumSoft)}
                        >
                          <Edit2 size={16} variant="Linear" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        <TablePager
          page={meta.page}
          totalPages={meta.totalPages}
          totalItems={meta.totalItems}
          onChange={setPage}
          unit="akun"
        />
      </SurfaceCard>

      <Dialog
        open={Boolean(pendingToggle)}
        onClose={() => setPendingToggle(null)}
        slotProps={{ paper: { sx: { borderRadius: '10px', p: 1, maxWidth: 400 } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', color: C.ink }}>
          {pendingToggle && isActive(pendingToggle) ? 'Nonaktifkan akun?' : 'Aktifkan akun?'}
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.84rem', color: C.muted, lineHeight: 1.6 }}>
            {pendingToggle && isActive(pendingToggle)
              ? `Akun @${pendingToggle.username} tidak akan bisa masuk, tetapi riwayat penanganan kasusnya tetap tersimpan.`
              : `Akun @${pendingToggle?.username} akan dapat masuk kembali dan menerima kasus kampus.`}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2 }}>
          <Button onClick={() => setPendingToggle(null)} sx={secondaryBtnSx}>
            Batal
          </Button>
          <Button variant="contained" onClick={toggle} sx={primaryBtnSx}>
            Lanjutkan
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
