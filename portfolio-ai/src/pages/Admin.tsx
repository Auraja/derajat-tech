import { createContext, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { apiDelete, apiGet, apiPost, apiWrite, toArray, unwrap } from '../api';
import type { MessageRecord, User } from '../types';
import { AdminNavLink, EmptyBlock, ErrorBlock, LoadingBlock } from '../components/Site';
import { Seo } from '../seo';

type AuthState = 'loading' | 'authenticated' | 'guest';

interface AuthValue {
  state: AuthState;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>('loading');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let active = true;
    apiGet<unknown>('/auth/me').then((payload) => {
      if (!active) return;
      setUser(unwrap<User>(payload));
      setState('authenticated');
    }).catch(() => { if (active) setState('guest'); });
    return () => { active = false; };
  }, []);

  const value = useMemo<AuthValue>(() => ({
    state,
    user,
    login: async (email, password) => {
      await apiPost('/auth/login', { email, password });
      const profile = unwrap<User>(await apiGet('/auth/me'));
      setUser(profile);
      setState('authenticated');
    },
    logout: async () => {
      try { await apiPost('/auth/logout'); } finally { setUser(null); setState('guest'); }
    },
  }), [state, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('Auth context is unavailable');
  return value;
}

function AdminLogin() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitting(true);
    setError('');
    try {
      await auth.login(String(data.get('email') ?? ''), String(data.get('password') ?? ''));
      const requested = (location.state as { from?: string } | null)?.from;
      navigate(requested?.startsWith('/admin') ? requested : '/admin', { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (auth.state === 'authenticated') return <Navigate to="/admin" replace />;
  return <div className="admin-login-page"><Seo title="Admin sign in" noindex /><div className="admin-login-card"><Link to="/" className="admin-brand">D.S.W.</Link><span className="eyebrow">Protected workspace</span><h1>Admin sign in</h1><p>Use an authorized portfolio account to continue.</p><form onSubmit={submit}><label className="form-field"><span>Email</span><input name="email" type="email" autoComplete="username" required /></label><label className="form-field"><span>Password</span><input name="password" type="password" autoComplete="current-password" required /></label>{error && <p className="validation-error" role="alert">{error}</p>}<button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</button></form><Link className="back-link" to="/">← Return to portfolio</Link></div></div>;
}

const NAV = [
  ['', 'Dashboard'],
  ['/work', 'Work'],
  ['/experience', 'Experience'],
  ['/services', 'Services'],
  ['/credentials', 'Credentials'],
  ['/messages', 'Messages'],
  ['/media', 'Media'],
  ['/settings', 'Settings'],
] as const;

function AdminLayout({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  return <div className="admin-shell"><Seo title="Portfolio Admin" noindex /><aside className={open ? 'open' : ''}><div className="admin-sidebar-head"><Link to="/admin" className="admin-brand">D.S.W.</Link><button type="button" aria-label="Close admin navigation" onClick={() => setOpen(false)}>×</button></div><p className="admin-user">{auth.user?.name || auth.user?.email || auth.user?.username || 'Administrator'}</p><nav aria-label="Admin navigation">{NAV.map(([path, label]) => <AdminNavLink key={label} to={`/admin${path}`}>{label}</AdminNavLink>)}</nav><button className="logout-button" type="button" onClick={() => void auth.logout()}>Sign out</button></aside><div className="admin-main"><header className="admin-mobile-header"><button type="button" onClick={() => setOpen(true)} aria-label="Open admin navigation">☰</button><span>Portfolio Admin</span></header><div className="admin-content">{children}</div></div>{open && <button className="admin-backdrop" type="button" aria-label="Close admin navigation" onClick={() => setOpen(false)} />}</div>;
}

function AdminGate() {
  const auth = useAuth();
  const location = useLocation();
  if (auth.state === 'loading') return <div className="admin-gate"><LoadingBlock label="Checking admin session…" /></div>;
  if (auth.state === 'guest') return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <AdminLayout><AdminRoutes /></AdminLayout>;
}

function valueFrom(object: Record<string, unknown>, keys: string[], fallback: unknown = 0) {
  for (const key of keys) if (object[key] !== undefined && object[key] !== null) return object[key];
  return fallback;
}

function AdminOverview() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { apiGet<unknown>('/admin/overview').then((payload) => setData(unwrap<Record<string, unknown>>(payload))).catch((requestError) => setError(requestError instanceof Error ? requestError.message : 'Overview unavailable.')); }, []);
  if (error) return <AdminPageHeader title="Dashboard" copy="Portfolio activity and recent inquiries." trailing={<ErrorBlock label={error} />} />;
  if (!data) return <><AdminPageHeader title="Dashboard" copy="Portfolio activity and recent inquiries." /><LoadingBlock /></>;
  const popularProject = valueFrom(data, ['popular_project', 'most_viewed_project'], 'No data yet');
  const popularDemo = valueFrom(data, ['popular_demo', 'most_run_demo'], 'No data yet');
  const recent = toArray<MessageRecord>(valueFrom(data, ['recent_messages'], []));
  return <><AdminPageHeader title="Dashboard" copy="Portfolio activity and recent inquiries." /><div className="overview-grid"><Metric label="Total portfolio views" value={valueFrom(data, ['total_portfolio_views', 'portfolio_views', 'total_views'])} /><Metric label="Demo runs" value={valueFrom(data, ['demo_runs', 'total_demo_runs'])} /><Metric label="Messages" value={valueFrom(data, ['messages', 'total_messages'])} /><Metric label="Popular project" value={typeof popularProject === 'object' ? String(valueFrom(popularProject as Record<string, unknown>, ['title', 'name'], 'No data yet')) : String(popularProject)} /><Metric label="Popular demo" value={typeof popularDemo === 'object' ? String(valueFrom(popularDemo as Record<string, unknown>, ['title', 'name'], 'No data yet')) : String(popularDemo)} /></div><section className="admin-panel"><h2>Recent messages</h2>{recent.length ? <div className="admin-table-scroll"><table><thead><tr><th>Name</th><th>Category</th><th>Status</th><th>Received</th></tr></thead><tbody>{recent.map((message) => <tr key={String(message.id)}><td>{message.name || message.email || 'Anonymous'}</td><td>{message.project_type || String(message.category || '—')}</td><td><StatusChip status={message.status} /></td><td>{formatDate(message.created_at)}</td></tr>)}</tbody></table></div> : <EmptyBlock label="No recent messages." />}</section></>;
}

function Metric({ label, value }: { label: string; value: unknown }) {
  return <article className="metric-card"><span>{label}</span><strong>{String(value ?? 0)}</strong></article>;
}

function AdminPageHeader({ title, copy, trailing }: { title: string; copy: string; trailing?: ReactNode }) {
  return <header className="admin-page-header"><div><span className="eyebrow">Portfolio CMS</span><h1>{title}</h1><p>{copy}</p></div>{trailing}</header>;
}

type FieldType = 'text' | 'textarea' | 'number' | 'date' | 'url' | 'checkbox' | 'select' | 'tags' | 'json';
interface FieldDefinition { name: string; label: string; type?: FieldType; required?: boolean; options?: string[]; placeholder?: string; full?: boolean }
interface ResourceConfig { endpoint: string; title: string; singular: string; description: string; fields: FieldDefinition[]; display: (record: Record<string, unknown>) => { title: string; subtitle?: string }; controls?: Array<'published' | 'featured' | 'display_order'> }

const PROJECT_FIELDS: FieldDefinition[] = [
  { name: 'title', label: 'Title', required: true },
  { name: 'role', label: 'Role' },
  { name: 'description', label: 'Description', type: 'textarea', full: true },
  { name: 'start_date', label: 'Start date', type: 'date' },
  { name: 'end_date', label: 'End date', type: 'date' },
  { name: 'project_url', label: 'Project URL', type: 'url' },
  { name: 'slug', label: 'Slug', required: true },
  { name: 'short_description', label: 'Short description', type: 'textarea', full: true, required: true },
  { name: 'problem', label: 'Problem', type: 'textarea', full: true },
  { name: 'solution', label: 'Solution', type: 'textarea', full: true },
  { name: 'technical_details', label: 'Technical details', type: 'textarea', full: true },
  { name: 'system_architecture', label: 'System architecture', type: 'textarea', full: true },
  { name: 'dataset_input', label: 'Dataset / input', type: 'textarea', full: true },
  { name: 'model', label: 'Model', type: 'textarea', full: true },
  { name: 'evaluation', label: 'Evaluation', type: 'textarea', full: true },
  { name: 'challenges', label: 'Challenges', type: 'textarea', full: true },
  { name: 'deployment', label: 'Deployment', type: 'textarea', full: true },
  { name: 'stack', label: 'Technical stack (comma separated)', type: 'tags', full: true },
  { name: 'metrics', label: 'Metrics (JSON object)', type: 'json', full: true },
  { name: 'thumbnail', label: 'Thumbnail URL', type: 'url' },
  { name: 'demo_url', label: 'Demo URL', type: 'url' },
  { name: 'github_url', label: 'GitHub URL', type: 'url' },
  { name: 'display_order', label: 'Display order', type: 'number' },
  { name: 'published', label: 'Published', type: 'checkbox' },
  { name: 'featured', label: 'Featured', type: 'checkbox' },
];

const RESOURCE_CONFIGS: Record<string, ResourceConfig> = {
  work: { endpoint: '/admin/work', title: 'Work', singular: 'Work item', description: 'Create engineering case studies and control publication, featured status, and order.', fields: PROJECT_FIELDS, display: (item) => ({ title: String(item.title || 'Untitled project'), subtitle: String(item.short_description || item.category || '') }), controls: ['published', 'featured', 'display_order'] },
  experience: { endpoint: '/admin/experiences', title: 'Experience', singular: 'Experience', description: 'Maintain professional roles, periods, descriptions, current status, and order.', fields: [{ name: 'company', label: 'Company / organization', required: true }, { name: 'logo', label: 'Logo URL', type: 'url' }, { name: 'employment_type', label: 'Employment type' }, { name: 'location', label: 'Location' }, { name: 'role', label: 'Role', required: true }, { name: 'description', label: 'Description', type: 'textarea', full: true }, { name: 'start_date', label: 'Start date', type: 'date' }, { name: 'end_date', label: 'End date', type: 'date' }, { name: 'current', label: 'Current role', type: 'checkbox' }, { name: 'display_order', label: 'Display order', type: 'number' }], display: (item) => ({ title: String(item.role || 'Untitled role'), subtitle: String(item.company || item.organization || '') }), controls: ['display_order'] },
  services: { endpoint: '/admin/services', title: 'Services', singular: 'Service', description: 'Manage services shown on the public portfolio.', fields: [{ name: 'title', label: 'Title', required: true }, { name: 'slug', label: 'Slug', required: true }, { name: 'description', label: 'Description', type: 'textarea', full: true }, { name: 'icon', label: 'Icon / image URL', type: 'url' }, { name: 'display_order', label: 'Display order', type: 'number' }, { name: 'published', label: 'Published', type: 'checkbox' }], display: (item) => ({ title: String(item.title || 'Untitled service'), subtitle: String(item.description || '') }), controls: ['published', 'display_order'] },
  skills: { endpoint: '/admin/skills', title: 'Skills', singular: 'Skill', description: 'Organize technical capabilities by category, proficiency, and display order.', fields: [{ name: 'name', label: 'Skill name', required: true }, { name: 'category', label: 'Category', required: true }, { name: 'proficiency', label: 'Proficiency (0–100)', type: 'number' }, { name: 'display_order', label: 'Display order', type: 'number' }], display: (item) => ({ title: String(item.name || 'Untitled skill'), subtitle: String(item.category || '') }), controls: ['display_order'] },
  credentials: { endpoint: '/admin/credentials', title: 'Credentials', singular: 'Credential', description: 'Publish certification credentials and issuer details.', fields: [{ name: 'title', label: 'Certification title', required: true }, { name: 'issuer', label: 'Issuer', required: true }, { name: 'image', label: 'Image URL', type: 'url' }, { name: 'description', label: 'Description', type: 'textarea', full: true }, { name: 'published', label: 'Published', type: 'checkbox' }, { name: 'issue_date', label: 'Issue date', type: 'date' }, { name: 'expires_on', label: 'Expiry date', type: 'date' }, { name: 'credential_id', label: 'Credential ID' }, { name: 'credential_url', label: 'Credential URL', type: 'url', full: true }, { name: 'display_order', label: 'Display order', type: 'number' }], display: (item) => ({ title: String(item.title || item.name || 'Untitled certification'), subtitle: String(item.issuer || '') }), controls: ['display_order'] },
  articles: { endpoint: '/admin/articles', title: 'Articles', singular: 'Article', description: 'Draft, feature, order, and publish technical writing.', fields: [{ name: 'title', label: 'Title', required: true }, { name: 'slug', label: 'Slug', required: true }, { name: 'excerpt', label: 'Excerpt', type: 'textarea', full: true }, { name: 'content', label: 'Article content', type: 'textarea', full: true }, { name: 'tags', label: 'Tags (comma separated)', type: 'tags', full: true }, { name: 'published_at', label: 'Publish date', type: 'date' }, { name: 'display_order', label: 'Display order', type: 'number' }, { name: 'featured', label: 'Featured', type: 'checkbox' }, { name: 'published', label: 'Published', type: 'checkbox' }], display: (item) => ({ title: String(item.title || 'Untitled article'), subtitle: String(item.excerpt || '') }), controls: ['published', 'featured', 'display_order'] },
  demos: { endpoint: '/admin/demos', title: 'AI Demos', singular: 'AI demo', description: 'Manage AI experiments, model type, configuration, enabled state, and order.', fields: [{ name: 'name', label: 'Name', required: true }, { name: 'slug', label: 'Slug', required: true }, { name: 'description', label: 'Description', type: 'textarea', full: true }, { name: 'model_type', label: 'Model type', required: true }, { name: 'config', label: 'Configuration (JSON object)', type: 'json', full: true }, { name: 'display_order', label: 'Display order', type: 'number' }, { name: 'enabled', label: 'Enabled', type: 'checkbox' }], display: (item) => ({ title: String(item.name || item.title || 'Untitled demo'), subtitle: String(item.model_type || '') }), controls: ['display_order'] },
};

function recordId(record: Record<string, unknown>) { return String(record.id ?? record.uuid ?? ''); }
function truthy(value: unknown) { return value === true || value === 1 || value === 'true'; }
function formatDate(value: unknown) { if (!value) return '—'; const date = new Date(String(value)); return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString(); }

function payloadFromForm(form: HTMLFormElement, fields: FieldDefinition[]) {
  const data = new FormData(form);
  const payload: Record<string, unknown> = {};
  fields.forEach((field) => {
    if (field.type === 'checkbox') payload[field.name] = data.has(field.name);
    else if (field.type === 'number') payload[field.name] = data.get(field.name) === '' ? 0 : Number(data.get(field.name));
    else if (field.type === 'tags') payload[field.name] = String(data.get(field.name) ?? '').split(',').map((item) => item.trim()).filter(Boolean);
    else if (field.type === 'json') {
      const raw = String(data.get(field.name) ?? '').trim();
      payload[field.name] = raw ? JSON.parse(raw) : {};
    }
    else payload[field.name] = String(data.get(field.name) ?? '').trim();
  });
  return payload;
}

function Field({ field, value }: { field: FieldDefinition; value: unknown }) {
  const textValue = Array.isArray(value) ? value.join(', ') : value && typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value ?? '');
  if (field.type === 'checkbox') return <label className="admin-checkbox"><input name={field.name} type="checkbox" defaultChecked={truthy(value)} /><span>{field.label}</span></label>;
  return <label className={`form-field ${field.full ? 'full' : ''}`}><span>{field.label}{field.required ? ' *' : ''}</span>{field.type === 'textarea' || field.type === 'json' ? <textarea name={field.name} rows={field.name === 'content' ? 12 : 5} defaultValue={textValue} required={field.required} placeholder={field.placeholder || (field.type === 'json' ? '{\n  "key": "value"\n}' : undefined)} /> : field.type === 'select' ? <select name={field.name} defaultValue={textValue}>{field.options?.map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input name={field.name} type={field.type === 'tags' ? 'text' : field.type || 'text'} defaultValue={textValue} required={field.required} placeholder={field.placeholder} />}</label>;
}

function AdminResourcePage({ config }: { config: ResourceConfig }) {
  const [records, setRecords] = useState<Record<string, unknown>[] | null>(null);
  const [editing, setEditing] = useState<Record<string, unknown> | null | undefined>(undefined);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setRecords(null);
    setError('');
    apiGet<unknown>(config.endpoint).then((payload) => { if (active) setRecords(toArray<Record<string, unknown>>(payload)); }).catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : 'Records could not be loaded.'); });
    return () => { active = false; };
  }, [attempt, config.endpoint]);

  const refresh = () => setAttempt((value) => value + 1);
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true); setError(''); setNotice('');
    const id = editing ? recordId(editing) : '';
    try {
      const payload = payloadFromForm(event.currentTarget, config.fields);
      if (id) await apiWrite(`${config.endpoint}/${encodeURIComponent(id)}`, 'PATCH', payload);
      else await apiPost(config.endpoint, payload);
      setNotice(`${config.singular} ${id ? 'updated' : 'created'} successfully.`);
      setEditing(undefined);
      refresh();
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Save failed.'); }
    finally { setSaving(false); }
  };
  const remove = async (record: Record<string, unknown>) => {
    const id = recordId(record); if (!id || !window.confirm(`Delete this ${config.singular.toLowerCase()}? This cannot be undone.`)) return;
    try { await apiDelete(`${config.endpoint}/${encodeURIComponent(id)}`); setNotice(`${config.singular} deleted.`); refresh(); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Delete failed.'); }
  };
  const quickUpdate = async (record: Record<string, unknown>, values: Record<string, unknown>) => {
    const id = recordId(record); if (!id) return;
    try { await apiWrite(`${config.endpoint}/${encodeURIComponent(id)}`, 'PATCH', values); refresh(); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Update failed.'); }
  };

  return <><AdminPageHeader title={config.title} copy={config.description} trailing={<button className="primary-button compact" type="button" onClick={() => setEditing({})}>Add {config.singular}</button>} />{notice && <div className="admin-notice" role="status">{notice}</div>}{error && <ErrorBlock label={error} onRetry={refresh} />}{editing !== undefined && <section className="admin-panel editor-panel"><div className="panel-heading"><h2>{recordId(editing || {}) ? `Edit ${config.singular}` : `New ${config.singular}`}</h2><button type="button" onClick={() => setEditing(undefined)}>Close</button></div><form className="admin-form" onSubmit={save} key={recordId(editing || {}) || 'new'}>{config.fields.map((field) => <Field key={field.name} field={field} value={editing?.[field.name]} />)}<div className="admin-form-actions"><button className="primary-button compact" disabled={saving} type="submit">{saving ? 'Saving…' : `Save ${config.singular}`}</button><button className="secondary-button compact" type="button" onClick={() => setEditing(undefined)}>Cancel</button></div></form></section>}{records === null && !error ? <LoadingBlock /> : records && records.length ? <section className="admin-panel resource-list"><div className="panel-heading"><h2>{records.length} {config.title.toLowerCase()}</h2><button className="text-button" type="button" onClick={refresh}>Refresh</button></div>{records.map((record) => { const display = config.display(record); return <article key={recordId(record) || display.title}><div className="resource-copy"><h3>{display.title}</h3>{display.subtitle && <p>{display.subtitle}</p>}<small>ID: {recordId(record) || 'Not returned'}</small></div>{config.controls && <div className="resource-controls">{config.controls.includes('published') && <button type="button" className={truthy(record.published ?? record.is_published) ? 'active' : ''} onClick={() => void quickUpdate(record, { published: !truthy(record.published ?? record.is_published) })}>{truthy(record.published ?? record.is_published) ? 'Published' : 'Draft'}</button>}{config.controls.includes('featured') && <button type="button" className={truthy(record.featured ?? record.is_featured) ? 'active' : ''} onClick={() => void quickUpdate(record, { featured: !truthy(record.featured ?? record.is_featured) })}>{truthy(record.featured ?? record.is_featured) ? 'Featured' : 'Not featured'}</button>}{config.controls.includes('display_order') && <label>Order <input aria-label={`Order for ${display.title}`} type="number" defaultValue={Number(record.display_order ?? record.order ?? 0)} onBlur={(event) => void quickUpdate(record, { display_order: Number(event.target.value) })} /></label>}</div>}<div className="row-actions"><button type="button" onClick={() => setEditing(record)}>Edit</button><button className="danger" type="button" onClick={() => void remove(record)}>Delete</button></div></article>; })}</section> : records && !error ? <EmptyBlock label={`No ${config.title.toLowerCase()} found.`} /> : null}</>;
}

const MESSAGE_STATUSES = ['new', 'read', 'replied', 'archived'];
function StatusChip({ status }: { status?: string }) { return <span className={`status-chip status-${status || 'new'}`}>{(status || 'new').replace('_', ' ')}</span>; }

function MessagesPage() {
  const [messages, setMessages] = useState<MessageRecord[] | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { apiGet<unknown>('/admin/messages').then((payload) => setMessages(toArray<MessageRecord>(payload))).catch((requestError) => setError(requestError instanceof Error ? requestError.message : 'Messages unavailable.')); }, [attempt]);
  const setStatus = async (message: MessageRecord, status: string) => { try { await apiWrite(`/admin/messages/${encodeURIComponent(String(message.id))}`, 'PATCH', { status }); setMessages((current) => current?.map((item) => item.id === message.id ? { ...item, status } : item) ?? null); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Status update failed.'); } };
  return <><AdminPageHeader title="Messages" copy="Review inquiries and move each conversation through a clear status." />{error && <ErrorBlock label={error} onRetry={() => setAttempt((value) => value + 1)} />}{messages === null && !error ? <LoadingBlock /> : messages?.length ? <div className="message-list">{messages.map((message) => <article className="admin-panel" key={String(message.id)}><div className="message-head"><div><span className="eyebrow">{String(message.category || message.project_type || 'Inquiry')}</span><h2>{message.name || 'Unnamed inquiry'}</h2><a href={`mailto:${message.email}`}>{message.email}</a>{message.company && <p>{message.company}</p>}</div><label className="message-status"><span>Status</span><select value={message.status || 'new'} onChange={(event) => void setStatus(message, event.target.value)}>{MESSAGE_STATUSES.map((status) => <option key={status} value={status}>{status.replace('_', ' ')}</option>)}</select></label></div><div className="message-details"><span><b>Budget</b>{message.budget_range || '—'}</span><span><b>Timeline</b>{message.timeline || '—'}</span><span><b>Received</b>{formatDate(message.created_at)}</span></div>{message.subject && <h3>{String(message.subject)}</h3>}<p className="message-body">{message.message || 'No message supplied.'}</p></article>)}</div> : messages && <EmptyBlock label="No inquiries received yet." />}</>;
}

function MediaPage() {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [error, setError] = useState('');
  const load = () => apiGet<unknown>('/admin/media').then((value) => setItems(toArray(value))).catch((reason) => setError(reason instanceof Error ? reason.message : 'Media unavailable.'));
  useEffect(() => { void load(); }, []);
  const upload = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const data = new FormData(event.currentTarget); try { await apiPost('/admin/media', data); event.currentTarget.reset(); await load(); } catch (reason) { setError(reason instanceof Error ? reason.message : 'Upload failed.'); } };
  const remove = async (id: unknown) => { if (!window.confirm('Delete this unused image?')) return; try { await apiDelete(`/admin/media/${encodeURIComponent(String(id))}`); await load(); } catch (reason) { setError(reason instanceof Error ? reason.message : 'Delete failed.'); } };
  return <><AdminPageHeader title="Media" copy="Upload validated portfolio images and remove only assets that are not in use." />{error && <ErrorBlock label={error} />}<section className="admin-panel"><form onSubmit={upload}><input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" required /> <button className="primary-button compact">Upload image</button></form></section><div className="project-grid">{items.map((item) => <article className="admin-panel" key={String(item.id)}><img src={String(item.url)} alt={String(item.original_name)} style={{maxWidth: '100%', maxHeight: 180}} /><h3>{String(item.original_name)}</h3><p>{String(item.width)} × {String(item.height)} · {String(item.size)} bytes</p><button className="danger-button compact" onClick={() => void remove(item.id)}>Delete</button></article>)}</div></>;
}

function SettingsPage() {
  const auth = useAuth();
  const [settings, setSettings] = useState<Record<string, unknown> | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { apiGet<unknown>('/admin/settings').then((payload) => setSettings(unwrap<Record<string, unknown>>(payload))).catch((requestError) => setError(requestError instanceof Error ? requestError.message : 'Settings unavailable.')); }, []);
  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get('new_password') !== data.get('confirm_password')) { setError('New password confirmation does not match.'); return; }
    setError('');
    try {
      await apiPost('/admin/settings/password', { current_password: data.get('current_password'), new_password: data.get('new_password') });
      setNotice('Password updated. Sign in again with the new password.');
      form.reset();
      await auth.logout();
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Password update failed.'); }
  };
  const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    const payload = Object.fromEntries(data.entries());
    try { const updated = unwrap<Record<string, unknown>>(await apiWrite('/admin/settings', 'PUT', payload)); setSettings(updated); setNotice('Site settings updated.'); setError(''); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Settings update failed.'); }
  };
  return <><AdminPageHeader title="Settings" copy="Review operational settings and manage account security." />{notice && <div className="admin-notice">{notice}</div>}{error && <ErrorBlock label={error} />}{!settings && !error ? <LoadingBlock /> : settings && <div className="settings-grid"><section className="admin-panel"><h2>Site settings</h2><form className="admin-form single" onSubmit={saveSettings}>{['site_title','hero_title','hero_description','contact_email','linkedin_url','github_url','availability_text'].map((key) => <label className="form-field" key={key}><span>{key.replaceAll('_', ' ')}</span>{key === 'hero_description' ? <textarea name={key} defaultValue={String(settings[key] ?? '')} rows={4} /> : <input name={key} defaultValue={String(settings[key] ?? '')} type={key.includes('url') ? 'url' : key === 'contact_email' ? 'email' : 'text'} />}</label>)}<button className="primary-button compact" type="submit">Save site settings</button></form></section><section className="admin-panel"><h2>Update password</h2><form className="admin-form single" onSubmit={changePassword}><label className="form-field"><span>Current password</span><input type="password" name="current_password" minLength={8} required autoComplete="current-password" /></label><label className="form-field"><span>New password</span><input type="password" name="new_password" minLength={16} required autoComplete="new-password" /></label><label className="form-field"><span>Confirm new password</span><input type="password" name="confirm_password" minLength={16} required autoComplete="new-password" /></label><button className="primary-button compact" type="submit">Update password</button></form></section></div>}</>;
}

function AdminRoutes() {
  return <Routes><Route index element={<AdminOverview />} /><Route path="work" element={<AdminResourcePage config={RESOURCE_CONFIGS.work} />} /><Route path="experience" element={<AdminResourcePage config={RESOURCE_CONFIGS.experience} />} /><Route path="services" element={<AdminResourcePage config={RESOURCE_CONFIGS.services} />} /><Route path="credentials" element={<AdminResourcePage config={RESOURCE_CONFIGS.credentials} />} /><Route path="messages" element={<MessagesPage />} /><Route path="media" element={<MediaPage />} /><Route path="settings" element={<SettingsPage />} /><Route path="*" element={<Navigate to="/admin" replace />} /></Routes>;
}

export function AdminApp() {
  return <AuthProvider><Routes><Route path="login" element={<AdminLogin />} /><Route path="*" element={<AdminGate />} /></Routes></AuthProvider>;
}
