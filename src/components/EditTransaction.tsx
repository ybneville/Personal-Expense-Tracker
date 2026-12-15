
import { useState, type FormEvent } from "react";
import type { Transaction } from "./TransactionList";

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !amount || Number(amount) <= 0) {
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

  return (
    <section className="edit-transaction-section">
      <h2>Edit Transaction</h2>

      <p>Update the details of this transaction.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="edit-name">Transaction Name</label>
        <input
          id="edit-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <label htmlFor="edit-category">Category</label>
        <select
          id="edit-category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option>Food</option>
          <option>Housing</option>
          <option>Transport</option>
          <option>Entertainment</option>
          <option>Salary</option>
          <option>Income</option>
          <option>Travel</option>
          <option>Other</option>
        </select>

        <label htmlFor="edit-amount">Amount (KSh)</label>
        <input
          id="edit-amount"
          type="number"
          min="1"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          required
        />

        <label htmlFor="edit-type">Transaction Type</label>
        <select
          id="edit-type"
          value={type}
          onChange={(event) =>
            setType(event.target.value as "income" | "expense")
          }
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <div className="edit-form-actions">
          <button type="submit">Save Changes</button>

          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default EditTransaction;
