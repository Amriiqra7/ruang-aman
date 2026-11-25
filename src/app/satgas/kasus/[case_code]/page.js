import { Suspense } from 'react';
import Skeleton from '@mui/material/Skeleton';
import KasusDetailClient from './KasusDetailClient';
import { DEMO_REPORTS } from '@/services/demoData';

export function generateStaticParams() {
  return DEMO_REPORTS.map((r) => ({ case_code: r.case_code }));
}

export default async function KasusDetailPage({ params }) {
  const resolved = await params;
  const caseCode = resolved?.case_code ? decodeURIComponent(resolved.case_code) : '';

  return (
    <Suspense fallback={<Skeleton variant="rounded" height={520} sx={{ borderRadius: '16px' }} />}>
      <KasusDetailClient initialCaseCode={caseCode} />
    </Suspense>
  );
}
