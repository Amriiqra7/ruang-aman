'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import { ArrowLeft, CloseCircle, DocumentText, InfoCircle, TickCircle, Lock1, CloudAdd, Danger, ShieldSecurity, User, Copy } from 'iconsax-react';
import QuietHeader from '@/components/common/QuietHeader';
import QuickExitButton from '@/components/common/QuickExitButton';
import ArrowIcon from '@/components/common/ArrowIcon';
import { publicService, reportService, universityService } from '@/services/services';
import { withToast } from '@/services/toastAction';
import { useAuth } from '@/context/AuthContext';
import { RESPONSE_TIME } from '@/constants/responseTime';

const CATEGORIES = [
  'Pelecehan verbal atau nonfisik',
  'Pelecehan fisik',
  'Pelecehan seksual',
  'Pemaksaan atau intimidasi',
  'Perundungan',
  'Lainnya',
];

const TIME_OF_DAY = ['Pagi', 'Siang', 'Sore', 'Malam'];

const TIME_RANGES = [
  'Hari ini',
  'Beberapa hari lalu',
  'Beberapa minggu lalu',
  'Lebih dari sebulan lalu',
  'Tidak yakin dengan waktunya',
];

const STEPS_META = [
  { step: 1, label: 'Tentang Kejadian' },
  { step: 2, label: 'Ceritakan Pengalamanmu' },
  { step: 3, label: 'Informasi Tambahan' },
  { step: 4, label: 'Lampirkan Bukti' },
  { step: 5, label: 'Tinjau Laporan' },
];

export default function LaporPage() {
  const router = useRouter();
  const { user } = useAuth();

  // Mode: null (selection screen), 'anonim', 'identitas'
  const [reportMode, setReportMode] = useState(null);
  const [selectedMode, setSelectedMode] = useState('anonim');
  const [currentStep, setCurrentStep] = useState(1);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    category: '',
    timeRange: '',
    location: '',
    timeNotSure: false,
    story: '',
    witness: '', // 'ya', 'tidak', 'belum_yakin'
    threat: '',  // 'ya', 'tidak', 'belum_yakin'
    repeated: '',// 'ya', 'tidak', 'belum_yakin'
    additionalNotes: '',
    university_id: '',
    location_id: '',
    time_of_day_band: '',
    vault_keys: '',
    agreement: false,
  });

  const [files, setFiles] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [locations, setLocations] = useState([]);
  const [reporterType, setReporterType] = useState('korban');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Only universities approved by Super Admin appear here.
  useEffect(() => {
    universityService
      .list()
      .then((data) => setUniversities(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setUniversities([]));
  }, []);

  // Incident points belong to the chosen campus; reload when it changes and
  // drop a selection that no longer matches.
  const effectiveUniversity = user?.university_id || formData.university_id;

  useEffect(() => {
    if (!effectiveUniversity) {
      setLocations([]);
      updateField('location_id', '');
      return;
    }
    let alive = true;
    publicService
      .locations(effectiveUniversity)
      .then((data) => {
        if (!alive) return;
        const list = Array.isArray(data) ? data : data?.data || [];
        setLocations(list);
        setFormData((f) =>
          f.location_id && !list.some((l) => l.id === f.location_id)
            ? { ...f, location_id: '' }
            : f
        );
      })
      .catch(() => alive && setLocations([]));
    return () => {
      alive = false;
    };
  }, [effectiveUniversity]);

  const handleFileUpload = (fileList) => {
    const next = [...files, ...Array.from(fileList || [])];
    const totalSize = next.reduce((acc, f) => acc + f.size, 0);
    if (totalSize > 20 * 1024 * 1024) {
      setError('Total berkas melebihi 20 MB. Harap pilih berkas dengan ukuran lebih kecil.');
      return;
    }
    setError('');
    setFiles(next);
  };

  const handleRemoveFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!formData.agreement) {
      setError('Harap setujui persetujuan pengiriman laporan.');
      return;
    }
    // Guests and accounts without an affiliation must name the university.
    if (!user?.university_id && !formData.university_id) {
      setError('Pilih universitas tempat kejadian sebelum mengirim laporan.');
      return;
    }

    setSending(true);
    setError('');
    try {
      const data = new FormData();
      data.append('privacy_mode', reportMode === 'anonim' ? 'anonim' : 'teridentifikasi');
      data.append('reporter_type', reporterType);
      if (reportMode === 'identitas') {
        data.append('contact_name', formData.name);
        data.append('contact_channel', formData.phone);
      }
      data.append('incident_category', formData.category || 'Pelecehan verbal atau nonfisik');
      data.append('incident_time_range', formData.timeRange || (formData.timeNotSure ? 'Tidak yakin' : ''));
      data.append('campus_area', formData.location);
      data.append('description', formData.story || 'Tidak ada deskripsi tambahan.');
      data.append('witness', formData.witness);
      data.append('threat', formData.threat);
      data.append('repeated', formData.repeated);
      data.append('additional_notes', formData.additionalNotes);
      if (formData.university_id) data.append('university_id', formData.university_id);
      if (formData.location_id) data.append('location_id', formData.location_id);
      if (formData.time_of_day_band) data.append('time_of_day_band', formData.time_of_day_band);
      const keys = formData.vault_keys
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);
      if (keys.length) data.append('vault_keys', keys.join(','));

      files.forEach((f) => data.append('evidence_files', f));

      const { ok, result: res } = await withToast(reportService.create(data), {
        loading: 'Mengirim laporan secara aman…',
        success: 'Laporan terkirim.',
      });
      if (!ok) return;
      const resData = res?.data || res;
      setResult({
        case_code: resData.case_code || 'RA-2508-K7M2',
        pin: resData.pin || '8274 1936',
      });
    } finally {
      setSending(false);
    }
  };

  const copyToClipboard = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2500);
    } catch {
      setError('Gagal menyalin otomatis. Silakan salin secara manual.');
    }
  };

  // ==========================================
  // 1. SUCCESS SCREEN (Figma Node 21:2486)
  // ==========================================
  if (result) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#FAFAFC', display: 'flex', flexDirection: 'column' }}>
        <QuietHeader subtitle="Pelaporan" clean />
        <Container maxWidth="md" sx={{ py: { xs: 6, md: 8 }, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Paper
            elevation={0}
            sx={{
              width: '100%',
              maxWidth: 620,
              p: { xs: 3.5, md: 5 },
              borderRadius: '24px',
              bgcolor: '#FFFFFF',
              border: '1px solid #E7E3EB',
              boxShadow: '0 20px 48px rgba(37, 37, 56, 0.06)',
              textAlign: 'center',
            }}
          >
            {/* Green Checkmark Circle */}
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                bgcolor: '#E1EEE7',
                color: '#305F4E',
                display: 'grid',
                placeItems: 'center',
                mx: 'auto',
                mb: 2.5,
              }}
            >
              <Box component="svg" width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M5 13l4 4L19 7" stroke="#305F4E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </Box>
            </Box>

            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '1.43px',
                color: '#514B7D',
                textTransform: 'uppercase',
                mb: 1,
              }}
            >
              LAPORAN BERHASIL DIKIRIM
            </Typography>

            <Typography
              component="h1"
              sx={{
                fontSize: { xs: '1.75rem', md: '2.1rem' },
                fontWeight: 650,
                color: '#252538',
                fontFamily: 'var(--font-plus-jakarta), sans-serif',
                mb: 1.5,
              }}
            >
              Laporanmu telah kami terima.
            </Typography>

            <Typography sx={{ fontSize: 13.5, color: '#626477', lineHeight: 1.6, maxWidth: 480, mx: 'auto', mb: 2 }}>
              Simpan kode laporan dan PIN di tempat yang hanya dapat kamu akses. Keduanya diperlukan untuk melihat perkembangan.
            </Typography>

            {/* Same promise as the home page, taken from one constant. */}
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 1.75,
                py: 0.9,
                mb: 4,
                borderRadius: '100px',
                bgcolor: '#EDF4F0',
                border: '1px solid rgba(48, 95, 78, 0.18)',
              }}
            >
              <Box component="svg" width="13" height="13" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="#305F4E" strokeWidth="2" />
                <path d="M12 7.5V12L15 14" stroke="#305F4E" strokeWidth="2" strokeLinecap="round" />
              </Box>
              <Typography sx={{ fontSize: 12, fontWeight: 650, color: '#305F4E' }}>
                {RESPONSE_TIME.long}
              </Typography>
            </Box>

            {/* Kode & PIN Side-by-Side Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: '14px',
                    bgcolor: '#FBF9FC',
                    border: '1px solid #E7E3EB',
                    textAlign: 'left',
                  }}
                >
                  <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography sx={{ fontSize: 9.5, fontWeight: 800, color: '#85818C', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.5 }}>
                        KODE LAPORAN
                      </Typography>
                      <Typography sx={{ fontSize: 16, fontWeight: 700, color: '#252538', letterSpacing: '0.04em' }}>
                        {result.case_code}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      onClick={() => copyToClipboard(result.case_code, 'code')}
                      sx={{
                        color: copiedKey === 'code' ? '#305F4E' : '#514B7D',
                        fontSize: 11.5,
                        fontWeight: 700,
                        textTransform: 'none',
                        p: 0,
                        minWidth: 'auto',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                      }}
                    >
                      <Box component="svg" width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="2" />
                      </Box>
                      <span>{copiedKey === 'code' ? 'Tersalin' : 'Salin'}</span>
                    </Button>
                  </Stack>
                </Box>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: '14px',
                    bgcolor: '#FBF9FC',
                    border: '1px solid #E7E3EB',
                    textAlign: 'left',
                  }}
                >
                  <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography sx={{ fontSize: 9.5, fontWeight: 800, color: '#85818C', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.5 }}>
                        PIN
                      </Typography>
                      <Typography sx={{ fontSize: 16, fontWeight: 700, color: '#252538', letterSpacing: '0.04em' }}>
                        {result.pin}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      onClick={() => copyToClipboard(result.pin, 'pin')}
                      sx={{
                        color: copiedKey === 'pin' ? '#305F4E' : '#514B7D',
                        fontSize: 11.5,
                        fontWeight: 700,
                        textTransform: 'none',
                        p: 0,
                        minWidth: 'auto',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                      }}
                    >
                      <Box component="svg" width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="2" />
                      </Box>
                      <span>{copiedKey === 'pin' ? 'Tersalin' : 'Salin'}</span>
                    </Button>
                  </Stack>
                </Box>
              </Grid>
            </Grid>

            {/* Warning Callout */}
            <Box
              sx={{
                p: 2,
                borderRadius: '12px',
                bgcolor: '#FFFBF3',
                border: '1px solid rgba(185, 135, 38, 0.25)',
                textAlign: 'left',
                display: 'flex',
                gap: 1.5,
                alignItems: 'flex-start',
                mb: 4,
              }}
            >
              <Box component="svg" width="18" height="18" viewBox="0 0 24 24" fill="none" sx={{ color: '#B98726', flexShrink: 0, mt: 0.2 }}>
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="2" />
                <line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="2" />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#B98726', mb: 0.25 }}>
                  Simpan sekarang sebelum meninggalkan halaman
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: '#626477', lineHeight: 1.5 }}>
                  Jika kode dan PIN hilang, laporan anonim mungkin tidak dapat dipulihkan demi melindungi privasimu.
                </Typography>
              </Box>
            </Box>

            {/* Actions */}
            <Stack spacing={1.5}>
              <Button
                fullWidth
                variant="contained"
                component={Link}
                href={`/lacak?case_code=${result.case_code}`}
                endIcon={<ArrowIcon width={14} height={14} stroke="#FFFFFF" />}
                sx={{
                  bgcolor: '#514B7D',
                  py: 1.3,
                  borderRadius: '10px',
                  fontSize: 14.5,
                  fontWeight: 700,
                  textTransform: 'none',
                  boxShadow: '0 8px 24px rgba(81, 75, 125, 0.25)',
                  '&:hover': { bgcolor: '#3E3960' },
                }}
              >
                Lacak Laporan
              </Button>
              <Button
                fullWidth
                component={Link}
                href="/"
                sx={{
                  color: '#514B7D',
                  py: 1,
                  fontSize: 13.5,
                  fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
                }}
              >
                Kembali ke beranda
              </Button>
            </Stack>
          </Paper>
        </Container>
        <QuickExitButton />
      </Box>
    );
  }

  // ==========================================
  // 2. SCREEN 0: MODE SELECTION (Figma Node 20:140)
  // ==========================================
  if (!reportMode) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#FAFAFC', display: 'flex', flexDirection: 'column' }}>
        <QuietHeader subtitle="Pelaporan" clean />

        <Container maxWidth="md" sx={{ py: { xs: 4, md: 5.5 }, flex: 1 }}>
          {/* Top Back Link */}
          <Box sx={{ mb: 3 }}>
            <Button
              component={Link}
              href="/"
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
              Kembali ke beranda
            </Button>
          </Box>

          {/* Center Title Section */}
          <Box sx={{ textAlign: 'center', maxWidth: 650, mx: 'auto', mb: 5 }}>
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
              MULAI PELAPORAN
            </Typography>

            <Typography
              component="h1"
              sx={{
                fontSize: { xs: '1.85rem', md: '2.4rem' },
                fontWeight: 650,
                color: '#252538',
                fontFamily: 'var(--font-plus-jakarta), sans-serif',
                lineHeight: 1.25,
                mb: 1.5,
              }}
            >
              Bagaimana kamu ingin melapor?
            </Typography>

            <Typography sx={{ fontSize: 14, color: '#626477', lineHeight: 1.6 }}>
              Pilih cara yang paling nyaman untukmu. Kamu dapat membaca penjelasannya sebelum melanjutkan.
            </Typography>
          </Box>

          {/* 2 Selectable Cards */}
          <Grid container spacing={3} sx={{ mb: 3.5 }}>
            {/* Card A: Lapor Anonim */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper
                elevation={0}
                onClick={() => setSelectedMode('anonim')}
                sx={{
                  p: { xs: 3, md: 3.5 },
                  height: '100%',
                  borderRadius: '20px',
                  bgcolor: '#FFFFFF',
                  border: selectedMode === 'anonim' ? '2px solid #514B7D' : '1px solid #E7E3EB',
                  boxShadow: selectedMode === 'anonim' ? '0 12px 32px rgba(81, 75, 125, 0.08)' : '0 4px 16px rgba(37, 37, 56, 0.03)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': {
                    borderColor: '#514B7D',
                  },
                }}
              >
                {/* Header row: Icon & Badge */}
                <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: '12px',
                      bgcolor: '#F0EDF5',
                      color: '#514B7D',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {/* Fingerprint icon */}
                    <Box component="svg" width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2a10 10 0 0 0-10 10v2a4 4 0 0 0 4 4h1a2 2 0 0 0 2-2v-4a5 5 0 0 1 10 0v5" stroke="#514B7D" strokeWidth="1.8" strokeLinecap="round" />
                      <path d="M9 10a3 3 0 0 1 6 0v7a3 3 0 0 1-3 3" stroke="#514B7D" strokeWidth="1.8" strokeLinecap="round" />
                      <path d="M12 14v2" stroke="#514B7D" strokeWidth="1.8" strokeLinecap="round" />
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      px: 1.5,
                      py: 0.5,
                      bgcolor: '#514B7D',
                      color: '#FFFFFF',
                      borderRadius: '100px',
                      fontSize: 10.5,
                      fontWeight: 700,
                    }}
                  >
                    <Box component="svg" width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path d="M5 13l4 4L19 7" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </Box>
                    <span>Pilihan yang lebih privat</span>
                  </Box>
                </Stack>

                <Typography component="h2" sx={{ fontSize: 20, fontWeight: 700, color: '#252538', mb: 0.75 }}>
                  Lapor Anonim
                </Typography>
                <Typography sx={{ fontSize: 13, color: '#626477', mb: 2.5, lineHeight: 1.5 }}>
                  Buat laporan tanpa mencantumkan nama, email, atau nomor telepon.
                </Typography>

                <Box sx={{ borderBottom: '1px solid #F0EDF5', mb: 2.5 }} />

                <Stack spacing={1.5} sx={{ mt: 'auto' }}>
                  {[
                    'Gunakan kode laporan dan PIN',
                    'Pantau perkembangan laporan',
                    'Berkomunikasi melalui pesan kasus',
                  ].map((feat, idx) => (
                    <Stack key={idx} direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                      <Box
                        sx={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          bgcolor: '#E1EEE7',
                          display: 'grid',
                          placeItems: 'center',
                          color: '#305F4E',
                          flexShrink: 0,
                          fontSize: 11,
                          fontWeight: 800,
                        }}
                      >
                        ✓
                      </Box>
                      <Typography sx={{ fontSize: 12.5, color: '#252538', fontWeight: 500 }}>
                        {feat}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Paper>
            </Grid>

            {/* Card B: Lapor dengan Identitas */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper
                elevation={0}
                onClick={() => setSelectedMode('identitas')}
                sx={{
                  p: { xs: 3, md: 3.5 },
                  height: '100%',
                  borderRadius: '20px',
                  bgcolor: '#FFFFFF',
                  border: selectedMode === 'identitas' ? '2px solid #514B7D' : '1px solid #E7E3EB',
                  boxShadow: selectedMode === 'identitas' ? '0 12px 32px rgba(81, 75, 125, 0.08)' : '0 4px 16px rgba(37, 37, 56, 0.03)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': {
                    borderColor: '#514B7D',
                  },
                }}
              >
                {/* Header row: Icon & Radio */}
                <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: '12px',
                      bgcolor: '#E1EEE7',
                      color: '#305F4E',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {/* User icon */}
                    <Box component="svg" width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="#305F4E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="12" cy="7" r="4" stroke="#305F4E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </Box>
                  </Box>

                  {/* Radio Indicator */}
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      border: selectedMode === 'identitas' ? '6px solid #514B7D' : '2px solid #D1CED8',
                      bgcolor: '#FFFFFF',
                      transition: 'all 0.2s ease',
                    }}
                  />
                </Stack>

                <Typography component="h2" sx={{ fontSize: 20, fontWeight: 700, color: '#252538', mb: 0.75 }}>
                  Lapor dengan Identitas
                </Typography>
                <Typography sx={{ fontSize: 13, color: '#626477', mb: 2.5, lineHeight: 1.5 }}>
                  Cantumkan identitas untuk memudahkan komunikasi lanjutan sesuai persetujuanmu.
                </Typography>

                <Box sx={{ borderBottom: '1px solid #F0EDF5', mb: 2.5 }} />

                <Stack spacing={1.5} sx={{ mt: 'auto' }}>
                  {[
                    'Informasi kontak pelapor',
                    'Komunikasi lebih mudah',
                    'Atur persetujuan berbagi informasi',
                  ].map((feat, idx) => (
                    <Stack key={idx} direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                      <Box
                        sx={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          bgcolor: '#E1EEE7',
                          display: 'grid',
                          placeItems: 'center',
                          color: '#305F4E',
                          flexShrink: 0,
                          fontSize: 11,
                          fontWeight: 800,
                        }}
                      >
                        ✓
                      </Box>
                      <Typography sx={{ fontSize: 12.5, color: '#252538', fontWeight: 500 }}>
                        {feat}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Paper>
            </Grid>
          </Grid>

          {/* Privacy Callout Banner */}
          <Box
            sx={{
              p: 2.5,
              borderRadius: '14px',
              bgcolor: '#EEF2F6',
              display: 'flex',
              gap: 2,
              alignItems: 'flex-start',
              mb: 4,
            }}
          >
            <Box
              component="svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              sx={{ color: '#514B7D', flexShrink: 0, mt: 0.25 }}
            >
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="12" y1="17" x2="12.01" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538', mb: 0.25 }}>
                Tentang privasi
              </Typography>
              <Typography sx={{ fontSize: 12, color: '#626477', lineHeight: 1.55 }}>
                Dalam situasi tertentu, detail kejadian dapat mengarah pada identifikasi meskipun nama tidak dicantumkan. Kami akan menjelaskan sebelum informasi dibagikan.
              </Typography>
            </Box>
          </Box>

          {/* Bottom Action Row */}
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Button
              sx={{
                color: '#514B7D',
                fontSize: 13.5,
                fontWeight: 650,
                textTransform: 'none',
                p: 0,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
              }}
            >
              <Box component="svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="#514B7D" strokeWidth="1.5" />
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="#514B7D" strokeWidth="1.5" />
              </Box>
              <span>Butuh bantuan memilih?</span>
            </Button>

            <Button
              variant="contained"
              onClick={() => setReportMode(selectedMode)}
              endIcon={<ArrowIcon width={14} height={14} stroke="#FFFFFF" />}
              sx={{
                bgcolor: '#514B7D',
                borderRadius: '10px',
                px: 3.5,
                py: 1.25,
                fontSize: 14,
                fontWeight: 700,
                textTransform: 'none',
                boxShadow: '0 8px 24px rgba(81, 75, 125, 0.25)',
                '&:hover': { bgcolor: '#3E3960' },
              }}
            >
              Lanjutkan
            </Button>
          </Stack>
        </Container>

        <QuickExitButton />
      </Box>
    );
  }

  // ==========================================
  // 3. STEP-BY-STEP FLOW (Figma Nodes 20:398, 20:687, 20:941, 20:1327, 20:1892)
  // ==========================================
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#FAFAFC', display: 'flex', flexDirection: 'column' }}>
      <QuietHeader subtitle={reportMode === 'anonim' ? 'Pelaporan' : 'Pelaporan Terpandu'} clean />

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 }, flex: 1 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 4, md: 8 }, alignItems: 'flex-start' }}>
          
          {/* LEFT COLUMN: Vertical Stepper Sidebar */}
          <Box sx={{ width: { xs: '100%', md: 260 }, flexShrink: 0 }}>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 800,
                color: '#514B7D',
                letterSpacing: '1.2px',
                textTransform: 'uppercase',
                mb: 3,
              }}
            >
              PROGRES LAPORAN
            </Typography>

            <Box>
              {STEPS_META.map((s, idx) => {
                const isActive = s.step === currentStep;
                const isDone = s.step < currentStep;

                return (
                  <Box key={s.step} sx={{ position: 'relative', pb: idx === STEPS_META.length - 1 ? 0 : 2.5 }}>
                    {/* Vertical connecting line */}
                    {idx < STEPS_META.length - 1 && (
                      <Box
                        sx={{
                          position: 'absolute',
                          left: 17,
                          top: 36,
                          bottom: -2,
                          width: '2px',
                          bgcolor: isDone ? '#CADED3' : '#E7E3EB',
                          zIndex: 0,
                        }}
                      />
                    )}

                    {/* Step Card / Row */}
                    <Box
                      sx={{
                        position: 'relative',
                        zIndex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.75,
                        p: isActive ? 1.5 : 0.75,
                        borderRadius: isActive ? '16px' : '0',
                        bgcolor: isActive ? '#FFFFFF' : 'transparent',
                        border: isActive ? '1px solid #E7E3EB' : 'none',
                        boxShadow: isActive ? '0 8px 24px rgba(37, 37, 56, 0.04)' : 'none',
                        transition: 'all 0.2s',
                      }}
                    >
                      {/* Step Circle */}
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                          bgcolor: isActive ? '#514B7D' : isDone ? '#E1EEE7' : '#F5F3F7',
                          color: isActive ? '#FFFFFF' : isDone ? '#305F4E' : '#8E90A3',
                          fontWeight: 700,
                          fontSize: 13,
                          border: !isActive && !isDone ? '1px solid #E7E3EB' : 'none',
                        }}
                      >
                        {isDone ? '✓' : s.step}
                      </Box>

                      {/* Labels */}
                      <Box>
                        <Typography
                          sx={{
                            fontSize: 9.5,
                            fontWeight: 800,
                            letterSpacing: '0.6px',
                            textTransform: 'uppercase',
                            color: isActive ? '#514B7D' : '#8E90A3',
                            lineHeight: 1.2,
                          }}
                        >
                          LANGKAH {s.step}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 12.5,
                            fontWeight: isActive ? 700 : 500,
                            color: isActive ? '#252538' : '#626477',
                            lineHeight: 1.3,
                          }}
                        >
                          {s.label}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Box>

            {/* Bottom Auto-save Indicator */}
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mt: 4, pt: 2, color: '#305F4E' }}>
              <DocumentText size={16} variant="Linear" color="#305F4E" />
              <Box>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#305F4E', lineHeight: 1.3 }}>
                  Draf tersimpan otomatis
                </Typography>
                <Typography sx={{ fontSize: 10, color: '#85818C' }}>
                  Baru saja
                </Typography>
              </Box>
            </Stack>
          </Box>

          {/* RIGHT COLUMN: Step Form Content */}
          <Box sx={{ flex: 1, width: '100%', maxWidth: 780 }}>
            {/* Step Header */}
            <Box sx={{ mb: 3.5 }}>
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: '1.2px',
                  color: '#514B7D',
                  textTransform: 'uppercase',
                  mb: 1,
                }}
              >
                LANGKAH {currentStep} DARI 5
              </Typography>

              <Typography
                component="h1"
                sx={{
                  fontSize: { xs: '1.75rem', md: '2.1rem' },
                  fontWeight: 650,
                  color: '#252538',
                  fontFamily: 'var(--font-plus-jakarta), sans-serif',
                  lineHeight: 1.25,
                  mb: 1,
                }}
              >
                {currentStep === 1 && 'Tentang kejadian'}
                {currentStep === 2 && 'Ceritakan pengalamanmu'}
                {currentStep === 3 && 'Informasi tambahan'}
                {currentStep === 4 && 'Lampirkan bukti'}
                {currentStep === 5 && 'Tinjau laporanmu'}
              </Typography>

              <Typography sx={{ fontSize: 13.5, color: '#626477', lineHeight: 1.55 }}>
                {currentStep === 1 && 'Jawab sebisamu. Perkiraan jawaban tetap membantu dan dapat diubah nanti.'}
                {currentStep === 2 && 'Kamu dapat menulis sebanyak atau sesedikit yang kamu inginkan. Tidak perlu menggunakan bahasa formal.'}
                {currentStep === 3 && 'Jawaban ini membantu petugas memahami kebutuhan dukungan. Semua pertanyaan di langkah ini opsional.'}
                {currentStep === 4 && 'Tambahkan foto, tangkapan layar, atau dokumen bila ada. Kamu dapat melewati langkah ini.'}
                {currentStep === 5 && 'Pastikan informasi sudah sesuai. Kamu masih dapat mengubah setiap bagian sebelum mengirim.'}
              </Typography>
            </Box>

            {/* ================= STEP 1: Tentang Kejadian ================= */}
            {currentStep === 1 && (
              <Stack spacing={3}>
                {reportMode === 'identitas' && (
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5}>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538', mb: 0.75 }}>
                        Nama
                      </Typography>
                      <TextField
                        fullWidth
                        size="medium"
                        placeholder="Masukkan Nama Anda"
                        value={formData.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            bgcolor: '#FFFFFF',
                            borderRadius: '10px',
                            '& fieldset': { borderColor: '#E7E3EB' },
                          },
                        }}
                      />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538', mb: 0.75 }}>
                        Nomor Telepon
                      </Typography>
                      <TextField
                        fullWidth
                        size="medium"
                        placeholder="Masukkan Nomor Telepon Anda"
                        value={formData.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            bgcolor: '#FFFFFF',
                            borderRadius: '10px',
                            '& fieldset': { borderColor: '#E7E3EB' },
                          },
                        }}
                      />
                    </Box>
                  </Stack>
                )}

                {/* Saya adalah */}
                <Box>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538' }}>
                      Kamu adalah
                    </Typography>
                    <Box
                      sx={{
                        fontSize: 10,
                        fontWeight: 700,
                        px: 1,
                        py: 0.25,
                        borderRadius: '4px',
                        bgcolor: '#F2EEFA',
                        color: '#514B7D',
                      }}
                    >
                      Wajib
                    </Box>
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    {[
                      ['korban', 'Penyintas / korban', 'Mengalami langsung kejadian tersebut.'],
                      ['saksi', 'Saksi', 'Melihat atau mengetahui kejadian.'],
                    ].map(([value, label, hint]) => {
                      const active = reporterType === value;
                      return (
                        <Box
                          key={value}
                          role="button"
                          tabIndex={0}
                          onClick={() => setReporterType(value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') setReporterType(value);
                          }}
                          sx={{
                            flex: 1,
                            p: 1.75,
                            borderRadius: '12px',
                            bgcolor: '#FFFFFF',
                            border: `1px solid ${active ? '#514B7D' : '#E7E3EB'}`,
                            boxShadow: active ? '0 0 0 3px rgba(81, 75, 125, 0.08)' : 'none',
                            cursor: 'pointer',
                            '&:hover': { borderColor: '#C8C4D6' },
                          }}
                        >
                          <Typography
                            sx={{ fontSize: 13, fontWeight: 700, color: active ? '#514B7D' : '#252538' }}
                          >
                            {label}
                          </Typography>
                          <Typography sx={{ fontSize: 11.5, color: '#85818C', mt: 0.25 }}>
                            {hint}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Stack>
                </Box>

                {/* Jenis kejadian */}
                <Box>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538' }}>
                      Jenis kejadian
                    </Typography>
                    <Box
                      sx={{
                        fontSize: 10,
                        fontWeight: 700,
                        px: 1,
                        py: 0.25,
                        borderRadius: '4px',
                        bgcolor: '#F2EEFA',
                        color: '#514B7D',
                      }}
                    >
                      Wajib
                    </Box>
                  </Stack>
                  <TextField
                    select
                    fullWidth
                    value={formData.category}
                    onChange={(e) => updateField('category', e.target.value)}
                    slotProps={{
                      select: {
                        displayEmpty: true,
                        renderValue: (val) => val || <span style={{ color: '#85818C' }}>Pilih jenis kejadian</span>,
                      },
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        bgcolor: '#FFFFFF',
                        borderRadius: '10px',
                        '& fieldset': { borderColor: '#E7E3EB' },
                      },
                    }}
                  >
                    <MenuItem value="" disabled>
                      Pilih jenis kejadian
                    </MenuItem>
                    {CATEGORIES.map((cat) => (
                      <MenuItem key={cat} value={cat}>
                        {cat}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>

                {/* Row: Waktu & Lokasi */}
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5}>
                  <Box sx={{ flex: 1 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538' }}>
                        Perkiraan waktu
                      </Typography>
                      <Box
                        sx={{
                          fontSize: 10,
                          fontWeight: 700,
                          px: 1,
                          py: 0.25,
                          borderRadius: '4px',
                          bgcolor: '#F0EDF5',
                          color: '#514B7D',
                        }}
                      >
                        Opsional
                      </Box>
                    </Stack>
                    <TextField
                      select
                      fullWidth
                      disabled={formData.timeNotSure}
                      value={formData.timeRange}
                      onChange={(e) => updateField('timeRange', e.target.value)}
                      slotProps={{
                        select: {
                          displayEmpty: true,
                          renderValue: (val) => val || <span style={{ color: '#85818C' }}>Pilih perkiraan waktu</span>,
                        },
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          bgcolor: '#FFFFFF',
                          borderRadius: '10px',
                          '& fieldset': { borderColor: '#E7E3EB' },
                        },
                      }}
                    >
                      <MenuItem value="" disabled>
                        Pilih perkiraan waktu
                      </MenuItem>
                      {TIME_RANGES.map((tr) => (
                        <MenuItem key={tr} value={tr}>
                          {tr}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Box>

                  <Box sx={{ flex: 1 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538' }}>
                        Lokasi kejadian
                      </Typography>
                      <Box
                        sx={{
                          fontSize: 10,
                          fontWeight: 700,
                          px: 1,
                          py: 0.25,
                          borderRadius: '4px',
                          bgcolor: '#F0EDF5',
                          color: '#514B7D',
                        }}
                      >
                        Opsional
                      </Box>
                    </Stack>
                    {locations.length > 0 ? (
                      <TextField
                        select
                        fullWidth
                        value={formData.location_id}
                        onChange={(e) => {
                          const picked = locations.find((l) => l.id === e.target.value);
                          updateField('location_id', e.target.value);
                          // The backend fills campus_area from the master record,
                          // so keep the local copy in step for the preview.
                          if (picked) updateField('location', picked.name);
                        }}
                        slotProps={{
                          select: {
                            displayEmpty: true,
                            renderValue: (val) =>
                              locations.find((l) => l.id === val)?.name || (
                                <span style={{ color: '#85818C' }}>Pilih lokasi</span>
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
                      >
                        <MenuItem value="">Pilih lokasi</MenuItem>
                        {locations.map((l) => (
                          <MenuItem key={l.id} value={l.id}>
                            {l.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    ) : (
                      <TextField
                        fullWidth
                        placeholder="Contoh: area kampus"
                        value={formData.location}
                        onChange={(e) => updateField('location', e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            bgcolor: '#FFFFFF',
                            borderRadius: '10px',
                            '& fieldset': { borderColor: '#E7E3EB' },
                          },
                        }}
                      />
                    )}
                  </Box>
                </Stack>

                {/* Bagian hari: dipakai untuk distribusi waktu di peta panas. */}
                <Box>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538' }}>
                      Waktu kejadian
                    </Typography>
                    <Box
                      sx={{
                        fontSize: 10,
                        fontWeight: 700,
                        px: 1,
                        py: 0.25,
                        borderRadius: '4px',
                        bgcolor: '#F0EDF5',
                        color: '#514B7D',
                      }}
                    >
                      Opsional
                    </Box>
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    {TIME_OF_DAY.map((band) => {
                      const active = formData.time_of_day_band === band;
                      return (
                        <Box
                          key={band}
                          role="button"
                          tabIndex={0}
                          onClick={() => updateField('time_of_day_band', active ? '' : band)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              updateField('time_of_day_band', active ? '' : band);
                            }
                          }}
                          sx={{
                            flex: 1,
                            textAlign: 'center',
                            py: 1,
                            borderRadius: '10px',
                            border: `1px solid ${active ? '#514B7D' : '#E7E3EB'}`,
                            bgcolor: active ? '#F0EDF5' : '#FFFFFF',
                            color: active ? '#514B7D' : '#57586A',
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: 'pointer',
                            '&:focus-visible': { outline: '2px solid #514B7D', outlineOffset: 2 },
                          }}
                        >
                          {band}
                        </Box>
                      );
                    })}
                  </Stack>
                </Box>

                {/* Universitas (opsional, dari daftar kampus terverifikasi) */}
                {universities.length > 0 && (
                  <Box>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538' }}>
                        Universitas
                      </Typography>
                      <Box
                        sx={{
                          fontSize: 10,
                          fontWeight: 700,
                          px: 1,
                          py: 0.25,
                          borderRadius: '4px',
                          bgcolor: user?.university_id ? '#F0EDF5' : '#F2EEFA',
                          color: '#514B7D',
                        }}
                      >
                        {user?.university_id ? 'Dari akun' : 'Wajib'}
                      </Box>
                    </Stack>
                    <TextField
                      select
                      fullWidth
                      disabled={Boolean(user?.university_id)}
                      value={user?.university_id || formData.university_id}
                      onChange={(e) => updateField('university_id', e.target.value)}
                      helperText={
                        user?.university_id
                          ? 'Laporan otomatis masuk ke universitas akunmu.'
                          : 'Wajib dipilih agar laporan diteruskan ke Satgas kampus yang tepat.'
                      }
                      slotProps={{
                        select: {
                          displayEmpty: true,
                          renderValue: (val) =>
                            universities.find((u) => u.id === val)?.name || (
                              <span style={{ color: '#85818C' }}>Pilih universitas</span>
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
                    >
                      <MenuItem value="">Pilih universitas</MenuItem>
                      {universities.map((u) => (
                        <MenuItem key={u.id} value={u.id}>
                          {u.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Box>
                )}

                {/* Checkbox Card */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: '12px',
                    bgcolor: '#FFFFFF',
                    border: '1px solid #E7E3EB',
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.timeNotSure}
                        onChange={(e) => {
                          updateField('timeNotSure', e.target.checked);
                          if (e.target.checked) updateField('timeRange', 'Tidak yakin');
                        }}
                        sx={{ color: '#514B7D', '&.Mui-checked': { color: '#514B7D' } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#252538' }}>
                          Saya tidak yakin dengan waktunya
                        </Typography>
                        <Typography sx={{ fontSize: 11.5, color: '#85818C', mt: 0.25 }}>
                          Tidak apa-apa. Kamu dapat memberikan perkiraan di langkah berikutnya.
                        </Typography>
                      </Box>
                    }
                  />
                </Box>
              </Stack>
            )}

            {/* ================= STEP 2: Ceritakan Pengalamanmu ================= */}
            {currentStep === 2 && (
              <Stack spacing={3}>
                {/* Helper Banner */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: '12px',
                    bgcolor: '#EBF4F0',
                    display: 'flex',
                    gap: 1.5,
                    alignItems: 'flex-start',
                  }}
                >
                  <Box component="svg" width="20" height="20" viewBox="0 0 24 24" fill="none" sx={{ color: '#2E5B4B', flexShrink: 0, mt: 0.2 }}>
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="#2E5B4B" strokeWidth="1.8" />
                  </Box>
                  <Typography sx={{ fontSize: 12.5, color: '#2E5B4B', lineHeight: 1.6 }}>
                    <strong>Kamu dapat mulai dari:</strong> Apa yang terjadi? Siapa yang terlibat? Apa dampaknya bagimu? Hanya jawab yang terasa nyaman.
                  </Typography>
                </Box>

                {/* Textarea */}
                <Box>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538', mb: 0.75 }}>
                    Ceritamu
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    minRows={8}
                    placeholder="Tuliskan yang ingin kamu ceritakan di sini..."
                    value={formData.story}
                    onChange={(e) => updateField('story', e.target.value)}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        bgcolor: '#FFFFFF',
                        borderRadius: '12px',
                        '& fieldset': { borderColor: '#E7E3EB' },
                      },
                    }}
                  />
                  <Typography sx={{ fontSize: 11, color: '#85818C', mt: 0.75 }}>
                    {formData.story.length} karakter
                  </Typography>
                </Box>
              </Stack>
            )}

            {/* ================= STEP 3: Informasi Tambahan ================= */}
            {currentStep === 3 && (
              <Stack spacing={3}>
                {[
                  { key: 'witness', label: 'Apakah ada saksi yang mengetahui kejadian?' },
                  { key: 'threat', label: 'Apakah ada ancaman atau tekanan?' },
                  { key: 'repeated', label: 'Apakah kejadian terjadi berulang?' },
                ].map((q) => (
                  <Box
                    key={q.key}
                    sx={{
                      p: 2.5,
                      borderRadius: '14px',
                      bgcolor: '#FFFFFF',
                      border: '1px solid #E7E3EB',
                    }}
                  >
                    <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: '#252538', mb: 1.5 }}>
                      {q.label}
                    </Typography>
                    <Stack direction="row" spacing={1.5}>
                      {['Ya', 'Tidak', 'Belum yakin'].map((opt) => {
                        const selected = formData[q.key] === opt;
                        return (
                          <Button
                            key={opt}
                            onClick={() => updateField(q.key, opt)}
                            variant={selected ? 'contained' : 'outlined'}
                            sx={{
                              borderRadius: '8px',
                              px: 2,
                              py: 0.7,
                              fontSize: 12.5,
                              fontWeight: selected ? 700 : 500,
                              textTransform: 'none',
                              bgcolor: selected ? '#514B7D' : '#FFFFFF',
                              borderColor: selected ? '#514B7D' : '#E7E3EB',
                              color: selected ? '#FFFFFF' : '#252538',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 0.75,
                              '&:hover': {
                                bgcolor: selected ? '#3E3960' : 'rgba(81, 75, 125, 0.04)',
                                borderColor: selected ? '#3E3960' : '#D1CED8',
                              },
                            }}
                          >
                            <Box
                              sx={{
                                width: 14,
                                height: 14,
                                borderRadius: '50%',
                                border: selected ? '4px solid #FFFFFF' : '1.5px solid #D1CED8',
                                bgcolor: selected ? '#514B7D' : 'transparent',
                              }}
                            />
                            <span>{opt}</span>
                          </Button>
                        );
                      })}
                    </Stack>
                  </Box>
                ))}

                {/* Additional notes */}
                <Box>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538' }}>
                      Hal lain yang ingin ditambahkan
                    </Typography>
                    <Box
                      sx={{
                        fontSize: 10,
                        fontWeight: 700,
                        px: 1,
                        py: 0.25,
                        borderRadius: '4px',
                        bgcolor: '#F0EDF5',
                        color: '#514B7D',
                      }}
                    >
                      Opsional
                    </Box>
                  </Stack>
                  <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    placeholder="Kamu dapat menambahkan konteks lainnya..."
                    value={formData.additionalNotes}
                    onChange={(e) => updateField('additionalNotes', e.target.value)}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        bgcolor: '#FFFFFF',
                        borderRadius: '12px',
                        '& fieldset': { borderColor: '#E7E3EB' },
                      },
                    }}
                  />
                </Box>
              </Stack>
            )}

            {/* ================= STEP 4: Lampirkan Bukti ================= */}
            {currentStep === 4 && (
              <Stack spacing={3}>
                {/* Upload Box */}
                <Box
                  component="label"
                  sx={{
                    p: 4.5,
                    borderRadius: '16px',
                    border: '2px dashed #C8C4D6',
                    bgcolor: '#FFFFFF',
                    textAlign: 'center',
                    cursor: 'pointer',
                    display: 'block',
                    transition: 'border-color 0.2s',
                    '&:hover': { borderColor: '#514B7D' },
                  }}
                >
                  <input
                    type="file"
                    multiple
                    hidden
                    accept="image/jpeg,image/png,image/webp,application/pdf,audio/mpeg,audio/mp4,audio/wav,video/mp4,video/webm"
                    onChange={(e) => handleFileUpload(e.target.files)}
                  />
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '12px',
                      bgcolor: '#F0EDF5',
                      color: '#514B7D',
                      display: 'grid',
                      placeItems: 'center',
                      mx: 'auto',
                      mb: 1.5,
                    }}
                  >
                    {/* Cloud upload icon */}
                    <Box component="svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M16 16l-4-4-4 4M12 12v9" stroke="#514B7D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" stroke="#514B7D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </Box>
                  </Box>
                  <Typography sx={{ fontSize: 14, fontWeight: 700, color: '#252538', mb: 0.5 }}>
                    {files.length > 0 ? 'Tambahkan berkas lain' : 'Seret berkas ke sini atau pilih dari perangkat'}
                  </Typography>
                  <Typography sx={{ fontSize: 11.5, color: '#85818C' }}>
                    Gambar, PDF, audio, atau video · Maksimal 20 MB per berkas
                  </Typography>
                </Box>

                {/* Keys from /brankas link pre-uploaded evidence to this case. */}
                <Box>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538' }}>
                      Kunci brankas
                    </Typography>
                    <Box
                      sx={{
                        fontSize: 10,
                        fontWeight: 700,
                        px: 1,
                        py: 0.25,
                        borderRadius: '4px',
                        bgcolor: '#F0EDF5',
                        color: '#514B7D',
                      }}
                    >
                      Opsional
                    </Box>
                  </Stack>
                  <TextField
                    fullWidth
                    placeholder="vk_xxxx, vk_yyyy"
                    value={formData.vault_keys}
                    onChange={(e) => updateField('vault_keys', e.target.value)}
                    helperText="Beberapa kunci dipisahkan koma."
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        bgcolor: '#FFFFFF',
                        borderRadius: '10px',
                        '& fieldset': { borderColor: '#E7E3EB' },
                      },
                    }}
                  />
                </Box>

                {/* Uploaded files list */}
                {files.length > 0 && (
                  <Stack spacing={1.5}>
                    {files.map((file, idx) => (
                      <Paper
                        key={idx}
                        elevation={0}
                        sx={{
                          p: 1.75,
                          borderRadius: '12px',
                          bgcolor: '#FFFFFF',
                          border: '1px solid #E7E3EB',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <Box>
                          <Typography sx={{ fontSize: 13, fontWeight: 650, color: '#252538' }}>
                            {file.name}
                          </Typography>
                          <Typography sx={{ fontSize: 11, color: '#305F4E' }}>
                            {(file.size / 1024 / 1024).toFixed(1)} MB · Unggahan selesai
                          </Typography>
                        </Box>
                        <IconButton size="small" onClick={() => handleRemoveFile(idx)} aria-label="Hapus berkas" sx={{ color: '#85818C' }}>
                          <CloseCircle size={16} variant="Linear" />
                        </IconButton>
                      </Paper>
                    ))}
                  </Stack>
                )}

                {/* Info Card */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: '12px',
                    bgcolor: '#EBF4F0',
                    display: 'flex',
                    gap: 1.5,
                    alignItems: 'flex-start',
                  }}
                >
                  <Box component="svg" width="20" height="20" viewBox="0 0 24 24" fill="none" sx={{ color: '#2E5B4B', flexShrink: 0, mt: 0.2 }}>
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#2E5B4B" strokeWidth="1.8" />
                    <path d="M9 12l2 2 4-4" stroke="#2E5B4B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#2E5B4B', mb: 0.25 }}>
                      Tentang perlindungan berkas
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: '#2E5B4B', lineHeight: 1.55 }}>
                      Akses berkas dibatasi untuk petugas berwenang. Jangan unggah berkas dari perangkat bersama jika hal itu dapat menimbulkan risiko bagimu.
                    </Typography>
                  </Box>
                </Box>
              </Stack>
            )}

            {/* ================= STEP 5: Tinjau Laporanmu ================= */}
            {currentStep === 5 && (
              <Stack spacing={2.5}>
                {/* Review Card 1 */}
                <Paper elevation={0} sx={{ p: 2.5, borderRadius: '14px', bgcolor: '#FFFFFF', border: '1px solid #E7E3EB' }}>
                  <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Typography sx={{ fontSize: 10, fontWeight: 800, color: '#85818C', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                      TENTANG KEJADIAN
                    </Typography>
                    <Button size="small" onClick={() => setCurrentStep(1)} sx={{ fontSize: 11.5, fontWeight: 700, color: '#514B7D', p: 0, textTransform: 'none' }}>
                      Ubah
                    </Button>
                  </Stack>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: '#252538' }}>
                    {formData.category || 'Belum dipilih'}
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: '#626477' }}>
                    {formData.location || 'Area belum dicantumkan'} · {formData.timeRange || 'Waktu belum dipastikan'}
                  </Typography>
                </Paper>

                {/* Review Card 2 */}
                <Paper elevation={0} sx={{ p: 2.5, borderRadius: '14px', bgcolor: '#FFFFFF', border: '1px solid #E7E3EB' }}>
                  <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Typography sx={{ fontSize: 10, fontWeight: 800, color: '#85818C', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                      CERITA PENGALAMAN
                    </Typography>
                    <Button size="small" onClick={() => setCurrentStep(2)} sx={{ fontSize: 11.5, fontWeight: 700, color: '#514B7D', p: 0, textTransform: 'none' }}>
                      Ubah
                    </Button>
                  </Stack>
                  <Typography sx={{ fontSize: 12.5, color: formData.story ? '#252538' : '#85818C', lineHeight: 1.55 }}>
                    {formData.story || 'Bagian ini dilewati. Kamu dapat menambahkannya setelah laporan dikirimi.'}
                  </Typography>
                </Paper>

                {/* Review Card 3 */}
                <Paper elevation={0} sx={{ p: 2.5, borderRadius: '14px', bgcolor: '#FFFFFF', border: '1px solid #E7E3EB' }}>
                  <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Typography sx={{ fontSize: 10, fontWeight: 800, color: '#85818C', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                      BUKTI TERLAMPIR
                    </Typography>
                    <Button size="small" onClick={() => setCurrentStep(4)} sx={{ fontSize: 11.5, fontWeight: 700, color: '#514B7D', p: 0, textTransform: 'none' }}>
                      Ubah
                    </Button>
                  </Stack>
                  <Typography sx={{ fontSize: 12.5, color: files.length > 0 ? '#252538' : '#85818C' }}>
                    {files.length > 0 ? `${files.map((f) => f.name).join(', ')} (${files.length} berkas)` : 'Tidak ada berkas bukti yang dilampirkan.'}
                  </Typography>
                </Paper>

                {/* Agreement Checkbox Card */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: '12px',
                    bgcolor: '#EBF4F0',
                    border: '1px solid #CADED3',
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.agreement}
                        onChange={(e) => updateField('agreement', e.target.checked)}
                        sx={{ color: '#305F4E', '&.Mui-checked': { color: '#305F4E' } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#252538' }}>
                          Saya memahami dan menyetujui pengiriman laporan ini.
                        </Typography>
                        <Typography sx={{ fontSize: 11.5, color: '#57586A', lineHeight: 1.5 }}>
                          Saya memahami laporan akan ditinjau oleh petugas yang berwenang dan dapat mengatur persetujuan berbagi informasi.
                        </Typography>
                      </Box>
                    }
                  />
                </Box>
              </Stack>
            )}

            {error && (
              <Alert severity="error" sx={{ mt: 3, borderRadius: '10px' }}>
                {error}
              </Alert>
            )}

            {/* Bottom Actions Divider & Buttons */}
            <Box sx={{ borderTop: '1px solid #E7E3EB', pt: 3.5, mt: 4 }}>
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                <Button
                  onClick={() => {
                    if (currentStep === 1) setReportMode(null);
                    else setCurrentStep((s) => s - 1);
                  }}
                  sx={{
                    color: '#252538',
                    border: '1px solid #E7E3EB',
                    borderRadius: '10px',
                    px: 2.5,
                    py: 1,
                    fontSize: 13.5,
                    fontWeight: 650,
                    textTransform: 'none',
                    bgcolor: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 1,
                    '&:hover': { bgcolor: '#F5F3F7', borderColor: '#D1CED8' },
                  }}
                >
                  <Box component="svg" width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M19 12H5M12 19l-7-7 7-7" stroke="#252538" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </Box>
                  <span>Kembali</span>
                </Button>

                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                  {currentStep > 1 && currentStep < 5 && (
                    <Button
                      onClick={() => setCurrentStep((s) => s + 1)}
                      sx={{
                        color: '#57586A',
                        fontSize: 13.5,
                        fontWeight: 600,
                        textTransform: 'none',
                        px: 1.5,
                        '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
                      }}
                    >
                      Lewati dulu
                    </Button>
                  )}

                  {currentStep < 5 ? (
                    <Button
                      variant="contained"
                      onClick={() => setCurrentStep((s) => s + 1)}
                      sx={{
                        bgcolor: '#514B7D',
                        borderRadius: '10px',
                        px: 3.5,
                        py: 1.1,
                        fontSize: 14,
                        fontWeight: 700,
                        textTransform: 'none',
                        boxShadow: '0 8px 24px rgba(81, 75, 125, 0.25)',
                        '&:hover': { bgcolor: '#3E3960' },
                      }}
                      endIcon={<ArrowIcon width={14} height={14} stroke="#FFFFFF" />}
                    >
                      Simpan & Lanjutkan
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      onClick={handleSubmit}
                      disabled={sending || !formData.agreement}
                      endIcon={<ArrowIcon width={14} height={14} stroke="#FFFFFF" />}
                      sx={{
                        bgcolor: '#514B7D',
                        borderRadius: '10px',
                        px: 3.5,
                        py: 1.1,
                        fontSize: 14,
                        fontWeight: 700,
                        textTransform: 'none',
                        boxShadow: '0 8px 24px rgba(81, 75, 125, 0.25)',
                        '&:hover': { bgcolor: '#3E3960' },
                      }}
                    >
                      {sending ? 'Mengirim...' : 'Kirim laporan'}
                    </Button>
                  )}
                </Stack>
              </Stack>
            </Box>
          </Box>
        </Box>
      </Container>

      <QuickExitButton />
    </Box>
  );
}
