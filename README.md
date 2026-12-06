# Simulated Checkout & Transaction List

A frontend checkout simulator with live Luhn card validation, masked card display, and an in-memory transaction list with date/status filters and a running total.

**Live Demo:** https://nullwizard.github.io/simulated-checkout/

> **Disclaimer:** This is a frontend simulation only. No real payments are processed, and no real card data should be entered.

## Features

- **Live Form Validation:** Validates cardholder name, positive USD amount (up to 2 decimal places), and card number using the Luhn algorithm before submission.
- **Masked Receipt Display:** Clears the card field immediately on submit and shows only the last four digits (`•••• XXXX`).
- **In-Memory Transaction List:** Prepends successful mock payments to a seeded transaction history with `Status` (`All`, `Succeeded`, `Failed`) and `Date` filters, plus a live `Succeeded Total`.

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
