import { describe, it, expect } from 'vitest';
import {
  calculateSucceededTotal,
  createTransaction,
  filterTransactions,
  formatLocalDate,
} from '../src/transactions.js';
import { getInitialMockTransactions } from '../src/mockTransactions.js';

describe('formatLocalDate', () => {
  it('formats local calendar dates as YYYY-MM-DD', () => {
    expect(formatLocalDate(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(formatLocalDate(new Date(2026, 11, 6))).toBe('2026-12-06');
  });
});

describe('createTransaction', () => {
  it('creates a normalized transaction with masked card only', () => {
    const tx = createTransaction({
      id: 'tx-1',
      name: '  Ada Lovelace  ',
      amount: 42.5,
      maskedCard: '•••• 1111',
      status: 'succeeded',
      date: '2026-12-06',
    });

    expect(tx).toEqual({
      id: 'tx-1',
      name: 'Ada Lovelace',
      amount: 42.5,
      maskedCard: '•••• 1111',
      status: 'succeeded',
      date: '2026-12-06',
    });
  });

  it('rejects unmasked card numbers to enforce PCI-safe handling', () => {
    expect(() =>
      createTransaction({
        id: 'tx-2',
        name: 'Ada Lovelace',
        amount: 10,
        maskedCard: '4111111111111111',
      }),
    ).toThrow(/masked card/i);
  });

  it('rejects invalid status, non-positive amount, or blank name', () => {
    expect(() =>
      createTransaction({ id: 'tx-3', name: 'Ada', amount: 0, maskedCard: '•••• 1111' }),
    ).toThrow();
    expect(() =>
      createTransaction({
        id: 'tx-4',
        name: 'Ada',
        amount: 10,
        maskedCard: '•••• 1111',
        status: 'pending',
      }),
    ).toThrow();
    expect(() =>
      createTransaction({ id: 'tx-5', name: '   ', amount: 10, maskedCard: '•••• 1111' }),
    ).toThrow();
  });
});

describe('filterTransactions & calculateSucceededTotal', () => {
  const sample = [
    createTransaction({
      id: '1',
      name: 'Ada',
      amount: 0.1,
      maskedCard: '•••• 1111',
      status: 'succeeded',
      date: '2026-12-06',
    }),
    createTransaction({
      id: '2',
      name: 'Alan',
      amount: 50,
      maskedCard: '•••• 0004',
      status: 'failed',
      date: '2026-12-06',
    }),
    createTransaction({
      id: '3',
      name: 'Grace',
      amount: 0.2,
      maskedCard: '•••• 0005',
      status: 'succeeded',
      date: '2026-12-05',
    }),
  ];

  it('filters by status and date without mutating the source array', () => {
    const originalLength = sample.length;

    expect(filterTransactions(sample, { status: 'succeeded' })).toHaveLength(2);
    expect(filterTransactions(sample, { status: 'failed' })).toHaveLength(1);
    expect(filterTransactions(sample, { date: '2026-12-06' })).toHaveLength(2);
    expect(filterTransactions(sample, { status: 'succeeded', date: '2026-12-06' })).toHaveLength(1);
    expect(sample).toHaveLength(originalLength);
  });

  it('sums only succeeded transactions without float rounding drift', () => {
    expect(calculateSucceededTotal(sample)).toBe(0.3);
    expect(calculateSucceededTotal(filterTransactions(sample, { status: 'failed' }))).toBe(0);
  });
});

describe('getInitialMockTransactions', () => {
  it('generates deterministic mock records using only masked cards', () => {
    const items = getInitialMockTransactions(new Date(2026, 11, 6));
    expect(items).toHaveLength(3);
    expect(items.every((tx) => /^•••• \d{4}$/.test(tx.maskedCard))).toBe(true);
    expect(items.some((tx) => tx.status === 'failed')).toBe(true);
  });
});
