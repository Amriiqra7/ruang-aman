'use client';

import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { inputSx } from './PortalUI';

// Campus picker used wherever a Super Admin has to choose one campus. An
// Autocomplete, not a Select: a long campus list is faster to filter by typing
// than to scroll, and it matches the region pickers in the forms.
export default function UniversitySelect({
  value,
  onChange,
  universities = [],
  label = 'Universitas',
  placeholder = 'Cari universitas',
  disabled = false,
  sx,
}) {
  const selected = universities.find((u) => u.id === value) || null;

  return (
    <Autocomplete
      size="small"
      fullWidth
      disabled={disabled}
      options={universities}
      getOptionLabel={(u) => u.name || ''}
      isOptionEqualToValue={(o, v) => o.id === v.id}
      value={selected}
      onChange={(_, next) => onChange(next?.id || '')}
      noOptionsText="Universitas tidak ditemukan"
      openOnFocus
      sx={sx}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={placeholder}
          aria-label={label}
          sx={inputSx}
        />
      )}
    />
  );
}