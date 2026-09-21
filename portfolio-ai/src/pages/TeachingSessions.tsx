import { useEffect, useState, type FormEvent } from 'react';
import { apiDelete, apiGet, apiPost, apiWrite, toArray } from '../api';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/Site';

type Activity = { type: string; startDate: string; endDate: string; mode?: string; notes?: string };
type Session = { id?: string; title: string; activities: Activity[]; participantCount?: number | null; participantLabel?: string | null; location?: string | null; instructors: string[]; status: string; notes?: string | null; source?: string };
const emptySession: Session = { title: '', activities: [{ type: 'training', startDate: '', endDate: '' }], participantLabel: '', location: '', instructors: [], status: 'planned', notes: '' };

function dates(item: Session) { return item.activities.flatMap((a) => [a.startDate, a.endDate]).filter(Boolean).sort(); }
function overlap(a: Activity, b: Activity) { return a.startDate <= b.endDate && b.startDate <= a.endDate; }
function conflicts(items: Session[]) {
  const result = new Set<string>();
  items.forEach((item, i) => items.slice(i + 1).forEach((other) => {
    if (item.instructors.some((name) => other.instructors.includes(name)) && item.activities.some((a) => other.activities.some((b) => overlap(a, b)))) {
      if (item.id) result.add(item.id); if (other.id) result.add(other.id);
    }
  }));
  return result;
}

export function TeachingSessionsPage() {
  const [items, setItems] = useState<Session[] | null>(null);
  const [editing, setEditing] = useState<Session | null>(null);
  const [json, setJson] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [view, setView] = useState<'list' | 'gantt'>('list');
  const [month, setMonth] = useState('2026-09');
  const load = () => apiGet<unknown>('/admin/teaching-sessions').then((payload) => setItems(toArray<Session>(payload))).catch((e) => setError(e instanceof Error ? e.message : 'Jadwal tidak dapat dimuat.'));
  useEffect(() => { void load(); }, []);
  const conflictIds = conflicts(items || []);
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!editing) return;
    try {
      const payload = { ...editing, participantCount: editing.participantCount ? Number(editing.participantCount) : null, instructors: editing.instructors.filter(Boolean) };
      if (!payload.title || !payload.instructors.length || !payload.activities[0].startDate) throw new Error('Nama program, pengajar, dan tanggal wajib diisi.');
      if (editing.id) await apiWrite(`/admin/teaching-sessions/${editing.id}`, 'PATCH', payload); else await apiPost('/admin/teaching-sessions', payload);
      setEditing(null); setNotice('Sesi mengajar tersimpan.'); await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Sesi gagal disimpan.'); }
  };
  const importJson = async () => {
    try { const payload = JSON.parse(json); if (!Array.isArray(payload.sessions) || !payload.sessions.length) throw new Error('JSON harus memiliki array sessions.'); await apiPost('/admin/teaching-sessions/import', payload); setJson(''); setNotice('JSON berhasil diimport.'); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'JSON tidak valid.'); }
  };
  const remove = async (item: Session) => { if (!item.id || !window.confirm(`Hapus ${item.title}?`)) return; try { await apiDelete(`/admin/teaching-sessions/${item.id}`); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'Sesi gagal dihapus.'); } };
  const monthStart = `${month}-01`; const monthEnd = `${month}-31`;
  return <>
    <header className="admin-page-header"><div><span className="eyebrow">Teaching operations</span><h1>Jadwal Mengajar</h1><p>Kelola sesi, import JSON dari AI eksternal, dan pantau bentrok pengajar.</p></div><button className="primary-button compact" type="button" onClick={() => setEditing({ ...emptySession, activities: [{ ...emptySession.activities[0] }] })}>Tambah Manual</button></header>
    {notice && <div className="admin-notice" role="status">{notice}</div>}{error && <ErrorBlock label={error} onRetry={() => { setError(''); void load(); }} />}
    <section className="admin-panel"><div className="panel-heading"><div><h2>Import JSON</h2><p>AI eksternal menghasilkan JSON; aplikasi hanya memvalidasi dan menyimpan.</p></div><button className="secondary-button compact" type="button" onClick={() => setJson(JSON.stringify({ month: 9, year: 2026, sessions: [] }, null, 2))}>Gunakan template</button></div><textarea className="schedule-json" rows={8} value={json} onChange={(event) => setJson(event.target.value)} placeholder={'{\n  "month": 9,\n  "year": 2026,\n  "sessions": []\n}'} /><button className="primary-button compact" type="button" disabled={!json.trim()} onClick={() => void importJson()}>Validasi & Import JSON</button></section>
    <div className="schedule-toolbar"><div><button className="secondary-button compact" type="button" onClick={() => setView('list')}>Daftar Sesi</button> <button className="secondary-button compact" type="button" onClick={() => setView('gantt')}>Gantt Chart</button></div><label className="schedule-month">Bulan <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label></div>
    {items === null ? <LoadingBlock /> : view === 'list' ? <section className="admin-panel"><div className="panel-heading"><h2>{items.length} sesi mengajar</h2></div>{items.length ? <div className="admin-table-scroll"><table><thead><tr><th>Program</th><th>Tanggal</th><th>Peserta</th><th>Lokasi</th><th>Pengajar</th><th>Status</th><th /></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td><strong>{item.title}</strong>{conflictIds.has(item.id || '') && <span className="conflict-badge">Bentrok</span>}</td><td>{dates(item).filter((value, index, all) => index === 0 || value !== all[index - 1]).join(' – ') || '—'}</td><td>{item.participantLabel || item.participantCount || '—'}</td><td>{item.location || '—'}</td><td>{item.instructors.join(', ')}</td><td>{item.status}</td><td><button className="text-button" type="button" onClick={() => setEditing(item)}>Edit</button> <button className="danger text-button" type="button" onClick={() => void remove(item)}>Hapus</button></td></tr>)}</tbody></table></div> : <EmptyBlock label="Belum ada sesi mengajar." />}</section> : <section className="admin-panel"><div className="gantt-head"><span>Program</span><span>{month}</span></div><div className="gantt-grid">{items.map((item) => <div className="gantt-row" key={item.id}><strong>{item.title}</strong><div className="gantt-track">{item.activities.filter((a) => a.endDate >= monthStart && a.startDate <= monthEnd).map((activity) => <span className={`gantt-bar ${conflictIds.has(item.id || '') ? 'has-conflict' : ''}`} key={`${activity.type}-${activity.startDate}`} title={`${activity.type}: ${activity.startDate} – ${activity.endDate}`}>{activity.type}</span>)}</div></div>)}</div></section>}
    {editing && <section className="admin-panel editor-panel"><div className="panel-heading"><h2>{editing.id ? 'Edit Sesi' : 'Tambah Sesi Manual'}</h2><button type="button" onClick={() => setEditing(null)}>Tutup</button></div><form className="admin-form" onSubmit={save}><label className="form-field full"><span>Nama program *</span><input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required /></label><label className="form-field"><span>Jumlah peserta</span><input type="number" value={editing.participantCount ?? ''} onChange={(e) => setEditing({ ...editing, participantCount: e.target.value ? Number(e.target.value) : null })} /></label><label className="form-field"><span>Keterangan peserta</span><input value={editing.participantLabel || ''} onChange={(e) => setEditing({ ...editing, participantLabel: e.target.value })} /></label><label className="form-field"><span>Lokasi</span><input value={editing.location || ''} onChange={(e) => setEditing({ ...editing, location: e.target.value })} /></label><label className="form-field"><span>Pengajar (pisahkan koma) *</span><input value={editing.instructors.join(', ')} onChange={(e) => setEditing({ ...editing, instructors: e.target.value.split(',').map((v) => v.trim()) })} required /></label><label className="form-field"><span>Status</span><select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}><option value="planned">Direncanakan</option><option value="ongoing">Berlangsung</option><option value="completed">Selesai</option><option value="cancelled">Dibatalkan</option></select></label>{editing.activities.map((activity, index) => <div className="activity-fields" key={index}><label className="form-field"><span>Aktivitas</span><input value={activity.type} onChange={(e) => { const activities = [...editing.activities]; activities[index] = { ...activity, type: e.target.value }; setEditing({ ...editing, activities }); }} /></label><label className="form-field"><span>Mulai *</span><input type="date" value={activity.startDate} onChange={(e) => { const activities = [...editing.activities]; activities[index] = { ...activity, startDate: e.target.value }; setEditing({ ...editing, activities }); }} required /></label><label className="form-field"><span>Selesai *</span><input type="date" value={activity.endDate} onChange={(e) => { const activities = [...editing.activities]; activities[index] = { ...activity, endDate: e.target.value }; setEditing({ ...editing, activities }); }} required /></label></div>)}<button className="secondary-button compact" type="button" onClick={() => setEditing({ ...editing, activities: [...editing.activities, { type: 'sertifikasi', startDate: '', endDate: '' }] })}>Tambah Aktivitas</button><div className="admin-form-actions"><button className="primary-button compact" type="submit">Simpan Sesi</button><button className="secondary-button compact" type="button" onClick={() => setEditing(null)}>Batal</button></div></form></section>}
  </>;
}
