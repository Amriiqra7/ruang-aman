'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import InputBase from '@mui/material/InputBase';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import { ArrowLeft, TickCircle, AttachCircle, Send2 } from 'iconsax-react';
import RuangAmanLogo from '@/components/common/RuangAmanLogo';
import QuickExitButton from '@/components/common/QuickExitButton';

const DEFAULT_MESSAGES = [
  {
    id: 'm1',
    sender: 'counselor',
    author: 'Petugas Pendamping',
    time: '09.42',
    text: 'Halo, kami sudah menerima laporanmu. Kamu tidak perlu membalas segera. Kami siap membantu saat kamu siap.',
  },
  {
    id: 'm2',
    sender: 'user',
    author: 'Kamu',
    time: '10.06',
    text: 'Terima kasih. Saya ingin memahami apa yang akan terjadi selanjutnya.',
    read: true,
  },
];

function ChatContent() {
  const searchParams = useSearchParams();
  const caseCodeParam = searchParams.get('case_code');

  const [caseCode, setCaseCode] = useState(caseCodeParam || 'RA-2508-K7M2');
  const [messages, setMessages] = useState(DEFAULT_MESSAGES);
  const [inputText, setInputText] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (caseCodeParam) {
      setCaseCode(caseCodeParam);
    }
  }, [caseCodeParam]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSendMessage = (e) => {
    e?.preventDefault();
    const text = inputText.trim();
    if (!text) return;

    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'user',
      author: 'Kamu',
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      text,
      read: false,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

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
              Hari ini
            </Box>

            {/* Messages List */}
            <Stack spacing={3}>
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';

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
                      {msg.author} · {msg.time}
                    </Typography>

                    {/* Message Bubble */}
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        bgcolor: isUser ? '#514B7D' : '#F5F3F7',
                        color: isUser ? '#FFFFFF' : '#252538',
                        fontSize: 13.5,
                        lineHeight: 1.6,
                        textAlign: 'left',
                        boxShadow: isUser ? '0 4px 14px rgba(81, 75, 125, 0.15)' : 'none',
                        wordBreak: 'break-word',
                      }}
                    >
                      {msg.text}
                    </Box>

                    {/* Read receipt for user messages */}
                    {isUser && (
                      <Typography sx={{ fontSize: 10.5, color: '#85818C', mt: 0.5, textAlign: 'right' }}>
                        Dibaca <span style={{ color: '#514B7D', fontWeight: 700 }}>✓✓</span>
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
                sx={{
                  color: '#85818C',
                  p: 1,
                  '&:hover': { bgcolor: '#F5F3F7' },
                }}
                aria-label="Lampirkan berkas"
              >
                <AttachCircle size={20} variant="Linear" />
              </IconButton>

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
                disabled={!inputText.trim()}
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
                <Send2 size={18} variant="Bold" />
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
