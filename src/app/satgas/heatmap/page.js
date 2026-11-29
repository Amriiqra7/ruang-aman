'use client';

import { useEffect, useState } from 'react';
import HeatmapPanel from '@/components/dashboard/HeatmapPanel';
import { satgasService, publicService } from '@/services/services';
import { PageHeader } from '@/components/dashboard/PortalUI';
import { useAuth } from '@/context/AuthContext';
import { useCampusPoint } from '@/hooks/useCampusPoint';

export default function SatgasHeatmapPage() {
  const { user } = useAuth();
  // The campus list is public and already carries the point, so the map frames
  // the right campus without another role endpoint.
  const campus = useCampusPoint(user?.university_id);
  const [locations, setLocations] = useState(null);

  useEffect(() => {
    if (!user?.university_id) return undefined;
    let alive = true;
    publicService
      .locations(user.university_id, { limit: 100 })
      .then((data) => alive && setLocations(Array.isArray(data) ? data : data?.data || []))
      .catch(() => alive && setLocations([]));
    return () => {
      alive = false;
    };
  }, [user?.university_id]);

  return (
    <>
      <PageHeader
        subtitle="Titik lokasi dengan laporan terbanyak di kampusmu. Hanya area yang lolos ambang privasi yang tampil."
      />
      <HeatmapPanel
        service={satgasService}
        height={360}
        campus={campus}
        locations={locations}
      />
    </>
  );
}
