'use client';

import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Switch from '@mui/material/Switch';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableContainer from '@mui/material/TableContainer';
import Drawer from '@mui/material/Drawer';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import { Add, SearchNormal1 } from 'iconsax-react';
import { adminService, formatDate } from '@/services/services';
import { withToast } from '@/services/toastAction';
import {
  C,
  EmptyState,
  LabeledField,
  PageHeader,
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
  super_admin: 'Admin',
};

const ROLE_TONE = {
  super_admin: 'info',
  satgas: 'success',
  pelapor: 'neutral',
  saksi: 'warning',
};

const EMPTY_USER = {
  username: '',
  password: '',
  display_name: '',
  role: 'satgas',
  email: '',
  phone: '',
};

const AVATAR_COLORS = ['#514B7D', '#305F4E', '#3F6DB3', '#9A6A12', '#7A5C8E'];

export default function PenggunaPage() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [pendingToggle, setPendingToggle] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [openAddModal, setOpenAddModal] = useState(false);
  const [addForm, setAddForm] = useState(EMPTY_USER);
  const [addBusy, setAddBusy] = useState(false);

  const load = () => {
    adminService
      .users()
      .then((data) => setUsers(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        setUsers([]);
        setError(e.message || 'Gagal memuat daftar pengguna.');
      });
  };

  useEffect(() => {
    load();
  }, []);

  const isActive = (u) => u.is_active ?? u.active ?? true;

  const handleToggle = async () => {
    if (!pendingToggle) return;
    const target = pendingToggle;
    const wasActive = isActive(target);
    setPendingToggle(null);
    const { ok } = await withToast(adminService.toggleUser(target.id || target.user_id), {
      loading: 'Mengubah akses akun…',
      success: `Akun @${target.username} ${wasActive ? 'dinonaktifkan' : 'diaktifkan'}.`,
    });
    if (ok) load();
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!addForm.username.trim() || !addForm.password) return;
    setAddBusy(true);
    const username = addForm.username.trim();
    const { ok } = await withToast(
      adminService.createUser({
        ...addForm,
        username,
        display_name: addForm.display_name.trim() || undefined,
        email: addForm.email.trim() || undefined,
        phone: addForm.phone.trim() || undefined,
      }),
      { loading: 'Menambahkan pengguna…', success: `Pengguna baru @${username} ditambahkan.` }
    );
    setAddBusy(false);
    if (!ok) return;
    setOpenAddModal(false);
    setAddForm(EMPTY_USER);
    load();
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

  const hasFilter = search || roleFilter;

  return (
    <Box>
      <PageHeader
        title="Pengguna"
        subtitle="Kelola akses Satgas, administrator, dan pelapor terdaftar. Menonaktifkan akun tidak menghapus data kasus."
        action={
          <Button
            variant="contained"
            startIcon={<Add size={16} />}
            onClick={() => setOpenAddModal(true)}
            sx={primaryBtnSx}
          >
            Tambah pengguna
          </Button>
        }
      />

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
          <TextField
            select
            size="small"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            slotProps={{
              select: {
                displayEmpty: true,
                renderValue: (v) => (v ? ROLE_LABEL[v] || v : 'Semua peran'),
              },
            }}
            sx={{ ...inputSx, minWidth: { sm: 170 } }}
          >
            <MenuItem value="">Semua peran</MenuItem>
            <MenuItem value="super_admin">Admin</MenuItem>
            <MenuItem value="satgas">Satgas</MenuItem>
            <MenuItem value="pelapor">Pelapor</MenuItem>
          </TextField>
          {hasFilter && (
            <Button
              onClick={() => {
                setSearch('');
                setRoleFilter('');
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
                        <Switch
                          checked={active}
                          onChange={() => setPendingToggle(u)}
                          size="small"
                          slotProps={{ input: { 'aria-label': `Ubah akses @${u.username}` } }}
                          sx={{
                            '& .MuiSwitch-switchBase.Mui-checked': { color: C.emerald },
                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                              backgroundColor: C.emerald,
                            },
                          }}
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

      <Drawer
        anchor="right"
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
        slotProps={{ paper: { sx: { width: { xs: '100%', sm: 440 }, boxShadow: 'none' } } }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Box
            sx={{
              px: 2.5,
              minHeight: 56,
              display: 'flex',
              alignItems: 'center',
              borderBottom: `1px solid ${C.line}`,
            }}
          >
            <Typography sx={{ fontSize: '0.95rem', fontWeight: 600, color: C.ink }}>
              Tambah pengguna
            </Typography>
          </Box>

          <Box
            component="form"
            onSubmit={handleCreateUser}
            sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}
          >
            <Stack spacing={1.75} sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>
              <LabeledField label="Peran">
                <TextField
                  select
                  fullWidth
                  size="small"
                  required
                  value={addForm.role}
                  onChange={(e) => setAddForm((f) => ({ ...f, role: e.target.value }))}
                  sx={inputSx}
                >
                  <MenuItem value="satgas">Satgas Kampus</MenuItem>
                  <MenuItem value="super_admin">Administrator</MenuItem>
                  <MenuItem value="pelapor">Pelapor teridentifikasi</MenuItem>
                </TextField>
              </LabeledField>
              <LabeledField label="Username">
                <TextField
                  fullWidth
                  size="small"
                  required
                  placeholder="satgas_siti"
                  value={addForm.username}
                  onChange={(e) => setAddForm((f) => ({ ...f, username: e.target.value }))}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Kata sandi awal">
                <TextField
                  fullWidth
                  size="small"
                  type="password"
                  required
                  placeholder="Minimal 6 karakter"
                  value={addForm.password}
                  onChange={(e) => setAddForm((f) => ({ ...f, password: e.target.value }))}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Nama tampilan">
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Siti Fatimah, M.Psi"
                  value={addForm.display_name}
                  onChange={(e) => setAddForm((f) => ({ ...f, display_name: e.target.value }))}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Email (opsional)">
                <TextField
                  fullWidth
                  size="small"
                  type="email"
                  value={addForm.email}
                  onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Telepon / WhatsApp (opsional)">
                <TextField
                  fullWidth
                  size="small"
                  value={addForm.phone}
                  onChange={(e) => setAddForm((f) => ({ ...f, phone: e.target.value }))}
                  sx={inputSx}
                />
              </LabeledField>
            </Stack>

            <Stack
              direction="row"
              spacing={1.25}
              sx={{ px: 2.5, py: 2, borderTop: `1px solid ${C.line}`, justifyContent: 'flex-end' }}
            >
              <Button onClick={() => setOpenAddModal(false)} sx={secondaryBtnSx}>
                Batal
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={addBusy || !addForm.username || !addForm.password}
                sx={primaryBtnSx}
              >
                {addBusy ? 'Menyimpan…' : 'Simpan'}
              </Button>
            </Stack>
          </Box>
        </Box>
      </Drawer>
    </Box>
  );
}