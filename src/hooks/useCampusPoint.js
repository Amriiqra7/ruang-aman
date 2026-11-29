'use client';

import { useEffect, useState } from 'react';
import { universityService } from '@/services/services';

export function useCampusPoint(universityId) {
  const [point, setPoint] = useState(null);

  useEffect(() => {
    if (!universityId) {
      setPoint(null);
      return undefined;
    }
    let alive = true;
    universityService
      .list({ limit: 100 })
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        const mine = list.find((u) => u.id === universityId);
        if (!alive) return;
        if (!mine || mine.latitude == null || mine.longitude == null) {
          setPoint(null);
          return;
        }
        setPoint({
          latitude: Number(mine.latitude),
          longitude: Number(mine.longitude),
          radius: Number(mine.radius) || 700,
          name: mine.name || '',
        });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [universityId]);

  return point;
}
