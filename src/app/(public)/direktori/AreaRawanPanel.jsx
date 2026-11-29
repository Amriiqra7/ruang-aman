'use client';

import { useEffect, useState } from 'react';
import HeatmapPanel from '@/components/dashboard/HeatmapPanel';
import { publicService, reportService, satgasService, campusAdminService } from '@/services/services';
import { useAuth } from '@/context/AuthContext';

const HEATMAP_BY_ROLE = {
  satgas: satgasService,
  admin: campusAdminService,
};
const heatmapServiceFor = (role) => HEATMAP_BY_ROLE[role] || reportService;

export default function DirektoriAreaRawan({ campus = null }) {
  const { user } = useAuth();
  const universityId = user?.university_id || '';
  const [locations, setLocations] = useState(null);

  useEffect(() => {
    if (!universityId) return undefined;
    let alive = true;
    publicService
      .locations(universityId, { limit: 100 })
      .then((data) => alive && setLocations(Array.isArray(data) ? data : data?.data || []))
      .catch(() => alive && setLocations([]));
    return () => {
      alive = false;
    };
  }, [universityId]);

  if (!universityId) return null;

  return (
    <HeatmapPanel
      service={heatmapServiceFor(user.role)}
      height={380}
      campus={campus}
      locations={locations}
    />
  );
}
