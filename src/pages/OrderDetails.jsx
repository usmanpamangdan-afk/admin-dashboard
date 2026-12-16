import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import "./OrderDetails.css";

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // INVOICE DOWNLOAD STATE
  // =====================================

  const [downloadingInvoice, setDownloadingInvoice] =
    useState(false);

  // =====================================
  // LOAD ORDER
  // =====================================

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/orders/${id}/`);

      setOrder(response.data);
    } catch (error) {
      console.error("Error loading order:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load order."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // DOWNLOAD INVOICE
  // =====================================

  const downloadInvoice = async () => {
    try {
      setDownloadingInvoice(true);

      const response = await api.get(
        `/orders/${id}/invoice/`,
        {
          responseType: "blob",
        }
      );

      const blob = new Blob(
        [response.data],
        {
          type: "application/pdf",
        }
      );

      const url =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = url;

      link.download =
        `invoice_${id}.pdf`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error(
        "Error downloading invoice:",
        error
      );

      alert(
        "Failed to download invoice."
      );

    } finally {
      setDownloadingInvoice(false);
    }
  };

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
        return "detail-status-pending";

      case "confirmed":
        return "detail-status-confirmed";

      case "shipped":
        return "detail-status-shipped";

      case "delivered":
        return "detail-status-delivered";

      case "cancelled":
        return "detail-status-cancelled";

      default:
        return "";
    }
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="order-details-page">

        <div className="order-details-loading">
          Loading order...
        </div>

      </div>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error) {
    return (
      <div className="order-details-page">

        <button
          className="back-button"
          onClick={() =>
            navigate("/dashboard/orders")
          }
        >
          ← Back to Orders
        </button>

        <div className="order-details-error">
          {error}
        </div>

      </div>
    );
  }

  // =====================================
  // PAGE
  // =====================================

  return (
    <div className="order-details-page">

      {/* =================================
          HEADER
      ================================= */}

      <div className="order-details-header">

        <div>

          <button
            className="back-button"
            onClick={() =>
              navigate("/dashboard/orders")
            }
          >
            ← Back to Orders
          </button>

          <h1>
            Order #{order.id}
          </h1>

          <p>
            Placed on{" "}
            {formatDate(order.order_date)}
          </p>

        </div>

        {/* HEADER ACTIONS */}

        <div className="order-header-actions">

          {/* DOWNLOAD INVOICE */}

          <button
            className="invoice-button"
            onClick={downloadInvoice}
            disabled={downloadingInvoice}
          >
            {downloadingInvoice
              ? "⏳ Downloading..."
              : "🧾 Download Invoice"}
          </button>

          {/* EDIT ORDER */}

          <button
            className="edit-order-button"
            onClick={() =>
              navigate(
                `/dashboard/orders/${order.id}/edit`
              )
            }
          >
            ✏️ Edit Order
          </button>

          {/* ORDER STATUS */}

          <span
            className={`detail-order-status ${getStatusClass(
              order.status
            )}`}
          >
            {order.status}
          </span>

        </div>

      </div>

      {/* =================================
          ORDER DETAILS GRID
      ================================= */}

      <div className="order-details-grid">

        {/* =================================
            CUSTOMER INFORMATION
        ================================= */}

        <div className="order-detail-card">

          <h2>
            Customer Information
          </h2>

          <div className="detail-row">

            <span>
              Email
            </span>

            <strong>
              {order.user_email}
            </strong>

          </div>

          <div className="detail-row">

            <span>
              User ID
            </span>

            <strong>
              #{order.user}
            </strong>

          </div>

        </div>

        {/* =================================
            ORDER INFORMATION
        ================================= */}

        <div className="order-detail-card">

          <h2>
            Order Information
          </h2>

          <div className="detail-row">

            <span>
              Order ID
            </span>

            <strong>
              #{order.id}
            </strong>

          </div>

          <div className="detail-row">

            <span>
              Order Date
            </span>

            <strong>
              {formatDate(order.order_date)}
            </strong>

          </div>

          <div className="detail-row">

            <span>
              Status
            </span>

            <strong className="capitalize">
              {order.status}
            </strong>

          </div>

        </div>

        {/* =================================
            PAYMENT SUMMARY
        ================================= */}

        <div className="order-detail-card">

          <h2>
            Payment Summary
          </h2>

          <div className="detail-row total-row">

            <span>
              Total Amount
            </span>

            <strong>
              ₹
              {Number(
                order.total_amount
              ).toLocaleString("en-IN")}
            </strong>

          </div>

        </div>

        {/* =================================
            DELIVERY ADDRESS
        ================================= */}

        <div className="order-detail-card">

          <h2>
            Delivery Address
          </h2>

          {order.address_details ? (

            <div className="delivery-address">

              <strong>
                {order.address_details.full_name}
              </strong>

              <p>
                {order.address_details.address_line}
              </p>

              <p>
                {order.address_details.city},{" "}
                {order.address_details.state} -{" "}
                {order.address_details.pincode}
              </p>

              <p>
                {order.address_details.country}
              </p>

              <p>
                Phone:{" "}
                {order.address_details.phone}
              </p>

            </div>

          ) : (

            <p className="no-address">
              No delivery address available.
            </p>

          )}

        </div>

      </div>

    </div>
  );
}