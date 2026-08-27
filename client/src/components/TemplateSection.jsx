import TiltCard from './TiltCard.jsx';

const PLACEHOLDERS = ['{{first_name}}', '{{last_name}}', '{{company}}', '{{email}}'];

export default function TemplateSection({ subject, body, onSubjectChange, onBodyChange }) {
  return (
    <TiltCard className="card">
      <h2>1. Email Template</h2>

      <label className="field">
        <span>Subject</span>
        <input
          type="text"
          value={subject}
          onChange={(e) => onSubjectChange(e.target.value)}
          placeholder="Quick question, {{first_name}}?"
        />
      </label>

      <label className="field">
        <span>Body</span>
        <textarea
          rows={10}
          value={body}
          onChange={(e) => onBodyChange(e.target.value)}
          placeholder={`Hi {{first_name}},\n\nI noticed {{company}} is...\n\nBest,\nYou`}
        />
      </label>

      <div className="hint">
        Available placeholders:{' '}
        {PLACEHOLDERS.map((p) => (
          <code key={p} className="placeholder-tag">
            {p}
          </code>
        ))}
      </div>
    </TiltCard>
  );
}
