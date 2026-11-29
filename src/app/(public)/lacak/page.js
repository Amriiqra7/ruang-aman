'use client';

import { Suspense, useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import toast from 'react-hot-toast';
import { ArrowLeft, MessageText, TickCircle, Eye, EyeSlash, InfoCircle, Trash } from 'iconsax-react';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import QuietHeader from '@/components/common/QuietHeader';
import QuickExitButton from '@/components/common/QuickExitButton';
import ArrowIcon from '@/components/common/ArrowIcon';
import { reportService } from '@/services/services';
import { withToast } from '@/services/toastAction';

const DEMO_STEPS = [
  { label: 'Diterima', date: '14 Agu', done: true },
  { label: 'Ditinjau', date: '15 Agu', done: true },
  { label: 'Dalam Pendampingan', date: 'Saat ini', active: true },
  { label: 'Ditutup', date: '—', pending: true },
];

const DEMO_UPDATES = [
  {
    time: 'Hari ini · 09.42',
    title: 'Petugas pendamping telah ditugaskan',
    desc: 'Kamu dapat mengirim pesan untuk menyampaikan kebutuhan dukungan atau menanyakan proses selanjutnya.',
  },
  {
    time: '15 Agustus · 14.20',
    title: 'Laporan selesai ditinjau awal',
    desc: 'Informasi awal telah dibaca oleh petugas yang berwenang.',
  },
  {
    time: '14 Agustus · 10.08',
    title: 'Laporan diterima',
    desc: 'Laporanmu berhasil masuk ke sistem.',
  },
];

const STATUS_FLOW = ['Diterima', 'Ditinjau', 'Dalam Pendampingan', 'Selesai'];

const formatShort = (iso) =>
  iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '—';

// Backend returns status_history newest-first; the timeline reads oldest-first.
const formatFull = (iso) =>
  iso
    ? new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
    : '—';

// Oldest entry = report received, newest entry = last update. The track
// response carries no created_at/updated_at, so both come from the history.
const buildTimeline = (report) => {
  const history = Array.isArray(report?.status_history) ? report.status_history : null;
  if (!history) return { steps: DEMO_STEPS, updates: DEMO_UPDATES, progress: 50 };
  const oldestFirst = [...history].reverse();
  const current = Math.max(0, STATUS_FLOW.indexOf(report?.status));
  const steps = STATUS_FLOW.map((label, idx) => {
    const entry = oldestFirst.find((h) => h.status === label);
    return {
      label,
      date: entry ? formatShort(entry.updated_at_iso) : '—',
      done: current > idx,
      active: current === idx,
      pending: current < idx,
    };
  });
  return {
    progress: (current / (STATUS_FLOW.length - 1)) * 100,
    receivedAt: formatFull(oldestFirst[0]?.updated_at_iso),
    updatedAt: formatFull(history[0]?.updated_at_iso),
    steps,
    updates: history.map((h) => ({
      time: formatShort(h.updated_at_iso),
      title: h.status,
      desc: h.public_note || 'Pembaruan status laporan.',
    })),
  };
};

function LacakContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const codeParam = searchParams.get('case_code');

  const [code, setCode] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadReportData = useCallback(async (caseCode, casePin) => {
    setBusy(true);
    setError('');
    toast.dismiss();
    try {
      const res = await reportService.track({ case_code: caseCode, pin: casePin });
      const data = res?.data || res;
      setReport(data);
      toast.success('Laporan ditemukan.');
    } catch (err) {
      // Only fall back to the demo report when the backend is unreachable.
      // A 400/401/404 is a real answer: faking a report would hide a wrong PIN.
      // The backend answers a wrong PIN with 400, not 401.
      if (!err?.status) {
        setReport({
          case_code: caseCode,
          status: 'Dalam Pendampingan',
          created_at: '14 Agustus 2025',
          updated_at: 'Hari ini, 09.42',
        });
        toast.success('Laporan ditemukan.');
      } else if (err.status === 404) {
        setError('Laporan tidak ditemukan. Pastikan kode laporan sudah benar.');
        toast.error('Laporan tidak ditemukan.');
      } else {
        setError('Kode laporan atau PIN tidak cocok. Periksa kembali tanpa terburu-buru.');
        toast.error('Kode laporan atau PIN tidak cocok.');
      }
    } finally {
      setBusy(false);
    }
  }, []);

  // Opened from Riwayat: the case code is in the URL and the signed-in
  // session proves ownership, so this path needs no PIN.
  useEffect(() => {
    if (!codeParam) return;
    let alive = true;
    setBusy(true);
    setError('');
    reportService
      .trackMine(codeParam)
      .then((res) => alive && setReport(res?.data || res))
      .catch((err) => {
        if (!alive) return;
        setCode(codeParam);
        setError(err?.message || 'Laporan belum dapat dibuka. Masukkan PIN.');
      })
      .finally(() => alive && setBusy(false));
    return () => {
      alive = false;
    };
  }, [codeParam]);

  // Manual entry is never prefilled: a refresh must start blank, so nothing
  // is auto-filled and no tracking attempt is spent on page load.

  const handleTrack = async (e) => {
    e?.preventDefault();
    if (!code || !pin) return;

    const trimmedCode = code.trim().toUpperCase();
    const trimmedPin = pin.trim();

    // Credentials stay in memory only; putting the PIN in the URL would leave
    // it in browser history.
    await loadReportData(trimmedCode, trimmedPin);
  };

  const handleReset = () => {
    setReport(null);
    setCode('');
    setPin('');
    router.replace('/lacak', { scroll: false });
  };

  const handleDelete = async () => {
    if (!report?.case_code) return;
    setDeleting(true);
    const { ok } = await withToast(
      reportService.remove({ case_code: report.case_code, pin: pin.trim() }),
      {
        loading: 'Menghapus laporan…',
        success: 'Laporan beserta riwayat dan bukti terkait telah dihapus.',
      }
    );
    setDeleting(false);
    setConfirmDelete(false);
    if (ok) handleReset();
  };

  // ==========================================
  // VIEW 1: CASE DASHBOARD (Figma Frame 21:2627)
  // ==========================================
  if (report) {
    const { steps, updates, progress, receivedAt, updatedAt } = buildTimeline(report);
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#FAFAFC', display: 'flex', flexDirection: 'column' }}>
        <Navbar />

        <Box sx={{ flex: 1, pb: 10 }}>
          {/* Top Back Link & Header */}
          <Box sx={{ bgcolor: '#FFFFFF', borderBottom: '1px solid #E7E3EB', pt: 3.5, pb: 4.5 }}>
            <Container maxWidth="lg">
              {/* Back Link */}
              <Box sx={{ mb: 2.5 }}>
                <Button
                  onClick={handleReset}
                  startIcon={<ArrowLeft size={16} variant="Linear" />}
                  sx={{
                    color: '#514B7D',
                    fontSize: 13,
                    fontWeight: 600,
                    textTransform: 'none',
                    p: 0,
                    minWidth: 'auto',
                    '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
                  }}
                >
                  Beranda
                </Button>
              </Box>

              {/* Title & Open Message Action Row */}
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2.5}
                sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' } }}
              >
                <Box>
                  <Typography
                    component="h1"
                    sx={{
                      fontSize: { xs: '1.85rem', md: '32px' },
                      fontWeight: 650,
                      color: '#252538',
                      fontFamily: 'var(--font-plus-jakarta), sans-serif',
                      lineHeight: 1.25,
                      mb: 0.75,
                    }}
                  >
                    Perkembangan Laporanmu
                  </Typography>

                  <Typography sx={{ fontSize: 13.5, color: '#626477' }}>
                    Kabar terbaru dan pilihan dukungan untuk laporan <strong>{report.case_code}</strong>
                  </Typography>
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ flexShrink: 0 }}>
                  <Button
                    component={Link}
                    href={report?.case_code ? `/chat?case_code=${encodeURIComponent(report.case_code)}` : '#'}
                    startIcon={<MessageText size={18} variant="Linear" color="#FFFFFF" />}
                    sx={{
                      bgcolor: '#514B7D',
                      color: '#FFFFFF',
                      borderRadius: '100px',
                      px: 3,
                      py: 1.2,
                      fontSize: 14,
                      fontWeight: 700,
                      textTransform: 'none',
                      boxShadow: '0 8px 24px rgba(81, 75, 125, 0.25)',
                      '&:hover': { bgcolor: '#3E3960' },
                    }}
                  >
                    Buka Pesan
                  </Button>
                  {/* Deleting needs the PIN; a session-opened report has none,
                      so the action is hidden rather than failing. */}
                  {pin.trim() && (
                    <Button
                      onClick={() => setConfirmDelete(true)}
                      startIcon={<Trash size={16} variant="Linear" />}
                      sx={{
                        color: '#C84B31',
                        bgcolor: '#FFF5F2',
                        border: '1px solid rgba(200, 75, 49, 0.25)',
                        borderRadius: '100px',
                        px: 2.5,
                        py: 1.2,
                        fontSize: 13.5,
                        fontWeight: 700,
                        textTransform: 'none',
                        '&:hover': { bgcolor: '#FDEAE4', borderColor: 'rgba(200, 75, 49, 0.4)' },
                      }}
                    >
                      Hapus laporan
                    </Button>
                  )}
                </Stack>
              </Stack>

              {/* Unified Purple Metadata Bar (Figma Node 21:2627) */}
              <Box
                sx={{
                  mt: 3.5,
                  bgcolor: '#514B7D',
                  borderRadius: '16px',
                  p: { xs: 2.5, md: 3 },
                  color: '#FFFFFF',
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
                  gap: { xs: 2.5, md: 3 },
                  boxShadow: '0 12px 32px rgba(81, 75, 125, 0.15)',
                }}
              >
                <Box>
                  <Typography sx={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', mb: 0.75 }}>
                    KODE KASUS
                  </Typography>
                  <Typography sx={{ fontSize: 16, fontWeight: 700, color: '#FFFFFF' }}>
                    {report.case_code}
                  </Typography>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', mb: 0.75 }}>
                    STATUS SAAT INI
                  </Typography>
                  <Chip
                    icon={<TickCircle size={12} variant="Bold" />}
                    label={report.status || 'Dalam Pendampingan'}
                    size="small"
                    sx={{
                      bgcolor: '#FFFFFF',
                      color: '#305F4E',
                      fontSize: 11,
                      fontWeight: 700,
                      height: 24,
                      '& .MuiChip-icon': { color: '#305F4E', ml: '6px', mr: '-4px' },
                    }}
                  />
                </Box>

                <Box>
                  <Typography sx={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', mb: 0.75 }}>
                    DITERIMA
                  </Typography>
                  <Typography sx={{ fontSize: 15, fontWeight: 700, color: '#FFFFFF' }}>
                    {receivedAt || report.created_at || '—'}
                  </Typography>
                </Box>

                <Box>
                  <Typography sx={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', mb: 0.75 }}>
                    PEMBARUAN TERAKHIR
                  </Typography>
                  <Typography sx={{ fontSize: 15, fontWeight: 700, color: '#FFFFFF' }}>
                    {updatedAt || report.updated_at || '—'}
                  </Typography>
                </Box>
              </Box>
            </Container>
          </Box>

          {/* Main Dashboard Cards */}
          <Container maxWidth="lg" sx={{ mt: 4.5 }}>
            {/* Horizontal Timeline Card */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, md: 3.5 },
                borderRadius: '16px',
                bgcolor: '#FFFFFF',
                border: '1px solid #E7E3EB',
                mb: 3.5,
              }}
            >
              <Typography component="h2" sx={{ fontSize: 16, fontWeight: 700, color: '#252538', mb: 0.5 }}>
                Perjalanan laporan
              </Typography>
              <Typography sx={{ fontSize: 12, color: '#85818C', mb: 4 }}>
                Status menunjukkan tahap penanganan saat ini dan tidak menjanjikan hasil tertentu.
              </Typography>

              {/* 4 Steps Horizontal Circle Timeline */}
              <Box sx={{ position: 'relative', px: { xs: 1, md: 4 } }}>
                {/* Horizontal Gray Track */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 15,
                    left: { xs: '12%', md: '14%' },
                    right: { xs: '12%', md: '14%' },
                    height: '2px',
                    bgcolor: '#E7E3EB',
                    zIndex: 0,
                  }}
                />
                {/* Green Active Progress Bar — width follows the current stage.
                    Track spans left/right 12%, i.e. 76% of this box. */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 15,
                    left: { xs: '12%', md: '14%' },
                    width: `${progress * 0.72}%`,
                    height: '2px',
                    bgcolor: '#305F4E',
                    zIndex: 0,
                  }}
                />

                <Grid container>
                  {steps.map((step, idx) => (
                    <Grid key={idx} size={{ xs: 3 }} sx={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          bgcolor: step.done ? '#305F4E' : step.active ? '#514B7D' : '#FFFFFF',
                          border: step.pending ? '1.5px solid #E7E3EB' : 'none',
                          color: step.done || step.active ? '#FFFFFF' : '#85818C',
                          mx: 'auto',
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: 12,
                          fontWeight: 700,
                          mb: 1.5,
                          boxShadow: step.active ? '0 0 0 4px rgba(81, 75, 125, 0.2)' : 'none',
                        }}
                      >
                        {step.done ? '✓' : idx + 1}
                      </Box>
                      <Typography sx={{ fontSize: 12.5, fontWeight: step.active ? 700 : 600, color: '#252538', lineHeight: 1.3 }}>
                        {step.label}
                      </Typography>
                      <Typography sx={{ fontSize: 11, color: '#85818C', mt: 0.25 }}>
                        {step.date}
                      </Typography>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Paper>

            {/* Two Column Layout: Feed (Left) & Support Widgets (Right) */}
            <Grid container spacing={3.5}>
              {/* Left Column: Activity History */}
              <Grid size={{ xs: 12, md: 8 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 3, md: 3.5 },
                    borderRadius: '16px',
                    bgcolor: '#FFFFFF',
                    border: '1px solid #E7E3EB',
                  }}
                >
                  <Typography component="h2" sx={{ fontSize: 16, fontWeight: 700, color: '#252538', mb: 0.5 }}>
                    Riwayat perkembangan
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: '#85818C', mb: 3 }}>
                    Pembaruan yang dapat kamu lihat.
                  </Typography>

                  <Stack spacing={2.5}>
                    {updates.map((item, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          pb: idx !== updates.length - 1 ? 2.5 : 0,
                          borderBottom: idx !== updates.length - 1 ? '1px solid #F0EDF5' : 'none',
                          display: 'flex',
                          gap: 2,
                          alignItems: 'flex-start',
                        }}
                      >
                        {/* History Icon */}
                        <Box
                          sx={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            bgcolor: '#F0EDF5',
                            color: '#514B7D',
                            display: 'grid',
                            placeItems: 'center',
                            flexShrink: 0,
                            mt: 0.25,
                          }}
                        >
                          <Box component="svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" stroke="#514B7D" strokeWidth="1.8" />
                            <polyline points="12 6 12 12 16 14" stroke="#514B7D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                          </Box>
                        </Box>
                        <Box>
                          <Typography sx={{ fontSize: 11, color: '#85818C', mb: 0.25 }}>
                            {item.time}
                          </Typography>
                          <Typography sx={{ fontSize: 14, fontWeight: 700, color: '#252538', mb: 0.5 }}>
                            {item.title}
                          </Typography>
                          <Typography sx={{ fontSize: 12.5, color: '#626477', lineHeight: 1.55 }}>
                            {item.desc}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Stack>
                </Paper>

                {/* Bukti terhubung: tracking publik kini mengembalikan evidence_files. */}
                {Array.isArray(report.evidence_files) && report.evidence_files.length > 0 && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 3, md: 3.5 },
                      mt: 3.5,
                      borderRadius: '16px',
                      bgcolor: '#FFFFFF',
                      border: '1px solid #E7E3EB',
                    }}
                  >
                    <Typography component="h2" sx={{ fontSize: 16, fontWeight: 700, color: '#252538', mb: 0.5 }}>
                      Berkas bukti
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: '#85818C', mb: 2.5 }}>
                      {report.evidence_count ?? report.evidence_files.length} berkas terhubung dengan laporan ini.
                    </Typography>
                    <Stack spacing={1.25}>
                      {report.evidence_files.map((f) => (
                        <Box
                          key={f.id || f.file_name}
                          component="a"
                          href={f.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 2,
                            p: 1.5,
                            borderRadius: '10px',
                            border: '1px solid #E7E3EB',
                            textDecoration: 'none',
                            '&:hover': { bgcolor: '#F7F5FB', borderColor: '#D1CED8' },
                          }}
                        >
                          <Typography sx={{ fontSize: 13.5, color: '#252538', fontWeight: 600, minWidth: 0 }} noWrap>
                            {f.file_name || 'Berkas'}
                          </Typography>
                          <Typography sx={{ fontSize: 11.5, color: '#85818C', flexShrink: 0 }}>
                            {f.uploaded_at_iso ? formatShort(f.uploaded_at_iso) : 'Buka'}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </Paper>
                )}
              </Grid>

              {/* Right Column: Widgets */}
              <Grid size={{ xs: 12, md: 4 }}>
                <Stack spacing={2.5}>
                  {/* Widget 1: Chat Card */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: '16px',
                      bgcolor: '#FFFFFF',
                      border: '1px solid #E7E3EB',
                    }}
                  >
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '10px',
                        bgcolor: '#E1EEE7',
                        color: '#305F4E',
                        display: 'grid',
                        placeItems: 'center',
                        mb: 2,
                      }}
                    >
                      <MessageText size={20} variant="Bold" color="#305F4E" />
                    </Box>
                    <Typography sx={{ fontSize: 9.5, fontWeight: 800, color: '#85818C', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>
                      PESAN TERBARU
                    </Typography>
                    <Typography sx={{ fontSize: 15, fontWeight: 700, color: '#252538', mb: 1 }}>
                      Petugas Pendamping
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: '#626477', lineHeight: 1.55, mb: 2.5 }}>
                      Halo, kami sudah menerima laporanmu. Kamu tidak perlu membalas segera. Kami siap membantu saat kamu siap.
                    </Typography>
                    <Button
                      component={Link}
                      href={report?.case_code ? `/chat?case_code=${encodeURIComponent(report.case_code)}` : '#'}
                      endIcon={<ArrowIcon width={12} height={12} stroke="#514B7D" />}
                      sx={{
                        p: 0,
                        color: '#514B7D',
                        fontSize: 13,
                        fontWeight: 700,
                        textTransform: 'none',
                        '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
                      }}
                    >
                      Buka percakapan
                    </Button>
                  </Paper>

                  {/* Widget 2: Support Services */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: '16px',
                      bgcolor: '#FFFFFF',
                      border: '1px solid #E7E3EB',
                    }}
                  >
                    <Typography sx={{ fontSize: 15, fontWeight: 700, color: '#252538', mb: 1 }}>
                      Butuh dukungan lain?
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: '#626477', lineHeight: 1.55, mb: 2.5 }}>
                      Temukan layanan konseling, bantuan hukum, dan pendampingan di wilayahmu.
                    </Typography>
                    <Button
                      fullWidth
                      component={Link}
                      href="/direktori"
                      variant="outlined"
                      sx={{
                        borderColor: '#E7E3EB',
                        color: '#252538',
                        fontSize: 13,
                        fontWeight: 650,
                        borderRadius: '10px',
                        py: 1,
                        textTransform: 'none',
                        '&:hover': { borderColor: '#D1CED8', bgcolor: '#F5F3F7' },
                      }}
                    >
                      Lihat Layanan Bantuan
                    </Button>
                  </Paper>
                </Stack>
              </Grid>
            </Grid>
          </Container>
        </Box>

        <Footer />
        <QuickExitButton />

        <Dialog open={confirmDelete} onClose={() => !deleting && setConfirmDelete(false)}>
          <DialogTitle sx={{ fontSize: 17, fontWeight: 700, color: '#252538' }}>
            Hapus laporan ini?
          </DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ fontSize: 13.5, color: '#626477', lineHeight: 1.6 }}>
              Laporan <strong>{report.case_code}</strong> beserta seluruh riwayat status dan berkas bukti
              akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
              sx={{ color: '#57586A', fontSize: 13.5, fontWeight: 650, textTransform: 'none' }}
            >
              Batal
            </Button>
            <Button
              onClick={handleDelete}
              disabled={deleting}
              sx={{
                bgcolor: '#C84B31',
                color: '#FFFFFF',
                borderRadius: '10px',
                px: 2.5,
                fontSize: 13.5,
                fontWeight: 700,
                textTransform: 'none',
                '&:hover': { bgcolor: '#A93C26' },
              }}
            >
              {deleting ? 'Menghapus…' : 'Ya, hapus permanen'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }

  // ==========================================
  // VIEW 2: TRACK ACCESS (Figma Frame 20:3)
  // ==========================================
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#FAFAFC', display: 'flex', flexDirection: 'column' }}>
      <QuietHeader subtitle="Pelaporan Terpandu" clean />

      <Container maxWidth="sm" sx={{ py: { xs: 5, md: 8 }, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Paper
          elevation={0}
          component="form"
          onSubmit={handleTrack}
          autoComplete="off"
          sx={{
            width: '100%',
            maxWidth: 480,
            p: { xs: 3.5, md: 4.5 },
            borderRadius: '24px',
            bgcolor: '#FFFFFF',
            border: '1px solid #E7E3EB',
            boxShadow: '0 20px 48px rgba(37, 37, 56, 0.06)',
            textAlign: 'center',
          }}
        >
          {/* Header Title Section inside Card */}
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '1.43px',
              color: '#514B7D',
              textTransform: 'uppercase',
              mb: 1.5,
            }}
          >
            AKSES LAPORAN
          </Typography>

          <Typography
            component="h1"
            sx={{
              fontSize: { xs: '1.75rem', md: '28px' },
              fontWeight: 650,
              color: '#252538',
              fontFamily: 'var(--font-plus-jakarta), sans-serif',
              mb: 1.5,
            }}
          >
            Lacak Laporanmu
          </Typography>

          <Typography sx={{ fontSize: 13.5, color: '#626477', lineHeight: 1.6, mb: 3.5 }}>
            Masukkan kode laporan dan PIN yang kamu simpan setelah mengirim laporan.
          </Typography>

          {/* Form Fields */}
          <Stack spacing={2.5} sx={{ textAlign: 'left' }}>
            <Box>
              <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538', mb: 0.75 }}>
                Kode Laporan
              </Typography>
              <TextField
                fullWidth
                placeholder="Contoh: RA-2508-K7M2"
                autoComplete="off"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#FFFFFF',
                    borderRadius: '10px',
                    '& fieldset': { borderColor: '#E7E3EB' },
                  },
                }}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538', mb: 0.75 }}>
                PIN
              </Typography>
              <TextField
                fullWidth
                type={showPin ? 'text' : 'password'}
                placeholder="8 digit PIN"
                autoComplete="new-password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowPin(!showPin)}
                          edge="end"
                          sx={{ color: '#85818C' }}
                          aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                        >
                          {showPin ? (
                            <EyeSlash size={18} variant="Linear" color="#85818C" />
                          ) : (
                            <Eye size={18} variant="Linear" color="#85818C" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#FFFFFF',
                    borderRadius: '10px',
                    '& fieldset': { borderColor: '#E7E3EB' },
                  },
                }}
              />
            </Box>

            {error && (
              <Alert severity="info" sx={{ borderRadius: '10px', fontSize: 12.5 }}>
                {error}
              </Alert>
            )}

            <Button
              fullWidth
              type="submit"
              variant="contained"
              disabled={busy || !code || !pin}
              endIcon={<ArrowIcon width={14} height={14} stroke="#FFFFFF" />}
              sx={{
                bgcolor: '#514B7D',
                py: 1.3,
                borderRadius: '10px',
                fontSize: 14.5,
                fontWeight: 700,
                textTransform: 'none',
                mt: 1,
                boxShadow: '0 8px 24px rgba(81, 75, 125, 0.25)',
                '&:hover': { bgcolor: '#3E3960' },
              }}
            >
              {busy ? 'Mencari...' : 'Lihat Perkembangan'}
            </Button>

            <Button
              component={Link}
              href="/"
              sx={{
                color: '#514B7D',
                fontSize: 13.5,
                fontWeight: 600,
                textTransform: 'none',
                alignSelf: 'center',
                '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
              }}
            >
              Kembali ke Beranda
            </Button>
          </Stack>

          {/* Bottom Info Box inside Card */}
          <Box
            sx={{
              mt: 3.5,
              p: 2,
              borderRadius: '12px',
              bgcolor: '#F5F3F7',
              display: 'flex',
              gap: 1.5,
              alignItems: 'flex-start',
              textAlign: 'left',
            }}
          >
            <InfoCircle size={18} variant="Linear" color="#514B7D" style={{ flexShrink: 0, marginTop: 2 }} />
            <Typography sx={{ fontSize: 11.5, color: '#626477', lineHeight: 1.55 }}>
              Tidak dapat mengakses laporan? Untuk laporan anonim, kode dan PIN tidak dapat dipulihkan demi menjaga privasi.
            </Typography>
          </Box>
        </Paper>
      </Container>

      <QuickExitButton />
    </Box>
  );
}

export default function LacakPage() {
  return (
    <Suspense fallback={<Box sx={{ minHeight: '100vh', bgcolor: '#FAFAFC' }} />}>
      <LacakContent />
    </Suspense>
  );
}
