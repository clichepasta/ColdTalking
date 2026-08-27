import { useState, useEffect, useCallback, useRef } from 'react';
import TemplateSection from '../components/TemplateSection.jsx';
import RecipientSection from '../components/RecipientSection.jsx';
import SendSection from '../components/SendSection.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import CampaignHistory from '../components/CampaignHistory.jsx';
import GlowButton from '../components/GlowButton.jsx';
import { parseRecipients } from '../recipients.js';
import { api } from '../api.js';

const POLL_INTERVAL_MS = 1500;

export default function Dashboard() {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [recipientText, setRecipientText] = useState('');

  const [testEmail, setTestEmail] = useState('');
  const [testSending, setTestSending] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [campaignId, setCampaignId] = useState(null);
  const [progress, setProgress] = useState(null);
  const [sendError, setSendError] = useState(null);

  const [campaigns, setCampaigns] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const pollRef = useRef(null);

  const parsed = parseRecipients(recipientText);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const data = await api.getCampaigns();
      setCampaigns(data);
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Poll campaign + recipient status while a campaign is in flight.
  useEffect(() => {
    if (!campaignId) return;

    async function poll() {
      try {
        const [campaign, recipients] = await Promise.all([
          api.getCampaign(campaignId),
          api.getCampaignRecipients(campaignId),
        ]);

        const currentRecipient = recipients.find((r) => r.status === 'sending');

        setProgress({
          total: campaign.total_count,
          sent: campaign.sent_count,
          failed: campaign.failed_count,
          status: campaign.status,
          current: currentRecipient ? currentRecipient.email : null,
        });

        if (campaign.status === 'completed' || campaign.status === 'failed') {
          clearInterval(pollRef.current);
          setSending(false);
          loadHistory();
        }
      } catch (err) {
        console.error(err);
      }
    }

    poll();
    pollRef.current = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(pollRef.current);
  }, [campaignId, loadHistory]);

  const handleSendTest = async () => {
    setTestResult(null);
    if (!testEmail) {
      setTestResult({ ok: false, message: 'Enter a test email address first.' });
      return;
    }
    if (!subject || !body) {
      setTestResult({ ok: false, message: 'Fill in a subject and body first.' });
      return;
    }
    setTestSending(true);
    try {
      await api.sendTestEmail({ subject, body, testEmail });
      setTestResult({ ok: true, message: `Test email sent to ${testEmail}.` });
    } catch (err) {
      setTestResult({ ok: false, message: err.message });
    } finally {
      setTestSending(false);
    }
  };

  const handleConfirmSend = async () => {
    setConfirmOpen(false);
    setSendError(null);
    setSending(true);
    setProgress(null);
    try {
      const result = await api.sendCampaign({ subject, body, recipients: parsed.valid });
      setCampaignId(result.campaignId);
    } catch (err) {
      setSendError(err.message);
      setSending(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <GlowButton to="/" variant="ghost" className="glow-btn-small">
          ← ColdTalking
        </GlowButton>
        <p className="hint">Simple cold-email campaign sender</p>
      </header>

      <TemplateSection
        subject={subject}
        body={body}
        onSubjectChange={setSubject}
        onBodyChange={setBody}
      />

      <RecipientSection rawText={recipientText} onChange={setRecipientText} parsed={parsed} />

      <SendSection
        validCount={parsed.validCount}
        testEmail={testEmail}
        onTestEmailChange={setTestEmail}
        onSendTest={handleSendTest}
        testSending={testSending}
        testResult={testResult}
        onOpenConfirm={() => setConfirmOpen(true)}
        sending={sending}
        progress={progress}
      />
      {sendError && <div className="feedback-error card">{sendError}</div>}

      <CampaignHistory campaigns={campaigns} loading={historyLoading} onRefresh={loadHistory} />

      {confirmOpen && (
        <ConfirmModal
          recipientCount={parsed.validCount}
          subject={subject}
          onConfirm={handleConfirmSend}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </div>
  );
}
