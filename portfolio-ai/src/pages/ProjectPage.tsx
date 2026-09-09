import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiGet, trackEvent, unwrap } from '../api';
import { fallbackProjects } from '../content';
import type { Project } from '../types';
import { BackLink, ErrorBlock, LoadingBlock, PublicLayout, TagList } from '../components/Site';
import { Seo } from '../seo';

interface CaseSection {
  title: string;
  value: string | undefined;
  link?: string;
}

const unpublished = 'Not published yet.';

function text(value: unknown) {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

export function ProjectPage() {
  const { slug = '' } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setProject(null);
    setError('');
    apiGet<unknown>(`/projects/${encodeURIComponent(slug)}`)
      .then((payload) => { if (active) setProject(unwrap<Project>(payload)); })
      .catch((requestError) => {
        if (!active) return;
        const fallback = fallbackProjects.find((item) => item.slug === slug);
        if (fallback) setProject(fallback);
        else setError(requestError instanceof Error ? requestError.message : 'The project could not be loaded.');
      });
    return () => { active = false; };
  }, [attempt, slug]);

  useEffect(() => {
    if (project) trackEvent('project_view', `/projects/${slug}`, { slug });
  }, [project, slug]);

  if (error) return <PublicLayout><Seo title="Project unavailable" description="The requested engineering case study is unavailable." /><section className="page-state"><BackLink /><ErrorBlock label={error} onRetry={() => setAttempt((value) => value + 1)} /></section></PublicLayout>;
  if (!project) return <PublicLayout><Seo title="Loading case study" noindex /><section className="page-state"><LoadingBlock label="Loading engineering case study…" /></section></PublicLayout>;

  const github = text(project.github_url) || text(project.repository_url);
  const demo = text(project.demo_url) || text(project.live_url);
  const stack = project.stack || project.technologies;
  const sections: CaseSection[] = [
    { title: 'Problem', value: text(project.problem) },
    { title: 'Solution', value: text(project.solution) || text(project.approach) },
    { title: 'System Architecture', value: text(project.system_architecture) || text(project.architecture) },
    { title: 'Dataset / Input', value: text(project.dataset_input) || text(project.context) },
    { title: 'Model', value: text(project.model) },
    { title: 'Evaluation', value: text(project.evaluation) },
    { title: 'Metrics', value: project.metrics && typeof project.metrics === 'object' ? Object.entries(project.metrics).map(([key, value]) => `${key}: ${String(value)}`).join(' · ') : text(project.metrics) || text(project.results) },
    { title: 'Technical Stack', value: Array.isArray(stack) ? stack.join(', ') : text(project.technical_details) || text(stack) },
    { title: 'Challenges', value: text(project.challenges) },
    { title: 'Deployment', value: text(project.deployment) },
    { title: 'Demo', value: demo ? 'Open the interactive or deployed demonstration.' : undefined, link: demo },
    { title: 'GitHub', value: github ? 'Review the source repository and technical implementation.' : undefined, link: github },
  ];
  const description = project.short_description || project.summary || project.description || `Engineering case study: ${project.title}`;

  return (
    <PublicLayout>
      <Seo title={project.title} description={description} image={project.thumbnail || project.image_url} />
      <article className="case-study">
        <header className="case-hero">
          <div className="case-hero-inner"><BackLink /><span className="eyebrow">{project.category || 'Engineering Case Study'}{project.year ? ` · ${project.year}` : ''}</span><h1>{project.title}</h1><p>{description}</p><div className="case-meta">{project.role && <span><b>Role</b>{project.role}</span>}{project.client && <span><b>Context</b>{project.client}</span>}</div><TagList values={project.stack || project.technologies} /></div>
        </header>
        <div className="case-body">
          <nav className="case-index" aria-label="Case study sections"><span className="eyebrow">Contents</span>{sections.map((section, index) => <a key={section.title} href={`#case-${index + 1}`}>{String(index + 1).padStart(2, '0')} {section.title}</a>)}</nav>
          <div className="case-sections">{sections.map((section, index) => <section id={`case-${index + 1}`} key={section.title}><span className="section-count">{String(index + 1).padStart(2, '0')}</span><div><h2>{section.title}</h2><p className={!section.value ? 'unpublished' : ''}>{section.value || unpublished}</p>{section.link && <a className="primary-button compact" href={section.link} target="_blank" rel="noreferrer">Open {section.title}</a>}</div></section>)}</div>
        </div>
      </article>
    </PublicLayout>
  );
}
