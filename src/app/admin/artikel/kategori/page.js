'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { Add, Edit2, Trash, ArrowLeft } from 'iconsax-react';
import { superAdminService } from '@/services/services';
import { withToast } from '@/services/toastAction';
import {
  C,
  EmptyState,
  LabeledField,
  SurfaceCard,
  actionIconSx,
  inputSx,
  primaryBtnSx,
  secondaryBtnSx,
} from '@/components/dashboard/PortalUI';

// Names are the identifier on the API, so the list is keyed by name, not an id.
const nameOf = (c) => (typeof c === 'string' ? c : c?.name || '');

export default function AdminKategoriArtikelPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // { original: string|null, value: string }
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    superAdminService
      .articleCategories()
      .then((data) => setRows((Array.isArray(data) ? data : data?.data || []).map(nameOf).filter(Boolean)))
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat kategori artikel.');
      });
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    const name = (editing?.value || '').trim();
    if (!name) return;
    setBusy(true);
    const isNew = !editing.original;
    const { ok } = await withToast(
      isNew
        ? superAdminService.createArticleCategory(name)
        : superAdminService.updateArticleCategory(editing.original, name),
      { loading: 'Menyimpan kategori…', success: isNew ? 'Kategori ditambahkan.' : 'Kategori diubah.' }
    );
    setBusy(false);
    if (ok) {
      setEditing(null);
      load();
    }
  };

  const remove = async () => {
    if (!confirm) return;
    const name = confirm;
    setConfirm(null);
    const { ok, error: err } = await withToast(superAdminService.deleteArticleCategory(name), {
      loading: 'Menghapus kategori…',
      success: `Kategori "${name}" dihapus.`,
    });
    // 409 means articles still use the category; the server says how to proceed.
    if (!ok && err?.status === 409) {
      setError('Kategori masih dipakai artikel. Pindahkan artikel ke kategori lain dulu.');
      return;
    }
    if (ok) load();
  };

  return (
    <Box>
      <Stack direction="row" spacing={1.25} sx={{ justifyContent: 'flex-end', mb: 2 }}>
        <Button
          component={Link}
          href="/admin/artikel"
          startIcon={<ArrowLeft size={15} variant="Linear" />}
          sx={secondaryBtnSx}
        >
          Kembali
        </Button>
        <Button
          variant="contained"
          startIcon={<Add size={16} />}
          onClick={() => setEditing({ original: null, value: '' })}
          sx={primaryBtnSx}
        >
          Kategori baru
        </Button>
      </Stack>

      {error && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: '8px', fontSize: '0.82rem' }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <SurfaceCard noPadding>
        {!rows ? (
          <Skeleton variant="rectangular" height={220} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="Belum ada kategori"
            description="Tambahkan kategori agar artikel bisa dikelompokkan."
          />
        ) : (
          <Stack>
            {rows.map((name, idx) => (
              <Stack
                key={name}
                direction="row"
                spacing={1.5}
                sx={{
                  alignItems: 'center',
                  px: 2.5,
                  py: 1.6,
                  borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                }}
              >
                <Typography sx={{ flex: 1, minWidth: 0, fontSize: '0.875rem', fontWeight: 600, color: C.ink }} noWrap>
                  {name}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => setEditing({ original: name, value: name })}
                  aria-label={`Ubah ${name}`}
                  sx={actionIconSx(C.plum, C.plumSoft)}
                >
                  <Edit2 size={16} variant="Linear" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => setConfirm(name)}
                  aria-label={`Hapus ${name}`}
                  sx={actionIconSx(C.rust, C.rustSoft)}
                >
                  <Trash size={16} variant="Linear" />
                </IconButton>
              </Stack>
            ))}
          </Stack>
        )}
      </SurfaceCard>

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        slotProps={{ paper: { sx: { borderRadius: '10px', p: 1, maxWidth: 420, width: '100%' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', color: C.ink }}>
          {editing?.original ? 'Ubah kategori' : 'Kategori baru'}
        </DialogTitle>
        <DialogContent>
          <LabeledField label="Nama kategori" hint="Maksimal 100 karakter, tanpa / ? #">
            <TextField
              fullWidth
              autoFocus
              placeholder="Misalnya: Kekerasan Digital"
              value={editing?.value || ''}
              onChange={(e) => setEditing((ed) => ({ ...ed, value: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && save()}
              sx={inputSx}
            />
          </LabeledField>
          {editing?.original && (
            <Typography sx={{ fontSize: '0.75rem', color: C.meta, mt: 1.5 }}>
              Mengganti nama juga memindahkan artikel yang memakai kategori ini.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2 }}>
          <Button onClick={() => setEditing(null)} sx={secondaryBtnSx}>
            Batal
          </Button>
          <Button
            variant="contained"
            onClick={save}
            disabled={busy || !(editing?.value || '').trim()}
            sx={primaryBtnSx}
          >
            {busy ? 'Menyimpan…' : 'Simpan'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        slotProps={{ paper: { sx: { borderRadius: '10px', p: 1, maxWidth: 420 } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', color: C.ink }}>Hapus kategori?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.84rem', color: C.muted, lineHeight: 1.6 }}>
            <strong>{confirm}</strong> dihapus dari daftar. Artikel yang masih memakainya harus dipindahkan
            lebih dulu.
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
