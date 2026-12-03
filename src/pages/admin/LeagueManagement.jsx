import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { useLeague } from '../../context/LeagueContext';
import { useToast } from '../../context/ToastContext';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/Badge';
import SearchBar from '../../components/common/SearchBar';
import EmptyState from '../../components/common/EmptyState';
import Pagination, { usePagination } from '../../components/common/Pagination';
import { FaPlus, FaEdit, FaTrash, FaTrophy } from 'react-icons/fa';
import { LEAGUE_STATUSES, SPORTS_LIST } from '../../data/dummyData';

const EMPTY_FORM = { name: '', sport: 'Football', season: '2024-2025', startDate: '', endDate: '', status: 'Upcoming', description: '', prize: '', country: '' };

export default function LeagueManagement() {
  const { leagues, addLeague, updateLeague, deleteLeague } = useLeague();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const filtered = leagues.filter(l => {
    const matchSearch = l.name.toLowerCase().includes(search.toLowerCase()) || l.sport.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || l.status === statusFilter;
    return matchSearch && matchStatus;
  });
  const { paginated, page, total, setPage } = usePagination(filtered, 8);

  const setField = (key, val) => { setForm(f => ({ ...f, [key]: val })); setErrors(e => ({ ...e, [key]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'League name is required';
    if (!form.startDate) e.startDate = 'Start date is required';
    if (!form.endDate) e.endDate = 'End date is required';
    return e;
  };

  const openAdd = () => { setForm(EMPTY_FORM); setEditing(null); setErrors({}); setShowModal(true); };
  const openEdit = (league) => { setForm({ ...league }); setEditing(league.id); setErrors({}); setShowModal(true); };
  const openDelete = (id) => { setToDelete(id); setShowConfirm(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    if (editing) {
      updateLeague(editing, form);
      toast.success('League updated successfully!');
    } else {
      addLeague(form);
      toast.success('League created successfully!');
    }
    setShowModal(false);
  };

  const handleDelete = () => {
    deleteLeague(toDelete);
    toast.success('League deleted successfully!');
  };

  return (
    <AdminLayout title="League Management">
      <div className="page-header">
        <div>
          <h2 className="section-title">League Management</h2>
          <p className="section-subtitle">Manage all sports leagues and competitions</p>
        </div>
        <button className="btn-sport btn-sport-primary" onClick={openAdd}><FaPlus /> Add League</button>
      </div>

      {/* Filters */}
      <div className="filter-bar mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search leagues..." />
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {LEAGUE_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState icon="🏆" title="No leagues found" text="Create your first league to get started." action={<button className="btn-sport btn-sport-primary" onClick={openAdd}><FaPlus /> Add League</button>} />
      ) : (
        <>
          <div className="sp-table-wrap">
            <table className="sp-table">
              <thead>
                <tr>
                  <th>League</th>
                  <th>Sport</th>
                  <th>Season</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Teams</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(league => (
                  <tr key={league.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img src={league.logo} alt={league.name} style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--secondary)' }} onError={e => { e.target.src = `https://api.dicebear.com/7.x/shapes/svg?seed=${league.id}`; }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{league.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{league.country}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{league.sport}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{league.season}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{league.startDate}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{league.endDate}</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent-blue)' }}>{league.totalTeams}</td>
                    <td><StatusBadge status={league.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-sport-icon" title="Edit" onClick={() => openEdit(league)}><FaEdit size={14} /></button>
                        <button className="btn-sport-icon" title="Delete" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)' }} onClick={() => openDelete(league.id)}><FaTrash size={14} /></button>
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

      {/* Add/Edit Modal */}
      <Modal show={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit League' : 'Add New League'} size="lg">
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="row g-3">
              <div className="col-md-6">
                <div className="sp-form-group">
                  <label className="sp-label">League Name *</label>
                  <input className="sp-input" value={form.name} onChange={e => setField('name', e.target.value)} placeholder="e.g. Premier Football League" />
                  {errors.name && <div className="sp-form-error">{errors.name}</div>}
                </div>
              </div>
              <div className="col-md-6">
                <div className="sp-form-group">
                  <label className="sp-label">Sport</label>
                  <select className="sp-input" value={form.sport} onChange={e => setField('sport', e.target.value)}>
                    {SPORTS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="col-md-6">
                <div className="sp-form-group">
                  <label className="sp-label">Season</label>
                  <input className="sp-input" value={form.season} onChange={e => setField('season', e.target.value)} placeholder="e.g. 2024-2025" />
                </div>
              </div>
              <div className="col-md-6">
                <div className="sp-form-group">
                  <label className="sp-label">Status</label>
                  <select className="sp-input" value={form.status} onChange={e => setField('status', e.target.value)}>
                    {LEAGUE_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="col-md-6">
                <div className="sp-form-group">
                  <label className="sp-label">Start Date *</label>
                  <input className="sp-input" type="date" value={form.startDate} onChange={e => setField('startDate', e.target.value)} />
                  {errors.startDate && <div className="sp-form-error">{errors.startDate}</div>}
                </div>
              </div>
              <div className="col-md-6">
                <div className="sp-form-group">
                  <label className="sp-label">End Date *</label>
                  <input className="sp-input" type="date" value={form.endDate} onChange={e => setField('endDate', e.target.value)} />
                  {errors.endDate && <div className="sp-form-error">{errors.endDate}</div>}
                </div>
              </div>
              <div className="col-md-6">
                <div className="sp-form-group">
                  <label className="sp-label">Prize Pool</label>
                  <input className="sp-input" value={form.prize} onChange={e => setField('prize', e.target.value)} placeholder="e.g. $2,000,000" />
                </div>
              </div>
              <div className="col-md-6">
                <div className="sp-form-group">
                  <label className="sp-label">Country</label>
                  <input className="sp-input" value={form.country} onChange={e => setField('country', e.target.value)} placeholder="e.g. United States" />
                </div>
              </div>
              <div className="col-12">
                <div className="sp-form-group">
                  <label className="sp-label">Description</label>
                  <textarea className="sp-input" rows={3} value={form.description} onChange={e => setField('description', e.target.value)} placeholder="League description..." />
                </div>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-sport btn-sport-outline" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn-sport btn-sport-primary">{editing ? 'Save Changes' : 'Create League'}</button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog show={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={handleDelete}
        message="Are you sure you want to delete this league? All associated teams and players will also be removed." />
    </AdminLayout>
  );
}
