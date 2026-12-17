
import { useEffect, useState } from "react";

import Header from "../components/Header";
import TransactionList, {
  type Transaction,
} from "../components/TransactionList";
import EditTransaction from "../components/EditTransaction";

import {
  getTransactions,
  updateTransaction,
  deleteTransaction,
  type DatabaseTransaction,
} from "../services/transactionService";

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

function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadTransactions() {
    try {
      setLoading(true);
      setErrorMessage("");

      const data = await getTransactions();
      setTransactions(data.map(formatTransaction));
    } catch (error) {
      console.error("Transaction loading failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load transactions."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const filteredTransactions = transactions.filter((item) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      item.name.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search);

    const matchesFilter =
      filter === "all" || item.type === filter;

    return matchesSearch && matchesFilter;
  });

  async function handleDelete(id: string) {
    try {
      setErrorMessage("");

      await deleteTransaction(id);

      setTransactions((current) =>
        current.filter((item) => item.id !== id)
      );

      if (editingTransaction?.id === id) {
        setEditingTransaction(null);
      }
    } catch (error) {
      console.error("Delete failed:", error);
      setErrorMessage("Could not delete this transaction.");
    }
  }

  async function handleSaveEdit(updated: Transaction) {
    try {
      setErrorMessage("");

      const saved = await updateTransaction(updated.id, {
        title: updated.name,
        amount: updated.amount,
        type: updated.type,
        category: updated.category,
      });

      setTransactions((current) =>
        current.map((item) =>
          item.id === updated.id
            ? formatTransaction(saved)
            : item
        )
      );

      setEditingTransaction(null);
    } catch (error) {
      console.error("Update failed:", error);
      setErrorMessage("Could not update this transaction.");
    }
  }

  return (
    <div className="transactions-page">
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      <div className="page-heading">
        <div>
          <h1>Transactions</h1>
          <p>Manage and track all your financial activity.</p>
        </div>

        <button onClick={loadTransactions} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {errorMessage && (
        <p className="error-message" role="alert">
          {errorMessage}
        </p>
      )}

      <section className="transaction-summary">
        <div className="transaction-summary-card income-card">
          <p>Total Income</p>
          <h2 className="income-number">
            KSh {totalIncome.toLocaleString("en-KE")}
          </h2>
        </div>

        <div className="transaction-summary-card expense-card">
          <p>Total Expenses</p>
          <h2 className="expense-number">
            KSh {totalExpenses.toLocaleString("en-KE")}
          </h2>
        </div>

        <div className="transaction-summary-card count-card">
          <p>Total Transactions</p>
          <h2 className="count-number">
            {transactions.length.toLocaleString("en-KE")}
          </h2>
        </div>
      </section>

      <section className="transaction-history">
        <div className="section-header">
          <div>
            <h2>Transaction History</h2>
            <p>Review your recorded transactions.</p>
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All Transactions</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>
        </div>

        {loading ? (
          <p>Loading transactions...</p>
        ) : filteredTransactions.length === 0 ? (
          <p>No transactions found.</p>
        ) : (
          <TransactionList
            transactions={filteredTransactions}
            onDeleteTransaction={handleDelete}
            onEditTransaction={setEditingTransaction}
          />
        )}
      </section>

      {editingTransaction && (
        <EditTransaction
          key={editingTransaction.id}
          transaction={editingTransaction}
          onSave={handleSaveEdit}
          onCancel={() => setEditingTransaction(null)}
        />
      )}
    </div>
  );
}

export default Transactions;
