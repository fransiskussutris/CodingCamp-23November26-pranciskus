# Design Document: Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a single-page, mobile-friendly web application for tracking daily spending. It is built with HTML, CSS and Vanilla JavaScript, uses Chart.js (loaded from a CDN) for the pie chart, and stores all data in the browser's LocalStorage. There is no backend server and no build step: opening `index.html` runs the app.

The design covers the required features (add expense, validation, transaction list, delete, total balance, pie chart, persistence) and three optional features: custom categories, sorting, and a dark/light mode toggle.

### Design Goals

- **Simplicity:** one HTML file, one CSS file, one JavaScript file
- **Instant feedback:** every change re-renders the list, total and chart immediately
- **Resilience:** the app keeps working if LocalStorage or Chart.js is unavailable
- **Safety:** all user-entered text is HTML-escaped before rendering

## Architecture

### File Structure

```
expense-visualizer/
├── index.html        # Page structure and element IDs
├── css/
│   └── style.css     # All styling, including light/dark theme variables
└── js/
    └── app.js        # All application logic
```

### High-Level Flow

```mermaid
flowchart TD
    U[User] -->|submit form| H[Event Handlers]
    U -->|click delete| H
    U -->|add category| H
    U -->|change sort / toggle theme| H
    H --> V[Validator]
    V -->|valid| S[State: transactions, categories]
    S --> R[Expense_Repository / LocalStorage]
    S --> RA[renderAll]
    RA --> RT[renderTotal - Calculator]
    RA --> RL[renderList]
    RA --> RC[renderChart - Visualization_Engine]
```

### Application Structure

All logic in `js/app.js` is wrapped in an Immediately Invoked Function Expression (IIFE) running in strict mode. This keeps every variable and function out of the global scope. The script is loaded with `defer`, so the DOM is ready when it runs, and Chart.js is also loaded with `defer` before it so the `Chart` global is available.

The app holds its state in memory (`transactions`, `categories`, `chart`), writes changes to LocalStorage, and re-renders the affected parts of the page after every change.

## Components and Interfaces

### 1. Expense_Repository (storage helpers)

| Function | Description |
|---|---|
| `load(key, fallback)` | Reads and parses JSON from LocalStorage. Returns `fallback` if the key is missing or the data cannot be parsed. |
| `save(key, value)` | Serializes `value` to JSON and writes it to LocalStorage. Errors (quota full, storage disabled) are caught and ignored. |

**Storage keys**

| Key | Contents |
|---|---|
| `ebv_transactions` | Array of Expense objects |
| `ebv_categories` | Array of category names (defaults + custom) |
| `ebv_theme` | `"light"` or `"dark"` |

_Requirements: 1.3, 7.1, 7.2, 7.3, 7.4, 8.4, 8.5, 10.2_

### 2. Validator

Validation runs inside `addTransaction(e)` and `addCategory(e)` before any data is changed.

**Expense rules**

- Item_Name must be non-empty after trimming
- Amount must be present, a number, and greater than 0
- Category must be selected

On failure: each invalid field gets the `invalid` CSS class, the first invalid field is focused, and an error message is shown in `#formError`:

- `"Amount must be a number greater than 0."` when the Amount was entered but is not valid
- `"Please fill in all fields."` otherwise

Typing in a highlighted field removes its `invalid` class.

**Category rules**

- Name must be non-empty after trimming → `"Enter a category name."`
- Name must not already exist (case-insensitive) → `"That category already exists."`

_Requirements: 2.1–2.6, 8.2, 8.3_

### 3. Calculator

| Logic | Description |
|---|---|
| Total (in `renderTotal`) | `transactions.reduce((sum, t) => sum + t.amount, 0)` |
| Category totals (in `renderChart`) | Builds an object `{ [category]: total }` for categories that have at least one Expense |
| `formatMoney(n)` | Formats a number as Indonesian Rupiah with `Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 })` |

_Requirements: 5.1, 5.2, 6.1_

### 4. Rendering

| Function | Description |
|---|---|
| `renderAll()` | Calls `renderTotal()`, `renderList()` and `renderChart()`. Used after every add or delete. |
| `renderTotal()` | Shows the formatted Total_Balance and the expense count ("1 transaction" / "N transactions"). |
| `renderList()` | Builds the Transaction_List from `sortedTransactions()`. Each item shows a color dot, the name, the category, the amount and a delete button (`data-id`). Shows "No transactions yet." when empty. |
| `renderCategories()` | Fills the Category `<select>` with a placeholder and all categories, keeping the current selection if it still exists. |
| `escapeHtml(str)` | Replaces `& < > " '` with HTML entities. Used for all user text placed in HTML. |

The Transaction_List has a maximum height of 320px and `overflow-y: auto`, so it scrolls when long.

_Requirements: 3.1–3.5, 4.1, 5.2, 5.3, 8.6_

### 5. Visualization_Engine

`renderChart()` draws a Chart.js pie chart.

- The chart is created once and stored in `chart`. Later calls update `chart.data` and call `chart.update()` instead of creating a new chart.
- Each Category's color comes from `colorFor(category)`, which uses the Category's position in the `categories` array to pick from a 10-color palette. Colors stay the same for a Category across renders and match the dots in the Transaction_List.
- The legend is shown at the bottom. The tooltip shows the Category, its formatted total and its percentage of the total.
- Legend text color and slice border color are read from the CSS variables `--text` and `--card`, so the chart matches the current Theme.
- When there are no Expenses, the canvas is hidden and "No data yet — add a transaction." is shown.
- If `Chart` is undefined (CDN not loaded), the function returns early and the rest of the app keeps working.

_Requirements: 6.1–6.6, 8.7, 10.5_

### 6. Expense Actions

| Function | Description |
|---|---|
| `addTransaction(e)` | Prevents form submission, validates input, creates an Expense, saves, resets the form, focuses Item_Name and calls `renderAll()`. |
| `deleteTransaction(id)` | Removes the Expense with the matching id, saves and calls `renderAll()`. |

Delete buttons use event delegation: one click listener on `#txList` finds the closest `.delete-btn` and reads its `data-id`.

_Requirements: 1.2–1.5, 4.2, 4.3_

### 7. Category_Manager (optional feature)

`addCategory(e)` validates the name, appends it to `categories`, saves to `ebv_categories`, re-renders the dropdown and selects the new Category. The UI is a `<details>` section labeled "+ Add custom category". Category names are limited to 20 characters by the input's `maxlength`.

_Requirements: 8.1–8.7_

### 8. Sorting (optional feature)

`sortedTransactions()` returns a sorted **copy** of `transactions` based on `#sortSelect`:

| Value | Order |
|---|---|
| `newest` (default) | `createdAt` descending |
| `amount-desc` | Amount high to low |
| `amount-asc` | Amount low to high |
| `category` | Category A–Z using `localeCompare` |

Changing the selector calls `renderList()`. Because `renderList()` always reads the selector, the chosen order is kept after adds and deletes.

_Requirements: 3.4, 9.1–9.4_

### 9. Theme_Manager (optional feature)

| Function | Description |
|---|---|
| `initTheme()` | Uses the saved Theme if present, otherwise the device setting from `prefers-color-scheme`. |
| `applyTheme(theme)` | Sets `data-theme` on `<html>`, changes the button icon (🌙 in light, ☀️ in dark), saves the Theme and refreshes chart colors. |

Colors are defined as CSS variables in `:root` (light) and overridden in `[data-theme="dark"]`.

_Requirements: 10.1–10.5_

## Data Models

### Expense

```javascript
{
  id: "lq3k9x2abcd",   // string: Date.now() in base 36 + 5 random base-36 chars
  name: "Lunch",       // string: trimmed, 1–50 characters
  amount: 25000,       // number: > 0
  category: "Food",    // string: one of the current categories
  createdAt: 1764254400000 // number: creation timestamp in ms
}
```

### Categories

```javascript
["Food", "Transport", "Fun", "Bills"] // defaults first, then custom categories in the order added
```

### Theme

```javascript
"light" | "dark"
```

## Correctness Properties

A property is a statement that should be true for every valid input. These properties guide testing.

### Property 1: Valid input creates a well-formed Expense
For any non-empty name, positive amount and existing category, adding an Expense increases the list length by one, and the new Expense has a unique `id`, the trimmed name, the given amount and category, and a `createdAt` timestamp.
**Validates: Requirements 1.2, 1.3**

### Property 2: Invalid amounts are rejected
For any amount that is empty, not a number, zero or negative, the submission is rejected and the Expense list is unchanged.
**Validates: Requirements 2.2, 2.3, 2.6**

### Property 3: Blank names are rejected
For any name that is empty or only whitespace, the submission is rejected and the Expense list is unchanged.
**Validates: Requirements 2.1, 2.6**

### Property 4: Missing category is rejected
For any submission without a selected category, the submission is rejected and the Expense list is unchanged.
**Validates: Requirements 2.4, 2.6**

### Property 5: Storage round-trip preserves data
For any list of Expenses, saving and then loading returns an equal list with all ids distinct.
**Validates: Requirements 1.3, 7.1, 7.2**

### Property 6: Deleting removes exactly one Expense
For any list and any id in it, deleting that id removes only that Expense and leaves all others unchanged.
**Validates: Requirements 4.2**

### Property 7: Total equals the sum of amounts
For any list of Expenses, the Total_Balance equals the sum of all amounts.
**Validates: Requirements 5.1, 5.4**

### Property 8: Category totals equal the sum of matching Expenses
For any list of Expenses, each Category total equals the sum of amounts of Expenses in that Category, and the Category totals add up to the Total_Balance.
**Validates: Requirements 6.1, 6.2**

### Property 9: Distinct colors per Category
For up to 10 Categories, each Category gets a different color, and the same Category always gets the same color.
**Validates: Requirements 6.3**

### Property 10: User text is escaped
For any name or category containing HTML characters, the rendered output shows the text literally and creates no new HTML elements.
**Validates: Requirements 3.2**

### Property 11: Duplicate category names are rejected
For any existing category name in any letter case, adding it again is rejected and the category list is unchanged.
**Validates: Requirements 8.2**

### Property 12: Empty category names are rejected
For any empty or whitespace-only name, adding a category is rejected and the category list is unchanged.
**Validates: Requirements 8.3**

### Property 13: Sorting orders correctly without changing stored data
For any list and any Sort_Option, the displayed order follows that option, and the stored list is unchanged.
**Validates: Requirements 9.1, 9.2, 9.4**

### Property 14: Theme persists
For any Theme selected, reloading the app applies the same Theme.
**Validates: Requirements 10.2, 10.3**

## Error Handling

| Situation | Handling |
|---|---|
| Invalid expense input | Show an inline error, highlight invalid fields, focus the first one, do not save |
| Invalid category name | Show an inline error under the category form, do not save |
| LocalStorage data missing or corrupt | `load()` returns the default (empty list / default categories / no theme) |
| LocalStorage full or disabled | `save()` catches the error; the app keeps working for the current session |
| Chart.js fails to load | `renderChart()` returns early; list, total and form keep working |
| HTML in user text | Escaped by `escapeHtml()` before rendering |

## Testing Strategy

The project brief says no test setup is required, so automated tests are optional.

### Manual testing (required)

- Add expenses in each category and check the list, total and chart update
- Submit the form with each field empty, and with amounts of 0, -5 and text
- Delete expenses and check the list, total and chart update
- Refresh the page and check all data, categories and the Theme are kept
- Add a custom category, a duplicate (different case) and an empty name
- Try each Sort_Option, then add and delete with a sort selected
- Toggle the Theme and check the chart legend stays readable
- Enter `<b>test</b>` as a name and check it shows as plain text
- Check the layout on a phone-sized screen and on desktop
- Test in Chrome, Firefox, Edge and Safari

### Property-based tests (optional)

If automated tests are added later, the Correctness Properties above can be tested with a library such as fast-check. Because all functions are private inside the IIFE, the pure logic (validation, totals, sorting, escaping) would first need to be exposed, for example through a `window.__ebv` test hook, without adding another JavaScript file.