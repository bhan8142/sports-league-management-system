import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { useLeague } from '../../context/LeagueContext';
import { useToast } from '../../context/ToastContext';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import SearchBar from '../../components/common/SearchBar';
import EmptyState from '../../components/common/EmptyState';
import Pagination, { usePagination } from '../../components/common/Pagination';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { POSITIONS } from '../../data/dummyData';

const EMPTY = { name: '', teamId: '', leagueId: '', position: 'Forward', jerseyNumber: '', age: '', nationality: '', goals: 0, assists: 0, matchesPlayed: 0, yellowCards: 0, redCards: 0 };

export default function PlayerManagement() {
  const { leagues, teams, players, addPlayer, updatePlayer, deletePlayer } = useLeague();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [teamFilter, setTeamFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const filtered = players.filter(p => {
    const ms = p.name.toLowerCase().includes(search.toLowerCase()) || p.position.toLowerCase().includes(search.toLowerCase()) || p.nationality?.toLowerCase().includes(search.toLowerCase());
    const mt = !teamFilter || p.teamId === teamFilter;
    return ms && mt;
  });
  const { paginated, page, total, setPage } = usePagination(filtered, 10);

  const setField = (key, val) => { setForm(f => ({ ...f, [key]: val })); setErrors(e => ({ ...e, [key]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Player name required';
    if (!form.teamId) e.teamId = 'Please select a team';
    return e;
  };

  const openAdd = () => { setForm(EMPTY); setEditing(null); setErrors({}); setShowModal(true); };
  const openEdit = (p) => { setForm({ ...p }); setEditing(p.id); setErrors({}); setShowModal(true); };
  const openDelete = (id) => { setToDelete(id); setShowConfirm(true); };

  const handleTeamChange = (teamId) => {
    const team = teams.find(t => t.id === teamId);
    setField('teamId', teamId);
    if (team) setField('leagueId', team.leagueId);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${form.name.replace(/\s/g, '')}&backgroundColor=0ea5e9`;
    if (editing) {
      updatePlayer(editing, form);
      toast.success('Player updated!');
    } else {
      addPlayer({ ...form, avatar });
      toast.success('Player added!');
    }
    setShowModal(false);
  };

  const handleDelete = () => { deletePlayer(toDelete); toast.success('Player deleted!'); };

  const getTeamName = (id) => teams.find(t => t.id === id)?.name || 'Unknown';

  const posColor = { Forward: '#ef4444', Midfielder: '#0ea5e9', Defender: '#22c55e', Goalkeeper: '#f97316' };

  return (
    <AdminLayout title="Player Management">
      <div className="page-header">
        <div>
          <h2 className="section-title">Player Management</h2>
          <p className="section-subtitle">Manage all players and their profiles</p>
        </div>
        <button className="btn-sport btn-sport-primary" onClick={openAdd}><FaPlus /> Add Player</button>
      </div>

      <div className="filter-bar mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search players..." />
        <select className="filter-select" value={teamFilter} onChange={e => setTeamFilter(e.target.value)}>
          <option value="">All Teams</option>
          {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="⚽" title="No players found" text="Add your first player." action={<button className="btn-sport btn-sport-primary" onClick={openAdd}><FaPlus /> Add Player</button>} />
      ) : (
        <>
          <div className="sp-table-wrap">
            <table className="sp-table">
              <thead>
                <tr><th>#</th><th>Player</th><th>Team</th><th>Position</th><th>Age</th><th>Nationality</th><th>Goals</th><th>Assists</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {paginated.map(p => (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>#{p.jerseyNumber}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img src={p.avatar} alt={p.name} className="avatar-sm" style={{ borderRadius: '50%' }} onError={e => { e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.id}`; }} />
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{getTeamName(p.teamId)}</td>
                    <td>
                      <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: '99px', background: `${posColor[p.position] || '#0ea5e9'}20`, color: posColor[p.position] || '#0ea5e9', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {p.position}
                      </span>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{p.age}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{p.nationality}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-orange)' }}>{p.goals}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>{p.assists}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-sport-icon" onClick={() => openEdit(p)}><FaEdit size={14} /></button>
                        <button className="btn-sport-icon" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)' }} onClick={() => openDelete(p.id)}><FaTrash size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination current={page} total={total} onPage={setPage} />
        </>
      )}

      <Modal show={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Player' : 'Add Player'} size="lg">
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="row g-3">
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Full Name *</label><input className="sp-input" value={form.name} onChange={e => setField('name', e.target.value)} placeholder="Player name" />{errors.name && <div className="sp-form-error">{errors.name}</div>}</div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Team *</label><select className="sp-input" value={form.teamId} onChange={e => handleTeamChange(e.target.value)}><option value="">Select Team</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>{errors.teamId && <div className="sp-form-error">{errors.teamId}</div>}</div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Position</label><select className="sp-input" value={form.position} onChange={e => setField('position', e.target.value)}>{POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}</select></div></div>
              <div className="col-md-3"><div className="sp-form-group"><label className="sp-label">Jersey #</label><input className="sp-input" type="number" value={form.jerseyNumber} onChange={e => setField('jerseyNumber', e.target.value)} placeholder="#" /></div></div>
              <div className="col-md-3"><div className="sp-form-group"><label className="sp-label">Age</label><input className="sp-input" type="number" value={form.age} onChange={e => setField('age', e.target.value)} placeholder="Age" /></div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Nationality</label><input className="sp-input" value={form.nationality} onChange={e => setField('nationality', e.target.value)} placeholder="Country" /></div></div>
              <div className="col-md-6">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="sp-form-group"><label className="sp-label">Goals</label><input className="sp-input" type="number" value={form.goals} onChange={e => setField('goals', +e.target.value)} /></div>
                  <div className="sp-form-group"><label className="sp-label">Assists</label><input className="sp-input" type="number" value={form.assists} onChange={e => setField('assists', +e.target.value)} /></div>
                </div>
              </div>
              <div className="col-md-6">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div className="sp-form-group"><label className="sp-label">Played</label><input className="sp-input" type="number" value={form.matchesPlayed} onChange={e => setField('matchesPlayed', +e.target.value)} /></div>
                  <div className="sp-form-group"><label className="sp-label">Yellow</label><input className="sp-input" type="number" value={form.yellowCards} onChange={e => setField('yellowCards', +e.target.value)} /></div>
                  <div className="sp-form-group"><label className="sp-label">Red</label><input className="sp-input" type="number" value={form.redCards} onChange={e => setField('redCards', +e.target.value)} /></div>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-sport btn-sport-outline" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn-sport btn-sport-primary">{editing ? 'Save Changes' : 'Add Player'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog show={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={handleDelete} message="Delete this player permanently?" />
    </AdminLayout>
  );
}
