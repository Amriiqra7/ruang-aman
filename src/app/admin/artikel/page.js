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
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import { Add, Edit2, Trash, SearchNormal1, Eye } from 'iconsax-react';
import { superAdminService, formatDate, publicService } from '@/services/services';
import { sanitizeArticleHtml } from '@/lib/articleHtml';
import { withToast } from '@/services/toastAction';
import { FilterSelect } from '@/components/dashboard/FilterSelect';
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

const statusOf = (row) => row.status || 'Terbit';

const CATEGORIES = [
  'Hak dan Perlindungan',
  'Keamanan Digital',
  'Cara Mendukung Korban',
  'Proses Pelaporan',
  'Mengenali Kekerasan Seksual',
];

// Backend has no status field yet — only published articles come back, so the
// filter and badge stay useful without inventing a status the API cannot store.
const statusToneOf = (row) =>
  statusOf(row) === 'Draf' ? 'warning' : statusOf(row) === 'Arsip' ? 'neutral' : 'success';

export default function AdminArtikelPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categories, setCategories] = useState(CATEGORIES);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const openDetail = async (row) => {
    setDetail({ id: row.id, title: row.title }); // shell while the detail loads
    setDetailLoading(true);
    try {
      const res = await superAdminService.article(row.id);
      const full = res?.data || res;
      if (full) setDetail(full);
      else setError('Artikel tidak ditemukan.');
    } catch (e) {
      setError(e.message || 'Detail artikel tidak dapat dimuat.');
    } finally {
      setDetailLoading(false);
    }
  };

  const load = () => {
    publicService
      .education({ limit: 100 })
      .then((data) => setRows(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat artikel.');
      });
  };

  useEffect(() => {
    load();
    superAdminService
      .articleCategories()
      .then((data) => {
        const list = (Array.isArray(data) ? data : data?.data || [])
          .map((c) => (typeof c === 'string' ? c : c?.name))
          .filter(Boolean);
        if (list.length) setCategories(list);
      })
      .catch(() => {});
  }, []);

  const remove = async () => {
    if (!confirm) return;
    const target = confirm;
    setConfirm(null);
    const { ok } = await withToast(superAdminService.deleteArticle(target.id), {
      loading: 'Menghapus artikel…',
      success: `Artikel "${target.title}" dihapus.`,
    });
    if (ok) load();
  };

  const categoryOptions = useMemo(() => {
    const fromRows = [...new Set((rows || []).map((r) => r.category).filter(Boolean))];
    return [...new Set([...categories, ...fromRows])];
  }, [rows, categories]);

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
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.25, mb: 2 }}>
        <Button component={Link} href="/admin/artikel/kategori" sx={secondaryBtnSx}>
          Kelola kategori
        </Button>
        <Button
          component={Link}
          href="/admin/artikel/new"
          variant="contained"
          startIcon={<Add size={16} />}
          sx={primaryBtnSx}
        >
          Artikel baru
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
          <FilterSelect
            value={categoryFilter}
            onChange={setCategoryFilter}
            label="Kategori"
            minWidth={200}
            options={[{ value: '', label: 'Semua kategori' }, ...categoryOptions.map((c) => ({ value: c, label: c }))]}
          />
          <FilterSelect
            value={statusFilter}
            onChange={setStatusFilter}
            label="Status"
            minWidth={160}
            options={[
              { value: '', label: 'Semua status' },
              { value: 'Terbit', label: 'Terbit' },
              { value: 'Draf', label: 'Draf' },
            ]}
          />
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
                          onClick={() => openDetail(r)}
                          aria-label={`Lihat ${r.title}`}
                          sx={actionIconSx(C.blue, C.blueSoft)}
                        >
                          <Eye size={16} variant="Linear" />
                        </IconButton>
                        <IconButton
                          component={Link}
                          href={`/admin/artikel/${r.id}/edit`}
                          size="small"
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



      {/* Read-only preview. Content comes from the detail endpoint, so a row
          with a NULL thumbnail still opens (the list omits that field). */}
      <Dialog
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        fullWidth
        maxWidth="md"
        slotProps={{ paper: { sx: { borderRadius: '12px' } } }}
      >
        {detail && (
          <Box sx={{ display: 'flex', flexDirection: 'column', maxHeight: '88vh' }}>
            <Box sx={{ px: 3, pt: 2.5, pb: 1.75, borderBottom: `1px solid ${C.line}` }}>
              <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: C.plum, mb: 0.5 }}>
                {detail.category || 'Edukasi'}
              </Typography>
              <Typography sx={{ fontSize: '1.1rem', fontWeight: 700, color: C.ink, lineHeight: 1.35 }}>
                {detail.title}
              </Typography>
              <Stack direction="row" spacing={2} sx={{ mt: 0.75, flexWrap: 'wrap', rowGap: 0.5 }}>
                <Typography sx={{ fontSize: '0.74rem', color: C.meta }}>
                  {detail.read_time_minutes || 5} menit baca
                </Typography>
                {detail.created_at_iso && (
                  <Typography sx={{ fontSize: '0.74rem', color: C.meta }}>
                    {formatDate(detail.created_at_iso)}
                  </Typography>
                )}
                {detail.author && (
                  <Typography sx={{ fontSize: '0.74rem', color: C.meta }}>{detail.author}</Typography>
                )}
              </Stack>
            </Box>

            <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2.5 }}>
              {detailLoading ? (
                <Skeleton variant="rounded" height={260} />
              ) : (
                <>
                  {detail.thumbnail && (
                    <Box
                      component="img"
                      src={detail.thumbnail}
                      alt=""
                      sx={{ width: '100%', maxHeight: 240, objectFit: 'cover', borderRadius: '10px', mb: 2 }}
                    />
                  )}
                  {detail.short_description && (
                    <Typography sx={{ fontSize: '0.88rem', color: C.muted, lineHeight: 1.7, mb: 2 }}>
                      {detail.short_description}
                    </Typography>
                  )}
                  <Divider sx={{ borderColor: C.hairline, mb: 2 }} />
                  <Box
                    sx={{
                      fontSize: '0.88rem',
                      lineHeight: 1.8,
                      color: C.ink,
                      overflowWrap: 'anywhere',
                      '& h2': { fontSize: '1.15rem', fontWeight: 700, mt: 2.5, mb: 1 },
                      '& h3': { fontSize: '1rem', fontWeight: 700, mt: 2, mb: 0.75 },
                      '& p': { my: 1 },
                      '& blockquote': { borderLeft: `3px solid ${C.plum}`, pl: 1.5, my: 1.5, color: C.muted },
                      '& ul, & ol': { pl: 3, my: 1 },
                      '& a': { color: C.plum, textDecoration: 'underline' },
                    }}
                    dangerouslySetInnerHTML={{
                      __html: sanitizeArticleHtml(detail.content || 'Materi belum tersedia.'),
                    }}
                  />
                </>
              )}
            </Box>

            <Stack direction="row" spacing={1.25} sx={{ justifyContent: 'flex-end', px: 3, py: 2, borderTop: `1px solid ${C.line}` }}>
              <Button onClick={() => setDetail(null)} sx={secondaryBtnSx}>
                Tutup
              </Button>
              <Button
                component={Link}
                href={`/admin/artikel/${detail.id}/edit`}
                startIcon={<Edit2 size={15} variant="Linear" />}
                sx={primaryBtnSx}
              >
                Ubah artikel
              </Button>
            </Stack>
          </Box>
        )}
      </Dialog>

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