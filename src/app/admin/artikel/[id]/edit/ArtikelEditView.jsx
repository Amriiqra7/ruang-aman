'use client';

import { useParams } from 'next/navigation';
import ArticleForm from '@/components/dashboard/ArticleForm';

export default function ArtikelEditView() {
  const { id } = useParams();
  return <ArticleForm articleId={id} />;
}
