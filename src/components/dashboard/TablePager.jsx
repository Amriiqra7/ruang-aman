'use client';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import { ArrowLeft2, ArrowRight2 } from 'iconsax-react';
import { C } from './PortalUI';

// Numbered pager: first/last always shown, a window around the current page,
// ellipses for the gap. Arrows step one page and disable at the ends.
function pageWindow(page, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set([1, totalPages, page, page - 1, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (page >= totalPages - 2) [totalPages - 1, totalPages - 2, totalPages - 3].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('…');
    out.push(p);
  });
  return out;
}

export default function TablePager({ page = 1, totalPages = 1, totalItems, onChange, unit = 'data' }) {
  if (!totalItems && totalPages <= 1) return null;
  const pages = pageWindow(page, Math.max(1, totalPages));

  const navBtn = {
    width: 30,
    height: 30,
    borderRadius: '6px',
    color: C.muted,
    '&:hover': { bgcolor: C.subtle, color: C.ink },
    '&.Mui-disabled': { color: '#C8C4D6' },
  };

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      sx={{
        alignItems: { sm: 'center' },
        justifyContent: 'space-between',
        px: 2,
        py: 1.5,
        borderTop: `1px solid ${C.hairline}`,
      }}
    >
      <Typography sx={{ fontSize: '0.75rem', color: C.meta }}>
        {totalItems ?? 0} {unit} · halaman {page} dari {Math.max(1, totalPages)}
      </Typography>

      <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center' }}>
        <IconButton
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          aria-label="Halaman sebelumnya"
          sx={navBtn}
        >
          <ArrowLeft2 size={16} variant="Linear" color="currentColor" />
        </IconButton>

        {pages.map((p, i) =>
          p === '…' ? (
            <Typography key={`gap-${i}`} sx={{ px: 0.75, fontSize: '0.78rem', color: C.meta }}>
              …
            </Typography>
          ) : (
            <IconButton
              key={p}
              onClick={() => onChange(p)}
              aria-label={`Halaman ${p}`}
              aria-current={p === page ? 'page' : undefined}
              sx={{
                width: 30,
                height: 30,
                borderRadius: '6px',
                fontSize: '0.78rem',
                fontWeight: p === page ? 700 : 500,
                color: p === page ? '#FFFFFF' : C.muted,
                bgcolor: p === page ? C.plum : 'transparent',
                '&:hover': { bgcolor: p === page ? C.plumHover : C.subtle, color: p === page ? '#FFFFFF' : C.ink },
              }}
            >
              {p}
            </IconButton>
          )
        )}

        <IconButton
          onClick={() => onChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          aria-label="Halaman berikutnya"
          sx={navBtn}
        >
          <ArrowRight2 size={16} variant="Linear" color="currentColor" />
        </IconButton>
      </Stack>
    </Stack>
  );
}
