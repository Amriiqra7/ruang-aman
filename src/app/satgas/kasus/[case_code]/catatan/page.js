'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import KasusTabShell from '@/components/dashboard/KasusTabShell';
import { useKasusReport } from '@/hooks/useKasusReport';
import { formatDate, satgasService } from '@/services/services';
import { withToast } from '@/services/toastAction';
import { C, SurfaceCard, inputSx, secondaryBtnSx, primaryBtnSx } from '@/components/dashboard/PortalUI';

export default function KasusCatatanPage() {
  const params = useParams();
  const caseCode = decodeURIComponent(params?.case_code || '');
  const { report, reload } = useKasusReport(caseCode);

  const [note, setNote] = useState('');
  const [validated, setValidated] = useState(true);
  const [busy, setBusy] = useState(false);

  const notes = report?.internal_notes || [];

  const submit = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setBusy(true);
    const { ok } = await withToast(
      satgasService.addNote({
        case_code: caseCode,
        note: note.trim(),
        verification_flag: validated ? 'VALID' : 'UNVERIFIED',
      }),
      { loading: 'Menyimpan catatan…', success: 'Catatan internal tersimpan.' }
    );
    setBusy(false);
    if (!ok) return;
    setNote('');
    reload();
  };

  return (
    <KasusTabShell active="catatan" title="Catatan penanganan">
      <Stack spacing={3}>
        <SurfaceCard>
          <Typography sx={{ fontSize: '0.8rem', color: C.meta, mb: 1.5 }}>
            Hanya dibaca oleh tim Satgas dan Admin. Catatan tidak tampil untuk pelapor.
          </Typography>
          <Box component="form" onSubmit={submit}>
            <Stack spacing={1.5}>
              <TextField
                fullWidth
                multiline
                minRows={4}
                placeholder="Hasil wawancara, rencana advokasi, atau catatan penanganan"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                sx={inputSx}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={validated}
                    onChange={(e) => setValidated(e.target.checked)}
                    sx={{ color: C.meta, '&.Mui-checked': { color: C.plum } }}
                  />
                }
                label={
                  <Typography sx={{ fontSize: '0.78rem', color: C.muted }}>
                    Tandai sebagai catatan tervalidasi
                  </Typography>
                }
              />
              <Button
                type="submit"
                variant="contained"
                disabled={busy || !note.trim()}
                sx={{ ...primaryBtnSx, alignSelf: 'flex-start' }}
              >
                {busy ? 'Menyimpan…' : 'Tambah catatan'}
              </Button>
            </Stack>
          </Box>
        </SurfaceCard>

        <SurfaceCard title={`Riwayat catatan · ${notes.length}`} noPadding>
          {notes.length === 0 ? (
            <Typography sx={{ fontSize: '0.82rem', color: C.meta, px: 2.5, py: 2.5 }}>
              Belum ada catatan penanganan.
            </Typography>
          ) : (
            <Stack>
              {notes.map((n, idx) => (
                <Box key={n.id || idx} sx={{ px: 2.5, py: 1.75, borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}` }}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 1 }}>
                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: C.ink }}>
                      {n.author || 'Petugas Satgas'}
                    </Typography>
                    <Typography sx={{ fontSize: '0.7rem', color: C.meta }}>
                      {formatDate(n.created_at_iso)}
                    </Typography>
                  </Stack>
                  <Typography sx={{ fontSize: '0.82rem', color: C.muted, lineHeight: 1.65, mt: 0.35, whiteSpace: 'pre-line' }}>
                    {n.note}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}
        </SurfaceCard>
      </Stack>
    </KasusTabShell>
  );
}
