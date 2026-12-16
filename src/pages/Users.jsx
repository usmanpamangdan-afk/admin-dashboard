import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import "./Users.css";

export default function Users() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  // ====================================================
  // FETCH USERS
  // ====================================================

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users/");

      setUsers(response.data);
    } catch (error) {
      console.error("Error loading users:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  // ====================================================
  // DOWNLOAD USERS EXCEL
  // ====================================================

  const downloadUsers = async () => {
    try {
      setDownloading(true);

      const response = await api.get(
        "/users/export/",
        {
          responseType: "blob",
        }
      );

      // Create a temporary URL for the Excel file
      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      // Create temporary download link
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute(
        "download",
        "users.xlsx"
      );

      document.body.appendChild(link);

      link.click();

      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error(
        "Error downloading users:",
        error
      );

      alert("Failed to download users.");
    } finally {
      setDownloading(false);
    }
  };

  // ====================================================
  // SEARCH
  // ====================================================

  const filteredUsers = users.filter((user) =>
    user.email
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );

  // ====================================================
  // FORMAT DATE
  // ====================================================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // ====================================================
  // FORMAT CURRENCY
  // ====================================================

  const formatCurrency = (amount) => {
    return `₹${Number(
      amount || 0
    ).toLocaleString("en-IN")}`;
  };

  // ====================================================
  // LOADING
  // ====================================================

  if (loading) {
    return (
      <div className="users-page">
        <div className="users-loading">
          Loading users...
        </div>
      </div>
    );
  }

  // ====================================================
  // ERROR
  // ====================================================

  if (error) {
    return (
      <div className="users-page">

        <div className="users-header">

          <div>
            <h1>Users</h1>
            <p>
              Manage registered customers
            </p>
          </div>

        </div>

        <div className="users-error">
          {error}
        </div>

      </div>
    );
  }

  // ====================================================
  // PAGE
  // ====================================================

  return (
    <div className="users-page">

      {/* ==========================================
          HEADER
      ========================================== */}

      <div className="users-header">

        <div>
          <h1>Users</h1>

          <p>
            Manage registered customers
          </p>
        </div>

        <div className="users-count-card">

          <span>Total Users</span>

          <strong>
            {users.length}
          </strong>

        </div>

      </div>

      {/* ==========================================
          TOOLBAR
      ========================================== */}

      <div className="users-toolbar">

        <div className="users-toolbar-left">

          {/* SEARCH */}

          <div className="users-search">

            <span className="search-icon">
              🔍
            </span>

            <input
              type="text"
              placeholder="Search by email..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            {search && (
              <button
                className="clear-search"
                onClick={() =>
                  setSearch("")
                }
              >
                ×
              </button>
            )}

          </div>

          {/* DOWNLOAD BUTTON */}

          <button
            className="download-users-button"
            onClick={downloadUsers}
            disabled={downloading}
          >

            <span className="download-icon">
              ↓
            </span>

            {downloading
              ? "Downloading..."
              : "Download Users"}

          </button>

        </div>

        <span className="results-count">
          {filteredUsers.length} users
        </span>

      </div>

      {/* ==========================================
          USERS TABLE
      ========================================== */}

      <div className="users-card">

        <div className="users-table-wrapper">

          <table className="users-table">

            <thead>

              <tr>

                <th>
                  Customer
                </th>

                <th>
                  Email
                </th>

                <th>
                  Joined
                </th>

                <th>
                  Orders
                </th>

                <th>
                  Total Spent
                </th>

                <th>
                  Status
                </th>

              </tr>

            </thead>

            <tbody>

              {filteredUsers.length > 0 ? (

                filteredUsers.map((user) => (

                  <tr key={user.id}>

                    {/* CUSTOMER */}

                    <td>

                      <div className="customer-cell">

                        <div className="customer-avatar">

                          {user.email
                            ?.charAt(0)
                            .toUpperCase() || "U"}

                        </div>

                        <div className="customer-name">

                          <strong
                            className="clickable-user"
                            onClick={() =>
                              navigate(
                                `/dashboard/users/${user.id}`
                              )
                            }
                          >
                            User #{user.id}
                          </strong>

                          {user.is_staff && (
                            <span className="admin-badge">
                              Admin
                            </span>
                          )}

                        </div>

                      </div>

                    </td>

                    {/* EMAIL */}

                    <td>

                      <span className="user-email">
                        {user.email}
                      </span>

                    </td>

                    {/* JOINED */}

                    <td>

                      <span className="joined-date">
                        {formatDate(
                          user.date_joined
                        )}
                      </span>

                    </td>

                    {/* ORDERS */}

                    <td>

                      <span className="order-count">
                        {user.order_count}
                      </span>

                    </td>

                    {/* TOTAL SPENT */}

                    <td>

                      <strong className="total-spent">
                        {formatCurrency(
                          user.total_spent
                        )}
                      </strong>

                    </td>

                    {/* STATUS */}

                    <td>

                      <span
                        className={
                          user.is_active
                            ? "user-status active"
                            : "user-status inactive"
                        }
                      >

                        <span className="status-dot"></span>

                        {user.is_active
                          ? "Active"
                          : "Inactive"}

                      </span>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>

                  <td
                    colSpan="6"
                    className="no-users"
                  >

                    <div className="no-users-content">

                      <span>
                        👥
                      </span>

                      <h3>
                        No users found
                      </h3>

                      <p>
                        Try a different search.
                      </p>

                    </div>

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}