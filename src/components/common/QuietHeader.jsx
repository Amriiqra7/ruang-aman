'use client';

import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import RuangAmanLogo from './RuangAmanLogo';
import QuickExitButton from './QuickExitButton';

export default function QuietHeader({ subtitle = 'Pelaporan', clean = false }) {
  return (
    <Box
      component="header"
      sx={{
        width: '100%',
        bgcolor: '#FFFFFF',
        borderBottom: '1px solid rgba(81, 75, 125, 0.12)',
        py: 2,
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <RuangAmanLogo size={28} />
            {!clean && (
              <>
                <Box sx={{ width: '1px', height: 20, bgcolor: 'rgba(81, 75, 125, 0.2)' }} />
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#57586A' }}>
                  {subtitle}
                </Typography>
              </>
            )}
          </Stack>

          {clean ? (
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#626477' }}>
              {subtitle}
            </Typography>
          ) : (
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
              <Button
                component={Link}
                href="/"
                color="inherit"
                sx={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#57586A',
                  '&:hover': { color: '#514B7D', bgcolor: 'transparent' },
                }}
              >
                Kembali ke beranda
              </Button>
              <QuickExitButton inline />
            </Stack>
          )}
        </Stack>
      </Container>
    </Box>
  );
}
