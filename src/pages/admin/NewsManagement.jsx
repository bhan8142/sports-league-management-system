import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { useMatch } from '../../context/MatchContext';
import { useToast } from '../../context/ToastContext';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import { CategoryBadge } from '../../components/common/Badge';
import SearchBar from '../../components/common/SearchBar';
import EmptyState from '../../components/common/EmptyState';
import Pagination, { usePagination } from '../../components/common/Pagination';
import { FaPlus, FaEdit, FaTrash, FaNewspaper } from 'react-icons/fa';
import { NEWS_CATEGORIES } from '../../data/dummyData';

const EMPTY = { title: '', category: 'League News', summary: '', content: '', author: '', image: '', tags: '' };

export default function NewsManagement() {
  const { news, addNews, updateNews, deleteNews } = useMatch();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const filtered = news.filter(n => {
    const ms = n.title.toLowerCase().includes(search.toLowerCase()) || n.category.toLowerCase().includes(search.toLowerCase());
    const mc = !catFilter || n.category === catFilter;
    return ms && mc;
  });
  const { paginated, page, total, setPage } = usePagination(filtered, 8);

  const setField = (key, val) => { setForm(f => ({ ...f, [key]: val })); setErrors(e => ({ ...e, [key]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.summary.trim()) e.summary = 'Summary is required';
    return e;
  };

  const openAdd = () => { setForm(EMPTY); setEditing(null); setErrors({}); setShowModal(true); };
  const openEdit = (n) => { setForm({ ...n, tags: Array.isArray(n.tags) ? n.tags.join(', ') : n.tags || '' }); setEditing(n.id); setErrors({}); setShowModal(true); };
  const openDelete = (id) => { setToDelete(id); setShowConfirm(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const payload = { ...form, tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [] };
    if (editing) { updateNews(editing, payload); toast.success('Article updated!'); }
    else { addNews(payload); toast.success('Article published!'); }
    setShowModal(false);
  };

  const handleDelete = () => { deleteNews(toDelete); toast.success('Article deleted!'); };

  return (
    <AdminLayout title="News & Announcements">
      <div className="page-header">
        <div>
          <h2 className="section-title">News & Announcements</h2>
          <p className="section-subtitle">Create and manage sports news and announcements</p>
        </div>
        <button className="btn-sport btn-sport-primary" onClick={openAdd}><FaPlus /> Post Article</button>
      </div>

      <div className="filter-bar mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search news..." />
        <select className="filter-select" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="">All Categories</option>
          {NEWS_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="📰" title="No articles" text="Publish your first article." action={<button className="btn-sport btn-sport-primary" onClick={openAdd}><FaPlus /> Post Article</button>} />
      ) : (
        <>
          <div className="row g-3">
            {paginated.map(article => (
              <div key={article.id} className="col-md-6 col-xl-4">
                <div className="sp-card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div style={{ height: 160, overflow: 'hidden', background: 'var(--secondary)' }}>
                    <img
                      src={article.image || `https://images.unsplash.com/photo-1540747913346-19212a4cf528?w=800&q=80`}
                      alt={article.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={e => { e.target.src = `https://images.unsplash.com/photo-1540747913346-19212a4cf528?w=800&q=80`; }}
                    />
                  </div>
                  <div style={{ padding: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                      <CategoryBadge category={article.category} />
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{article.publishDate}</span>
                    </div>
                    <h6 style={{ fontWeight: 700, fontSize: 15, marginBottom: 8, lineHeight: 1.4 }}>{article.title}</h6>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 12 }}>{article.summary}</p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>By {article.author}</span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-sport-icon" onClick={() => openEdit(article)}><FaEdit size={12} /></button>
                        <button className="btn-sport-icon" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)' }} onClick={() => openDelete(article.id)}><FaTrash size={12} /></button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination current={page} total={total} onPage={setPage} />
        </>
      )}

      <Modal show={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Article' : 'Post New Article'} size="lg">
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="row g-3">
              <div className="col-12"><div className="sp-form-group"><label className="sp-label">Title *</label><input className="sp-input" value={form.title} onChange={e => setField('title', e.target.value)} placeholder="Article title..." />{errors.title && <div className="sp-form-error">{errors.title}</div>}</div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Category</label><select className="sp-input" value={form.category} onChange={e => setField('category', e.target.value)}>{NEWS_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div></div>
              <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Author</label><input className="sp-input" value={form.author} onChange={e => setField('author', e.target.value)} placeholder="Author name" /></div></div>
              <div className="col-12"><div className="sp-form-group"><label className="sp-label">Image URL</label><input className="sp-input" value={form.image} onChange={e => setField('image', e.target.value)} placeholder="https://..." /></div></div>
              <div className="col-12"><div className="sp-form-group"><label className="sp-label">Summary *</label><textarea className="sp-input" rows={2} value={form.summary} onChange={e => setField('summary', e.target.value)} placeholder="Brief summary..." />{errors.summary && <div className="sp-form-error">{errors.summary}</div>}</div></div>
              <div className="col-12"><div className="sp-form-group"><label className="sp-label">Full Content</label><textarea className="sp-input" rows={5} value={form.content} onChange={e => setField('content', e.target.value)} placeholder="Full article content..." /></div></div>
              <div className="col-12"><div className="sp-form-group"><label className="sp-label">Tags (comma-separated)</label><input className="sp-input" value={form.tags} onChange={e => setField('tags', e.target.value)} placeholder="Football, League, Match" /></div></div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-sport btn-sport-outline" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn-sport btn-sport-primary"><FaNewspaper /> {editing ? 'Update Article' : 'Publish Article'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog show={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={handleDelete} message="Delete this article permanently?" />
    </AdminLayout>
  );
}
