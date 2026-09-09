import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackEvent } from './api';

const SITE_NAME = 'Derajat Salim Wibowo';
const DEFAULT_DESCRIPTION = 'Derajat Salim Wibowo is an AI Engineer and Solutions Consultant building intelligent systems and practical AI solutions across business, research, and education.';

interface SeoProps {
  title?: string;
  description?: string;
  image?: string;
  noindex?: boolean;
}

function setMeta(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element?.setAttribute(key, value));
}

export function Seo({ title, description = DEFAULT_DESCRIPTION, image, noindex = false }: SeoProps) {
  const location = useLocation();

  useEffect(() => {
    const pageTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | AI Engineer & Solutions Consultant`;
    const canonical = `${window.location.origin}${location.pathname}`;
    document.title = pageTitle;
    setMeta('meta[name="description"]', { name: 'description', content: description });
    setMeta('meta[property="og:title"]', { property: 'og:title', content: pageTitle });
    setMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    setMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
    setMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    setMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' });
    if (image) setMeta('meta[property="og:image"]', { property: 'og:image', content: image });
    if (noindex) setMeta('meta[name="robots"]', { name: 'robots', content: 'noindex,nofollow' });
    else document.head.querySelector('meta[name="robots"]')?.remove();

    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonical;
    trackEvent('page_view', location.pathname);
  }, [description, image, location.pathname, noindex, title]);

  return null;
}
