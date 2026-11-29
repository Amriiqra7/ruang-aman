'use client';

import { useEffect, useState } from 'react';
import HeatmapPanel from '@/components/dashboard/HeatmapPanel';
import { campusAdminService } from '@/services/services';
import { PageHeader } from '@/components/dashboard/PortalUI';
import { useAuth } from '@/context/AuthContext';
import { useCampusPoint } from '@/hooks/useCampusPoint';

export default function CampusHeatmapPage() {
  const { user } = useAuth();
  const campus = useCampusPoint(user?.university_id);
  // Campus admin already has the full location list, so it is read directly.
  const [locations, setLocations] = useState(null);

  useEffect(() => {
    let alive = true;
    campusAdminService
      .locations({ limit: 100 })
      .then((data) => alive && setLocations(Array.isArray(data) ? data : data?.data || []))
      .catch(() => alive && setLocations([]));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        subtitle="Titik lokasi dengan laporan terbanyak di kampusmu. Hanya area yang lolos ambang privasi yang tampil."
      />
      <HeatmapPanel
        service={campusAdminService}
        height={360}
        campus={campus}
        locations={locations}
      />
    </>
  );
}
