import { useEffect } from 'react';

export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className={`modal-card ${wide ? 'modal-card-wide' : ''}`}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-header">
          <h2 id="modal-title" className="modal-title">{title}</h2>
          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close dialog">
            ×
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

export function StatusBadge({ status }) {
  const colors = {
    available: 'badge-available',
    in_use: 'badge-in_use',
    maintenance: 'badge-maintenance',
    offline: 'badge-offline',
    active: 'badge-active',
    completed: 'badge-completed',
    cancelled: 'badge-neutral',
    suspended: 'badge-suspended',
    pending: 'badge-pending',
    confirmed: 'badge-confirmed',
    open: 'badge-open',
    investigating: 'badge-warning',
    resolved: 'badge-resolved',
    closed: 'badge-neutral',
    clean: 'badge-clean',
    warning: 'badge-warning',
    infected: 'badge-infected',
    low: 'badge-low',
    medium: 'badge-medium',
    high: 'badge-high',
    critical: 'badge-critical',
    standard: 'badge-standard',
    premium: 'badge-premium',
    student: 'badge-student',
  };
  const label = (status || '').toString().replace(/_/g, ' ');
  const badgeClass = colors[status] || 'badge-neutral';

  return <span className={`badge ${badgeClass}`}>{label}</span>;
}

export function StatCard({ icon: Icon, label, value, sub, color = 'text-indigo-500' }) {
  return (
    <div className="stat-card">
      <div className="stat-card-header">
        <div>
          <p className="stat-label">{label}</p>
          <p className="stat-value">{value}</p>
          {sub && <p className="stat-subtext">{sub}</p>}
        </div>
        {Icon && (
          <div className={`stat-icon ${color}`}>
            <Icon size={18} />
          </div>
        )}
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div className="field">
      <label>{label}</label>
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({ message }) {
  return (
    <div className="empty-state">
      <p>{message}</p>
    </div>
  );
}
