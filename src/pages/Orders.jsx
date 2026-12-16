import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Download,
  RefreshCw,
  List,
  LayoutGrid,
  Eye,
  Package,
  X,
} from "lucide-react";

import api from "../api";
import "./Orders.css";

export default function Orders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [downloading, setDownloading] = useState(false);

  const [viewMode, setViewMode] = useState(
    () =>
      localStorage.getItem("ordersViewMode") ||
      "table"
  );

  // =====================================
  // LOAD ORDERS
  // =====================================

  const fetchOrders = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/orders/");

      const data = response.data.results ?? response.data;

      setOrders(data);
      setFilteredOrders(data);
    } catch (error) {
      console.error("Error loading orders:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load orders."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // =====================================
  // SAVE VIEW MODE
  // =====================================

  useEffect(() => {
    localStorage.setItem(
      "ordersViewMode",
      viewMode
    );
  }, [viewMode]);

  // =====================================
  // DOWNLOAD ORDERS EXCEL
  // =====================================

  const downloadOrders = async () => {
    try {
      setDownloading(true);

      const response = await api.get(
        "/orders/export/",
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = url;

      link.setAttribute(
        "download",
        "orders.xlsx"
      );

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(
        "Error downloading orders:",
        error
      );

      alert("Failed to download orders.");
    } finally {
      setDownloading(false);
    }
  };

  // =====================================
  // SEARCH + FILTER
  // =====================================

  useEffect(() => {
    let result = [...orders];

    if (search.trim()) {
      const searchValue =
        search.toLowerCase();

      result = result.filter((order) =>
        String(order.id)
          .toLowerCase()
          .includes(searchValue) ||
        String(order.user)
          .toLowerCase()
          .includes(searchValue) ||
        String(order.user_email)
          .toLowerCase()
          .includes(searchValue)
      );
    }

    if (statusFilter !== "all") {
      result = result.filter(
        (order) =>
          order.status === statusFilter
      );
    }

    setFilteredOrders(result);
  }, [
    search,
    statusFilter,
    orders,
  ]);

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (date) => {
    return new Date(date).toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  // =====================================
  // STATUS CLASS
  // =====================================

  const getStatusClass = (status) => {
    switch (status) {
      case "pending":
        return "status-pending";

      case "confirmed":
        return "status-confirmed";

      case "shipped":
        return "status-shipped";

      case "delivered":
        return "status-delivered";

      case "cancelled":
        return "status-cancelled";

      default:
        return "";
    }
  };

  // =====================================
  // PRODUCT IMAGE
  // =====================================

  const getProductImage = (image) => {
    if (!image) {
      return null;
    }

    if (image.startsWith("http")) {
      return image;
    }

    const baseURL =
      api.defaults.baseURL ||
      "http://127.0.0.1:8000";

    return new URL(
      image,
      baseURL.endsWith("/")
        ? baseURL
        : `${baseURL}/`
    ).href;
  };

  // =====================================
  // FIRST ORDER ITEM
  // =====================================

  const getFirstOrderItem = (order) => {
    if (
      !order.order_items ||
      order.order_items.length === 0
    ) {
      return null;
    }

    return order.order_items[0];
  };

  // =====================================
  // VIEW MODE
  // =====================================

  const changeViewMode = (mode) => {
    setViewMode(mode);
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="orders-page">
        <div className="orders-loading">
          <div className="orders-loading-spinner"></div>
          <span>Loading orders...</span>
        </div>
      </div>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error) {
    return (
      <div className="orders-page">
        <div className="orders-error">
          <p>{error}</p>

          <button
            onClick={() => fetchOrders()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // =====================================
  // PAGE
  // =====================================

  return (
    <div className="orders-page">

      {/* =================================
          HEADER
      ================================= */}

      <div className="orders-header">

        <div className="orders-title-section">

          <div className="orders-title-icon">
            <Package size={25} />
          </div>

          <div>
            <h1>Orders</h1>

            <p>
              Manage and track customer orders
            </p>
          </div>

        </div>


        <div className="orders-header-right">

          {/* REFRESH */}

          <button
            className="refresh-orders-button"
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            title="Refresh orders"
          >
            <RefreshCw
              size={17}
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


          {/* DOWNLOAD */}

          <button
            className="download-orders-button"
            onClick={downloadOrders}
            disabled={downloading}
          >

            <Download size={17} />

            {downloading
              ? "Downloading..."
              : "Download Orders"}

          </button>


          {/* COUNT */}

          <div className="orders-count">
            {orders.length} Orders
          </div>

        </div>

      </div>


      {/* =================================
          FILTER BAR
      ================================= */}

      <div className="orders-filter-bar">

        <div className="orders-search">

          <Search size={18} />

          <input
            type="text"
            placeholder="Search by order ID or user ID..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          {search && (
            <button
              className="clear-search-button"
              onClick={() => setSearch("")}
              type="button"
            >
              <X size={16} />
            </button>
          )}

        </div>


        <div className="orders-filter-right">

          {/* STATUS */}

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
          >

            <option value="all">
              All Status
            </option>

            <option value="pending">
              Pending
            </option>

            <option value="confirmed">
              Confirmed
            </option>

            <option value="shipped">
              Shipped
            </option>

            <option value="delivered">
              Delivered
            </option>

            <option value="cancelled">
              Cancelled
            </option>

          </select>


          {/* VIEW TOGGLE */}

          <div className="orders-view-toggle">

            <button
              type="button"
              className={
                viewMode === "table"
                  ? "active"
                  : ""
              }
              onClick={() =>
                changeViewMode("table")
              }
              title="Table view"
            >
              <List size={18} />
            </button>

            <button
              type="button"
              className={
                viewMode === "card"
                  ? "active"
                  : ""
              }
              onClick={() =>
                changeViewMode("card")
              }
              title="Card view"
            >
              <LayoutGrid size={18} />
            </button>

          </div>

        </div>

      </div>


      {/* =================================
          RESULTS INFO
      ================================= */}

      <div className="orders-results-info">

        <span>
          Showing{" "}
          <strong>
            {filteredOrders.length}
          </strong>{" "}
          of{" "}
          <strong>
            {orders.length}
          </strong>{" "}
          orders
        </span>

      </div>


      {/* =================================
          TABLE VIEW
      ================================= */}

      {viewMode === "table" && (

        <div className="orders-table-container">

          <table className="orders-table">

            <thead>

              <tr>

                <th>
                  Order ID
                </th>

                <th>
                  Product
                </th>

                <th>
                  Customer
                </th>

                <th>
                  Date
                </th>

                <th>
                  Total
                </th>

                <th>
                  Status
                </th>

                <th>
                  Action
                </th>

              </tr>

            </thead>

            <tbody>

              {filteredOrders.length === 0 ? (

                <tr>

                  <td
                    colSpan="7"
                    className="no-orders"
                  >
                    No orders found.
                  </td>

                </tr>

              ) : (

                filteredOrders.map((order) => {

                  const firstItem =
                    getFirstOrderItem(order);

                  const productImage =
                    getProductImage(
                      firstItem?.product_image
                    );

                  const extraProducts =
                    Math.max(
                      (order.order_items?.length || 0) -
                        1,
                      0
                    );

                  return (
                    <tr key={order.id}>

                      {/* ORDER ID */}

                      <td>

                        <span className="order-id">
                          #{order.id}
                        </span>

                      </td>


                      {/* PRODUCT */}

                      <td>

                        <div className="order-product-cell">

                          <div className="order-product-image">

                            {productImage ? (

                              <img
                                src={productImage}
                                alt={
                                  firstItem?.product_name ||
                                  "Product"
                                }
                              />

                            ) : (

                              <Package size={22} />

                            )}

                          </div>


                          <div className="order-product-details">

                            <strong>
                              {firstItem?.product_name ||
                                "Product unavailable"}
                            </strong>

                            {firstItem && (
                              <span>
                                Qty:{" "}
                                {firstItem.quantity}
                              </span>
                            )}

                            {extraProducts > 0 && (
                              <small>
                                +{extraProducts} more product
                                {extraProducts > 1
                                  ? "s"
                                  : ""}
                              </small>
                            )}

                          </div>

                        </div>

                      </td>


                      {/* CUSTOMER */}

                      <td>

                        <div className="customer-info">

                          <span>
                            {order.user_email}
                          </span>

                        </div>

                      </td>


                      {/* DATE */}

                      <td>
                        {formatDate(
                          order.order_date
                        )}
                      </td>


                      {/* TOTAL */}

                      <td>

                        <strong>
                          ₹
                          {Number(
                            order.total_amount
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </strong>

                      </td>


                      {/* STATUS */}

                      <td>

                        <span
                          className={`order-status ${getStatusClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>

                      </td>


                      {/* ACTION */}

                      <td>

                        <button
                          className="view-order-btn"
                          onClick={() =>
                            navigate(
                              `/dashboard/orders/${order.id}`
                            )
                          }
                        >
                          <Eye size={15} />
                          View
                        </button>

                      </td>

                    </tr>
                  );
                })

              )}

            </tbody>

          </table>

        </div>

      )}


      {/* =================================
          CARD VIEW
      ================================= */}

      {viewMode === "card" && (

        <div className="orders-card-grid">

          {filteredOrders.length === 0 ? (

            <div className="orders-card-empty">
              No orders found.
            </div>

          ) : (

            filteredOrders.map((order) => {

              const firstItem =
                getFirstOrderItem(order);

              const productImage =
                getProductImage(
                  firstItem?.product_image
                );

              const extraProducts =
                Math.max(
                  (order.order_items?.length || 0) -
                    1,
                  0
                );

              return (
                <div
                  className="order-card"
                  key={order.id}
                >

                  {/* CARD TOP */}

                  <div className="order-card-top">

                    <span className="order-card-id">
                      #{order.id}
                    </span>

                    <span
                      className={`order-status ${getStatusClass(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>

                  </div>


                  {/* PRODUCT */}

                  <div className="order-card-product">

                    <div className="order-card-image">

                      {productImage ? (

                        <img
                          src={productImage}
                          alt={
                            firstItem?.product_name ||
                            "Product"
                          }
                        />

                      ) : (

                        <Package size={32} />

                      )}

                    </div>


                    <div className="order-card-product-info">

                      <h3>
                        {firstItem?.product_name ||
                          "Product unavailable"}
                      </h3>

                      {firstItem && (
                        <p>
                          Qty:{" "}
                          {firstItem.quantity}
                        </p>
                      )}

                      {firstItem?.size && (
                        <span>
                          {firstItem.size}
                        </span>
                      )}

                      {firstItem?.colour && (
                        <span>
                          {" • "}
                          {firstItem.colour}
                        </span>
                      )}

                      {extraProducts > 0 && (
                        <small>
                          +{extraProducts} more product
                          {extraProducts > 1
                            ? "s"
                            : ""}
                        </small>
                      )}

                    </div>

                  </div>


                  {/* CUSTOMER */}

                  <div className="order-card-customer">

                    <span>
                      Customer
                    </span>

                    <strong>
                      {order.user_email}
                    </strong>

                  </div>


                  {/* DATE + TOTAL */}

                  <div className="order-card-bottom">

                    <div>

                      <span>
                        Order Date
                      </span>

                      <strong>
                        {formatDate(
                          order.order_date
                        )}
                      </strong>

                    </div>

                    <div className="order-card-total">

                      <span>
                        Total
                      </span>

                      <strong>
                        ₹
                        {Number(
                          order.total_amount
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </strong>

                    </div>

                  </div>


                  {/* ACTION */}

                  <button
                    className="order-card-view-btn"
                    onClick={() =>
                      navigate(
                        `/dashboard/orders/${order.id}`
                      )
                    }
                  >
                    <Eye size={16} />
                    View Order
                  </button>

                </div>
              );
            })

          )}

        </div>

      )}

    </div>
  );
}