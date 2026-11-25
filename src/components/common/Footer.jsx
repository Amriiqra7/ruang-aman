'use client';

import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import RuangAmanLogo from './RuangAmanLogo';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#252538',
        color: '#FFFFFF',
        mt: 'auto',
        pt: { xs: 6, md: 8 },
        pb: 5,
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 4, md: 6 }}>
          {/* Col 1: Brand & Tagline */}
          <Grid size={{ xs: 12, md: 4 }}>
            <RuangAmanLogo light size={30} />
            <Typography
              sx={{
                mt: 2,
                maxWidth: 320,
                fontSize: 12,
                color: 'rgba(255, 255, 255, 0.65)',
                lineHeight: 1.6,
              }}
            >
              Ruang dukungan yang menjaga kendali tetap di tanganmu.
            </Typography>
          </Grid>

          {/* Col 2: Navigasi */}
          <Grid size={{ xs: 6, sm: 3, md: 2.5 }}>
            <Typography sx={{ color: '#FFFFFF', fontWeight: 700, mb: 2, fontSize: 13 }}>
              Navigasi
            </Typography>
            <Stack spacing={1.25}>
              <Box component={Link} href="/lapor" sx={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#FFF' } }}>
                Mulai Melapor
              </Box>
              <Box component={Link} href="/lacak" sx={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#FFF' } }}>
                Lacak Laporan
              </Box>
              <Box component={Link} href="/brankas" sx={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#FFF' } }}>
                Brankas Bukti
              </Box>
            </Stack>
          </Grid>

          {/* Col 3: Informasi */}
          <Grid size={{ xs: 6, sm: 3, md: 2.5 }}>
            <Typography sx={{ color: '#FFFFFF', fontWeight: 700, mb: 2, fontSize: 13 }}>
              Informasi
            </Typography>
            <Stack spacing={1.25}>
              <Box component={Link} href="/edukasi" sx={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#FFF' } }}>
                Pusat Edukasi
              </Box>
              <Box component={Link} href="/direktori" sx={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#FFF' } }}>
                Layanan Bantuan
              </Box>
              <Box component={Link} href="/edukasi" sx={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#FFF' } }}>
                Kebijakan Privasi
              </Box>
            </Stack>
          </Grid>

          {/* Col 4: Catatan penting */}
          <Grid size={{ xs: 12, md: 3 }}>
            <Typography sx={{ color: '#FFFFFF', fontWeight: 700, mb: 2, fontSize: 13 }}>
              Catatan penting
            </Typography>
            <Typography sx={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.65)', lineHeight: 1.6 }}>
              Jika kamu berada dalam bahaya langsung, hubungi layanan darurat resmi di wilayahmu atau orang yang kamu percaya.
            </Typography>
          </Grid>
        </Grid>

        {/* Bottom Bar */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{
            mt: 6,
            pt: 3,
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            fontSize: 10,
            color: 'rgba(255, 255, 255, 0.5)',
          }}
        >
          <span>© 2025 Ruang Aman · Prototipe layanan dukungan</span>
          <span>Privasi · Aksesibilitas · Kontak Resmi</span>
        </Stack>
      </Container>
    </Box>
  );
}
