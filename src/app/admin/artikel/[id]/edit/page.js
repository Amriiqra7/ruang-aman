import ArticleForm from '@/components/dashboard/ArticleForm';

export default async function ArtikelEditPage({ params }) {
  const { id } = await params;
  return <ArticleForm articleId={id} />;
}
