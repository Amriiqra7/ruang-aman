'use client';

import { useParams } from 'next/navigation';
import ArticleForm from '@/components/dashboard/ArticleForm';

// The id is read on the client, so the route never touches `params` during
// prerendering (which would force a blocking shell).
export default function ArtikelEditView() {
  const { id } = useParams();
  return <ArticleForm articleId={id} />;
}
