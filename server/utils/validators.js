/**
 * Validate a Tanzanian phone number (M-Pesa / Airtel compatible)
 * Accepts: 255XXXXXXXXX or 0XXXXXXXXX formats
 */
const isValidPhone = (phone) => {
  const cleaned = phone.replace(/\s+/g, '');
  return /^(255|0)[67]\d{8}$/.test(cleaned);
};

/**
 * Normalize phone to 255XXXXXXXXX format
 */
const normalizePhone = (phone) => {
  const cleaned = phone.replace(/\s+/g, '');
  if (cleaned.startsWith('0')) return '255' + cleaned.substring(1);
  return cleaned;
};

/**
 * Format amount as TZS currency string
 */
const formatTZS = (amount) => {
  return new Intl.NumberFormat('sw-TZ', {
    style: 'currency',
    currency: 'TZS',
    maximumFractionDigits: 0,
  }).format(amount);
};

module.exports = { isValidPhone, normalizePhone, formatTZS };
