'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import ArrowIcon from '@/components/common/ArrowIcon';

export default function ReportMockup() {
  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        maxWidth: 500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: { xs: 'center', md: 'flex-end' },
        ml: { xs: 0, md: 'auto' },
        mt: { xs: 2, md: '-16px' },
        mb: { xs: 3, md: 1 },
      }}
    >
      {/* 1. TOP-LEFT OVERLAPPING BADGE: Laporan Anonim (Figma: y: -0.55 relative to HeroVisual => 70.2px below Navbar) */}
      <Paper
        elevation={0}
        sx={{
          // Decorative overlays need room; below md they cover the form card.
          display: { xs: 'none', md: 'flex' },
          position: 'absolute',
          top: { xs: -14, md: '31px' },
          left: { xs: 0, sm: -15, md: -25 },
          zIndex: 6,
          p: '8px 15px',
          borderRadius: '16px',
          bgcolor: '#FFFFFF',
          border: '1px solid rgba(81, 75, 125, 0.12)',
          boxShadow: '0 14px 32px rgba(37, 37, 56, 0.08)',
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          minWidth: 245,
        }}
      >
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: '10px',
            bgcolor: '#F2EEFA',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          {/* Fingerprint / Anonymous Icon */}
          <Box component="svg" width="17" height="17" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2C6.48 2 2 6.48 2 12C2 14.88 3.22 17.48 5.17 19.29"
              stroke="#514B7D"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M12 6C8.69 6 6 8.69 6 12C6 15.31 8.69 18 12 18"
              stroke="#514B7D"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M12 10C10.9 10 10 10.9 10 12C10 14.5 11.5 16 13 16"
              stroke="#514B7D"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M17.5 7.5C19.06 8.78 20 10.77 20 13C20 17 17 21 12 22"
              stroke="#514B7D"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </Box>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography
            sx={{
              fontSize: 8,
              fontWeight: 800,
              color: '#626477',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Laporan Anonim
          </Typography>
          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: '#252538' }}>
            Identitas sesuai pilihanmu
          </Typography>
        </Box>

        {/* Green Checkmark Circle on Right */}
        <Box
          sx={{
            width: 18,
            height: 18,
            borderRadius: '50%',
            border: '1.5px solid #27765C',
            display: 'grid',
            placeItems: 'center',
            color: '#27765C',
            flexShrink: 0,
          }}
        >
          <Box component="svg" width="9" height="9" viewBox="0 0 12 12" fill="none">
            <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#27765C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </Box>
        </Box>
      </Paper>

      {/* 2. MAIN CARD (TILTED ~5.9° CLOCKWISE) */}
      <Paper
        elevation={0}
        sx={{
          position: 'relative',
          width: { xs: '100%', sm: 420, md: 435 },
          minHeight: 480,
          borderRadius: '24px',
          bgcolor: '#FFFFFF',
          p: { xs: 2.5, sm: 3 },
          border: '1px solid #E5E1EC',
          boxShadow: '0 20px 56px rgba(37, 37, 56, 0.08)',
          transform: { xs: 'none', md: 'rotate(5.9deg)' },
          transformOrigin: 'center center',
          zIndex: 2,
        }}
      >
        {/* Card Header: 3 Window Dots & Buat Laporan */}
        <Box sx={{ position: 'relative', mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Stack direction="row" spacing={0.9} sx={{ position: 'absolute', left: 0 }}>
            <Box sx={{ width: 8.5, height: 8.5, borderRadius: '50%', bgcolor: '#E5E1EC' }} />
            <Box sx={{ width: 8.5, height: 8.5, borderRadius: '50%', bgcolor: '#E5E1EC' }} />
            <Box sx={{ width: 8.5, height: 8.5, borderRadius: '50%', bgcolor: '#E5E1EC' }} />
          </Stack>
          <Typography
            sx={{
              fontSize: 18,
              fontWeight: 700,
              color: '#000000',
              fontFamily: 'var(--font-inter), "Inter", sans-serif',
            }}
          >
            Buat Laporan
          </Typography>
        </Box>

        {/* Stepper with circles & connecting lines */}
        <Box sx={{ position: 'relative', mb: 2.75 }}>
          {/* Connecting horizontal line */}
          <Box
            sx={{
              position: 'absolute',
              top: 14,
              left: 36,
              right: 36,
              height: 2,
              bgcolor: '#E9E1F6',
              zIndex: 0,
            }}
          />

          <Stack direction="row" sx={{ justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
            {/* Step 1: Cerita */}
            <Stack spacing={0.5} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  bgcolor: '#514B7D',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: 13,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                1
              </Box>
              <Typography sx={{ fontSize: 12, fontWeight: 500, color: '#252538' }}>
                Cerita
              </Typography>
            </Stack>

            {/* Step 2: Bukti */}
            <Stack spacing={0.5} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  bgcolor: '#FFFFFF',
                  border: '2px solid #DCD8E5',
                  color: '#6F7085',
                  fontWeight: 700,
                  fontSize: 12,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                2
              </Box>
              <Typography sx={{ fontSize: 12, fontWeight: 400, color: '#6F7085' }}>
                Bukti
              </Typography>
            </Stack>

            {/* Step 3: Kirim */}
            <Stack spacing={0.5} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  bgcolor: '#FFFFFF',
                  border: '2px solid #DCD8E5',
                  color: '#6F7085',
                  fontWeight: 700,
                  fontSize: 12,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                3
              </Box>
              <Typography sx={{ fontSize: 12, fontWeight: 400, color: '#6F7085' }}>
                Kirim
              </Typography>
            </Stack>
          </Stack>
        </Box>

        {/* Section Heading & Subtitle */}
        <Typography
          sx={{
            fontSize: 18,
            fontWeight: 700,
            color: '#252538',
            fontFamily: 'var(--font-plus-jakarta), "Plus Jakarta Sans", sans-serif',
            mb: 0.5,
          }}
        >
          Ceritakan pengalamanmu
        </Typography>

        <Typography sx={{ fontSize: 13.5, color: '#6F7085', lineHeight: 1.45, mb: 2 }}>
          Tulis sesuai kenyamananmu. Tidak perlu menceritakan semuanya sekaligus.
        </Typography>

        {/* Textarea Box */}
        <Box
          sx={{
            p: 1.75,
            minHeight: 110,
            borderRadius: '12px',
            border: '1px solid #DCD8E5',
            bgcolor: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            mb: 2.5,
          }}
        >
          <Typography sx={{ fontSize: 14.5, color: '#8E90A3' }}>
            Saya ingin menceritakan...
          </Typography>
          <Typography sx={{ alignSelf: 'flex-end', fontSize: 12.5, color: '#8E90A3' }}>
            0/2000
          </Typography>
        </Box>

        {/* Bottom Action Button */}
        <Button
          fullWidth
          variant="contained"
          sx={{
            py: 1.3,
            borderRadius: '12px',
            bgcolor: '#514B7D',
            fontSize: 16,
            fontWeight: 700,
            textTransform: 'none',
            boxShadow: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            '&:hover': { bgcolor: '#3F3A64', boxShadow: 'none' },
          }}
        >
          <span>Lanjutkan</span>
          <ArrowIcon width={16} height={16} />
        </Button>
      </Paper>

      {/* 3. MIDDLE-RIGHT OVERLAPPING BADGE: Brankas Bukti (Figma: y: 181.3px relative to HeroVisual => 252px below Navbar) */}
      <Paper
        elevation={0}
        sx={{
          // Decorative overlays need room; below md they cover the form card.
          display: { xs: 'none', md: 'flex' },
          position: 'absolute',
          top: { xs: 'auto', md: '213px' },
          bottom: { xs: 70, md: 'auto' },
          right: { xs: 0, sm: -15, md: -25 },
          zIndex: 6,
          p: '8px 15px',
          borderRadius: '16px',
          bgcolor: '#FFFFFF',
          border: '1px solid rgba(81, 75, 125, 0.12)',
          boxShadow: '0 14px 32px rgba(37, 37, 56, 0.08)',
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          minWidth: 205,
        }}
      >
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: '10px',
            bgcolor: '#E1EEE7',
            display: 'grid',
            placeItems: 'center',
            color: '#305F4E',
            flexShrink: 0,
          }}
        >
          {/* Folder Icon */}
          <Box component="svg" width="17" height="17" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 7v10a3 3 0 003 3h12a3 3 0 003-3V9a3 3 0 00-3-3h-5l-2-2H6a3 3 0 00-3 3z"
              stroke="#305F4E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Box>
        </Box>
        <Box>
          <Typography
            sx={{
              fontSize: 8,
              fontWeight: 800,
              color: '#626477',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Brankas Bukti
          </Typography>
          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: '#252538' }}>
            3 berkas tersimpan
          </Typography>
        </Box>
      </Paper>

      {/* 4. BOTTOM-LEFT OVERLAPPING BADGE: Petugas Pendamping (Figma: y: 398.2px relative to HeroVisual => 469px below Navbar) */}
      <Paper
        elevation={0}
        sx={{
          // Decorative overlays need room; below md they cover the form card.
          display: { xs: 'none', md: 'flex' },
          position: 'absolute',
          top: { xs: 'auto', md: '430px' },
          bottom: { xs: 0, md: 'auto' },
          left: { xs: 0, sm: -15, md: -28 },
          zIndex: 6,
          p: '8px 15px',
          borderRadius: '16px',
          bgcolor: '#FFFFFF',
          border: '1px solid rgba(81, 75, 125, 0.12)',
          boxShadow: '0 14px 32px rgba(37, 37, 56, 0.08)',
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          minWidth: 240,
        }}
      >
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            bgcolor: '#CADFD3',
            color: '#305F4E',
            fontWeight: 800,
            fontSize: 11,
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          PA
        </Box>
        <Box>
          <Typography
            sx={{
              fontSize: 8,
              fontWeight: 800,
              color: '#626477',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Petugas Pendamping
          </Typography>
          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: '#252538' }}>
            Kami siap mendengarkanmu.
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}
