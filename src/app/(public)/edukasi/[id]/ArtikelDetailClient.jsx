'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';
import { ArrowLeft, Clock, Book1 } from 'iconsax-react';
import { publicService } from '@/services/services';
import { sanitizeArticleHtml } from '@/lib/articleHtml';
import { DEMO_ARTICLES } from '@/services/demoData';

export default function ArtikelDetailClient({ initialId }) {
  const params = useParams();
  const id = initialId || params?.id;
  const [article, setArticle] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let alive = true;
    setError('');
    publicService
      .article(id)
      .then((data) => {
        if (!alive) return;
        setArticle(data?.data || data);
      })
      .catch((err) => {
        if (!alive) return;
        // The demo ids only exist in local demo data; the backend answers 404.
        const demo = DEMO_ARTICLES.find((a) => a.id === id);
        if (demo) setArticle(demo);
        else setError(err?.message || 'Materi edukasi yang kamu cari tidak ditemukan.');
      });
    return () => {
      alive = false;
    };
  }, [id]);

  return (
    <Box sx={{ bgcolor: '#F7F5FB', py: { xs: 5, md: 7 }, minHeight: '60vh' }}>
      <Container maxWidth="md">
        <Button component={Link} href="/edukasi" startIcon={<ArrowLeft size={16} variant="Linear" />} sx={{ mb: 3, color: 'text.secondary', px: 0 }}>
          Kembali ke pusat edukasi
        </Button>

        {error && <Alert severity="info">{error}</Alert>}
        {!article && !error && <Skeleton variant="rounded" height={420} sx={{ borderRadius: 3 }} />}

        {article && (
          <Box
            component="article"
            sx={{
              bgcolor: '#fff',
              border: '1px solid rgba(81,75,125,0.12)',
              borderRadius: 3,
              p: { xs: 3, md: 5 },
              minWidth: 0,
            }}
          >
            <Chip
              icon={<Book1 size={13} variant="Linear" />}
              label={article.category || 'Artikel'}
              size="small"
              sx={{
                bgcolor: '#EDEAF7',
                color: 'primary.main',
                fontWeight: 600,
                mb: 2,
                '& .MuiChip-icon': { color: 'primary.main', ml: '6px', mr: '-4px' },
              }}
            />
            <Typography variant="h2" sx={{ fontSize: { xs: '1.6rem', md: '2.1rem' } }}>
              {article.title}
            </Typography>
            {article.thumbnail && (
              <Box
                component="img"
                src={article.thumbnail}
                alt=""
                sx={{
                  width: '100%',
                  maxHeight: 340,
                  objectFit: 'cover',
                  borderRadius: '10px',
                  mt: 2.5,
                }}
              />
            )}
            <Stack direction="row" spacing={2.5} sx={{ mt: 2, mb: 3 }}>
              <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                <Clock size={14} variant="Linear" color="#8A85A6" />
                <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>{article.read_time_minutes || 5} menit baca</Typography>
              </Stack>
              <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                <Book1 size={14} variant="Linear" color="#8A85A6" />
                <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>Panduan Ruang Aman</Typography>
              </Stack>
            </Stack>

            {article.short_description && (
              <Typography sx={{ fontSize: 16, color: 'text.secondary', mb: 3 }}>{article.short_description}</Typography>
            )}

            <Divider sx={{ mb: 3 }} />

            {/* Authored as HTML by the rich text editor; legacy plain-text
                articles are escaped and turned into paragraphs. */}
            <Box
              sx={{
                fontSize: 15.5,
                lineHeight: 1.85,
                color: 'inherit',
                overflowWrap: 'anywhere',
                '& h2': { fontSize: '1.35rem', fontWeight: 700, mt: 3, mb: 1.25 },
                '& h3': { fontSize: '1.12rem', fontWeight: 700, mt: 2.5, mb: 1 },
                '& p': { my: 1.25 },
                '& blockquote': {
                  borderLeft: '3px solid #514B7D',
                  pl: 2,
                  my: 2,
                  color: 'text.secondary',
                },
                '& ul, & ol': { pl: 3.5, my: 1.5 },
                '& li': { my: 0.5 },
                '& a': { color: '#514B7D', textDecoration: 'underline' },
              }}
              dangerouslySetInnerHTML={{
                __html: sanitizeArticleHtml(article.content || 'Materi belum tersedia.'),
              }}
            />
          </Box>
        )}

        <Box sx={{ mt: 5, p: 3, bgcolor: '#fff', border: '1px solid rgba(81,75,125,0.12)', borderRadius: 3 }}>
          <Typography sx={{ fontWeight: 700, mb: 1 }}>Butuh menemani langkah berikutnya?</Typography>
          <Typography sx={{ fontSize: 13.5, color: 'text.secondary', mb: 2 }}>
            Kamu bisa menyimpan bukti lebih dahulu, mencari layanan pendampingan, atau mulai melapor saat sudah siap.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button component={Link} href="/brankas" variant="outlined">
              Buka brankas bukti
            </Button>
            <Button component={Link} href="/direktori" variant="outlined">
              Lihat layanan bantuan
            </Button>
            <Button component={Link} href="/lapor" variant="contained">
              Mulai melapor
            </Button>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
}
