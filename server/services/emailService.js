const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Replaces {{first_name}}, {{last_name}}, {{company}}, {{email}} with recipient data.
function renderTemplate(template, recipient) {
  return template
    .replaceAll('{{first_name}}', recipient.first_name || '')
    .replaceAll('{{last_name}}', recipient.last_name || '')
    .replaceAll('{{company}}', recipient.company || '')
    .replaceAll('{{email}}', recipient.email || '');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// The body comes from a plain textarea, so line breaks need to become <br>
// tags or they collapse into one paragraph once sent as HTML email.
function textToHtml(text) {
  return escapeHtml(text).replace(/\n/g, '<br>');
}

async function sendEmail({ to, subject, body }) {
  const fromName = process.env.SMTP_FROM_NAME || '';
  const fromEmail = process.env.SMTP_FROM_EMAIL;

  await transporter.sendMail({
    from: fromName ? `"${fromName}" <${fromEmail}>` : fromEmail,
    to,
    subject,
    html: textToHtml(body),
  });
}

module.exports = { renderTemplate, sendEmail, transporter };
