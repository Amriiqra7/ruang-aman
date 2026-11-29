'use client';

import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import { Call, Whatsapp, Danger } from 'iconsax-react';
import { publicService } from '@/services/services';
import { DEMO_DIRECTORY } from '@/services/demoData';

export default function EmergencyStrip() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    let alive = true;
    publicService
      .directory({ limit: 100 })
      .then((data) => alive && setItems((Array.isArray(data) ? data : data?.data || []).filter((d) => d.is_emergency)))
      .catch(() => alive && setItems(DEMO_DIRECTORY.filter((d) => d.is_emergency)));
    return () => {
      alive = false;
    };
  }, []);

  if (items && items.length === 0) return null;

  return (
    <Box sx={{ bgcolor: '#FFF6F3', borderTop: '1px solid rgba(200,75,49,0.16)' }}>
      <Stack direction="row" spacing={2}  sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 3 }, py: 1.75, overflowX: 'auto', alignItems: 'center' }}>
        <Stack direction="row" spacing={1}  sx={{ flexShrink: 0, alignItems: 'center' }}>
          <Danger size={18} variant="Bulk" color="#C84B31" />
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#8E3A26' }}>Bantuan segera</Typography>
        </Stack>

        {!items &&
          [0, 1].map((i) => <Skeleton key={i} variant="rounded" width={210} height={38} />)}

        {items?.map((item) => (
          <Card
            key={item.id ?? item.name}
            sx={{ flexShrink: 0, px: 1.75, py: 1, display: 'flex', alignItems: 'center', gap: 1.5, borderColor: 'rgba(200,75,49,0.18)' }}
          >
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 700, lineHeight: 1.3 }}>{item.name}</Typography>
              <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>{item.city_or_unit || item.service_hour}</Typography>
            </Box>
            {item.phone && (
              <Button
                size="small"
                href={`tel:${String(item.phone).replace(/[^\d+]/g, '')}`}
                startIcon={<Call size={14} variant="Linear" />}
                sx={{ fontSize: 12 }}
              >
                Telepon
              </Button>
            )}
            {!item.phone && item.whatsapp && (
              <Button
                size="small"
                href={`https://wa.me/${String(item.whatsapp).replace(/\D/g, '').replace(/^0/, '62')}`}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<Whatsapp size={14} variant="Linear" />}
                sx={{ fontSize: 12 }}
              >
                WhatsApp
              </Button>
            )}
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
