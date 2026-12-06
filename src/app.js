import {
  maskCardNumber,
  validateAmount,
  validateCheckoutForm,
  validateName,
  isValidLuhn,
} from './validation.js';

/**
 * Step 2 TODO:
 * - Wire up live validation on input/blur for #cardholder-name, #payment-amount, and #card-number.
 * - On form submit, run validateCheckoutForm({ name, amount, cardNumber }).
 * - Never store or console.log the raw cardNumber; immediately convert via maskCardNumber(cardNumber).
 * - Display the masked card number (e.g. "•••• 1111") in #submission-banner and clear the card input.
 *
 * Step 3 TODO:
 * - Keep an in-memory transactions array (or load initial mock items from a mock data module).
 * - Add each submitted mock payment (id, name, amount, maskedCard, status, date) to the list.
 * - Implement date and status filters (#status-filter, #date-filter) and update #transactions-total.
 */
void [maskCardNumber, validateAmount, validateCheckoutForm, validateName, isValidLuhn];
