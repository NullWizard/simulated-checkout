/**
 * Pure validation and card-masking helpers for the simulated checkout form.
 *
 * Security note: Full card numbers are only inspected transiently in memory
 * during validation and masking, and are never persisted or logged.
 */

const CARD_NUMBER_PATTERN = /^\d{13,19}$/;
const AMOUNT_PATTERN = /^\d+(?:\.\d{1,2})?$/;

/**
 * Removes spaces and hyphens from a raw card input without stripping invalid characters.
 *
 * @param {string} rawValue
 * @returns {string}
 */
export function normalizeCardNumber(rawValue) {
  if (typeof rawValue !== 'string') {
    return '';
  }
  return rawValue.replace(/[\s-]+/g, '');
}

/**
 * Validates a card number using length bounds (13-19 digits) and the Luhn algorithm.
 *
 * @param {string} cardNumber
 * @returns {boolean}
 */
export function isValidLuhn(cardNumber) {
  const digits = normalizeCardNumber(cardNumber);

  if (!CARD_NUMBER_PATTERN.test(digits) || /^0+$/.test(digits)) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Extracts only the last four digits from a valid digit string.
 * Returns an empty string if fewer than four digits are present or non-digits exist.
 *
 * @param {string} cardNumber
 * @returns {string}
 */
export function getLastFourDigits(cardNumber) {
  const digits = normalizeCardNumber(cardNumber);
  if (!/^\d+$/.test(digits) || digits.length < 4) {
    return '';
  }
  return digits.slice(-4);
}

/**
 * Masks a card number so only the last four digits remain visible.
 *
 * @param {string} cardNumber
 * @returns {string}
 */
export function maskCardNumber(cardNumber) {
  const lastFour = getLastFourDigits(cardNumber);
  return lastFour ? `•••• ${lastFour}` : '';
}

/**
 * Validates a cardholder name.
 *
 * @param {string} name
 * @returns {{ valid: boolean, error: string }}
 */
export function validateName(name) {
  const trimmed = typeof name === 'string' ? name.trim() : '';
  if (!trimmed) {
    return { valid: false, error: 'Cardholder name is required.' };
  }
  if (trimmed.length < 2) {
    return { valid: false, error: 'Enter at least 2 characters.' };
  }
  return { valid: true, error: '' };
}

/**
 * Validates a payment amount (positive number with up to 2 decimal places).
 *
 * @param {string | number} amount
 * @returns {{ valid: boolean, error: string, value: number | null }}
 */
export function validateAmount(amount) {
  const raw = typeof amount === 'number' ? String(amount) : typeof amount === 'string' ? amount.trim() : '';

  if (!raw) {
    return { valid: false, error: 'Amount is required.', value: null };
  }

  if (!AMOUNT_PATTERN.test(raw)) {
    return {
      valid: false,
      error: 'Enter a valid positive amount with up to 2 decimal places.',
      value: null,
    };
  }

  const numericValue = Number(raw);
  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return { valid: false, error: 'Amount must be greater than zero.', value: null };
  }

  return { valid: true, error: '', value: numericValue };
}

/**
 * Validates all checkout form fields together.
 *
 * @param {{ name: string, amount: string | number, cardNumber: string }} fields
 * @returns {{ valid: boolean, errors: { name: string, amount: string, cardNumber: string } }}
 */
export function validateCheckoutForm({ name, amount, cardNumber }) {
  const nameResult = validateName(name);
  const amountResult = validateAmount(amount);
  const cardValid = isValidLuhn(cardNumber);

  const errors = {
    name: nameResult.error,
    amount: amountResult.error,
    cardNumber: cardValid ? '' : 'Enter a valid card number (Luhn check failed).',
  };

  return {
    valid: nameResult.valid && amountResult.valid && cardValid,
    errors,
  };
}
