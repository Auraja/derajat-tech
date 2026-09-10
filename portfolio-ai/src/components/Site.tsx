import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

const ICON_PATHS: Record<string, string> = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  arrow: 'M5 12h14m-5-5 5 5-5 5',
  upload: 'M12 16V4m-5 5 5-5 5 5M5 20h14',
  chart: 'M4 19V9m6 10V5m6 14v-7m4 7H2',
  brain: 'M9.5 4A3.5 3.5 0 0 0 6 7.5v.7a3 3 0 0 0-1 5.6 3.5 3.5 0 0 0 4.5 5.3M14.5 4A3.5 3.5 0 0 1 18 7.5v.7a3 3 0 0 1 1 5.6 3.5 3.5 0 0 1-4.5 5.3M9.5 4v16m5-16v16M6 9h3.5m5 0H18M5.2 14h4.3m5 0h4.3',
};

export function Icon({ name, className = '' }: { name: string; className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON_PATHS[name] ?? ICON_PATHS.arrow} /></svg>;
}

const publicLinks = [
  { to: '/#about', label: 'About' },
  { to: '/#work', label: 'Work' },
  { to: '/#experience', label: 'Experience' },
  { to: '/#articles', label: 'Articles' },
  { to: '/lab', label: 'AI Lab' },
  { to: '/#contact', label: 'Contact' },
];

type PublicSettings = { site_name?: string; logo?: string; contact_email?: string; github_url?: string; linkedin_url?: string; cv_url?: string; resume_url?: string } | null;

export function SiteHeader({ settings }: { settings?: PublicSettings }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const visit = (to: string) => {
    setOpen(false);
    const [pathname, hash] = to.split('#');
    if (pathname && pathname !== location.pathname) {
      navigate(to);
      return;
    }
    if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else navigate(pathname || '/');
  };

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" to="/">{settings?.logo && <img src={settings.logo} alt="" />} {settings?.site_name || 'Derajat Salim Wibowo'}</Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {publicLinks.map((item) => <button key={item.to} type="button" onClick={() => visit(item.to)}>{item.label}</button>)}
        </nav>
        <button className="menu-button" type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} onClick={() => setOpen((value) => !value)}><Icon name={open ? 'close' : 'menu'} /></button>
      </div>
      {open && <nav className="mobile-nav" aria-label="Mobile navigation">{publicLinks.map((item) => <button key={item.to} type="button" onClick={() => visit(item.to)}>{item.label}</button>)}</nav>}
    </header>
  );
}

export function SiteFooter({ settings }: { settings?: PublicSettings }) {
  return (
    <footer className="site-footer">
      <div className="site-footer-grid">
        <div><strong className="footer-brand">D.S.W.</strong><p>AI engineering, solution architecture, applied research, and practical AI education.</p></div>
        <div><span className="eyebrow muted">Navigate</span><Link to="/">Portfolio</Link><Link to="/lab">AI Lab</Link></div>
        <div><span className="eyebrow muted">Connect</span><a href={settings?.linkedin_url || 'https://www.linkedin.com/in/derajat-salim-wibowo/'} target="_blank" rel="noreferrer">LinkedIn</a><a href={settings?.github_url || 'https://github.com/Auraja'} target="_blank" rel="noreferrer">GitHub</a>{(settings?.cv_url || settings?.resume_url) && <a href={settings.cv_url || settings.resume_url} target="_blank" rel="noreferrer">CV</a>}</div>
        <div className="footer-status"><span className="eyebrow muted">Status</span><p><i className="status-dot" /> Open to selected collaborations</p><a href={`mailto:${settings?.contact_email || 'derajat03@gmail.com'}`}>{settings?.contact_email || 'derajat03@gmail.com'}</a></div>
      </div>
      <div className="footer-legal"><span>© 2026 Derajat Salim Wibowo. All Rights Reserved.</span><span>AI Engineer &amp; Solutions Consultant</span></div>
    </footer>
  );
}

export function PublicLayout({ children, settings }: { children: ReactNode; settings?: PublicSettings }) {
  return <div className="app-shell"><SiteHeader settings={settings} /><main>{children}</main><SiteFooter settings={settings} /></div>;
}

export function LoadingBlock({ label = 'Loading content…' }: { label?: string }) {
  return <div className="state-card loading-state" role="status"><span className="spinner" />{label}</div>;
}

export function EmptyBlock({ label }: { label: string }) {
  return <div className="state-card empty-state">{label}</div>;
}

export function ErrorBlock({ label, onRetry }: { label: string; onRetry?: () => void }) {
  return <div className="state-card error-state" role="alert"><span>{label}</span>{onRetry && <button className="text-button" type="button" onClick={onRetry}>Try again</button>}</div>;
}

export function TagList({ values }: { values: string[] | string | undefined }) {
  const items = Array.isArray(values) ? values : typeof values === 'string' ? values.split(',').map((item) => item.trim()).filter(Boolean) : [];
  return <div className="tag-list">{items.map((item) => <span key={item}>{item}</span>)}</div>;
}

export function BackLink({ to = '/', children = 'Back to portfolio' }: { to?: string; children?: ReactNode }) {
  return <Link className="back-link" to={to}>← {children}</Link>;
}

export function SectionHeading({ number, eyebrow, title, copy, inverse = false }: { number?: string; eyebrow: string; title: string; copy?: string; inverse?: boolean }) {
  return <div className={`section-heading ${inverse ? 'inverse' : ''}`}><span className="eyebrow">{number ? `[${number}] ` : ''}{eyebrow}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</div>;
}

export function AdminNavLink({ to, children }: { to: string; children: ReactNode }) {
  return <NavLink to={to} end={to === '/admin'} className={({ isActive }) => isActive ? 'active' : ''}>{children}</NavLink>;
}
