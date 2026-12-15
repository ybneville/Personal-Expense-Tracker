
export type Transaction = {
    id: number;
    name: string;
    category: string;
    date: string;
    amount: number;
    type: "income" | "expense";
  };
  
  type TransactionListProps = {
    transactions: Transaction[];
    onDeleteTransaction: (id: number) => void;
    onEditTransaction: (transaction: Transaction) => void;
  };
  
  function TransactionList({
    transactions,
    onDeleteTransaction,
    onEditTransaction,
  }: TransactionListProps) {
    return (
      <section className="transaction-section">
        <div className="section-header">
          <h2>Recent Transactions</h2>
        </div>
  
        <div className="transaction-list">
          {transactions.map((transaction) => (
            <div className="transaction-row" key={transaction.id}>
              <div className="transaction-info">
                <h4>{transaction.name}</h4>
  
                <span>
                  {transaction.category} · {transaction.date}
                </span>
              </div>
  
              <div className="transaction-actions">
                <span
                  className={`transaction-amount ${transaction.type}`}
                >
                  {transaction.type === "income" ? "+" : "-"} KSh{" "}
                  {transaction.amount.toLocaleString("en-KE")}
                </span>
  
                <button
                  type="button"
                  className="edit-button"
                  onClick={() => onEditTransaction(transaction)}
                >
                  Edit
                </button>
  
                <button
                  type="button"
                  className="delete-button"
                  onClick={() => onDeleteTransaction(transaction.id)}
                  aria-label={`Delete ${transaction.name}`}
                >
                  ×
                </button>
              </div>
            </div>
          ))}
  
          {transactions.length === 0 && (
            <p className="empty-transactions">
              No transactions available yet.
            </p>
          )}
        </div>
      </section>
    );
  }
  
  export default TransactionList;
  