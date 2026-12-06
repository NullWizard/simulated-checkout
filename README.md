# Simulated Checkout & Transaction List

A frontend portfolio project featuring a simulated checkout form with live Luhn card validation, card masking, and an in-memory transaction list with date/status filters and a running total.

> **Disclaimer:** This is a frontend simulation only. No real payments are processed, and no real card data should be entered.

## Security & Privacy Practices

- **Never store or log full card numbers:** The raw card number is used transiently in memory solely to run the Luhn check and extract the last four digits via `maskCardNumber()`. It is never written to `localStorage`, `sessionStorage`, cookies, URL parameters, or `console.log`.
- **Defensive model validation:** `createTransaction()` rejects unmasked card numbers so full PANs cannot enter the in-memory transaction list.
- **XSS-safe rendering:** Dynamic values (cardholder names, totals, statuses) are inserted via `textContent` rather than `innerHTML`.

## Tech Stack

- Plain JavaScript (ES Modules), HTML5, CSS3
- [Vitest](https://vitest.dev/) for unit testing pure validation, masking, filtering, and total logic

## Project Structure

```text
├── index.html                  # Checkout form and transaction list markup
├── styles.css                  # Layout, validation, and transaction list styles
├── package.json                # Project metadata and Vitest scripts
├── src/
│   ├── validation.js           # Pure validation (Luhn, name, amount) and masking helpers
│   ├── transactions.js         # Pure transaction creation, filtering, and cent-safe totals
│   ├── mockTransactions.js     # In-memory seed transactions (no browser storage)
│   └── app.js                  # DOM wiring, live validation, and list rendering
└── tests/
    ├── validation.test.js      # Unit tests for validation and masking
    └── transactions.test.js    # Unit tests for transaction records, filters, and totals
```

## Getting Started

1. Install Node.js (LTS) if not already installed.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the unit tests:
   ```bash
   npm test
   ```
4. Serve the app locally with any static server (since ES modules require HTTP rather than `file://`), for example:
   ```bash
   npx serve .
   ```

## Step-by-Step Build Plan

- [x] **Step 1 — Validation & Tests:** Implement `normalizeCardNumber`, `isValidLuhn`, `getLastFourDigits`, `maskCardNumber`, `validateName`, `validateAmount`, and `validateCheckoutForm` with Vitest unit tests.
- [x] **Step 2 — Checkout Form UI:** Wire live field validation, error messages, form submission, card-input clearing, and masked confirmation banner in `src/app.js`.
- [x] **Step 3 — Transaction List & Filters:** Store mock transactions in memory, render the list, filter by status and date, update the succeeded total, and cover pure helpers with Vitest tests.
- [ ] **Step 4 — Deploy:** Publish the static site to GitHub Pages.
