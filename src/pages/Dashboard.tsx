
import { useState, useEffect } from "react";

import Header from "../components/Header";
import SummaryCard from "../components/SummaryCard";
import TransactionList, {
  type Transaction,
} from "../components/TransactionList";
import SpendingChart from "../components/spendingchart";
import AddTransaction from "../components/AddTransaction";
import EditTransaction from "../components/EditTransaction";

import {
  getTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  type DatabaseTransaction,
} from "../services/transactionService";

// Convert Supabase records into application transactions.
function formatTransaction(
  transaction: DatabaseTransaction
): Transaction {
  return {
    id: transaction.id,
    name: transaction.title,
    category: transaction.category ?? "",
    date: new Date(
      `${transaction.transaction_date}T00:00:00`
    ).toLocaleDateString("en-KE"),
    amount: Number(transaction.amount),
    type: transaction.type,
  };
}

// Extract useful error information.
function getErrorMessage(error: unknown): string {
  if (error && typeof error === "object") {
    const details = error as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    };

    return [
      details.message,
      details.details,
      details.hint,
      details.code ? `Error code: ${details.code}` : "",
    ]
      .filter(Boolean)
      .join(" | ");
  }

  return String(error);
}

function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [transactionFilter, setTransactionFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load transactions from Supabase.
  async function loadTransactions() {
    try {
      setLoading(true);
      setErrorMessage("");

      const data = await getTransactions();

      setTransactions(data.map(formatTransaction));
    } catch (error) {
      console.error("FULL TRANSACTION LOADING ERROR:", error);

      setErrorMessage(
        `Could not load transactions: ${getErrorMessage(error)}`
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  // Calculate financial summaries.
  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const totalBalance = totalIncome - totalExpenses;

  // Search and filter transactions.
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

  // Add a transaction.
  async function handleAddTransaction(
    newTransaction: Omit<Transaction, "id">
  ): Promise<void> {
    try {
      setErrorMessage("");
      setSuccessMessage("");

      const savedTransaction = await addTransaction({
        title: newTransaction.name,
        amount: newTransaction.amount,
        type: newTransaction.type,
        category: newTransaction.category,
        transaction_date: new Date().toISOString().slice(0, 10),
      });

      setTransactions((current) => [
        formatTransaction(savedTransaction),
        ...current,
      ]);

      setSuccessMessage("Transaction added successfully!");
    } catch (error) {
      console.error("FULL SUPABASE INSERT ERROR:", error);

      setErrorMessage(
        `Could not save transaction: ${getErrorMessage(error)}`
      );

      throw error;
    }
  }

  // Delete a transaction.
  async function handleDeleteTransaction(id: string) {
    try {
      setErrorMessage("");
      setSuccessMessage("");

      await deleteTransaction(id);

      setTransactions((current) =>
        current.filter((transaction) => transaction.id !== id)
      );

      if (editingTransaction?.id === id) {
        setEditingTransaction(null);
      }

      setSuccessMessage("Transaction deleted successfully!");
    } catch (error) {
      console.error("FULL SUPABASE DELETE ERROR:", error);

      setErrorMessage(
        `Could not delete transaction: ${getErrorMessage(error)}`
      );
    }
  }

  // Open edit form.
  function handleEditTransaction(transaction: Transaction) {
    setEditingTransaction({ ...transaction });
  }

  // Save edited transaction.
  async function handleSaveEdit(updatedTransaction: Transaction) {
    try {
      setErrorMessage("");
      setSuccessMessage("");

      const savedTransaction = await updateTransaction(
        updatedTransaction.id,
        {
          title: updatedTransaction.name,
          amount: updatedTransaction.amount,
          type: updatedTransaction.type,
          category: updatedTransaction.category,
        }
      );

      setTransactions((current) =>
        current.map((transaction) =>
          transaction.id === updatedTransaction.id
            ? formatTransaction(savedTransaction)
            : transaction
        )
      );

      setEditingTransaction(null);

      setSuccessMessage("Transaction updated successfully!");
    } catch (error) {
      console.error("FULL SUPABASE UPDATE ERROR:", error);

      setErrorMessage(
        `Could not update transaction: ${getErrorMessage(error)}`
      );
    }
  }

  function handleCancelEdit() {
    setEditingTransaction(null);
  }

  return (
    <div className="dashboard">

      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {/* Notifications */}
      {errorMessage && (
        <div className="error-message" role="alert">
          <strong>Error:</strong> {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="success-message" role="status">
          {successMessage}
        </div>
      )}

      {/* Financial Summary */}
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

      {/* Dashboard Content */}
      <section className="dashboard-content">

        {/* Financial Overview */}
        <div className="overview-section">

          <div className="section-header">
            <div>
              <h2>Financial Overview</h2>
              <p>Your financial activity at a glance.</p>
            </div>
          </div>

          <SpendingChart transactions={transactions} />

        </div>

        {/* Transactions */}
        <div className="transactions-area">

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

          {loading ? (
            <p>Loading your transactions...</p>
          ) : (
            <TransactionList
              transactions={filteredTransactions}
              onDeleteTransaction={handleDeleteTransaction}
              onEditTransaction={handleEditTransaction}
            />
          )}

          {!loading && filteredTransactions.length === 0 && (
            <p>No matching transactions found.</p>
          )}

          <button
            type="button"
            onClick={loadTransactions}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh Transactions"}
          </button>

        </div>

      </section>

      {/* Edit Transaction */}
      {editingTransaction && (
        <EditTransaction
          key={editingTransaction.id}
          transaction={editingTransaction}
          onSave={handleSaveEdit}
          onCancel={handleCancelEdit}
        />
      )}

      {/* Add Transaction */}
      <AddTransaction
        onAddTransaction={handleAddTransaction}
      />

    </div>
  );
}

export default Dashboard;
