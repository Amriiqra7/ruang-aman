'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import { Add } from 'iconsax-react';
import { superAdminService, formatDate, listRows, listMeta } from '@/services/services';
import TablePager from '@/components/dashboard/TablePager';
import {
  C,
  EmptyState,
  StatusDotBadge,
  SurfaceCard,
  primaryBtnSx,
  secondaryBtnSx,
} from '@/components/dashboard/PortalUI';

export default function AdminUniversitasPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, totalItems: 0 });

  useEffect(() => {
    superAdminService
      .universities({ page, limit: 20 })
      .then((data) => {
        setRows(listRows(data));
        setMeta(listMeta(data));
      })
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat universitas.');
      });
  }, [page]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          component={Link}
          href="/admin/universitas/new"
          variant="contained"
          startIcon={<Add size={16} />}
          sx={primaryBtnSx}
        >
          Tambah universitas
        </Button>
      </Box>

      {error && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: '8px', fontSize: '0.82rem' }}>
          {error}
        </Alert>
      )}

      <SurfaceCard noPadding>
        {!rows ? (
          <Skeleton variant="rectangular" height={200} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="Belum ada universitas"
            description="Setujui pengajuan kampus atau tambahkan universitas secara langsung."
          />
        ) : (
          <Stack>
            {rows.map((row, idx) => (
              <Stack
                key={row.id}
                direction="row"
                spacing={1.75}
                sx={{
                  alignItems: 'center',
                  px: 2.5,
                  py: 2,
                  borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: C.ink }} noWrap>
                    {row.name}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: C.meta, mt: 0.25 }} noWrap>
                    {[row.city, row.province].filter(Boolean).join(', ') || 'Lokasi belum diisi'}
                    {row.created_at_iso ? ` · ${formatDate(row.created_at_iso)}` : ''}
                  </Typography>
                </Box>
                <StatusDotBadge
                  label={row.is_active === false ? 'Nonaktif' : 'Aktif'}
                  tone={row.is_active === false ? 'neutral' : 'success'}
                />
                <Button
                  component={Link}
                  href={`/admin/universitas/${row.id}`}
                  size="small"
                  sx={{ ...secondaryBtnSx, py: 0.4, px: 1.25, fontSize: '0.75rem', flexShrink: 0 }}
                >
                  Detail
                </Button>
              </Stack>
            ))}
          </Stack>
        )}
        <TablePager
          page={meta.page}
          totalPages={meta.totalPages}
          totalItems={meta.totalItems}
          onChange={setPage}
          unit="universitas"
        />
      </SurfaceCard>

    </Box>
  );
}
