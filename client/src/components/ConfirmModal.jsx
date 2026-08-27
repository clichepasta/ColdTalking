export default function ConfirmModal({ recipientCount, subject, onConfirm, onCancel }) {
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Confirm campaign send</h3>
        <p>
          You are about to send <strong>{recipientCount}</strong> email
          {recipientCount === 1 ? '' : 's'} with subject:
        </p>
        <p className="modal-subject">&ldquo;{subject}&rdquo;</p>
        <p className="hint">This cannot be undone. Emails are sent one at a time.</p>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn-primary" onClick={onConfirm}>
            Yes, send {recipientCount} emails
          </button>
        </div>
      </div>
    </div>
  );
}
