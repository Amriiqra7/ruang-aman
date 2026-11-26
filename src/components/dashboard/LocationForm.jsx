'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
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
import { withToast } from '@/services/toastAction';
import MapPicker from './MapPicker';
import {
  C,
  LabeledField,
  SurfaceCard,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
} from './PortalUI';

const EMPTY = { name: '', latitude: '', longitude: '', description: '', university_id: '' };

// Shared create/edit form. Campus admins skip the university field because the
// backend takes the scope from their JWT.
export default function LocationForm({ service, basePath, needsUniversity = false, locationId }) {
  const router = useRouter();
  const isEdit = Boolean(locationId);
  const [form, setForm] = useState(isEdit ? null : EMPTY);
  const [universities, setUniversities] = useState([]);
  const [areas, setAreas] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!needsUniversity) return;
    service
      .universities()
      .then((data) => setUniversities(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setUniversities([]));
  }, [service, needsUniversity]);

  // Regions already registered for this campus. The API scopes the list to the
  // caller's university, so no other campus ever appears on this map.
  useEffect(() => {
    service
      .locations()
      .then((data) => setAreas(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setAreas([]));
  }, [service]);

  useEffect(() => {
    if (!isEdit) return;
    service
      .locations()
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        const row = list.find((l) => String(l.id) === String(locationId));
        if (!row) {
          setError('Lokasi tidak ditemukan.');
          setForm(EMPTY);
          return;
        }
        setForm({
          name: row.name || '',
          latitude: row.latitude ?? '',
          longitude: row.longitude ?? '',
          description: row.description || '',
          university_id: row.university_id || '',
        });
      })
      .catch((e) => {
        setError(e.message || 'Gagal memuat lokasi.');
        setForm(EMPTY);
      });
  }, [isEdit, locationId, needsUniversity, service]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Nama lokasi wajib diisi.');
    if (needsUniversity && !isEdit && !form.university_id)
      return setError('Pilih universitas pemilik lokasi.');

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      ...(form.latitude !== '' ? { latitude: Number(form.latitude) } : {}),
      ...(form.longitude !== '' ? { longitude: Number(form.longitude) } : {}),
      ...(needsUniversity && form.university_id ? { university_id: form.university_id } : {}),
    };

    setBusy(true);
    const call = isEdit
      ? service.updateLocation(locationId, payload)
      : service.createLocation(payload);
    const { ok } = await withToast(call, {
      loading: 'Menyimpan…',
      success: isEdit ? 'Lokasi diperbarui.' : 'Lokasi ditambahkan.',
    });
    setBusy(false);
    if (ok) router.push(basePath);
  };

  if (!form) return <SurfaceCard>Memuat…</SurfaceCard>;

  return (
    <Box>
      <SurfaceCard>
        <Box component="form" onSubmit={submit}>
          <Stack spacing={2.25} sx={{ width: '100%' }}>
            {needsUniversity && (
              <LabeledField label="Universitas">
                <FormControl fullWidth disabled={isEdit}>
                  <Select
                    value={form.university_id}
                    onChange={set('university_id')}
                    displayEmpty
                    sx={inputSx}
                    inputProps={{ 'aria-label': 'Universitas' }}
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
                  {isEdit && (
                    <FormHelperText sx={{ fontSize: '0.72rem', color: C.meta }}>
                      Universitas tidak dapat dipindahkan setelah lokasi dibuat.
                    </FormHelperText>
                  )}
                </FormControl>
              </LabeledField>
            )}

            <LabeledField label="Nama lokasi">
              <TextField
                fullWidth
                required
                placeholder="Area Parkir Timur Gedung B"
                value={form.name}
                onChange={set('name')}
                sx={inputSx}
              />
            </LabeledField>

            <LabeledField
              label="Titik lokasi"
              hint="Klik peta untuk menaruh penanda. Koordinat terisi otomatis."
            >
              <MapPicker
                latitude={form.latitude}
                longitude={form.longitude}
                areas={areas}
                activeId={locationId}
                onPick={(lat, lng) =>
                  setForm((f) => ({
                    ...f,
                    latitude: lat.toFixed(6),
                    longitude: lng.toFixed(6),
                  }))
                }
              />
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
            </Stack>

            <LabeledField label="Keterangan">
              <TextField
                fullWidth
                multiline
                minRows={3}
                placeholder="Patokan yang memudahkan pelapor mengenali lokasi"
                value={form.description}
                onChange={set('description')}
                sx={inputSx}
              />
            </LabeledField>

            {error && <Typography sx={{ fontSize: '0.82rem', color: C.rust }}>{error}</Typography>}

            <Stack direction="row" spacing={1.25}>
              <Button component={Link} href={basePath} sx={{ ...secondaryBtnSx, flex: 1 }}>
                Batal
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={busy}
                sx={{ ...primaryBtnSx, flex: 1 }}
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
