'use client';

import Switch from '@mui/material/Switch';
import { C } from './PortalUI';

// iOS-style switch used everywhere in the portals: rounded track, small thumb,
// brand colour when on. One component so every toggle looks identical.
export default function IosSwitch({ checked, onChange, color = C.plum, ...rest }) {
  return (
    <Switch
      checked={checked}
      onChange={onChange}
      {...rest}
      sx={{
        width: 40,
        height: 22,
        padding: 0,
        '& .MuiSwitch-switchBase': {
          padding: '2px',
          '&.Mui-checked': {
            transform: 'translateX(18px)',
            color: '#fff',
            '& + .MuiSwitch-track': { bgcolor: color, opacity: 1 },
          },
        },
        '& .MuiSwitch-thumb': {
          width: 18,
          height: 18,
          boxShadow: '0 1px 3px rgba(0,0,0,.18)',
        },
        '& .MuiSwitch-track': { borderRadius: 999, bgcolor: '#D1D5DB', opacity: 1 },
      }}
    />
  );
}
