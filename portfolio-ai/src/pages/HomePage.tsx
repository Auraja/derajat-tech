import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { apiGet, apiPost, trackEvent, unwrap } from '../api';
import { fallbackHome } from '../content';
import type { HomeContent, Project } from '../types';
import { NeuralBackground } from '../components/NeuralBackground';
import { EmptyBlock, Icon, LoadingBlock, PublicLayout, SectionHeading, TagList } from '../components/Site';
import { Seo } from '../seo';

const CORE_FOCUS = [
  ['Build', 'AI applications, machine learning systems, computer vision solutions, LLM applications, RAG systems, agents, and automation workflows.'],
  ['Architect', 'AI solution architecture, technical workflows, proof-of-concept design, implementation strategy, and system integration.'],
  ['Consult', 'AI opportunity assessment, requirement gathering, adoption strategy, technology recommendations, and business-to-technical translation.'],
  ['Enable', 'Corporate training, technical mentoring, curriculum development, workshops, and practical AI education.'],
];

const RESEARCH_AREAS = [
  ['Machine Learning & Deep Learning', 'Model evaluation, optimization, generalization, class imbalance, and deployment considerations.'],
  ['Computer Vision', 'Image classification, object detection, preprocessing, medical imaging, and visual intelligence systems.'],
  ['Generative AI & LLMs', 'Language model behavior, prompting, structured generation, tool use, and application design.'],
  ['Retrieval-Augmented Generation', 'Embeddings, retrieval strategies, vector search, chunking, context construction, and evaluation.'],
  ['AI Agents', 'Tool-using agents, workflow orchestration, memory, autonomous execution, and multi-step reasoning systems.'],
  ['AI Systems & Architecture', 'Integration across models, data, APIs, infrastructure, and operational workflows.'],
];

function normalizeHome(payload: unknown): HomeContent {
  const value = unwrap<Record<string, unknown>>(payload) ?? {};
  return {
    projects: Array.isArray(value.projects) ? value.projects as HomeContent['projects'] : [],
    featured_projects: Array.isArray(value.featured_projects) ? value.featured_projects as HomeContent['featured_projects'] : [],
    experiences: Array.isArray(value.experiences) ? value.experiences as HomeContent['experiences'] : [],
    skills: Array.isArray(value.skills) ? value.skills as HomeContent['skills'] : [],
    certifications: Array.isArray(value.certifications) ? value.certifications as HomeContent['certifications'] : [],
    services: Array.isArray(value.services) ? value.services as HomeContent['services'] : [],
    settings: value.settings && typeof value.settings === 'object' ? value.settings as HomeContent['settings'] : null,
    articles: Array.isArray(value.articles) ? value.articles as HomeContent['articles'] : [],
  };
}

function projectDescription(project: Project) {
  return project.short_description || project.summary || project.description || 'Case study details are being prepared.';
}

function groupSkills(skills: HomeContent['skills']) {
  return skills.reduce<Record<string, HomeContent['skills']>>((groups, skill) => {
    const category = skill.category || 'Applied AI';
    (groups[category] ??= []).push(skill);
    return groups;
  }, {});
}

function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  return (
    <article className={`project-card ${featured ? 'featured' : ''}`}>
      <div className="project-card-meta"><span>{project.category || 'AI Engineering'}</span>{project.year && <span>{project.year}</span>}</div>
      <h3>{project.title}</h3>
      <p>{projectDescription(project)}</p>
      <TagList values={project.stack || project.technologies} />
      <Link className="card-link" to={`/projects/${project.slug}`}>Read engineering case study <Icon name="arrow" /></Link>
    </article>
  );
}

function InquiryForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') ?? '').trim(),
      company: String(data.get('company') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      subject: String(data.get('subject') ?? '').trim(),
      category: String(data.get('category') ?? ''),
      budget_range: String(data.get('budget_range') ?? ''),
      timeline: String(data.get('timeline') ?? ''),
      message: String(data.get('message') ?? '').trim(),
      website: String(data.get('website') ?? '').trim(),
    };
    setState('sending');
    setMessage('');
    try {
      await apiPost('/contact', payload);
      setState('success');
      setMessage('Thank you. Your AI project inquiry has been sent successfully.');
      form.reset();
      trackEvent('contact_submission', '/#contact', { category: payload.category });
    } catch (error) {
      setState('error');
      setMessage(error instanceof Error ? error.message : 'The inquiry could not be sent. Please try again.');
    }
  };

  const fieldClass = 'form-field';
  return (
    <form className="inquiry-form" onSubmit={submit} noValidate={false}>
      <div className="form-grid">
        <label className={fieldClass}><span>Name *</span><input name="name" autoComplete="name" required /></label>
        <label className={fieldClass}><span>Company / organization</span><input name="company" autoComplete="organization" /></label>
        <label className={`${fieldClass} full`}><span>Email *</span><input name="email" type="email" autoComplete="email" required /></label>
        <label className={`${fieldClass} full`}><span>Subject *</span><input name="subject" required maxLength={200} /></label>
        <label className={fieldClass}><span>Project category *</span><select name="category" defaultValue="" required><option value="" disabled>Select one</option><option>AI / Machine Learning</option><option>Generative AI / RAG</option><option>AI Agent</option><option>Computer Vision</option><option>Data Science</option><option>AI Consulting</option><option>AI Training</option><option>Other</option></select></label>
        <label className={fieldClass}><span>Budget range *</span><select name="budget_range" defaultValue="" required><option value="" disabled>Select range</option><option value="under-25m">Under IDR 25M</option><option value="25m-75m">IDR 25M–75M</option><option value="75m-200m">IDR 75M–200M</option><option value="200m-plus">IDR 200M+</option><option value="discuss">Prefer to discuss</option></select></label>
        <label className={`${fieldClass} full`}><span>Timeline *</span><select name="timeline" defaultValue="" required><option value="" disabled>Select timeline</option><option value="immediate">As soon as possible</option><option value="1-3-months">1–3 months</option><option value="3-6-months">3–6 months</option><option value="6-months-plus">6+ months</option><option value="exploring">Still exploring</option></select></label>
        <label className={`${fieldClass} full`}><span>Project context, goals, and expected outcomes *</span><textarea name="message" rows={7} minLength={20} required /></label>
        <label className="honeypot" aria-hidden="true"><span>Website</span><input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="form-action"><button className="primary-button" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send inquiry'} <Icon name="arrow" /></button><p>Submitted securely to the portfolio inquiry service.</p></div>
      {message && <div className={`form-notice ${state}`} role={state === 'error' ? 'alert' : 'status'}>{message}</div>}
    </form>
  );
}

export function HomePage() {
  const [content, setContent] = useState<HomeContent | null>(null);
  const [usingFallback, setUsingFallback] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setContent(null);
    setUsingFallback(false);
    apiGet<unknown>('/content/home')
      .then((payload) => { if (active) setContent(normalizeHome(payload)); })
      .catch(() => { if (active) { setContent(fallbackHome); setUsingFallback(true); } });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    if (!location.hash || !content) return;
    const timer = window.setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 0);
    return () => window.clearTimeout(timer);
  }, [content]);

  const featured = useMemo(() => {
    if (!content) return [];
    if (content.featured_projects.length) return content.featured_projects;
    return content.projects.filter((project) => project.featured || project.is_featured);
  }, [content]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return (
    <PublicLayout settings={content?.settings}>
      <Seo />
      <section id="about" className="hero-section">
        <NeuralBackground />
        <div className="hero-glow" />
        <div className="hero-content">
          <span className="eyebrow line-label">{content?.settings?.hero_eyebrow || content?.settings?.site_name || 'Derajat Salim Wibowo'}</span>
          <h1>{content?.settings?.hero_title || <>AI Engineer &amp;<br />Solutions Consultant</>}</h1>
          <p>{content?.settings?.hero_description || 'Building intelligent systems, architecting practical AI solutions, and advancing applied AI across business, research, and education.'}</p>
          <div className="button-row"><a className="primary-button" href="#work">View selected work <Icon name="arrow" /></a><a className="secondary-button" href="#contact">Discuss a project</a><Link className="secondary-button" to="/lab">Visit AI Lab</Link></div>
        </div>
      </section>

      <section className="light-section">
        <div className="section-container about-grid">
          <SectionHeading number="01" eyebrow="About" title="Engineering AI for practical impact" />
          <div className="prose-large"><p>{content?.settings?.about_description || 'I work across AI engineering, solution architecture, consulting, and applied AI education.'}</p><p>My technical focus spans Generative AI, Large Language Models, AI agents, Retrieval-Augmented Generation, Machine Learning, Deep Learning, Computer Vision, Natural Language Processing, Data Science, and AI automation.</p><div className="stat-grid"><div className="stat-card dark"><strong>35+</strong><span>Professional AI training programs delivered or developed.</span></div><div className="stat-card"><strong>20+</strong><span>AI learning modules across public institutions, enterprises, and universities.</span></div></div></div>
        </div>
      </section>

      <section className="pale-section">
        <div className="section-container"><SectionHeading number="02" eyebrow="Core Focus" title="From opportunity to implementation" /><div className="focus-grid">{(content?.services.length ? content.services.map((service) => [service.title, service.short_description || service.description || '']) : CORE_FOCUS).map(([title, copy], index) => <article key={title} className={index === 1 ? 'dark' : ''}><span className="card-number">0{index + 1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></div>
      </section>

      <section id="work" className="dark-section">
        <div className="section-container">
          <div className="section-lead-visual"><SectionHeading number="03" eyebrow="Work" title="Selected Work" copy="A curated collection of AI systems, technical prototypes, and applied solution studies—centered on reasoning and measurable outcomes." inverse /><figure className="section-visual dark-visual"><img src="/images/selected-work-v2.webp" alt="Applied AI system connecting data pipelines, analytics, and model architecture" loading="lazy" decoding="async" /></figure></div>
          {usingFallback && <div className="fallback-notice" role="status">Showing curated portfolio content while the live API is unavailable. <button type="button" onClick={retry}>Retry live content</button></div>}
          {!content ? <LoadingBlock label="Loading selected work…" /> : featured.length ? <div className="project-grid featured-grid">{featured.map((project) => <ProjectCard key={String(project.id ?? project.slug)} project={project} featured />)}</div> : <EmptyBlock label="No featured projects are published yet." />}
          {content && <div className="all-work"><h3>All Projects</h3>{content.projects.length ? <div className="project-grid">{content.projects.map((project) => <ProjectCard key={String(project.id ?? project.slug)} project={project} />)}</div> : <EmptyBlock label="No projects are published yet." />}</div>}
        </div>
      </section>

      <section id="experience" className="light-section">
        <div className="section-container"><SectionHeading number="04" eyebrow="Experience" title="Applied work across engineering and enablement" />{!content ? <LoadingBlock /> : content.experiences.length ? <div className="timeline">{content.experiences.map((item) => <article key={String(item.id ?? `${item.company || item.organization}-${item.title || item.role}`)}><div>{item.logo && <img className="experience-logo" src={item.logo} alt={`${item.company || item.organization} logo`} />}<span className="eyebrow">{item.period || [item.start_date, item.end_date].filter(Boolean).join(' — ')}</span><h3>{item.title || item.role}</h3><strong>{item.company || item.organization}</strong></div><div><p>{item.content || item.description}</p><TagList values={item.highlights} /></div></article>)}</div> : <EmptyBlock label="Experience details will be published soon." />}</div>
      </section>

      <section id="skills" className="pale-section">
        <div className="section-container"><SectionHeading number="05" eyebrow="Capabilities" title="Skills & Certifications" /><div className="skills-cert-grid"><div><h3>Technical capabilities</h3>{!content ? <LoadingBlock /> : content.skills.length ? <div className="skill-groups">{Object.entries(groupSkills(content.skills)).map(([category, items]) => <div key={category}><span className="eyebrow">{category}</span><div className="tag-list large">{items?.map((skill) => <span key={String(skill.id ?? skill.name)}>{skill.name}{skill.proficiency || skill.level ? ` · ${skill.proficiency || skill.level}` : ''}</span>)}</div></div>)}</div> : <EmptyBlock label="Skills will be published soon." />}</div><div><h3>Certifications</h3>{!content ? <LoadingBlock /> : content.certifications.length ? <div className="cert-list">{content.certifications.map((certification) => <article key={String(certification.id ?? certification.title ?? certification.name)}>{certification.image && <img className="credential-image" src={certification.image} alt="" />}<h4>{certification.title || certification.name}</h4><p>{certification.company || certification.issuer}</p><span>{certification.issue_date || certification.issued_at}</span>{certification.credential_url && <a href={certification.credential_url} target="_blank" rel="noreferrer">View credential</a>}</article>)}</div> : <EmptyBlock label="Certifications will be published soon." />}</div></div></div>
      </section>

      <section id="research" className="research-section">
        <div className="section-container"><div className="section-lead-visual reverse"><figure className="section-visual"><img src="/images/research-experiments-v2.webp" alt="Scientific visualization of neural networks, retrieval paths, AI agents, and model evaluation" loading="lazy" decoding="async" /></figure><SectionHeading number="06" eyebrow="Research" title="Research & Experiments" copy="A technical space for documenting model behavior, system trade-offs, architecture choices, and practical implementation considerations." /></div><div className="research-grid">{RESEARCH_AREAS.map(([title, copy], index) => <article className={index === 0 || index === 4 ? 'dark' : ''} key={title}><h3>{title}</h3><p>{copy}</p></article>)}</div></div>
      </section>

      <section id="articles" className="light-section">
        <div className="section-container"><SectionHeading number="07" eyebrow="Writing" title="Articles & Technical Notes" />{!content ? <LoadingBlock /> : content.articles.length ? <div className="article-grid">{content.articles.map((article) => <article key={String(article.id ?? article.slug)}><span className="eyebrow">{article.published_at ? new Date(article.published_at).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Technical note'}</span><h3>{article.title}</h3><p>{article.excerpt}</p>{article.external_url ? <a className="card-link" href={article.external_url} target="_blank" rel="noreferrer">Read article <Icon name="arrow" /></a> : <Link className="card-link" to={`/articles/${article.slug}`}>Read article <Icon name="arrow" /></Link>}</article>)}</div> : <EmptyBlock label="No articles are published yet." />}</div>
      </section>

      <section id="contact" className="contact-section">
        <div className="section-container"><div className="contact-intro"><SectionHeading number="08" eyebrow="Inquiry" title="Discuss an AI Project" copy="Share the problem, desired outcome, and operating context. I review selected AI engineering, architecture, consulting, research, and training inquiries." /><a href={`mailto:${content?.settings?.contact_email || 'derajat03@gmail.com'}`}>{content?.settings?.contact_email || 'derajat03@gmail.com'}</a></div><InquiryForm /></div>
      </section>
    </PublicLayout>
  );
}
