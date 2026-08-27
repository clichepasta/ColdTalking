const express = require('express');
const pool = require('../db/pool');
const { isValidEmail } = require('../utils/validateEmail');
const { renderTemplate, sendEmail } = require('../services/emailService');

const router = express.Router();

const SEND_DELAY_MS = Number(process.env.SEND_DELAY_MS) || 1000;
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Cleans and deduplicates recipients received from the client.
// Returns { recipients, invalidCount, duplicateCount }.
function sanitizeRecipients(rawRecipients) {
  const seen = new Set();
  const recipients = [];
  let invalidCount = 0;
  let duplicateCount = 0;

  for (const r of rawRecipients || []) {
    const email = (r.email || '').trim();
    if (!isValidEmail(email)) {
      invalidCount += 1;
      continue;
    }
    const key = email.toLowerCase();
    if (seen.has(key)) {
      duplicateCount += 1;
      continue;
    }
    seen.add(key);
    recipients.push({
      email,
      first_name: (r.first_name || '').trim(),
      last_name: (r.last_name || '').trim(),
      company: (r.company || '').trim(),
    });
  }

  return { recipients, invalidCount, duplicateCount };
}

// Sends emails one at a time, updating the DB as it goes.
// Runs in the background; the HTTP request has already been answered.
async function processCampaign(campaignId) {
  const { rows } = await pool.query(
    `SELECT * FROM campaign_recipients WHERE campaign_id = $1 ORDER BY id ASC`,
    [campaignId]
  );

  const campaignRow = await pool.query(`SELECT * FROM campaigns WHERE id = $1`, [campaignId]);
  const { subject, body } = campaignRow.rows[0];

  let sentCount = 0;
  let failedCount = 0;

  for (const recipient of rows) {
    await pool.query(`UPDATE campaign_recipients SET status = 'sending' WHERE id = $1`, [
      recipient.id,
    ]);

    try {
      await sendEmail({
        to: recipient.email,
        subject: renderTemplate(subject, recipient),
        body: renderTemplate(body, recipient),
      });

      sentCount += 1;
      await pool.query(
        `UPDATE campaign_recipients SET status = 'sent', sent_at = now(), error_message = NULL WHERE id = $1`,
        [recipient.id]
      );
    } catch (err) {
      failedCount += 1;
      await pool.query(
        `UPDATE campaign_recipients SET status = 'failed', error_message = $2 WHERE id = $1`,
        [recipient.id, err.message || 'Failed to send email']
      );
    }

    await pool.query(`UPDATE campaigns SET sent_count = $2, failed_count = $3 WHERE id = $1`, [
      campaignId,
      sentCount,
      failedCount,
    ]);

    await delay(SEND_DELAY_MS);
  }

  await pool.query(`UPDATE campaigns SET status = 'completed' WHERE id = $1`, [campaignId]);
}

// POST /api/campaigns/send
router.post('/send', async (req, res) => {
  const { subject, body, recipients: rawRecipients } = req.body;

  if (!subject || !body) {
    return res.status(400).json({ error: 'Subject and body are required.' });
  }

  const { recipients } = sanitizeRecipients(rawRecipients);

  if (recipients.length === 0) {
    return res.status(400).json({ error: 'No valid recipients to send to.' });
  }

  try {
    const campaignResult = await pool.query(
      `INSERT INTO campaigns (subject, body, total_count, status)
       VALUES ($1, $2, $3, 'sending') RETURNING id`,
      [subject, body, recipients.length]
    );
    const campaignId = campaignResult.rows[0].id;

    const values = [];
    const placeholders = recipients
      .map((r, i) => {
        const base = i * 5;
        values.push(campaignId, r.email, r.first_name, r.last_name, r.company);
        return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5})`;
      })
      .join(', ');

    await pool.query(
      `INSERT INTO campaign_recipients (campaign_id, email, first_name, last_name, company)
       VALUES ${placeholders}`,
      values
    );

    // Fire and forget: process the campaign in the background so the client
    // can poll for progress instead of holding this request open.
    processCampaign(campaignId).catch((err) => {
      console.error(`Campaign ${campaignId} failed:`, err);
      pool.query(`UPDATE campaigns SET status = 'failed' WHERE id = $1`, [campaignId]);
    });

    res.json({ campaignId, totalCount: recipients.length });
  } catch (err) {
    console.error('Failed to start campaign:', err);
    res.status(500).json({ error: 'Failed to start campaign.' });
  }
});

// POST /api/campaigns/test-email
router.post('/test-email', async (req, res) => {
  const { subject, body, testEmail } = req.body;

  if (!subject || !body || !testEmail) {
    return res.status(400).json({ error: 'Subject, body, and test email are required.' });
  }

  if (!isValidEmail(testEmail)) {
    return res.status(400).json({ error: 'Test email address is not valid.' });
  }

  const sampleRecipient = {
    email: testEmail,
    first_name: 'Test',
    last_name: 'User',
    company: 'Example Co',
  };

  try {
    await sendEmail({
      to: testEmail,
      subject: renderTemplate(subject, sampleRecipient),
      body: renderTemplate(body, sampleRecipient),
    });
    res.json({ success: true });
  } catch (err) {
    console.error('Test email failed:', err);
    res.status(500).json({ error: err.message || 'Failed to send test email.' });
  }
});

// GET /api/campaigns
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, subject, total_count, sent_count, failed_count, status, created_at
       FROM campaigns ORDER BY created_at DESC LIMIT 50`
    );
    res.json(rows);
  } catch (err) {
    console.error('Failed to fetch campaigns:', err);
    res.status(500).json({ error: 'Failed to fetch campaigns.' });
  }
});

// GET /api/campaigns/:id
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT * FROM campaigns WHERE id = $1`, [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Campaign not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Failed to fetch campaign:', err);
    res.status(500).json({ error: 'Failed to fetch campaign.' });
  }
});

// GET /api/campaigns/:id/recipients
router.get('/:id/recipients', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, email, first_name, last_name, company, status, error_message, sent_at
       FROM campaign_recipients WHERE campaign_id = $1 ORDER BY id ASC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('Failed to fetch recipients:', err);
    res.status(500).json({ error: 'Failed to fetch recipients.' });
  }
});

module.exports = router;
