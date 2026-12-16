import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock3,
  RefreshCw,
  Search,
  CreditCard,
  Smartphone,
  Banknote,
  Eye,
  ArrowUpRight,
} from "lucide-react";

import api from "../api";
import "./PendingPayments.css";

export default function PendingPayments() {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");

  const fetchPendingPayments = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/payments/");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];

      const pendingPayments = data.filter(
        (payment) => payment.payment_status === "pending"
      );

      setPayments(pendingPayments);
    } catch (error) {
      console.error("Pending payments error:", error);

      if (error.response?.status === 401) {
        sessionStorage.removeItem("admin_access");
        sessionStorage.removeItem("admin_refresh");
        navigate("/");
        return;
      }

      if (error.response?.status === 403) {
        setError("You are not authorized to view pending payments.");
        return;
      }

      setError("Failed to load pending payments.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPendingPayments();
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

      const matchesMethod =
        methodFilter === "all" ||
        payment.payment_method === methodFilter;

      return matchesSearch && matchesMethod;
    });
  }, [payments, search, methodFilter]);

  const stats = useMemo(() => {
    const pendingAmount = payments.reduce(
      (total, payment) =>
        total + Number(payment.amount || 0),
      0
    );

    const upiPending = payments.filter(
      (payment) => payment.payment_method === "UPI"
    ).length;

    const codPending = payments.filter(
      (payment) => payment.payment_method === "COD"
    ).length;

    return {
      pendingAmount,
      total: payments.length,
      upiPending,
      codPending,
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

  if (loading) {
    return (
      <div className="pending-payments-loading">
        <div className="pending-payments-loader"></div>
        <p>Loading pending payments...</p>
      </div>
    );
  }

  return (
    <div className="pending-payments-page">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="pending-payments-header">

        <div>

          <div className="pending-payments-breadcrumb">
            Dashboard
            <span>/</span>
            Payments
            <span>/</span>
            Pending
          </div>

          <h1>Pending Payments</h1>

          <p>
            Review payment transactions that are awaiting confirmation
          </p>

        </div>


        <button
          className="pending-refresh-btn"
          onClick={() => fetchPendingPayments(true)}
          disabled={refreshing}
        >

          <RefreshCw
            size={16}
            className={
              refreshing
                ? "pending-refresh-spin"
                : ""
            }
          />

          {refreshing
            ? "Refreshing..."
            : "Refresh"}

        </button>

      </div>


      {/* =====================================================
          STATISTICS
      ===================================================== */}

      <div className="pending-payment-stats">


        {/* Pending Amount */}

        <div className="pending-stat-card amount-card">

          <div className="pending-stat-top">

            <span>Pending Amount</span>

            <div className="pending-stat-icon amount-icon">
              ₹
            </div>

          </div>

          <div className="pending-stat-value">
            {formatAmount(stats.pendingAmount)}
          </div>

          <div className="pending-stat-description">
            Total value awaiting confirmation
          </div>

        </div>


        {/* Total Pending */}

        <div className="pending-stat-card">

          <div className="pending-stat-top">

            <span>Pending Payments</span>

            <div className="pending-stat-icon">
              <Clock3 size={17} />
            </div>

          </div>

          <div className="pending-stat-value">
            {stats.total}
          </div>

          <div className="pending-stat-description">
            Transactions awaiting payment
          </div>

        </div>


        {/* UPI */}

        <div className="pending-stat-card">

          <div className="pending-stat-top">

            <span>UPI Pending</span>

            <div className="pending-stat-icon upi-stat-icon">
              <Smartphone size={17} />
            </div>

          </div>

          <div className="pending-stat-value">
            {stats.upiPending}
          </div>

          <div className="pending-stat-description">
            Pending UPI transactions
          </div>

        </div>


        {/* COD */}

        <div className="pending-stat-card">

          <div className="pending-stat-top">

            <span>COD Pending</span>

            <div className="pending-stat-icon cod-stat-icon">
              <Banknote size={17} />
            </div>

          </div>

          <div className="pending-stat-value">
            {stats.codPending}
          </div>

          <div className="pending-stat-description">
            Cash on delivery orders
          </div>

        </div>

      </div>


      {/* =====================================================
          MAIN PANEL
      ===================================================== */}

      <div className="pending-payments-panel">


        {/* PANEL HEADER */}

        <div className="pending-panel-header">

          <div>

            <h2>Pending Transactions</h2>

            <p>
              Payments that still require confirmation
            </p>

          </div>

          <div className="pending-total-label">
            {filteredPayments.length} pending
          </div>

        </div>


        {/* =================================================
            TOOLBAR
        ================================================= */}

        <div className="pending-toolbar">

          <div className="pending-search">

            <Search size={17} />

            <input
              type="text"
              placeholder="Search customer, payment or order..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>


          <select
            value={methodFilter}
            onChange={(e) =>
              setMethodFilter(e.target.value)
            }
            className="pending-select"
          >

            <option value="all">
              All Methods
            </option>

            <option value="UPI">
              UPI
            </option>

            <option value="COD">
              Cash on Delivery
            </option>

          </select>

        </div>


        {/* ERROR */}

        {error && (
          <div className="pending-error">
            {error}
          </div>
        )}


        {/* =================================================
            TABLE
        ================================================= */}

        <div className="pending-table-wrapper">

          {filteredPayments.length === 0 ? (

            <div className="pending-empty">

              <div className="pending-empty-icon">
                <Clock3 size={25} />
              </div>

              <h3>No pending payments</h3>

              <p>
                There are currently no payments awaiting confirmation.
              </p>

            </div>

          ) : (

            <table className="pending-table">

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

                      <div className="pending-payment-cell">

                        <div className="pending-card-icon">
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

                      <div className="pending-customer">

                        <div className="pending-avatar">
                          {getInitial(
                            payment.customer_email
                          )}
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
                        className="pending-order"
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
                        className={`pending-method ${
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

                      <strong className="pending-amount">
                        {formatAmount(payment.amount)}
                      </strong>

                    </td>


                    {/* STATUS */}

                    <td>

                      <span className="pending-status">

                        <span className="pending-status-dot"></span>

                        Pending

                      </span>

                    </td>


                    {/* DATE */}

                    <td>

                      <span className="pending-date">
                        {formatDate(payment.paid_at)}
                      </span>

                    </td>


                    {/* ACTION */}

                    <td>

                      <button
                        className="pending-view-btn"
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