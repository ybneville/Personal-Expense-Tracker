
import { useEffect, useState } from "react";
import type { Transaction } from "./TransactionList";
import {
  getCategories,
  type Category,
} from "../services/categoryService";

type AddTransactionProps = {
  onAddTransaction: (
    transaction: Omit<Transaction, "id">
  ) => Promise<void>;
};

function AddTransaction({ onAddTransaction }: AddTransactionProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const availableCategories = categories.filter(
    (item) => item.type === type
  );

  useEffect(() => {
    async function loadCategories() {
      try {
        setLoadingCategories(true);
        setCategoryError("");

        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error("Could not load categories:", error);
        setCategoryError(
          "Could not load your categories. Please refresh."
        );
      } finally {
        setLoadingCategories(false);
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
    if (
      !availableCategories.some(
        (item) => item.name === category
      )
    ) {
      setCategory(availableCategories[0]?.name ?? "");
    }
  }, [categories, type, category]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) return;

    if (!name.trim() || !amount || Number(amount) <= 0) {
      setFormError("Please enter valid transaction details.");
      return;
    }

    if (!category) {
      setFormError("Please create and select a category first.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      await onAddTransaction({
        name: name.trim(),
        category,
        date: new Date().toLocaleDateString("en-KE"),
        amount: Number(amount),
        type,
      });

      setName("");
      setAmount("");
      setCategory(availableCategories[0]?.name ?? "");
    } catch (error) {
      console.error("Transaction submission failed:", error);
      setFormError(
        "Transaction could not be saved. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="add-transaction-section">
      <h2>Add New Transaction</h2>
      <p>Record your income or expenses.</p>

      {formError && (
        <p role="alert" className="error-message">
          {formError}
        </p>
      )}

      {categoryError && (
        <p role="alert" className="error-message">
          {categoryError}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="transaction-name">
          Transaction Name
        </label>

        <input
          id="transaction-name"
          type="text"
          placeholder="e.g. Monthly Salary"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <label htmlFor="transaction-type">
          Transaction Type
        </label>

        <select
          id="transaction-type"
          value={type}
          onChange={(event) =>
            setType(event.target.value as "income" | "expense")
          }
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <label htmlFor="transaction-category">
          Category
        </label>

        <select
          id="transaction-category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          disabled={
            loadingCategories ||
            availableCategories.length === 0
          }
          required
        >
          <option value="">
            {loadingCategories
              ? "Loading categories..."
              : "Select a category"}
          </option>

          {availableCategories.map((item) => (
            <option key={item.id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>

        {!loadingCategories &&
          availableCategories.length === 0 && (
            <p className="category-empty">
              No {type} categories found. Add one from the
              Categories page first.
            </p>
          )}

        <label htmlFor="transaction-amount">
          Amount (KSh)
        </label>

        <input
          id="transaction-amount"
          type="number"
          placeholder="Enter amount"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          required
        />

        <button
          type="submit"
          disabled={
            submitting ||
            loadingCategories ||
            availableCategories.length === 0
          }
        >
          {submitting ? "Saving..." : "Add Transaction"}
        </button>
      </form>
    </section>
  );
}

export default AddTransaction;
