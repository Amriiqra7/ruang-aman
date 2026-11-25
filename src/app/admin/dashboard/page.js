'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { ArrowRight2 } from 'iconsax-react';
import {
  adminService,
  formatDate,
  publicService,
} from '@/services/services';
import { C, MetricStrip, PageHeader, SurfaceCard } from '@/components/dashboard/PortalUI';

const QUICK_ACTIONS = [
  { href: '/admin/artikel', label: 'Tambah artikel edukasi' },
  { href: '/admin/direktori', label: 'Tambah layanan direktori' },
  { href: '/admin/pengguna', label: 'Kelola pengguna' },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [articles, setArticles] = useState([]);
  const [directory, setDirectory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      adminService.stats(),
      adminService.users(),
      publicService.education(),
      publicService.directory(),
    ]).then(([s, u, a, d]) => {
      if (cancelled) return;
      if (s.status === 'fulfilled') setStats(s.value?.data || s.value);
      else setError(s.reason?.message || 'Gagal memuat statistik.');
      if (u.status === 'fulfilled') setUsers(toList(u.value));
      if (a.status === 'fulfilled') setArticles(toList(a.value));
      if (d.status === 'fulfilled') setDirectory(toList(d.value));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const feed = [
    ...articles.slice(0, 4).map((a) => ({
      key: `art-${a.id}`,
      label: a.title,
      meta: `Artikel · ${a.category || 'Edukasi'}`,
      at: a.created_at_iso || a.updated_at_iso,
    })),
    ...users.slice(0, 3).map((u) => ({
      key: `usr-${u.id || u.user_id}`,
      label: u.display_name || u.username,
      meta: `Pengguna · @${u.username}`,
      at: u.created_at_iso,
    })),
  ]
    .sort((x, y) => new Date(y.at || 0) - new Date(x.at || 0))
    .slice(0, 6);

  return (
    <Box>
      <PageHeader
        title="Ringkasan sistem"
        subtitle="Volume laporan, isi portal publik, dan akses petugas secara agregat."
      />

      {error && (
        <Alert severity="info" sx={{ mb: 3, borderRadius: '8px', fontSize: '0.82rem' }}>
          {error}
        </Alert>
      )}

      {!stats ? (
        <Skeleton variant="rounded" height={420} sx={{ borderRadius: '8px' }} />
      ) : (
        <>
          <MetricStrip
            items={[
              { label: 'Total pengguna', value: users.length, helper: 'Admin, satgas, pelapor' },
              { label: 'Total artikel', value: articles.length, helper: 'Terbit di Pusat Edukasi' },
              { label: 'Layanan direktori', value: directory.length, helper: 'Kontak bantuan publik' },
              {
                label: 'Kasus aktif',
                value: (stats.total_reports ?? 0) - (stats.completed_cases_count ?? 0),
                helper: `${stats.immediate_threat_count ?? 0} ancaman segera`,
                tone: stats.immediate_threat_count > 0 ? C.rust : undefined,
              },
            ]}
          />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
              gap: 3,
              alignItems: 'start',
            }}
          >
            <SurfaceCard title="Pembaruan terakhir" noPadding>
              {feed.length === 0 ? (
                <Typography sx={{ fontSize: '0.82rem', color: C.meta, px: 2.5, py: 3 }}>
                  Belum ada aktivitas tercatat.
                </Typography>
              ) : (
                feed.map((row, idx) => (
                  <Box
                    key={row.key}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      height: 48,
                      px: 2.5,
                      borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography noWrap sx={{ fontSize: '0.84rem', color: C.ink, fontWeight: 500 }}>
                        {row.label}
                      </Typography>
                      <Typography noWrap sx={{ fontSize: '0.72rem', color: C.meta }}>
                        {row.meta}
                      </Typography>
                    </Box>
                    <Typography sx={{ fontSize: '0.72rem', color: C.meta, whiteSpace: 'nowrap' }}>
                      {row.at ? formatDate(row.at) : '-'}
                    </Typography>
                  </Box>
                ))
              )}
            </SurfaceCard>

            <SurfaceCard title="Aksi cepat" noPadding>
              {QUICK_ACTIONS.map((item, idx) => (
                <Button
                  key={item.href}
                  component={Link}
                  href={item.href}
                  fullWidth
                  endIcon={<ArrowRight2 size={14} variant="Linear" />}
                  sx={{
                    justifyContent: 'space-between',
                    textAlign: 'left',
                    textTransform: 'none',
                    borderRadius: 0,
                    height: 48,
                    px: 2.5,
                    color: C.ink,
                    fontSize: '0.84rem',
                    fontWeight: 500,
                    borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                    '&:hover': { bgcolor: C.subtle, color: C.plum },
                    '& .MuiButton-endIcon': { color: C.meta },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </SurfaceCard>
          </Box>
        </>
      )}
    </Box>
  );
}

function toList(res) {
  if (Array.isArray(res)) return res;
  return res?.data || [];
}