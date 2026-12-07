export const DOMAIN_ERROR_MESSAGE =
  'Access restricted. Please login using your official domain email.';

export function getAllowedDomain() {
  const raw = process.env.EXPO_PUBLIC_ALLOWED_DOMAIN || 'hbplus.fit';
  return raw.trim().toLowerCase().replace(/^@+/, '') || 'hbplus.fit';
}

export function extractEmailDomain(email) {
  if (typeof email !== 'string') return null;

  const trimmed = email.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;

  // Split strictly on '@' and require a single local part and domain part
  // so malformed strings like "user@hbplus.fit@evil.com" are rejected.
  const parts = trimmed.split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return null;
  }

  return parts[1].toLowerCase();
}

export function isAllowedDomain(email) {
  const domain = extractEmailDomain(email);
  if (!domain) return false;
  return domain === getAllowedDomain();
}
