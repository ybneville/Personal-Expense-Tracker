
import type { Transaction } from "./TransactionList";

type SpendingChartProps = {
  transactions: Transaction[];
};

function SpendingChart({ transactions }: SpendingChartProps) {
  // Convert transaction dates into JavaScript dates
  function parseTransactionDate(dateString: string): Date | null {
    const parsedDate = new Date(dateString);

    if (!isNaN(parsedDate.getTime())) {
      return parsedDate;
    }

    // Handle dates formatted as DD/MM/YYYY
    const parts = dateString.split("/");

    if (parts.length === 3) {
      const [day, month, year] = parts.map(Number);
      const fallbackDate = new Date(year, month - 1, day);

      if (!isNaN(fallbackDate.getTime())) {
        return fallbackDate;
      }
    }

    return null;
  }

  // Generate the most recent six months
  const currentDate = new Date();

  const monthlySpending = Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - 5 + index,
      1
    );

    const month = monthDate.toLocaleDateString("en", {
      month: "short",
    });

    const amount = transactions
      .filter((transaction) => {
        if (transaction.type !== "expense") return false;

        const transactionDate = parseTransactionDate(
          transaction.date
        );

        return (
          transactionDate !== null &&
          transactionDate.getMonth() === monthDate.getMonth() &&
          transactionDate.getFullYear() === monthDate.getFullYear()
        );
      })
      .reduce((total, transaction) => total + transaction.amount, 0);

    return { month, amount };
  });

  const highestAmount = Math.max(
    ...monthlySpending.map((item) => item.amount),
    1
  );

  return (
    <div className="spending-chart">
      {monthlySpending.map((item) => (
        <div className="chart-column" key={item.month}>
          <span className="chart-tooltip">
            KSh {item.amount.toLocaleString("en-KE")}
          </span>

          <div className="bar-container">
            <div
              className="chart-bar"
              style={{
                height: `${(item.amount / highestAmount) * 100}%`,
              }}
            />
          </div>

          <span className="chart-month">{item.month}</span>
        </div>
      ))}
    </div>
  );
}

export default SpendingChart;
