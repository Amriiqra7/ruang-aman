'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import { Send2, TickCircle, DocumentDownload } from 'iconsax-react';
import { chatService, formatDate } from '@/services/services';
import { withToast } from '@/services/toastAction';
import { C, EmptyState, SurfaceCard, inputSx } from './PortalUI';

// Chat lives on its own page: it polls, so keeping it inside the case detail
// rebuilt the whole record every eight seconds and pushed the page around.
export default function KasusChat({ caseCode }) {
  const [messages, setMessages] = useState(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  const load = useCallback(() => {
    chatService
      .messages({ case_code: caseCode })
      .then((data) => setMessages(Array.isArray(data) ? data : data?.messages || data?.data || []))
      .catch(() => setMessages((prev) => prev || []));
  }, [caseCode]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, [load]);

  // New messages land at the bottom; scroll only that far so reading history
  // is never interrupted.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages?.length]);

  const send = async (e) => {
    e?.preventDefault();
    const body = input.trim();
    if (!body || busy) return;
    setBusy(true);
    setInput('');
    const { ok } = await withToast(
      chatService.send({
        case_code: caseCode,
        sender_role: 'satgas',
        sender_alias: 'Petugas Pendamping',
        message: body,
      }),
      { loading: 'Mengirim pesan…', success: 'Pesan terkirim.' }
    );
    setBusy(false);
    if (!ok) {
      setInput(body);
      return;
    }
    load();
  };

  return (
    <SurfaceCard title="Obrolan dengan pelapor" noPadding sx={{ display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flex: 1, px: 2.5, py: 2, minHeight: 380, maxHeight: '62vh', overflowY: 'auto' }}>
        {messages === null ? (
          <Typography sx={{ fontSize: '0.8rem', color: C.meta, textAlign: 'center', py: 3 }}>
            Memuat pesan…
          </Typography>
        ) : messages.length === 0 ? (
          <EmptyState
            title="Belum ada pesan"
            description="Pesan pertama membuka ruang obrolan dengan pelapor. Balasan yang ramah dan tanpa menghakimi membantu pelapor merasa aman."
          />
        ) : (
          <Stack spacing={1.75}>
            {messages.map((m) => {
              const mine = m.sender_role === 'satgas';
              return (
                <Box
                  key={m.id}
                  sx={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: { xs: '92%', sm: '78%' } }}
                >
                  <Typography
                    sx={{ fontSize: '0.68rem', color: C.meta, mb: 0.35, textAlign: mine ? 'right' : 'left' }}
                  >
                    {m.sender_alias || (mine ? 'Petugas Satgas' : 'Pelapor')} · {formatDate(m.created_at_iso)}
                  </Typography>
                  <Box
                    sx={{
                      px: 1.75,
                      py: 1.1,
                      borderRadius: mine ? '10px 10px 2px 10px' : '10px 10px 10px 2px',
                      bgcolor: mine ? C.plum : C.subtle,
                      color: mine ? '#FFFFFF' : C.ink,
                      fontSize: '0.85rem',
                      lineHeight: 1.6,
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
                      whether the reporter has opened the reply. */}
                  {mine && (
                    <Stack
                      direction="row"
                      spacing={0.5}
                      sx={{ mt: 0.4, alignItems: 'center', justifyContent: 'flex-end' }}
                    >
                      <TickCircle
                        size={13}
                        variant={m.is_read ? 'Bold' : 'Linear'}
                        color={m.is_read ? C.plum : C.meta}
                      />
                      <Typography sx={{ fontSize: '0.66rem', color: C.meta }}>
                        {m.is_read ? 'Dibaca' : 'Terkirim'}
                      </Typography>
                    </Stack>
                  )}
                </Box>
              );
            })}
            <Box ref={endRef} />
          </Stack>
        )}
      </Box>

      <Stack
        direction="row"
        spacing={0.75}
        sx={{ px: 2.5, py: 1.25, borderTop: `1px solid ${C.hairline}`, overflowX: 'auto', flexShrink: 0 }}
      >
        {[
          'Kami sudah menerima laporanmu. Kami siap mendampingi saat kamu siap.',
          'Sesi konseling aman dapat dijadwalkan secara daring atau luring.',
          'Kamu dapat menambahkan informasi atau bukti kapan pun terasa aman.',
        ].map((tpl, i) => (
          <Button
            key={tpl}
            size="small"
            onClick={() => setInput(tpl)}
            sx={{
              flexShrink: 0,
              py: 0.5,
              px: 1.25,
              fontSize: '0.72rem',
              fontWeight: 600,
              textTransform: 'none',
              color: C.muted,
              bgcolor: C.surface,
              border: `1px solid ${C.line}`,
              borderRadius: '6px',
              '&:hover': { bgcolor: C.subtle },
            }}
          >
            {i === 0 ? 'Kami siap mendampingi' : i === 1 ? 'Jadwal konseling' : 'Tambah bukti kapan pun'}
          </Button>
        ))}
      </Stack>

      <Box
        component="form"
        onSubmit={send}
        sx={{ px: 2.5, py: 1.5, borderTop: `1px solid ${C.hairline}`, display: 'flex', gap: 1, flexShrink: 0 }}
      >
        <TextField
          fullWidth
          size="small"
          multiline
          maxRows={4}
          placeholder="Tulis pesan untuk pelapor"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          slotProps={{ input: { 'aria-label': 'Pesan untuk pelapor' } }}
          sx={inputSx}
        />
        <IconButton
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="Kirim pesan"
          sx={{
            bgcolor: C.plum,
            color: '#FFFFFF',
            borderRadius: '6px',
            flexShrink: 0,
            alignSelf: 'flex-end',
            '&:hover': { bgcolor: '#403B66' },
            '&.Mui-disabled': { bgcolor: C.subtle, color: C.meta },
          }}
        >
          <Send2 size={17} variant="Bold" color="currentColor" />
        </IconButton>
      </Box>
    </SurfaceCard>
  );
}
