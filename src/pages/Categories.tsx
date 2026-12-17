
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  type Category,
} from "../services/categoryService";

function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function loadCategories() {
    try {
      setLoading(true);
      setErrorMessage("");

      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error("Category loading failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load categories."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setErrorMessage("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      if (editingId) {
        const updated = await updateCategory(editingId, {
          name: name.trim(),
          type,
        });

        setCategories((current) =>
          current
            .map((item) => item.id === editingId ? updated : item)
            .sort((a, b) => a.name.localeCompare(b.name))
        );

        setSuccessMessage("Category updated successfully.");
      } else {
        const created = await addCategory({
          name: name.trim(),
          type,
        });

        setCategories((current) =>
          [...current, created].sort((a, b) =>
            a.name.localeCompare(b.name)
          )
        );

        setSuccessMessage("Category added successfully.");
      }

      setName("");
      setType("expense");
      setEditingId(null);
    } catch (error) {
      console.error("Category save failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save category."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      setErrorMessage("");
      setSuccessMessage("");

      await deleteCategory(id);

      setCategories((current) =>
        current.filter((item) => item.id !== id)
      );

      if (editingId === id) {
        cancelEdit();
      }

      setSuccessMessage("Category deleted successfully.");
    } catch (error) {
      console.error("Category deletion failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete category."
      );
    }
  }

  function startEdit(category: Category) {
    setEditingId(category.id);
    setName(category.name);
    setType(category.type);
    setErrorMessage("");
    setSuccessMessage("");
  }

  function cancelEdit() {
    setEditingId(null);
    setName("");
    setType("expense");
    setErrorMessage("");
  }

  const filteredCategories = categories.filter(
    (category) =>
      filter === "all" || category.type === filter
  );

  const incomeCount = categories.filter(
    (item) => item.type === "income"
  ).length;

  const expenseCount = categories.filter(
    (item) => item.type === "expense"
  ).length;

  return (
    <div className="categories-page">
      <div className="categories-heading">
        <div>
          <h1>Categories</h1>
          <p>Organize and manage your income and expenses.</p>
        </div>

        <button
          className="category-refresh"
          onClick={loadCategories}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {errorMessage && (
        <div className="category-error" role="alert">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="category-success" role="status">
          {successMessage}
        </div>
      )}

      <section className="category-stats">
        <div className="category-stat-card">
          <p>Total Categories</p>
          <h2>{categories.length}</h2>
        </div>

        <div className="category-stat-card">
          <p>Income Categories</p>
          <h2 className="category-income-number">
            {incomeCount}
          </h2>
        </div>

        <div className="category-stat-card">
          <p>Expense Categories</p>
          <h2 className="category-expense-number">
            {expenseCount}
          </h2>
        </div>
      </section>

      <div className="category-content">
        <section className="category-form-card">
          <h2>
            {editingId ? "Edit Category" : "Add New Category"}
          </h2>

          <p>Create categories to organize your finances.</p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="category-name">
              Category Name
            </label>

            <input
              id="category-name"
              type="text"
              placeholder="e.g. Transport"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={50}
            />

            <label htmlFor="category-type">
              Category Type
            </label>

            <select
              id="category-type"
              value={type}
              onChange={(event) =>
                setType(event.target.value as "income" | "expense")
              }
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>

            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Category"
                  : "Add Category"}
            </button>

            {editingId && (
              <button
                type="button"
                className="category-cancel"
                onClick={cancelEdit}
              >
                Cancel Editing
              </button>
            )}
          </form>
        </section>

        <section className="category-list-card">
          <div className="category-list-heading">
            <div>
              <h2>Your Categories</h2>
              <p>
                {categories.length} categories created
              </p>
            </div>

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value as typeof filter)
              }
              aria-label="Filter categories"
            >
              <option value="all">All Categories</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>
          </div>

          {loading ? (
            <div className="category-empty">
              Loading categories...
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="category-empty">
              <h3>No categories found</h3>
              <p>
                Add your first category using the form.
              </p>
            </div>
          ) : (
            <div className="category-items">
              {filteredCategories.map((category) => (
                <div className="category-item" key={category.id}>
                  <div className="category-item-info">
                    <div
                      className={`category-icon ${
                        category.type === "income"
                          ? "income-icon"
                          : "expense-icon"
                      }`}
                    >
                      {category.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h3>{category.name}</h3>
                      <span
                        className={`category-type ${
                          category.type === "income"
                            ? "income-label"
                            : "expense-label"
                        }`}
                      >
                        {category.type}
                      </span>
                    </div>
                  </div>

                  <div className="category-actions">
                    <button
                      onClick={() => startEdit(category)}
                    >
                      Edit
                    </button>

                    <button
                      className="category-delete"
                      onClick={() => handleDelete(category.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Categories;
