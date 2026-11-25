'use client';

import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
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
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { Add, Edit2, Trash, SearchNormal1 } from 'iconsax-react';
import toast from 'react-hot-toast';
import { adminService, formatDate, publicService } from '@/services/services';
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
  primaryBtnSx,
  secondaryBtnSx,
  tableBodyCellSx,
  tableHeadCellSx,
} from '@/components/dashboard/PortalUI';

const EMPTY = {
  category: '',
  title: '',
  short_description: '',
  content: '',
  read_time_minutes: 5,
};

const CATEGORIES = [
  'Hak dan Perlindungan',
  'Keamanan Digital',
  'Cara Mendukung Korban',
  'Proses Pelaporan',
  'Mengenali Kekerasan Seksual',
];

const statusOf = (row) => row.status || 'Terbit';

// Backend has no status field yet — only published articles come back, so the
// filter and badge stay useful without inventing a status the API cannot store.
const statusToneOf = (row) =>
  statusOf(row) === 'Draf' ? 'warning' : statusOf(row) === 'Arsip' ? 'neutral' : 'success';

export default function AdminArtikelPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editorTab, setEditorTab] = useState(0);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = () => {
    publicService
      .education()
      .then((data) => setRows(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat artikel.');
      });
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setForm(EMPTY);
    setEditing({});
    setEditorTab(0);
  };

  const openEdit = (row) => {
    setForm({ ...EMPTY, ...row });
    setEditing(row);
    setEditorTab(0);
  };

  const save = async (e) => {
    e?.preventDefault();
    if (!form.title.trim() || !form.category.trim()) return;
    setBusy(true);
    // Backend contract: category, title, short_description, content and
    // read_time_minutes are all required. Send only those fields.
    if (!form.short_description.trim() || !form.content.trim()) {
      setBusy(false);
      toast.error('Ringkasan dan isi artikel wajib diisi.');
      return;
    }
    const payload = {
      category: form.category.trim(),
      title: form.title.trim(),
      short_description: form.short_description.trim(),
      content: form.content,
      read_time_minutes: Math.max(1, Number(form.read_time_minutes) || 1),
    };
    const isEdit = Boolean(editing?.id);
    const call = isEdit
      ? adminService.updateArticle(editing.id, payload)
      : adminService.createArticle(payload);
    const { ok } = await withToast(call, {
      loading: isEdit ? 'Menyimpan perubahan…' : 'Mempublikasikan artikel…',
      success: `${isEdit ? 'Artikel diperbarui' : 'Artikel dipublikasikan'}: "${payload.title}"`,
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
    const { ok } = await withToast(adminService.deleteArticle(target.id), {
      loading: 'Menghapus artikel…',
      success: `Artikel "${target.title}" dihapus.`,
    });
    if (ok) load();
  };

  const categoryOptions = useMemo(() => {
    const fromRows = [...new Set((rows || []).map((r) => r.category).filter(Boolean))];
    return fromRows.length ? fromRows : CATEGORIES;
  }, [rows]);

  const filteredRows = useMemo(() => {
    if (!rows) return null;
    return rows.filter((r) => {
      const matchCat = !categoryFilter || r.category?.toLowerCase() === categoryFilter.toLowerCase();
      const matchStatus = !statusFilter || statusOf(r) === statusFilter;
      const q = search.toLowerCase();
      const matchQuery =
        !q ||
        r.title?.toLowerCase().includes(q) ||
        r.short_description?.toLowerCase().includes(q) ||
        r.content?.toLowerCase().includes(q);
      return matchCat && matchStatus && matchQuery;
    });
  }, [rows, categoryFilter, statusFilter, search]);

  const hasFilter = search || categoryFilter || statusFilter;

  return (
    <Box>
      <PageHeader
        title="Artikel edukasi"
        subtitle="Materi literasi dan panduan yang tampil di Pusat Edukasi publik."
        action={
          <Button variant="contained" startIcon={<Add size={16} />} onClick={openNew} sx={primaryBtnSx}>
            Artikel baru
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
            placeholder="Cari judul atau ringkasan"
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
            slotProps={{ select: { displayEmpty: true, renderValue: (v) => v || 'Semua kategori' } }}
            sx={{ ...inputSx, minWidth: { sm: 200 } }}
          >
            <MenuItem value="">Semua kategori</MenuItem>
            {categoryOptions.map((c) => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            slotProps={{ select: { displayEmpty: true, renderValue: (v) => v || 'Semua status' } }}
            sx={{ ...inputSx, minWidth: { sm: 150 } }}
          >
            <MenuItem value="">Semua status</MenuItem>
            <MenuItem value="Terbit">Terbit</MenuItem>
            <MenuItem value="Draf">Draf</MenuItem>
          </TextField>
          {hasFilter && (
            <Button
              onClick={() => {
                setSearch('');
                setCategoryFilter('');
                setStatusFilter('');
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
            title="Tidak ada artikel yang cocok"
            description="Ubah kata kunci pencarian atau longgarkan filter."
          />
        ) : (
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table sx={{ minWidth: { xs: 0, sm: 720 } }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={tableHeadCellSx}>Judul</TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                    Status
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                    Tanggal
                  </TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, textAlign: 'right' }}>Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRows.map((r) => (
                  <TableRow
                    key={r.id || r.title}
                    hover
                    sx={{ '&:hover': { bgcolor: C.subtle }, '&:last-child td': { borderBottom: 'none' } }}
                  >
                    <TableCell sx={tableBodyCellSx}>
                      <Typography sx={{ fontSize: '0.84rem', fontWeight: 600, color: C.ink }}>
                        {r.title}
                      </Typography>
                      <Typography sx={{ fontSize: '0.72rem', color: C.meta, mt: 0.25 }}>
                        {r.category || 'Edukasi'} · {r.read_time_minutes || 5} menit baca
                      </Typography>
                      <Box sx={{ mt: 0.75, display: { xs: 'block', sm: 'none' } }}>
                        <StatusDotBadge label={statusOf(r)} tone={statusToneOf(r)} />
                      </Box>
                    </TableCell>
                    <TableCell sx={{ ...tableBodyCellSx, display: { xs: 'none', sm: 'table-cell' } }}>
                      <StatusDotBadge label={statusOf(r)} tone={statusToneOf(r)} />
                    </TableCell>
                    <TableCell
                      sx={{
                        ...tableBodyCellSx,
                        color: C.muted,
                        whiteSpace: 'nowrap',
                        display: { xs: 'none', sm: 'table-cell' },
                      }}
                    >
                      {r.created_at_iso ? formatDate(r.created_at_iso) : '—'}
                    </TableCell>
                    <TableCell sx={{ ...tableBodyCellSx, textAlign: 'right' }}>
                      <Stack direction="row" spacing={0.25} sx={{ justifyContent: 'flex-end' }}>
                        <IconButton
                          size="small"
                          onClick={() => openEdit(r)}
                          aria-label={`Ubah ${r.title}`}
                          sx={actionIconSx(C.plum, C.plumSoft)}
                        >
                          <Edit2 size={16} variant="Linear" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => setConfirm(r)}
                          aria-label={`Hapus ${r.title}`}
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
        slotProps={{ paper: { sx: { width: { xs: '100%', sm: 520 }, boxShadow: 'none' } } }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2.5,
              minHeight: 56,
              borderBottom: `1px solid ${C.line}`,
            }}
          >
            <Typography sx={{ fontSize: '0.95rem', fontWeight: 600, color: C.ink }}>
              {editing?.id ? 'Ubah artikel' : 'Artikel baru'}
            </Typography>
            <Tabs
              value={editorTab}
              onChange={(_, v) => setEditorTab(v)}
              sx={{
                minHeight: 32,
                '& .MuiTab-root': {
                  minHeight: 32,
                  py: 0.25,
                  px: 1.25,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  color: C.muted,
                },
                '& .Mui-selected': { color: `${C.plum} !important` },
                '& .MuiTabs-indicator': { bgcolor: C.plum },
              }}
            >
              <Tab label="Editor" />
              <Tab label="Pratinjau" />
            </Tabs>
          </Stack>

          <Box component="form" onSubmit={save} sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>
              {editorTab === 0 ? (
                <Stack spacing={2}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <LabeledField label="Kategori" sx={{ flex: 1 }}>
                      <TextField
                        select
                        fullWidth
                        size="small"
                        required
                        value={form.category}
                        onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                        sx={inputSx}
                      >
                        {(categoryOptions.includes(form.category) || !form.category
                          ? categoryOptions
                          : [form.category, ...categoryOptions]
                        ).map((c) => (
                          <MenuItem key={c} value={c}>
                            {c}
                          </MenuItem>
                        ))}
                      </TextField>
                    </LabeledField>
                    <LabeledField label="Menit baca" sx={{ width: { sm: 130 } }}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        required
                        value={form.read_time_minutes}
                        onChange={(e) => setForm((f) => ({ ...f, read_time_minutes: e.target.value }))}
                        slotProps={{ htmlInput: { min: 1 } }}
                        sx={inputSx}
                      />
                    </LabeledField>
                  </Stack>

                  <LabeledField label="Judul">
                    <TextField
                      fullWidth
                      size="small"
                      required
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      sx={inputSx}
                    />
                  </LabeledField>

                  <LabeledField label="Ringkasan">
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      minRows={2}
                      placeholder="Satu atau dua kalimat untuk kartu daftar artikel"
                      value={form.short_description}
                      onChange={(e) => setForm((f) => ({ ...f, short_description: e.target.value }))}
                      sx={inputSx}
                    />
                  </LabeledField>

                  <LabeledField label="Isi artikel">
                    <TextField
                      fullWidth
                      multiline
                      minRows={12}
                      placeholder="Pisahkan paragraf dengan baris baru"
                      value={form.content}
                      onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '6px',
                          fontSize: '0.84rem',
                          lineHeight: 1.65,
                          '& fieldset': { borderColor: C.line },
                          '&.Mui-focused fieldset': { borderColor: C.plum },
                        },
                      }}
                    />
                  </LabeledField>
                </Stack>
              ) : (
                <Box>
                  <Typography sx={{ fontSize: '0.72rem', color: C.meta }}>
                    {form.category || 'Kategori'} · {form.read_time_minutes || 5} menit baca
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '1.2rem',
                      fontWeight: 700,
                      color: C.ink,
                      lineHeight: 1.3,
                      mt: 1,
                      mb: 1.5,
                    }}
                  >
                    {form.title || 'Judul artikel'}
                  </Typography>
                  {form.short_description && (
                    <Typography sx={{ fontSize: '0.86rem', color: C.muted, mb: 2 }}>
                      {form.short_description}
                    </Typography>
                  )}
                  <Typography
                    sx={{
                      fontSize: '0.86rem',
                      color: C.ink,
                      lineHeight: 1.7,
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {form.content || 'Isi artikel akan tampil di sini.'}
                  </Typography>
                </Box>
              )}
            </Box>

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
                disabled={busy || !form.title || !form.category}
                sx={primaryBtnSx}
              >
                {busy ? 'Menyimpan…' : editing?.id ? 'Simpan perubahan' : 'Publikasikan'}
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
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', color: C.ink }}>Hapus artikel?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.84rem', color: C.muted, lineHeight: 1.6 }}>
            <strong>{confirm?.title}</strong> akan hilang dari Pusat Edukasi publik. Tindakan ini tidak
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