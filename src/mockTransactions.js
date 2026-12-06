import { createTransaction, formatLocalDate } from './transactions.js';

/**
 * Returns a fresh list of in-memory mock transactions so status and date filters
 * can be demonstrated immediately without browser storage or a backend.
 *
 * @param {Date} [referenceDate]
 */
export function getInitialMockTransactions(referenceDate = new Date()) {
  const today = formatLocalDate(referenceDate);
  const yesterdayDate = new Date(referenceDate);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = formatLocalDate(yesterdayDate);

  return [
    createTransaction({
      id: 'tx-seed-1',
      name: 'Ada Lovelace',
      amount: 49.5,
      maskedCard: '•••• 1111',
      status: 'succeeded',
      date: today,
    }),
    createTransaction({
      id: 'tx-seed-2',
      name: 'Alan Turing',
      amount: 19.99,
      maskedCard: '•••• 0004',
      status: 'failed',
      date: today,
    }),
    createTransaction({
      id: 'tx-seed-3',
      name: 'Grace Hopper',
      amount: 120,
      maskedCard: '•••• 0005',
      status: 'succeeded',
      date: yesterday,
    }),
  ];
}
