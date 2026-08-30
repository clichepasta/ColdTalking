import TiltCard from './TiltCard.jsx';
import GlowButton from './GlowButton.jsx';

function formatDate(iso) {
  return new Date(iso).toLocaleString();
}

export default function CampaignHistory({ campaigns, loading, onRefresh }) {
  return (
    <TiltCard className="card">
      <div className="history-header">
        <div className="card-header" style={{ marginBottom: 0 }}>
          <span className="card-number">04</span>
          <h2>Campaign History</h2>
        </div>
        <GlowButton variant="ghost" className="glow-btn-small" onClick={onRefresh}>
          Refresh
        </GlowButton>
      </div>

      {loading && <p>Loading...</p>}
      {!loading && campaigns.length === 0 && <p className="hint">No campaigns sent yet.</p>}

      {!loading && campaigns.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Recipients</th>
                <th>Sent</th>
                <th>Failed</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id}>
                  <td>{c.subject}</td>
                  <td>{c.total_count}</td>
                  <td className="stat-valid">{c.sent_count}</td>
                  <td className="stat-invalid">{c.failed_count}</td>
                  <td>
                    <span className={`badge badge-${c.status}`}>{c.status}</span>
                  </td>
                  <td>{formatDate(c.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </TiltCard>
  );
}
