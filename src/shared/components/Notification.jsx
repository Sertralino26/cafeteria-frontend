export default function Notification({ mensaje, onClose }) {
  if (!mensaje) return null;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto 16px auto', padding: '0 20px' }}>
      <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>ℹ️ {mensaje}</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#991b1b', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px' }}>&times;</button>
      </div>
    </div>
  );
}
