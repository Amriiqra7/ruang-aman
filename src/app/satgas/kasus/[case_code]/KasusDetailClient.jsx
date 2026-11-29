'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Skeleton from '@mui/material/Skeleton';
import { ArrowLeft, Copy, TickCircle } from 'iconsax-react';
import { formatDate, satgasService } from '@/services/services';
import { withToast } from '@/services/toastAction';
import {
  C,
  LabeledField,
  StatusDotBadge,
  SurfaceCard,
  inputSx,
  monoTextSx,
  primaryBtnSx,
  priorityTone,
  secondaryBtnSx,
  statusTone,
} from '@/components/dashboard/PortalUI';
import KasusSections from '@/components/dashboard/KasusSections';

const STATUSES = ['Diterima', 'Ditinjau', 'Dalam Pendampingan', 'Selesai'];
const VERIFICATION_OPTIONS = [
  { value: 'verified', label: 'Terverifikasi (bukti valid)' },
  { value: 'need_evidence', label: 'Perlu bukti tambahan' },
  { value: 'unverified', label: 'Belum diverifikasi' },
];

const fileUrlOf = (f) => f?.file_url || f?.download_url || f?.url || '';

function Field({ label, children }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '0.72rem', color: C.meta, fontWeight: 500, mb: 0.4 }}>
        {label}
      </Typography>
      {children}
    </Box>
  );
}

function TextValue({ children }) {
  return (
    <Typography sx={{ fontSize: '0.84rem', color: C.ink, lineHeight: 1.5 }}>{children}</Typography>
  );
}

export default function KasusDetailClient({ initialCaseCode }) {
  const params = useParams();
  const caseCode = initialCaseCode || decodeURIComponent(params?.case_code || '');

  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const [status, setStatus] = useState('Diterima');
  const [verification, setVerification] = useState('verified');
  const [publicNote, setPublicNote] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [verificationFlag, setVerificationFlag] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadCase = useCallback(() => {
    satgasService
      .report(caseCode)
      .then((data) => {
        const r = data?.data || data;
        setReport(r);
        setStatus(r?.status || 'Diterima');
        setVerification(r?.verification_status || 'verified');
      })
      .catch((e) => setError(e.message || 'Kasus tidak ditemukan.'));
  }, [caseCode]);

  useEffect(() => {
    loadCase();
  }, [loadCase]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(caseCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setBusy(true);
    const { ok } = await withToast(
      satgasService.updateStatus({
        case_code: caseCode,
        status,
        verification_status: verification,
        public_note: publicNote.trim(),
      }),
      { loading: 'Menyimpan status…', success: 'Status kasus diperbarui.' }
    );
    setBusy(false);
    if (!ok) return;
    setPublicNote('');
    loadCase();
  };

  const handleAddInternalNote = async (e) => {
    e.preventDefault();
    if (!internalNote.trim()) return;
    setBusy(true);
    const { ok } = await withToast(
      satgasService.addNote({
        case_code: caseCode,
        note: internalNote.trim(),
        verification_flag: verificationFlag ? 'VALID' : 'UNVERIFIED',
      }),
      { loading: 'Menyimpan catatan…', success: 'Catatan internal tersimpan.' }
    );
    setBusy(false);
    if (!ok) return;
    setInternalNote('');
    loadCase();
  };

  if (error && !report) {
    return (
      <SurfaceCard>
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Alert severity="error" sx={{ mb: 2.5, maxWidth: 460, mx: 'auto', borderRadius: '8px' }}>
            {error}
          </Alert>
          <Button
            component={Link}
            href="/satgas/dashboard"
            variant="contained"
            startIcon={<ArrowLeft size={16} variant="Linear" />}
            sx={primaryBtnSx}
          >
            Kembali ke daftar kasus
          </Button>
        </Box>
      </SurfaceCard>
    );
  }

  if (!report) {
    return <Skeleton variant="rounded" height={520} sx={{ borderRadius: '8px' }} />;
  }

  const isUrgent = report.priority_level === 'Darurat / Kritis' || report.immediate_threat;

  return (
    <Box>
      <Button
        component={Link}
        href="/satgas/dashboard"
        size="small"
        startIcon={<ArrowLeft size={15} variant="Linear" />}
        sx={{ color: C.muted, fontSize: '0.78rem', fontWeight: 500, px: 0.5, mb: 1.5 }}
      >
        Kembali ke daftar kasus
      </Button>

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        sx={{ mb: 3, alignItems: { md: 'flex-start' }, justifyContent: 'space-between', gap: 2 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
            <Typography component="h1" sx={{ ...monoTextSx, fontSize: '1.35rem', color: C.ink }}>
              {report.case_code}
            </Typography>
            <StatusDotBadge label={report.status || 'Diterima'} tone={statusTone(report.status)} />
            <Tooltip title={copied ? 'Tersalin' : 'Salin kode kasus'}>
              <IconButton
                size="small"
                onClick={handleCopyCode}
                aria-label="Salin kode kasus"
                sx={{ color: C.meta }}
              >
                {copied ? (
                  <TickCircle size={16} variant="Bold" color={C.emerald} />
                ) : (
                  <Copy size={16} variant="Linear" />
                )}
              </IconButton>
            </Tooltip>
          </Stack>
          <Typography sx={{ fontSize: '0.85rem', color: C.muted, mt: 0.5 }}>
            {report.incident_category || report.category || 'Insiden umum'} · Laporan masuk{' '}
            {formatDate(report.created_at_iso)}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
          <StatusDotBadge
            label={`Urgensi: ${report.priority_level || 'Standar'}`}
            tone={priorityTone(report.priority_level)}
          />
          {report.risk_score ? (
            <Typography sx={{ fontSize: '0.75rem', color: C.meta }}>
              Skor triase {report.risk_score}/100
            </Typography>
          ) : null}
        </Stack>
      </Stack>

      {error && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: '8px', fontSize: '0.82rem' }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.8fr) minmax(300px, 1fr)' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <Stack spacing={3} sx={{ minWidth: 0 }}>
          {isUrgent && (
            <Box
              sx={{
                px: 2,
                py: 1.5,
                borderRadius: '8px',
                bgcolor: C.rustSoft,
                border: '1px solid rgba(198, 40, 40, 0.18)',
              }}
            >
              <Typography sx={{ fontSize: '0.84rem', fontWeight: 600, color: C.rust }}>
                Ancaman segera / relasi kuasa tinggi
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: C.muted, mt: 0.25 }}>
                Pertimbangkan pengamanan fisik, perlindungan akademik darurat, dan konseling awal.
              </Typography>
            </Box>
          )}

          <SurfaceCard title="Kronologi & detail laporan">
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                gap: 2,
                mb: 2.5,
              }}
            >
              <Field label="Waktu kejadian">
                <TextValue>{report.incident_time_range || 'Tidak disebutkan'}</TextValue>
              </Field>
              <Field label="Lokasi">
                <TextValue>
                  {report.campus_area || 'Area kampus'}
                  {report.location_detail ? `, ${report.location_detail}` : ''}
                </TextValue>
              </Field>
              <Field label="Relasi terduga pelaku">
                <TextValue>{report.perpetrator_relation || 'Belum diungkapkan'}</TextValue>
              </Field>
              <Field label="Relasi kuasa">
                <TextValue>
                  {report.power_imbalance ? 'Ada relasi kuasa' : 'Non-relasi kuasa'}
                </TextValue>
              </Field>
            </Box>

            <Box sx={{ pt: 2, borderTop: `1px solid ${C.hairline}` }}>
              <Typography sx={{ fontSize: '0.72rem', color: C.meta, fontWeight: 500, mb: 0.75 }}>
                Narasi pelapor
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.86rem',
                  color: C.ink,
                  lineHeight: 1.65,
                  whiteSpace: 'pre-line',
                  maxWidth: 680,
                }}
              >
                {report.description || 'Tidak ada deskripsi tambahan.'}
              </Typography>
            </Box>
          </SurfaceCard>

          <KasusSections caseCode={report.case_code} active="detail" />
        </Stack>

        <Stack spacing={3} sx={{ position: { lg: 'sticky' }, top: 24, minWidth: 0 }}>
          <SurfaceCard title="Kontrol status">
            <Box component="form" onSubmit={handleUpdateStatus}>
              <Stack spacing={1.75}>
                <LabeledField label="Status kasus">
                  <TextField select fullWidth size="small" value={status} onChange={(e) => setStatus(e.target.value)} sx={inputSx}>
                    {STATUSES.map((s) => (
                      <MenuItem key={s} value={s}>{s}</MenuItem>
                    ))}
                  </TextField>
                </LabeledField>
                <LabeledField label="Verifikasi bukti">
                  <TextField select fullWidth size="small" value={verification} onChange={(e) => setVerification(e.target.value)} sx={inputSx}>
                    {VERIFICATION_OPTIONS.map((v) => (
                      <MenuItem key={v.value} value={v.value}>{v.label}</MenuItem>
                    ))}
                  </TextField>
                </LabeledField>
                <LabeledField
                  label="Catatan publik (opsional)"
                  hint="Tampil untuk pelapor di halaman Lacak Laporan."
                >
                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    minRows={3}
                    value={publicNote}
                    onChange={(e) => setPublicNote(e.target.value)}
                    sx={inputSx}
                  />
                </LabeledField>
                <Button type="submit" variant="contained" disabled={busy} sx={{ ...primaryBtnSx, py: 1 }}>
                  {busy ? 'Menyimpan…' : 'Simpan perubahan'}
                </Button>
              </Stack>
            </Box>
          </SurfaceCard>

          <SurfaceCard title="Riwayat status">
            {!report.status_history || report.status_history.length === 0 ? (
              <Typography sx={{ fontSize: '0.78rem', color: C.meta }}>Belum ada pembaruan status.</Typography>
            ) : (
              <Stack spacing={0}>
                {report.status_history.map((h, i) => (
                  <Box
                    key={i}
                    sx={{ pl: 1.5, py: 1.1, borderLeft: `1px solid ${C.line}`, borderTop: i === 0 ? 'none' : `1px solid ${C.hairline}` }}
                  >
                    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 1, mb: 0.25 }}>
                      <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: C.ink }}>{h.status}</Typography>
                      <Typography sx={{ fontSize: '0.7rem', color: C.meta, whiteSpace: 'nowrap' }}>
                        {formatDate(h.timestamp_iso)}
                      </Typography>
                    </Stack>
                    <Typography sx={{ fontSize: '0.78rem', color: C.muted, lineHeight: 1.55 }}>
                      {h.note || 'Pembaruan status sistem.'}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </SurfaceCard>
        </Stack>
      </Box>
    </Box>
  );
}