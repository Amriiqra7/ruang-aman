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
import { SearchNormal1 } from 'iconsax-react';
import { formatDate, satgasService } from '@/services/services';
import {
  C,
  EmptyState,
  MetricStrip,
  PageHeader,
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
  const initialSearch = searchParams.get('search') || '';

  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(initialSearch);
  const [tab, setTab] = useState('');
  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');

  const load = useCallback(() => {
    satgasService
      .reports({
        status: tab || undefined,
        priority: priority || undefined,
        category: category || undefined,
      })
      .then((data) => setRows(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat daftar kasus.');
      });
  }, [tab, priority, category]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const list = rows || [];
    const now = new Date();
    return {
      fresh: list.filter((r) => r.status === 'Diterima').length,
      handling: list.filter((r) => r.status === 'Dalam Pendampingan').length,
      followUp: list.filter((r) => r.status === 'Ditinjau').length,
      doneThisMonth: list.filter(
        (r) =>
          r.status === 'Selesai' &&
          r.created_at_iso &&
          new Date(r.created_at_iso).getMonth() === now.getMonth() &&
          new Date(r.created_at_iso).getFullYear() === now.getFullYear()
      ).length,
    };
  }, [rows]);

  const filteredRows = useMemo(() => {
    if (!rows) return null;
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.case_code?.toLowerCase().includes(q) ||
        r.category?.toLowerCase().includes(q) ||
        r.incident_category?.toLowerCase().includes(q) ||
        r.campus_area?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q)
    );
  }, [rows, query]);

  const resetFilters = () => {
    setQuery('');
    setTab('');
    setPriority('');
    setCategory('');
  };

  const hasFilter = query || tab || priority || category;

  return (
    <Box>
      <PageHeader
        title="Daftar kasus"
        subtitle="Kotak masuk kasus. Prioritaskan yang mendesak, lalu tindak lanjuti sesuai status."
      />

      <MetricStrip
        items={[
          { label: 'Kasus baru', value: rows ? counts.fresh : '·' },
          { label: 'Sedang ditangani', value: rows ? counts.handling : '·', tone: C.plum },
          { label: 'Butuh tindak lanjut', value: rows ? counts.followUp : '·', tone: C.amber },
          { label: 'Selesai bulan ini', value: rows ? counts.doneThisMonth : '·', tone: C.emerald },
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
            placeholder="Cari kode kasus, kategori, atau area"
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
            {CATEGORIES.map((c) => (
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
                          Buka →
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </SurfaceCard>
    </Box>
  );
}