'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { Copy } from 'iconsax-react';
import QuietHeader from '@/components/common/QuietHeader';
import QuickExitButton from '@/components/common/QuickExitButton';
import ArrowIcon from '@/components/common/ArrowIcon';
import { RESPONSE_TIME } from '@/constants/responseTime';

function BerhasilContent() {
  const params = useSearchParams();
  const caseCode = params.get('kode') || '';
  const pin = params.get('pin') || '';
  const [copied, setCopied] = useState(false);

  const copyCredentials = async () => {
    const text = `Kode laporan: ${caseCode}\nPIN: ${pin}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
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
          sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '1.43px', color: '#514B7D', textTransform: 'uppercase', mb: 1 }}
        >
          LAPORAN BERHASIL DIKIRIM
        </Typography>

        <Typography
          component="h1"
          sx={{ fontSize: { xs: '1.75rem', md: '2.1rem' }, fontWeight: 650, color: '#252538', fontFamily: 'var(--font-plus-jakarta), sans-serif', mb: 1.5 }}
        >
          Laporanmu telah kami terima.
        </Typography>

        <Typography sx={{ fontSize: 13.5, color: '#626477', lineHeight: 1.6, maxWidth: 480, mx: 'auto', mb: 2 }}>
          Simpan kode laporan dan PIN di tempat yang hanya dapat kamu akses. Keduanya diperlukan untuk melihat perkembangan.
        </Typography>

        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            px: 1.75,
            py: 0.9,
            mb: 4,
            maxWidth: '100%',
            borderRadius: '100px',
            bgcolor: '#EDF4F0',
            border: '1px solid rgba(48, 95, 78, 0.18)',
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 650, color: '#305F4E', textAlign: 'center' }}>
            {RESPONSE_TIME.long}
          </Typography>
        </Box>

        <Box
          sx={{ mb: 3, p: { xs: 2, sm: 2.5 }, borderRadius: '14px', bgcolor: '#FBF9FC', border: '1px solid #E7E3EB', textAlign: 'left' }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
            <Typography sx={{ fontSize: 9.5, fontWeight: 800, color: '#85818C', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Kode laporan &amp; PIN
            </Typography>
            <Button
              size="small"
              onClick={copyCredentials}
              startIcon={<Copy size={14} variant="Linear" />}
              sx={{
                color: copied ? '#305F4E' : '#514B7D',
                bgcolor: copied ? '#E1EEE7' : 'rgba(81, 75, 125, 0.07)',
                fontSize: 11.5,
                fontWeight: 700,
                textTransform: 'none',
                px: 1.25,
                py: 0.6,
                borderRadius: '8px',
                minWidth: 'auto',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                '&:hover': { bgcolor: copied ? '#E1EEE7' : 'rgba(81, 75, 125, 0.12)' },
              }}
            >
              {copied ? 'Tersalin' : 'Salin keduanya'}
            </Button>
          </Stack>

          <Stack spacing={1.25}>
            <Box>
              <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#85818C', letterSpacing: '0.04em', mb: 0.25 }}>
                Kode laporan
              </Typography>
              <Typography
                sx={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: { xs: 19, sm: 21 }, fontWeight: 700, color: '#252538', letterSpacing: '0.06em', lineHeight: 1.25, wordBreak: 'break-all', userSelect: 'all' }}
              >
                {caseCode || '—'}
              </Typography>
            </Box>
            <Divider sx={{ borderColor: '#E7E3EB' }} />
            <Box>
              <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#85818C', letterSpacing: '0.04em', mb: 0.25 }}>
                PIN
              </Typography>
              <Typography
                sx={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: { xs: 19, sm: 21 }, fontWeight: 700, color: '#252538', letterSpacing: '0.16em', lineHeight: 1.25, userSelect: 'all' }}
              >
                {pin || '—'}
              </Typography>
            </Box>
          </Stack>

          <Typography sx={{ fontSize: 11, color: '#85818C', mt: 1.5, lineHeight: 1.5 }}>
            Menyalin menyertakan keduanya sekaligus, siap ditempel di Catatan atau kata sandi.
          </Typography>
        </Box>

        <Box
          sx={{ p: 2, borderRadius: '12px', bgcolor: '#FFFBF3', border: '1px solid rgba(185, 135, 38, 0.25)', textAlign: 'left', display: 'flex', gap: 1.5, alignItems: 'flex-start', mb: 4 }}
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

        <Stack spacing={1.5}>
          <Button
            fullWidth
            variant="contained"
            component={Link}
            href={`/lacak?case_code=${encodeURIComponent(caseCode)}`}
            endIcon={<ArrowIcon width={14} height={14} stroke="#FFFFFF" />}
            sx={{ bgcolor: '#514B7D', py: 1.3, borderRadius: '10px', fontSize: 14.5, fontWeight: 700, textTransform: 'none', boxShadow: '0 8px 24px rgba(81, 75, 125, 0.25)', '&:hover': { bgcolor: '#3E3960' } }}
          >
            Lacak Laporan
          </Button>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Button
              fullWidth
              component={Link}
              href="/lapor"
              sx={{ color: '#514B7D', py: 1, fontSize: 13.5, fontWeight: 600, textTransform: 'none', border: '1px solid #E7E3EB', borderRadius: '10px', '&:hover': { bgcolor: '#F7F5FB' } }}
            >
              Buat laporan lain
            </Button>
            <Button
              fullWidth
              component={Link}
              href="/"
              sx={{ color: '#514B7D', py: 1, fontSize: 13.5, fontWeight: 600, textTransform: 'none', '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' } }}
            >
              Kembali ke beranda
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}

export default function LaporBerhasilPage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#FAFAFC', display: 'flex', flexDirection: 'column' }}>
      <QuietHeader subtitle="Pelaporan" clean />
      <Suspense fallback={null}>
        <BerhasilContent />
      </Suspense>
      <QuickExitButton />
    </Box>
  );
}
