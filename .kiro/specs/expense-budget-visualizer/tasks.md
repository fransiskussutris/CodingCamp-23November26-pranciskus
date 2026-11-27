# Implementation Plan: Expense & Budget Visualizer

## Overview

This plan breaks down the implementation of the Expense & Budget Visualizer into discrete coding tasks. The application is a single-page web app built with vanilla JavaScript, HTML, and CSS. All logic resides in `js/app.js`, all styling in `css/style.css`, and the structure in `index.html`. Data persists in browser localStorage, and Chart.js (CDN) provides pie chart visualization. Three optional features are included: custom categories, sorting, and a dark/light mode toggle.

## Tasks

- [x] 1. Set up project structure and HTML foundation
  - Create `index.html` with header, balance card, form card, chart card and transaction list card
  - Add form elements for expense input (item name, amount, category dropdown) and an error message area
  - Add container for total balance and expense count
  - Add canvas element for the Chart.js pie chart and a "No data yet" message
  - Add container for the transaction list and a "No transactions yet." message
  - Load Chart.js from CDN and `js/app.js` with the `defer` attribute (Chart.js first)
  - Link `css/style.css`
  - _Requirements: 1.1, 3.2, 5.2, 6.2_

- [x] 2. Create base CSS styling for mobile-first responsive design
  - Create `css/style.css` as the ONLY CSS file
  - Define CSS variables for colors in `:root` (light theme)
  - Style form elements full width with large touch targets
  - Style the total balance card prominently at the top
  - Style transaction list items with flexbox; set max height 320px with vertical scroll
  - Center content with a 560px max width; add a 600px breakpoint for larger screens
  - Use the system font stack
  - _Requirements: 3.3, 5.2_

- [x] 3. Implement data storage helpers in js/app.js
  - [x] 3.1 Create localStorage wrapper functions
    - Implement `load(key, fallback)` to read and parse JSON, returning `fallback` on missing or corrupt data
    - Implement `save(key, value)` to serialize and store, catching quota/storage errors
    - Define storage keys `ebv_transactions`, `ebv_categories`, `ebv_theme`
    - Load initial `transactions` (default `[]`) and `categories` (default Food, Transport, Fun)
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ]* 3.2 Write property test for localStorage round-trip
    - **Property 5: Storage round-trip preserves data**
    - **Validates: Requirements 1.3, 7.1, 7.2**

- [x] 4. Implement add expense with validation in js/app.js
  - [x] 4.1 Create `addTransaction(e)` handler
    - Prevent default form submission
    - Read and trim the item name, parse the amount, read the category
    - Reject empty name, empty/NaN/non-positive amount, and missing category
    - Highlight invalid fields, focus the first one, and show "Please fill in all fields." or "Amount must be a number greater than 0."
    - On success, create the expense with `id` (timestamp + random), `name`, `amount`, `category`, `createdAt`
    - Save to storage, reset the form, focus the item name field, call `renderAll()`
    - Remove the field highlight when the user types in it
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [ ]* 4.2 Write property test for valid expense creation
    - **Property 1: Valid input creates a well-formed Expense**
    - **Validates: Requirements 1.2, 1.3**

  - [ ]* 4.3 Write property tests for validation
    - **Property 2: Invalid amounts are rejected**
    - **Property 3: Blank names are rejected**
    - **Property 4: Missing category is rejected**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.6**

- [x] 5. Implement delete expense in js/app.js
  - [x] 5.1 Create `deleteTransaction(id)` function
    - Filter out the expense with the matching id
    - Save the updated list and call `renderAll()`
    - Attach one click listener to the transaction list and use `closest(".delete-btn")` to read `data-id`
    - _Requirements: 4.1, 4.2, 4.3_

  - [ ]* 5.2 Write property test for deletion
    - **Property 6: Deleting removes exactly one Expense**
    - **Validates: Requirements 4.2**

- [x] 6. Implement total balance in js/app.js
  - [x] 6.1 Create `formatMoney(n)` using `Intl.NumberFormat("id-ID")` with IDR currency and no decimals
    - _Requirements: 5.2_

  - [x] 6.2 Create `renderTotal()` function
    - Sum all amounts with `reduce`
    - Show the formatted total and the count ("1 transaction" / "N transactions")
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 6.3 Write property test for total calculation
    - **Property 7: Total equals the sum of amounts**
    - **Validates: Requirements 5.1, 5.4**

- [x] 7. Implement transaction list rendering in js/app.js
  - [x] 7.1 Create `escapeHtml(str)` utility
    - Replace `& < > " '` with HTML entities
    - Use for all user text placed in HTML
    - _Requirements: 3.2_

  - [x] 7.2 Create `renderList()` function
    - Get the display order from `sortedTransactions()`
    - Show "No transactions yet." when empty
    - Render each item with a category color dot, name, category, formatted amount and a delete button
    - _Requirements: 3.1, 3.2, 3.4, 3.5, 4.1_

  - [ ]* 7.3 Write property test for HTML escaping
    - **Property 10: User text is escaped**
    - **Validates: Requirements 3.2**

- [x] 8. Implement Chart.js pie chart in js/app.js
  - [x] 8.1 Create `colorFor(category)` using the category's index in a 10-color palette
    - _Requirements: 6.3_

  - [x] 8.2 Create `renderChart()` function
    - Compute totals per category that has at least one expense
    - Hide the canvas and show "No data yet — add a transaction." when there is no data
    - Return early if `Chart` is undefined (CDN failed), so the rest of the app keeps working
    - Create the chart once; on later calls update `chart.data` and call `chart.update()`
    - Put the legend at the bottom; tooltip shows formatted amount and percentage
    - Read `--text` and `--card` CSS variables for legend and border colors
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

  - [ ]* 8.3 Write property tests for the pie chart
    - **Property 8: Category totals equal the sum of matching Expenses**
    - **Property 9: Distinct colors per Category**
    - **Validates: Requirements 6.1, 6.2, 6.3**

- [x] 9. Implement application initialization in js/app.js
  - [x] 9.1 Create `renderAll()` to call `renderTotal()`, `renderList()` and `renderChart()`
    - _Requirements: 1.5, 4.3, 5.4, 6.5_

  - [x] 9.2 Wire up start-up
    - Wrap all code in a strict-mode IIFE
    - Attach event listeners for the expense form, category form, sort selector, delete clicks and theme toggle
    - Call `initTheme()`, `renderCategories()` and `renderAll()` on load
    - _Requirements: 3.1, 7.2_

- [ ] 10. Checkpoint - Verify core functionality
  - Ensure add, validate, delete, total, chart and persistence work in the browser, ask the user if questions arise.

- [x] 11. Implement Optional Feature: Custom Categories (Requirement 8)
  - [x] 11.1 Add custom category UI to index.html
    - Add a `<details>` section "+ Add custom category" with a name input (max 20 characters), Add button and error area
    - _Requirements: 8.1_

  - [x] 11.2 Create `renderCategories()` function
    - Fill the category dropdown with a placeholder plus all categories (defaults first, then custom)
    - Keep the current selection if it still exists
    - Escape category names
    - _Requirements: 1.1, 8.6_

  - [x] 11.3 Create `addCategory(e)` handler
    - Trim the name; reject empty names with "Enter a category name."
    - Reject duplicates (case-insensitive) with "That category already exists."
    - Append to `categories`, save to `ebv_categories`, re-render the dropdown and select the new category
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

  - [x] 11.4 Ensure custom categories work in the chart and list
    - `colorFor()` assigns custom categories their own palette color
    - _Requirements: 8.7_

  - [ ]* 11.5 Write property tests for custom categories
    - **Property 11: Duplicate category names are rejected**
    - **Property 12: Empty category names are rejected**
    - **Validates: Requirements 8.2, 8.3**

- [x] 12. Implement Optional Feature: Sort Expenses (Requirement 9)
  - [x] 12.1 Add sort selector above the transaction list in index.html
    - Options: Newest first, Amount high → low, Amount low → high, Category (A–Z)
    - _Requirements: 9.1_

  - [x] 12.2 Create `sortedTransactions()` function
    - Return a sorted copy (do not change the stored list)
    - Sort by `createdAt` descending, amount descending, amount ascending, or category with `localeCompare`
    - Call `renderList()` when the selector changes
    - _Requirements: 3.4, 9.1, 9.2, 9.3, 9.4_

  - [ ]* 12.3 Write property test for sorting
    - **Property 13: Sorting orders correctly without changing stored data**
    - **Validates: Requirements 9.1, 9.2, 9.4**

- [x] 13. Implement Optional Feature: Dark/Light Mode Toggle (Requirement 10)
  - [x] 13.1 Add theme toggle button to the header in index.html
    - Use an `aria-label` for accessibility
    - _Requirements: 10.1_

  - [x] 13.2 Define dark theme CSS variables in css/style.css
    - Override colors in `[data-theme="dark"]`
    - Use CSS variables for all component colors
    - _Requirements: 10.1_

  - [x] 13.3 Implement theme logic in js/app.js
    - `applyTheme(theme)` sets `data-theme` on `<html>`, switches the icon (🌙 / ☀️), saves to `ebv_theme` and refreshes chart colors
    - `initTheme()` applies the saved theme, or the device's `prefers-color-scheme` setting
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

  - [ ]* 13.4 Write property test for theme persistence
    - **Property 14: Theme persists**
    - **Validates: Requirements 10.2, 10.3**

- [ ] 14. Final checkpoint and manual testing
  - Ensure all tests pass, ask the user if questions arise.
  - Manually verify the add/delete/persist flow in the browser
  - Test validation with empty fields and amounts of 0, negative numbers and text
  - Test XSS prevention with HTML tags in item and category names
  - Test custom categories, each sort option, and the theme toggle after a page refresh
  - Test the layout on phone and desktop screen sizes
  - Test in Chrome, Firefox, Edge, Safari (if available)
  - Verify Chart.js loads and displays correctly

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP (the brief says no test setup is required)
- Each task references specific requirements for traceability
- **CRITICAL:** Only one CSS file (`css/style.css`) and one JavaScript file (`js/app.js`) are allowed
- All application logic must reside in `js/app.js` - no additional JS files
- Chart.js is loaded via CDN, not as a separate file
- Checkpoints ensure incremental validation at logical breaks
- Property tests validate the correctness properties in the design document
- Three optional features are included: custom categories, sort, dark/light mode
- Implementation tasks are marked complete because the code already exists; the checkpoints are left open for manual verification

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2", "3.1"] },
    { "id": 2, "tasks": ["3.2", "4.1", "6.1", "7.1", "8.1"] },
    { "id": 3, "tasks": ["4.2", "4.3", "5.1", "6.2", "7.2", "8.2"] },
    { "id": 4, "tasks": ["5.2", "6.3", "7.3", "8.3", "9.1"] },
    { "id": 5, "tasks": ["9.2"] },
    { "id": 6, "tasks": ["10"] },
    { "id": 7, "tasks": ["11.1", "12.1", "13.1", "13.2"] },
    { "id": 8, "tasks": ["11.2", "12.2", "13.3"] },
    { "id": 9, "tasks": ["11.3", "11.4", "12.3", "13.4"] },
    { "id": 10, "tasks": ["11.5"] },
    { "id": 11, "tasks": ["14"] }
  ]
}
```
