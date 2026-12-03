export default function StatCard({ icon, label, value, gradient, change }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: gradient || 'linear-gradient(135deg, #0ea5e9, #2563eb)' }}>
        <span style={{ color: '#fff', fontSize: 22 }}>{icon}</span>
      </div>
      <div className="stat-info">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {change !== undefined && (
          <div style={{ fontSize: 11, color: change >= 0 ? 'var(--accent-green)' : 'var(--accent-red)', marginTop: 2 }}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% from last month
          </div>
        )}
      </div>
    </div>
  );
}
