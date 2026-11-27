'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Skeleton from '@mui/material/Skeleton';
import { ArrowLeft } from 'iconsax-react';
import toast from 'react-hot-toast';
import { superAdminService, publicService } from '@/services/services';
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
  category: '',
  title: '',
  short_description: '',
  content: '',
  read_time_minutes: 5,
};

const CATEGORIES = [
  'Hak dan Perlindungan',
  'Keamanan Digital',
  'Cara Mendukung Korban',
  'Proses Pelaporan',
  'Mengenali Kekerasan Seksual',
];

// Shared by /admin/artikel/new and /admin/artikel/[id]/edit. The route carries
// the mode instead of a drawer, so the form is linkable and reload-safe.
export default function ArticleForm({ articleId }) {
  const router = useRouter();
  const isEdit = Boolean(articleId);
  const [form, setForm] = useState(isEdit ? null : EMPTY);
  const [categories, setCategories] = useState(CATEGORIES);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Optional cover; PUT without it keeps the stored thumbnail.
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [thumbnailError, setThumbnailError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    publicService
      .education()
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        const row = list.find((a) => String(a.id) === String(articleId));
        if (!row) {
          setError('Artikel tidak ditemukan.');
          setForm(EMPTY);
          return;
        }
        setForm({ ...EMPTY, ...row });
        setThumbnailPreview(row.thumbnail || '');
      })
      .catch((e) => {
        setError(e.message || 'Gagal memuat artikel.');
        setForm(EMPTY);
      });
  }, [articleId, isEdit]);

  useEffect(() => {
    publicService
      .education()
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        const fromRows = [...new Set(list.map((a) => a.category).filter(Boolean))];
        if (fromRows.length) setCategories(fromRows);
      })
      .catch(() => {});
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // Cover is optional and capped at 5 MB, matching the backend.
  const pickThumbnail = (fileList) => {
    const file = fileList?.[0];
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setThumbnailError('Thumbnail harus JPG, PNG, atau WEBP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setThumbnailError('Ukuran thumbnail maksimal 5 MB.');
      return;
    }
    setThumbnailError('');
    setThumbnail(file);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim() || !form.category.trim()) return;
    if (!form.short_description.trim() || !form.content.trim()) {
      toast.error('Ringkasan dan isi artikel wajib diisi.');
      return;
    }
    const payload = new FormData();
    payload.append('category', form.category.trim());
    payload.append('title', form.title.trim());
    payload.append('short_description', form.short_description.trim());
    payload.append('content', form.content);
    payload.append('read_time_minutes', String(Math.max(1, Number(form.read_time_minutes) || 1)));
    if (thumbnail) payload.append('thumbnail', thumbnail);
    setBusy(true);
    const call = isEdit
      ? superAdminService.updateArticle(articleId, payload)
      : superAdminService.createArticle(payload);
    const { ok } = await withToast(call, {
      loading: 'Menyimpan…',
      success: isEdit ? 'Artikel diperbarui.' : 'Artikel dipublikasikan.',
    });
    setBusy(false);
    if (ok) router.push('/admin/artikel');
  };

  if (!form) return <Skeleton variant="rounded" height={480} sx={{ borderRadius: '8px' }} />;

  return (
    <Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          component={Link}
          href={'/admin/artikel'}
          startIcon={<ArrowLeft size={15} variant="Linear" />}
          sx={secondaryBtnSx}
        >
          Kembali
        </Button>
      </Box>

      {error && (
        <Typography sx={{ fontSize: '0.82rem', color: C.rust, mb: 2 }}>{error}</Typography>
      )}

      <SurfaceCard>
        <Box component="form" onSubmit={save}>
          <Stack spacing={2.25}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <LabeledField label="Kategori" sx={{ flex: 1 }}>
                <FormControl fullWidth>
                  <Select
                    value={form.category}
                    onChange={set('category')}
                    displayEmpty
                    sx={inputSx}
                    inputProps={{ 'aria-label': 'Kategori' }}
                  >
                    {[...new Set([form.category, ...categories].filter(Boolean))].map((c) => (
                      <MenuItem key={c} value={c} sx={{ fontSize: '0.85rem' }}>
                        {c}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </LabeledField>
              <LabeledField label="Menit baca" sx={{ width: { sm: 150 } }}>
                <TextField
                  fullWidth
                  type="number"
                  value={form.read_time_minutes}
                  onChange={set('read_time_minutes')}
                  slotProps={{ htmlInput: { min: 1 } }}
                  sx={inputSx}
                />
              </LabeledField>
            </Stack>

            <LabeledField label="Judul">
              <TextField fullWidth value={form.title} onChange={set('title')} sx={inputSx} />
            </LabeledField>

            <LabeledField
              label="Thumbnail"
              hint={
                isEdit
                  ? 'Opsional. Biarkan kosong untuk mempertahankan thumbnail lama.'
                  : 'Opsional. JPG, PNG, atau WEBP maksimal 5 MB.'
              }
            >
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'center' }}>
                <Box
                  component="label"
                  sx={{
                    width: { xs: '100%', sm: 200 },
                    height: 120,
                    flexShrink: 0,
                    borderRadius: '10px',
                    border: '1px dashed #D1CED8',
                    bgcolor: '#FBFAFE',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    '&:hover': { borderColor: C.plum },
                  }}
                >
                  <input
                    type="file"
                    hidden
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => pickThumbnail(e.target.files)}
                  />
                  {thumbnailPreview ? (
                    <Box
                      component="img"
                      src={thumbnailPreview}
                      alt="Pratinjau thumbnail"
                      sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <Typography sx={{ fontSize: '0.75rem', color: C.meta }}>
                      Pilih gambar
                    </Typography>
                  )}
                </Box>
                <Box>
                  <Typography sx={{ fontSize: '0.8rem', color: C.ink }}>
                    {thumbnail ? thumbnail.name : thumbnailPreview ? 'Thumbnail tersimpan' : 'Belum ada thumbnail'}
                  </Typography>
                  {thumbnailError && (
                    <Typography sx={{ fontSize: '0.75rem', color: C.rust, mt: 0.5 }}>
                      {thumbnailError}
                    </Typography>
                  )}
                </Box>
              </Stack>
            </LabeledField>

            <LabeledField label="Ringkasan">
              <TextField
                fullWidth
                multiline
                minRows={2}
                placeholder="Satu atau dua kalimat untuk kartu daftar artikel"
                value={form.short_description}
                onChange={set('short_description')}
                sx={inputSx}
              />
            </LabeledField>

            <LabeledField label="Isi artikel">
              <TextField
                fullWidth
                multiline
                minRows={14}
                placeholder="Pisahkan paragraf dengan baris baru"
                value={form.content}
                onChange={set('content')}
                sx={inputSx}
              />
            </LabeledField>

            <Stack direction="row" spacing={1.25} sx={{ justifyContent: 'flex-end' }}>
              <Button component={Link} href="/admin/artikel" sx={secondaryBtnSx}>
                Batal
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={busy || !form.title || !form.category}
                sx={primaryBtnSx}
              >
                {busy ? 'Menyimpan…' : isEdit ? 'Simpan perubahan' : 'Publikasikan'}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </SurfaceCard>
    </Box>
  );
}
