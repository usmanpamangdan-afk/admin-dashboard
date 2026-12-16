import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Layers3,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import api from "../api";
import "./Categories.css";

export default function Categories() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [editingCategory, setEditingCategory] = useState(null);

  const [categoryName, setCategoryName] = useState("");

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // =====================================================
  // LOAD CATEGORIES
  // =====================================================

  const loadCategories = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/categories/");

      const data =
        response.data.results ??
        response.data;

      setCategories(data);

    } catch (err) {
      console.error("Categories error:", err);

      if (err.response?.status === 401) {
        sessionStorage.removeItem("admin_access");
        sessionStorage.removeItem("admin_refresh");

        navigate("/");

        return;
      }

      if (err.response?.status === 403) {
        setError(
          "You do not have permission to manage categories."
        );

        return;
      }

      setError("Failed to load categories.");

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    loadCategories();
  }, []);

  // =====================================================
  // SEARCH
  // =====================================================

  const filteredCategories = categories.filter(
    (category) =>
      category.name
        ?.toLowerCase()
        .includes(search.toLowerCase())
  );

  // =====================================================
  // OPEN ADD MODAL
  // =====================================================

  const openAddModal = () => {
    setEditingCategory(null);
    setCategoryName("");
    setError("");
    setMessage("");
    setShowModal(true);
  };

  // =====================================================
  // OPEN EDIT MODAL
  // =====================================================

  const openEditModal = (category) => {
    setEditingCategory(category);
    setCategoryName(category.name || "");
    setError("");
    setMessage("");
    setShowModal(true);
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const closeModal = () => {
    if (saving) {
      return;
    }

    setShowModal(false);
    setEditingCategory(null);
    setCategoryName("");
  };

  // =====================================================
  // SAVE CATEGORY
  // =====================================================

  const saveCategory = async (e) => {
    e.preventDefault();

    const trimmedName = categoryName.trim();

    if (!trimmedName) {
      setError("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      // ================================
      // EDIT CATEGORY
      // ================================

      if (editingCategory) {
        const response = await api.patch(
          `/categories/${editingCategory.id}/`,
          {
            name: trimmedName,
          }
        );

        setCategories((prev) =>
          prev.map((category) =>
            category.id === editingCategory.id
              ? response.data
              : category
          )
        );

        setMessage(
          "Category updated successfully."
        );

      } else {
        // ================================
        // ADD CATEGORY
        // ================================

        const response = await api.post(
          "/categories/",
          {
            name: trimmedName,
          }
        );

        setCategories((prev) => [
          ...prev,
          response.data,
        ]);

        setMessage(
          "Category added successfully."
        );
      }

      setShowModal(false);
      setEditingCategory(null);
      setCategoryName("");

      setTimeout(() => {
        setMessage("");
      }, 3000);

    } catch (err) {
      console.error("Category save error:", err);

      if (err.response?.status === 401) {
        sessionStorage.removeItem("admin_access");
        sessionStorage.removeItem("admin_refresh");

        navigate("/");

        return;
      }

      if (err.response?.status === 403) {
        setError(
          "Only admin users can modify categories."
        );

        return;
      }

      setError(
        err.response?.data?.name?.[0] ||
          err.response?.data?.detail ||
          "Failed to save category."
      );

    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // DELETE CATEGORY
  // =====================================================

  const deleteCategory = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(category.id);
      setError("");
      setMessage("");

      await api.delete(
        `/categories/${category.id}/`
      );

      setCategories((prev) =>
        prev.filter(
          (item) => item.id !== category.id
        )
      );

      setMessage(
        `"${category.name}" deleted successfully.`
      );

      setTimeout(() => {
        setMessage("");
      }, 3000);

    } catch (err) {
      console.error(
        "Category delete error:",
        err
      );

      if (err.response?.status === 401) {
        sessionStorage.removeItem("admin_access");
        sessionStorage.removeItem("admin_refresh");

        navigate("/");

        return;
      }

      if (err.response?.status === 403) {
        setError(
          "Only admin users can delete categories."
        );

        return;
      }

      setError(
        err.response?.data?.detail ||
          "Failed to delete category."
      );

    } finally {
      setDeletingId(null);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="categories-page">
        <div className="categories-loading">
          <div className="categories-spinner"></div>
          <p>Loading categories...</p>
        </div>
      </div>
    );
  }

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <div className="categories-page">

      {/* ==========================================
          HEADER
      ========================================== */}

      <div className="categories-header">

        <div className="categories-title-area">

          <div className="categories-title-icon">
            <Layers3 size={30} />
          </div>

          <div>
            <h1>Categories</h1>

            <p>
              Manage the product categories in your store.
            </p>
          </div>

        </div>

        <button
          className="add-category-button"
          onClick={openAddModal}
        >
          <Plus size={20} />
          Add Category
        </button>

      </div>

      {/* ==========================================
          MESSAGES
      ========================================== */}

      {error && (
        <div className="categories-error">
          <span>{error}</span>

          <button
            onClick={() => setError("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {message && (
        <div className="categories-success">
          {message}
        </div>
      )}

      {/* ==========================================
          SEARCH + REFRESH
      ========================================== */}

      <div className="categories-toolbar">

        <div className="category-search-box">

          <Search size={20} />

          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          {search && (
            <button
              className="clear-search-button"
              onClick={() => setSearch("")}
            >
              <X size={17} />
            </button>
          )}

        </div>

        <button
          className="refresh-category-button"
          onClick={() => loadCategories(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={19}
            className={
              refreshing
                ? "refresh-spinning"
                : ""
            }
          />

          {refreshing
            ? "Refreshing..."
            : "Refresh"}
        </button>

      </div>

      {/* ==========================================
          CATEGORY CARD
      ========================================== */}

      <div className="categories-card">

        <div className="categories-card-header">

          <div>
            <h2>All Categories</h2>

            <p>
              {filteredCategories.length}{" "}
              {filteredCategories.length === 1
                ? "category"
                : "categories"}
            </p>
          </div>

        </div>

        {/* ========================================
            TABLE
        ======================================== */}

        <div className="categories-table-wrapper">

          <table className="categories-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Category Name</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredCategories.length === 0 ? (

                <tr>
                  <td
                    colSpan="3"
                    className="no-categories"
                  >
                    <div className="empty-category-icon">
                      <Layers3 size={35} />
                    </div>

                    <strong>
                      No categories found
                    </strong>

                    <p>
                      {search
                        ? "Try a different search."
                        : "Create your first category."}
                    </p>
                  </td>
                </tr>

              ) : (

                filteredCategories.map(
                  (category) => (

                    <tr key={category.id}>

                      {/* ID */}

                      <td className="category-id">
                        #{category.id}
                      </td>

                      {/* NAME */}

                      <td>

                        <div className="category-name-cell">

                          <div className="category-row-icon">
                            <Layers3 size={20} />
                          </div>

                          <strong>
                            {category.name}
                          </strong>

                        </div>

                      </td>

                      {/* ACTIONS */}

                      <td>

                        <div className="category-actions">

                          <button
                            className="category-edit-button"
                            onClick={() =>
                              openEditModal(
                                category
                              )
                            }
                          >
                            <Pencil size={17} />
                            Edit
                          </button>

                          <button
                            className="category-delete-button"
                            disabled={
                              deletingId ===
                              category.id
                            }
                            onClick={() =>
                              deleteCategory(
                                category
                              )
                            }
                          >
                            <Trash2 size={17} />

                            {deletingId ===
                            category.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* ==========================================
          ADD / EDIT MODAL
      ========================================== */}

      {showModal && (

        <div
          className="category-modal-overlay"
          onMouseDown={closeModal}
        >

          <div
            className="category-modal"
            onMouseDown={(e) =>
              e.stopPropagation()
            }
          >

            <div className="category-modal-header">

              <div>

                <div className="category-modal-icon">
                  <Layers3 size={22} />
                </div>

                <div>
                  <h2>
                    {editingCategory
                      ? "Edit Category"
                      : "Add Category"}
                  </h2>

                  <p>
                    {editingCategory
                      ? "Update this product category."
                      : "Create a new product category."}
                  </p>
                </div>

              </div>

              <button
                className="category-modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={21} />
              </button>

            </div>

            <form onSubmit={saveCategory}>

              <div className="category-form-group">

                <label>
                  Category Name
                </label>

                <input
                  type="text"
                  placeholder="Enter category name"
                  value={categoryName}
                  onChange={(e) =>
                    setCategoryName(
                      e.target.value
                    )
                  }
                  autoFocus
                />

              </div>

              <div className="category-modal-actions">

                <button
                  type="button"
                  className="category-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="category-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                    ? "Save Changes"
                    : "Add Category"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}