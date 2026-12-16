import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CreditCard,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock3,
  XCircle,
  Eye,
  ArrowUpRight,
} from "lucide-react";

import api from "../api";
import "./Payments.css";

export default function Payments() {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  const fetchPayments = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/payments/");

      setPayments(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (error) {
      console.error("Payments error:", error);

      if (error.response?.status === 401) {
        sessionStorage.removeItem("admin_access");
        sessionStorage.removeItem("admin_refresh");
        navigate("/");
        return;
      }

      if (error.response?.status === 403) {
        setError("You are not authorized to view payments.");
        return;
      }

      setError("Failed to load payments.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filteredPayments = useMemo(() => {
    const value = search.toLowerCase().trim();

    return payments.filter((payment) => {
      const matchesSearch =
        !value ||
        String(payment.id).includes(value) ||
        String(payment.order).includes(value) ||
        (payment.customer_email || "")
          .toLowerCase()
          .includes(value);

      const matchesStatus =
        statusFilter === "all" ||
        payment.payment_status === statusFilter;

      const matchesMethod =
        methodFilter === "all" ||
        payment.payment_method === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [payments, search, statusFilter, methodFilter]);

  const stats = useMemo(() => {
    const successful = payments.filter(
      (payment) => payment.payment_status === "success"
    );

    const pending = payments.filter(
      (payment) => payment.payment_status === "pending"
    );

    const failed = payments.filter(
      (payment) => payment.payment_status === "failed"
    );

    const revenue = successful.reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

    return {
      total: payments.length,
      successful: successful.length,
      pending: pending.length,
      failed: failed.length,
      revenue,
    };
  }, [payments]);

  const formatAmount = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getInitial = (email) => {
    if (!email) return "U";

    return email.charAt(0).toUpperCase();
  };

  const getStatusLabel = (status) => {
    if (status === "success") return "Successful";
    if (status === "pending") return "Pending";
    if (status === "failed") return "Failed";

    return status;
  };

  if (loading) {
    return (
      <div className="payments-loading">
        <div className="payments-loader"></div>
        <p>Loading payments...</p>
      </div>
    );
  }

  return (
    <div className="payments-page">

      {/* HEADER */}

      <div className="payments-header">

        <div>
          <div className="payments-breadcrumb">
            Dashboard
            <span>/</span>
            Payments
          </div>

          <h1>Payments</h1>

          <p>
            Manage and monitor all payment transactions
          </p>
        </div>

        <button
          className="payments-refresh-btn"
          onClick={() => fetchPayments(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "payments-spin" : ""}
          />

          {refreshing ? "Refreshing..." : "Refresh"}
        </button>

      </div>


      {/* STATISTICS */}

      <div className="payments-stats">

        <div className="payment-stat-card revenue">

          <div className="stat-card-top">
            <span>Total Revenue</span>

            <div className="stat-icon revenue-icon">
              ₹
            </div>
          </div>

          <div className="stat-main-value">
            {formatAmount(stats.revenue)}
          </div>

          <div className="stat-description">
            From successful payments
          </div>

        </div>


        <div className="payment-stat-card">

          <div className="stat-card-top">
            <span>Total Payments</span>

            <div className="stat-icon">
              <CreditCard size={17} />
            </div>
          </div>

          <div className="stat-main-value">
            {stats.total}
          </div>

          <div className="stat-description">
            All transactions
          </div>

        </div>


        <div className="payment-stat-card">

          <div className="stat-card-top">
            <span>Successful</span>

            <div className="stat-icon success-icon">
              <CheckCircle2 size={17} />
            </div>
          </div>

          <div className="stat-main-value">
            {stats.successful}
          </div>

          <div className="stat-description">
            Completed payments
          </div>

        </div>


        <div className="payment-stat-card">

          <div className="stat-card-top">
            <span>Pending</span>

            <div className="stat-icon pending-icon">
              <Clock3 size={17} />
            </div>
          </div>

          <div className="stat-main-value">
            {stats.pending}
          </div>

          <div className="stat-description">
            Awaiting confirmation
          </div>

        </div>


        <div className="payment-stat-card">

          <div className="stat-card-top">
            <span>Failed</span>

            <div className="stat-icon failed-icon">
              <XCircle size={17} />
            </div>
          </div>

          <div className="stat-main-value">
            {stats.failed}
          </div>

          <div className="stat-description">
            Unsuccessful transactions
          </div>

        </div>

      </div>


      {/* MAIN CONTENT */}

      <div className="payments-panel">

        {/* PANEL HEADER */}

        <div className="payments-panel-header">

          <div>
            <h2>Payment Transactions</h2>

            <p>
              View and manage your latest payment activity
            </p>
          </div>

          <div className="payment-total-label">
            {filteredPayments.length} transactions
          </div>

        </div>


        {/* TOOLBAR */}

        <div className="payments-toolbar">

          <div className="payments-search">

            <Search size={17} />

            <input
              type="text"
              placeholder="Search customer, payment or order..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>


          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="payments-select"
          >
            <option value="all">All Status</option>
            <option value="success">Successful</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>


          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="payments-select"
          >
            <option value="all">All Methods</option>
            <option value="UPI">UPI</option>
            <option value="COD">Cash on Delivery</option>
          </select>

        </div>


        {/* ERROR */}

        {error && (
          <div className="payments-error">
            {error}
          </div>
        )}


        {/* TABLE */}

        <div className="payments-table-wrapper">

          {filteredPayments.length === 0 ? (

            <div className="payments-empty">

              <div className="empty-payment-icon">
                <CreditCard size={25} />
              </div>

              <h3>No payments found</h3>

              <p>
                Try changing your search or filter.
              </p>

            </div>

          ) : (

            <table className="payments-table">

              <thead>

                <tr>
                  <th>PAYMENT</th>
                  <th>CUSTOMER</th>
                  <th>ORDER</th>
                  <th>METHOD</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                  <th>DATE</th>
                  <th></th>
                </tr>

              </thead>


              <tbody>

                {filteredPayments.map((payment) => (

                  <tr key={payment.id}>

                    {/* PAYMENT */}

                    <td>

                      <div className="payment-cell">

                        <div className="payment-card-icon">
                          <CreditCard size={16} />
                        </div>

                        <div>

                          <strong>
                            PAY-
                            {String(payment.id).padStart(4, "0")}
                          </strong>

                          <span>
                            Transaction #{payment.id}
                          </span>

                        </div>

                      </div>

                    </td>


                    {/* CUSTOMER */}

                    <td>

                      <div className="payment-customer">

                        <div className="payment-avatar">
                          {getInitial(payment.customer_email)}
                        </div>

                        <div>

                          <strong>
                            {payment.customer_email ||
                              "Unknown customer"}
                          </strong>

                          <span>
                            Customer
                          </span>

                        </div>

                      </div>

                    </td>


                    {/* ORDER */}

                    <td>

                      <button
                        className="payment-order"
                        onClick={() =>
                          navigate(
                            `/dashboard/orders/${payment.order}`
                          )
                        }
                      >
                        #{payment.order}
                        <ArrowUpRight size={13} />
                      </button>

                    </td>


                    {/* METHOD */}

                    <td>

                      <span
                        className={`payment-method ${
                          payment.payment_method === "UPI"
                            ? "upi"
                            : "cod"
                        }`}
                      >
                        {payment.payment_method === "UPI"
                          ? "UPI"
                          : "COD"}
                      </span>

                    </td>


                    {/* AMOUNT */}

                    <td>

                      <strong className="payment-amount">
                        {formatAmount(payment.amount)}
                      </strong>

                    </td>


                    {/* STATUS */}

                    <td>

                      <span
                        className={`payment-status ${payment.payment_status}`}
                      >

                        <span className="status-dot"></span>

                        {getStatusLabel(
                          payment.payment_status
                        )}

                      </span>

                    </td>


                    {/* DATE */}

                    <td>

                      <span className="payment-date">
                        {formatDate(payment.paid_at)}
                      </span>

                    </td>


                    {/* ACTION */}

                    <td>

                      <button
                        className="payment-view-btn"
                        title="View Order"
                        onClick={() =>
                          navigate(
                            `/dashboard/orders/${payment.order}`
                          )
                        }
                      >
                        <Eye size={16} />
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          )}

        </div>

      </div>

    </div>
  );
}