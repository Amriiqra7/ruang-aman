'use client';

import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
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
import { Add, Edit2, Trash, SearchNormal1 } from 'iconsax-react';
import toast from 'react-hot-toast';
import { adminService, publicService } from '@/services/services';
import { withToast } from '@/services/toastAction';
import {
  C,
  EmptyState,
  LabeledField,
  PageHeader,
  StatusDotBadge,
  SurfaceCard,
  actionIconSx,
  inputSx,
  monoTextSx,
  primaryBtnSx,
  secondaryBtnSx,
  tableBodyCellSx,
  tableHeadCellSx,
} from '@/components/dashboard/PortalUI';

const EMPTY = {
  name: '',
  category: '',
  city_or_unit: '',
  phone: '',
  whatsapp: '',
  service_hour: '',
  description: '',
  is_emergency: false,
};

// Mirrors the values the backend documents for `category`.
const CATEGORIES = [
  'Satgas PPKS',
  'Konselor & Psikolog',
  'Bantuan Hukum (LBH)',
  'Hotline Darurat',
  'Layanan Medis',
  'Rumah Aman',
];

const TYPE_FILTERS = [
  { value: '', label: 'Semua tipe' },
  ...CATEGORIES.map((c) => ({ value: c, label: c })),
];

function SectionLabel({ children }) {
  return (
    <Typography
      sx={{
        fontSize: '0.7rem',
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
        color: C.meta,
        mb: 1,
      }}
    >
      {children}
    </Typography>
  );
}

export default function AdminDirektoriPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const load = () => {
    publicService
      .directory()
      .then((data) => setRows(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat direktori.');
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
    setForm({ ...EMPTY, ...row });
    setEditing(row);
  };

  const save = async (e) => {
    e?.preventDefault();
    if (!form.name.trim() || !form.category.trim()) return;
    // Backend rejects a service with neither phone nor WhatsApp.
    if (!form.phone.trim() && !form.whatsapp.trim()) {
      toast.error('Isi minimal satu kontak: Telepon atau WhatsApp.');
      return;
    }
    setBusy(true);
    const isEdit = Boolean(editing?.id);
    // Backend ignores unknown fields; only send the documented contract.
    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      city_or_unit: form.city_or_unit,
      phone: form.phone,
      whatsapp: form.whatsapp,
      service_hour: form.service_hour,
      description: form.description,
      is_emergency: Boolean(form.is_emergency),
    };
    const call = isEdit
      ? adminService.updateDirectory(editing.id, payload)
      : adminService.createDirectory(payload);
    const { ok } = await withToast(call, {
      loading: isEdit ? 'Menyimpan perubahan…' : 'Menambah layanan…',
      success: `${isEdit ? 'Layanan diperbarui' : 'Layanan ditambahkan'}: "${payload.name}"`,
    });
    setBusy(false);
    if (!ok) return;
    setEditing(null);
    load();
  };

  const remove = async () => {
    if (!confirm) return;
    const target = confirm;
    setConfirm(null);
    const { ok } = await withToast(adminService.deleteDirectory(target.id), {
      loading: 'Menghapus layanan…',
      success: `Layanan "${target.name}" dihapus.`,
    });
    if (ok) load();
  };

  const filteredRows = useMemo(() => {
    if (!rows) return null;
    return rows.filter((r) => {
      const matchCat = !categoryFilter || r.category?.toLowerCase() === categoryFilter.toLowerCase();
      const q = search.toLowerCase();
      const matchQuery =
        !q ||
        r.name?.toLowerCase().includes(q) ||
        r.city_or_unit?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.phone?.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [rows, categoryFilter, search]);

  const hasFilter = search || categoryFilter;

  return (
    <Box>
      <PageHeader
        title="Direktori bantuan"
        subtitle="Kontak dan layanan pendampingan yang tampil di halaman Layanan Bantuan publik."
        action={
          <Button variant="contained" startIcon={<Add size={16} />} onClick={openNew} sx={primaryBtnSx}>
            Tambah layanan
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
            placeholder="Cari nama lembaga, kota, atau kontak"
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
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            slotProps={{
              select: {
                displayEmpty: true,
                renderValue: (v) => TYPE_FILTERS.find((t) => t.value === v)?.label || 'Semua tipe',
              },
            }}
            sx={{ ...inputSx, minWidth: { sm: 190 } }}
          >
            {TYPE_FILTERS.map((t) => (
              <MenuItem key={t.value} value={t.value}>
                {t.label}
              </MenuItem>
            ))}
          </TextField>
          {hasFilter && (
            <Button
              onClick={() => {
                setSearch('');
                setCategoryFilter('');
              }}
              sx={{ ...secondaryBtnSx, whiteSpace: 'nowrap', flexShrink: 0 }}
            >
              Reset
            </Button>
          )}
        </Stack>

        {!filteredRows ? (
          <Skeleton variant="rectangular" height={280} />
        ) : filteredRows.length === 0 ? (
          <EmptyState
            title="Tidak ada layanan yang cocok"
            description="Ubah kata kunci pencarian atau pilih tipe layanan lain."
          />
        ) : (
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table sx={{ minWidth: { xs: 0, sm: 820 } }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={tableHeadCellSx}>Nama lembaga</TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                    Tipe layanan
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', md: 'table-cell' } }}>
                    Kontak
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', md: 'table-cell' } }}>
                    Wilayah
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                    Status
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, textAlign: 'right' }}>Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRows.map((r) => (
                  <TableRow
                    key={r.id || r.name}
                    hover
                    sx={{ '&:hover': { bgcolor: C.subtle }, '&:last-child td': { borderBottom: 'none' } }}
                  >
                    <TableCell sx={tableBodyCellSx}>
                      <Typography sx={{ fontSize: '0.84rem', fontWeight: 600, color: C.ink }}>
                        {r.name}
                      </Typography>
                      <Typography sx={{ fontSize: '0.72rem', color: C.meta, mt: 0.25 }}>
                        {[r.category, r.city_or_unit].filter(Boolean).join(' · ')}
                      </Typography>
                      <Box sx={{ mt: 0.75, display: { xs: 'block', sm: 'none' } }}>
                        <StatusDotBadge
                          label={r.is_emergency ? 'Darurat' : 'Aktif'}
                          tone={r.is_emergency ? 'danger' : 'success'}
                        />
                      </Box>
                    </TableCell>
                    <TableCell
                      sx={{
                        ...tableBodyCellSx,
                        color: C.muted,
                        display: { xs: 'none', sm: 'table-cell' },
                      }}
                    >
                      {r.category || 'Umum'}
                    </TableCell>
                    <TableCell
                      sx={{ ...tableBodyCellSx, display: { xs: 'none', md: 'table-cell' } }}
                    >
                      {r.phone || r.whatsapp ? (
                        <Box component="span" sx={monoTextSx}>
                          {[r.phone, r.whatsapp].filter(Boolean).join(' · ')}
                        </Box>
                      ) : (
                        <Box component="span" sx={{ color: C.meta, fontSize: '0.8rem' }}>
                          Belum diisi
                        </Box>
                      )}
                    </TableCell>
                    <TableCell
                      sx={{
                        ...tableBodyCellSx,
                        color: C.muted,
                        display: { xs: 'none', md: 'table-cell' },
                      }}
                    >
                      {r.city_or_unit || 'Semua wilayah'}
                    </TableCell>
                    <TableCell
                      sx={{ ...tableBodyCellSx, display: { xs: 'none', sm: 'table-cell' } }}
                    >
                      <StatusDotBadge
                        label={r.is_emergency ? 'Darurat' : 'Aktif'}
                        tone={r.is_emergency ? 'danger' : 'success'}
                      />
                    </TableCell>
                    <TableCell sx={{ ...tableBodyCellSx, textAlign: 'right' }}>
                      <Stack direction="row" spacing={0.25} sx={{ justifyContent: 'flex-end' }}>
                        <IconButton
                          size="small"
                          onClick={() => openEdit(r)}
                          aria-label={`Ubah ${r.name}`}
                          sx={actionIconSx(C.plum, C.plumSoft)}
                        >
                          <Edit2 size={16} variant="Linear" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => setConfirm(r)}
                          aria-label={`Hapus ${r.name}`}
                          sx={actionIconSx(C.rust, C.rustSoft)}
                        >
                          <Trash size={16} variant="Linear" />
                        </IconButton>
                      </Stack>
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
        slotProps={{ paper: { sx: { width: { xs: '100%', sm: 480 }, boxShadow: 'none' } } }}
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
              {editing?.id ? 'Ubah layanan' : 'Tambah layanan'}
            </Typography>
          </Box>

          <Box component="form" onSubmit={save} sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <Stack spacing={2.5} sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>
              <Box>
                <SectionLabel>Identitas lembaga</SectionLabel>
                <Stack spacing={1.5}>
                  <LabeledField label="Nama layanan atau organisasi">
                    <TextField
                      fullWidth
                      size="small"
                      required
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      sx={inputSx}
                    />
                  </LabeledField>
                  <LabeledField label="Tipe layanan">
                    <TextField
                      select
                      fullWidth
                      size="small"
                      required
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                      sx={inputSx}
                    >
                      {CATEGORIES.map((c) => (
                        <MenuItem key={c} value={c}>
                          {c}
                        </MenuItem>
                      ))}
                    </TextField>
                  </LabeledField>
                  <LabeledField label="Wilayah atau unit kerja">
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Kampus Utama, Kota Bandung, Daring"
                      value={form.city_or_unit}
                      onChange={(e) => setForm((f) => ({ ...f, city_or_unit: e.target.value }))}
                      sx={inputSx}
                    />
                  </LabeledField>
                </Stack>
              </Box>

              <Box sx={{ pt: 2, borderTop: `1px solid ${C.hairline}` }}>
                <SectionLabel>Kontak darurat</SectionLabel>
                <Stack spacing={1.5}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <LabeledField label="Telepon" sx={{ flex: 1 }}>
                      <TextField
                        fullWidth
                        size="small"
                        value={form.phone}
                        onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                        sx={inputSx}
                      />
                    </LabeledField>
                    <LabeledField label="WhatsApp" sx={{ flex: 1 }}>
                      <TextField
                        fullWidth
                        size="small"
                        value={form.whatsapp}
                        onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
                        sx={inputSx}
                      />
                    </LabeledField>
                  </Stack>
                  <LabeledField label="Jam operasional">
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Sen-Jum 08.00-16.00 atau 24 jam"
                      value={form.service_hour}
                      onChange={(e) => setForm((f) => ({ ...f, service_hour: e.target.value }))}
                      sx={inputSx}
                    />
                  </LabeledField>
                </Stack>
              </Box>

              <Box sx={{ pt: 2, borderTop: `1px solid ${C.hairline}` }}>
                <SectionLabel>Keterangan</SectionLabel>
                <Stack spacing={1.5}>
                  <LabeledField label="Deskripsi">
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      minRows={3}
                      placeholder="Jenis bantuan, biaya, dan cara mendaftar"
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      sx={inputSx}
                    />
                  </LabeledField>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={form.is_emergency}
                        onChange={(e) => setForm((f) => ({ ...f, is_emergency: e.target.checked }))}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: C.rust },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: C.rust,
                          },
                        }}
                      />
                    }
                    label={
                      <Typography sx={{ fontSize: '0.82rem', color: C.ink }}>
                        Tampilkan di strip kontak darurat beranda
                      </Typography>
                    }
                  />
                </Stack>
              </Box>
            </Stack>

            <Stack
              direction="row"
              spacing={1.25}
              sx={{ px: 2.5, py: 2, borderTop: `1px solid ${C.line}`, justifyContent: 'flex-end' }}
            >
              <Button onClick={() => setEditing(null)} sx={secondaryBtnSx}>
                Batal
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={busy || !form.name || !form.category}
                sx={primaryBtnSx}
              >
                {busy ? 'Menyimpan…' : 'Simpan layanan'}
              </Button>
            </Stack>
          </Box>
        </Box>
      </Drawer>

      <Dialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        slotProps={{ paper: { sx: { borderRadius: '8px', p: 1, maxWidth: 420 } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', color: C.ink }}>
          Hapus layanan?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.84rem', color: C.muted, lineHeight: 1.6 }}>
            <strong>{confirm?.name}</strong> akan hilang dari direktori publik. Tindakan ini tidak
            dapat dibatalkan.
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