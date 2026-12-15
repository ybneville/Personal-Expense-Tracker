
import { useState, useEffect } from "react";

import Header from "../components/Header";
import SummaryCard from "../components/SummaryCard";
import TransactionList, {
  type Transaction,
} from "../components/TransactionList";
import SpendingChart from "../components/spendingchart";
import AddTransaction from "../components/AddTransaction";
import EditTransaction from "../components/EditTransaction";

function Dashboard() {
  // Load transactions from local storage
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const savedTransactions = localStorage.getItem(
      "expenseflow-transactions"
    );

    if (savedTransactions) {
      try {
        return JSON.parse(savedTransactions) as Transaction[];
      } catch {
        console.error("Could not load saved transactions.");
      }
    }

    return [
      {
        id: 1,
        name: "Monthly Salary",
        category: "Income",
        date: "15 Dec 2026",
        amount: 45000,
        type: "income",
      },
      {
        id: 2,
        name: "House Rent",
        category: "Housing",
        date: "14 Dec 2026",
        amount: 12000,
        type: "expense",
      },
      {
        id: 3,
        name: "Groceries",
        category: "Food",
        date: "13 Dec 2026",
        amount: 2500,
        type: "expense",
      },
      {
        id: 4,
        name: "Transport",
        category: "Travel",
        date: "12 Dec 2026",
        amount: 1200,
        type: "expense",
      },
    ];
  });

  // Track the transaction being edited
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);

  // Search state
  const [searchTerm, setSearchTerm] = useState("");

  // Filter state
  const [transactionFilter, setTransactionFilter] = useState("all");

  // Save transactions whenever they change
  useEffect(() => {
    localStorage.setItem(
      "expenseflow-transactions",
      JSON.stringify(transactions)
    );
  }, [transactions]);

  // Calculate total income
  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

  // Calculate total expenses
  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  // Calculate total balance
  const totalBalance = totalIncome - totalExpenses;

  // Search and filter transactions
  const filteredTransactions = transactions.filter((transaction) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      transaction.name.toLowerCase().includes(search) ||
      transaction.category.toLowerCase().includes(search);

    const matchesFilter =
      transactionFilter === "all" ||
      transaction.type === transactionFilter;

    return matchesSearch && matchesFilter;
  });

  // Add a new transaction
  function handleAddTransaction(
    newTransaction: Omit<Transaction, "id">
  ) {
    const transaction: Transaction = {
      ...newTransaction,
      id: Date.now(),
    };

    setTransactions((current) => [
      transaction,
      ...current,
    ]);
  }

  // Delete a transaction
  function handleDeleteTransaction(id: number) {
    setTransactions((current) =>
      current.filter((transaction) => transaction.id !== id)
    );

    if (editingTransaction?.id === id) {
      setEditingTransaction(null);
    }
  }

  // Open the edit form
  function handleEditTransaction(transaction: Transaction) {
    setEditingTransaction({ ...transaction });
  }

  // Save edited transaction
  function handleSaveEdit(updatedTransaction: Transaction) {
    setTransactions((current) =>
      current.map((transaction) =>
        transaction.id === updatedTransaction.id
          ? updatedTransaction
          : transaction
      )
    );

    setEditingTransaction(null);
  }

  // Cancel editing
  function handleCancelEdit() {
    setEditingTransaction(null);
  }

  return (
    <div className="dashboard">

      {/* HEADER */}
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {/* FINANCIAL SUMMARY */}
      <section className="summary-grid">
        <SummaryCard
          title="Total Balance"
          amount={`KSh ${totalBalance.toLocaleString("en-KE")}`}
          icon="◈"
        />

        <SummaryCard
          title="Total Income"
          amount={`KSh ${totalIncome.toLocaleString("en-KE")}`}
          icon="↗"
        />

        <SummaryCard
          title="Total Expenses"
          amount={`KSh ${totalExpenses.toLocaleString("en-KE")}`}
          icon="↘"
        />
      </section>

      {/* DASHBOARD CONTENT */}
      <section className="dashboard-content">

        {/* FINANCIAL OVERVIEW */}
        <div className="overview-section">
          <div className="section-header">
            <div>
              <h2>Financial Overview</h2>
              <p>Your financial activity at a glance.</p>
            </div>

            <select defaultValue="This Month">
              <option>This Month</option>
              <option>Last Month</option>
              <option>Last 3 Months</option>
            </select>
          </div>

          <SpendingChart transactions={transactions} />
        </div>

        {/* TRANSACTION SECTION */}
        <div className="transactions-area">

          {/* TRANSACTION FILTER */}
          <div className="transaction-filter">
            <label htmlFor="transaction-filter">
              Filter transactions:
            </label>

            <select
              id="transaction-filter"
              value={transactionFilter}
              onChange={(event) =>
                setTransactionFilter(event.target.value)
              }
            >
              <option value="all">All Transactions</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
            </select>
          </div>

          {/* TRANSACTION LIST */}
          <TransactionList
            transactions={filteredTransactions}
            onDeleteTransaction={handleDeleteTransaction}
            onEditTransaction={handleEditTransaction}
          />

        </div>
      </section>

      {/* EDIT TRANSACTION FORM */}
      {editingTransaction && (
        <EditTransaction
          key={editingTransaction.id}
          transaction={editingTransaction}
          onSave={handleSaveEdit}
          onCancel={handleCancelEdit}
        />
      )}

      {/* ADD TRANSACTION FORM */}
      <AddTransaction
        onAddTransaction={handleAddTransaction}
      />

    </div>
  );
}

export default Dashboard;
