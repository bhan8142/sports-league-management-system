export function StatusBadge({ status }) {
  const map = {
    Live: 'badge-live', Upcoming: 'badge-upcoming', Completed: 'badge-completed',
    Ongoing: 'badge-ongoing', Approved: 'badge-approved', Cancelled: 'badge-cancelled', Pending: 'badge-pending',
  };
  const cls = map[status] || 'badge-upcoming';
  return (
    <span className={`badge-sport ${cls}`}>
      {status === 'Live' && <span className="pulse-dot" />}
      {status}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const colorMap = {
    General: '#0ea5e9', Premium: '#f97316', VIP: '#a855f7',
    'League News': '#0ea5e9', 'Match Report': '#f97316', 'Transfer News': '#22c55e',
    'Club News': '#a855f7', 'Player News': '#eab308', 'Announcement': '#ef4444',
  };
  const color = colorMap[category] || '#0ea5e9';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '3px 10px',
      borderRadius: '9999px', fontSize: 11, fontWeight: 600,
      background: `${color}20`, color, border: `1px solid ${color}40`,
      letterSpacing: '0.5px', textTransform: 'uppercase'
    }}>
      {category}
    </span>
  );
}
