'use client';

import Switch from '@mui/material/Switch';
import { C } from './PortalUI';

// iOS-style switch used everywhere in the portals: pill track, round thumb,
// off state is a grey track with a white thumb. One component so every toggle
// — portal and public — looks identical.
export default function IosSwitch({ checked, onChange, color = C.plum, ...rest }) {
  return (
    <Switch
      checked={checked}
      onChange={onChange}
      {...rest}
      sx={{
        width: 44,
        height: 26,
        padding: 0,
        flexShrink: 0,
        '& .MuiSwitch-switchBase': {
          padding: '3px',
          '&.Mui-checked': {
            transform: 'translateX(18px)',
            color: '#fff',
            '& + .MuiSwitch-track': { bgcolor: color, opacity: 1, border: 0 },
          },
        },
        '& .MuiSwitch-thumb': {
          width: 20,
          height: 20,
          bgcolor: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,.25)',
        },
        '& .MuiSwitch-track': {
          borderRadius: 999,
          bgcolor: '#E5E3EA',
          opacity: 1,
          border: '1px solid #D3D0DB',
          boxSizing: 'border-box',
        },
        '& .Mui-focusVisible + .MuiSwitch-track': { outline: `2px solid ${color}`, outlineOffset: 1 },
      }}
    />
  );
}
