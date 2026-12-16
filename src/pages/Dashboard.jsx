import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Package,
  Truck,
  XCircle,
  ShoppingBag,
  Users,
  CreditCard,
  IndianRupee,
  Boxes,
  AlertTriangle,
  RefreshCw,
  Layers3,
} from "lucide-react";

import api from "../api";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // =====================================================
  // FETCH DASHBOARD
  // =====================================================

  const fetchDashboard = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/dashboard/");

      setDashboard(response.data);
    } catch (error) {
      console.error("Dashboard error:", error);

      if (error.response?.status === 401) {
        sessionStorage.removeItem("admin_access");
        sessionStorage.removeItem("admin_refresh");

        navigate("/");
        return;
      }

      if (error.response?.status === 403) {
        setError(
          "You are not authorized to access the dashboard."
        );
        return;
      }

      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [navigate]);

  // =====================================================
  // ORDER STATUS
  // =====================================================

  const orderStatusConfig = {
    pending: {
      label: "Pending",
      icon: Clock3,
      className: "status-pending",
    },

    confirmed: {
      label: "Confirmed",
      icon: CheckCircle2,
      className: "status-confirmed",
    },

    shipped: {
      label: "Shipped",
      icon: Truck,
      className: "status-shipped",
    },

    delivered: {
      label: "Delivered",
      icon: CheckCircle2,
      className: "status-delivered",
    },

    cancelled: {
      label: "Cancelled",
      icon: XCircle,
      className: "status-cancelled",
    },
  };

  const getOrderStatus = (status) => {
    const normalizedStatus =
      status?.toLowerCase();

    return (
      orderStatusConfig[
        normalizedStatus
      ] || {
        label: status || "Unknown",
        icon: Package,
        className: "status-default",
      }
    );
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <div className="dashboard-error">
        <div className="dashboard-error-icon">
          !
        </div>

        <h2>Unable to load dashboard</h2>

        <p>{error}</p>

        <button
          onClick={() => fetchDashboard()}
          className="dashboard-retry-button"
        >
          Try Again
        </button>
      </div>
    );
  }

  // =====================================================
  // MAIN
  // =====================================================

  return (
    <div className="dashboard-content">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="dashboard-header">

        <div className="dashboard-title-section">

          <div className="dashboard-title-icon">
            <Layers3 size={28} />
          </div>

          <div>
            <h1>Dashboard</h1>

            <p>
              Welcome back, Admin 👋
            </p>
          </div>

        </div>

        <button
          className="dashboard-refresh-button"
          onClick={() =>
            fetchDashboard(true)
          }
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={
              refreshing
                ? "refresh-spin"
                : ""
            }
          />

          {refreshing
            ? "Refreshing..."
            : "Refresh"}
        </button>

      </div>

      {/* =================================================
          STATISTICS
      ================================================= */}

      <div className="stats-grid">

        {/* USERS */}

        <div className="stat-card stat-users">

          <div className="stat-card-top">

            <div className="stat-icon">
              <Users size={23} />
            </div>

            <ArrowUpRight
              size={20}
              className="stat-arrow"
            />

          </div>

          <div className="stat-content">

            <span>
              Total Users
            </span>

            <h2>
              {dashboard.total_users}
            </h2>

            <p>
              Registered customers
            </p>

          </div>

          <div className="stat-decoration"></div>

        </div>

        {/* PRODUCTS */}

        <div className="stat-card stat-products">

          <div className="stat-card-top">

            <div className="stat-icon">
              <Package size={23} />
            </div>

            <ArrowUpRight
              size={20}
              className="stat-arrow"
            />

          </div>

          <div className="stat-content">

            <span>
              Total Products
            </span>

            <h2>
              {dashboard.total_products}
            </h2>

            <p>
              Products in store
            </p>

          </div>

          <div className="stat-decoration"></div>

        </div>

        {/* ORDERS */}

        <div className="stat-card stat-orders">

          <div className="stat-card-top">

            <div className="stat-icon">
              <ShoppingBag size={23} />
            </div>

            <ArrowUpRight
              size={20}
              className="stat-arrow"
            />

          </div>

          <div className="stat-content">

            <span>
              Total Orders
            </span>

            <h2>
              {dashboard.total_orders}
            </h2>

            <p>
              Orders received
            </p>

          </div>

          <div className="stat-decoration"></div>

        </div>

        {/* REVENUE */}

        <div className="stat-card stat-revenue">

          <div className="stat-card-top">

            <div className="stat-icon">
              <IndianRupee size={23} />
            </div>

            <ArrowUpRight
              size={20}
              className="stat-arrow"
            />

          </div>

          <div className="stat-content">

            <span>
              Total Revenue
            </span>

            <h2>
              ₹
              {Number(
                dashboard.total_revenue
              ).toLocaleString("en-IN")}
            </h2>

            <p>
              Total order revenue
            </p>

          </div>

          <div className="stat-decoration"></div>

        </div>

      </div>

      {/* =================================================
          ORDER STATUS + PAYMENTS
      ================================================= */}

      <div className="dashboard-grid">

        {/* ORDER STATUS */}

        <div className="dashboard-card">

          <div className="dashboard-card-header">

            <div>

              <h2>
                Order Status
              </h2>

              <p>
                Current order distribution
              </p>

            </div>

            <div className="section-icon blue-icon">
              <ShoppingBag size={21} />
            </div>

          </div>

          <div className="order-status-list">

            {Object.entries(
              dashboard.orders
            ).map(([status, count]) => {

              const config =
                getOrderStatus(status);

              const Icon =
                config.icon;

              const total =
                dashboard.total_orders || 1;

              const percentage =
                Math.min(
                  (count / total) * 100,
                  100
                );

              return (
                <div
                  className="dashboard-status-item"
                  key={status}
                >

                  <div
                    className={`status-icon ${config.className}`}
                  >
                    <Icon size={18} />
                  </div>

                  <div className="status-details">

                    <div className="status-name-row">

                      <span>
                        {config.label}
                      </span>

                      <strong>
                        {count}
                      </strong>

                    </div>

                    <div className="status-progress">

                      <div
                        className={`status-progress-bar ${config.className}`}
                        style={{
                          width: `${percentage}%`,
                        }}
                      ></div>

                    </div>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

        {/* PAYMENTS + INVENTORY */}

        <div className="dashboard-card">

          <div className="dashboard-card-header">

            <div>

              <h2>
                Payments
              </h2>

              <p>
                Payment activity overview
              </p>

            </div>

            <div className="section-icon purple-icon">
              <CreditCard size={21} />
            </div>

          </div>

          <div className="payment-grid">

            <div className="payment-box payment-success">

              <div className="payment-icon">
                <CheckCircle2 size={18} />
              </div>

              <div>
                <span>
                  Successful
                </span>

                <strong>
                  {dashboard.payments.successful}
                </strong>
              </div>

            </div>

            <div className="payment-box payment-pending">

              <div className="payment-icon">
                <Clock3 size={18} />
              </div>

              <div>
                <span>
                  Pending
                </span>

                <strong>
                  {dashboard.payments.pending}
                </strong>
              </div>

            </div>

            <div className="payment-box payment-failed">

              <div className="payment-icon">
                <XCircle size={18} />
              </div>

              <div>
                <span>
                  Failed
                </span>

                <strong>
                  {dashboard.payments.failed}
                </strong>

              </div>

            </div>

          </div>

          <div className="inventory-section">

            <div className="inventory-header">

              <div>

                <h2>
                  Inventory
                </h2>

                <p>
                  Stock health overview
                </p>

              </div>

              <div className="section-icon orange-icon">
                <Boxes size={21} />
              </div>

            </div>

            <div className="inventory-grid">

              <div className="inventory-box inventory-low">

                <div className="inventory-icon">
                  <AlertTriangle size={19} />
                </div>

                <div>

                  <span>
                    Low Stock
                  </span>

                  <strong>
                    {dashboard.inventory.low_stock}
                  </strong>

                </div>

              </div>

              <div className="inventory-box inventory-out">

                <div className="inventory-icon">
                  <Package size={19} />
                </div>

                <div>

                  <span>
                    Out of Stock
                  </span>

                  <strong>
                    {dashboard.inventory.out_of_stock}
                  </strong>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* =================================================
          RECENT ORDERS
      ================================================= */}

      <div className="modern-section-card">

        <div className="modern-section-header">

          <div>

            <h2>
              Recent Orders
            </h2>

            <p>
              Latest orders placed in your store
            </p>

          </div>

          <button
            className="section-view-button"
            onClick={() =>
              navigate(
                "/dashboard/orders"
              )
            }
          >
            View All
            <ArrowUpRight size={16} />
          </button>

        </div>

        <div className="recent-orders-table-wrapper">

          <table className="recent-orders-table">

            <thead>

              <tr>
                <th>ORDER</th>
                <th>CUSTOMER</th>
                <th>STATUS</th>
                <th>AMOUNT</th>
                <th>ACTION</th>
              </tr>

            </thead>

            <tbody>

              {dashboard.recent_orders &&
              dashboard.recent_orders.length > 0 ? (

                dashboard.recent_orders.map(
                  (order) => {

                    const config =
                      getOrderStatus(
                        order.status
                      );

                    const StatusIcon =
                      config.icon;

                    return (
                      <tr key={order.id}>

                        <td>

                          <div className="order-id-cell">

                            <div className="order-mini-icon">
                              <ShoppingBag
                                size={17}
                              />
                            </div>

                            <div>

                              <strong>
                                #{order.id}
                              </strong>

                              <span>
                                Order
                              </span>

                            </div>

                          </div>

                        </td>

                        <td>

                          <div className="customer-cell">

                            <div className="customer-avatar">
                              {order.user
                                ?.charAt(0)
                                ?.toUpperCase() ||
                                "U"}
                            </div>

                            <span>
                              {order.user}
                            </span>

                          </div>

                        </td>

                        <td>

                          <span
                            className={`modern-order-status ${config.className}`}
                          >

                            <StatusIcon
                              size={14}
                            />

                            {config.label}

                          </span>

                        </td>

                        <td>

                          <strong className="order-amount">
                            ₹
                            {Number(
                              order.total_amount
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </strong>

                        </td>

                        <td>

                          <button
                            className="order-view-button"
                            onClick={() =>
                              navigate(
                                `/dashboard/orders/${order.id}`
                              )
                            }
                          >
                            View
                            <ArrowUpRight
                              size={15}
                            />
                          </button>

                        </td>

                      </tr>
                    );
                  }
                )

              ) : (

                <tr>

                  <td
                    colSpan="5"
                    className="empty-dashboard-row"
                  >
                    No recent orders found.
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* =================================================
          RECENT PRODUCTS
      ================================================= */}

      <div className="modern-section-card">

        <div className="modern-section-header">

          <div>

            <h2>
              Recent Products
            </h2>

            <p>
              Latest products added to your store
            </p>

          </div>

          <button
            className="section-view-button"
            onClick={() =>
              navigate(
                "/dashboard/products"
              )
            }
          >
            View All
            <ArrowUpRight size={16} />
          </button>

        </div>

        <div className="modern-products-grid">

          {dashboard.recent_products &&
          dashboard.recent_products.length > 0 ? (

            dashboard.recent_products.map(
              (product) => (

                <div
                  className="modern-product-card"
                  key={product.id}
                  onClick={() =>
                    navigate(
                      `/dashboard/products/${product.id}`
                    )
                  }
                >

                  <div className="modern-product-image">

                    {product.image ? (

                      <img
                        src={product.image}
                        alt={product.name}
                      />

                    ) : (

                      <div className="modern-no-image">
                        <Package size={32} />
                      </div>

                    )}

                    <div className="product-arrow">
                      <ArrowUpRight
                        size={16}
                      />
                    </div>

                  </div>

                  <div className="modern-product-info">

                    <span className="product-category">
                      {product.category}
                    </span>

                    <h3>
                      {product.name}
                    </h3>

                    <div className="modern-product-bottom">

                      <strong>
                        ₹
                        {Number(
                          product.price
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </strong>

                      <span>
                        Product #{product.id}
                      </span>

                    </div>

                  </div>

                </div>

              )
            )

          ) : (

            <div className="empty-products">
              <Package size={40} />
              <p>
                No products available.
              </p>
            </div>

          )}

        </div>

      </div>

    </div>
  );
}