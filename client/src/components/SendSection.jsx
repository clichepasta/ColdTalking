import ProgressPanel from './ProgressPanel.jsx';
import GlowButton from './GlowButton.jsx';

export default function SendSection({
  validCount,
  testEmail,
  onTestEmailChange,
  onSendTest,
  testSending,
  testResult,
  onOpenConfirm,
  sending,
  progress,
}) {
  return (
    <section className="card">
      <h2>3. Send</h2>

      <p className="recipient-count">
        Ready to send to <strong>{validCount}</strong> recipient{validCount === 1 ? '' : 's'}
      </p>

      <div className="test-row">
        <input
          type="email"
          placeholder="test@yourdomain.com"
          value={testEmail}
          onChange={(e) => onTestEmailChange(e.target.value)}
        />
        <button className="btn-secondary" onClick={onSendTest} disabled={testSending}>
          {testSending ? 'Sending...' : 'Send Test Email'}
        </button>
      </div>
      {testResult && (
        <div className={testResult.ok ? 'feedback-success' : 'feedback-error'}>
          {testResult.message}
        </div>
      )}

      <div className="send-row">
        <GlowButton onClick={onOpenConfirm} disabled={validCount === 0 || sending} variant="primary">
          {sending ? 'Sending Campaign...' : `Send Emails (${validCount})`}
        </GlowButton>
      </div>

      <ProgressPanel progress={progress} />
    </section>
  );
}
