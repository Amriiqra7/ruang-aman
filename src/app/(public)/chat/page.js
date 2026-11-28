'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import InputBase from '@mui/material/InputBase';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { ArrowLeft, TickCircle, AttachCircle, Send2 } from 'iconsax-react';
import RuangAmanLogo from '@/components/common/RuangAmanLogo';
import QuickExitButton from '@/components/common/QuickExitButton';
import { useAuth } from '@/context/AuthContext';
import { chatService } from '@/services/services';

const fmtTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';

const fmtDay = (iso) => {
  if (!iso) return 'Hari ini';
  const d = new Date(iso);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Hari ini';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

const normalize = (data) => {
  const list = Array.isArray(data) ? data : data?.messages || data?.data || [];
  return list
    .map((m, i) => ({
      id: m.id || m.message_id || `m-${i}`,
      role: m.sender_role || 'pelapor',
      alias: m.sender_alias || (m.sender_role === 'satgas' ? 'Petugas Pendamping' : 'Kamu'),
      text: m.message ?? m.text ?? '',
      at: m.created_at_iso || m.created_at || null,
      isRead: Boolean(m.is_read),
      readAt: m.read_at_iso || null,
      attachment: m.attachment_url
        ? {
            url: m.attachment_url,
            name: m.attachment_name || 'Lampiran',
            mime: m.attachment_mime_type || '',
            size: m.attachment_size || 0,
          }
        : null,
    }))
    .sort((a, b) => String(a.at || '').localeCompare(String(b.at || '')));
};

function AccessGate({ defaultCode, onOpen }) {
  const [code, setCode] = useState(defaultCode || '');
  const [pin, setPin] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!code.trim() || !pin.trim()) return;
    onOpen(code.trim().toUpperCase(), pin.trim());
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#FAFAFC',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Box
        component="form"
        onSubmit={submit}
        sx={{
          width: '100%',
          maxWidth: 420,
          bgcolor: '#FFFFFF',
          border: '1px solid #E7E3EB',
          borderRadius: '16px',
          p: 3.5,
        }}
      >
        <Typography sx={{ fontSize: 18, fontWeight: 700, color: '#252538', mb: 0.5 }}>
          Buka pesan kasus
        </Typography>
        <Typography sx={{ fontSize: 12.5, color: '#626477', lineHeight: 1.55, mb: 2.5 }}>
          Masukkan kode laporan dan PIN yang kamu terima saat melapor. PIN hanya disimpan di tab ini.
        </Typography>

        <Stack spacing={1.5}>
          <InputBase
            placeholder="Kode laporan (RA-XXXX-XXXX)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoFocus={!defaultCode}
            sx={{
              border: '1px solid #E7E3EB',
              borderRadius: '10px',
              px: 1.75,
              py: 1,
              fontSize: 13.5,
              '&:focus-within': { borderColor: '#514B7D' },
            }}
          />
          <InputBase
            type="password"
            placeholder="PIN laporan"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            sx={{
              border: '1px solid #E7E3EB',
              borderRadius: '10px',
              px: 1.75,
              py: 1,
              fontSize: 13.5,
              '&:focus-within': { borderColor: '#514B7D' },
            }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={!code.trim() || !pin.trim()}
            sx={{
              bgcolor: '#514B7D',
              color: '#FFFFFF',
              borderRadius: '100px',
              py: 1.2,
              textTransform: 'none',
              fontWeight: 700,
              '&:hover': { bgcolor: '#3E3960' },
            }}
          >
            Buka percakapan
          </Button>
        </Stack>
      </Box>
      <QuickExitButton />
    </Box>
  );
}

function ChatContent() {
  const searchParams = useSearchParams();
  // A missing report code used to arrive as the literal string "undefined"
  // from a broken link; treat it as absent so no request is fired.
  const rawCaseCode = searchParams.get('case_code') || '';
  const caseCodeParam = rawCaseCode === 'undefined' ? '' : rawCaseCode;
  const { user, ready, token } = useAuth();

  const [caseCode, setCaseCode] = useState(caseCodeParam);
  const [pin, setPin] = useState('');
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const endRef = useRef(null);
  const fileRef = useRef(null);

  // Anonymous visitors need code + PIN; a signed-in reporter uses the JWT.
  const canLoad = Boolean(caseCode && (token || pin));

  useEffect(() => {
    if (caseCodeParam) setCaseCode(caseCodeParam);
  }, [caseCodeParam]);

  const load = useCallback(
    async (silent = false) => {
      if (!canLoad) return;
      if (!silent) setLoading(true);
      try {
        const data = await chatService.messages({
          case_code: caseCode,
          pin: token ? undefined : pin,
          limit: 100,
        });
        setMessages(normalize(data));
        setError('');
      } catch (err) {
        setError(
          err?.status === 401
            ? 'Kode laporan atau PIN tidak cocok. Periksa kembali tanpa terburu-buru.'
            : err?.message || 'Percakapan belum dapat dimuat.'
        );
      } finally {
        setLoading(false);
      }
    },
    [canLoad, caseCode, pin, token]
  );

  useEffect(() => {
    load();
  }, [load]);

  // Live updates over SSE; the 8s poll stays as a fallback for browsers or
  // proxies that drop the stream.
  useEffect(() => {
    if (!canLoad || typeof window === 'undefined' || !window.EventSource) return;
    const url = chatService.streamUrl({ case_code: caseCode, pin: token ? undefined : pin });
    const es = new EventSource(url);
    es.addEventListener('message', () => load(true));
    es.onerror = () => es.close();
    return () => es.close();
  }, [canLoad, caseCode, pin, token, load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const sendMessage = async (text, attachment) => {
    const body = text.trim();
    if ((!body && !attachment) || sending) return false;
    setSending(true);
    setError('');
    try {
      await chatService.send({
        case_code: caseCode,
        ...(token ? {} : { pin }),
        sender_role: 'pelapor',
        sender_alias: user?.display_name || user?.username || 'Kamu',
        message: body,
        ...(attachment ? { attachment } : {}),
      });
      setInputText('');
      await load(true);
      return true;
    } catch (err) {
      setError(err?.message || 'Pesan belum terkirim. Coba lagi.');
      return false;
    } finally {
      setSending(false);
    }
  };

  const handleSendMessage = (e) => {
    e?.preventDefault();
    sendMessage(inputText);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // The backend uploads the file to Cloudinary (or /uploads) and returns
  // attachment_url metadata, so the file rides along with the message.
  const handleAttach = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || uploading || sending) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran lampiran maksimal 10 MB.');
      return;
    }
    setUploading(true);
    setError('');
    await sendMessage(inputText || '', file);
    setUploading(false);
  };

  if (!ready) {
    return (
      <Box sx={{ height: '100vh', bgcolor: '#FAFAFC', display: 'grid', placeItems: 'center' }}>
        <CircularProgress size={24} sx={{ color: '#514B7D' }} />
      </Box>
    );
  }

  if (!canLoad) {
    return (
      <AccessGate
        defaultCode={caseCode}
        onOpen={(code, enteredPin) => {
          setCaseCode(code);
          setPin(enteredPin);
        }}
      />
    );
  }

  const lastAt = messages[messages.length - 1]?.at;

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#FAFAFC', overflow: 'hidden' }}>
      {/* 1. TOP NAVBAR (Figma Node 21:3138) */}
      <Box
        component="header"
        sx={{
          height: 72,
          minHeight: 72,
          bgcolor: '#FFFFFF',
          borderBottom: '1px solid #E7E3EB',
          px: { xs: 2, md: 4 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 10,
        }}
      >
        <RuangAmanLogo size={28} />

        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Chip
            icon={<TickCircle size={12} variant="Bold" />}
            label="Dalam Pendampingan"
            size="small"
            sx={{
              bgcolor: '#E1EEE7',
              color: '#305F4E',
              fontWeight: 700,
              fontSize: 11,
              height: 24,
              '& .MuiChip-icon': { color: '#305F4E', ml: '6px', mr: '-4px' },
            }}
          />
          <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: '#252538' }}>
            {caseCode}
          </Typography>
        </Stack>
      </Box>

      {/* 2. MAIN BODY: TWO COLUMN LAYOUT (Figma Node 21:3154) */}
      <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* LEFT SIDEBAR (Figma Node 21:3155 - width 295px) */}
        <Box
          sx={{
            width: { xs: 240, md: 295 },
            flexShrink: 0,
            bgcolor: '#FAFAFC',
            borderRight: '1px solid #E7E3EB',
            p: 3,
            display: { xs: 'none', sm: 'flex' },
            flexDirection: 'column',
            overflowY: 'auto',
          }}
        >
          {/* Back to report link */}
          <Box sx={{ mb: 3.5 }}>
            <Button
              component={Link}
              href={`/lacak?case_code=${encodeURIComponent(caseCode)}`}
              startIcon={<ArrowLeft size={16} variant="Linear" />}
              sx={{
                color: '#514B7D',
                fontSize: 13,
                fontWeight: 600,
                textTransform: 'none',
                p: 0,
                minWidth: 'auto',
                '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
              }}
            >
              Kembali ke laporan
            </Button>
          </Box>

          {/* Active case info */}
          <Box sx={{ mb: 3 }}>
            <Typography sx={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: '#85818C', mb: 0.5 }}>
              LAPORAN AKTIF
            </Typography>
            <Typography sx={{ fontSize: 16, fontWeight: 700, color: '#252538', mb: 1 }}>
              {caseCode}
            </Typography>
            <Chip
              icon={<TickCircle size={12} variant="Bold" />}
              label="Dalam Pendampingan"
              size="small"
              sx={{
                bgcolor: '#E1EEE7',
                color: '#305F4E',
                fontWeight: 700,
                fontSize: 11,
                height: 24,
                '& .MuiChip-icon': { color: '#305F4E', ml: '6px', mr: '-4px' },
              }}
            />
          </Box>

          {/* Case Message Privacy Card */}
          <Box
            sx={{
              p: 2.5,
              borderRadius: '16px',
              bgcolor: '#F0EDF5',
              border: '1px solid #E7E3EB',
            }}
          >
            <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: '#252538', mb: 0.75 }}>
              Pesan kasus
            </Typography>
            <Typography sx={{ fontSize: 12, color: '#626477', lineHeight: 1.55 }}>
              Hanya akunmu dan petugas yang ditugaskan yang dapat mengakses percakapan ini.
            </Typography>
          </Box>
        </Box>

        {/* RIGHT MAIN CHAT AREA (Figma Node 21:3187) */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: '#FFFFFF', overflow: 'hidden' }}>

          {/* Top Counselor Status Header Bar */}
          <Box
            sx={{
              height: 72,
              minHeight: 72,
              borderBottom: '1px solid #E7E3EB',
              px: { xs: 2, md: 3.5 },
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                bgcolor: '#E1EEE7',
                color: '#305F4E',
                fontWeight: 800,
                fontSize: 13.5,
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              PA
            </Box>
            <Box>
              <Typography sx={{ fontSize: 14.5, fontWeight: 700, color: '#252538', lineHeight: 1.2 }}>
                Petugas Pendamping
              </Typography>
              <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', mt: 0.25 }}>
                <Typography sx={{ fontSize: 11.5, color: '#626477' }}>
                  Biasanya merespons dalam 1 hari kerja
                </Typography>
              </Stack>
            </Box>
          </Box>

          {/* Messages Scrollable Feed */}
          <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: 2, md: 3.5 }, display: 'flex', flexDirection: 'column' }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: '12px', fontSize: 12.5 }}>
                {error}
              </Alert>
            )}

            {/* Date Pill Badge */}
            <Box
              sx={{
                mx: 'auto',
                mb: 3,
                px: 2,
                py: 0.35,
                borderRadius: '100px',
                bgcolor: '#F0EDF5',
                color: '#85818C',
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              {fmtDay(lastAt)}
            </Box>

            {loading && messages.length === 0 && (
              <Stack sx={{ alignItems: 'center', py: 4 }}>
                <CircularProgress size={22} sx={{ color: '#514B7D' }} />
              </Stack>
            )}

            {!loading && messages.length === 0 && !error && (
              <Typography sx={{ fontSize: 12.5, color: '#85818C', textAlign: 'center', py: 4 }}>
                Belum ada pesan. Kamu bisa mulai kapan pun kamu siap.
              </Typography>
            )}

            {/* Messages List */}
            <Stack spacing={3}>
              {messages.map((msg) => {
                const isUser = msg.role !== 'satgas';

                return (
                  <Box
                    key={msg.id}
                    sx={{
                      alignSelf: isUser ? 'flex-end' : 'flex-start',
                      maxWidth: { xs: '88%', md: 620 },
                      textAlign: isUser ? 'right' : 'left',
                    }}
                  >
                    {/* Author & Time Meta */}
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: '#85818C',
                        mb: 0.5,
                        textAlign: isUser ? 'right' : 'left',
                      }}
                    >
                      {msg.alias} · {fmtTime(msg.at)}
                    </Typography>

                    {/* Message Bubble */}
                    <Box
                      sx={{
                        p: msg.attachment && !msg.text ? 1 : 2,
                        borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        bgcolor: isUser ? '#514B7D' : '#F5F3F7',
                        color: isUser ? '#FFFFFF' : '#252538',
                        fontSize: 13.5,
                        lineHeight: 1.6,
                        textAlign: 'left',
                        boxShadow: isUser ? '0 4px 14px rgba(81, 75, 125, 0.15)' : 'none',
                        wordBreak: 'break-word',
                        whiteSpace: 'pre-line',
                      }}
                    >
                      {msg.attachment?.mime?.startsWith('image/') ? (
                        <Box
                          component="a"
                          href={msg.attachment.url}
                          target="_blank"
                          rel="noreferrer"
                          sx={{ display: 'block' }}
                        >
                          <Box
                            component="img"
                            src={msg.attachment.url}
                            alt={msg.attachment.name}
                            sx={{
                              display: 'block',
                              maxWidth: 260,
                              width: '100%',
                              borderRadius: '12px',
                              mb: msg.text ? 1.25 : 0,
                            }}
                          />
                        </Box>
                      ) : msg.attachment ? (
                        <Box
                          component="a"
                          href={msg.attachment.url}
                          target="_blank"
                          rel="noreferrer"
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            color: isUser ? '#FFFFFF' : '#514B7D',
                            textDecoration: 'none',
                            fontWeight: 600,
                            fontSize: 12.5,
                            mb: msg.text ? 1 : 0,
                            '&:hover': { textDecoration: 'underline' },
                          }}
                        >
                          <AttachCircle size={16} variant="Linear" />
                          {msg.attachment.name}
                        </Box>
                      ) : null}
                      {msg.text}
                    </Box>

                    {/* Receipt reflects the server's is_read, not a guess. */}
                    {isUser && (
                      <Typography sx={{ fontSize: 10.5, color: '#85818C', mt: 0.5, textAlign: 'right' }}>
                        {msg.isRead ? (
                          <>
                            Dibaca <span style={{ color: '#514B7D', fontWeight: 700 }}>✓✓</span>
                          </>
                        ) : (
                          <>
                            Terkirim <span style={{ fontWeight: 700 }}>✓</span>
                          </>
                        )}
                      </Typography>
                    )}
                  </Box>
                );
              })}
              <div ref={endRef} />
            </Stack>
          </Box>

          {/* Bottom Chat Input Bar (Figma Node 21:3187) */}
          <Box
            component="form"
            onSubmit={handleSendMessage}
            sx={{
              borderTop: '1px solid #E7E3EB',
              bgcolor: '#FFFFFF',
              px: { xs: 2, md: 3.5 },
              py: 2,
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              {/* Attachment Paperclip button */}
              <IconButton
                size="small"
                onClick={() => fileRef.current?.click()}
                disabled={uploading || sending}
                sx={{
                  color: '#85818C',
                  p: 1,
                  '&:hover': { bgcolor: '#F5F3F7' },
                }}
                aria-label="Lampirkan berkas"
              >
                {uploading ? <CircularProgress size={18} sx={{ color: '#514B7D' }} /> : <AttachCircle size={20} variant="Linear" />}
              </IconButton>
              <Box
                component="input"
                ref={fileRef}
                type="file"
                hidden
                accept="image/jpeg,image/png,image/webp,application/pdf,audio/mpeg,audio/mp4,audio/wav,video/mp4,video/webm"
                onChange={handleAttach}
              />

              {/* Text Input */}
              <Box
                sx={{
                  flex: 1,
                  border: '1px solid #E7E3EB',
                  borderRadius: '12px',
                  bgcolor: '#FFFFFF',
                  px: 2,
                  py: 0.75,
                  display: 'flex',
                  alignItems: 'center',
                  '&:focus-within': { borderColor: '#514B7D' },
                }}
              >
                <InputBase
                  fullWidth
                  placeholder="Tulis pesan saat kamu siap..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  sx={{ fontSize: 13.5, color: '#252538' }}
                />
              </Box>

              {/* Send Paper-plane button */}
              <IconButton
                onClick={handleSendMessage}
                disabled={!inputText.trim() || sending}
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '12px',
                  bgcolor: inputText.trim() ? '#514B7D' : '#F0EDF5',
                  color: inputText.trim() ? '#FFFFFF' : '#85818C',
                  transition: 'all 0.2s',
                  '&:hover': {
                    bgcolor: inputText.trim() ? '#3E3960' : '#F0EDF5',
                  },
                }}
                aria-label="Kirim pesan"
              >
                <Send2 size={18} variant="Bold" color="currentColor" />
              </IconButton>
            </Stack>

            {/* Helper privacy hint below input */}
            <Typography sx={{ fontSize: 11, color: '#85818C', textAlign: 'center', mt: 1 }}>
              Hindari membagikan informasi pribadi yang tidak diperlukan.
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Floating QuickExit Button in bottom right */}
      <QuickExitButton />
    </Box>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<Box sx={{ height: '100vh', bgcolor: '#FAFAFC' }} />}>
      <ChatContent />
    </Suspense>
  );
}
