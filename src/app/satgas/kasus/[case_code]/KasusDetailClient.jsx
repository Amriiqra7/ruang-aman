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
import Skeleton from '@mui/material/Skeleton';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import {
  ArrowLeft,
  Copy,
  TickCircle,
  DocumentDownload,
  Send2,
  Eye,
  CloseCircle,
  ExportCurve,
} from 'iconsax-react';
import ArrowIcon from '@/components/common/ArrowIcon';
import { chatService, formatDate, satgasService } from '@/services/services';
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

const STATUSES = ['Diterima', 'Ditinjau', 'Dalam Pendampingan', 'Selesai'];
const VERIFICATION_OPTIONS = [
  { value: 'verified', label: 'Terverifikasi (bukti valid)' },
  { value: 'need_evidence', label: 'Perlu bukti tambahan' },
  { value: 'unverified', label: 'Belum diverifikasi' },
];

const isImage = (f) => {
  if (!f) return false;
  const mime = (f.mime_type || '').toLowerCase();
  const name = (f.file_name || '').toLowerCase();
  const url = (f.file_url || f.download_url || f.url || '').toLowerCase();
  return (
    mime.startsWith('image/') ||
    ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'].some((ext) => name.endsWith(ext)) ||
    url.includes('/image/upload/')
  );
};

const isPdf = (f) => {
  if (!f) return false;
  const mime = (f.mime_type || '').toLowerCase();
  const name = (f.file_name || '').toLowerCase();
  return mime.includes('pdf') || name.endsWith('.pdf');
};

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

function PanelLabel({ children, aside }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between', mb: 1.5 }}>
      <Typography sx={{ fontSize: '0.82rem', fontWeight: 600, color: C.ink }}>{children}</Typography>
      {aside && <Typography sx={{ fontSize: '0.72rem', color: C.meta }}>{aside}</Typography>}
    </Stack>
  );
}

export default function KasusDetailClient({ initialCaseCode }) {
  const params = useParams();
  const caseCode = initialCaseCode || decodeURIComponent(params?.case_code || '');

  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);

  const [status, setStatus] = useState('Diterima');
  const [verification, setVerification] = useState('verified');
  const [publicNote, setPublicNote] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [verificationFlag, setVerificationFlag] = useState(true);
  const [busy, setBusy] = useState(false);

  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);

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

  const loadChat = useCallback(() => {
    chatService
      .messages({ case_code: caseCode })
      .then((data) => setMessages(Array.isArray(data) ? data : data?.messages || data?.data || []))
      .catch(() => {});
  }, [caseCode]);

  useEffect(() => {
    loadChat();
    const interval = setInterval(loadChat, 8000);
    return () => clearInterval(interval);
  }, [loadChat]);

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

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    const body = chatInput.trim();
    if (!body || chatBusy) return;
    setChatBusy(true);
    setChatInput('');
    const { ok } = await withToast(
      chatService.send({
        case_code: caseCode,
        sender_role: 'satgas',
        sender_alias: 'Petugas Pendamping',
        message: body,
      }),
      { loading: 'Mengirim pesan…', success: 'Pesan terkirim.' }
    );
    setChatBusy(false);
    if (!ok) {
      setChatInput(body);
      return;
    }
    loadChat();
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

          <SurfaceCard
            title="Bukti lampiran"
            noPadding
            action={
              <Typography sx={{ fontSize: '0.72rem', color: C.meta }}>
                {report.evidence_files?.length || 0} berkas
              </Typography>
            }
          >
            {!report.evidence_files || report.evidence_files.length === 0 ? (
              <Typography sx={{ fontSize: '0.82rem', color: C.meta, px: 2.5, py: 2.5 }}>
                Pelapor tidak melampirkan berkas pada formulir awal.
              </Typography>
            ) : (
              report.evidence_files.map((file, idx) => {
                const fileUrl = fileUrlOf(file);
                return (
                  <Stack
                    key={file.id || file.file_id || idx}
                    direction="row"
                    spacing={1.5}
                    sx={{
                      alignItems: 'center',
                      px: 2.5,
                      py: 1.5,
                      borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                      '&:hover': { bgcolor: C.subtle },
                    }}
                  >
                    {isImage(file) && fileUrl ? (
                      <Box
                        component="img"
                        src={fileUrl}
                        alt={file.file_name}
                        onClick={() => setPreviewFile(file)}
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '4px',
                          objectFit: 'cover',
                          border: `1px solid ${C.line}`,
                          flexShrink: 0,
                          cursor: 'pointer',
                        }}
                      />
                    ) : (
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '4px',
                          bgcolor: C.subtle,
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <DocumentDownload size={17} variant="Linear" color={C.plum} />
                      </Box>
                    )}

                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography
                        onClick={() => setPreviewFile(file)}
                        noWrap
                        sx={{
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: C.ink,
                          cursor: 'pointer',
                          '&:hover': { color: C.plum },
                        }}
                      >
                        {file.file_name}
                      </Typography>
                      <Typography noWrap sx={{ fontSize: '0.72rem', color: C.meta, mt: 0.25 }}>
                        {file.file_size ? `${(file.file_size / 1024).toFixed(1)} KB · ` : ''}
                        {file.mime_type || 'Berkas'} · {formatDate(file.uploaded_at_iso)}
                      </Typography>
                    </Box>

                    <Button
                      size="small"
                      onClick={() => setPreviewFile(file)}
                      startIcon={<Eye size={14} variant="Linear" />}
                      sx={{
                        flexShrink: 0,
                        color: C.muted,
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        textTransform: 'none',
                        px: 1,
                        display: { xs: 'none', sm: 'inline-flex' },
                        '&:hover': { bgcolor: C.plumSoft, color: C.plum },
                      }}
                    >
                      Pratinjau
                    </Button>

                    {fileUrl && (
                      <Tooltip title="Buka di tab baru">
                        <IconButton
                          component="a"
                          href={fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          size="small"
                          aria-label="Buka berkas di tab baru"
                          sx={{ color: C.meta, flexShrink: 0 }}
                        >
                          <ExportCurve size={15} variant="Linear" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Stack>
                );
              })
            )}
          </SurfaceCard>

          <SurfaceCard title="Komunikasi & catatan penanganan" noPadding>
            <Box
              sx={{
                p: 2.5,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                maxHeight: 420,
                overflowY: 'auto',
              }}
            >
              <Typography sx={{ fontSize: '0.72rem', color: C.meta, textAlign: 'center' }}>
                Ruang obrolan terenkripsi untuk kasus {report.case_code}
              </Typography>

              {messages.length === 0 && (
                <Typography sx={{ fontSize: '0.8rem', color: C.meta, textAlign: 'center', py: 3 }}>
                  Belum ada pesan. Mulai percakapan dari kolom di bawah.
                </Typography>
              )}

              {messages.map((m) => {
                const isSatgas = m.sender_role === 'satgas';
                return (
                  <Box key={m.id} sx={{ alignSelf: isSatgas ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                    <Typography
                      sx={{
                        fontSize: '0.68rem',
                        color: C.meta,
                        mb: 0.25,
                        textAlign: isSatgas ? 'right' : 'left',
                      }}
                    >
                      {m.sender_alias || (isSatgas ? 'Petugas Satgas' : 'Pelapor')} ·{' '}
                      {formatDate(m.created_at_iso)}
                    </Typography>
                    <Box
                      sx={{
                        px: 1.5,
                        py: 1,
                        borderRadius: isSatgas ? '8px 8px 2px 8px' : '8px 8px 8px 2px',
                        bgcolor: isSatgas ? C.plum : C.subtle,
                        color: isSatgas ? '#FFFFFF' : C.ink,
                        fontSize: '0.84rem',
                        lineHeight: 1.55,
                      }}
                    >
                      {m.attachment_url &&
                        (m.attachment_mime_type?.startsWith('image/') ? (
                          <Box
                            component="img"
                            src={m.attachment_url}
                            alt={m.attachment_name || 'Lampiran'}
                            sx={{ display: 'block', maxWidth: 240, width: '100%', borderRadius: '6px', mb: m.message ? 1 : 0 }}
                          />
                        ) : (
                          <Box
                            component="a"
                            href={m.attachment_url}
                            target="_blank"
                            rel="noreferrer"
                            sx={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 0.75,
                              color: 'inherit',
                              fontWeight: 600,
                              textDecoration: 'underline',
                              mb: m.message ? 0.75 : 0,
                            }}
                          >
                            <DocumentDownload size={14} variant="Linear" />
                            {m.attachment_name || 'Lampiran'}
                          </Box>
                        ))}
                      {m.message}
                    </Box>

                    {/* The GET marks incoming messages read, so this reflects
                        whether the reporter has opened our reply yet. */}
                    {isSatgas && (
                      <Typography
                        sx={{ fontSize: '0.66rem', color: C.meta, mt: 0.25, textAlign: 'right' }}
                      >
                        {m.is_read ? (
                          <>
                            Dibaca{' '}
                            <Box component="span" sx={{ color: C.plum, fontWeight: 700 }}>
                              ✓✓
                            </Box>
                          </>
                        ) : (
                          <>
                            Terkirim <Box component="span" sx={{ fontWeight: 700 }}>✓</Box>
                          </>
                        )}
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </Box>

            <Stack
              direction="row"
              spacing={0.75}
              sx={{
                px: 2.5,
                py: 1.25,
                borderTop: `1px solid ${C.hairline}`,
                overflowX: 'auto',
                flexShrink: 0,
              }}
            >
              <Button
                size="small"
                onClick={() =>
                  setChatInput('Kami sudah menerima laporanmu. Kami siap mendampingi saat kamu siap.')
                }
                sx={{ ...secondaryBtnSx, flexShrink: 0, py: 0.5, px: 1.25, fontSize: '0.72rem' }}
              >
                Kami siap mendampingi
              </Button>
              <Button
                size="small"
                onClick={() =>
                  setChatInput('Sesi konseling aman dapat dijadwalkan secara daring atau luring.')
                }
                sx={{ ...secondaryBtnSx, flexShrink: 0, py: 0.5, px: 1.25, fontSize: '0.72rem' }}
              >
                Jadwal konseling
              </Button>
            </Stack>

            <Box
              component="form"
              onSubmit={handleSendMessage}
              sx={{
                px: 2.5,
                py: 1.5,
                borderTop: `1px solid ${C.hairline}`,
                display: 'flex',
                gap: 1,
                flexShrink: 0,
              }}
            >
              <TextField
                fullWidth
                size="small"
                placeholder="Tulis pesan untuk pelapor"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                slotProps={{ input: { 'aria-label': 'Pesan untuk pelapor' } }}
                sx={inputSx}
              />
              <IconButton
                type="submit"
                disabled={chatBusy || !chatInput.trim()}
                aria-label="Kirim pesan"
                sx={{
                  bgcolor: C.plum,
                  color: '#FFFFFF',
                  borderRadius: '6px',
                  flexShrink: 0,
                  '&:hover': { bgcolor: '#403B66' },
                  '&.Mui-disabled': { bgcolor: C.subtle, color: C.meta },
                }}
              >
                <Send2 size={17} variant="Bold" color="currentColor" />
              </IconButton>
            </Box>

            <Box sx={{ borderTop: `1px solid ${C.line}`, p: 2.5 }}>
              <PanelLabel aside={`${report.internal_notes?.length || 0} catatan`}>
                Catatan internal
              </PanelLabel>
              <Typography sx={{ fontSize: '0.72rem', color: C.meta, mb: 1.5 }}>
                Hanya dibaca oleh tim Satgas dan Admin.
              </Typography>

              <Box component="form" onSubmit={handleAddInternalNote}>
                <Stack spacing={1.25}>
                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    minRows={2}
                    required
                    placeholder="Hasil wawancara, rencana advokasi, atau catatan penanganan"
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    sx={inputSx}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={verificationFlag}
                        onChange={(e) => setVerificationFlag(e.target.checked)}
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
                    variant="outlined"
                    disabled={busy || !internalNote.trim()}
                    sx={{ ...secondaryBtnSx, alignSelf: 'flex-start' }}
                  >
                    {busy ? 'Menyimpan…' : 'Tambah catatan'}
                  </Button>
                </Stack>
              </Box>

              {report.internal_notes && report.internal_notes.length > 0 && (
                <Stack spacing={0} sx={{ mt: 2 }}>
                  {report.internal_notes.map((n, idx) => (
                    <Box
                      key={n.id}
                      sx={{
                        pl: 1.75,
                        py: 1.25,
                        borderLeft: `1px solid ${C.line}`,
                        borderTop: idx === 0 ? 'none' : `1px solid ${C.hairline}`,
                      }}
                    >
                      <Stack
                        direction="row"
                        sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 1 }}
                      >
                        <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: C.ink }}>
                          {n.author || 'Petugas Satgas'}
                        </Typography>
                        <Typography sx={{ fontSize: '0.7rem', color: C.meta }}>
                          {formatDate(n.created_at_iso)}
                        </Typography>
                      </Stack>
                      <Typography sx={{ fontSize: '0.8rem', color: C.muted, lineHeight: 1.6, mt: 0.25 }}>
                        {n.note}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              )}
            </Box>
          </SurfaceCard>
        </Stack>

        <Stack
          spacing={3}
          sx={{ position: { lg: 'sticky' }, top: 24, minWidth: 0 }}
        >
          <SurfaceCard title="Kontrol status">
            <Box component="form" onSubmit={handleUpdateStatus}>
              <Stack spacing={1.75}>
                <LabeledField label="Status kasus">
                  <TextField
                    select
                    fullWidth
                    size="small"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    sx={inputSx}
                  >
                    {STATUSES.map((s) => (
                      <MenuItem key={s} value={s}>
                        {s}
                      </MenuItem>
                    ))}
                  </TextField>
                </LabeledField>

                <LabeledField label="Verifikasi bukti">
                  <TextField
                    select
                    fullWidth
                    size="small"
                    value={verification}
                    onChange={(e) => setVerification(e.target.value)}
                    sx={inputSx}
                  >
                    {VERIFICATION_OPTIONS.map((v) => (
                      <MenuItem key={v.value} value={v.value}>
                        {v.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </LabeledField>

                <LabeledField label="Catatan publik (opsional)">
                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    minRows={3}
                    placeholder="Tampil untuk pelapor di halaman Lacak Laporan."
                    value={publicNote}
                    onChange={(e) => setPublicNote(e.target.value)}
                    sx={inputSx}
                  />
                </LabeledField>

                <Button
                  type="submit"
                  variant="contained"
                  disabled={busy}
                  sx={{ ...primaryBtnSx, py: 1 }}
                >
                  {busy ? 'Menyimpan…' : 'Simpan perubahan'}
                </Button>
              </Stack>
            </Box>

            <Box sx={{ mt: 2.5, pt: 2, borderTop: `1px solid ${C.hairline}` }}>
              <PanelLabel aside={`${report.status_history?.length || 0} catatan`}>
                Riwayat status
              </PanelLabel>
              {!report.status_history || report.status_history.length === 0 ? (
                <Typography sx={{ fontSize: '0.78rem', color: C.meta }}>
                  Belum ada pembaruan status.
                </Typography>
              ) : (
                <Stack spacing={0}>
                  {report.status_history.map((h, i) => (
                    <Box
                      key={i}
                      sx={{
                        pl: 1.5,
                        py: 1,
                        borderLeft: `1px solid ${C.line}`,
                        borderTop: i === 0 ? 'none' : `1px solid ${C.hairline}`,
                      }}
                    >
                      <Stack
                        direction="row"
                        sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 1, mb: 0.25 }}
                      >
                        <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: C.ink }}>
                          {h.status}
                        </Typography>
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
            </Box>
          </SurfaceCard>

          <SurfaceCard title="Informasi pelapor">
            <Stack spacing={1.75}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <Typography sx={{ fontSize: '0.78rem', color: C.meta }}>Tipe pelapor</Typography>
                <Typography sx={{ fontSize: '0.8rem', color: C.ink, textAlign: 'right' }}>
                  {report.reporter_type === 'saksi' ? 'Saksi insiden' : 'Penyintas / korban'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <Typography sx={{ fontSize: '0.78rem', color: C.meta }}>Mode privasi</Typography>
                <Typography sx={{ fontSize: '0.8rem', color: C.ink, textAlign: 'right' }}>
                  {report.privacy_mode === 'anonim'
                    ? 'Anonim penuh'
                    : report.privacy_mode === 'anonim_terlindung'
                      ? 'Anonim terlindung'
                      : 'Teridentifikasi'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <Typography sx={{ fontSize: '0.78rem', color: C.meta }}>Kanal kontak aman</Typography>
                <Typography
                  sx={{ fontSize: '0.8rem', color: C.ink, textAlign: 'right', wordBreak: 'break-word' }}
                >
                  {report.contact_name ? `${report.contact_name}, ` : ''}
                  {report.contact_channel ||
                    (report.privacy_mode === 'anonim'
                      ? 'Tidak bersedia membuka kontak'
                      : 'Belum diisi')}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <Typography sx={{ fontSize: '0.78rem', color: C.meta }}>Tanggal laporan</Typography>
                <Typography sx={{ fontSize: '0.8rem', color: C.ink, textAlign: 'right' }}>
                  {formatDate(report.created_at_iso)}
                </Typography>
              </Box>
            </Stack>
          </SurfaceCard>
        </Stack>
      </Box>

      <Dialog
        open={Boolean(previewFile)}
        onClose={() => setPreviewFile(null)}
        maxWidth="md"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '8px', overflow: 'hidden' } } }}
      >
        {previewFile && (
          <>
            <DialogTitle
              sx={{
                p: 2,
                px: 2.5,
                borderBottom: `1px solid ${C.line}`,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontSize: '0.86rem', fontWeight: 600, color: C.ink }} noWrap>
                  {previewFile.file_name}
                </Typography>
                <Typography sx={{ fontSize: '0.72rem', color: C.meta }}>
                  {previewFile.file_size ? `${(previewFile.file_size / 1024).toFixed(1)} KB · ` : ''}
                  {previewFile.mime_type || 'Berkas'}
                </Typography>
              </Box>
              <IconButton
                onClick={() => setPreviewFile(null)}
                size="small"
                aria-label="Tutup pratinjau"
                sx={{ color: C.meta }}
              >
                <CloseCircle size={20} variant="Linear" />
              </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 2 }}>
              <Box
                sx={{
                  bgcolor: '#14131C',
                  borderRadius: '6px',
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 280,
                  maxHeight: '70vh',
                  overflow: 'auto',
                }}
              >
                {isImage(previewFile) && fileUrlOf(previewFile) ? (
                  <Box
                    component="img"
                    src={fileUrlOf(previewFile)}
                    alt={previewFile.file_name}
                    sx={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: '4px' }}
                  />
                ) : isPdf(previewFile) && fileUrlOf(previewFile) ? (
                  <Box
                    component="iframe"
                    src={fileUrlOf(previewFile)}
                    title={previewFile.file_name}
                    sx={{ width: '100%', height: '65vh', border: 'none', borderRadius: '4px', bgcolor: '#FFFFFF' }}
                  />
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

            <DialogActions
              sx={{
                p: 2,
                px: 2.5,
                borderTop: `1px solid ${C.line}`,
                justifyContent: 'space-between',
              }}
            >
              <Button onClick={() => setPreviewFile(null)} sx={secondaryBtnSx}>
                Tutup
              </Button>
              {fileUrlOf(previewFile) && (
                <Button
                  component="a"
                  href={fileUrlOf(previewFile)}
                  target="_blank"
                  rel="noreferrer"
                  variant="contained"
                  endIcon={<ArrowIcon width={12} height={12} />}
                  sx={primaryBtnSx}
                >
                  Buka di tab baru
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}