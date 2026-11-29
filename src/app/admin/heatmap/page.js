'use client';

import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import HeatmapPanel from '@/components/dashboard/HeatmapPanel';
import UniversityPickerPanel from '@/components/dashboard/UniversityPickerPanel';
import UniversitySelect from '@/components/dashboard/UniversitySelect';
import { C, PageHeader } from '@/components/dashboard/PortalUI';
import { superAdminService, publicService, listRows } from '@/services/services';
import { useCampusPoint } from '@/hooks/useCampusPoint';
import { useUniversityFilter } from '@/hooks/useUniversityFilter';

export default function SuperAdminHeatmapPage() {
  const [universities, setUniversities] = useState([]);
  const [universityFilter, setUniversityFilter] = useUniversityFilter('heatmap');
  // Picked campus → its point from the same public list every role uses.
  const campus = useCampusPoint(universityFilter);
  const [locations, setLocations] = useState(null);

  useEffect(() => {
    superAdminService
      .universities({ limit: 100 })
      .then((data) => setUniversities(listRows(data)))
      .catch(() => setUniversities([]));
  }, []);

  useEffect(() => {
    if (!universityFilter) {
      setLocations(null);
      return undefined;
    }
    let alive = true;
    setLocations(null);
    publicService
      .locations(universityFilter, { limit: 100 })
      .then((data) => alive && setLocations(Array.isArray(data) ? data : data?.data || []))
      .catch(() => alive && setLocations([]));
    return () => {
      alive = false;
    };
  }, [universityFilter]);

  return (
    <>
      <PageHeader
        subtitle="Titik lokasi dengan laporan terbanyak pada satu kampus. Pilih kampusnya dulu."
      />
      {!universityFilter ? (
        <UniversityPickerPanel
          value={universityFilter}
          onChange={setUniversityFilter}
          universities={universities}
          title="Pilih universitas untuk melihat area rawan"
          description="Peta area rawan dibaca per kampus agar tidak membaurkan data lintas wilayah."
        />
      ) : (
        <>
          {/* Switch campus without leaving the map; the choice survives a reload
              through the same remembered filter as the other Super Admin lists. */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.25}
            sx={{ alignItems: { sm: 'center' }, mb: 2 }}
          >
            <Typography
              sx={{ fontSize: '0.8rem', fontWeight: 600, color: C.muted, flexShrink: 0 }}
            >
              Universitas
            </Typography>
            <Box sx={{ width: { xs: '100%', sm: 320 } }}>
              <UniversitySelect
                value={universityFilter}
                onChange={setUniversityFilter}
                universities={universities}
              />
            </Box>
          </Stack>

          <HeatmapPanel
            service={superAdminService}
            universityId={universityFilter}
            requiresUniversity
            height={360}
            campus={campus}
            locations={locations}
          />
        </>
      )}
    </>
  );
}
