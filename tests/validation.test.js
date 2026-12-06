import { describe, it, expect } from 'vitest';
import {
  normalizeCardNumber,
  isValidLuhn,
  getLastFourDigits,
  maskCardNumber,
  validateName,
  validateAmount,
  validateCheckoutForm,
} from '../src/validation.js';

describe('normalizeCardNumber', () => {
  it('removes spaces and hyphens', () => {
    expect(normalizeCardNumber('4111 1111-1111 1111')).toBe('4111111111111111');
  });

  it('returns an empty string for non-string inputs', () => {
    expect(normalizeCardNumber(null)).toBe('');
    expect(normalizeCardNumber(undefined)).toBe('');
    expect(normalizeCardNumber(4111)).toBe('');
  });
});

describe('isValidLuhn', () => {
  it('accepts valid Luhn test card numbers (including formatted input)', () => {
    expect(isValidLuhn('4111111111111111')).toBe(true);
    expect(isValidLuhn('4111 1111 1111 1111')).toBe(true);
    expect(isValidLuhn('5500-0000-0000-0004')).toBe(true);
    expect(isValidLuhn('378282246310005')).toBe(true); // 15-digit Amex test number
  });

  it('rejects numbers that fail the Luhn checksum', () => {
    expect(isValidLuhn('4111111111111112')).toBe(false);
    expect(isValidLuhn('5500000000000000')).toBe(false);
  });

  it('rejects short, overly long, all-zero, or non-numeric inputs', () => {
    expect(isValidLuhn('')).toBe(false);
    expect(isValidLuhn('4242')).toBe(false);
    expect(isValidLuhn('0000000000000000')).toBe(false);
    expect(isValidLuhn('41111111111111111111')).toBe(false); // 20 digits
    expect(isValidLuhn('4111 1111 1111 111a')).toBe(false);
  });
});

describe('getLastFourDigits & maskCardNumber', () => {
  it('returns only the last four digits', () => {
    expect(getLastFourDigits('4111 1111 1111 1111')).toBe('1111');
    expect(getLastFourDigits('3782-822463-10005')).toBe('0005');
  });

  it('masks all preceding digits and exposes only the last four', () => {
    const masked = maskCardNumber('4111 1111 1111 4242');
    expect(masked).toBe('•••• 4242');
    expect(masked).not.toContain('4111');
  });

  it('returns an empty string for incomplete or invalid inputs', () => {
    expect(getLastFourDigits('123')).toBe('');
    expect(maskCardNumber('123')).toBe('');
    expect(maskCardNumber('4111abcd')).toBe('');
  });
});

describe('validateName', () => {
  it('accepts valid cardholder names', () => {
    expect(validateName('Ada Lovelace')).toEqual({ valid: true, error: '' });
  });

  it('rejects empty or too-short names', () => {
    expect(validateName('   ').valid).toBe(false);
    expect(validateName('A').valid).toBe(false);
  });
});

describe('validateAmount', () => {
  it('accepts positive amounts with up to two decimal places', () => {
    expect(validateAmount('25')).toEqual({ valid: true, error: '', value: 25 });
    expect(validateAmount('49.95')).toEqual({ valid: true, error: '', value: 49.95 });
    expect(validateAmount(10.5)).toEqual({ valid: true, error: '', value: 10.5 });
  });

  it('rejects zero, negative, non-numeric, and over-precise amounts', () => {
    expect(validateAmount('').valid).toBe(false);
    expect(validateAmount('0').valid).toBe(false);
    expect(validateAmount('-10').valid).toBe(false);
    expect(validateAmount('12.345').valid).toBe(false);
    expect(validateAmount('abc').valid).toBe(false);
  });
});

describe('validateCheckoutForm', () => {
  it('passes when all fields are valid', () => {
    const result = validateCheckoutForm({
      name: 'Grace Hopper',
      amount: '129.99',
      cardNumber: '4111 1111 1111 1111',
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({ name: '', amount: '', cardNumber: '' });
  });

  it('returns field-specific errors when fields are invalid', () => {
    const result = validateCheckoutForm({
      name: '',
      amount: '0',
      cardNumber: '4111 1111 1111 1112',
    });

    expect(result.valid).toBe(false);
    expect(result.errors.name).not.toBe('');
    expect(result.errors.amount).not.toBe('');
    expect(result.errors.cardNumber).not.toBe('');
  });
});
