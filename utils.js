
/**
 * Utility functions for text encryption/decryption, key generation, date formatting, and text sanitization.
 */
function encryptText(plainText) {
  try {
    return btoa(encodeURIComponent(plainText));
  } catch (e) {
    console.error('encryptText error', e);
    return null;
  }
}

function decryptText(cipherText) {
  try {
    return decodeURIComponent(atob(cipherText));
  } catch (e) {
    console.error('decryptText error', e);
    return null;
  }
}

function domainKey(domain) {
  return `notes::${domain}`;
}

function nowISO() {
  return new Date().toISOString();
}
// Format date to a more readable form
function formatPreview(text, length = 80) {
  if (!text) return '';
  const s = text.replace(/\s+/g, ' ').trim();
  return s.length > length ? s.slice(0, length) + '…' : s;
}

// Sanitize text for safe HTML display
function sanitizeForDisplay(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
