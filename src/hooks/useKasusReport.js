'use client';

import { useCallback, useEffect, useState } from 'react';
import { satgasService } from '@/services/services';

export function useKasusReport(caseCode) {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    if (!caseCode) return;
    satgasService
      .report(caseCode)
      .then((data) => setReport(data?.data || data))
      .catch((e) => setError(e.message || 'Kasus tidak ditemukan.'));
  }, [caseCode]);

  useEffect(() => {
    load();
  }, [load]);

  return { report, error, reload: load };
}
