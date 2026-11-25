import { Suspense } from 'react';
import Box from '@mui/material/Box';
import ArtikelDetailClient from './ArtikelDetailClient';
import { DEMO_ARTICLES } from '@/services/demoData';

export function generateStaticParams() {
  return DEMO_ARTICLES.map((a) => ({ id: a.id }));
}

export default async function ArtikelDetailPage({ params }) {
  const resolved = await params;
  return (
    <Suspense fallback={<Box sx={{ bgcolor: '#F7F5FB', minHeight: '60vh' }} />}>
      <ArtikelDetailClient initialId={resolved?.id} />
    </Suspense>
  );
}
