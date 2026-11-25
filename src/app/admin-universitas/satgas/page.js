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
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Drawer from '@mui/material/Drawer';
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
import { campusAdminService } from '@/services/services';
import { withToast } from '@/services/toastAction';
import {
  C,
  EmptyState,
  LabeledField,
  StatusDotBadge,
  SurfaceCard,
  actionIconSx,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
  tableBodyCellSx,
  tableHeadCellSx,
} from '@/components/dashboard/PortalUI';

const EMPTY = {
  username: '',
  password: '',
  display_name: '',
  email: '',
  phone: '',
  unit: '',
};

const isActive = (u) => u.is_active ?? u.active ?? true;

export default function SatgasKampusPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [pendingToggle, setPendingToggle] = useState(null);
  const [editing, setEditing] = useState(null); // {} = new, row = edit
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const load = () => {
    campusAdminService
      .satgas()
      .then((data) => setRows(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat akun Satgas.');
      });
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setForm(EMPTY);
    setEditing({});
  };

  const openEdit = (row) => {
    // Username and password are not editable through this endpoint.
    setForm({ ...EMPTY, ...row, password: '' });
    setEditing(row);
  };

  const save = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(editing?.id);
    if (!isEdit) {
      if (form.username.trim().length < 3) return setError('Username minimal 3 karakter.');
      if (form.password.length < 6) return setError('Kata sandi minimal 6 karakter.');
    }
    setBusy(true);
    const body = {
      display_name: form.display_name.trim() || undefined,
      email: form.email.trim() || undefined,
      phone: form.phone.trim() || undefined,
      unit: form.unit.trim() || undefined,
    };
    const call = isEdit
      ? campusAdminService.updateSatgas(editing.id, body)
      : campusAdminService.createSatgas({
          ...body,
          username: form.username.trim(),
          password: form.password,
        });
    const { ok } = await withToast(call, {
      loading: 'Menyimpan akun Satgas…',
      success: isEdit ? 'Akun Satgas diperbarui.' : 'Akun Satgas ditambahkan.',
    });
    setBusy(false);
    if (!ok) return;
    setEditing(null);
    setForm(EMPTY);
    load();
  };

  const toggle = async () => {
    if (!pendingToggle) return;
    const target = pendingToggle;
    const wasActive = isActive(target);
    setPendingToggle(null);
    const { ok } = await withToast(campusAdminService.toggleSatgas(target.id || target.user_id), {
      loading: 'Mengubah akses akun…',
      success: `Akun @${target.username} ${wasActive ? 'dinonaktifkan' : 'diaktifkan'}.`,
    });
    if (ok) load();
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
        <Button variant="contained" startIcon={<Add size={16} />} onClick={openNew} sx={primaryBtnSx}>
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
          <Skeleton variant="rectangular" height={260} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Belum ada akun Satgas"
            description="Tambahkan petugas Satgas agar mereka bisa menerima kasus kampus."
          />
        ) : (
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table sx={{ minWidth: { xs: 0, sm: 680 } }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={tableHeadCellSx}>Pengguna</TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                    Unit
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                    Aktif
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
                            {u.email ? ` · ${u.email}` : ''}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell
                      sx={{ ...tableBodyCellSx, color: C.muted, display: { xs: 'none', sm: 'table-cell' } }}
                    >
                      {u.unit || '—'}
                    </TableCell>
                    <TableCell sx={{ ...tableBodyCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <Switch
                          size="small"
                          checked={isActive(u)}
                          onChange={() => setPendingToggle(u)}
                          inputProps={{ 'aria-label': `Aktifkan ${u.username}` }}
                        />
                        <StatusDotBadge
                          label={isActive(u) ? 'Aktif' : 'Nonaktif'}
                          tone={isActive(u) ? 'success' : 'neutral'}
                        />
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ ...tableBodyCellSx, textAlign: 'right' }}>
                      <IconButton
                        size="small"
                        onClick={() => openEdit(u)}
                        aria-label={`Ubah ${u.username}`}
                        sx={actionIconSx(C.plum, C.plumSoft)}
                      >
                        <Edit2 size={16} variant="Linear" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </SurfaceCard>

      <Drawer
        anchor="right"
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        slotProps={{ paper: { sx: { width: { xs: '100%', sm: 420 }, boxShadow: 'none' } } }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Box sx={{ px: 2.5, minHeight: 56, display: 'flex', alignItems: 'center', borderBottom: `1px solid ${C.line}` }}>
            <Typography sx={{ fontSize: '0.95rem', fontWeight: 600, color: C.ink }}>
              {editing?.id ? 'Ubah akun Satgas' : 'Tambah akun Satgas'}
            </Typography>
          </Box>

          <Box component="form" onSubmit={save} sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <Stack spacing={1.75} sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>
              {!editing?.id && (
                <>
                  <LabeledField label="Username">
                    <TextField
                      fullWidth
                      size="small"
                      required
                      placeholder="satgas_kampus"
                      value={form.username}
                      onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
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
                      value={form.password}
                      onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                      sx={inputSx}
                    />
                  </LabeledField>
                </>
              )}
              <LabeledField label="Nama tampilan">
                <TextField
                  fullWidth
                  size="small"
                  value={form.display_name}
                  onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Email">
                <TextField
                  fullWidth
                  size="small"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Telepon / WhatsApp">
                <TextField
                  fullWidth
                  size="small"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Unit / fakultas">
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Satgas PPKS"
                  value={form.unit}
                  onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                  sx={inputSx}
                />
              </LabeledField>
              <Alert severity="info" sx={{ borderRadius: '8px', fontSize: '0.75rem' }}>
                Afiliasi universitas mengikuti akun adminmu dan tidak dapat dipindahkan dari sini.
              </Alert>
            </Stack>

            <Stack
              direction="row"
              spacing={1.25}
              sx={{ px: 2.5, py: 2, borderTop: `1px solid ${C.line}`, justifyContent: 'flex-end' }}
            >
              <Button onClick={() => setEditing(null)} sx={secondaryBtnSx}>
                Batal
              </Button>
              <Button type="submit" variant="contained" disabled={busy} sx={primaryBtnSx}>
                {busy ? 'Menyimpan…' : 'Simpan'}
              </Button>
            </Stack>
          </Box>
        </Box>
      </Drawer>

      <Dialog
        open={Boolean(pendingToggle)}
        onClose={() => setPendingToggle(null)}
        slotProps={{ paper: { sx: { borderRadius: '8px', p: 1, maxWidth: 400 } } }}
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
