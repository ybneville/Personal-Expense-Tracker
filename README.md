ExpenseFlow – Personal Expense Tracker

ExpenseFlow is a personal finance management web application designed to help users track their income, monitor expenses, and understand their spending habits through a clean and interactive dashboard.

The application provides a simple way to record financial transactions, monitor account balances, and visualize financial activity.

Features

Dashboard

- View total account balance.
- Monitor total income.
- Track total expenses.
- View a financial overview through a spending chart.

Transaction Management

- Add new income and expense transactions.
- Edit existing transactions.
- Delete transactions.
- Categorize transactions.
- View transaction dates and amounts.

Search and Filtering

- Search transactions by name or category.
- Filter transactions by income or expense.
- View all transactions in one place.

Data Persistence

- Uses browser Local Storage to preserve transaction records between sessions.

Responsive Design

- Responsive interface for desktop, tablet and mobile devices.
- Clean and user-friendly dashboard layout.

Technology Stack

Technology| Purpose
React| User interface development
TypeScript| Type safety and application logic
Vite| Development server and build tool
CSS| Application styling
Local Storage| Browser-based data persistence
GitHub| Version control and source code management
Vercel| Application deployment

Project Structure

personal-expense-tracker/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── AddTransaction.tsx
│   │   ├── EditTransaction.tsx
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── SummaryCard.tsx
│   │   ├── TransactionList.tsx
│   │   └── spendingchart.tsx
│   │
│   ├── pages/
│   │   └── Dashboard.tsx
│   │
│   ├── services/
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   │
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md

Getting Started

Prerequisites

Ensure you have the following installed:

- Node.js
- npm
- Git

Installation

1. Clone the repository:

git clone https://github.com/ybneville/personal-expense-tracker.git

2. Navigate into the project directory:

cd personal-expense-tracker

3. Install dependencies:

npm install

4. Start the development server:

npm run dev

5. Open the local URL provided by Vite in your browser.

Building for Production

To create an optimized production build, run:

npm run build

To preview the production build locally:

npm run preview

Deployment

ExpenseFlow is deployed using Vercel, with GitHub integration for source code management and deployment updates.

Production build settings:

- Framework: Vite
- Build command: "npm run build"
- Output directory: "dist"

Future Improvements

Planned enhancements include:

- User registration and authentication.
- Secure login and logout functionality.
- Supabase database integration.
- Individual user financial records.
- Password recovery.
- Enhanced financial reports and analytics.
- Monthly budgeting and spending limits.

Project Status

Currently under development.

The core dashboard and transaction management functionality have been implemented. Authentication and cloud-based database integration are planned improvements.

Author

Willy Neville Wanjala

- GitHub: "@ybneville" (https://github.com/ybneville)
- LinkedIn: "Willy Neville Wanjala" (https://www.linkedin.com/in/willy-neville-1b78a22a4)

---

ExpenseFlow – Take control of your finances, one transaction at a time.