'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import { SearchNormal1, ArrowDown2 } from 'iconsax-react';
import ArrowIcon from '@/components/common/ArrowIcon';
import Reveal from '@/components/common/Reveal';
import { publicService } from '@/services/services';
import { DEMO_ARTICLES, withFallback } from '@/services/demoData';

const FALLBACK_CATEGORIES = [
  'Mengenali Kekerasan Seksual',
  'Hak dan Perlindungan',
  'Cara Mendukung Korban',
  'Proses Pelaporan',
  'Keamanan Digital',
];

const FAQ = [
  {
    q: 'Apakah saya harus langsung melapor?',
    a: 'Tidak. Kamu dapat mencari informasi, menyimpan bukti, atau menghubungi layanan bantuan lebih dahulu. Pilihan dan waktu tetap ada di tanganmu.',
  },
  {
    q: 'Apa perbedaan laporan anonim dan beridentitas?',
    a: 'Laporan anonim tidak menyertakan nama atau kontak, dan pendampingan berjalan lewat kode kasus serta PIN. Laporan beridentitas memudahkan pendamping menghubungimu bila kamu mengizinkannya.',
  },
  {
    q: 'Siapa yang dapat melihat informasi saya?',
    a: 'Hanya kamu dan petugas pendamping yang menangani kasusmu. Rincian bukti tidak dibuka ke publik, dan informasi lokasi disamarkan untuk menjaga privasi, terutama ketika data yang tersedia masih terbatas.',
  },
];

// One visual cue per category, so a card is recognisable before the label is
// read. Unknown categories (a new admin-created one) fall back to the book.
const CATEGORY_ICONS = {
  'Keamanan Digital': { key: 'lock', bg: '#E8EFFA', color: '#3F6DB3' },
  'Hak dan Perlindungan': { key: 'shield', bg: '#EAE7F1', color: '#514B7D' },
  'Cara Mendukung Korban': { key: 'heart', bg: '#EDF4F0', color: '#27765C' },
  'Proses Pelaporan': { key: 'doc', bg: '#FAF0EB', color: '#B45309' },
  'Mengenali Kekerasan Seksual': { key: 'alert', bg: '#FEF2F2', color: '#C62828' },
};

function CategoryIcon({ category, size = 56 }) {
  const tone = CATEGORY_ICONS[category] || { key: 'book', bg: '#EAE7F1', color: '#514B7D' };
  const c = tone.color;
  const common = { stroke: c, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' };

  return (
    <Box
      sx={{
        width: size * 1.55,
        height: size * 1.55,
        borderRadius: '50%',
        bgcolor: 'rgba(255,255,255,0.72)',
        display: 'grid',
        placeItems: 'center',
        position: 'relative',
        zIndex: 1,
      }}
    >
      {tone.key === 'book' ? (
        <CardBookIcon color={c} size={size} />
      ) : (
        <Box component="svg" width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none">
          {tone.key === 'lock' && (
            <>
              <rect x="4" y="10" width="16" height="11" rx="2.5" {...common} />
              <path d="M8 10V7a4 4 0 018 0v3" {...common} />
              <circle cx="12" cy="15.5" r="1.4" fill={c} />
            </>
          )}
          {tone.key === 'shield' && (
            <>
              <path d="M12 3l7 2.5v6c0 4-3 7-7 9-4-2-7-5-7-9v-6L12 3z" {...common} />
              <path d="M9 12l2 2 4-4" {...common} />
            </>
          )}
          {tone.key === 'heart' && (
            <path
              d="M12 20s-7-4.3-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.7-7 9-7 9z"
              {...common}
            />
          )}
          {tone.key === 'doc' && (
            <>
              <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z" {...common} />
              <path d="M14 3v5h5M9 13h6M9 17h4" {...common} />
            </>
          )}
          {tone.key === 'alert' && (
            <>
              <path d="M12 3l9 16H3l9-16z" {...common} />
              <path d="M12 9v5" {...common} />
              <circle cx="12" cy="16.5" r="1.1" fill={c} />
            </>
          )}
        </Box>
      )}
    </Box>
  );
}

function CardBookIcon({ color = '#514B7D', size = 52 }) {
  return (
    <Box component="svg" width={size * 0.62} height={size * 0.62} viewBox="0 0 70 70" fill="none">
      <path
        d="M35 14.5835V61.2502"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
      <path
        d="M58.3362 55.4167C59.8828 55.4159 61.3657 54.801 62.4591 53.7071C63.5524 52.6132 64.1666 51.1299 64.1666 49.5833V14.5833C64.1666 13.0367 63.5524 11.5535 62.4591 10.4596C61.3657 9.3657 59.8828 8.75077 58.3362 8.75L46.6666 8.75583C44.4031 8.75515 42.1705 9.28137 40.1456 10.2928C38.1206 11.3043 36.3589 12.7732 34.9999 14.5833C33.6415 12.7721 31.8801 11.3021 29.8551 10.2896C27.8301 9.27712 25.5972 8.75 23.3333 8.75H11.6666C10.1195 8.75 8.63576 9.36458 7.5418 10.4585C6.44783 11.5525 5.83325 13.0362 5.83325 14.5833V49.5833C5.83325 51.1299 6.44743 52.6132 7.54076 53.7071C8.6341 54.801 10.1171 55.4159 11.6637 55.4167H23.3333C25.5972 55.4167 27.8301 55.9438 29.8551 56.9563C31.8801 57.9688 33.6415 59.4388 34.9999 61.25C36.3583 59.4388 38.1197 57.9688 40.1447 56.9563C42.1697 55.9438 44.4026 55.4167 46.6666 55.4167H58.3362Z"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </Box>
  );
}

export default function EdukasiPage() {
  const [articles, setArticles] = useState(null);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    let alive = true;
    publicService
      .education({ limit: 100 })
      .then((data) => alive && setArticles(withFallback(Array.isArray(data) ? data : data?.data, DEMO_ARTICLES)))
      .catch(() => alive && setArticles(DEMO_ARTICLES));
    return () => {
      alive = false;
    };
  }, []);

  const categories = useMemo(() => {
    const fromData = [...new Set((articles || []).map((a) => a.category).filter(Boolean))];
    return fromData.length ? fromData : FALLBACK_CATEGORIES;
  }, [articles]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (articles || []).filter((a) => {
      const matchQ =
        !needle ||
        `${a.title} ${a.short_description || ''} ${a.category || ''}`
          .toLowerCase()
          .includes(needle);
      const matchCat = !category || a.category === category;
      return matchQ && matchCat;
    });
  }, [articles, q, category]);

  return (
    <Box sx={{ width: '100%', bgcolor: '#FFFFFF', minHeight: '100vh', pb: { xs: 8, md: 10 } }}>
      {/* SECTION 1: HERO ISLAND CARD (Figma Node 21:4188 / width: 1200px / r: 22px / bg: #F0EDF5) */}
      <Container maxWidth="lg" sx={{ pt: { xs: 3, md: '45px' } }}>
        <Box
          sx={{
            width: '100%',
            bgcolor: '#F0EDF5',
            borderRadius: '22px',
            p: { xs: 3, sm: 4, md: '55px 70px' },
            overflow: 'hidden',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 4,
          }}
        >
          {/* Left Content (Figma Node 21:4189 / width: 760px) */}
          <Box sx={{ maxWidth: 760, width: '100%' }}>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '1.43px',
                color: '#514B7D',
                textTransform: 'uppercase',
                mb: 1.2,
              }}
            >
              PUSAT PENGETAHUAN
            </Typography>

            <Typography
              component="h1"
              sx={{
                fontSize: { xs: '2.1rem', md: '43px' },
                fontWeight: 400,
                fontFamily: 'var(--font-plus-jakarta), sans-serif',
                color: '#252538',
                lineHeight: { xs: 1.25, md: '64.5px' },
                letterSpacing: '-1.29px',
                mb: 1.2,
              }}
            >
              Kenali Hak dan Pilihanmu
            </Typography>

            <Typography
              sx={{
                fontSize: 13,
                fontFamily: 'var(--font-inter), sans-serif',
                color: '#626477',
                maxWidth: 650,
                lineHeight: '22.1px',
                mb: 3.5,
              }}
            >
              Informasi yang jelas untuk membantumu memahami situasi, pilihan dukungan, dan langkah yang tersedia.
            </Typography>

            {/* Search Box Pill (Figma Node 21:4198 / width: 650px / height: 55px / NO button) */}
            <Box
              sx={{
                width: '100%',
                maxWidth: 650,
                height: 55,
                bgcolor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E7E3EB',
                px: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <SearchNormal1 size={18} variant="Linear" color="#626477" />

              <Box
                component="input"
                type="text"
                placeholder="Cari artikel atau panduan..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                sx={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  fontSize: 13,
                  fontFamily: 'var(--font-inter), sans-serif',
                  color: '#252538',
                  bgcolor: 'transparent',
                  '&::placeholder': { color: 'rgba(37, 37, 56, 0.5)' },
                }}
              />
            </Box>
          </Box>

          {/* Right Large Book Watermark Illustration (Figma Node 21:4208) */}
          <Box
            sx={{
              display: { xs: 'none', md: 'block' },
              opacity: 0.18,
              transform: 'rotate(-8deg)',
              pointerEvents: 'none',
              flexShrink: 0,
            }}
          >
            <svg width="190" height="190" viewBox="0 0 215 215" fill="none">
              <path
                d="M99.5845 52.4194L117.213 177.853"
                strokeWidth="15.8333"
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="#514B7D"
              />
              <path
                d="M177.734 153.359C181.891 152.773 185.645 150.56 188.17 147.206C190.696 143.853 191.786 139.634 191.202 135.477L177.98 41.4018C177.396 37.2448 175.185 33.4899 171.833 30.9627C168.481 28.4355 164.263 27.3429 160.105 27.925L128.741 32.349C122.657 33.2022 116.855 35.46 111.794 38.9436C106.734 42.4272 102.553 47.0409 99.5842 52.4197C95.2488 48.0646 89.959 44.7787 84.1336 42.8222C78.3083 40.8657 72.1074 40.2923 66.0221 41.1476L34.6636 45.5547C30.5052 46.1392 26.7493 48.3516 24.2221 51.7052C21.695 55.0589 20.6035 59.2792 21.1879 63.4375L34.4094 157.513C34.9936 161.67 37.2048 165.425 40.5567 167.952C43.9087 170.479 48.127 171.572 52.2844 170.99L83.6507 166.582C89.736 165.726 95.9369 166.3 101.762 168.256C107.588 170.213 112.877 173.499 117.213 177.854C120.18 172.472 124.359 167.856 129.419 164.369C134.48 160.883 140.282 158.622 146.368 157.767L177.734 153.359Z"
                strokeWidth="15.8333"
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="#514B7D"
              />
            </svg>
          </Box>
        </Box>
      </Container>

      {/* SECTION 2: CATEGORY TABS & ARTICLE CARDS (Figma Node 21:4212) */}
      <Container maxWidth="lg" sx={{ pt: '35px' }}>
        {/* Category Tabs (Figma Node 21:4213 / height: 35px / r: 100) */}
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{
            flexWrap: 'wrap',
            alignItems: 'center',
            mb: 3.5,
          }}
        >
          <Button
            size="small"
            onClick={() => setCategory('')}
            sx={{
              height: 35,
              borderRadius: '100px',
              px: 2.2,
              fontSize: '11.5px',
              fontWeight: 700,
              textTransform: 'none',
              bgcolor: !category ? '#514B7D' : 'transparent',
              color: !category ? '#FFFFFF' : '#626477',
              boxShadow: 'none',
              '&:hover': {
                bgcolor: !category ? '#3F3A64' : '#F5F3F7',
                boxShadow: 'none',
              },
            }}
          >
            Semua
          </Button>

          {categories.map((c) => {
            const active = category === c;
            return (
              <Button
                key={c}
                size="small"
                onClick={() => setCategory(active ? '' : c)}
                sx={{
                  height: 35,
                  borderRadius: '100px',
                  px: 2,
                  fontSize: '11.5px',
                  fontWeight: active ? 700 : 500,
                  textTransform: 'none',
                  bgcolor: active ? '#514B7D' : 'transparent',
                  color: active ? '#FFFFFF' : '#626477',
                  boxShadow: 'none',
                  '&:hover': {
                    bgcolor: active ? '#3F3A64' : '#F5F3F7',
                    boxShadow: 'none',
                  },
                }}
              >
                {c}
              </Button>
            );
          })}
        </Stack>

        {/* Article Cards Grid (Figma Node 21:4227 / 3 Columns / r: 15px) */}
        <Grid container spacing={3}>
          {!articles &&
            [0, 1, 2].map((i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
                <Skeleton
                  variant="rounded"
                  height={370}
                  sx={{ borderRadius: '15px', bgcolor: '#F5F3F7' }}
                />
              </Grid>
            ))}

          {articles && filtered.length === 0 && (
            <Grid size={12}>
              <Box
                sx={{
                  p: 6,
                  textAlign: 'center',
                  bgcolor: '#FFFFFF',
                  border: '1px solid #E7E3EB',
                  borderRadius: '15px',
                }}
              >
                <Typography sx={{ fontWeight: 700, fontSize: 16, color: '#252538', mb: 1 }}>
                  Belum ada artikel yang cocok
                </Typography>
                <Typography sx={{ fontSize: 13, color: '#626477', mb: 2.5 }}>
                  Coba kata kunci lain atau pilih kategori &ldquo;Semua&rdquo;.
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    setQ('');
                    setCategory('');
                  }}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '8px',
                    color: '#514B7D',
                    borderColor: '#514B7D',
                  }}
                >
                  Reset Filter
                </Button>
              </Box>
            </Grid>
          )}

          {filtered.map((article, idx) => {
            const tone = CATEGORY_ICONS[article.category] || { bg: '#EAE7F1' };
            return (
              <Grid key={article.id ?? article.title} size={{ xs: 12, sm: 6, md: 4 }}>
                {/* Stagger capped at four steps: past a row, the delay only
                    makes the last card feel late. */}
                <Reveal delay={Math.min(idx, 4) * 60} style={{ height: '100%' }}>
                <Box
                  className="ra-lift"
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: '#FFFFFF',
                    border: '1px solid #E7E3EB',
                    borderRadius: '15px',
                    overflow: 'hidden',
                    transition: 'box-shadow 220ms cubic-bezier(0.23, 1, 0.32, 1)',
                    '&:hover': {
                      boxShadow: '0 16px 36px rgba(37, 37, 56, 0.08)',
                    },
                  }}
                >
                  {/* Top Illustration Banner (Figma Node 21:4229 / height: 160px with abstract geometric circles) */}
                  <Box
                    sx={{
                      height: 160,
                      bgcolor: tone.bg,
                      position: 'relative',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {article.thumbnail ? (
                      <Box
                        component="img"
                        src={article.thumbnail}
                        alt=""
                        sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <>
                        {/* Top-right peach circle */}
                        <Box
                          sx={{
                            width: 110,
                            height: 110,
                            borderRadius: '50%',
                            position: 'absolute',
                            right: -20,
                            top: -25,
                            bgcolor: '#F2D8D0',
                            opacity: 0.85,
                          }}
                        />

                        {/* Top-left mint circle */}
                        <Box
                          sx={{
                            width: 80,
                            height: 80,
                            borderRadius: '50%',
                            position: 'absolute',
                            left: -15,
                            top: -25,
                            bgcolor: '#CADED3',
                            opacity: 0.85,
                          }}
                        />

                        {/* Category icon in a soft disc, on top of the shapes. */}
                        <Box sx={{ position: 'relative', zIndex: 1 }}>
                          <CategoryIcon category={article.category} size={56} />
                        </Box>
                      </>
                    )}
                  </Box>

                  {/* Body Content (Figma Node 21:4235 / p: 20px) */}
                  <Stack sx={{ p: 2.5, flex: 1 }}>
                    {/* Category Label (Figma: Plain bold text, NOT a pill) */}
                    <Typography
                      sx={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#252538',
                        textTransform: 'none',
                        mb: 0.8,
                      }}
                    >
                      {article.category || 'Hak dan Perlindungan'}
                    </Typography>

                    {/* Title (Figma Node 21:4239) */}
                    <Typography
                      sx={{
                        fontSize: 16,
                        fontWeight: 650,
                        color: '#252538',
                        fontFamily: 'var(--font-plus-jakarta), sans-serif',
                        lineHeight: 1.35,
                        mb: 0.8,
                      }}
                    >
                      {article.title}
                    </Typography>

                    {/* Short Description (Figma Node 21:4242) */}
                    <Typography
                      sx={{
                        fontSize: 12.5,
                        color: '#626477',
                        lineHeight: 1.6,
                        flex: 1,
                        mb: 2,
                      }}
                    >
                      {article.short_description}
                    </Typography>

                    {/* Read time (Figma Node 21:4245) */}
                    <Typography sx={{ fontSize: '11px', color: '#85818C', mb: 1.5 }}>
                      {article.read_time_minutes || 6} menit baca
                    </Typography>

                    {/* Link "Baca panduan →" */}
                    <Box>
                      <Button
                        component={Link}
                        href={`/edukasi/${article.id}`}
                        size="small"
                        endIcon={<ArrowIcon width={12} height={12} strokeWidth={1.5} />}
                        sx={{
                          p: 0,
                          color: '#514B7D',
                          fontSize: 12,
                          fontWeight: 650,
                          textTransform: 'none',
                          minWidth: 'auto',
                          '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
                        }}
                      >
                        Baca panduan
                      </Button>
                    </Box>
                  </Stack>
                </Box>
                </Reveal>
              </Grid>
            );
          })}
        </Grid>
      </Container>

      {/* SECTION 3: FAQ ACCORDIONS (Figma Node 21:4311 / Full Width 1200px) */}
      <Container maxWidth="lg" sx={{ pt: { xs: 8, md: '80px' }, pb: { xs: 10, md: 14 } }}>
        <Box sx={{ width: '100%' }}>
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '1.43px',
              color: '#514B7D',
              textTransform: 'uppercase',
              mb: 1,
            }}
          >
            PERTANYAAN UMUM
          </Typography>

          <Typography
            component="h2"
            sx={{
              fontSize: { xs: '1.8rem', md: '32px' },
              fontWeight: 650,
              fontFamily: 'var(--font-plus-jakarta), sans-serif',
              color: '#252538',
              lineHeight: 1.25,
              mb: 4,
            }}
          >
            Hal yang mungkin ingin kamu ketahui
          </Typography>

          <Box sx={{ borderTop: '1px solid #E7E3EB', width: '100%' }}>
            {FAQ.map((item, idx) => (
              <Accordion
                key={idx}
                disableGutters
                elevation={0}
                defaultExpanded={idx === 0}
                sx={{
                  bgcolor: 'transparent',
                  borderBottom: '1px solid #E7E3EB',
                  borderRadius: '0 !important',
                  '&:before': { display: 'none' },
                  boxShadow: 'none',
                }}
              >
                <AccordionSummary
                  expandIcon={<ArrowDown2 size={18} variant="Linear" color="#252538" />}
                  sx={{
                    px: 0,
                    py: 1.5,
                    minHeight: 64,
                    '& .MuiAccordionSummary-content': { my: 1.5 },
                  }}
                >
                  <Typography sx={{ fontSize: 16, fontWeight: 650, color: '#252538' }}>
                    {item.q}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 0, pt: 0, pb: 3 }}>
                  <Typography sx={{ fontSize: 14, color: '#626477', lineHeight: 1.7, maxWidth: 900 }}>
                    {item.a}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
