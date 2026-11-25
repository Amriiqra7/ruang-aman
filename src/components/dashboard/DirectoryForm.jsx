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
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { ArrowLeft } from 'iconsax-react';
import toast from 'react-hot-toast';
import { publicService } from '@/services/services';
import { withToast } from '@/services/toastAction';
import { useAuth } from '@/context/AuthContext';
import {
  C,
  LabeledField,
  SurfaceCard,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
} from '@/components/dashboard/PortalUI';

const EMPTY = {
  name: '',
  category: '',
  city_or_unit: '',
  phone: '',
  whatsapp: '',
  service_hour: '',
  description: '',
  is_emergency: false,
  university_id: '',
};

const CATEGORIES = [
  'Satgas PPKS',
  'Konselor & Psikolog',
  'Bantuan Hukum (LBH)',
  'Hotline Darurat',
  'Layanan Medis',
  'Rumah Aman',
];

// Shared create/edit form. `service` is superAdminService or campusAdminService;
// `lockUniversity` hides the campus selector because scope comes from the JWT.
export default function DirectoryForm({ service, lockUniversity = false, entryId, basePath }) {
  const router = useRouter();
  const { user } = useAuth();
  const ownUniversityId = user?.university_id || '';
  const isEdit = Boolean(entryId);
  const [form, setForm] = useState(isEdit ? null : EMPTY);
  const [universities, setUniversities] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (lockUniversity) return;
    service
      .universities()
      .then((data) => setUniversities(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setUniversities([]));
  }, [lockUniversity, service]);

  useEffect(() => {
    if (!isEdit) return;
    const params = { university_id: lockUniversity ? ownUniversityId : undefined };
    publicService
      .directory(params)
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        const row = list.find((d) => String(d.id) === String(entryId));
        if (!row) {
          setError('Layanan tidak ditemukan.');
          setForm(EMPTY);
          return;
        }
        setForm({ ...EMPTY, ...row });
      })
      .catch((e) => {
        setError(e.message || 'Gagal memuat layanan.');
        setForm(EMPTY);
      });
  }, [entryId, isEdit, lockUniversity, ownUniversityId]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.category) {
      toast.error('Nama dan tipe layanan wajib diisi.');
      return;
    }
    if (!lockUniversity && !form.university_id) {
      toast.error('Pilih universitas pemilik layanan ini.');
      return;
    }
    if (!form.phone.trim() && !form.whatsapp.trim()) {
      toast.error('Isi minimal satu kontak: Telepon atau WhatsApp.');
      return;
    }
    const payload = {
      name: form.name.trim(),
      category: form.category,
      city_or_unit: form.city_or_unit,
      phone: form.phone,
      whatsapp: form.whatsapp,
      service_hour: form.service_hour,
      description: form.description,
      is_emergency: Boolean(form.is_emergency),
      ...(lockUniversity ? {} : { university_id: form.university_id }),
    };
    setBusy(true);
    const call = isEdit
      ? service.updateDirectory(entryId, payload)
      : service.createDirectory(payload);
    const { ok } = await withToast(call, {
      loading: 'Menyimpan…',
      success: isEdit ? 'Layanan diperbarui.' : 'Layanan ditambahkan.',
    });
    setBusy(false);
    if (ok) router.push(basePath);
  };

  if (!form) return <SurfaceCard>Memuat…</SurfaceCard>;

  return (
    <Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          component={Link}
          href={basePath}
          startIcon={<ArrowLeft size={15} variant="Linear" />}
          sx={secondaryBtnSx}
        >
          Kembali
        </Button>
      </Box>

      <SurfaceCard>
        <Box component="form" onSubmit={save}>
          <Stack spacing={2.25} sx={{ maxWidth: 680 }}>
            {!lockUniversity && (
              <LabeledField label="Universitas pemilik">
                <FormControl fullWidth>
                  <Select
                    value={form.university_id || ''}
                    onChange={set('university_id')}
                    displayEmpty
                    sx={inputSx}
                    inputProps={{ 'aria-label': 'Universitas pemilik' }}
                  >
                    <MenuItem value="" sx={{ fontSize: '0.85rem' }}>
                      Pilih universitas
                    </MenuItem>
                    {universities.map((u) => (
                      <MenuItem key={u.id} value={u.id} sx={{ fontSize: '0.85rem' }}>
                        {u.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </LabeledField>
            )}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <LabeledField label="Nama layanan" sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  required
                  placeholder="Satgas PPKS"
                  value={form.name}
                  onChange={set('name')}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Tipe layanan" sx={{ flex: 1 }}>
                <FormControl fullWidth>
                  <Select
                    value={form.category}
                    onChange={set('category')}
                    displayEmpty
                    sx={inputSx}
                    inputProps={{ 'aria-label': 'Tipe layanan' }}
                  >
                    {CATEGORIES.map((c) => (
                      <MenuItem key={c} value={c} sx={{ fontSize: '0.85rem' }}>
                        {c}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </LabeledField>
            </Stack>

            <LabeledField label="Wilayah atau unit kerja">
              <TextField
                fullWidth
                placeholder="Kampus Utama, Kota Bandung, Daring"
                value={form.city_or_unit}
                onChange={set('city_or_unit')}
                sx={inputSx}
              />
            </LabeledField>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <LabeledField label="Telepon" sx={{ flex: 1 }}>
                <TextField fullWidth value={form.phone} onChange={set('phone')} sx={inputSx} />
              </LabeledField>
              <LabeledField label="WhatsApp" sx={{ flex: 1 }}>
                <TextField fullWidth value={form.whatsapp} onChange={set('whatsapp')} sx={inputSx} />
              </LabeledField>
            </Stack>

            <LabeledField label="Jam operasional">
              <TextField
                fullWidth
                placeholder="Sen-Jum 08.00-16.00 atau 24 jam"
                value={form.service_hour}
                onChange={set('service_hour')}
                sx={inputSx}
              />
            </LabeledField>

            <LabeledField label="Deskripsi">
              <TextField
                fullWidth
                multiline
                minRows={4}
                placeholder="Jenis bantuan, biaya, dan cara mendaftar"
                value={form.description}
                onChange={set('description')}
                sx={inputSx}
              />
            </LabeledField>

            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(form.is_emergency)}
                  onChange={(e) => setForm((f) => ({ ...f, is_emergency: e.target.checked }))}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': { color: C.rust },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: C.rust },
                  }}
                />
              }
              label={
                <Typography sx={{ fontSize: '0.85rem', color: C.ink }}>
                  Tampilkan di strip kontak darurat beranda
                </Typography>
              }
            />

            {error && <Typography sx={{ fontSize: '0.82rem', color: C.rust }}>{error}</Typography>}

            <Stack direction="row" spacing={1.25} sx={{ justifyContent: 'flex-end' }}>
              <Button component={Link} href={basePath} sx={secondaryBtnSx}>
                Batal
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={busy || !form.name || !form.category}
                sx={primaryBtnSx}
              >
                {busy ? 'Menyimpan…' : 'Simpan layanan'}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </SurfaceCard>
    </Box>
  );
}
