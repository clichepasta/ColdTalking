const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

// Parses one recipient per line, in either format:
//   email@example.com
//   email@example.com,First,Company
//   email@example.com,First,Last,Company
// Returns { valid, invalid, duplicates, validCount, invalidCount, duplicateCount }.
export function parseRecipients(rawText) {
  const lines = rawText
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const valid = [];
  const invalid = [];
  const duplicates = [];
  const seen = new Set();

  for (const line of lines) {
    const parts = line.split(',').map((p) => p.trim());
    const email = parts[0] || '';

    if (!isValidEmail(email)) {
      invalid.push(line);
      continue;
    }

    const key = email.toLowerCase();
    if (seen.has(key)) {
      duplicates.push(line);
      continue;
    }
    seen.add(key);

    let first_name = '';
    let last_name = '';
    let company = '';

    if (parts.length === 2) {
      first_name = parts[1];
    } else if (parts.length === 3) {
      first_name = parts[1];
      company = parts[2];
    } else if (parts.length >= 4) {
      first_name = parts[1];
      last_name = parts[2];
      company = parts[3];
    }

    valid.push({ email, first_name, last_name, company });
  }

  return {
    valid,
    invalid,
    duplicates,
    validCount: valid.length,
    invalidCount: invalid.length,
    duplicateCount: duplicates.length,
  };
}
