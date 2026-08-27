export default function ProgressPanel({ progress }) {
  if (!progress) return null;

  const { total, sent, failed, current, status } = progress;
  const done = sent + failed;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="progress-panel">
      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${percent}%` }} />
      </div>
      <div className="progress-stats">
        <span>Total: {total}</span>
        <span className="stat-valid">Sent: {sent}</span>
        <span className="stat-invalid">Failed: {failed}</span>
        <span>Status: {status}</span>
      </div>
      {current && status === 'sending' && (
        <div className="progress-current">Currently sending to: {current}</div>
      )}
    </div>
  );
}
