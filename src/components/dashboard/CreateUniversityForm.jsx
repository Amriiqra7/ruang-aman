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
import Slider from '@mui/material/Slider';
import { ArrowLeft } from 'iconsax-react';
import RegionPicker from '@/components/common/RegionPicker';
import MapPicker from '@/components/dashboard/MapPicker';
import { regionCenter } from '@/lib/regionCenter';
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

const EMPTY = {
  name: '',
  email_domain: '',
  city_id: '',
  province_id: '',
  admin_user_id: '',
  latitude: '',
  longitude: '',
  radius: '',
};

export default function CreateUniversityForm() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [admins, setAdmins] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Region pick moves the map view; it does not set the campus point, which
  // still needs one deliberate click.
  const [mapFocus, setMapFocus] = useState(null);

  useEffect(() => {
    superAdminService
      .users({ limit: 100 })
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
    // Coordinates are optional, but latitude and longitude must arrive together.
    if (Boolean(form.latitude) !== Boolean(form.longitude)) {
      return setError('Isi latitude dan longitude sekaligus, atau kosongkan keduanya.');
    }
    const lat = form.latitude === '' ? null : Number(form.latitude);
    const lng = form.longitude === '' ? null : Number(form.longitude);
    if (lat !== null && (Number.isNaN(lat) || lat < -90 || lat > 90)) {
      return setError('Latitude harus antara -90 dan 90.');
    }
    if (lng !== null && (Number.isNaN(lng) || lng < -180 || lng > 180)) {
      return setError('Longitude harus antara -180 dan 180.');
    }
    if (form.radius !== '' && (Number.isNaN(Number(form.radius)) || Number(form.radius) < 0)) {
      return setError('Radius minimal 0 meter.');
    }

    setBusy(true);
    const { ok } = await withToast(
      superAdminService.createUniversity({
        name: form.name.trim(),
        admin_user_id: form.admin_user_id,
        ...(form.email_domain.trim() ? { email_domain: form.email_domain.trim() } : {}),
        ...(form.province_id ? { province_id: form.province_id, city_id: form.city_id } : {}),
        ...(lat !== null ? { latitude: lat, longitude: lng } : {}),
        ...(form.radius !== '' ? { radius: Number(form.radius) } : {}),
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
          <Stack spacing={2.25} sx={{ width: '100%', maxWidth: 'none' }}>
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

            <LabeledField
              label="Domain email kampus"
              hint="Opsional. Domain dasar tanpa @, misalnya ubaya.ac.id. Pelapor wajib mendaftar dengan email berdomain ini."
            >
              <TextField
                fullWidth
                placeholder="ubaya.ac.id"
                value={form.email_domain}
                onChange={(e) => setForm((f) => ({ ...f, email_domain: e.target.value }))}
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
                onChange={({ province_id, city_id }) => {
                  setForm((f) => ({ ...f, province_id, city_id }));
                }}
                onRegionChange={(r) => setMapFocus(regionCenter(r))}
              />
            </LabeledField>

            {/* Point and reach are picked on the map; the number inputs stay
                read-only so the pin and the stored coordinates cannot drift. */}
            <LabeledField
              label="Titik kampus dan radius"
              hint="Klik peta untuk menaruh penanda. Koordinat dan radius terisi otomatis."
            >
              <MapPicker
                latitude={form.latitude}
                longitude={form.longitude}
                radius={Number(form.radius) || 0}
                height={300}
                focus={mapFocus}
                focusZoom={10}
                onPick={(lat, lng) =>
                  setForm((f) => ({
                    ...f,
                    latitude: lat.toFixed(6),
                    longitude: lng.toFixed(6),
                    // A first click with no radius yet needs a visible circle.
                    radius: f.radius === '' ? '500' : f.radius,
                  }))
                }
              />
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ alignItems: { sm: 'center' }, mt: 2 }}
              >
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: C.ink, minWidth: 130 }}>
                  Radius {Number(form.radius) || 0} m
                </Typography>
                <Slider
                  min={100}
                  max={5000}
                  step={50}
                  value={Number(form.radius) || 500}
                  onChange={(_, v) => setForm((f) => ({ ...f, radius: String(v) }))}
                  aria-label="Radius kampus"
                  sx={{ flex: 1 }}
                />
              </Stack>
            </LabeledField>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <LabeledField label="Latitude" sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  disabled
                  placeholder="Terisi dari peta"
                  value={form.latitude}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Longitude" sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  disabled
                  placeholder="Terisi dari peta"
                  value={form.longitude}
                  sx={inputSx}
                />
              </LabeledField>
              <LabeledField label="Radius (m)" sx={{ width: { sm: 140 } }}>
                <TextField
                  fullWidth
                  disabled
                  placeholder="Dari peta"
                  value={form.radius}
                  sx={inputSx}
                />
              </LabeledField>
            </Stack>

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
