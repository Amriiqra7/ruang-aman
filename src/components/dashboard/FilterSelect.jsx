'use client';

import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import { C, inputSx } from './PortalUI';

// One filter control for every page: a real Select, never a TextField+MenuItem.
export function FilterSelect({ value, onChange, options, placeholder = 'Semua', minWidth = 180, ...rest }) {
  return (
    <FormControl size="small" sx={{ minWidth, ...rest.sx }}>
      <Select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        displayEmpty
        sx={inputSx}
        inputProps={{ 'aria-label': rest.label || placeholder }}
      >
        {options.map((o) => (
          <MenuItem key={o.value} value={o.value} sx={{ fontSize: '0.85rem' }}>
            {o.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
