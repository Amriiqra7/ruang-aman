'use client';

import { useParams } from 'next/navigation';
import KasusChat from '@/components/dashboard/KasusChat';
import KasusTabShell from '@/components/dashboard/KasusTabShell';

export default function KasusObrolanPage() {
  const params = useParams();
  const caseCode = decodeURIComponent(params?.case_code || '');

  return (
    <KasusTabShell active="obrolan" title="Obrolan dengan pelapor">
      <KasusChat caseCode={caseCode} />
    </KasusTabShell>
  );
}
