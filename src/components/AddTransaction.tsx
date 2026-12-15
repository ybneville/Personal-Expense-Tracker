
import { useState } from "react";
import type { Transaction } from "./TransactionList";

type AddTransactionProps = {
  onAddTransaction: (
    transaction: Omit<Transaction, "id">
  ) => void;
};

function AddTransaction({ onAddTransaction }: AddTransactionProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !amount || Number(amount) <= 0) {
      return;
    }

    onAddTransaction({
      name: name.trim(),
      category,
      date: new Date().toLocaleDateString("en-KE"),
      amount: Number(amount),
      type,
    });

    setName("");
    setCategory("Food");
    setAmount("");
    setType("expense");
  }

  return (
    <section className="add-transaction-section">
      <h2>Add New Transaction</h2>
      <p>Record your income or expenses.</p>

      <form onSubmit={handleSubmit}>
        <label>Transaction Name</label>
        <input
          type="text"
          placeholder="e.g. Groceries"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <label>Category</label>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option>Food</option>
          <option>Housing</option>
          <option>Transport</option>
          <option>Entertainment</option>
          <option>Salary</option>
          <option>Other</option>
        </select>

        <label>Amount (KSh)</label>
        <input
          type="number"
          placeholder="Enter amount"
          min="1"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          required
        />

        <label>Transaction Type</label>
        <select
          value={type}
          onChange={(event) =>
            setType(event.target.value as "income" | "expense")
          }
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <button type="submit">Add Transaction</button>
      </form>
    </section>
  );
}

export default AddTransaction;
