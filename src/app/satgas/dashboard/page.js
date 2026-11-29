'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableContainer from '@mui/material/TableContainer';
import InputAdornment from '@mui/material/InputAdornment';
import { SearchNormal1, DocumentDownload, ArrowRight2 } from 'iconsax-react';
import toast from 'react-hot-toast';
import { formatDate, satgasService, publicService } from '@/services/services';
import TablePager from '@/components/dashboard/TablePager';
import { useAuth } from '@/context/AuthContext';
import {
  C,
  EmptyState,
  MetricStrip,
  StatusDotBadge,
  SurfaceCard,
  inputSx,
  monoTextSx,
  priorityTone,
  secondaryBtnSx,
  statusTone,
  tableBodyCellSx,
  tableHeadCellSx,
} from '@/components/dashboard/PortalUI';

const TABS = [
  { value: '', label: 'Semua' },
  { value: 'Diterima', label: 'Baru' },
  { value: 'Ditinjau', label: 'Verifikasi' },
  { value: 'Dalam Pendampingan', label: 'Ditangani' },
  { value: 'Selesai', label: 'Selesai' },
];

const PRIORITIES = ['Darurat / Kritis', 'Tinggi', 'Sedang', 'Standar'];
const CATEGORIES = [
  'Pelecehan Seksual Fisik',
  'Kekerasan Berbasis Siber (KBGO)',
  'Pelecehan Verbal di Kampus',
  'Pemaksaan / Intimidasi',
];

const PRIVACY_LABEL = {
  anonim: 'Anonim',
  anonim_terlindung: 'Terlindung',
  teridentifikasi: 'Teridentifikasi',
};

export default function SatgasDashboardPage() {
  return (
    <Suspense fallback={<Skeleton variant="rounded" height={400} sx={{ borderRadius: '8px' }} />}>
      <SatgasDashboardContent />
    </Suspense>
  );
}

function SatgasDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, ready } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const initialSearch = searchParams.get('search') || '';

  const [rows, setRows] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(initialSearch);
  const [tab, setTab] = useState('');
  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [exporting, setExporting] = useState(false);
  // Categories are a server-owned master list; the constant is only the seed.
  const [categories, setCategories] = useState(CATEGORIES);

  useEffect(() => {
    let alive = true;
    publicService
      .incidentCategories()
      .then((rows) => {
        const names = rows.map((c) => c.name).filter(Boolean);
        if (alive && names.length) setCategories(names);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const load = useCallback(() => {
    satgasService
      .reports({
        status: tab || undefined,
        priority: priority || undefined,
        category: category || undefined,
        search: query.trim() || undefined,
        page,
        limit: 20,
      })
      .then((data) => {
        // The endpoint returns a pagination envelope, not a bare array.
        setRows(Array.isArray(data) ? data : data?.data || []);
        setTotalPages(Number(data?.total_pages) || 1);
        setTotalItems(Number(data?.total_items) || 0);
      })
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat daftar kasus.');
      });
  }, [tab, priority, category, query, page]);

  useEffect(() => {
    load();
  }, [load]);

  // Campus-wide totals come from the server; the table below is one page of
  // the list, so counting its rows would understate every metric.
  useEffect(() => {
    let alive = true;
    satgasService
      .stats()
      .then((res) => {
        if (!alive) return;
        setStats(res?.data || res);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // Filters reset the page so results do not start on an empty later page.
  useEffect(() => {
    setPage(1);
  }, [tab, priority, category, query]);

  // The file mirrors the filters on screen, otherwise it is a different dataset
  // from the one the Satgas is reading.
  const exportCsv = async () => {
    setExporting(true);
    try {
      await satgasService.downloadExport({
        year: new Date().getFullYear(),
        status: tab || undefined,
        priority: priority || undefined,
        category: category || undefined,
        search: query.trim() || undefined,
      });
      toast.success('Laporan CSV diunduh.');
    } catch (err) {
      toast.error(err?.message || 'Rekapitulasi tidak dapat diunduh.');
    } finally {
      setExporting(false);
    }
  };

  // The server already applied the search; rows are the page to show as-is.
  const filteredRows = rows;

  const resetFilters = () => {
    setQuery('');
    setTab('');
    setPriority('');
    setCategory('');
  };

  const hasFilter = query || tab || priority || category;

  return (
    <Box>
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '12px',
          mb: 3,
          px: { xs: 3, md: 5 },
          py: { xs: 3, md: 4 },
          color: '#FFFFFF',
          background: `linear-gradient(115deg, ${C.plum} 0%, #6B62A3 55%, #8B82C4 100%)`,
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            width: 460,
            height: 460,
            right: -80,
            top: -220,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.22)',
            boxShadow: '0 0 0 120px rgba(255,255,255,0.05)',
            pointerEvents: 'none',
          }}
        />
        <Box sx={{ position: 'relative' }}>
          <Typography
            component="h2"
            sx={{
              fontFamily: 'var(--font-plus-jakarta), sans-serif',
              fontSize: { xs: '1.5rem', md: '2rem' },
              fontWeight: 700,
              letterSpacing: '-0.02em',
              lineHeight: 1.2,
              color: '#FFFFFF',
            }}
          >
            Halo{mounted && ready && user ? `, ${user.display_name || user.username}` : ''}
          </Typography>
          <Typography sx={{ mt: 1, fontSize: { xs: '0.85rem', md: '0.95rem' }, color: 'rgba(255,255,255,0.88)' }}>
            Kotak masuk kasus kampusmu. Prioritaskan yang mendesak, lalu tindak lanjuti sesuai status.
          </Typography>
        </Box>
      </Box>

      <MetricStrip
        items={[
          {
            label: 'Kasus baru',
            value: stats ? stats.status_distribution?.Diterima ?? 0 : '·',
          },
          {
            label: 'Sedang ditangani',
            value: stats ? stats.status_distribution?.['Dalam Pendampingan'] ?? 0 : '·',
            tone: C.plum,
          },
          {
            label: 'Butuh tindak lanjut',
            value: stats ? stats.status_distribution?.Ditinjau ?? 0 : '·',
            tone: C.amber,
          },
          {
            label: 'Selesai',
            value: stats ? stats.status_distribution?.Selesai ?? 0 : '·',
            tone: C.emerald,
          },
          {
            label: 'Ancaman segera',
            value: stats ? stats.immediate_threat_count ?? 0 : '·',
            tone: stats?.immediate_threat_count > 0 ? C.rust : undefined,
          },
        ]}
      />

      {error && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: '8px', fontSize: '0.82rem' }}>
          {error}
        </Alert>
      )}

      <SurfaceCard noPadding>
        <Box sx={{ borderBottom: `1px solid ${C.hairline}`, px: 1 }}>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            variant="scrollable"
            scrollButtons={false}
            sx={{
              minHeight: 44,
              '& .MuiTab-root': {
                minHeight: 44,
                py: 0,
                px: 1.75,
                fontSize: '0.82rem',
                fontWeight: 600,
                textTransform: 'none',
                color: C.muted,
                minWidth: 'auto',
              },
              '& .Mui-selected': { color: `${C.plum} !important` },
              '& .MuiTabs-indicator': { bgcolor: C.plum, height: 2 },
            }}
          >
            {TABS.map((t) => (
              <Tab key={t.value} value={t.value} label={t.label} />
            ))}
          </Tabs>
        </Box>

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.25}
          sx={{ p: 2, borderBottom: `1px solid ${C.hairline}` }}
        >
          <TextField
            size="small"
            fullWidth
            placeholder="Cari kode kasus, narasi, atau kategori"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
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
          <Button
            onClick={exportCsv}
            disabled={exporting}
            startIcon={<DocumentDownload size={16} variant="Linear" />}
            sx={{ ...secondaryBtnSx, whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            {exporting ? 'Mengunduh…' : 'Ekspor CSV'}
          </Button>
          <TextField
            select
            size="small"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            slotProps={{
              select: { displayEmpty: true, renderValue: (v) => v || 'Semua urgensi' },
            }}
            sx={{ ...inputSx, minWidth: { md: 165 } }}
          >
            <MenuItem value="">Semua urgensi</MenuItem>
            {PRIORITIES.map((p) => (
              <MenuItem key={p} value={p}>
                {p}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            slotProps={{
              select: { displayEmpty: true, renderValue: (v) => v || 'Semua kategori' },
            }}
            sx={{ ...inputSx, minWidth: { md: 185 } }}
          >
            <MenuItem value="">Semua kategori</MenuItem>
            {categories.map((c) => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))}
          </TextField>
          {hasFilter && (
            <Button
              onClick={resetFilters}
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
            title="Tidak ada kasus yang sesuai"
            description="Ubah kata kunci pencarian atau longgarkan filter status dan urgensi."
            action={
              <Button variant="outlined" size="small" onClick={resetFilters} sx={secondaryBtnSx}>
                Bersihkan filter
              </Button>
            }
          />
        ) : (
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table sx={{ minWidth: 780 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={tableHeadCellSx}>Kode kasus</TableCell>
                  <TableCell sx={tableHeadCellSx}>Jenis</TableCell>
                  <TableCell sx={tableHeadCellSx}>Urgensi</TableCell>
                  <TableCell sx={tableHeadCellSx}>Status</TableCell>
                  <TableCell sx={tableHeadCellSx}>Masuk</TableCell>
                  <TableCell sx={{ ...tableHeadCellSx, textAlign: 'right' }}>Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRows.map((r) => {
                  const href = `/satgas/kasus/${encodeURIComponent(r.case_code)}`;
                  const tone = priorityTone(r.priority_level);
                  return (
                    <TableRow
                      key={r.case_code}
                      hover
                      onClick={() => router.push(href)}
                      sx={{
                        cursor: 'pointer',
                        '&:hover': { bgcolor: C.subtle },
                        '&:last-child td': { borderBottom: 'none' },
                      }}
                    >
                      <TableCell sx={tableBodyCellSx}>
                        <Typography
                          component={Link}
                          href={href}
                          onClick={(e) => e.stopPropagation()}
                          sx={{
                            ...monoTextSx,
                            color: C.ink,
                            textDecoration: 'none',
                            '&:hover': { color: C.plum },
                          }}
                        >
                          {r.case_code}
                        </Typography>
                      </TableCell>
                      <TableCell sx={tableBodyCellSx}>
                        <Typography sx={{ fontSize: '0.84rem', color: C.ink }}>
                          {r.incident_category || r.category || 'Insiden umum'}
                        </Typography>
                        <Typography noWrap sx={{ fontSize: '0.72rem', color: C.meta, mt: 0.25 }}>
                          {r.campus_area || 'Area kampus'} ·{' '}
                          {PRIVACY_LABEL[r.privacy_mode] || 'Teridentifikasi'}
                        </Typography>
                      </TableCell>
                      <TableCell sx={tableBodyCellSx}>
                        <Typography
                          sx={{
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            color: tone === 'danger' ? C.rust : C.muted,
                          }}
                        >
                          {r.priority_level || 'Standar'}
                        </Typography>
                      </TableCell>
                      <TableCell sx={tableBodyCellSx}>
                        <StatusDotBadge label={r.status || 'Diterima'} tone={statusTone(r.status)} />
                      </TableCell>
                      <TableCell
                        sx={{ ...tableBodyCellSx, color: C.muted, whiteSpace: 'nowrap' }}
                      >
                        {formatDate(r.created_at_iso)}
                      </TableCell>
                      <TableCell sx={{ ...tableBodyCellSx, textAlign: 'right' }}>
                        <Button
                          component={Link}
                          href={href}
                          size="small"
                          onClick={(e) => e.stopPropagation()}
                          sx={{
                            color: C.plum,
                            bgcolor: C.plumSoft,
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            textTransform: 'none',
                            whiteSpace: 'nowrap',
                            px: 1.25,
                            py: 0.5,
                            borderRadius: '6px',
                            '&:hover': { bgcolor: 'rgba(81, 75, 125, 0.14)' },
                          }}
                        >
                          Buka
                          <Box component="span" sx={{ display: 'inline-flex', ml: 0.5 }}>
                            <ArrowRight2 size={13} variant="Linear" color="currentColor" />
                          </Box>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Server pagination: page size is 20, totals come from the envelope. */}
        <TablePager
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          unit="kasus"
          onChange={setPage}
        />
      </SurfaceCard>
    </Box>
  );
}