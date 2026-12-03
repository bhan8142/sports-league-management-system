import { FaTimes, FaExclamationTriangle } from 'react-icons/fa';

export function Modal({ show, onClose, title, children, size = '' }) {
  if (!show) return null;
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal-box ${size === 'lg' ? 'modal-box-lg' : ''}`}>
        <div className="modal-header">
          <h5 className="modal-title">{title}</h5>
          <button className="btn-sport-icon" onClick={onClose}><FaTimes /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ show, onClose, onConfirm, title = 'Confirm Delete', message = 'Are you sure you want to delete this item? This action cannot be undone.', confirmText = 'Delete', danger = true }) {
  if (!show) return null;
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box confirm-dialog">
        <div className="modal-body">
          <div className="confirm-icon" style={{ color: danger ? 'var(--accent-red)' : 'var(--accent-orange)' }}>
            <FaExclamationTriangle />
          </div>
          <h5 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 12 }}>{title}</h5>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{message}</p>
        </div>
        <div className="modal-footer" style={{ justifyContent: 'center' }}>
          <button className="btn-sport btn-sport-outline" onClick={onClose}>Cancel</button>
          <button className={`btn-sport ${danger ? 'btn-sport-danger' : 'btn-sport-orange'}`} onClick={() => { onConfirm(); onClose(); }}>{confirmText}</button>
        </div>
      </div>
    </div>
  );
}
