export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-primary, #0f172a)',
        gap: 16,
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          border: '4px solid #1e293b',
          borderTop: '4px solid #0ea5e9',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <p style={{ color: '#94a3b8', fontSize: 14, margin: 0 }}>{text}</p>
    </div>
  );
}
