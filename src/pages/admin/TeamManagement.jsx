import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { useLeague } from '../../context/LeagueContext';
import { useToast } from '../../context/ToastContext';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import SearchBar from '../../components/common/SearchBar';
import EmptyState from '../../components/common/EmptyState';
import Pagination, { usePagination } from '../../components/common/Pagination';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';

const EMPTY = { name: '', shortName: '', leagueId: '', coach: '', city: '', stadium: '', founded: '', description: '', primaryColor: '#0ea5e9' };

export default function TeamManagement() {
  const { leagues, teams, addTeam, updateTeam, deleteTeam } = useLeague();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [leagueFilter, setLeagueFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const filtered = teams.filter(t => {
    const ms = t.name.toLowerCase().includes(search.toLowerCase()) || t.city?.toLowerCase().includes(search.toLowerCase());
    const ml = !leagueFilter || t.leagueId === leagueFilter;
    return ms && ml;
  });
  const { paginated, page, total, setPage } = usePagination(filtered, 8);

  const setField = (key, val) => { setForm(f => ({ ...f, [key]: val })); setErrors(e => ({ ...e, [key]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Team name is required';
    if (!form.leagueId) e.leagueId = 'Please select a league';
    return e;
  };

  const openAdd = () => { setForm(EMPTY); setEditing(null); setErrors({}); setShowModal(true); };
  const openEdit = (t) => { setForm({ ...t }); setEditing(t.id); setErrors({}); setShowModal(true); };
  const openDelete = (id) => { setToDelete(id); setShowConfirm(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const logo = `https://api.dicebear.com/7.x/shapes/svg?seed=${form.name.replace(/\s/g, '')}&backgroundColor=${form.primaryColor.replace('#', '')}&shape=circle`;
    if (editing) {
      updateTeam(editing, { ...form, logo });
      toast.success('Team updated!');
    } else {
      addTeam({ ...form, logo });
      toast.success('Team created!');
    }
    setShowModal(false);
  };

  const handleDelete = () => { deleteTeam(toDelete); toast.success('Team deleted!'); };

  const getLeagueName = (id) => leagues.find(l => l.id === id)?.name || 'Unknown';

  return (
    <AdminLayout title="Team Management">
      <div className="page-header">
        <div>
          <h2 className="section-title">Team Management</h2>
          <p className="section-subtitle">Manage all teams across leagues</p>
        </div>
        <button className="btn-sport btn-sport-primary" onClick={openAdd}><FaPlus /> Add Team</button>
      </div>

      <div className="filter-bar mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search teams..." />
        <select className="filter-select" value={leagueFilter} onChange={e => setLeagueFilter(e.target.value)}>
          <option value="">All Leagues</option>
          {leagues.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="👥" title="No teams found" text="Add your first team to get started." action={<button className="btn-sport btn-sport-primary" onClick={openAdd}><FaPlus /> Add Team</button>} />
      ) : (
        <>
          <div className="sp-table-wrap">
            <table className="sp-table">
              <thead>
                <tr><th>Team</th><th>League</th><th>Coach</th><th>City</th><th>Stadium</th><th>Players</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {paginated.map(team => (
                  <tr key={team.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img src={team.logo} alt={team.name} className="team-logo-sm" onError={e => { e.target.src = `https://api.dicebear.com/7.x/shapes/svg?seed=${team.id}`; }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{team.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{team.shortName}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{getLeagueName(team.leagueId)}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{team.coach}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{team.city}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{team.stadium}</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent-blue)' }}>{team.totalPlayers || 0}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-sport-icon" onClick={() => openEdit(team)} title="Edit"><FaEdit size={14} /></button>
                        <button className="btn-sport-icon" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)' }} onClick={() => openDelete(team.id)} title="Delete"><FaTrash size={14} /></button>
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

      <Modal show={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Team' : 'Add New Team'} size="lg">
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="row g-3">
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Team Name *</label><input className="sp-input" value={form.name} onChange={e => setField('name', e.target.value)} placeholder="e.g. Blue Tigers FC" />{errors.name && <div className="sp-form-error">{errors.name}</div>}</div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Short Name</label><input className="sp-input" value={form.shortName} onChange={e => setField('shortName', e.target.value)} placeholder="e.g. BTF" /></div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">League *</label><select className="sp-input" value={form.leagueId} onChange={e => setField('leagueId', e.target.value)}><option value="">Select League</option>{leagues.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select>{errors.leagueId && <div className="sp-form-error">{errors.leagueId}</div>}</div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Coach</label><input className="sp-input" value={form.coach} onChange={e => setField('coach', e.target.value)} placeholder="Head Coach Name" /></div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">City</label><input className="sp-input" value={form.city} onChange={e => setField('city', e.target.value)} placeholder="City" /></div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Stadium</label><input className="sp-input" value={form.stadium} onChange={e => setField('stadium', e.target.value)} placeholder="Stadium Name" /></div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Founded Year</label><input className="sp-input" type="number" value={form.founded} onChange={e => setField('founded', e.target.value)} placeholder="e.g. 2008" /></div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Primary Color</label><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="color" value={form.primaryColor} onChange={e => setField('primaryColor', e.target.value)} style={{ width: 44, height: 44, border: '1px solid var(--card-border)', borderRadius: 8, background: 'none', cursor: 'pointer' }} /><span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Logo color</span></div></div></div>
              <div className="col-12"><div className="sp-form-group"><label className="sp-label">Description</label><textarea className="sp-input" rows={3} value={form.description} onChange={e => setField('description', e.target.value)} placeholder="Team description..." /></div></div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-sport btn-sport-outline" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn-sport btn-sport-primary">{editing ? 'Save Changes' : 'Create Team'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog show={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={handleDelete} message="Delete this team? All players assigned to this team will also be removed." />
    </AdminLayout>
  );
}
