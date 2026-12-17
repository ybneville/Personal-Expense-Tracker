
import { useEffect, useMemo, useState } from "react";
import {
  getTransactions,
  type DatabaseTransaction,
} from "../services/transactionService";

type Period = "this-month" | "last-month" | "six-months" | "all";

function formatMoney(amount: number) {
  return `KSh ${amount.toLocaleString("en-KE", {
    maximumFractionDigits: 2,
  })}`;
}

function Reports() {
  const [transactions, setTransactions] = useState<
    DatabaseTransaction[]
  >([]);
  const [period, setPeriod] = useState<Period>("six-months");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadReports() {
    try {
      setLoading(true);
      setErrorMessage("");

      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error("Reports loading failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load reports."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    return transactions.filter((transaction) => {
      const date = new Date(
        `${transaction.transaction_date}T00:00:00`
      );

      if (period === "all") return true;

      if (period === "this-month") {
        return (
          date.getFullYear() === currentYear &&
          date.getMonth() === currentMonth
        );
      }

      if (period === "last-month") {
        const lastMonth = new Date(
          currentYear,
          currentMonth - 1,
          1
        );

        return (
          date.getFullYear() === lastMonth.getFullYear() &&
          date.getMonth() === lastMonth.getMonth()
        );
      }

      const sixMonthsAgo = new Date(
        currentYear,
        currentMonth - 5,
        1
      );

      return date >= sixMonthsAgo && date <= now;
    });
  }, [transactions, period]);

  const totalIncome = filteredTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const totalExpenses = filteredTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const balance = totalIncome - totalExpenses;

  const largestExpense = filteredTransactions
    .filter((item) => item.type === "expense")
    .reduce<DatabaseTransaction | null>(
      (largest, item) =>
        !largest || Number(item.amount) > Number(largest.amount)
          ? item
          : largest,
      null
    );

  const expenseCategories = useMemo(() => {
    const totals: Record<string, number> = {};

    filteredTransactions
      .filter((item) => item.type === "expense")
      .forEach((item) => {
        const category = item.category || "Uncategorized";

        totals[category] =
          (totals[category] || 0) + Number(item.amount);
      });

    return Object.entries(totals)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions]);

  const monthlyData = useMemo(() => {
    const now = new Date();

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - index),
        1
      );

      const year = date.getFullYear();
      const month = date.getMonth();

      const monthTransactions = filteredTransactions.filter(
        (item) => {
          const transactionDate = new Date(
            `${item.transaction_date}T00:00:00`
          );

          return (
            transactionDate.getFullYear() === year &&
            transactionDate.getMonth() === month
          );
        }
      );

      return {
        label: date.toLocaleDateString("en-KE", {
          month: "short",
        }),
        income: monthTransactions
          .filter((item) => item.type === "income")
          .reduce(
            (sum, item) => sum + Number(item.amount),
            0
          ),
        expenses: monthTransactions
          .filter((item) => item.type === "expense")
          .reduce(
            (sum, item) => sum + Number(item.amount),
            0
          ),
      };
    });

    return months;
  }, [filteredTransactions]);

  const chartMaximum = Math.max(
    1,
    ...monthlyData.flatMap((item) => [
      item.income,
      item.expenses,
    ])
  );

  const categoryMaximum = Math.max(
    1,
    ...expenseCategories.map((item) => item.amount)
  );

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <h1>Financial Reports</h1>
          <p>
            Understand your income, expenses and spending habits.
          </p>
        </div>

        <button
          className="reports-refresh"
          onClick={loadReports}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div className="reports-filter">
        <label htmlFor="report-period">
          Report period
        </label>

        <select
          id="report-period"
          value={period}
          onChange={(event) =>
            setPeriod(event.target.value as Period)
          }
        >
          <option value="this-month">This Month</option>
          <option value="last-month">Last Month</option>
          <option value="six-months">Last 6 Months</option>
          <option value="all">All Time</option>
        </select>
      </div>

      {errorMessage && (
        <p className="error-message" role="alert">
          {errorMessage}
        </p>
      )}

      {loading ? (
        <p className="reports-loading">
          Loading your financial reports...
        </p>
      ) : (
        <>
          <section className="reports-summary">
            <div className="report-card">
              <p>Total Income</p>
              <h2 className="report-income">
                {formatMoney(totalIncome)}
              </h2>
            </div>

            <div className="report-card">
              <p>Total Expenses</p>
              <h2 className="report-expense">
                {formatMoney(totalExpenses)}
              </h2>
            </div>

            <div className="report-card">
              <p>Net Balance</p>
              <h2 className={balance >= 0 ? "report-income" : "report-expense"}>
                {formatMoney(balance)}
              </h2>
            </div>

            <div className="report-card">
              <p>Transactions</p>
              <h2 className="report-neutral">
                {filteredTransactions.length.toLocaleString("en-KE")}
              </h2>
            </div>
          </section>

          <section className="reports-main-grid">
            <div className="report-panel monthly-report">
              <div className="report-panel-heading">
                <div>
                  <h2>Monthly Overview</h2>
                  <p>Income compared with expenses.</p>
                </div>
              </div>

              <div className="chart-legend">
                <span>
                  <i className="legend-income" />
                  Income
                </span>

                <span>
                  <i className="legend-expense" />
                  Expenses
                </span>
              </div>

              <div className="monthly-chart">
                {monthlyData.map((month, index) => (
                  <div className="month-column" key={`${month.label}-${index}`}>
                    <div className="month-bars">
                      <div
                        className="month-bar income-bar"
                        style={{
                          height: `${(month.income / chartMaximum) * 100}%`,
                        }}
                        title={`Income: ${formatMoney(month.income)}`}
                      />

                      <div
                        className="month-bar expense-bar"
                        style={{
                          height: `${(month.expenses / chartMaximum) * 100}%`,
                        }}
                        title={`Expenses: ${formatMoney(month.expenses)}`}
                      />
                    </div>

                    <span>{month.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="report-panel spending-report">
              <div className="report-panel-heading">
                <div>
                  <h2>Expense Breakdown</h2>
                  <p>Spending by category.</p>
                </div>
              </div>

              {expenseCategories.length === 0 ? (
                <p className="report-empty">
                  No expense records for this period.
                </p>
              ) : (
                <div className="expense-category-list">
                  {expenseCategories.map((item) => (
                    <div
                      className="expense-category-item"
                      key={item.name}
                    >
                      <div className="expense-category-details">
                        <span>{item.name}</span>
                        <strong>{formatMoney(item.amount)}</strong>
                      </div>

                      <div className="category-progress">
                        <div
                          className="category-progress-fill"
                          style={{
                            width: `${(item.amount / categoryMaximum) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="report-panel report-insights">
            <h2>Transaction Insights</h2>

            <div className="insight-item">
              <div>
                <p>Largest Expense</p>
                <h3>
                  {largestExpense
                    ? largestExpense.title
                    : "No expenses recorded"}
                </h3>
              </div>

              <strong>
                {largestExpense
                  ? formatMoney(Number(largestExpense.amount))
                  : "KSh 0"}
              </strong>
            </div>

            <div className="insight-item">
              <div>
                <p>Average Expense</p>
                <h3>
                  {filteredTransactions.filter(
                    (item) => item.type === "expense"
                  ).length > 0
                    ? formatMoney(
                        totalExpenses /
                          filteredTransactions.filter(
                            (item) => item.type === "expense"
                          ).length
                      )
                    : "KSh 0"}
                </h3>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Reports;
