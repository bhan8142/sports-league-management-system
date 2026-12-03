import { useState } from 'react';

export default function ConfirmDialog({ show, title, message, onConfirm, onCancel, confirmText = 'Delete', confirmVariant = 'danger' }) {
  if (!show) return null;
  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content" style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14 }}>
          <div className="modal-header" style={{ border: 'none', padding: '20px 24px 12px' }}>
            <h5 className="modal-title" style={{ color: '#f1f5f9', fontWeight: 700 }}>{title || 'Confirm'}</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onCancel} />
          </div>
          <div className="modal-body" style={{ padding: '0 24px 20px', color: '#94a3b8' }}>
            {message || 'Are you sure you want to proceed?'}
          </div>
          <div className="modal-footer" style={{ border: 'none', padding: '0 24px 20px', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={onCancel}>Cancel</button>
            <button className={`btn btn-${confirmVariant} btn-sm`} onClick={onConfirm}>{confirmText}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
