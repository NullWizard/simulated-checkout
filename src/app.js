import {
  isValidLuhn,
  maskCardNumber,
  normalizeCardNumber,
  validateAmount,
  validateCheckoutForm,
  validateName,
} from './validation.js';
import {
  calculateSucceededTotal,
  createTransaction,
  filterTransactions,
  formatCurrency,
} from './transactions.js';
import { getInitialMockTransactions } from './mockTransactions.js';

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
 * Generates a unique local transaction ID without relying on browser storage.
 *
 * @returns {string}
 */
function generateTransactionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `tx-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `tx-${Date.now()}`;
}

/**
 * Renders the filtered transaction list and updates the succeeded total.
 * Uses textContent for all dynamic values to avoid HTML injection.
 *
 * @param {{
 *   listEl: HTMLUListElement,
 *   totalEl: HTMLElement,
 *   countEl: HTMLElement | null,
 *   transactions: Array<ReturnType<typeof createTransaction>>,
 *   status: string,
 *   date: string
 * }} params
 */
function renderTransactions({ listEl, totalEl, countEl, transactions, status, date }) {
  const visibleTransactions = filterTransactions(transactions, { status, date });
  const succeededTotal = calculateSucceededTotal(visibleTransactions);

  totalEl.textContent = formatCurrency(succeededTotal);
  if (countEl) {
    const label = visibleTransactions.length === 1 ? 'transaction' : 'transactions';
    countEl.textContent = `Showing ${visibleTransactions.length} ${label}`;
  }

  listEl.replaceChildren();

  if (visibleTransactions.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'empty-state';
    emptyItem.textContent = 'No transactions match the selected filters.';
    listEl.appendChild(emptyItem);
    return;
  }

  visibleTransactions.forEach((tx) => {
    const item = document.createElement('li');
    item.className = 'transaction-item';

    const meta = document.createElement('div');
    meta.className = 'transaction-meta';

    const title = document.createElement('span');
    title.className = 'transaction-title';
    title.textContent = tx.name;

    const subtitle = document.createElement('span');
    subtitle.className = 'transaction-subtitle';
    subtitle.textContent = `${tx.maskedCard} • ${tx.date}`;

    meta.append(title, subtitle);

    const right = document.createElement('div');
    right.className = 'transaction-right';

    const amount = document.createElement('span');
    amount.className = 'transaction-amount';
    amount.textContent = formatCurrency(tx.amount);

    const badge = document.createElement('span');
    badge.className = `status-badge status-badge--${tx.status}`;
    badge.textContent = tx.status;

    right.append(amount, badge);
    item.append(meta, right);
    listEl.appendChild(item);
  });
}

/**
 * Initializes the simulated checkout page and in-memory transaction list.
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

  const statusFilter = document.querySelector('#status-filter');
  const dateFilter = document.querySelector('#date-filter');
  const clearFiltersBtn = document.querySelector('#clear-filters');
  const listEl = document.querySelector('#transaction-list');
  const totalEl = document.querySelector('#transactions-total');
  const countEl = document.querySelector('#transactions-count');

  if (
    !form ||
    !nameInput ||
    !amountInput ||
    !cardInput ||
    !nameError ||
    !amountError ||
    !cardError ||
    !banner ||
    !statusFilter ||
    !dateFilter ||
    !listEl ||
    !totalEl
  ) {
    return;
  }

  let transactions = getInitialMockTransactions();

  const updateListView = () => {
    renderTransactions({
      listEl,
      totalEl,
      countEl,
      transactions,
      status: statusFilter.value,
      date: dateFilter.value,
    });
  };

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

    const newTransaction = createTransaction({
      id: generateTransactionId(),
      name,
      amount: parsedAmount,
      maskedCard,
      status: 'succeeded',
    });

    transactions = [newTransaction, ...transactions];
    updateListView();

    form.reset();
    Object.values(fieldMap).forEach((config) => {
      config.touched = false;
      setFieldError(config.input, config.errorEl, '');
    });

    banner.textContent = `Mock payment succeeded for ${newTransaction.name} (${formatCurrency(newTransaction.amount)}) using card ${newTransaction.maskedCard}.`;
    banner.hidden = false;
  });

  statusFilter.addEventListener('change', updateListView);
  dateFilter.addEventListener('change', updateListView);

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', () => {
      statusFilter.value = 'all';
      dateFilter.value = '';
      updateListView();
    });
  }

  updateListView();
}

if (typeof document !== 'undefined') {
  initCheckoutApp();
}
