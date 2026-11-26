'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { ArrowRight2, People, Book1, FolderOpen, Warning2 } from 'iconsax-react';
import Stack from '@mui/material/Stack';
import { superAdminService, formatDate, publicService } from '@/services/services';
import { C, SurfaceCard } from '@/components/dashboard/PortalUI';

// Shortcuts lead to the create routes, not to a list page the user then has to
// search through for a button.
const QUICK_ACTIONS = [
  { href: '/admin/artikel/new', label: 'Tulis artikel edukasi' },
  { href: '/admin/direktori/new', label: 'Tambah layanan direktori' },
  { href: '/admin/pengguna/new', label: 'Buat akun petugas' },
  { href: '/admin/universitas/new', label: 'Tambah universitas' },
];

function StatCard({ icon: Icon, label, value, helper, tone = C.plum, soft = C.plumSoft }) {
  return (
    <Box
      sx={{
        bgcolor: C.surface,
        border: `1px solid ${C.line}`,
        borderRadius: '10px',
        p: 2.25,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        minHeight: 128,
      }}
    >
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: '8px',
          bgcolor: soft,
          color: tone,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <Icon size={17} variant="Linear" color="currentColor" />
      </Box>
      <Box>
        <Typography
          sx={{
            fontSize: '1.6rem',
            fontWeight: 700,
            color: C.ink,
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value ?? '—'}
        </Typography>
        <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: C.muted, mt: 0.5 }}>
          {label}
        </Typography>
        {helper && (
          <Typography sx={{ fontSize: '0.72rem', color: C.meta, mt: 0.25 }}>{helper}</Typography>
        )}
      </Box>
    </Box>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [articles, setArticles] = useState([]);
  const [directory, setDirectory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      superAdminService.stats(),
      superAdminService.users(),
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

  const loading = stats === null && !error;
  const activeThreats = stats?.immediate_threat_count ?? 0;
  const satgasCount = users.filter((u) => u.role === 'satgas').length;
  const adminCount = users.filter((u) => u.role === 'admin').length;

  const feed = [
    ...articles.map((a) => ({
      key: `art-${a.id}`,
      label: a.title,
      meta: `Artikel · ${a.category || 'Edukasi'}`,
      at: a.created_at_iso || a.updated_at_iso,
      href: `/admin/artikel/${a.id}/edit`,
    })),
    ...users.map((u) => ({
      key: `usr-${u.id || u.user_id}`,
      label: u.display_name || u.username,
      meta: `Pengguna · @${u.username}`,
      at: u.created_at_iso,
      href: '/admin/pengguna',
    })),
  ]
    .sort((x, y) => new Date(y.at || 0) - new Date(x.at || 0))
    .slice(0, 6);

  return (
    <Box>
      

      {error && (
        <Alert severity="info" sx={{ mb: 3, borderRadius: '8px', fontSize: '0.82rem' }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Skeleton variant="rounded" height={420} sx={{ borderRadius: '8px' }} />
      ) : (
        <>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
              gap: 2,
              mb: 3,
            }}
          >
            <StatCard
              icon={Warning2}
              label="Ancaman segera"
              value={activeThreats}
              helper={activeThreats > 0 ? 'Perlu tindak lanjut cepat' : 'Tidak ada laporan kritis'}
              tone={activeThreats > 0 ? C.rust : C.emerald}
              soft={activeThreats > 0 ? C.rustSoft : C.emeraldSoft}
            />
            <StatCard
              icon={People}
              label="Akun satgas"
              value={satgasCount}
              helper={`${adminCount} admin kampus`}
            />
            <StatCard
              icon={Book1}
              label="Artikel terbit"
              value={articles.length}
              helper="Pusat Edukasi"
            />
            <StatCard
              icon={FolderOpen}
              label="Layanan direktori"
              value={directory.length}
              helper="Kontak bantuan publik"
            />
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(0, 1fr)' },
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
                    component={Link}
                    href={row.href}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      px: 2.5,
                      py: 1.5,
                      borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                      textDecoration: 'none',
                      '&:hover': { bgcolor: C.subtle },
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography noWrap sx={{ fontSize: '0.85rem', color: C.ink, fontWeight: 500 }}>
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
                <Box
                  key={item.href}
                  component={Link}
                  href={item.href}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    px: 2.5,
                    py: 1.65,
                    textDecoration: 'none',
                    color: C.ink,
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                    '&:hover': { bgcolor: C.subtle, color: C.plum },
                  }}
                >
                  {item.label}
                  <ArrowRight2 size={14} variant="Linear" color={C.meta} />
                </Box>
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
