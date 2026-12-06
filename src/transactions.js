/**
 * Pure transaction state, filtering, and total calculation helpers.
 */

const VALID_STATUSES = new Set(['succeeded', 'failed']);
const MASKED_CARD_PATTERN = /^•••• \d{4}$/;

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

/**
 * Formats a Date into local YYYY-MM-DD (avoids UTC off-by-one-day shifts).
 *
 * @param {Date} [date]
 * @returns {string}
 */
export function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a numeric USD amount for display.
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  return currencyFormatter.format(amount);
}

/**
 * Creates a normalized in-memory transaction record.
 * Enforces that only masked card numbers are ever stored in transaction objects.
 *
 * @param {{
 *   id: string,
 *   name: string,
 *   amount: number,
 *   maskedCard: string,
 *   status?: 'succeeded' | 'failed',
 *   date?: string
 * }} params
 */
export function createTransaction({
  id,
  name,
  amount,
  maskedCard,
  status = 'succeeded',
  date = formatLocalDate(),
}) {
  if (!MASKED_CARD_PATTERN.test(maskedCard)) {
    throw new Error('Transactions must only store a masked card number (e.g. "•••• 1111").');
  }

  if (!VALID_STATUSES.has(status)) {
    throw new Error(`Unsupported transaction status: ${status}`);
  }

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    throw new Error('Transaction amount must be a positive finite number.');
  }

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  if (!trimmedName) {
    throw new Error('Transaction cardholder name is required.');
  }

  return {
    id,
    name: trimmedName,
    amount,
    maskedCard,
    status,
    date,
  };
}

/**
 * Filters transactions by status and/or local YYYY-MM-DD date without mutating the input array.
 *
 * @param {Array<ReturnType<typeof createTransaction>>} transactions
 * @param {{ status?: string, date?: string }} [filters]
 */
export function filterTransactions(transactions, { status = 'all', date = '' } = {}) {
  return transactions.filter((tx) => {
    const matchesStatus = !status || status === 'all' || tx.status === status;
    const matchesDate = !date || tx.date === date;
    return matchesStatus && matchesDate;
  });
}

/**
 * Sums all succeeded transactions using integer-cent arithmetic to prevent float precision drift.
 *
 * @param {Array<ReturnType<typeof createTransaction>>} transactions
 * @returns {number}
 */
export function calculateSucceededTotal(transactions) {
  const totalCents = transactions.reduce((sum, tx) => {
    if (tx.status !== 'succeeded') {
      return sum;
    }
    return sum + Math.round(tx.amount * 100);
  }, 0);

  return totalCents / 100;
}
