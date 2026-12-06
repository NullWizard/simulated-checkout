import {
  isValidLuhn,
  maskCardNumber,
  normalizeCardNumber,
  validateAmount,
  validateCheckoutForm,
  validateName,
} from './validation.js';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

/**
 * Sets or clears an inline field validation message and aria-invalid state.
 *
 * @param {HTMLInputElement} input
 * @param {HTMLElement} errorElement
 * @param {string} errorMessage
 */
function setFieldError(input, errorElement, errorMessage) {
  errorElement.textContent = errorMessage;
  input.setAttribute('aria-invalid', errorMessage ? 'true' : 'false');
}

/**
 * Validates a single form field by name.
 *
 * @param {'name' | 'amount' | 'cardNumber'} fieldName
 * @param {string} value
 * @returns {string}
 */
function getFieldError(fieldName, value) {
  switch (fieldName) {
    case 'name':
      return validateName(value).error;
    case 'amount':
      return validateAmount(value).error;
    case 'cardNumber':
      return isValidLuhn(value) ? '' : 'Enter a valid card number (Luhn check failed).';
    default:
      return '';
  }
}

/**
 * Initializes the simulated checkout page.
 */
export function initCheckoutApp() {
  const form = document.querySelector('#checkout-form');
  const nameInput = document.querySelector('#cardholder-name');
  const amountInput = document.querySelector('#payment-amount');
  const cardInput = document.querySelector('#card-number');
  const nameError = document.querySelector('#name-error');
  const amountError = document.querySelector('#amount-error');
  const cardError = document.querySelector('#card-error');
  const banner = document.querySelector('#submission-banner');

  if (!form || !nameInput || !amountInput || !cardInput || !nameError || !amountError || !cardError || !banner) {
    return;
  }

  const fieldMap = {
    name: { input: nameInput, errorEl: nameError, touched: false },
    amount: { input: amountInput, errorEl: amountError, touched: false },
    cardNumber: { input: cardInput, errorEl: cardError, touched: false },
  };

  Object.entries(fieldMap).forEach(([fieldName, config]) => {
    config.input.addEventListener('blur', () => {
      config.touched = true;
      setFieldError(config.input, config.errorEl, getFieldError(fieldName, config.input.value));
    });

    config.input.addEventListener('input', () => {
      const value = config.input.value;
      // For card numbers, avoid flagging short partial input before blur unless already touched.
      if (fieldName === 'cardNumber') {
        const digitsCount = normalizeCardNumber(value).length;
        if (!config.touched && digitsCount < 13) {
          setFieldError(config.input, config.errorEl, '');
          return;
        }
      } else if (!config.touched) {
        return;
      }

      setFieldError(config.input, config.errorEl, getFieldError(fieldName, value));
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    banner.hidden = true;
    banner.textContent = '';

    const name = nameInput.value;
    const amount = amountInput.value;
    const cardNumber = cardInput.value;

    const validation = validateCheckoutForm({ name, amount, cardNumber });

    Object.entries(fieldMap).forEach(([fieldName, config]) => {
      config.touched = true;
      setFieldError(config.input, config.errorEl, validation.errors[fieldName]);
    });

    if (!validation.valid) {
      return;
    }

    // Never store or log the full card number; derive only the masked suffix.
    const maskedCard = maskCardNumber(cardNumber);
    const parsedAmount = validateAmount(amount).value;
    const trimmedName = name.trim();

    form.reset();
    Object.values(fieldMap).forEach((config) => {
      config.touched = false;
      setFieldError(config.input, config.errorEl, '');
    });

    banner.textContent = `Mock payment succeeded for ${trimmedName} (${currencyFormatter.format(parsedAmount)}) using card ${maskedCard}.`;
    banner.hidden = false;
  });
}

if (typeof document !== 'undefined') {
  initCheckoutApp();
}
