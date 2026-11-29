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
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { ArrowLeft, Maximize } from 'iconsax-react';
import Slider from '@mui/material/Slider';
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
  const [campusArea, setCampusArea] = useState(null);
  // A point's area may never exceed the campus radius; fall back to 500 m when
  // the campus profile has no radius.
  const maxAreaRadius = Math.max(50, Math.round(Number(campusArea?.radius) || 500));
  const [mapOpen, setMapOpen] = useState(false);

  useEffect(() => {
    if (!needsUniversity) return;
    service
      .universities({ limit: 100 })
      .then((data) => setUniversities(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setUniversities([]));
  }, [service, needsUniversity]);

  // New location starts at the campus point the admin registered, and the map
  // only allows picking inside that campus radius.
  useEffect(() => {
    if (needsUniversity) return;
    service
      .university()
      .then((res) => {
        const uni = res?.data || res;
        if (!uni) return;
        const lat = uni.latitude;
        const lng = uni.longitude;
        const rad = uni.radius;
        const area =
          lat != null && lng != null && rad
            ? { latitude: Number(lat), longitude: Number(lng), radius: Number(rad) }
            : null;
        setCampusArea(area);
        // Keep the chosen area inside the campus bound as soon as it is known.
        if (area) {
          setForm((f) =>
            f ? { ...f, areaRadius: String(Math.min(Number(f.areaRadius) || 120, area.radius)) } : f
          );
        }
        setForm((f) =>
          f && lat != null && lng != null
            ? { ...f, latitude: Number(lat).toFixed(6), longitude: Number(lng).toFixed(6) }
            : f
        );
      })
      .catch(() => {});
  }, [service, needsUniversity, isEdit]);

  // Regions already registered for this campus. The API scopes the list to the
  // caller's university, so no other campus ever appears on this map.
  useEffect(() => {
    service
      .locations({ limit: 100 })
      .then((data) => setAreas(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setAreas([]));
  }, [service]);

  useEffect(() => {
    if (!isEdit) return;
    service
      .location(locationId)
      .then((res) => {
        const row = res?.data || res;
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
          // Restore the stored radius so editing keeps the same area size.
          areaRadius: row.radius != null ? String(row.radius) : '120',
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
    if (campusArea?.radius && Number(form.areaRadius) >= campusArea.radius) {
      return setError(
        `Radius lokasi harus lebih kecil dari radius kampus (${campusArea.radius} m).`
      );
    }
    if (needsUniversity && !isEdit && !form.university_id)
      return setError('Pilih universitas pemilik lokasi.');

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      ...(form.latitude !== '' ? { latitude: Number(form.latitude) } : {}),
      ...(form.longitude !== '' ? { longitude: Number(form.longitude) } : {}),
      // Radius goes with the point: it is the area the heat map groups around it.
      ...(form.areaRadius ? { radius: Number(form.areaRadius) } : {}),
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
              <Stack direction="row" sx={{ justifyContent: 'flex-end', mb: 1 }}>
                <Button
                  size="small"
                  onClick={() => setMapOpen(true)}
                  startIcon={<Maximize size={14} variant="Linear" />}
                  sx={{ ...secondaryBtnSx, py: 0.4, px: 1.25, fontSize: '0.75rem' }}
                >
                  Perbesar peta
                </Button>
              </Stack>
              <MapPicker
                latitude={form.latitude}
                longitude={form.longitude}
                areas={areas}
                activeId={locationId}
                radius={Number(form.areaRadius) || 120}
                campusArea={campusArea}
                onPick={(lat, lng) =>
                  setForm((f) => ({
                    ...f,
                    latitude: lat.toFixed(6),
                    longitude: lng.toFixed(6),
                  }))
                }
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, mt: 1.5 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: C.ink, minWidth: 150 }}>
                  Area titik {Number(form.areaRadius) || 120} m
                </Typography>
                <Slider
                  min={50}
                  max={maxAreaRadius}
                  step={10}
                  value={Number(form.areaRadius) || 120}
                  onChange={(_, v) => setForm((f) => ({ ...f, areaRadius: String(v) }))}
                  aria-label="Radius area titik"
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
              <Button
                component={Link}
                href={basePath}
                startIcon={<ArrowLeft size={15} variant="Linear" />}
                sx={{ ...secondaryBtnSx, flex: 1 }}
              >
                Kembali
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

      {/* Same picker, larger, so a long campus radius is easy to place. */}
      <Dialog
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        fullWidth
        maxWidth="lg"
        slotProps={{ paper: { sx: { borderRadius: '12px' } } }}
      >
        <DialogTitle sx={{ fontSize: '1rem', fontWeight: 700, color: C.ink }}>
          Pilih titik lokasi
        </DialogTitle>
        <DialogContent>
          <MapPicker
            latitude={form.latitude}
            longitude={form.longitude}
            areas={areas}
            activeId={locationId}
            radius={Number(form.areaRadius) || 120}
            campusArea={campusArea}
            height={520}
            onPick={(lat, lng) =>
              setForm((f) => ({
                ...f,
                latitude: lat.toFixed(6),
                longitude: lng.toFixed(6),
              }))
            }
          />
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mt: 2 }}>
            <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: C.ink, minWidth: 150 }}>
              Area titik {Number(form.areaRadius) || 120} m
            </Typography>
            <Slider
              min={50}
              max={maxAreaRadius}
              step={10}
              value={Number(form.areaRadius) || 120}
              onChange={(_, v) => setForm((f) => ({ ...f, areaRadius: String(v) }))}
              aria-label="Radius area titik"
              sx={{ flex: 1 }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setMapOpen(false)} variant="contained" sx={primaryBtnSx}>
            Selesai
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
