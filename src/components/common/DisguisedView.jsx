'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import InputBase from '@mui/material/InputBase';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import { useDisguise } from '@/context/DisguiseContext';

const NOTES = [
  {
    id: 1,
    title: 'Ringkasan Bab 4',
    date: '12 Agustus 2025',
    snippet: 'Catatan dan poin-poin penting dari perkuliahan metodologi penelitian...',
  },
  {
    id: 2,
    title: 'Daftar bacaan minggu ini',
    date: '13 Agustus 2025',
    snippet: 'Artikel jurnal terindeks Scopus terkait etika profesi dan studi kasus hukum...',
  },
  {
    id: 3,
    title: 'Ide untuk tugas kelompok',
    date: '14 Agustus 2025',
    snippet: 'Pembagian bab presentasi akhir semester dan jadwal diskusi daring...',
  },
];

export default function DisguisedView() {
  const { deactivateDisguise } = useDisguise();
  const [search, setSearch] = useState('');

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: '#F9FAFB', color: '#1F2937' }}>
      {/* Sidebar */}
      <Box
        sx={{
          width: { xs: 72, md: 240 },
          borderRight: '1px solid #E5E7EB',
          bgcolor: '#FFFFFF',
          p: { xs: 2, md: 3 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <Stack spacing={3}>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: 16,
              color: '#111827',
              display: { xs: 'none', md: 'block' },
            }}
          >
            Catatan Kuliah
          </Typography>

          <Stack spacing={1}>
            <Box
              sx={{
                p: 1.25,
                borderRadius: 2,
                bgcolor: '#EFF6FF',
                color: '#2563EB',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Semua catatan
            </Box>
            <Box
              sx={{
                p: 1.25,
                borderRadius: 2,
                color: '#6B7280',
                fontSize: 13,
                cursor: 'pointer',
                '&:hover': { bgcolor: '#F3F4F6' },
                display: { xs: 'none', md: 'block' },
              }}
            >
              Terbaru
            </Box>
            <Box
              sx={{
                p: 1.25,
                borderRadius: 2,
                color: '#6B7280',
                fontSize: 13,
                cursor: 'pointer',
                '&:hover': { bgcolor: '#F3F4F6' },
                display: { xs: 'none', md: 'block' },
              }}
            >
              Sampah
            </Box>
          </Stack>
        </Stack>

        {/* Discreet restore button */}
        <Button
          onClick={deactivateDisguise}
          variant="text"
          size="small"
          sx={{
            color: '#9CA3AF',
            fontSize: 10,
            textTransform: 'none',
            p: 0.5,
            justifyContent: 'flex-start',
            '&:hover': { color: '#4B5563', bgcolor: 'transparent' },
          }}
        >
          Buka ruang pribadi
        </Button>
      </Box>

      {/* Main Content */}
      <Box sx={{ flex: 1, p: { xs: 3, md: 6 } }}>
        <Stack spacing={4} sx={{ maxWidth: 900 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', mb: 0.5 }}>
              Semua Catatan
            </Typography>
            <Typography sx={{ color: '#6B7280', fontSize: 14 }}>
              Kelola catatan perkuliahanmu
            </Typography>
          </Box>

          <Paper
            sx={{
              p: '6px 16px',
              display: 'flex',
              alignItems: 'center',
              border: '1px solid #E5E7EB',
              borderRadius: 2,
              boxShadow: 'none',
              maxWidth: 400,
            }}
          >
            <InputBase
              placeholder="Cari catatan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ ml: 1, flex: 1, fontSize: 13 }}
            />
          </Paper>

          <Stack spacing={2}>
            {NOTES.filter((n) => n.title.toLowerCase().includes(search.toLowerCase())).map((note) => (
              <Paper
                key={note.id}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  border: '1px solid #E5E7EB',
                  bgcolor: '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                  '&:hover': { borderColor: '#D1D5DB' },
                }}
              >
                <Typography sx={{ fontSize: 11, color: '#9CA3AF', mb: 0.5 }}>{note.date}</Typography>
                <Typography sx={{ fontWeight: 600, fontSize: 16, color: '#111827', mb: 1 }}>
                  {note.title}
                </Typography>
                <Typography sx={{ fontSize: 13, color: '#4B5563' }}>{note.snippet}</Typography>
              </Paper>
            ))}
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}
