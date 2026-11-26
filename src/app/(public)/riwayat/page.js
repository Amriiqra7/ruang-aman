'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';
import TextField from '@mui/material/TextField';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { DocumentText, LogoutCurve, Lock1 } from 'iconsax-react';
import toast from 'react-hot-toast';
import MenuItem from '@mui/material/MenuItem';
import { PriorityChip, StatusChip } from '@/components/common/Chips';
import RoleGuard from '@/components/common/RoleGuard';
import { authService, formatDate, reportService, universityService } from '@/services/services';
import { withToast } from '@/services/toastAction';
import { useAuth } from '@/context/AuthContext';

export default function RiwayatPage() {
  return (
    <RoleGuard roles={['pelapor', 'saksi']}>
      <RiwayatContent />
    </RoleGuard>
  );
}

function RiwayatContent() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [universities, setUniversities] = useState([]);
  const [universityId, setUniversityId] = useState(user?.university_id || '');
  const [uniBusy, setUniBusy] = useState(false);

  // History lock: 423 from the API means a PIN is needed before the list loads.
  const [locked, setLocked] = useState(false);
  const [pin, setPin] = useState('');
  const [pinBusy, setPinBusy] = useState(false);
  const [pinError, setPinError] = useState('');
  const [lockBusy, setLockBusy] = useState(false);

  useEffect(() => {
    universityService
      .list()
      .then((data) => setUniversities(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setUniversities([]));
  }, []);

  const saveUniversity = async () => {
    setUniBusy(true);
    const { ok, result } = await withToast(authService.updateUniversity(universityId || null), {
      loading: 'Menyimpan universitas…',
      success: 'Universitas akun diperbarui.',
    });
    setUniBusy(false);
    if (!ok) return;
    // Keep the cached session user in sync so /lapor pre-fills the new campus.
    try {
      const next = { ...user, university_id: result?.university_id || universityId || null };
      window.sessionStorage.setItem('ra_user', JSON.stringify(next));
      window.location.reload();
    } catch {}
  };

  const handleLogout = async () => {
    await withToast(logout(), { loading: 'Keluar dari sesi…', success: 'Sesi berakhir.' });
    router.push('/login');
  };

  useEffect(() => {
    reportService
      .mine()
      .then((data) => setItems(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        if (e?.status === 423) {
          setLocked(true);
          setItems(null);
          return;
        }
        setItems([]);
        setError(e.message);
      });
  }, []);

  const openHistory = async (e) => {
    e.preventDefault();
    if (!/^\d{4,6}$/.test(pin)) {
      setPinError('PIN terdiri dari 4 sampai 6 angka.');
      return;
    }
    setPinBusy(true);
    setPinError('');
    try {
      const res = await reportService.unlockHistory(pin);
      setItems(Array.isArray(res?.data) ? res.data : res?.data?.data || []);
      setLocked(false);
      setPin('');
    } catch (err) {
      setPinError(
        err?.status === 401 ? 'PIN tidak cocok.' : err?.message || 'Riwayat belum dapat dibuka.'
      );
    } finally {
      setPinBusy(false);
    }
  };

  const toggleLock = async () => {
    if (user?.history_lock_pin_set) {
      const current = window.prompt('Masukkan PIN Kunci Riwayat saat ini untuk menonaktifkan:');
      if (!current) return;
      setLockBusy(true);
      const { ok } = await withToast(
        authService.setHistoryLock({ action: 'remove', current_pin: current }),
        { loading: 'Menonaktifkan kunci…', success: 'Kunci riwayat dinonaktifkan.' }
      );
      setLockBusy(false);
      if (ok) {
        try {
          window.sessionStorage.setItem(
            'ra_user',
            JSON.stringify({ ...user, history_lock_pin_set: false })
          );
        } catch {}
        window.location.reload();
      }
      return;
    }
    const next = window.prompt('Buat PIN Kunci Riwayat (4 sampai 6 angka):');
    if (!next) return;
    if (!/^\d{4,6}$/.test(next)) {
      toast.error('PIN harus 4 sampai 6 angka.');
      return;
    }
    setLockBusy(true);
    const { ok } = await withToast(authService.setHistoryLock({ action: 'set', pin: next }), {
      loading: 'Mengaktifkan kunci…',
      success: 'Kunci riwayat aktif.',
    });
    setLockBusy(false);
    if (ok) {
      try {
        window.sessionStorage.setItem(
          'ra_user',
          JSON.stringify({ ...user, history_lock_pin_set: true })
        );
      } catch {}
      window.location.reload();
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 4 }}
      >
        <Box>
          <Typography variant="h2" sx={{ mb: 1 }}>
            Riwayat laporan saya
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: 14.5 }}>
            Laporan beridentitas yang terhubung dengan akun {user?.display_name || user?.username || 'kamu'}.
          </Typography>
        </Box>

        <Button
          onClick={handleLogout}
          variant="outlined"
          startIcon={<LogoutCurve size={16} variant="Linear" color="#C84B31" />}
          sx={{
            alignSelf: { xs: 'flex-start', sm: 'center' },
            borderRadius: '10px',
            borderColor: 'rgba(200, 75, 49, 0.25)',
            color: '#C84B31',
            bgcolor: '#FFF5F2',
            fontSize: 13,
            fontWeight: 600,
            textTransform: 'none',
            px: 2,
            py: 1,
            '&:hover': {
              borderColor: 'rgba(200, 75, 49, 0.4)',
              bgcolor: '#FDEAE4',
            },
          }}
        >
          Keluar dari Akun
        </Button>
      </Stack>

      {error && (
        <Alert severity="info" sx={{ mb: 3 }}>
          {error}{' '}
          <Link href="/login" style={{ fontWeight: 600 }}>
            Masuk kembali
          </Link>
        </Alert>
      )}

      {locked && (
        <Card sx={{ p: { xs: 3, sm: 4 }, maxWidth: 420, mx: 'auto', mb: 3 }}>
          <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mb: 1 }}>
            <Lock1 size={20} variant="Bulk" color="#514B7D" />
            <Typography sx={{ fontWeight: 700, fontSize: 16 }}>Riwayat terkunci</Typography>
          </Stack>
          <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 2 }}>
            Masukkan PIN Kunci Riwayat untuk melihat daftar laporan.
          </Typography>
          <Box component="form" onSubmit={openHistory}>
            <Stack spacing={1.5}>
              <TextField
                fullWidth
                type="password"
                inputMode="numeric"
                placeholder="PIN 4 sampai 6 angka"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                error={Boolean(pinError)}
                helperText={pinError || undefined}
                slotProps={{ input: { 'aria-label': 'PIN Kunci Riwayat' } }}
                sx={{
                  '& .MuiOutlinedInput-root': { borderRadius: '10px', bgcolor: '#FFFFFF' },
                }}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={pinBusy}
                sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 650 }}
              >
                {pinBusy ? 'Membuka…' : 'Buka riwayat'}
              </Button>
            </Stack>
          </Box>
        </Card>
      )}

      {!items && !locked && <Skeleton variant="rounded" height={280} sx={{ borderRadius: 3 }} />}

      {items && items.length === 0 && (
        <Card sx={{ p: 5, textAlign: 'center' }}>
          <DocumentText size={30} variant="Bulk" color="#8A85A6" />
          <Typography sx={{ fontWeight: 700, mt: 1.5, mb: 0.5 }}>Belum ada laporan terhubung</Typography>
          <Typography sx={{ fontSize: 13.5, color: 'text.secondary', mb: 2.5 }}>
            Laporan anonim tidak muncul di sini. Gunakan halaman lacak dengan kode kasus dan PIN.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ justifyContent: 'center' }}>
            <Button component={Link} href="/lapor" variant="contained">
              Buat laporan
            </Button>
            <Button component={Link} href="/lacak" variant="outlined">
              Lacak laporan
            </Button>
          </Stack>
        </Card>
      )}

      {items && items.length > 0 && (
        <Card sx={{ overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Kode kasus</TableCell>
                <TableCell>Kategori</TableCell>
                <TableCell>Prioritas</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Dibuat</TableCell>
                <TableCell align="right">Aksi</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((r) => (
                <TableRow key={r.case_code}>
                  <TableCell sx={{ fontWeight: 700 }}>{r.case_code}</TableCell>
                  <TableCell>{r.incident_category || '—'}</TableCell>
                  <TableCell><PriorityChip value={r.priority_level} /></TableCell>
                  <TableCell><StatusChip value={r.status} /></TableCell>
                  <TableCell>{formatDate(r.created_at_iso)}</TableCell>
                  <TableCell align="right">
                    <Button size="small" component={Link} href={`/chat?case_code=${encodeURIComponent(r.case_code)}`}>
                      Chat
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* University affiliation for future reports (pelapor/saksi only) */}
      <Card sx={{ p: 3, mt: 4 }}>
        <Typography sx={{ fontWeight: 700, fontSize: 15, color: '#252538', mb: 0.5 }}>
          Universitas afiliasi
        </Typography>
        <Typography sx={{ fontSize: 13, color: 'text.secondary', lineHeight: 1.6, mb: 2 }}>
          Pilihan ini dipakai otomatis saat kamu melapor berikutnya. Tidak memberi akses ke panel
          Satgas.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'center' } }}>
          <TextField
            select
            size="small"
            sx={{ minWidth: { sm: 280 } }}
            value={universityId}
            onChange={(e) => setUniversityId(e.target.value)}
            slotProps={{
              select: {
                displayEmpty: true,
                renderValue: (val) =>
                  universities.find((u) => u.id === val)?.name || (
                    <span style={{ color: '#85818C' }}>Belum terhubung</span>
                  ),
              },
            }}
          >
            <MenuItem value="">Tidak terkait universitas tertentu</MenuItem>
            {universities.map((u) => (
              <MenuItem key={u.id} value={u.id}>
                {u.name}
              </MenuItem>
            ))}
          </TextField>
          <Button
            variant="contained"
            disabled={uniBusy || universityId === (user?.university_id || '')}
            onClick={saveUniversity}
            sx={{ textTransform: 'none', borderRadius: '10px' }}
          >
            {uniBusy ? 'Menyimpan…' : 'Simpan universitas'}
          </Button>
        </Stack>
      </Card>

      {/* Second PIN so a shared device does not reveal the report list. */}
      <Card sx={{ p: 3, mt: 3 }}>
        <Typography sx={{ fontWeight: 700, fontSize: 15, color: '#252538', mb: 0.5 }}>
          Kunci Riwayat
        </Typography>
        <Typography sx={{ fontSize: 13, color: 'text.secondary', lineHeight: 1.6, mb: 2 }}>
          {user?.history_lock_pin_set
            ? 'Riwayat laporan di perangkat ini dilindungi PIN. Matikan bila perangkat hanya kamu yang pakai.'
            : 'Tambahkan PIN 4 sampai 6 angka agar daftar riwayat tidak terbuka begitu akun dimasuki.'}
        </Typography>
        <Button
          variant={user?.history_lock_pin_set ? 'outlined' : 'contained'}
          disabled={lockBusy}
          onClick={toggleLock}
          startIcon={<Lock1 size={16} variant="Linear" />}
          sx={{
            textTransform: 'none',
            borderRadius: '10px',
            fontWeight: 650,
            ...(user?.history_lock_pin_set
              ? { borderColor: '#DCD8E5', color: '#C84B31' }
              : { boxShadow: 'none' }),
          }}
        >
          {lockBusy
            ? 'Memproses…'
            : user?.history_lock_pin_set
              ? 'Nonaktifkan kunci'
              : 'Aktifkan kunci riwayat'}
        </Button>
      </Card>
    </Container>
  );
}
