'use client';

import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import InputBase from '@mui/material/InputBase';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { Add, ArrowLeft, Clock, DocumentText, Lock1, More, NoteText, SearchNormal1, Trash } from 'iconsax-react';
import { useDisguise } from '@/context/DisguiseContext';

const INITIAL_NOTES = [
  {
    id: 'n1',
    title: 'Ringkasan Bab 4',
    body: 'Catatan dan poin-poin penting dari perkuliahan metodologi penelitian...',
    createdAt: '2025-08-12',
  },
  {
    id: 'n2',
    title: 'Daftar bacaan minggu ini',
    body: 'Catatan dan poin-poin penting dari perkuliahan...',
    createdAt: '2025-08-13',
  },
  {
    id: 'n3',
    title: 'Ide untuk tugas kelompok',
    body: 'Catatan dan poin-poin penting dari perkuliahan...',
    createdAt: '2025-08-14',
  },
];

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

const FILTERS = [
  { key: 'all', label: 'Semua catatan', icon: DocumentText },
  { key: 'recent', label: 'Terbaru', icon: Clock },
  { key: 'trash', label: 'Sampah', icon: Trash },
];

const snippet = (body) => {
  const text = (body || '').trim();
  if (!text) return 'Belum ada isi catatan.';
  return text.length > 80 ? `${text.slice(0, 80)}...` : text;
};

export default function DisguisedView() {
  const { deactivateDisguise } = useDisguise();
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [menu, setMenu] = useState({ anchorEl: null, noteId: null });

  const selected = notes.find((n) => n.id === selectedId) || null;

  const visibleNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes
      .filter((n) => (filter === 'trash' ? n.trashed : !n.trashed))
      .filter((n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [notes, filter, search]);

  const updateNote = (id, patch) =>
    setNotes((ns) => ns.map((n) => (n.id === id ? { ...n, ...patch } : n)));

  const createNote = () => {
    const id = `n${Date.now()}`;
    setNotes((ns) => [
      { id, title: '', body: '', createdAt: new Date().toISOString().slice(0, 10) },
      ...ns,
    ]);
    setSelectedId(id);
    setFilter('all');
    setSearch('');
  };

  const closeMenu = () => setMenu({ anchorEl: null, noteId: null });

  const toggleTrash = (id) => {
    const note = notes.find((n) => n.id === id);
    updateNote(id, { trashed: !note?.trashed });
    if (selectedId === id) setSelectedId(null);
    closeMenu();
  };

  const deleteForever = (id) => {
    setNotes((ns) => ns.filter((n) => n.id !== id));
    if (selectedId === id) setSelectedId(null);
    closeMenu();
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: '#F7F7F8', color: '#1F2937' }}>
      {/* Sidebar */}
      <Box
        sx={{
          width: { xs: 64, md: 240 },
          borderRight: '1px solid #E5E7EB',
          bgcolor: '#FFFFFF',
          p: { xs: 1.5, md: 2.5 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <Stack spacing={2.5}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', px: { xs: 0.5, md: 0.75 } }}>
            <NoteText size={18} variant="Linear" color="#111827" />
            <Typography
              sx={{ fontWeight: 700, fontSize: 15, color: '#111827', display: { xs: 'none', md: 'block' } }}
            >
              Catatan Kuliah
            </Typography>
          </Stack>

          <Button
            onClick={createNote}
            variant="contained"
            aria-label="Catatan baru"
            sx={{
              bgcolor: '#252538',
              color: '#FFFFFF',
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: 13,
              py: 1.1,
              minWidth: 0,
              px: { xs: 0, md: 1.5 },
              '&:hover': { bgcolor: '#14142B' },
            }}
          >
            <Add size={16} variant="Linear" color="#FFFFFF" style={{ marginRight: 6 }} />
            <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
              Catatan baru
            </Box>
          </Button>

          <Stack spacing={0.5}>
            {FILTERS.map(({ key, label, icon: Icon }) => {
              const active = filter === key;
              return (
                <Stack
                  key={key}
                  direction="row"
                  spacing={1}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setFilter(key);
                    setSelectedId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setFilter(key);
                      setSelectedId(null);
                    }
                  }}
                  sx={{
                    alignItems: 'center',
                    px: { xs: 0.5, md: 1.25 },
                    py: 1,
                    borderRadius: 2,
                    cursor: 'pointer',
                    color: active ? '#111827' : '#6B7280',
                    bgcolor: active ? '#F3F4F6' : 'transparent',
                    '&:hover': { bgcolor: '#F3F4F6' },
                  }}
                >
                  <Icon size={16} variant="Linear" />
                  <Typography
                    sx={{ fontSize: 13, fontWeight: active ? 600 : 500, display: { xs: 'none', md: 'block' } }}
                  >
                    {label}
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
        </Stack>

        {/* Discreet restore button */}
        <Stack
          direction="row"
          spacing={1}
          role="button"
          tabIndex={0}
          onClick={deactivateDisguise}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') deactivateDisguise();
          }}
          sx={{ alignItems: 'center', px: 0.5, py: 0.75, cursor: 'pointer', color: '#9CA3AF' }}
        >
          <Lock1 size={14} variant="Linear" />
          <Typography sx={{ fontSize: 10, display: { xs: 'none', md: 'block' } }}>
            Buka ruang pribadi
          </Typography>
        </Stack>
      </Box>

      {/* Main Content */}
      <Box sx={{ flex: 1, minWidth: 0, p: { xs: 2, md: 4 } }}>
        {selected ? (
          <Stack spacing={2} sx={{ maxWidth: 760 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <Button
                onClick={() => setSelectedId(null)}
                startIcon={<ArrowLeft size={15} variant="Linear" />}
                sx={{ color: '#6B7280', textTransform: 'none', fontSize: 13, fontWeight: 600, px: 0.5 }}
              >
                Semua catatan
              </Button>
              <IconButton
                size="small"
                aria-label="Pindahkan ke sampah"
                onClick={() => toggleTrash(selected.id)}
                sx={{ color: '#9CA3AF', '&:hover': { color: '#4B5563' } }}
              >
                <Trash size={17} variant="Linear" />
              </IconButton>
            </Stack>

            <Typography sx={{ fontSize: 12, color: '#9CA3AF' }}>{fmtDate(selected.createdAt)}</Typography>

            <InputBase
              autoFocus
              fullWidth
              placeholder="Judul catatan"
              value={selected.title}
              onChange={(e) => updateNote(selected.id, { title: e.target.value })}
              sx={{ fontSize: 24, fontWeight: 700, color: '#111827' }}
            />

            <Box
              component="textarea"
              placeholder="Tulis catatan di sini..."
              value={selected.body}
              onChange={(e) => updateNote(selected.id, { body: e.target.value })}
              sx={{
                width: '100%',
                minHeight: '55vh',
                border: 'none',
                outline: 'none',
                resize: 'none',
                bgcolor: 'transparent',
                font: 'inherit',
                fontSize: 14.5,
                lineHeight: 1.7,
                color: '#374151',
              }}
            />
          </Stack>
        ) : (
          <Stack spacing={3}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between' }}
            >
              <Box>
                <Typography sx={{ fontSize: 26, fontWeight: 700, color: '#111827' }}>
                  {filter === 'trash' ? 'Sampah' : filter === 'recent' ? 'Catatan Terbaru' : 'Semua Catatan'}
                </Typography>
                <Typography sx={{ fontSize: 13, color: '#6B7280', mt: 0.5 }}>
                  Kelola catatan perkuliahanmu
                </Typography>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1.5,
                  py: 0.75,
                  width: { xs: '100%', md: 280 },
                  border: '1px solid #E5E7EB',
                  borderRadius: 2,
                  bgcolor: '#FFFFFF',
                  '&:focus-within': { borderColor: '#D1D5DB' },
                }}
              >
                <SearchNormal1 size={15} variant="Linear" color="#9CA3AF" />
                <InputBase
                  fullWidth
                  placeholder="Cari catatan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  sx={{ fontSize: 13 }}
                />
              </Box>
            </Stack>

            {visibleNotes.length === 0 ? (
              <Typography sx={{ fontSize: 13, color: '#9CA3AF', py: 6, textAlign: 'center' }}>
                {search
                  ? 'Tidak ada catatan yang cocok.'
                  : filter === 'trash'
                    ? 'Sampah kosong.'
                    : 'Belum ada catatan. Buat catatan baru untuk memulai.'}
              </Typography>
            ) : (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
                  gap: 2,
                }}
              >
                {visibleNotes.map((note) => (
                  <Box
                    key={note.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedId(note.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setSelectedId(note.id);
                    }}
                    sx={{
                      p: 2,
                      bgcolor: '#FFFFFF',
                      border: '1px solid #E5E7EB',
                      borderRadius: 2.5,
                      cursor: 'pointer',
                      transition: 'border-color 0.15s, box-shadow 0.15s',
                      '&:hover': { borderColor: '#D1D5DB', boxShadow: '0 1px 4px rgba(17,24,39,0.06)' },
                    }}
                  >
                    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                      <NoteText size={18} variant="Linear" color="#9CA3AF" />
                      <IconButton
                        size="small"
                        aria-label="Opsi catatan"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenu({ anchorEl: e.currentTarget, noteId: note.id });
                        }}
                        sx={{ color: '#9CA3AF', '&:hover': { bgcolor: '#F3F4F6' } }}
                      >
                        <More size={16} variant="Linear" />
                      </IconButton>
                    </Stack>

                    <Typography sx={{ fontSize: 11, color: '#9CA3AF', mt: 2 }}>
                      {fmtDate(note.createdAt)}
                    </Typography>
                    <Typography sx={{ fontSize: 14.5, fontWeight: 600, color: '#111827', mt: 0.5 }}>
                      {note.title.trim() || 'Tanpa judul'}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 12.5,
                        color: '#6B7280',
                        mt: 0.75,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {snippet(note.body)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Stack>
        )}
      </Box>

      <Menu
        anchorEl={menu.anchorEl}
        open={Boolean(menu.anchorEl)}
        onClose={closeMenu}
        slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 180 } } }}
      >
        <MenuItem
          onClick={() => {
            setSelectedId(menu.noteId);
            closeMenu();
          }}
          sx={{ fontSize: 13 }}
        >
          Buka catatan
        </MenuItem>
        <MenuItem onClick={() => toggleTrash(menu.noteId)} sx={{ fontSize: 13 }}>
          {notes.find((n) => n.id === menu.noteId)?.trashed ? 'Pulihkan' : 'Pindahkan ke sampah'}
        </MenuItem>
        <MenuItem onClick={() => deleteForever(menu.noteId)} sx={{ fontSize: 13, color: '#B91C1C' }}>
          Hapus permanen
        </MenuItem>
      </Menu>
    </Box>
  );
}
