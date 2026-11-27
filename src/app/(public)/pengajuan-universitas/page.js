'use client';

import { useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Slider from '@mui/material/Slider';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import { ArrowLeft, DocumentDownload, DocumentUpload, TickCircle, Eye, EyeSlash } from 'iconsax-react';
import RuangAmanLogo from '@/components/common/RuangAmanLogo';
import RegionPicker from '@/components/common/RegionPicker';
import Field, { fieldSx } from '@/components/common/Field';
import { universityService } from '@/services/services';
import MapPicker from '@/components/dashboard/MapPicker';

const MAX_DOC_BYTES = 10 * 1024 * 1024;
const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png'];

const EMPTY = {
  university_name: '',
  province_id: '',
  city_id: '',
  admin_username: '',
  admin_password: '',
  admin_name: '',
  admin_email: '',
  admin_phone: '',
  email_domain: '',
  reason: '',
  latitude: '',
  longitude: '',
  radius: '1000',
};

// Preview of the letter the campus signs. It mirrors the DOCX template so the
// person filling it in knows exactly what they are about to download.
function LetterPreview() {
  return (
    <Box
      sx={{
        bgcolor: '#FFFFFF',
        border: '1px solid #E7E3EB',
        borderRadius: '10px',
        p: { xs: 2.5, sm: 3.5 },
        fontFamily: '"Inter", sans-serif',
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', mb: 3 }}>
        <RuangAmanLogo size={22} linked={false} />
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#78748A' }}>
            RUANG AMAN
          </Typography>
          <Typography sx={{ fontSize: 10.5, color: '#8E8AA0' }}>Layanan pendampingan kampus</Typography>
        </Box>
      </Stack>

      <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: '#252538', mb: 0.5 }}>
        Surat Persetujuan Kerja Sama
      </Typography>
      <Typography sx={{ fontSize: 11.5, color: '#78748A', mb: 2.5 }}>
        Nomor: ............................ / ............ / 20....
      </Typography>

      <Typography sx={{ fontSize: 12, color: '#57586A', lineHeight: 1.85 }}>
        Yang bertanda tangan di bawah ini mewakili universitas yang namanya tercantum, menyatakan
        persetujuan untuk bekerja sama dengan Ruang Aman dalam penyelenggaraan layanan pelaporan dan
        pendampingan kekerasan seksual di lingkungan kampus.
      </Typography>

      <Stack spacing={1.25} sx={{ mt: 2.5 }}>
        {[
          ['Nama universitas', '....................................'],
          ['Alamat', '....................................'],
          ['Nama pihak berwenang', '....................................'],
          ['Jabatan', '....................................'],
        ].map(([label, dots]) => (
          <Stack key={label} direction="row" spacing={1} sx={{ fontSize: 11.5, color: '#57586A' }}>
            <Box sx={{ width: 130, flexShrink: 0 }}>{label}</Box>
            <Box sx={{ color: '#8E8AA0' }}>{dots}</Box>
          </Stack>
        ))}
      </Stack>

      <Divider sx={{ my: 2.5, borderColor: '#F0EDF6' }} />

      <Stack
        direction="row"
        spacing={3}
        sx={{ justifyContent: 'space-between', alignItems: 'flex-end' }}
      >
        <Typography sx={{ fontSize: 11, color: '#8E8AA0', maxWidth: 200, lineHeight: 1.6 }}>
          Tanggal, ....................
        </Typography>
        <Box
          sx={{
            width: 150,
            borderTop: '1px solid #C8C4D6',
            pt: 0.75,
            textAlign: 'center',
          }}
        >
          <Typography sx={{ fontSize: 10.5, color: '#78748A', lineHeight: 1.5 }}>
            Tanda tangan dan
            <br />
            stempel resmi
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}

export default function PengajuanUniversitasPage() {
  const [form, setForm] = useState(EMPTY);
  const [doc, setDoc] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [result, setResult] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const pickDoc = (e) => {
    const file = e.target.files?.[0] || null;
    setError('');
    if (!file) {
      setDoc(null);
      return;
    }
    if (!ALLOWED.includes(file.type)) {
      setError('Dokumen harus berupa PDF, JPEG, atau PNG.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_DOC_BYTES) {
      setError('Ukuran dokumen maksimal 10 MB.');
      e.target.value = '';
      return;
    }
    setDoc(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.university_name.trim().length < 3) return setError('Nama universitas wajib diisi.');
    if (form.admin_username.trim().length < 3)
      return setError('Username admin minimal 3 karakter.');
    if (form.admin_password.length < 6) return setError('Kata sandi minimal 6 karakter.');
    if (!form.admin_name.trim()) return setError('Nama pemegang akun wajib diisi.');
    if (form.admin_phone.trim().length < 8)
      return setError('Nomor kontak wajib diisi, minimal 8 karakter.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.admin_email.trim()))
      return setError('Email admin tidak valid.');
    if (!form.reason.trim()) return setError('Alasan pengajuan wajib diisi.');
    if (Boolean(form.province_id) !== Boolean(form.city_id))
      return setError('Pilih provinsi dan kabupaten/kota sekaligus, atau kosongkan keduanya.');
    if (Boolean(form.latitude) !== Boolean(form.longitude))
      return setError('Isi latitude dan longitude sekaligus, atau kosongkan keduanya.');
    if (!doc) return setError('Dokumen persetujuan yang ditandatangani wajib dilampirkan.');

    const data = new FormData();
    const payload = {
      university_name: form.university_name.trim(),
      province_id: form.province_id || '',
      city_id: form.city_id || '',
      admin_username: form.admin_username.trim(),
      admin_password: form.admin_password,
      admin_name: form.admin_name.trim(),
      admin_email: form.admin_email.trim(),
      admin_phone: form.admin_phone.trim(),
      email_domain: form.email_domain.trim(),
      reason: form.reason.trim(),
      ...(form.latitude && form.longitude
        ? { latitude: Number(form.latitude), longitude: Number(form.longitude) }
        : {}),
      ...(form.radius ? { radius: Number(form.radius) } : {}),
    };
    Object.entries(payload).forEach(([k, v]) => {
      if (v) data.append(k, v);
    });
    data.append('authorization_document', doc);

    setBusy(true);
    try {
      const res = await universityService.apply(data);
      setResult(res?.data || res);
    } catch (err) {
      setError(
        err?.status === 409
          ? 'Nama universitas sudah terdaftar atau username sudah digunakan.'
          : err?.message || 'Pengajuan belum dapat dikirim. Coba lagi.'
      );
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#FBF8FD', py: { xs: 4, md: 7 } }}>
        <Container maxWidth="sm">
          <Box sx={{ bgcolor: '#FFFFFF', border: '1px solid #E7E3EB', borderRadius: '16px', p: { xs: 3, md: 4 } }}>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mb: 2 }}>
              <TickCircle size={20} variant="Bold" color="#305F4E" />
              <Typography sx={{ fontSize: 19, fontWeight: 700, color: '#252538' }}>
                Pengajuan diterima
              </Typography>
            </Stack>
            <Typography sx={{ fontSize: 13.5, color: '#57586A', lineHeight: 1.7 }}>
              {result.university_name} masuk antrean tinjauan. Akun @{form.admin_username.trim()} baru
              bisa dipakai setelah disetujui. Kabar keputusan dikirim ke{' '}
              {result.contact_email || form.admin_email.trim()}.
            </Typography>

            <Divider sx={{ my: 2.5, borderColor: '#F0EDF6' }} />

            <Stack spacing={1}>
              {[
                ['Nomor pengajuan', result.id],
                ['Status', 'Menunggu tinjauan'],
                ...(result.document_file_name ? [['Dokumen', result.document_file_name]] : []),
              ].map(([label, value]) => (
                <Stack key={label} direction="row" spacing={2} sx={{ justifyContent: 'space-between' }}>
                  <Typography sx={{ fontSize: 12.5, color: '#78748A' }}>{label}</Typography>
                  <Typography
                    sx={{ fontSize: 12.5, fontWeight: 600, color: '#252538', textAlign: 'right' }}
                    noWrap
                  >
                    {value}
                  </Typography>
                </Stack>
              ))}
            </Stack>

            <Button
              component={Link}
              href="/"
              variant="contained"
              sx={{
                mt: 3,
                bgcolor: '#514B7D',
                color: '#FFFFFF',
                borderRadius: '10px',
                px: 2.5,
                py: 1.1,
                textTransform: 'none',
                fontWeight: 650,
                boxShadow: 'none',
                '&:hover': { bgcolor: '#3F3A64', boxShadow: 'none' },
              }}
            >
              Kembali ke beranda
            </Button>
          </Box>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#FBF8FD', pb: 8 }}>
      <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 } }}>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
          <Box sx={{ display: 'inline-flex' }}>
            <RuangAmanLogo size={26} />
          </Box>
          <Button
            component={Link}
            href="/login"
            startIcon={<ArrowLeft size={15} variant="Linear" />}
            sx={{
              color: '#626477',
              textTransform: 'none',
              fontSize: 13,
              fontWeight: 600,
              px: 0.5,
              '&:hover': { color: '#514B7D', bgcolor: 'transparent' },
            }}
          >
            Kembali
          </Button>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 380px)' },
            gap: { xs: 4, md: 6 },
            alignItems: 'start',
          }}
        >
          {/* Form */}
          <Box>
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: 24, md: 30 },
                fontWeight: 700,
                color: '#252538',
                lineHeight: 1.25,
                letterSpacing: '-0.02em',
              }}
            >
              Ajukan kerja sama universitas
            </Typography>
            <Typography sx={{ fontSize: 13.5, color: '#57586A', lineHeight: 1.7, mt: 1, mb: 3 }}>
              Satu surat persetujuan, satu formulir. Setelah disetujui, kampus terhubung ke sistem dan
              akun pengelolanya aktif sebagai admin kampus.
            </Typography>

            <Box component="form" onSubmit={submit}>
              <Stack spacing={2}>
                <Field
                  label="Nama universitas"
                  required
                  hint="Sesuai nama resmi yang tercantum pada surat persetujuan."
                >
                  <TextField
                    fullWidth
                    placeholder="Masukkan nama universitas"
                    value={form.university_name}
                    onChange={set('university_name')}
                    slotProps={{ input: { 'aria-label': 'Nama universitas' } }}
                    sx={fieldSx}
                  />
                </Field>

                <Field label="Wilayah kampus" hint="Opsional. Membantu Satgas mencocokkan laporan.">
                  <RegionPicker
                    value={{ province_id: form.province_id, city_id: form.city_id }}
                    onChange={({ province_id, city_id }) =>
                      setForm((f) => ({ ...f, province_id, city_id }))
                    }
                  />
                </Field>

                {/* Campus point and reach: pick on the map, size with the slider.
                    The radius is what the heat map uses to draw the campus area. */}
                <Field
                  label="Titik dan radius kampus"
                  hint="Klik peta untuk menaruh pusat kampus, lalu geser radius untuk menentukan luas areanya."
                >
                  <Stack spacing={1.5}>
                    <MapPicker
                      latitude={form.latitude}
                      longitude={form.longitude}
                      radius={Number(form.radius) || 0}
                      onPick={(lat, lng) =>
                        setForm((f) => ({
                          ...f,
                          latitude: lat.toFixed(6),
                          longitude: lng.toFixed(6),
                        }))
                      }
                    />
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: '#252538', minWidth: 110 }}>
                        Radius {Number(form.radius) || 0} m
                      </Typography>
                      <Slider
                        min={100}
                        max={5000}
                        step={100}
                        value={Number(form.radius) || 1000}
                        onChange={(_, v) => setForm((f) => ({ ...f, radius: String(v) }))}
                        aria-label="Radius kampus"
                        sx={{ flex: 1 }}
                      />
                    </Stack>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <Field label="Latitude" sx={{ flex: 1 }}>
                        <TextField
                          fullWidth
                          disabled
                          placeholder="Terisi dari peta"
                          value={form.latitude}
                          sx={fieldSx}
                        />
                      </Field>
                      <Field label="Longitude" sx={{ flex: 1 }}>
                        <TextField
                          fullWidth
                          disabled
                          placeholder="Terisi dari peta"
                          value={form.longitude}
                          sx={fieldSx}
                        />
                      </Field>
                    </Stack>
                  </Stack>
                </Field>

                <Field
                  label="Alasan pengajuan"
                  required
                  hint="Jelaskan kebutuhan pendampingan dan kesiapan satgas kampus."
                >
                  <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    placeholder="Tulis alasan pengajuan"
                    value={form.reason}
                    onChange={set('reason')}
                    slotProps={{ input: { 'aria-label': 'Alasan pengajuan' } }}
                    sx={fieldSx}
                  />
                </Field>

                <Divider sx={{ borderColor: '#F0EDF6' }} />

                <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', color: '#78748A' }}>
                  AKUN ADMIN KAMPUS
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Field label="Username" required hint="Minimal 3 karakter, dipakai untuk masuk." sx={{ flex: 1 }}>
                    <TextField
                      fullWidth
                      placeholder="Masukkan username"
                      value={form.admin_username}
                      onChange={set('admin_username')}
                      slotProps={{ input: { 'aria-label': 'Username admin' } }}
                      sx={fieldSx}
                    />
                  </Field>
                  <Field label="Kata sandi" required hint="Minimal 6 karakter." sx={{ flex: 1 }}>
                    <TextField
                      fullWidth
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Masukkan kata sandi"
                      value={form.admin_password}
                      onChange={set('admin_password')}
                      slotProps={{
                        input: {
                          'aria-label': 'Kata sandi admin',
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                size="small"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={
                                  showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
                                }
                                sx={{ color: '#85818C' }}
                              >
                                {showPassword ? (
                                  <EyeSlash size={18} variant="Linear" />
                                ) : (
                                  <Eye size={18} variant="Linear" />
                                )}
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                      sx={fieldSx}
                    />
                  </Field>
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Field label="Nama pemegang akun" required sx={{ flex: 1 }}>
                    <TextField
                      fullWidth
                      placeholder="Masukkan nama lengkap"
                      value={form.admin_name}
                      onChange={set('admin_name')}
                      slotProps={{ input: { 'aria-label': 'Nama pemegang akun' } }}
                      sx={fieldSx}
                    />
                  </Field>
                  <Field
                    label="Email"
                    required
                    hint="Dipakai untuk masuk dan menerima keputusan pengajuan."
                    sx={{ flex: 1 }}
                  >
                    <TextField
                      fullWidth
                      type="email"
                      placeholder="nama@kampus.ac.id"
                      value={form.admin_email}
                      onChange={set('admin_email')}
                      slotProps={{ input: { 'aria-label': 'Email admin' } }}
                      sx={fieldSx}
                    />
                  </Field>
                </Stack>

                <Field label="Nomor kontak" required hint="Dipakai admin kampus; minimal 8 karakter.">
                  <TextField
                    fullWidth
                    placeholder="08xxxxxxxxxx"
                    value={form.admin_phone}
                    onChange={set('admin_phone')}
                    slotProps={{ input: { 'aria-label': 'Nomor kontak' } }}
                    sx={fieldSx}
                  />
                </Field>

                <Field
                  label="Domain email kampus"
                  hint="Opsional. Isi domain dasar tanpa @, misalnya ubaya.ac.id. Pelapor wajib mendaftar dengan email berdomain ini."
                >
                  <TextField
                    fullWidth
                    placeholder="ubaya.ac.id"
                    value={form.email_domain}
                    onChange={set('email_domain')}
                    slotProps={{ input: { 'aria-label': 'Domain email kampus' } }}
                    sx={fieldSx}
                  />
                </Field>

                <Divider sx={{ borderColor: '#F0EDF6' }} />

                <Field
                  label="Dokumen persetujuan"
                  required
                  hint="Hasil pindai surat yang sudah ditandatangani dan distempel. PDF, JPEG, atau PNG, maksimal 10 MB."
                >
                  <Box
                    component="label"
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      p: 2,
                      borderRadius: '10px',
                      border: `1px ${doc ? 'solid' : 'dashed'} ${doc ? '#C8C4D6' : '#DCD8E5'}`,
                      bgcolor: doc ? '#F7F5FB' : '#FFFFFF',
                      cursor: 'pointer',
                      '&:hover': { borderColor: '#514B7D' },
                      '&:focus-within': { outline: '2px solid #514B7D', outlineOffset: 2 },
                    }}
                  >
                    <input type="file" hidden accept=".pdf,.jpg,.jpeg,.png" onChange={pickDoc} />
                    <DocumentUpload size={20} variant="Linear" color="#514B7D" />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography noWrap sx={{ fontSize: 13, fontWeight: 600, color: '#252538' }}>
                        {doc ? doc.name : 'Pilih berkas'}
                      </Typography>
                      <Typography sx={{ fontSize: 11.5, color: '#78748A' }}>
                        {doc ? `${(doc.size / 1024 / 1024).toFixed(1)} MB` : 'Belum ada berkas dipilih'}
                      </Typography>
                    </Box>
                  </Box>
                </Field>

                {error && (
                  <Alert severity="error" sx={{ borderRadius: '10px', fontSize: 12.5 }}>
                    {error}
                  </Alert>
                )}

                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={busy}
                    sx={{
                      bgcolor: '#514B7D',
                      color: '#FFFFFF',
                      borderRadius: '10px',
                      px: 3,
                      py: 1.2,
                      textTransform: 'none',
                      fontWeight: 650,
                      boxShadow: 'none',
                      '&:hover': { bgcolor: '#3F3A64', boxShadow: 'none' },
                    }}
                  >
                    {busy ? 'Mengirim…' : 'Kirim pengajuan'}
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </Box>

          {/* Letter preview */}
          <Box sx={{ position: { md: 'sticky' }, top: 24 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', color: '#78748A', mb: 1.25 }}>
              TEMPLATE SURAT
            </Typography>
            <LetterPreview />
            <Button
              component="a"
              href={universityService.templateUrl()}
              startIcon={<DocumentDownload size={15} variant="Linear" />}
              fullWidth
              sx={{
                mt: 1.5,
                color: '#514B7D',
                border: '1px solid rgba(81, 75, 125, 0.28)',
                borderRadius: '10px',
                py: 1,
                fontSize: 13,
                fontWeight: 650,
                textTransform: 'none',
                '&:hover': { bgcolor: 'rgba(81, 75, 125, 0.04)', borderColor: '#514B7D' },
              }}
            >
              Unduh template DOCX
            </Button>
            <Typography sx={{ fontSize: 11.5, color: '#78748A', lineHeight: 1.6, mt: 1 }}>
              Lengkapi, tanda tangani, lalu pindai dan unggah di formulir.
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
