'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { FolderCloud, Copy, ShieldSecurity, Lock1 } from 'iconsax-react';
import { vaultService } from '@/services/services';
import { withToast } from '@/services/toastAction';

export default function BrankasPage() {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState('');

  const upload = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    const data = new FormData();
    data.append('evidence_file', file);
    const { ok, result: res } = await withToast(vaultService.upload(data), {
      loading: 'Mengamankan berkas…',
      success: 'Berkas tersimpan di brankas.',
    });
    if (ok) setResult(res?.data || res);
    setBusy(false);
  };

  const copy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      setError('Penyalinan otomatis tidak tersedia. Silakan salin manual.');
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: { xs: 5, md: 8 } }}>
      <Stack direction="row" spacing={1.5}  sx={{ mb: 1, alignItems: 'center' }}>
        <ShieldSecurity size={22} variant="Bulk" color="#514B7D" />
        <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'text.secondary' }}>
          Brankas bukti pra-lapor
        </Typography>
      </Stack>
      <Typography variant="h2" sx={{ mb: 1.5 }}>
        Simpan bukti lebih dahulu
      </Typography>
      <Typography sx={{ color: 'text.secondary', fontSize: 15, mb: 4, maxWidth: 560 }}>
        Kamu belum perlu siap melapor. Unggah berkas penting sekarang, lalu hubungkan ke laporan kapan pun kamu memutuskan.
      </Typography>

      <Card sx={{ p: { xs: 2.5, md: 4 } }}>
        <Box
          component="label"
          sx={{
            border: '2px dashed rgba(81,75,125,0.28)',
            borderRadius: 2,
            p: { xs: 4, md: 6 },
            textAlign: 'center',
            cursor: 'pointer',
            display: 'block',
            bgcolor: '#FBFAFE',
            '&:hover': { borderColor: 'primary.main' },
          }}
        >
          <input
            type="file"
            hidden
            accept="image/jpeg,image/png,image/webp,application/pdf,audio/mpeg,audio/mp4,audio/wav,video/mp4,video/webm"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <FolderCloud size={34} variant="Bulk" color="#514B7D" />
          </Box>
          <Typography sx={{ fontWeight: 600, mt: 1.5 }}>{file ? file.name : 'Letakkan atau pilih berkas di sini'}</Typography>
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.5 }}>Foto, tangkapan layar, atau dokumen. Disimpan terenkripsi.</Typography>
        </Box>

        {busy && <LinearProgress sx={{ mt: 2, borderRadius: 99 }} />}

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        <Stack direction="row"  sx={{ mt: 3, justifyContent: 'flex-end' }}>
          <Button variant="contained" onClick={upload} disabled={!file || busy}>
            {busy ? 'Mengunggah…' : 'Unggah berkas'}
          </Button>
        </Stack>

        {result && (
          <Box sx={{ mt: 3, p: 2.5, border: '1px dashed rgba(81,75,125,0.3)', borderRadius: 2, bgcolor: '#FBFAFE' }}>
            <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Berkas tersimpan</Typography>
            {[
              { key: 'vault_key', label: 'Kunci brankas (vault_key)' },
              { key: 'file_id', label: 'ID berkas' },
            ].map((row) => (
              <Stack key={row.key} direction="row"  sx={{ py: 0.75, alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{row.label}</Typography>
                  <Typography sx={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 14 }}>{result[row.key] || '—'}</Typography>
                </Box>
                <Tooltip title={copied === row.key ? 'Tersalin' : 'Salin'}>
                  <IconButton size="small" onClick={() => copy(String(result[row.key] || ''), row.key)} aria-label={`Salin ${row.label}`}>
                    <Copy size={16} variant="Linear" />
                  </IconButton>
                </Tooltip>
              </Stack>
            ))}

            <Alert severity="info" sx={{ mt: 2 }}>
              Simpan kunci ini. Tempelkan pada langkah lampiran di halaman <strong>Buat Laporan</strong> untuk menghubungkan bukti.
            </Alert>

            <Button href="/lapor" variant="contained" sx={{ mt: 2 }}>
              Lanjut ke buat laporan
            </Button>
          </Box>
        )}

        <Stack direction="row" spacing={1}  sx={{ mt: 3, alignItems: 'center' }}>
          <Lock1 size={14} variant="Bold" color="#8A85A6" />
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
            Berkas disimpan tanpa nama pengunggah. Kunci hanya ada padamu.
          </Typography>
        </Stack>

        {/* Plain-language storage notice. The file lives on the server under an
            unguessable key, not in the browser, so say that rather than imply
            it is only local. */}
        <Box
          sx={{
            mt: 2,
            p: 2,
            borderRadius: 2,
            bgcolor: '#FBFAFE',
            border: '1px solid rgba(81, 75, 125, 0.12)',
          }}
        >
          <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#252538', mb: 0.75 }}>
            Bagaimana bukti ini disimpan
          </Typography>
          <Stack component="ul" spacing={0.5} sx={{ m: 0, pl: 2.25 }}>
            {[
              'Berkas tersimpan di server Ruang Aman, bukan di browser atau perangkatmu.',
              'Tidak ada nama, email, atau identitas pengunggah yang ikut disimpan.',
              'Hanya bisa dibuka dengan kunci brankas yang kamu pegang sendiri.',
              'Belum bisa dibaca Satgas mana pun sampai kamu tautkan kunci itu ke sebuah laporan.',
            ].map((line) => (
              <Typography component="li" key={line} sx={{ fontSize: 12, color: '#626477', lineHeight: 1.6 }}>
                {line}
              </Typography>
            ))}
          </Stack>
        </Box>
      </Card>
    </Container>
  );
}