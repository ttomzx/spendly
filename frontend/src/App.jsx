import { useEffect, useState } from "react";

const baseURL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");
const API_URL = `${baseURL}/api/expenses`;
const SUMMARY_URL = `${baseURL}/api/expenses/summary`;
const CATEGORY_URL = `${baseURL}/api/expenses/categories`;

function App() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [summary, setSummary] = useState({
    count: 0,
    total: 0,
    average: 0,
  });

  const [form, setForm] = useState({
    amount: "",
    category: "",
    description: "",
    expense_date: "",
  });

  // =========================
  // FETCH EXPENSES
  // =========================

  const fetchExpenses = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch expenses");
      }

      const data = await response.json();
      setExpenses(data);
    } catch (error) {
      console.error("Expenses error:", error);
    }
  };

  // =========================
  // FETCH SUMMARY
  // =========================

  const fetchSummary = async () => {
    try {
      const response = await fetch(SUMMARY_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch summary");
      }

      const data = await response.json();
      setSummary(data);
    } catch (error) {
      console.error("Summary error:", error);
    }
  };

  // =========================
  // FETCH CATEGORIES
  // =========================

  const fetchCategories = async () => {
    try {
      const response = await fetch(CATEGORY_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Categories error:", error);
    }
  };

  // =========================
  // REFRESH EVERYTHING
  // =========================

  const refreshData = async () => {
    await Promise.all([fetchExpenses(), fetchSummary(), fetchCategories()]);
  };

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    refreshData();
  }, []);

  // =========================
  // FORM CHANGE
  // =========================

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // =========================
  // CREATE / UPDATE
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error("Failed to save expense");
      }

      resetForm();

      await refreshData();
    } catch (error) {
      console.error("Save error:", error);
    }
  };

  // =========================
  // EDIT
  // =========================

  const handleEdit = (expense) => {
    setEditingId(expense.id);

    setForm({
      amount: expense.amount,
      category: expense.category,
      description: expense.description || "",
      expense_date: expense.expense_date.slice(0, 10),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================
  // DELETE
  // =========================

  const handleDelete = async (id) => {
    if (!confirm("Delete this expense?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete expense");
      }

      await refreshData();
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  // =========================
  // RESET FORM
  // =========================

  const resetForm = () => {
    setEditingId(null);

    setForm({
      amount: "",
      category: "",
      description: "",
      expense_date: "",
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      {/* =========================
          HEADER
      ========================= */}

      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
          <div>
            <h1 className="text-3xl font-bold">Spendly</h1>

            <p className="mt-1 text-sm text-gray-500">
              Simple expense tracking
            </p>
          </div>

          <div className="rounded-xl bg-gray-900 px-5 py-3 text-white">
            <p className="text-xs text-gray-400">Total spent</p>

            <p className="text-xl font-bold">
              ₹{Number(summary.total).toFixed(2)}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-6 py-8">
        {/* =========================
            SUMMARY
        ========================= */}

        <section className="grid gap-4 md:grid-cols-3">
          {/* TOTAL */}

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Spent</p>

            <p className="mt-2 text-3xl font-bold">
              ₹{Number(summary.total).toFixed(2)}
            </p>
          </div>

          {/* COUNT */}

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Expenses</p>

            <p className="mt-2 text-3xl font-bold">{summary.count}</p>
          </div>

          {/* AVERAGE */}

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Average Expense</p>

            <p className="mt-2 text-3xl font-bold">
              ₹{Number(summary.average).toFixed(2)}
            </p>
          </div>
        </section>

        {/* =========================
            CATEGORY BREAKDOWN
        ========================= */}

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Spending by Category</h2>

            <span className="text-sm text-gray-500">
              {categories.length} categories
            </span>
          </div>

          {categories.length === 0 ? (
            <p className="py-6 text-center text-gray-500">
              No category data yet.
            </p>
          ) : (
            <div className="space-y-4">
              {categories.map((item) => (
                <div
                  key={item.category}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 font-semibold">
                      {item.category.charAt(0).toUpperCase()}
                    </div>

                    <span className="font-medium">{item.category}</span>
                  </div>

                  <span className="font-semibold">
                    ₹{Number(item.total).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* =========================
            ADD / EDIT FORM
        ========================= */}

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold">
            {editingId ? "Edit Expense" : "Add Expense"}
          </h2>

          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            {/* AMOUNT */}

            <div>
              <label className="mb-1 block text-sm font-medium">Amount</label>

              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder="500"
                min="0"
                step="0.01"
                required
                className="w-full rounded-lg border px-3 py-2 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-200"
              />
            </div>

            {/* CATEGORY */}

            <div>
              <label className="mb-1 block text-sm font-medium">Category</label>

              <input
                type="text"
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Food"
                required
                className="w-full rounded-lg border px-3 py-2 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-200"
              />
            </div>

            {/* DESCRIPTION */}

            <div>
              <label className="mb-1 block text-sm font-medium">
                Description
              </label>

              <input
                type="text"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Lunch"
                className="w-full rounded-lg border px-3 py-2 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-200"
              />
            </div>

            {/* DATE */}

            <div>
              <label className="mb-1 block text-sm font-medium">Date</label>

              <input
                type="date"
                name="expense_date"
                value={form.expense_date}
                onChange={handleChange}
                required
                className="w-full rounded-lg border px-3 py-2 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-200"
              />
            </div>

            {/* BUTTONS */}

            <div className="flex gap-3 md:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white transition hover:bg-gray-700"
              >
                {editingId ? "Update Expense" : "Add Expense"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg bg-gray-200 px-5 py-2.5 font-medium transition hover:bg-gray-300"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* =========================
            EXPENSE LIST
        ========================= */}

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Expenses</h2>

            <span className="text-sm text-gray-500">
              {expenses.length} records
            </span>
          </div>

          {expenses.length === 0 ? (
            <p className="py-10 text-center text-gray-500">No expenses yet.</p>
          ) : (
            <div className="divide-y">
              {expenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between gap-4 py-5"
                >
                  {/* EXPENSE INFO */}

                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 font-semibold">
                      {expense.category.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h3 className="font-medium">
                        {expense.description || "No description"}
                      </h3>

                      <p className="text-sm text-gray-500">
                        {expense.category} · {expense.expense_date.slice(0, 10)}
                      </p>
                    </div>
                  </div>

                  {/* AMOUNT + ACTIONS */}

                  <div className="text-right">
                    <p className="font-semibold">
                      ₹{Number(expense.amount).toFixed(2)}
                    </p>

                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => handleEdit(expense)}
                        className="rounded-md bg-gray-100 px-3 py-1 text-xs font-medium transition hover:bg-gray-200"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="rounded-md bg-red-100 px-3 py-1 text-xs font-medium text-red-600 transition hover:bg-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
