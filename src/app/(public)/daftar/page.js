'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import { ArrowLeft, Eye, EyeSlash, Key, User, Call, Sms, ShieldTick, TickCircle, Clock } from 'iconsax-react';
import { useAuth } from '@/context/AuthContext';
import { authService } from '@/services/services';
import { withToast } from '@/services/toastAction';
import { setToken } from '@/services/apiClient';
import RuangAmanLogo from '@/components/common/RuangAmanLogo';
import ArrowIcon from '@/components/common/ArrowIcon';

export default function DaftarPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({
    username: '',
    password: '',
    confirm_password: '',
    display_name: '',
    email: '',
    phone: '',
    role: 'pelapor',
  });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedUser = form.username.trim();
    if (trimmedUser.length < 3) {
      setError('Nama pengguna minimal 3 karakter.');
      return;
    }
    if (form.password.length < 6) {
      setError('Kata sandi minimal 6 karakter demi keamanan akun.');
      return;
    }
    if (form.confirm_password && form.password !== form.confirm_password) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setBusy(true);
    const { ok, result, error: err } = await withToast(
      authService.register({
        username: trimmedUser,
        password: form.password,
        display_name: form.display_name.trim() || undefined,
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        role: form.role,
      }),
      { loading: 'Membuat akun…', success: 'Akun berhasil dibuat.' }
    );

    if (ok) {
      if (result?.token) setToken(result.token);
      const loginRes = await withToast(login({ username: trimmedUser, password: form.password }), {
        loading: 'Masuk ke akun baru…',
        success: 'Selamat datang di Ruang Aman.',
      });
      setBusy(false);
      router.push(loginRes.ok && form.role === 'satgas' ? '/satgas/dashboard' : '/riwayat');
      return;
    }

    setBusy(false);
    setError(
      err?.status === 409
        ? 'Nama pengguna tersebut sudah dipakai. Silakan gunakan nama lain.'
        : err?.message || 'Pendaftaran gagal. Silakan coba kembali.'
    );
  };

  return (
    <Box
      sx={{
        py: { xs: 5, md: 8 },
        bgcolor: '#FBF8FD',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="sm">
        <Button
          component={Link}
          href="/"
          size="small"
          startIcon={<ArrowLeft size={15} variant="Linear" />}
          sx={{
            mb: 2,
            color: '#626477',
            fontSize: '0.8rem',
            fontWeight: 500,
            textTransform: 'none',
            px: 0.5,
            '&:hover': { color: '#514B7D', bgcolor: 'transparent' },
          }}
        >
          Kembali ke beranda
        </Button>
        <Card
          sx={{
            p: { xs: 3.5, sm: 4.5 },
            maxWidth: 500,
            mx: 'auto',
            borderRadius: '20px',
            border: '1px solid #E7E3EB',
            boxShadow: '0 20px 48px rgba(37, 37, 56, 0.05)',
            bgcolor: '#FFFFFF',
          }}
        >
          {/* Header branding */}
          <Box sx={{ mb: 3, textAlign: 'center' }}>
            <Box sx={{ display: 'inline-flex', justifyContent: 'center', mb: 2 }}>
              <RuangAmanLogo />
            </Box>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 800,
                color: '#514B7D',
                letterSpacing: '+1.43px',
                textTransform: 'uppercase',
                mb: 0.75,
              }}
            >
              REGISTRASI OPSIONAL
            </Typography>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: 24, sm: 26 },
                fontWeight: 700,
                color: '#252538',
                letterSpacing: '-0.02em',
                mb: 1,
              }}
            >
              Buat Akun Ruang Aman
            </Typography>
            <Typography
              sx={{
                fontSize: 13.5,
                color: '#626477',
                lineHeight: 1.55,
                maxWidth: 420,
                mx: 'auto',
              }}
            >
              Akun bersifat opsional. Kamu tetap boleh memakai nama samaran untuk melindungi kerahasiaan identitas.
            </Typography>
          </Box>

          {/* Privacy badge */}
          <Box
            sx={{
              p: 1.75,
              mb: 3,
              borderRadius: '12px',
              bgcolor: '#EBF4F0',
              border: '1px solid rgba(48, 95, 78, 0.15)',
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
            }}
          >
            <ShieldTick size={20} variant="Bulk" color="#305F4E" />
            <Typography sx={{ fontSize: 12.5, color: '#305F4E', fontWeight: 600 }}>
              Privasi Zero-Knowledge: Data pribadimu terenkripsi dan tidak pernah dibagikan tanpa persetujuan.
            </Typography>
          </Box>

          {/* Registration Form */}
          <Box component="form" onSubmit={submit}>
            <Stack spacing={2.25}>
              {/* Username */}
              <Box>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#252538' }}>
                    Nama Pengguna
                  </Typography>
                  <Chip
                    icon={<TickCircle size={10} variant="Bold" />}
                    label="Wajib"
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: 10,
                      bgcolor: '#F2EEFA',
                      color: '#514B7D',
                      fontWeight: 700,
                      '& .MuiChip-icon': { color: '#514B7D', ml: '4px', mr: '-2px' },
                    }}
                  />
                </Stack>
                <TextField
                  fullWidth
                  required
                  placeholder="Minimal 3 karakter (boleh nama samaran)"
                  value={form.username}
                  onChange={set('username')}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <User size={18} variant="Linear" color="#626477" />
                        </InputAdornment>
                      ),
                      sx: { borderRadius: '10px', fontSize: 14, bgcolor: '#FFFFFF', '& fieldset': { borderColor: '#E7E3EB' } },
                    },
                  }}
                />
              </Box>

              {/* Password */}
              <Box>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#252538' }}>
                    Kata Sandi
                  </Typography>
                  <Chip
                    icon={<TickCircle size={10} variant="Bold" />}
                    label="Wajib"
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: 10,
                      bgcolor: '#F2EEFA',
                      color: '#514B7D',
                      fontWeight: 700,
                      '& .MuiChip-icon': { color: '#514B7D', ml: '4px', mr: '-2px' },
                    }}
                  />
                </Stack>
                <TextField
                  fullWidth
                  required
                  type={show ? 'text' : 'password'}
                  placeholder="Minimal 6 karakter"
                  value={form.password}
                  onChange={set('password')}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Key size={18} variant="Linear" color="#626477" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setShow((s) => !s)}>
                            {show ? <EyeSlash size={18} variant="Linear" color="#626477" /> : <Eye size={18} variant="Linear" color="#626477" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                      sx: { borderRadius: '10px', fontSize: 14, bgcolor: '#FFFFFF', '& fieldset': { borderColor: '#E7E3EB' } },
                    },
                  }}
                />
              </Box>

              {/* Display Name */}
              <Box>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#252538' }}>
                    Nama Tampilan / Panggilan
                  </Typography>
                  <Chip
                    icon={<Clock size={10} variant="Linear" />}
                    label="Opsional"
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: 10,
                      bgcolor: '#F0EDF5',
                      color: '#626477',
                      fontWeight: 600,
                      '& .MuiChip-icon': { color: '#626477', ml: '4px', mr: '-2px' },
                    }}
                  />
                </Stack>
                <TextField
                  fullWidth
                  placeholder="Boleh nama samaran atau inisial"
                  value={form.display_name}
                  onChange={set('display_name')}
                  slotProps={{
                    input: {
                      sx: { borderRadius: '10px', fontSize: 14, bgcolor: '#FFFFFF', '& fieldset': { borderColor: '#E7E3EB' } },
                    },
                  }}
                />
              </Box>

              {/* Email & Phone */}
              <Box>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#252538' }}>
                    Kontak Tambahan (Email / Telepon)
                  </Typography>
                  <Chip
                    icon={<Clock size={10} variant="Linear" />}
                    label="Opsional"
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: 10,
                      bgcolor: '#F0EDF5',
                      color: '#626477',
                      fontWeight: 600,
                      '& .MuiChip-icon': { color: '#626477', ml: '4px', mr: '-2px' },
                    }}
                  />
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <TextField
                    fullWidth
                    type="email"
                    placeholder="Email (opsional)"
                    value={form.email}
                    onChange={set('email')}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <Sms size={17} variant="Linear" color="#626477" />
                          </InputAdornment>
                        ),
                        sx: { borderRadius: '10px', fontSize: 14, bgcolor: '#FFFFFF', '& fieldset': { borderColor: '#E7E3EB' } },
                      },
                    }}
                  />
                  <TextField
                    fullWidth
                    placeholder="No. WhatsApp / HP"
                    value={form.phone}
                    onChange={set('phone')}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <Call size={17} variant="Linear" color="#626477" />
                          </InputAdornment>
                        ),
                        sx: { borderRadius: '10px', fontSize: 14, bgcolor: '#FFFFFF', '& fieldset': { borderColor: '#E7E3EB' } },
                      },
                    }}
                  />
                </Stack>
              </Box>

              {error && (
                <Alert
                  severity="error"
                  sx={{
                    borderRadius: '10px',
                    fontSize: 13,
                    bgcolor: '#FDF0ED',
                    color: '#C84B31',
                  }}
                >
                  {error}
                </Alert>
              )}

              <Button
                type="submit"
                variant="contained"
                disabled={busy}
                endIcon={<ArrowIcon width={14} height={14} color="#FFFFFF" strokeWidth={2} />}
                sx={{
                  mt: 0.5,
                  py: 1.35,
                  borderRadius: '10px',
                  bgcolor: '#514B7D',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: 14.5,
                  textTransform: 'none',
                  boxShadow: '0 8px 24px rgba(81, 75, 125, 0.25)',
                  '&:hover': {
                    bgcolor: '#3F3A64',
                  },
                }}
              >
                {busy ? 'Mendaftarkan…' : 'Daftar Akun Baru'}
              </Button>
            </Stack>
          </Box>

          <Divider sx={{ my: 3, borderColor: '#E7E3EB' }} />

          <Stack spacing={1.5} sx={{ textAlign: 'center' }}>
            <Typography sx={{ fontSize: 13, color: '#626477' }}>
              Sudah punya akun?{' '}
              <Link href="/login" style={{ color: '#514B7D', fontWeight: 700, textDecoration: 'none' }}>
                Masuk di Sini
              </Link>
            </Typography>

            <Typography sx={{ fontSize: 12.5, color: '#85818C' }}>
              Ingin langsung melapor tanpa akun?{' '}
              <Link href="/lapor" style={{ color: '#305F4E', fontWeight: 600, textDecoration: 'none' }}>
                Mulai Pelaporan Anonim
              </Link>
            </Typography>
          </Stack>
        </Card>
      </Container>
    </Box>
  );
}
