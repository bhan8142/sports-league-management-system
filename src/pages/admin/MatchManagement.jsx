import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { useLeague } from '../../context/LeagueContext';
import { useMatch } from '../../context/MatchContext';
import { useToast } from '../../context/ToastContext';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/Badge';
import SearchBar from '../../components/common/SearchBar';
import EmptyState from '../../components/common/EmptyState';
import Pagination, { usePagination } from '../../components/common/Pagination';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { MATCH_STATUSES } from '../../data/dummyData';

const EMPTY = { leagueId: '', homeTeamId: '', awayTeamId: '', date: '', time: '', venue: '', status: 'Upcoming', homeScore: null, awayScore: null };

export default function MatchManagement() {
  const { leagues, teams } = useLeague();
  const { matches, addMatch, updateMatch, deleteMatch } = useMatch();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [leagueFilter, setLeagueFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const getTeam = (id) => teams.find(t => t.id === id);

  const filtered = matches.filter(m => {
    const ht = getTeam(m.homeTeamId);
    const at = getTeam(m.awayTeamId);
    const ms = `${ht?.name} ${at?.name} ${m.venue}`.toLowerCase().includes(search.toLowerCase());
    const mst = !statusFilter || m.status === statusFilter;
    const ml = !leagueFilter || m.leagueId === leagueFilter;
    return ms && mst && ml;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const { paginated, page, total, setPage } = usePagination(filtered, 8);

  const setField = (key, val) => { setForm(f => ({ ...f, [key]: val })); setErrors(e => ({ ...e, [key]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.leagueId) e.leagueId = 'Select a league';
    if (!form.homeTeamId) e.homeTeamId = 'Select home team';
    if (!form.awayTeamId) e.awayTeamId = 'Select away team';
    if (form.homeTeamId && form.awayTeamId && form.homeTeamId === form.awayTeamId) e.awayTeamId = 'Home and away teams must be different';
    if (!form.date) e.date = 'Date is required';
    if (!form.time) e.time = 'Time is required';
    return e;
  };

  const openAdd = () => { setForm(EMPTY); setEditing(null); setErrors({}); setShowModal(true); };
  const openEdit = (m) => { setForm({ ...m, homeScore: m.homeScore ?? '', awayScore: m.awayScore ?? '' }); setEditing(m.id); setErrors({}); setShowModal(true); };
  const openDelete = (id) => { setToDelete(id); setShowConfirm(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const payload = {
      ...form,
      homeScore: form.status !== 'Upcoming' && form.homeScore !== '' ? Number(form.homeScore) : null,
      awayScore: form.status !== 'Upcoming' && form.awayScore !== '' ? Number(form.awayScore) : null,
    };
    if (editing) { updateMatch(editing, payload); toast.success('Match updated!'); }
    else { addMatch(payload); toast.success('Match scheduled!'); }
    setShowModal(false);
  };

  const handleDelete = () => { deleteMatch(toDelete); toast.success('Match deleted!'); };

  const leagueTeams = form.leagueId ? teams.filter(t => t.leagueId === form.leagueId) : teams;

  return (
    <AdminLayout title="Match & Fixture Management">
      <div className="page-header">
        <div>
          <h2 className="section-title">Match & Fixture Management</h2>
          <p className="section-subtitle">Schedule and manage all matches</p>
        </div>
        <button className="btn-sport btn-sport-primary" onClick={openAdd}><FaPlus /> Schedule Match</button>
      </div>

      <div className="filter-bar mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search matches..." />
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {MATCH_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="filter-select" value={leagueFilter} onChange={e => setLeagueFilter(e.target.value)}>
          <option value="">All Leagues</option>
          {leagues.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="📅" title="No matches found" text="Schedule your first match." action={<button className="btn-sport btn-sport-primary" onClick={openAdd}><FaPlus /> Schedule Match</button>} />
      ) : (
        <>
          <div className="sp-table-wrap">
            <table className="sp-table">
              <thead>
                <tr><th>Match</th><th>League</th><th>Date & Time</th><th>Venue</th><th>Score</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {paginated.map(m => {
                  const ht = getTeam(m.homeTeamId);
                  const at = getTeam(m.awayTeamId);
                  const league = leagues.find(l => l.id === m.leagueId);
                  return (
                    <tr key={m.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <img src={ht?.logo} alt="" style={{ width: 24, height: 24, borderRadius: '50%' }} onError={e => e.target.style.display='none'} />
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{ht?.shortName || '?'}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>vs</span>
                          <img src={at?.logo} alt="" style={{ width: 24, height: 24, borderRadius: '50%' }} onError={e => e.target.style.display='none'} />
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{at?.shortName || '?'}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{league?.name}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{m.date}<br />{m.time}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 140 }}>{m.venue}</td>
                      <td>
                        {m.homeScore !== null
                          ? <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>{m.homeScore} - {m.awayScore}</span>
                          : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>}
                      </td>
                      <td><StatusBadge status={m.status} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn-sport-icon" onClick={() => openEdit(m)}><FaEdit size={14} /></button>
                          <button className="btn-sport-icon" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)' }} onClick={() => openDelete(m.id)}><FaTrash size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination current={page} total={total} onPage={setPage} />
        </>
      )}

      <Modal show={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Match' : 'Schedule Match'} size="lg">
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="row g-3">
              <div className="col-12"><div className="sp-form-group"><label className="sp-label">League *</label><select className="sp-input" value={form.leagueId} onChange={e => { setField('leagueId', e.target.value); setField('homeTeamId', ''); setField('awayTeamId', ''); }}><option value="">Select League</option>{leagues.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select>{errors.leagueId && <div className="sp-form-error">{errors.leagueId}</div>}</div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Home Team *</label><select className="sp-input" value={form.homeTeamId} onChange={e => setField('homeTeamId', e.target.value)}><option value="">Select Home Team</option>{leagueTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>{errors.homeTeamId && <div className="sp-form-error">{errors.homeTeamId}</div>}</div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Away Team *</label><select className="sp-input" value={form.awayTeamId} onChange={e => setField('awayTeamId', e.target.value)}><option value="">Select Away Team</option>{leagueTeams.filter(t => t.id !== form.homeTeamId).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>{errors.awayTeamId && <div className="sp-form-error">{errors.awayTeamId}</div>}</div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Date *</label><input className="sp-input" type="date" value={form.date} onChange={e => setField('date', e.target.value)} />{errors.date && <div className="sp-form-error">{errors.date}</div>}</div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Time *</label><input className="sp-input" type="time" value={form.time} onChange={e => setField('time', e.target.value)} />{errors.time && <div className="sp-form-error">{errors.time}</div>}</div></div>
              <div className="col-12"><div className="sp-form-group"><label className="sp-label">Venue</label><input className="sp-input" value={form.venue} onChange={e => setField('venue', e.target.value)} placeholder="Stadium, City" /></div></div>
              <div className="col-md-4"><div className="sp-form-group"><label className="sp-label">Status</label><select className="sp-input" value={form.status} onChange={e => setField('status', e.target.value)}>{MATCH_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div></div>
              {form.status !== 'Upcoming' && (
                <>
                  <div className="col-md-4"><div className="sp-form-group"><label className="sp-label">Home Score</label><input className="sp-input" type="number" min="0" value={form.homeScore || 0} onChange={e => setField('homeScore', e.target.value)} /></div></div>
                  <div className="col-md-4"><div className="sp-form-group"><label className="sp-label">Away Score</label><input className="sp-input" type="number" min="0" value={form.awayScore || 0} onChange={e => setField('awayScore', e.target.value)} /></div></div>
                </>
              )}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-sport btn-sport-outline" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn-sport btn-sport-primary">{editing ? 'Save Changes' : 'Schedule Match'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog show={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={handleDelete} message="Delete this match permanently?" />
    </AdminLayout>
  );
}
