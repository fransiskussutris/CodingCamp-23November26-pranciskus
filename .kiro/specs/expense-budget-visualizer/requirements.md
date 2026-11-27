# Requirements Document

## Introduction

The Expense & Budget Visualizer is a mobile-friendly web application that enables users to track their daily spending. Users add expenses with a name, amount and category, see their total balance at the top of the page, review and delete entries in a scrollable list, and see their spending by category in a pie chart. The Application is built with HTML, CSS and Vanilla JavaScript, uses Chart.js for the chart, and stores all data in the browser's LocalStorage with no backend server.

## Glossary

- **Application**: The Expense & Budget Visualizer system
- **User**: A person who uses the Application to track spending
- **Expense**: A financial transaction representing money spent by the User, made up of an Item_Name, Amount and Category (shown as a "Transaction" in the interface)
- **Item_Name**: A short text description of what the money was spent on (e.g., Lunch)
- **Amount**: The money spent on an Expense, shown in Indonesian Rupiah (IDR)
- **Category**: A classification label for grouping related Expenses
- **Default_Category**: One of the built-in Categories: Food, Transport, Fun
- **Custom_Category**: A user-defined Category label that extends beyond the Default_Categories
- **Total_Balance**: The sum of the Amounts of all Expenses
- **Input_Form**: The form used to enter a new Expense
- **Transaction_List**: The scrollable list that displays all Expenses
- **Sort_Option**: The order in which the Transaction_List displays Expenses
- **Theme**: The color scheme of the interface, either light or dark
- **Expense_Repository**: The component responsible for storing and retrieving Expense data
- **Validator**: The component responsible for validating input data
- **Calculator**: The component responsible for computing financial totals
- **Visualization_Engine**: The component responsible for generating the pie chart
- **Category_Manager**: The component responsible for managing custom categories
- **Theme_Manager**: The component responsible for switching and saving the Theme
- **LocalStorage**: Browser-based persistent storage for maintaining data across sessions

## Requirements

### Requirement 1: Add Expense

**User Story:** As a User, I want to add expenses to the system, so that I can track my spending.

#### Acceptance Criteria

1. THE Input_Form SHALL provide fields for Item_Name, Amount and Category
2. WHEN a User provides valid expense details (Item_Name, Amount, Category), THE Application SHALL create a new Expense
3. THE Expense_Repository SHALL store the Expense with a unique identifier and a creation timestamp
4. WHEN an Expense is created, THE Application SHALL clear the Input_Form
5. WHEN an Expense is created, THE Application SHALL update the Transaction_List, Total_Balance and chart without reloading the page

### Requirement 2: Validate Expense Input

**User Story:** As a User, I want to be told when my input is incomplete or invalid, so that I do not save incorrect entries.

#### Acceptance Criteria

1. WHEN a User provides an expense without an Item_Name, THE Validator SHALL return an error message
2. WHEN a User provides an expense without an Amount, THE Validator SHALL return an error message
3. WHEN a User provides an expense with an invalid amount (negative, zero or not a number), THE Validator SHALL return an error message
4. WHEN a User provides an expense without a category, THE Validator SHALL return an error message
5. WHEN the Validator returns an error message, THE Application SHALL highlight each invalid field
6. WHEN the Validator returns an error message, THE Application SHALL NOT create an Expense

### Requirement 3: View Expenses

**User Story:** As a User, I want to view my expenses, so that I can review my spending history.

#### Acceptance Criteria

1. WHEN the Application loads, THE Application SHALL retrieve all Expenses from the Expense_Repository
2. THE Transaction_List SHALL display the Item_Name, Amount and Category of each Expense
3. THE Transaction_List SHALL be scrollable when it contains more Expenses than fit in its display area
4. THE Application SHALL display expenses sorted by creation time in descending order (most recent first) by default
5. WHEN no Expenses exist, THE Application SHALL display a message indicating no transactions are available

### Requirement 4: Delete Expense

**User Story:** As a User, I want to delete expenses, so that I can remove incorrect or unwanted entries.

#### Acceptance Criteria

1. THE Transaction_List SHALL display a delete control for each Expense
2. WHEN a User requests to delete an Expense, THE Application SHALL remove it from the Expense_Repository
3. WHEN an Expense is deleted, THE Application SHALL update the Transaction_List, Total_Balance and chart without reloading the page

### Requirement 5: Display Total Balance

**User Story:** As a User, I want to see my total spending at the top of the page, so that I know how much I have spent.

#### Acceptance Criteria

1. THE Calculator SHALL compute the Total_Balance as the sum of all Expense Amounts
2. THE Application SHALL display the Total_Balance at the top of the page, formatted in Indonesian Rupiah
3. THE Application SHALL display the number of Expenses below the Total_Balance
4. WHEN an Expense is added or deleted, THE Application SHALL update the Total_Balance automatically

### Requirement 6: Visualize Spending by Category

**User Story:** As a User, I want to see a visual breakdown of my spending by category, so that I can understand my spending patterns.

#### Acceptance Criteria

1. WHEN Expenses exist, THE Calculator SHALL compute total Expenses for each Category
2. THE Visualization_Engine SHALL generate a pie chart showing the proportion of spending across all Categories
3. THE Visualization_Engine SHALL use distinct colors for each Category
4. WHEN a User hovers over or taps a chart slice, THE Visualization_Engine SHALL display the Category total and its percentage of the Total_Balance
5. WHEN an Expense is added or deleted, THE Visualization_Engine SHALL update the chart automatically
6. WHEN no Expenses exist, THE Application SHALL display a message indicating no data is available

### Requirement 7: Persist Data

**User Story:** As a User, I want my data to remain after I close or refresh the page, so that I do not lose my spending history.

#### Acceptance Criteria

1. THE Expense_Repository SHALL persist all Expenses in LocalStorage
2. WHEN the Application loads, THE Expense_Repository SHALL retrieve all Expenses from LocalStorage
3. IF stored data is missing or cannot be read, THEN THE Application SHALL start with no Expenses and the Default_Categories
4. THE Application SHALL store all data on the client side only, without a backend server

### Requirement 8: Manage Custom Categories

**User Story:** As a User, I want to create my own custom categories, so that I can organize expenses according to my personal needs.

#### Acceptance Criteria

1. WHERE custom categories are enabled, WHEN a User provides a valid category name, THE Category_Manager SHALL create a new Custom_Category
2. WHERE custom categories are enabled, WHEN a User provides a category name that already exists (ignoring letter case), THE Validator SHALL return an error message
3. WHERE custom categories are enabled, WHEN a User provides an empty category name, THE Validator SHALL return an error message
4. WHERE custom categories are enabled, THE Application SHALL persist all Custom_Categories in LocalStorage
5. WHERE custom categories are enabled, WHEN the Application loads, THE Category_Manager SHALL retrieve Custom_Categories from LocalStorage
6. WHERE custom categories are enabled, THE Application SHALL display Custom_Categories alongside Default_Categories in the category selection interface
7. WHERE custom categories are enabled, THE Visualization_Engine SHALL include Custom_Categories in the pie chart

### Requirement 9: Sort Expenses

**User Story:** As a User, I want to sort my expenses, so that I can find large expenses or group them by category.

#### Acceptance Criteria

1. WHERE sorting is enabled, THE Application SHALL provide Sort_Options for newest first, amount high to low, amount low to high, and category (A–Z)
2. WHERE sorting is enabled, WHEN a User selects a Sort_Option, THE Application SHALL reorder the Transaction_List immediately
3. WHERE sorting is enabled, WHEN an Expense is added or deleted, THE Application SHALL keep the selected Sort_Option
4. WHERE sorting is enabled, THE Application SHALL change only the display order and SHALL NOT modify the stored Expenses

### Requirement 10: Toggle Dark/Light Mode

**User Story:** As a User, I want to switch between dark and light mode, so that the Application is comfortable to use in any lighting.

#### Acceptance Criteria

1. WHERE theme switching is enabled, WHEN a User clicks the theme toggle, THE Theme_Manager SHALL switch between light and dark Theme
2. WHERE theme switching is enabled, THE Theme_Manager SHALL persist the selected Theme in LocalStorage
3. WHERE theme switching is enabled, WHEN the Application loads, THE Theme_Manager SHALL apply the saved Theme
4. WHERE theme switching is enabled, WHEN no Theme is saved, THE Theme_Manager SHALL apply the device's light or dark setting
5. WHERE theme switching is enabled, WHEN the Theme changes, THE Visualization_Engine SHALL update the chart colors to match the Theme