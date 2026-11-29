'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Typography from '@mui/material/Typography';
import { ArrowLeft } from 'iconsax-react';
import { superAdminService, listRows } from '@/services/services';
import { useUniversityFilter } from '@/hooks/useUniversityFilter';
import { withToast } from '@/services/toastAction';
import {
  C,
  LabeledField,
  SurfaceCard,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
} from '@/components/dashboard/PortalUI';

const EMPTY = {
  username: '',
  password: '',
  display_name: '',
  role: 'satgas',
  email: '',
  phone: '',
  unit: '',
  university_id: '',
};

const ROLES = [
  { value: 'satgas', label: 'Satgas kampus' },
  { value: 'admin', label: 'Admin kampus' },
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'pelapor', label: 'Pelapor teridentifikasi' },
];

export default function CreateUserForm() {
  const router = useRouter();
  // The campus chosen on the list page is the campus the new account joins:
  // the form shows it read-only instead of asking for it again.
  const [universityFilter] = useUniversityFilter('pengguna');
  const [form, setForm] = useState(EMPTY);
  const [universities, setUniversities] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    superAdminService
      .universities({ limit: 100 })
      .then((data) => setUniversities(listRows(data)))
      .catch(() => setUniversities([]));
  }, []);

  // Prefer the remembered campus, else the first one so a form opened directly
  // still has a valid target.
  useEffect(() => {
    if (form.university_id) return;
    const initial = universityFilter || universities[0]?.id || '';
    if (initial) setForm((f) => ({ ...f, university_id: initial }));
  }, [universityFilter, universities, form.university_id]);

  const campusName =
    universities.find((u) => u.id === form.university_id)?.name || 'Belum ada universitas';

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.username.trim().length < 3) return setError('Username minimal 3 karakter.');
    if (form.password.length < 6) return setError('Kata sandi minimal 6 karakter.');
    if (form.role === 'satgas' && !form.university_id)
      return setError('Belum ada universitas untuk menautkan akun Satgas ini.');
    if (form.role === 'admin' && !form.university_id)
      return setError('Belum ada universitas untuk menautkan akun admin ini.');

    setBusy(true);
    const { ok, error: err } = await withToast(
      superAdminService.createUser({
        username: form.username.trim(),
        password: form.password,
        role: form.role,
        display_name: form.display_name.trim() || undefined,
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        unit: form.unit.trim() || undefined,
        // Admin and Satgas both belong to a campus; the campus comes from the
        // list page, never from a field here.
        university_id: form.role === 'admin' || form.role === 'satgas' ? form.university_id : undefined,
      }),
      { loading: 'Menambahkan pengguna…', success: `Akun @${form.username.trim()} dibuat.` }
    );
    setBusy(false);
    if (ok) {
      router.push('/admin/pengguna');
      return;
    }
    // 409 is the two-admin ceiling; the server states the rule in its message.
    if (err?.status === 409) setError(err.message);
  };

  const isAdminRole = form.role === 'admin';

  return (
    <Box>
            <SurfaceCard>
        <Box component="form" onSubmit={submit}>
          <Stack spacing={2.25} sx={{ width: '100%', maxWidth: 'none' }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <LabeledField label="Peran" sx={{ flex: 1 }}>
                <FormControl fullWidth>
                  <Select
                    value={form.role}
                    onChange={set('role')}
                    sx={inputSx}
                    inputProps={{ 'aria-label': 'Peran' }}
                  >
                    {ROLES.map((r) => (
                      <MenuItem key={r.value} value={r.value} sx={{ fontSize: '0.85rem' }}>
                        {r.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </LabeledField>
              <LabeledField label="Username" sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  required
                  placeholder="satgas_siti"
                  value={form.username}
                  onChange={set('username')}
                  sx={inputSx}
                />
              </LabeledField>
            </Stack>

            <LabeledField label="Kata sandi awal">
              <TextField
                fullWidth
                required
                type="password"
                placeholder="Minimal 6 karakter"
                value={form.password}
                onChange={set('password')}
                sx={inputSx}
              />
            </LabeledField>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <LabeledField label="Nama tampilan" sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  placeholder="Siti Fatimah, M.Psi"
                  value={form.display_name}
                  onChange={set('display_name')}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Email" sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  type="email"
                  placeholder="nama@kampus.ac.id"
                  value={form.email}
                  onChange={set('email')}
                  sx={inputSx}
                />
              </LabeledField>
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <LabeledField label="Telepon / WhatsApp" sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  placeholder="08xxxxxxxxxx"
                  value={form.phone}
                  onChange={set('phone')}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Unit / fakultas" sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  placeholder="Satgas PPKS"
                  value={form.unit}
                  onChange={set('unit')}
                  sx={inputSx}
                />
              </LabeledField>
            </Stack>

            <LabeledField
              label="Universitas"
              hint="Diambil dari kampus yang dipilih di halaman Pengguna. Ganti di sana untuk memindahkan tujuan."
            >
              <TextField
                fullWidth
                disabled
                value={campusName}
                placeholder="Pilih universitas di halaman Pengguna"
                sx={inputSx}
              />
            </LabeledField>

            {error && (
              <Typography sx={{ fontSize: '0.82rem', color: C.rust }}>{error}</Typography>
            )}

            <Stack direction="row" spacing={1.25} sx={{ justifyContent: 'flex-end' }}>
              <Button
                component={Link}
                href="/admin/pengguna"
                startIcon={<ArrowLeft size={15} variant="Linear" />}
                sx={secondaryBtnSx}
              >
                Kembali
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={busy || !form.username || !form.password}
                sx={primaryBtnSx}
              >
                {busy ? 'Menyimpan…' : 'Simpan'}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </SurfaceCard>
    </Box>
  );
}
