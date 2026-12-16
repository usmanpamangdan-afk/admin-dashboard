import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import "./EditOrder.css";

export default function EditOrder() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [addresses, setAddresses] = useState([]);

  const [status, setStatus] = useState("");
  const [addressId, setAddressId] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

      // Load order
      const orderResponse = await api.get(
        `/orders/${id}/`
      );

      const orderData = orderResponse.data;

      setOrder(orderData);
      setStatus(orderData.status);
      setAddressId(orderData.address || "");

      // Load addresses
      const addressResponse = await api.get(
        `/addresses/`
      );

      const customerAddresses =
        addressResponse.data.filter(
          (address) =>
            address.user === orderData.user
        );

      setAddresses(customerAddresses);

    } catch (error) {
      console.error(
        "Error loading order:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to load order."
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // SAVE CHANGES
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.patch(
        `/orders/${id}/`,
        {
          status: status,
          address_id: addressId,
        }
      );

      setSuccess(
        "Order updated successfully."
      );

      setTimeout(() => {
        navigate(
          `/dashboard/orders/${id}`
        );
      }, 800);

    } catch (error) {
      console.error(
        "Error updating order:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to update order."
      );

    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="edit-order-page">

        <div className="edit-order-loading">
          Loading order...
        </div>

      </div>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error && !order) {
    return (
      <div className="edit-order-page">

        <button
          className="edit-back-button"
          onClick={() =>
            navigate(
              "/dashboard/orders"
            )
          }
        >
          ← Back to Orders
        </button>

        <div className="edit-order-error">
          {error}
        </div>

      </div>
    );
  }

  // =====================================
  // PAGE
  // =====================================

  return (
    <div className="edit-order-page">

      {/* =================================
          HEADER
      ================================= */}

      <div className="edit-order-header">

        <div>

          <button
            className="edit-back-button"
            onClick={() =>
              navigate(
                `/dashboard/orders/${id}`
              )
            }
          >
            ← Back to Order
          </button>

          <h1>
            Edit Order #{order.id}
          </h1>

          <p>
            Update order information
          </p>

        </div>

      </div>


      {/* =================================
          EDIT FORM
      ================================= */}

      <form
        className="edit-order-card"
        onSubmit={handleSubmit}
      >

        {/* CUSTOMER */}

        <div className="edit-section">

          <h2>
            Customer
          </h2>

          <div className="readonly-field">

            <span>
              Customer Email
            </span>

            <strong>
              {order.user_email}
            </strong>

          </div>

        </div>


        {/* STATUS */}

        <div className="edit-section">

          <h2>
            Order Status
          </h2>

          <label>
            Status
          </label>

          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value)
            }
          >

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

        </div>


        {/* DELIVERY ADDRESS */}

        <div className="edit-section">

          <h2>
            Delivery Address
          </h2>

          {addresses.length > 0 ? (

            <select
              value={addressId}
              onChange={(e) =>
                setAddressId(
                  e.target.value
                )
              }
            >

              {addresses.map(
                (address) => (

                  <option
                    key={address.id}
                    value={address.id}
                  >
                    {address.full_name} -{" "}
                    {address.address_line},{" "}
                    {address.city},{" "}
                    {address.state} -{" "}
                    {address.pincode}
                  </option>

                )
              )}

            </select>

          ) : (

            <p className="no-addresses">
              No addresses found for this
              customer.
            </p>

          )}

        </div>


        {/* ERROR */}

        {error && (
          <div className="form-error">
            {error}
          </div>
        )}


        {/* SUCCESS */}

        {success && (
          <div className="form-success">
            {success}
          </div>
        )}


        {/* BUTTONS */}

        <div className="edit-order-actions">

          <button
            type="button"
            className="cancel-edit-btn"
            onClick={() =>
              navigate(
                `/dashboard/orders/${id}`
              )
            }
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-order-btn"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : "Save Changes"}
          </button>

        </div>

      </form>

    </div>
  );
}