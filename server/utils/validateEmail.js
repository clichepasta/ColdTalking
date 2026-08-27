// Simple, practical email format check (not exhaustive RFC 5322 validation).
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

module.exports = { isValidEmail };
