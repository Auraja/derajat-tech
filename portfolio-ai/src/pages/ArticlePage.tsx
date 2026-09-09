import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiGet, unwrap } from '../api';
import type { Article } from '../types';
import { BackLink, ErrorBlock, LoadingBlock, PublicLayout } from '../components/Site';
import { Seo } from '../seo';

function renderParagraphs(content: string) {
  return content.split(/\n{2,}/).map((paragraph, index) => <p key={`${index}-${paragraph.slice(0, 20)}`}>{paragraph}</p>);
}

export function ArticlePage() {
  const { slug = '' } = useParams();
  const [article, setArticle] = useState<Article | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setArticle(null);
    setError('');
    apiGet<unknown>(`/articles/${encodeURIComponent(slug)}`)
      .then((payload) => { if (active) setArticle(unwrap<Article>(payload)); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : 'The article could not be loaded.'); });
    return () => { active = false; };
  }, [attempt, slug]);

  if (error) return <PublicLayout><Seo title="Article unavailable" description="The requested article is unavailable." /><section className="page-state"><BackLink /><ErrorBlock label={error} onRetry={() => setAttempt((value) => value + 1)} /></section></PublicLayout>;
  if (!article) return <PublicLayout><Seo title="Loading article" noindex /><section className="page-state"><LoadingBlock label="Loading article…" /></section></PublicLayout>;

  const description = article.excerpt || `Technical article by Derajat Salim Wibowo: ${article.title}`;
  return (
    <PublicLayout>
      <Seo title={article.title} description={description} image={article.cover_image_url} />
      <article className="article-page"><header><BackLink /><span className="eyebrow">Technical Article{article.published_at ? ` · ${new Date(article.published_at).toLocaleDateString('en', { year: 'numeric', month: 'long', day: 'numeric' })}` : ''}</span><h1>{article.title}</h1><p>{description}</p></header><div className="article-content">{article.content ? renderParagraphs(article.content) : <p className="unpublished">Article content is not published yet.</p>}</div></article>
    </PublicLayout>
  );
}
