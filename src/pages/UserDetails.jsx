import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import "./UserDetails.css";

export default function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // LOAD USER
  // =====================================

  useEffect(() => {
    fetchUser();
  }, [id]);

  const fetchUser = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/users/${id}/`);

      setUser(response.data);
    } catch (error) {
      console.error("Error loading user:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load customer."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =====================================
  // FORMAT CURRENCY
  // =====================================

  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString(
      "en-IN"
    )}`;
  };

  // =====================================
  // STATUS CLASS
  // =====================================

  const getStatusClass = (status) => {
    switch (status) {
      case "pending":
        return "customer-status-pending";

      case "confirmed":
        return "customer-status-confirmed";

      case "shipped":
        return "customer-status-shipped";

      case "delivered":
        return "customer-status-delivered";

      case "cancelled":
        return "customer-status-cancelled";

      default:
        return "";
    }
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="user-details-page">
        <div className="user-details-loading">
          Loading customer...
        </div>
      </div>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error) {
    return (
      <div className="user-details-page">

        <button
          className="user-back-button"
          onClick={() =>
            navigate("/dashboard/users")
          }
        >
          ← Back to Users
        </button>

        <div className="user-details-error">
          {error}
        </div>

      </div>
    );
  }

  // =====================================
  // PAGE
  // =====================================

  return (
    <div className="user-details-page">

      {/* =================================
          HEADER
      ================================= */}

      <div className="user-details-header">

        <div>

          <button
            className="user-back-button"
            onClick={() =>
              navigate("/dashboard/users")
            }
          >
            ← Back to Users
          </button>

          <div className="customer-heading">

            <div className="large-customer-avatar">
              {user.email
                ?.charAt(0)
                .toUpperCase() || "U"}
            </div>

            <div>

              <h1>
                Customer #{user.id}
              </h1>

              <p>
                {user.email}
              </p>

            </div>

          </div>

        </div>

        <span
          className={
            user.is_active
              ? "customer-active-badge"
              : "customer-inactive-badge"
          }
        >
          <span className="customer-status-dot"></span>

          {user.is_active
            ? "Active"
            : "Inactive"}
        </span>

      </div>


      {/* =================================
          CUSTOMER INFORMATION
      ================================= */}

      <div className="customer-info-card">

        <div className="customer-info-header">

          <div>
            <h2>
              Customer Information
            </h2>

            <p>
              Account details
            </p>
          </div>

          {user.is_staff && (
            <span className="customer-admin-badge">
              Admin
            </span>
          )}

        </div>

        <div className="customer-info-grid">

          <div className="customer-info-item">

            <span>
              Email
            </span>

            <strong>
              {user.email}
            </strong>

          </div>

          <div className="customer-info-item">

            <span>
              User ID
            </span>

            <strong>
              #{user.id}
            </strong>

          </div>

          <div className="customer-info-item">

            <span>
              Joined
            </span>

            <strong>
              {formatDate(user.date_joined)}
            </strong>

          </div>

          <div className="customer-info-item">

            <span>
              Account Status
            </span>

            <strong>
              {user.is_active
                ? "Active"
                : "Inactive"}
            </strong>

          </div>

        </div>

      </div>


      {/* =================================
          STATISTICS
      ================================= */}

      <div className="customer-stat-grid">

        <div className="customer-stat-card">

          <div className="customer-stat-icon">
            🛍️
          </div>

          <div>

            <span>
              Total Orders
            </span>

            <strong>
              {user.order_count}
            </strong>

          </div>

        </div>


        <div className="customer-stat-card">

          <div className="customer-stat-icon">
            💰
          </div>

          <div>

            <span>
              Total Spent
            </span>

            <strong>
              {formatCurrency(
                user.total_spent
              )}
            </strong>

          </div>

        </div>


        <div className="customer-stat-card">

          <div className="customer-stat-icon">
            📅
          </div>

          <div>

            <span>
              Customer Since
            </span>

            <strong>
              {new Date(
                user.date_joined
              ).toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric",
              })}
            </strong>

          </div>

        </div>

      </div>


      {/* =================================
          ORDER HISTORY
      ================================= */}

      <div className="customer-orders-card">

        <div className="customer-orders-header">

          <div>

            <h2>
              Order History
            </h2>

            <p>
              Orders placed by this customer
            </p>

          </div>

          <span className="customer-order-count">
            {user.orders?.length || 0} Orders
          </span>

        </div>


        {user.orders && user.orders.length > 0 ? (

          <div className="customer-orders-table-wrapper">

            <table className="customer-orders-table">

              <thead>

                <tr>

                  <th>
                    Order
                  </th>

                  <th>
                    Date
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Amount
                  </th>

                  <th>
                    Action
                  </th>

                </tr>

              </thead>

              <tbody>

                {user.orders.map((order) => (

                  <tr key={order.id}>

                    <td>

                      <strong className="customer-order-id">
                        #{order.id}
                      </strong>

                    </td>

                    <td>

                      <span className="customer-order-date">
                        {formatDate(
                          order.order_date
                        )}
                      </span>

                    </td>

                    <td>

                      <span
                        className={`customer-order-status ${getStatusClass(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>

                    </td>

                    <td>

                      <strong className="customer-order-amount">
                        {formatCurrency(
                          order.total_amount
                        )}
                      </strong>

                    </td>

                    <td>

                      <button
                        className="view-customer-order-button"
                        onClick={() =>
                          navigate(
                            `/dashboard/orders/${order.id}`
                          )
                        }
                      >
                        View Order
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="customer-no-orders">

            <span>
              🛍️
            </span>

            <h3>
              No Orders Yet
            </h3>

            <p>
              This customer has not placed
              any orders.
            </p>

          </div>

        )}

      </div>

    </div>
  );
}