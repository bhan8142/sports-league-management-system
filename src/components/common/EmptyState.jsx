export default function EmptyState({ icon = '📭', title = 'No data found', text = 'There are no records to display.', action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <div className="empty-state-title">{title}</div>
      <div className="empty-state-text">{text}</div>
      {action && <div style={{ marginTop: 20 }}>{action}</div>}
    </div>
  );
}
