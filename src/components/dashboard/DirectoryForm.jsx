'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import Checkbox from '@mui/material/Checkbox';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import IosSwitch from './IosSwitch';
import Typography from '@mui/material/Typography';
import { ArrowLeft } from 'iconsax-react';
import toast from 'react-hot-toast';
import { withToast } from '@/services/toastAction';
import { useUniversityFilter } from '@/hooks/useUniversityFilter';
import {
  C,
  LabeledField,
  SurfaceCard,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
} from '@/components/dashboard/PortalUI';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

// A day row is either closed or carries both times; the backend rejects
// half-filled days, so the form keeps the pair in one object.
const emptySchedule = () =>
  Object.fromEntries(DAYS.map((d) => [d, { open: false, start_time: '08:00', end_time: '16:00' }]));

// Old rows stored one day-range + one start/end pair. Map them onto the day
// grid so editing an existing service does not silently drop its hours.
function scheduleFrom(row) {
  const base = emptySchedule();
  const legacyDays = String(row?.service_days || '');
  if (!legacyDays && !row?.service_start_time) return base;

  const picked = [];
  if (DAYS.some((d) => legacyDays.includes(d))) {
    DAYS.forEach((d) => legacyDays.includes(d) && picked.push(d));
  } else if (/senin/i.test(legacyDays) && /jumat/i.test(legacyDays)) {
    picked.push(...DAYS.slice(0, 5));
  }
  if (!legacyDays && row?.service_start_time) picked.push(...DAYS.slice(0, 5));

  picked.forEach((d) => {
    base[d] = {
      open: true,
      start_time: row?.service_start_time || '08:00',
      end_time: row?.service_end_time || '16:00',
    };
  });
  return base;
}

// Only open days are sent; the API rejects an end time that is not after start.
function schedulePayload(schedule) {
  const out = {};
  for (const [day, value] of Object.entries(schedule || {})) {
    if (value?.open && value.start_time && value.end_time) {
      out[day] = { start_time: value.start_time, end_time: value.end_time };
    }
  }
  return Object.keys(out).length ? out : undefined;
}

const EMPTY = {
  name: '',
  category: '',
  city_or_unit: '',
  phone: '',
  whatsapp: '',
  service_hour: '',
  service_days: '',
  service_start_time: '',
  service_end_time: '',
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
  const isEdit = Boolean(entryId);
  const [form, setForm] = useState(isEdit ? null : EMPTY);
  const [schedule, setSchedule] = useState(emptySchedule());
  const [universities, setUniversities] = useState([]);
  // Same remembered campus as the list page; the owner field is only shown if
  // the form is opened without one.
  const [rememberedUniversity] = useUniversityFilter('direktori');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Category names are a server master list; the constant is the seed for an
  // unreachable backend.
  const [categories, setCategories] = useState(CATEGORIES);

  useEffect(() => {
    let alive = true;
    (service.directoryCategories ? service.directoryCategories() : Promise.resolve([]))
      .then((data) => {
        const names = (Array.isArray(data) ? data : data?.data || []).map((c) => c.name).filter(Boolean);
        if (alive && names.length) setCategories(names);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [service]);

  useEffect(() => {
    if (lockUniversity) return;
    service
      .universities({ limit: 100 })
      .then((data) => setUniversities(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setUniversities([]));
  }, [lockUniversity, service]);

  // A new service belongs to the campus picked on the list page, so the form
  // never asks for it again; the id still rides in the payload.
  useEffect(() => {
    if (isEdit || lockUniversity || !rememberedUniversity) return;
    setForm((f) => (f ? { ...f, university_id: rememberedUniversity } : f));
  }, [isEdit, lockUniversity, rememberedUniversity]);

  useEffect(() => {
    if (!isEdit) return;
    // One entry, fetched directly: the list form would hide a 404 behind an
    // empty array and make "milik kampus lain" look like "tidak ada".
    service
      .directoryEntry(entryId)
      .then((res) => {
        const row = res?.data || res;
        if (!row) {
          setError('Layanan tidak ditemukan.');
          setForm(EMPTY);
          return;
        }
        setForm({ ...EMPTY, ...row });
        // New rows carry `service_schedule`; legacy rows fall back to the
        // single day-range fields so their hours are not lost on edit.
        setSchedule(
          row.service_schedule && Object.keys(row.service_schedule).length
            ? Object.fromEntries(
                DAYS.map((d) => [
                  d,
                  row.service_schedule[d]
                    ? { open: true, ...row.service_schedule[d] }
                    : { open: false, start_time: '08:00', end_time: '16:00' },
                ])
              )
            : scheduleFrom(row)
        );
      })
      .catch((e) => {
        setError(e.message || 'Gagal memuat layanan.');
        setForm(EMPTY);
      });
  }, [entryId, isEdit, service]);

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
    // Closed days are already dropped; a day left open needs both times, and
    // an end time that is not after the start time is refused here rather than
    // by the server.
    const openDays = DAYS.filter((d) => schedule[d]?.open);
    if (openDays.some((d) => !schedule[d].start_time || !schedule[d].end_time)) {
      toast.error('Lengkapi jam mulai dan jam selesai pada hari yang dibuka.');
      return;
    }
    if (openDays.some((d) => schedule[d].end_time <= schedule[d].start_time)) {
      toast.error('Jam selesai harus lebih besar daripada jam mulai.');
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
      service_schedule: schedulePayload(schedule),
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
      <SurfaceCard>
        <Box component="form" onSubmit={save}>
          <Stack spacing={2.25} sx={{ width: '100%', maxWidth: 'none' }}>
            {!lockUniversity && !rememberedUniversity && (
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
                    {categories.map((c) => (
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
                <TextField fullWidth placeholder="0812xxxxxxx" value={form.phone} onChange={set('phone')} sx={inputSx} />
              </LabeledField>
              <LabeledField label="WhatsApp" sx={{ flex: 1 }}>
                <TextField fullWidth placeholder="0812xxxxxxx" value={form.whatsapp} onChange={set('whatsapp')} sx={inputSx} />
              </LabeledField>
            </Stack>

            {/* One row per day: a service can open at different hours on
                different days, which the old single day-range could not express. */}
            <LabeledField
              label="Jadwal layanan"
              hint="Buka hari yang dilayani, lalu isi jam mulai dan selesai. Hari tertutup tidak dikirim."
            >
              <Box
                sx={{
                  border: `1px solid ${C.line}`,
                  borderRadius: '8px',
                  overflow: 'hidden',
                }}
              >
                {DAYS.map((day, idx) => {
                  const row = schedule[day];
                  const update = (patch) =>
                    setSchedule((sched) => ({ ...sched, [day]: { ...sched[day], ...patch } }));
                  return (
                    <Stack
                      key={day}
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={{ xs: 1, sm: 1.5 }}
                      sx={{
                        alignItems: { sm: 'center' },
                        px: 1.5,
                        py: 1,
                        bgcolor: row.open ? C.surface : C.subtle,
                        borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                      }}
                    >
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 130 }}>
                        <Checkbox
                          size="small"
                          checked={row.open}
                          onChange={(e) => update({ open: e.target.checked })}
                          slotProps={{ input: { 'aria-label': `Buka layanan hari ${day}` } }}
                          sx={{ p: 0.5 }}
                        />
                        <Typography sx={{ fontSize: '0.84rem', fontWeight: 600, color: C.ink }}>
                          {day}
                        </Typography>
                      </Stack>

                      {row.open ? (
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                          <TextField
                            type="time"
                            size="small"
                            value={row.start_time}
                            onChange={(e) => update({ start_time: e.target.value })}
                            slotProps={{ inputLabel: { shrink: true }, htmlInput: { 'aria-label': `Jam mulai ${day}` } }}
                            sx={{ ...inputSx, width: 118 }}
                          />
                          <Typography sx={{ fontSize: '0.8rem', color: C.meta }}>s.d.</Typography>
                          <TextField
                            type="time"
                            size="small"
                            value={row.end_time}
                            onChange={(e) => update({ end_time: e.target.value })}
                            slotProps={{ inputLabel: { shrink: true }, htmlInput: { 'aria-label': `Jam selesai ${day}` } }}
                            sx={{ ...inputSx, width: 118 }}
                          />
                        </Stack>
                      ) : (
                        <Typography sx={{ fontSize: '0.78rem', color: C.meta }}>Tutup</Typography>
                      )}
                    </Stack>
                  );
                })}
              </Box>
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
                <IosSwitch
                  checked={Boolean(form.is_emergency)}
                  onChange={(e) => setForm((f) => ({ ...f, is_emergency: e.target.checked }))}
                  color={C.rust}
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
              <Button
                component={Link}
                href={basePath}
                startIcon={<ArrowLeft size={15} variant="Linear" />}
                sx={secondaryBtnSx}
              >
                Kembali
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
