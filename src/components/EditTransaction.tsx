
import { useEffect, useState, type FormEvent } from "react";
import type { Transaction } from "./TransactionList";
import {
  getCategories,
  type Category,
} from "../services/categoryService";

type EditTransactionProps = {
  transaction: Transaction;
  onSave: (transaction: Transaction) => void;
  onCancel: () => void;
};

function EditTransaction({
  transaction,
  onSave,
  onCancel,
}: EditTransactionProps) {
  const [name, setName] = useState(transaction.name);
  const [category, setCategory] = useState(transaction.category);
  const [amount, setAmount] = useState(
    String(transaction.amount)
  );
  const [type, setType] = useState<"income" | "expense">(
    transaction.type
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState("");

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
          "Could not load categories. Please refresh."
        );
      } finally {
        setLoadingCategories(false);
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
    if (!category && availableCategories.length > 0) {
      setCategory(availableCategories[0].name);
    }
  }, [categories, type, category]);

  function handleTypeChange(
    newType: "income" | "expense"
  ) {
    setType(newType);
    setCategory("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !amount || Number(amount) <= 0) {
      return;
    }

    if (!category) {
      return;
    }

    const updatedTransaction: Transaction = {
      ...transaction,
      name: name.trim(),
      category,
      amount: Number(amount),
      type,
    };

    onSave(updatedTransaction);
  }

  const categoryStillExists = availableCategories.some(
    (item) => item.name === category
  );

  return (
    <section className="edit-transaction-section">
      <h2>Edit Transaction</h2>

      <p>Update the details of this transaction.</p>

      {categoryError && (
        <p role="alert" className="error-message">
          {categoryError}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="edit-name">
          Transaction Name
        </label>

        <input
          id="edit-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <label htmlFor="edit-type">
          Transaction Type
        </label>

        <select
          id="edit-type"
          value={type}
          onChange={(event) =>
            handleTypeChange(
              event.target.value as "income" | "expense"
            )
          }
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <label htmlFor="edit-category">
          Category
        </label>

        <select
          id="edit-category"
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

          {category && !categoryStillExists && (
            <option value={category}>
              {category} (existing category)
            </option>
          )}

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

        <label htmlFor="edit-amount">
          Amount (KSh)
        </label>

        <input
          id="edit-amount"
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          required
        />

        <div className="edit-form-actions">
          <button
            type="submit"
            disabled={loadingCategories || !category}
          >
            Save Changes
          </button>

          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default EditTransaction;
