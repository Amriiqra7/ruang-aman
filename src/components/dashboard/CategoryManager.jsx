'use client';

import { useEffect, useState } from 'react';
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
import { Add, Edit2, Trash } from 'iconsax-react';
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
} from './PortalUI';

// One list editor for both master tables. `service` supplies the four calls.
export default function CategoryManager({
  service,
  title,
  showTitle = true,
  emptyTitle,
  emptyDescription,
  addLabel = 'Kategori baru',
  withDescription = true,
}) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    service
      .list()
      .then((data) => setRows(Array.isArray(data) ? data : data?.data || []))
      .catch((e) => {
        setRows([]);
        setError(e.message || 'Gagal memuat kategori.');
      });
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    const name = (editing?.name || '').trim();
    if (!name) return setError('Nama kategori tidak boleh kosong.');
    if (name.length > 100) return setError('Nama kategori maksimal 100 karakter.');
    if (/[/?#]/.test(name)) return setError('Nama tidak boleh memuat / ? #');

    setBusy(true);
    const isNew = !editing.id;
    const body = withDescription
      ? { name, description: (editing.description || '').trim() }
      : { name };
    const { ok, error: err } = await withToast(
      isNew ? service.create(body) : service.update(editing.id, body),
      { loading: 'Menyimpan kategori…', success: isNew ? 'Kategori ditambahkan.' : 'Kategori diperbarui.' }
    );
    setBusy(false);
    if (!ok) {
      setError(err?.message || 'Kategori gagal disimpan.');
      return;
    }
    setEditing(null);
    load();
  };

  const remove = async () => {
    if (!confirm) return;
    const target = confirm;
    setConfirm(null);
    const { ok, error: err } = await withToast(service.remove(target.id), {
      loading: 'Menghapus kategori…',
      success: `Kategori "${target.name}" dihapus.`,
    });
    // 409 means something still points at this row; the server explains what.
    if (!ok) {
      setError(err?.message || 'Kategori masih dipakai dan tidak dapat dihapus.');
      return;
    }
    load();
  };

  return (
    <Box>
      <Stack direction="row" spacing={1.25} sx={{ justifyContent: 'flex-end', mb: 2 }}>
        <Button
          variant="contained"
          startIcon={<Add size={16} />}
          onClick={() => setEditing({ id: null, name: '', description: '' })}
          sx={primaryBtnSx}
        >
          {addLabel}
        </Button>
      </Stack>

      {error && (
        <Alert
          severity="info"
          sx={{ mb: 2, borderRadius: '8px', fontSize: '0.82rem' }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      <SurfaceCard title={showTitle ? title : undefined} noPadding>
        {!rows ? (
          <Skeleton variant="rectangular" height={220} />
        ) : rows.length === 0 ? (
          <EmptyState title={emptyTitle} description={emptyDescription} />
        ) : (
          <Stack>
            {rows.map((row, idx) => (
                <Stack
                  key={row.id || row.name}
                  direction="row"
                  spacing={1.5}
                  sx={{
                    alignItems: 'center',
                    px: 2.5,
                    py: 1.6,
                    borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                  }}
                >
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: C.ink }} noWrap>
                      {row.name}
                    </Typography>
                    {row.description && (
                      <Typography sx={{ fontSize: '0.75rem', color: C.meta, mt: 0.3 }}>
                        {row.description}
                      </Typography>
                    )}
                  </Box>
                  <IconButton
                    size="small"
                    onClick={() =>
                      setEditing({ id: row.id, name: row.name, description: row.description || '' })
                    }
                    aria-label={`Ubah ${row.name}`}
                    sx={actionIconSx(C.plum, C.plumSoft)}
                  >
                    <Edit2 size={16} variant="Linear" />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => setConfirm(row)}
                    aria-label={`Hapus ${row.name}`}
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
        onClose={() => !busy && setEditing(null)}
        slotProps={{ paper: { sx: { borderRadius: '10px', p: 1, maxWidth: 440, width: '100%' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', color: C.ink }}>
          {editing?.id ? 'Ubah kategori' : addLabel}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <LabeledField label="Nama kategori" hint="Maksimal 100 karakter, tanpa / ? #" required>
              <TextField
                fullWidth
                autoFocus
                value={editing?.name || ''}
                onChange={(e) => setEditing((f) => ({ ...f, name: e.target.value }))}
                sx={inputSx}
              />
            </LabeledField>
            {withDescription && (
              <LabeledField label="Deskripsi" hint="Opsional, tampil sebagai bantuan di dropdown.">
                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  value={editing?.description || ''}
                  onChange={(e) => setEditing((f) => ({ ...f, description: e.target.value }))}
                  sx={inputSx}
                />
              </LabeledField>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2 }}>
          <Button onClick={() => setEditing(null)} disabled={busy} sx={secondaryBtnSx}>
            Batal
          </Button>
          <Button onClick={save} disabled={busy} variant="contained" sx={primaryBtnSx}>
            {busy ? 'Menyimpan…' : 'Simpan'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        slotProps={{ paper: { sx: { borderRadius: '8px', p: 1, maxWidth: 420 } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', color: C.ink }}>
          Hapus kategori?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.84rem', color: C.muted, lineHeight: 1.6 }}>
            <strong>{confirm?.name}</strong> akan dihapus dari daftar. Kategori yang masih dipakai
            tidak bisa dihapus.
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
