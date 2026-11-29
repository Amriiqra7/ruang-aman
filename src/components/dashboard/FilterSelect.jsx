'use client';

import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import { C, inputSx } from './ShellUI';

export function FilterSelect({ value, onChange, options, placeholder = 'Semua', minWidth = 180, ...rest }) {
  const { sx, label } = rest;
  return (
    <FormControl size="small" sx={{ minWidth, flexShrink: 0, ...sx }}>
      <Select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        displayEmpty
        sx={inputSx}
        inputProps={{ 'aria-label': label || placeholder }}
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
