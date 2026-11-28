'use client';

import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import { publicService } from '@/services/services';
import { fieldSx } from './Field';

// Master wilayah: province_id/city_id are string codes, not free text.
// Both must be filled together (or both empty), and the pair must match.
// Region pickers can also report the chosen names, so a map can look the
// region up and move there while the pin stays untouched.
export default function RegionPicker({ value = {}, onChange, onRegionChange, sx, size = 'small' }) {
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    publicService
      .provinces()
      .then((data) => setProvinces(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setProvinces([]));
  }, []);

  useEffect(() => {
    if (!value.province_id) {
      setCities([]);
      return;
    }
    publicService
      .cities(value.province_id)
      .then((data) => setCities(Array.isArray(data) ? data : data?.data || []))
      .catch(() => setCities([]));
  }, [value.province_id]);

  const pickProvince = (province_id) => {
    // A new province invalidates the old city: ids are scoped per province.
    onChange({ province_id: province_id || '', city_id: '' });
    onRegionChange?.({
      province_id: province_id || '',
      city_id: '',
      province: provinces.find((p) => p.id === province_id)?.name || '',
      city: '',
    });
  };

  const pickCity = (city_id) => {
    onChange({ ...value, city_id });
    onRegionChange?.({
      ...value,
      city_id,
      province: provinces.find((p) => p.id === value.province_id)?.name || '',
      city: cities.find((c) => c.id === city_id)?.name || '',
    });
  };

  // Same skin and height as the TextFields around it; the Autocomplete root is
  // a div, so the rule has to reach the outlined input inside it.
  const inputSx = fieldSx;

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={sx}>
      <Autocomplete
        size={size}
        fullWidth
        options={provinces}
        getOptionLabel={(p) => p.name || ''}
        isOptionEqualToValue={(o, v) => o.id === v.id}
        value={provinces.find((p) => p.id === value.province_id) || null}
        onChange={(_, val) => pickProvince(val?.id)}
        noOptionsText="Provinsi tidak ditemukan"
        sx={inputSx}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Cari provinsi"
            slotProps={{
              ...params.slotProps,
              htmlInput: { ...params.slotProps.htmlInput, 'aria-label': 'Provinsi' },
            }}
          />
        )}
      />

      <Autocomplete
        size={size}
        fullWidth
        disabled={!value.province_id}
        options={cities}
        getOptionLabel={(c) => c.name || ''}
        isOptionEqualToValue={(o, v) => o.id === v.id}
        value={cities.find((c) => c.id === value.city_id) || null}
        onChange={(_, val) => pickCity(val?.id || '')}
        noOptionsText={value.province_id ? 'Kabupaten/kota tidak ditemukan' : 'Pilih provinsi dulu'}
        sx={inputSx}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={value.province_id ? 'Cari kabupaten/kota' : 'Pilih provinsi dulu'}
            slotProps={{
              ...params.slotProps,
              htmlInput: { ...params.slotProps.htmlInput, 'aria-label': 'Kabupaten atau kota' },
            }}
          />
        )}
      />
    </Stack>
  );
}
