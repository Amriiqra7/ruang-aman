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
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableContainer from '@mui/material/TableContainer';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import { Add, SearchNormal1 } from 'iconsax-react';
import { superAdminService, formatDate } from '@/services/services';
import { withToast } from '@/services/toastAction';
import { FilterSelect } from '@/components/dashboard/FilterSelect';
import {
  C,
  EmptyState,
  LabeledField,
  StatusDotBadge,
  SurfaceCard,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
  tableBodyCellSx,
  tableHeadCellSx,
} from '@/components/dashboard/PortalUI';

const ROLE_LABEL = {
  pelapor: 'Pelapor',
  saksi: 'Saksi',
  satgas: 'Satgas',
  admin: 'Admin kampus',
  super_admin: 'Super Admin',
};

const ROLE_TONE = {
  super_admin: 'danger',
  admin: 'info',
  satgas: 'success',
  pelapor: 'neutral',
  saksi: 'warning',
};

const AVATAR_COLORS = ['#4338CA', '#0F766E', '#1D4ED8', '#B45309', '#7C3AED'];

export default function PenggunaPage() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [pendingToggle, setPendingToggle] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [universities, setUniversities] = useState([]);
  const [universityFilter, setUniversityFilter] = useState('');

  useEffect(() => {
    superAdminService
      .universities()
      .then((data) => setUniversities(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setUniversities([]));
  }, []);

  const load = () => {
    superAdminService
      .users(universityFilter ? { university_id: universityFilter } : undefined)
      .then((data) => setUsers(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        setUsers([]);
        setError(e.message || 'Gagal memuat daftar pengguna.');
      });
  };

  useEffect(() => {
    load();
  }, [universityFilter]);

  const isActive = (u) => u.is_active ?? u.active ?? true;

  const handleToggle = async () => {
    if (!pendingToggle) return;
    const target = pendingToggle;
    const wasActive = isActive(target);
    setPendingToggle(null);
    const { ok } = await withToast(superAdminService.toggleUser(target.id || target.user_id), {
      loading: 'Mengubah akses akun…',
      success: `Akun @${target.username} ${wasActive ? 'dinonaktifkan' : 'diaktifkan'}.`,
    });
    if (ok) load();
  };

  const filteredUsers = useMemo(() => {
    if (!users) return null;
    return users.filter((u) => {
      const matchRole = !roleFilter || u.role === roleFilter;
      const q = search.toLowerCase();
      const matchQuery =
        !q ||
        u.username?.toLowerCase().includes(q) ||
        u.display_name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q);
      return matchRole && matchQuery;
    });
  }, [users, roleFilter, search]);

  const hasFilter = search || roleFilter || universityFilter;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          component={Link}
          href="/admin/pengguna/new"
          variant="contained"
          startIcon={<Add size={16} />}
          sx={primaryBtnSx}
        >
          Tambah pengguna
        </Button>
      </Box>

      {error && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: '8px', fontSize: '0.82rem' }}>
          {error}
        </Alert>
      )}

      <SurfaceCard noPadding>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.25}
          sx={{ p: 2, borderBottom: `1px solid ${C.hairline}` }}
        >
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
          <FilterSelect
            value={roleFilter}
            onChange={setRoleFilter}
            label="Peran"
            minWidth={180}
            options={[
              { value: '', label: 'Semua peran' },
              { value: 'super_admin', label: 'Super Admin' },
              { value: 'admin', label: 'Admin kampus' },
              { value: 'satgas', label: 'Satgas' },
              { value: 'pelapor', label: 'Pelapor' },
            ]}
          />
          <FilterSelect
            value={universityFilter}
            onChange={setUniversityFilter}
            label="Universitas"
            placeholder="Semua universitas"
            minWidth={180}
            options={[
              { value: '', label: 'Semua universitas' },
              ...universities.map((u) => ({ value: u.id, label: u.name })),
            ]}
          />
          {hasFilter && (
            <Button
              onClick={() => {
                setSearch('');
                setRoleFilter('');
                setUniversityFilter('');
              }}
              sx={{ ...secondaryBtnSx, whiteSpace: 'nowrap', flexShrink: 0 }}
            >
              Reset
            </Button>
          )}
        </Stack>

        {!filteredUsers ? (
          <Skeleton variant="rectangular" height={280} />
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            title="Tidak ada pengguna yang cocok"
            description="Ubah kata kunci pencarian atau pilih peran lain."
          />
        ) : (
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table sx={{ minWidth: { xs: 0, sm: 760 } }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={tableHeadCellSx}>Pengguna</TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                    Peran
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                    Status akun
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', md: 'table-cell' } }}>
                    Terdaftar
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, textAlign: 'right' }}>Akses</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredUsers.map((u, idx) => {
                  const active = isActive(u);
                  const name = u.display_name || u.username || 'Pengguna';
                  return (
                    <TableRow
                      key={u.id || u.user_id}
                      hover
                      sx={{
                        height: 52,
                        opacity: active ? 1 : 0.62,
                        '&:hover': { bgcolor: C.subtle },
                        '&:last-child td': { borderBottom: 'none' },
                      }}
                    >
                      <TableCell sx={tableBodyCellSx}>
                        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                          <Avatar
                            sx={{
                              width: 28,
                              height: 28,
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              bgcolor: AVATAR_COLORS[idx % AVATAR_COLORS.length],
                            }}
                          >
                            {name.charAt(0).toUpperCase()}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              noWrap
                              sx={{ fontSize: '0.84rem', fontWeight: 600, color: C.ink }}
                            >
                              {name}
                            </Typography>
                            <Typography noWrap sx={{ fontSize: '0.72rem', color: C.meta }}>
                              {u.email || `@${u.username}`}
                            </Typography>
                            <Box sx={{ mt: 0.5, display: { xs: 'block', sm: 'none' } }}>
                              <StatusDotBadge
                                label={ROLE_LABEL[u.role] || u.role}
                                tone={ROLE_TONE[u.role] || 'neutral'}
                              />
                            </Box>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell
                        sx={{ ...tableBodyCellSx, display: { xs: 'none', sm: 'table-cell' } }}
                      >
                        <StatusDotBadge
                          label={ROLE_LABEL[u.role] || u.role}
                          tone={ROLE_TONE[u.role] || 'neutral'}
                        />
                      </TableCell>
                      <TableCell
                        sx={{ ...tableBodyCellSx, display: { xs: 'none', sm: 'table-cell' } }}
                      >
                        <StatusDotBadge
                          label={active ? 'Aktif' : 'Nonaktif'}
                          tone={active ? 'success' : 'neutral'}
                        />
                      </TableCell>
                      <TableCell
                        sx={{
                          ...tableBodyCellSx,
                          color: C.muted,
                          whiteSpace: 'nowrap',
                          display: { xs: 'none', md: 'table-cell' },
                        }}
                      >
                        {u.created_at_iso ? formatDate(u.created_at_iso) : '—'}
                      </TableCell>
                      <TableCell sx={{ ...tableBodyCellSx, textAlign: 'right' }}>
                        <IosSwitch
                          checked={active}
                          onChange={() => setPendingToggle(u)}
                          color={C.emerald}
                          slotProps={{ input: { 'aria-label': `Ubah akses @${u.username}` } }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </SurfaceCard>

      <Dialog
        open={Boolean(pendingToggle)}
        onClose={() => setPendingToggle(null)}
        slotProps={{ paper: { sx: { borderRadius: '8px', p: 1, maxWidth: 440 } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', color: C.ink }}>
          {pendingToggle && isActive(pendingToggle) ? 'Nonaktifkan akun?' : 'Aktifkan kembali akun?'}
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.84rem', color: C.muted, lineHeight: 1.6 }}>
            {pendingToggle && isActive(pendingToggle) ? (
              <>
                <strong>@{pendingToggle?.username}</strong> tidak dapat masuk sampai akun diaktifkan
                kembali. Riwayat kasus dan catatan internalnya tetap utuh.
              </>
            ) : (
              <>
                <strong>@{pendingToggle?.username}</strong> dapat kembali masuk dan menjalankan tugas
                sesuai perannya.
              </>
            )}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2 }}>
          <Button onClick={() => setPendingToggle(null)} sx={secondaryBtnSx}>
            Batal
          </Button>
          <Button
            variant="contained"
            onClick={handleToggle}
            sx={
              pendingToggle && isActive(pendingToggle)
                ? { ...primaryBtnSx, bgcolor: C.rust, '&:hover': { bgcolor: '#991B1B' } }
                : primaryBtnSx
            }
          >
            {pendingToggle && isActive(pendingToggle) ? 'Nonaktifkan' : 'Aktifkan'}
          </Button>
        </DialogActions>
      </Dialog>


    </Box>
  );
}