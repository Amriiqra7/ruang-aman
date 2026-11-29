'use client';

import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Slider from '@mui/material/Slider';
import { Edit2, Trash, Location, CloseCircle } from 'iconsax-react';
import { withToast } from '@/services/toastAction';
import { listRows, listMeta } from '@/services/services';
import MapPicker from './MapPicker';
import { FilterSelect } from './FilterSelect';
import TablePager from './TablePager';
import {
  C,
  EmptyState,
  LabeledField,
  SurfaceCard,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
} from './PortalUI';

const EMPTY = { name: '', latitude: '', longitude: '', description: '', areaRadius: '120' };

// Split view: the map on the left shows every campus location, the panel on the
// right lists them and hosts the add/edit form in place of a separate route.
export default function LocationManager({ service, showUniversityFilter = false }) {
  const [rows, setRows] = useState(null);
  const [universities, setUniversities] = useState([]);
  const [universityFilter, setUniversityFilter] = useState('');
  const [campusArea, setCampusArea] = useState(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, totalItems: 0 });

  // The panel mode is a separate value from the open flag: the map must stay
  // mounted while switching detail → edit → back, or every switch refetches
  // tiles and the camera jumps.
  const [panel, setPanel] = useState(null); // { mode: 'view'|'edit'|'new', row }
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const maxAreaRadius = Math.max(50, Math.round(Number(campusArea?.radius) || 500));

  useEffect(() => {
    if (showUniversityFilter) {
      service
        .universities({ limit: 100 })
        .then((data) => setUniversities(Array.isArray(data) ? data : data?.data || []))
        .catch(() => setUniversities([]));
      return;
    }
    // Campus scope: the profile gives the map centre, the allowed radius and
    // the bound every location radius must stay under.
    service
      .university()
      .then((res) => {
        const uni = res?.data || res;
        if (!uni || uni.latitude == null || uni.longitude == null) return;
        setCampusArea({
          latitude: Number(uni.latitude),
          longitude: Number(uni.longitude),
          radius: Number(uni.radius) || 500,
        });
      })
      .catch(() => {});
  }, [service, showUniversityFilter]);

  const load = () => {
    // The map draws every loaded row, so the page size stays generous.
    const params =
      showUniversityFilter && universityFilter
        ? { university_id: universityFilter, page, limit: 100 }
        : { page, limit: 100 };
    service
      .locations(params)
      .then((data) => {
        setRows(listRows(data));
        setMeta(listMeta(data));
      })
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat lokasi kejadian.');
      });
  };

  useEffect(() => {
    load();
  }, [universityFilter, page]);

  const openNew = (lat, lng) => {
    const startLat = lat ?? campusArea?.latitude;
    const startLng = lng ?? campusArea?.longitude;
    setForm({
      ...EMPTY,
      latitude: startLat != null ? Number(startLat).toFixed(6) : '',
      longitude: startLng != null ? Number(startLng).toFixed(6) : '',
      areaRadius: String(Math.min(120, maxAreaRadius)),
    });
    setPanel({ mode: 'new' });
  };

  const openView = (row) => {
    setPanel({ mode: 'view', row });
  };

  const openEdit = (row) => {
    setForm({
      name: row.name || '',
      latitude: row.latitude != null ? Number(row.latitude).toFixed(6) : '',
      longitude: row.longitude != null ? Number(row.longitude).toFixed(6) : '',
      description: row.description || '',
      areaRadius: String(row.radius ?? 120),
    });
    setPanel({ mode: 'edit', row });
  };

  // A click on empty map space starts a new location at that point.
  const handleMapPick = (lat, lng) => {
    if (panel?.mode === 'edit' || panel?.mode === 'new') {
      setForm((f) => ({
        ...f,
        latitude: Number(lat).toFixed(6),
        longitude: Number(lng).toFixed(6),
      }));
      return;
    }
    openNew(lat, lng);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Nama lokasi wajib diisi.');
    if (!form.latitude || !form.longitude) return setError('Tentukan titik lokasi di peta.');
    if (campusArea?.radius && Number(form.areaRadius) >= campusArea.radius) {
      return setError(`Radius lokasi harus lebih kecil dari radius kampus (${campusArea.radius} m).`);
    }
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      radius: Number(form.areaRadius),
    };
    setBusy(true);
    const isEdit = panel?.mode === 'edit';
    const call = isEdit
      ? service.updateLocation(panel.row.id, payload)
      : service.createLocation(payload);
    const { ok } = await withToast(call, {
      loading: 'Menyimpan…',
      success: isEdit ? 'Lokasi diperbarui.' : 'Lokasi ditambahkan.',
    });
    setBusy(false);
    if (!ok) return;
    setPanel(null);
    load();
  };

  const remove = async () => {
    if (!confirm) return;
    const target = confirm;
    setConfirm(null);
    const { ok } = await withToast(service.deleteLocation(target.id), {
      loading: 'Menghapus lokasi…',
      success: `Lokasi "${target.name}" dihapus.`,
    });
    if (ok) {
      if (panel?.row?.id === target.id) setPanel(null);
      load();
    }
  };

  const universityName = useMemo(() => {
    const map = new Map(universities.map((u) => [u.id, u.name]));
    return (id) => map.get(id) || '—';
  }, [universities]);

  const mapRadius =
    panel?.mode === 'edit' || panel?.mode === 'new'
      ? Number(form.areaRadius) || 120
      : 0;
  // In view mode the selected row's circle is drawn from its own radius, so
  // the pin on the map matches what the detail panel says.
  const activeRadius =
    panel?.mode === 'view' ? Number(panel.row?.radius) || 0 : 0;

  return (
    <Box>
      {error && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: '8px', fontSize: '0.82rem' }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.35fr) minmax(340px, 1fr)' },
          gap: 2.5,
          alignItems: 'start',
        }}
      >
        {/* Map: whole campus, every location, click to inspect or add. */}
        <SurfaceCard noPadding>
          <Box sx={{ p: 2 }}>
            <MapPicker
              latitude={panel?.mode === 'view' ? panel.row.latitude : form.latitude}
              longitude={panel?.mode === 'view' ? panel.row.longitude : form.longitude}
              radius={panel?.mode === 'view' ? activeRadius : mapRadius}
              areas={rows || []}
              activeId={panel?.row?.id}
              campusArea={campusArea}
              onPick={handleMapPick}
              onAreaClick={openView}
              // Adding or editing must not move the camera: the campus view
              // stays where it was while the panel changes.
              fitToPoint={panel?.mode !== 'edit' && panel?.mode !== 'new'}
              height={520}
            />
            <Typography sx={{ fontSize: '0.72rem', color: C.meta, mt: 1 }}>
              Klik lokasi pada peta untuk melihat detail, atau klik area kosong untuk menambah lokasi
              baru.
            </Typography>
          </Box>
        </SurfaceCard>

        {/* Right panel: list, detail, or the add/edit form. */}
        <SurfaceCard
          title={
            panel?.mode === 'edit'
              ? 'Ubah lokasi'
              : panel?.mode === 'new'
                ? 'Lokasi baru'
                : panel?.mode === 'view'
                  ? 'Detail lokasi'
                  : 'Lokasi kejadian'
          }
          action={
            <Stack direction="row" spacing={1}>
              {showUniversityFilter && !panel && (
                <FilterSelect
                  value={universityFilter}
                  onChange={setUniversityFilter}
                  label="Universitas"
                  placeholder="Semua universitas"
                  minWidth={160}
                  options={[
                    { value: '', label: 'Semua universitas' },
                    ...universities.map((u) => ({ value: u.id, label: u.name })),
                  ]}
                />
              )}
              {panel ? (
                <Button
                  onClick={() => setPanel(null)}
                  startIcon={<CloseCircle size={15} variant="Linear" />}
                  sx={{ ...secondaryBtnSx, py: 0.5, px: 1.25, fontSize: '0.76rem' }}
                >
                  Tutup
                </Button>
              ) : null}
            </Stack>
          }
        >
          {panel?.mode === 'view' && (
            <Stack spacing={2}>
              <Box>
                <Typography sx={{ fontSize: '0.95rem', fontWeight: 700, color: C.ink }}>
                  {panel.row.name}
                </Typography>
                <Typography sx={{ fontSize: '0.8rem', color: C.muted, mt: 0.5 }}>
                  {panel.row.description || 'Tanpa keterangan'}
                </Typography>
              </Box>
              <Stack spacing={1.25}>
                {[
                  ['Koordinat', `${Number(panel.row.latitude).toFixed(6)}, ${Number(panel.row.longitude).toFixed(6)}`],
                  ['Radius', panel.row.radius != null ? `${panel.row.radius} m` : '—'],
                  ...(showUniversityFilter
                    ? [['Universitas', universityName(panel.row.university_id)]]
                    : []),
                ].map(([label, value]) => (
                  <Stack key={label} direction="row" spacing={2} sx={{ justifyContent: 'space-between' }}>
                    <Typography sx={{ fontSize: '0.75rem', color: C.meta }}>{label}</Typography>
                    <Typography sx={{ fontSize: '0.8rem', color: C.ink, textAlign: 'right' }}>
                      {value}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
              <Stack direction="row" spacing={1.25}>
                <Button
                  onClick={() => openEdit(panel.row)}
                  startIcon={<Edit2 size={15} variant="Linear" />}
                  sx={{ ...secondaryBtnSx, flex: 1 }}
                >
                  Ubah
                </Button>
                <Button
                  onClick={() => setConfirm(panel.row)}
                  startIcon={<Trash size={15} variant="Linear" />}
                  sx={{
                    ...secondaryBtnSx,
                    flex: 1,
                    color: C.rust,
                    borderColor: C.rustBorder,
                    '&:hover': { bgcolor: C.rustSoft, borderColor: C.rustBorder },
                  }}
                >
                  Hapus
                </Button>
              </Stack>
            </Stack>
          )}

          {(panel?.mode === 'edit' || panel?.mode === 'new') && (
            <Box component="form" onSubmit={save}>
              <Stack spacing={2}>
                <LabeledField label="Nama lokasi">
                  <TextField
                    fullWidth
                    required
                    placeholder="Area Parkir Timur Gedung B"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    sx={inputSx}
                  />
                </LabeledField>
                <Stack direction="row" spacing={1.5}>
                  <LabeledField label="Latitude" sx={{ flex: 1 }}>
                    <TextField fullWidth disabled value={form.latitude} sx={inputSx} />
                  </LabeledField>
                  <LabeledField label="Longitude" sx={{ flex: 1 }}>
                    <TextField fullWidth disabled value={form.longitude} sx={inputSx} />
                  </LabeledField>
                </Stack>
                <Box>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: C.ink }}>
                      Radius area
                    </Typography>
                    <Typography sx={{ fontSize: '0.78rem', color: C.muted }}>
                      {Number(form.areaRadius) || 0} m
                    </Typography>
                  </Stack>
                  <Slider
                    min={50}
                    max={maxAreaRadius}
                    step={10}
                    value={Number(form.areaRadius) || 120}
                    onChange={(_, v) => setForm((f) => ({ ...f, areaRadius: String(v) }))}
                    aria-label="Radius area lokasi"
                  />
                  <Typography sx={{ fontSize: '0.7rem', color: C.meta }}>
                    Maksimal {maxAreaRadius} m, mengikuti radius kampus.
                  </Typography>
                </Box>
                <LabeledField label="Keterangan">
                  <TextField
                    fullWidth
                    multiline
                    minRows={2}
                    placeholder="Patokan yang memudahkan pelapor mengenali lokasi"
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    sx={inputSx}
                  />
                </LabeledField>
                {/* The card header's Tutup is this form's cancel; a second
                    cancel button under the fields only duplicated it. */}
                <Button type="submit" variant="contained" disabled={busy} sx={primaryBtnSx}>
                  {busy ? 'Menyimpan…' : 'Simpan'}
                </Button>
              </Stack>
            </Box>
          )}

          {!panel && (
            <>
              {!rows ? (
                <Skeleton variant="rectangular" height={240} />
              ) : rows.length === 0 ? (
                <EmptyState
                  title="Belum ada lokasi kejadian"
                  description="Klik peta pada area kosong untuk menambah lokasi pertama kampusmu."
                />
              ) : (
                <Stack spacing={0.75}>
                  {rows.map((row) => (
                    <Box
                      key={row.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => openView(row)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') openView(row);
                      }}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.25,
                        p: 1.25,
                        borderRadius: '8px',
                        border: `1px solid ${C.hairline}`,
                        cursor: 'pointer',
                        '&:hover': { bgcolor: C.subtle, borderColor: C.line },
                        '&:focus-visible': { outline: `2px solid ${C.plum}`, outlineOffset: 2 },
                      }}
                    >
                      <Box
                        sx={{
                          width: 30,
                          height: 30,
                          borderRadius: '8px',
                          bgcolor: C.plumSoft,
                          color: C.plum,
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Location size={15} variant="Linear" color="currentColor" />
                      </Box>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: C.ink }} noWrap>
                          {row.name}
                        </Typography>
                        <Typography sx={{ fontSize: '0.72rem', color: C.meta }} noWrap>
                          {row.radius != null ? `${row.radius} m · ` : ''}
                          {row.description || 'Tanpa keterangan'}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              )}
              <TablePager
                page={meta.page}
                totalPages={meta.totalPages}
                totalItems={meta.totalItems}
                onChange={setPage}
                unit="lokasi"
              />
            </>
          )}
        </SurfaceCard>
      </Box>

      <Dialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        slotProps={{ paper: { sx: { borderRadius: '10px', p: 1, maxWidth: 420 } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', color: C.ink }}>Hapus lokasi?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.84rem', color: C.muted, lineHeight: 1.6 }}>
            <strong>{confirm?.name}</strong> akan dihapus dari master lokasi kampus. Laporan lama yang
            memakainya tidak berubah.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2 }}>
          <Button onClick={() => setConfirm(null)} sx={secondaryBtnSx}>
            Batal
          </Button>
          <Button
            variant="contained"
            onClick={remove}
            sx={{ ...primaryBtnSx, bgcolor: C.rust, '&:hover': { bgcolor: '#991B1B' } }}
          >
            Hapus
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
