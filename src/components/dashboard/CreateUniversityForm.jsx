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
import RegionPicker from '@/components/common/RegionPicker';
import { superAdminService } from '@/services/services';
import { withToast } from '@/services/toastAction';
import {
  C,
  LabeledField,
  SurfaceCard,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
} from '@/components/dashboard/PortalUI';

const EMPTY = { name: '', city_id: '', province_id: '', admin_user_id: '' };

export default function CreateUniversityForm() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [admins, setAdmins] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    superAdminService
      .users()
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        setAdmins(list.filter((u) => u.role === 'admin' && !u.university_id));
      })
      .catch(() => setAdmins([]));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Nama universitas wajib diisi.');
    if (!form.admin_user_id) return setError('Pilih akun admin untuk universitas ini.');
    if (Boolean(form.province_id) !== Boolean(form.city_id)) {
      return setError('Pilih provinsi dan kabupaten/kota sekaligus, atau kosongkan keduanya.');
    }

    setBusy(true);
    const { ok } = await withToast(
      superAdminService.createUniversity({
        name: form.name.trim(),
        admin_user_id: form.admin_user_id,
        ...(form.province_id ? { province_id: form.province_id, city_id: form.city_id } : {}),
      }),
      { loading: 'Menambahkan universitas…', success: `Universitas "${form.name.trim()}" ditambahkan.` }
    );
    setBusy(false);
    if (ok) router.push('/admin/universitas');
  };

  return (
    <Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          component={Link}
          href={'/admin/universitas'}
          startIcon={<ArrowLeft size={15} variant="Linear" />}
          sx={secondaryBtnSx}
        >
          Kembali
        </Button>
      </Box>

      <SurfaceCard>
        <Box component="form" onSubmit={submit}>
          <Stack spacing={2.25} sx={{ maxWidth: 640 }}>
            <LabeledField label="Nama universitas">
              <TextField
                fullWidth
                required
                placeholder="Universitas Contoh"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                sx={inputSx}
              />
            </LabeledField>

            <LabeledField label="Admin universitas">
              <FormControl fullWidth>
                <Select
                  value={form.admin_user_id}
                  onChange={(e) => setForm((f) => ({ ...f, admin_user_id: e.target.value }))}
                  displayEmpty
                  sx={inputSx}
                  inputProps={{ 'aria-label': 'Admin universitas' }}
                >
                  <MenuItem value="" sx={{ fontSize: '0.85rem' }}>
                    Pilih akun admin
                  </MenuItem>
                  {admins.map((u) => (
                    <MenuItem key={u.id || u.user_id} value={u.id || u.user_id} sx={{ fontSize: '0.85rem' }}>
                      {u.display_name || u.username} (@{u.username})
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText sx={{ fontSize: '0.72rem', color: C.meta }}>
                  {admins.length === 0
                    ? 'Belum ada akun admin tanpa universitas. Buat dulu di menu Pengguna.'
                    : 'Akun ini ditetapkan sebagai admin kampus.'}
                </FormHelperText>
              </FormControl>
            </LabeledField>

            <LabeledField label="Wilayah">
              <RegionPicker
                value={{ province_id: form.province_id, city_id: form.city_id }}
                onChange={({ province_id, city_id }) => setForm((f) => ({ ...f, province_id, city_id }))}
              />
            </LabeledField>

            {error && <Typography sx={{ fontSize: '0.82rem', color: C.rust }}>{error}</Typography>}

            <Stack direction="row" spacing={1.25} sx={{ justifyContent: 'flex-end' }}>
              <Button component={Link} href="/admin/universitas" sx={secondaryBtnSx}>
                Batal
              </Button>
              <Button type="submit" variant="contained" disabled={busy} sx={primaryBtnSx}>
                {busy ? 'Menyimpan…' : 'Simpan'}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </SurfaceCard>
    </Box>
  );
}
