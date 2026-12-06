# Simulated Checkout & Transaction List

A frontend portfolio project featuring a simulated checkout form with live Luhn card validation, card masking, and an in-memory transaction list with date/status filters and a running total.

> **Disclaimer:** This is a frontend simulation only. No real payments are processed, and no real card data should be entered.

## Security & Privacy Practices

- **Never store or log full card numbers:** The raw card number is used transiently in memory solely to run the Luhn check and extract the last four digits via `maskCardNumber()`. It is never written to `localStorage`, `sessionStorage`, cookies, URL parameters, or `console.log`.
- **Masked display after submission:** Only the masked suffix (e.g., `•••• 1111`) is kept in the transaction record and shown in the UI.

## Tech Stack

- Plain JavaScript (ES Modules), HTML5, CSS3
- [Vitest](https://vitest.dev/) for unit testing pure validation and masking logic

## Project Structure

```text
├── index.html               # Checkout form and transaction list markup
├── styles.css               # Base layout and form styles
├── package.json             # Project metadata and Vitest scripts
├── src/
│   ├── validation.js        # Pure validation (Luhn, name, amount) and masking helpers
│   └── app.js               # UI state and DOM wiring (Step 2 & Step 3)
└── tests/
    └── validation.test.js   # Unit tests for validation and masking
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
- [ ] **Step 2 — Checkout Form UI:** Wire live field validation, error messages, form submission, card-input clearing, and masked confirmation banner in `src/app.js`.
- [ ] **Step 3 — Transaction List & Filters:** Store mock transactions in memory, render the list, filter by status and date, and update the displayed total (extract pure filter/total helpers and add Vitest tests for them too).
- [ ] **Step 4 — Deploy:** Publish the static site to GitHub Pages.
