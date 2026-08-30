import TiltCard from './TiltCard.jsx';

export default function RecipientSection({ rawText, onChange, parsed }) {
  return (
    <TiltCard className="card">
      <div className="card-header">
        <span className="card-number">02</span>
        <h2>Recipient List</h2>
      </div>

      <label className="field">
        <span>Paste recipients, one per line</span>
        <textarea
          rows={10}
          value={rawText}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`jane@example.com\njohn@example.com,John,Acme Inc`}
        />
      </label>

      <div className="hint">
        Supported formats: <code>email</code>, <code>email,first_name,company</code>, or{' '}
        <code>email,first_name,last_name,company</code>
      </div>

      <div className="stat-row">
        <span className="stat stat-valid">Valid: {parsed.validCount}</span>
        <span className="stat stat-invalid">Invalid: {parsed.invalidCount}</span>
        <span className="stat stat-duplicate">Duplicates: {parsed.duplicateCount}</span>
      </div>
    </TiltCard>
  );
}
