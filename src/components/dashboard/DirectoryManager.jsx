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
import Drawer from '@mui/material/Drawer';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import { Add, Edit2, Trash, SearchNormal1 } from 'iconsax-react';

import { withToast } from '@/services/toastAction';
import { FilterSelect } from '@/components/dashboard/FilterSelect';
import TablePager from '@/components/dashboard/TablePager';
import UniversityPickerPanel from '@/components/dashboard/UniversityPickerPanel';
import { useUniversityFilter } from '@/hooks/useUniversityFilter';
import { publicService, listRows, listMeta } from '@/services/services';
import {
  C,
  EmptyState,
  LabeledField,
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

// Seed only: the live list is `help_directory_categories`.
const CATEGORIES = [
  'Satgas PPKS',
  'Konselor & Psikolog',
  'Bantuan Hukum (LBH)',
  'Hotline Darurat',
  'Layanan Medis',
  'Rumah Aman',
];

// Shared by Super Admin (/api/superadmin/directory) and campus Admin
// (/api/admin/directory). Campus scope comes from the JWT, so its UI hides the
// university selector entirely.
export default function DirectoryManager({ service, lockUniversity = false, universityId = '', basePath = '/admin/direktori' }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [universities, setUniversities] = useState([]);
  const [universityFilter, setUniversityFilter] = useUniversityFilter('direktori');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  // Filter options come from the category master, not the row values, so a
  // brand-new category is selectable before the first service uses it.
  const [categories, setCategories] = useState(CATEGORIES);

  useEffect(() => {
    let alive = true;
    (service.directoryCategories ? service.directoryCategories() : Promise.resolve([]))
      .then((data) => {
        const names = (Array.isArray(data) ? data : data?.data || []).map((c) => c.name).filter(Boolean);
        if (alive && names.length) setCategories(names);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [service]);

  const typeFilters = useMemo(
    () => [{ value: '', label: 'Semua tipe' }, ...categories.map((c) => ({ value: c, label: c }))],
    [categories]
  );

  useEffect(() => {
    // Campus admins cannot list universities; their scope is the JWT.
    if (lockUniversity) return;
    service
      .universities({ limit: 100 })
      .then((data) => setUniversities(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setUniversities([]));
  }, [lockUniversity, service]);

  const load = () => {
    // Super Admin must pick a campus before any directory rows load; campus
    // admin scope comes from its JWT and is always present.
    if (!lockUniversity && !universityFilter) {
      setRows(null);
      return;
    }
    // Campus admin reads the public list for its own university; Super Admin
    // uses the admin namespace and may filter.
    const params = lockUniversity
      ? { university_id: universityId, page, limit: 20 }
      : { university_id: universityFilter, page, limit: 20 };
    const call = lockUniversity ? publicService.directory(params) : service.directory(params);
    call
      .then((data) => {
        setRows(listRows(data));
        setMeta(listMeta(data));
      })
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat direktori.');
      });
  };

  useEffect(() => {
    load();
  }, [universityFilter, page]);

  // A new campus means a new result set; start it from page one.
  useEffect(() => {
    setPage(1);
  }, [universityFilter]);

  const remove = async () => {
    if (!confirm) return;
    const target = confirm;
    setConfirm(null);
    const { ok } = await withToast(service.deleteDirectory(target.id), {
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

  // "Reset" clears the table filters only; the campus stays chosen, and the
  // separate action below is what changes it.
  const hasFilter = Boolean(search || categoryFilter);

  return (
    <Box>
      {/* Super Admin must choose a campus first; until then the page shows one
          centred selector and nothing else (no toolbar, no empty table). */}
      {!lockUniversity && !universityFilter ? (
        <UniversityPickerPanel
          value={universityFilter}
          onChange={setUniversityFilter}
          universities={universities}
          title="Pilih universitas untuk melihat direktori"
          description="Direktori bantuan berisi layanan milik satu kampus. Pilih kampusnya dulu, lalu kelola layanannya di sini."
        />
      ) : (
        <>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          component={Link}
          href={`${basePath}/new`}
          variant="contained"
          startIcon={<Add size={16} />}
          sx={primaryBtnSx}
        >
          Tambah layanan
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
          <FilterSelect
            value={categoryFilter}
            onChange={setCategoryFilter}
            label="Tipe layanan"
            minWidth={200}
            options={typeFilters}
          />
          {!lockUniversity && (
            <Button
              onClick={() => setUniversityFilter('')}
              sx={{ ...secondaryBtnSx, whiteSpace: 'nowrap', flexShrink: 0 }}
            >
              Ganti universitas
            </Button>
          )}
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
                          component={Link}
                          href={`${basePath}/${r.id}/edit`}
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
        <TablePager
          page={meta.page}
          totalPages={meta.totalPages}
          totalItems={meta.totalItems}
          onChange={setPage}
          unit="layanan"
        />
      </SurfaceCard>
        </>
      )}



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