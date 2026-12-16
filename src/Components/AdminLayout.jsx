import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  CreditCard,
  Clock3,
  Package,
  Layers3,
  LogOut,
} from "lucide-react";

import "./AdminLayout.css";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    sessionStorage.removeItem("admin_access");
    sessionStorage.removeItem("admin_refresh");

    navigate("/admin-login");
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="dashboard-page">

      {/* ================= SIDEBAR ================= */}

      <aside className="dashboard-sidebar">

        {/* Logo */}

        <div className="dashboard-logo">
          ADMIN PANEL
        </div>


        {/* ================= STORE MANAGEMENT ================= */}

        <div className="sidebar-section">

          <div className="sidebar-section-title">
            STORE MANAGEMENT
          </div>

          <nav className="dashboard-nav">

            {/* Overview */}

            <button
              className={
                isActive("/dashboard")
                  ? "sidebar-nav-item active"
                  : "sidebar-nav-item"
              }
              onClick={() => navigate("/dashboard")}
            >
              <LayoutDashboard size={21} />
              <span>Overview</span>
            </button>


            {/* Orders */}

            <button
              className={
                isActive("/dashboard/orders")
                  ? "sidebar-nav-item active"
                  : "sidebar-nav-item"
              }
              onClick={() => navigate("/dashboard/orders")}
            >
              <ShoppingCart size={21} />
              <span>Orders</span>
            </button>


            {/* Users */}

            <button
              className={
                isActive("/dashboard/users")
                  ? "sidebar-nav-item active"
                  : "sidebar-nav-item"
              }
              onClick={() => navigate("/dashboard/users")}
            >
              <Users size={21} />
              <span>Users</span>
            </button>


            {/* All Payments */}

            <button
              className={
                isActive("/dashboard/payments")
                  ? "sidebar-nav-item active"
                  : "sidebar-nav-item"
              }
              onClick={() => navigate("/dashboard/payments")}
            >
              <CreditCard size={21} />
              <span>All Payments</span>
            </button>


            {/* Pending Payments */}

            <button
              className={
                isActive("/dashboard/pending-payments")
                  ? "sidebar-nav-item active"
                  : "sidebar-nav-item"
              }
              onClick={() =>
                navigate("/dashboard/pending-payments")
              }
            >
              <Clock3 size={21} />
              <span>Pending Payments</span>
            </button>

          </nav>
        </div>


        {/* ================= PRODUCT CATALOG ================= */}

        <div className="sidebar-section">

          <div className="sidebar-section-title">
            PRODUCT CATALOG
          </div>

          <nav className="dashboard-nav">

            {/* Products */}

            <button
              className={
                location.pathname.startsWith("/dashboard/products")
                  ? "sidebar-nav-item active"
                  : "sidebar-nav-item"
              }
              onClick={() =>
                navigate("/dashboard/products")
              }
            >
              <Package size={21} />
              <span>Products</span>
            </button>


            {/* Categories */}

            <button
              className={
                isActive("/dashboard/categories")
                  ? "sidebar-nav-item active"
                  : "sidebar-nav-item"
              }
              onClick={() =>
                navigate("/dashboard/categories")
              }
            >
              <Layers3 size={21} />
              <span>Categories</span>
            </button>

          </nav>
        </div>


        {/* ================= LOGOUT ================= */}

        <div className="sidebar-logout-wrapper">

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={21} />
            <span>Logout</span>
          </button>

        </div>

      </aside>


      {/* ================= MAIN CONTENT ================= */}

      <main className="dashboard-main">
        <Outlet />
      </main>

    </div>
  );
}