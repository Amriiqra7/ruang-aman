'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import { InfoCircle } from 'iconsax-react';

// Label above the control. Field rules live in a tooltip so they do not add a
// permanent line under every input; the only always-visible rule is "required".
export default function Field({ label, required = false, hint, sx, children }) {
  return (
    <Box sx={sx}>
      <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', mb: 0.75 }}>
        <Typography component="label" sx={{ fontSize: 13, fontWeight: 600, color: '#252538' }}>
          {label}
          {required && (
            <Box component="span" sx={{ color: '#C84B31', ml: 0.25 }} aria-hidden="true">
              *
            </Box>
          )}
        </Typography>
        {hint && (
          <Tooltip title={hint} arrow placement="top">
            <Box
              component="button"
              type="button"
              aria-label={`Info ${label}`}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                p: 0,
                border: 'none',
                bgcolor: 'transparent',
                color: '#8E8AA0',
                cursor: 'help',
                '&:hover': { color: '#514B7D' },
                '&:focus-visible': { outline: '2px solid #514B7D', outlineOffset: 2, borderRadius: '50%' },
              }}
            >
              <InfoCircle size={14} variant="Linear" />
            </Box>
          </Tooltip>
        )}
      </Stack>
      {children}
    </Box>
  );
}

// Shared input skin: one radius, one border colour, one focus colour, and one
// height so TextField and Autocomplete line up in the same form. Multiline
// fields keep their own padding-driven height.
export const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    bgcolor: '#FFFFFF',
    fontSize: 14,
    '& fieldset': { borderColor: '#E7E3EB' },
    '&:hover fieldset': { borderColor: '#C8C4D6' },
    '&.Mui-focused fieldset': { borderColor: '#514B7D' },
  },
  // One control height across every form: the same 44px the filter row uses.
  '& .MuiOutlinedInput-root:not(.MuiInputBase-multiline)': { height: 44, fontSize: 13.5 },
};
