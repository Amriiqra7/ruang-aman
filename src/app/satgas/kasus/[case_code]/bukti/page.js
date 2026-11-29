'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { DocumentDownload, Eye, CloseCircle, ExportCurve } from 'iconsax-react';
import KasusTabShell from '@/components/dashboard/KasusTabShell';
import ArrowIcon from '@/components/common/ArrowIcon';
import { useKasusReport } from '@/hooks/useKasusReport';
import { formatDate } from '@/services/services';
import {
  C,
  EmptyState,
  SurfaceCard,
  primaryBtnSx,
  secondaryBtnSx,
} from '@/components/dashboard/PortalUI';

const isImage = (f) => {
  const mime = (f?.mime_type || '').toLowerCase();
  const name = (f?.file_name || '').toLowerCase();
  const url = (f?.file_url || f?.download_url || f?.url || '').toLowerCase();
  return (
    mime.startsWith('image/') ||
    ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'].some((ext) => name.endsWith(ext)) ||
    url.includes('/image/upload/')
  );
};

const isPdf = (f) => {
  const mime = (f?.mime_type || '').toLowerCase();
  const name = (f?.file_name || '').toLowerCase();
  return mime.includes('pdf') || name.endsWith('.pdf');
};

const fileUrlOf = (f) => f?.file_url || f?.download_url || f?.url || '';

export default function KasusBuktiPage() {
  const params = useParams();
  const caseCode = decodeURIComponent(params?.case_code || '');
  const { report } = useKasusReport(caseCode);
  const [preview, setPreview] = useState(null);

  const files = report?.evidence_files || [];

  return (
    <KasusTabShell active="bukti" title="Bukti lampiran">
      <SurfaceCard noPadding>
        {files.length === 0 ? (
          <EmptyState
            title="Belum ada bukti"
            description="Pelapor tidak melampirkan berkas pada formulir awal. Berkas dapat ditambahkan melalui obrolan."
          />
        ) : (
          <Stack>
            {files.map((file, idx) => {
              const url = fileUrlOf(file);
              return (
                <Stack
                  key={file.id || file.file_id || idx}
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: 'center', px: 2.5, py: 1.6, borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}` }}
                >
                  {isImage(file) && url ? (
                    <Box
                      component="img"
                      src={url}
                      alt={file.file_name}
                      onClick={() => setPreview(file)}
                      sx={{ width: 44, height: 44, borderRadius: '6px', objectFit: 'cover', border: `1px solid ${C.line}`, flexShrink: 0, cursor: 'pointer' }}
                    />
                  ) : (
                    <Box sx={{ width: 44, height: 44, borderRadius: '6px', bgcolor: C.subtle, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                      <DocumentDownload size={18} variant="Linear" color={C.plum} />
                    </Box>
                  )}
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography noWrap sx={{ fontSize: '0.85rem', fontWeight: 600, color: C.ink }}>
                      {file.file_name}
                    </Typography>
                    <Typography noWrap sx={{ fontSize: '0.72rem', color: C.meta, mt: 0.2 }}>
                      {file.file_size ? `${(file.file_size / 1024).toFixed(1)} KB · ` : ''}
                      {file.mime_type || 'Berkas'} · {formatDate(file.uploaded_at_iso)}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    onClick={() => setPreview(file)}
                    startIcon={<Eye size={14} variant="Linear" />}
                    sx={{ flexShrink: 0, color: C.muted, fontSize: '0.78rem', fontWeight: 600, textTransform: 'none', px: 1, display: { xs: 'none', sm: 'inline-flex' }, '&:hover': { bgcolor: C.plumSoft, color: C.plum } }}
                  >
                    Pratinjau
                  </Button>
                  {url && (
                    <Tooltip title="Buka di tab baru">
                      <IconButton component="a" href={url} target="_blank" rel="noreferrer" size="small" aria-label="Buka berkas di tab baru" sx={{ color: C.meta, flexShrink: 0 }}>
                        <ExportCurve size={15} variant="Linear" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Stack>
              );
            })}
          </Stack>
        )}
      </SurfaceCard>

      <Dialog
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        maxWidth="md"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '8px', overflow: 'hidden' } } }}
      >
        {preview && (
          <>
            <DialogTitle sx={{ p: 2, px: 2.5, borderBottom: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontSize: '0.86rem', fontWeight: 600, color: C.ink }} noWrap>
                  {preview.file_name}
                </Typography>
                <Typography sx={{ fontSize: '0.72rem', color: C.meta }}>
                  {preview.file_size ? `${(preview.file_size / 1024).toFixed(1)} KB · ` : ''}
                  {preview.mime_type || 'Berkas'}
                </Typography>
              </Box>
              <IconButton onClick={() => setPreview(null)} size="small" aria-label="Tutup pratinjau" sx={{ color: C.meta }}>
                <CloseCircle size={20} variant="Linear" />
              </IconButton>
            </DialogTitle>
            <DialogContent sx={{ p: 2 }}>
              <Box sx={{ bgcolor: '#14131C', borderRadius: '6px', p: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 280, maxHeight: '70vh', overflow: 'auto' }}>
                {isImage(preview) && fileUrlOf(preview) ? (
                  <Box component="img" src={fileUrlOf(preview)} alt={preview.file_name} sx={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: '4px' }} />
                ) : isPdf(preview) && fileUrlOf(preview) ? (
                  <Box component="iframe" src={fileUrlOf(preview)} title={preview.file_name} sx={{ width: '100%', height: '65vh', border: 'none', borderRadius: '4px', bgcolor: '#FFFFFF' }} />
                ) : (
                  <Stack spacing={1.5} sx={{ alignItems: 'center', py: 4, textAlign: 'center' }}>
                    <DocumentDownload size={36} variant="Linear" color="#B9B4C8" />
                    <Typography sx={{ color: '#FFFFFF', fontSize: '0.84rem', fontWeight: 500 }}>
                      Pratinjau tidak tersedia
                    </Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.78rem', maxWidth: 340 }}>
                      Format berkas ini tidak dapat dibuka di dalam peramban. Gunakan tautan langsung.
                    </Typography>
                  </Stack>
                )}
              </Box>
            </DialogContent>
            <DialogActions sx={{ p: 2, px: 2.5, borderTop: `1px solid ${C.line}`, justifyContent: 'space-between' }}>
              <Button onClick={() => setPreview(null)} sx={secondaryBtnSx}>
                Tutup
              </Button>
              {fileUrlOf(preview) && (
                <Button component="a" href={fileUrlOf(preview)} target="_blank" rel="noreferrer" variant="contained" endIcon={<ArrowIcon width={12} height={12} />} sx={primaryBtnSx}>
                  Buka di tab baru
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </KasusTabShell>
  );
}
