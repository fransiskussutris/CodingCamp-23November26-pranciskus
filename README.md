# CodingCamp-23November26-pranciskus
# 💰 Expense & Budget Visualizer

A simple, mobile-friendly web app for tracking daily spending. Add expenses, see your total balance, review your transaction history, and see where your money goes with a pie chart. Everything runs in the browser, with no sign-up, no server, and no setup.

## ✨ Features

### Core
- **Add transactions**: enter an item name, amount and category (Food, Transport, Fun)
- **Form validation**: all fields are required, and the amount must be greater than 0
- **Transaction list**: a scrollable history showing each item's name, amount and category
- **Delete transactions**: remove any entry with one click
- **Total balance**: shown at the top and updated automatically
- **Pie chart**: spending by category, with amounts and percentages on hover
- **Saved automatically**: all data is kept in your browser's Local Storage

### Extras
- **Custom categories**: add your own categories, such as Bills or Shopping
- **Sorting**: order transactions by newest, amount (high/low) or category
- **Dark/light mode**: switch themes with one tap; your choice is remembered

## 🛠️ Built With

- HTML5
- CSS3 (custom properties for theming)
- Vanilla JavaScript (no frameworks)
- [Chart.js](https://www.chartjs.org/) for the pie chart
- Browser Local Storage API

## 📁 Project Structure

```
expense-visualizer/
├── index.html        # Page structure
├── css/
│   └── style.css     # All styles, including light/dark themes
├── js/
│   └── app.js        # All application logic
└── .kiro/
    └── specs/        # Requirements, design and task plan (Kiro)
```

## 🚀 Getting Started

No installation or build step is needed.

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR-USERNAME/expense-visualizer.git
   ```
2. Open `index.html` in your browser.

You need an internet connection the first time, so the chart library can load from its CDN. Everything else works offline.

## 📖 How to Use

1. **Add an expense:** type the item name and amount, choose a category, then tap **Add Transaction**.
2. **Add a category:** open **+ Add custom category**, type a name and tap **Add**.
3. **Sort the list:** use the dropdown above the transaction list.
4. **Delete an expense:** tap the **×** next to it.
5. **Switch theme:** tap the 🌙 / ☀️ button in the top-right corner.

## 💾 Data & Privacy

All data is stored only in your browser's Local Storage. Nothing is sent to a server. Clearing your browser data will delete your transactions.

## 🌐 Browser Support

Works in current versions of Chrome, Firefox, Edge and Safari, on desktop and mobile.

## ⚙️ Customization

Amounts are shown in Indonesian Rupiah (IDR). To use another currency, edit this line in `js/app.js`:

```javascript
const formatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
```

For example, use `"en-US"` and `"USD"` for US dollars.

## 📝 License

This project is free to use for learning and personal purposes.