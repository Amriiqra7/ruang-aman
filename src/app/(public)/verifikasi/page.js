'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import { TickCircle, CloseCircle, Sms } from 'iconsax-react';
import { authService } from '@/services/services';

export default function VerifikasiPage() {
  // useSearchParams on a prerendered route needs a Suspense boundary above it.
  return (
    <Suspense fallback={<VerifikasiShell><Skeleton variant="rounded" height={180} sx={{ borderRadius: '14px' }} /></VerifikasiShell>}>
      <VerifikasiContent />
    </Suspense>
  );
}

function VerifikasiShell({ children }) {
  return (
    <Box
      sx={{
        py: { xs: 6, md: 10 },
        bgcolor: '#FBF8FD',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="sm">
        <Card
          sx={{
            p: { xs: 3.5, sm: 4.5 },
            maxWidth: 500,
            mx: 'auto',
            borderRadius: '20px',
            border: '1px solid #E7E3EB',
            boxShadow: '0 20px 48px rgba(37, 37, 56, 0.05)',
            bgcolor: '#FFFFFF',
            textAlign: 'center',
          }}
        >
          {children}
        </Card>
      </Container>
    </Box>
  );
}

const TONE = {
  loading: { bg: '#E8EFFA', fg: '#466B9D', Icon: Sms },
  ok: { bg: '#E1EEE7', fg: '#305F4E', Icon: TickCircle },
  fail: { bg: '#FBE6E0', fg: '#8E3A26', Icon: CloseCircle },
};

function VerifikasiContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const [state, setState] = useState(token ? 'loading' : 'fail');
  const [message, setMessage] = useState(
    token ? '' : 'Tautan verifikasi tidak lengkap. Buka tautan terbaru dari emailmu.'
  );
  // One-shot: React 19 re-runs effects in development and the token is
  // single-use, so a second call would fail after the first success.
  const sent = useRef(false);

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    authService
      .verifyEmail(token)
      .then((res) => {
        setState('ok');
        setMessage(res?.message || 'Emailmu sudah terverifikasi. Kamu bisa masuk sekarang.');
      })
      .catch((err) => {
        setState('fail');
        setMessage(
          err?.message ||
            'Tautan tidak berlaku atau sudah kedaluwarsa. Minta tautan baru dari halaman daftar.'
        );
      });
  }, [token]);

  const tone = TONE[state];
  const Icon = tone.Icon;

  return (
    <VerifikasiShell>
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          bgcolor: tone.bg,
          color: tone.fg,
          display: 'grid',
          placeItems: 'center',
          mx: 'auto',
          mb: 2.5,
        }}
      >
        <Icon size={26} variant="Bulk" color="currentColor" />
      </Box>

      <Typography variant="h2" sx={{ fontSize: 22, fontWeight: 700, color: '#252538', mb: 1 }}>
        {state === 'loading'
          ? 'Memverifikasi email…'
          : state === 'ok'
            ? 'Email terverifikasi'
            : 'Verifikasi belum berhasil'}
      </Typography>

      <Typography sx={{ fontSize: 13, color: '#626477', lineHeight: 1.65, mb: 3 }}>
        {state === 'loading' ? 'Tunggu sebentar, tautanmu sedang diperiksa.' : message}
      </Typography>

      <Stack spacing={1.5}>
        {state === 'ok' && (
          <Button
            component={Link}
            href="/login"
            variant="contained"
            sx={{
              py: 1.3,
              borderRadius: '10px',
              bgcolor: '#514B7D',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: 14,
              textTransform: 'none',
              boxShadow: 'none',
              '&:hover': { bgcolor: '#3F3A64', boxShadow: 'none' },
            }}
          >
            Masuk sekarang
          </Button>
        )}
        {state === 'fail' && (
          <Button
            component={Link}
            href="/daftar"
            variant="contained"
            sx={{
              py: 1.3,
              borderRadius: '10px',
              bgcolor: '#514B7D',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: 14,
              textTransform: 'none',
              boxShadow: 'none',
              '&:hover': { bgcolor: '#3F3A64', boxShadow: 'none' },
            }}
          >
            Minta tautan baru
          </Button>
        )}
        <Button
          component={Link}
          href="/"
          sx={{
            color: '#514B7D',
            fontSize: 13,
            fontWeight: 650,
            textTransform: 'none',
            '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
          }}
        >
          Kembali ke beranda
        </Button>
      </Stack>
    </VerifikasiShell>
  );
}
