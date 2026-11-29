'use client';

import dynamic from 'next/dynamic';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

const MapPickerClient = dynamic(() => import('./MapPickerClient'), {
  ssr: false,
  loading: () => (
    <Box
      sx={{
        height: 280,
        borderRadius: '10px',
        bgcolor: '#F6F4FA',
        border: '1px solid #E8E5F0',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <Typography sx={{ fontSize: '0.78rem', color: '#78748A' }}>Memuat peta…</Typography>
    </Box>
  ),
});

export default function MapPicker(props) {
  return <MapPickerClient {...props} />;
}
