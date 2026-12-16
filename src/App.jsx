import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AdminLogin from "./pages/AdminLogin";
import AdminLayout from "./Components/AdminLayout";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import EditProduct from "./pages/EditProduct";
import AddProduct from "./pages/AddProduct";

import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import EditOrder from "./pages/EditOrder";
import Users from "./pages/Users";
import UserDetails from "./pages/UserDetails";
import Categories from "./pages/Categories";
import Payments from "./pages/Payments";
import PendingPayments from "./pages/PendingPayments";



function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* ==============================
            ADMIN LOGIN
        ============================== */}

        <Route
          path="/"
          element={<AdminLogin />}
        />


        {/* ==============================
            ADMIN LAYOUT
        ============================== */}

        <Route
          path="/dashboard"
          element={<AdminLayout />}
        >

          {/* ==============================
              DASHBOARD
          ============================== */}

          <Route
            index
            element={<Dashboard />}
          />


          {/* ==============================
              PRODUCTS
          ============================== */}

          <Route
            path="products"
            element={<Products />}
          />

          <Route
            path="products/add"
            element={<AddProduct />}
          />

          <Route
            path="products/:id"
            element={<ProductDetails />}
          />

          <Route
            path="products/:id/edit"
            element={<EditProduct />}
          />


          {/* ==============================
              ORDERS
          ============================== */}

          <Route
            path="orders"
            element={<Orders />}
          />

          <Route
            path="orders/:id"
            element={<OrderDetails />}
          />

          <Route
            path="orders/:id/edit"
            element={<EditOrder />}
          />
          <Route
          path="users"
          element={<Users/>}
          />

          <Route
          path="users/:id"
          element={<UserDetails />}
          />

          <Route
          path="categories"
          element={<Categories/>}
          />

          <Route
          path="payments"
          element={<Payments/>}
          />

          <Route
          path="/dashboard/pending-payments"
          element={<PendingPayments/>}
          />
          

        </Route>


        {/* ==============================
            FALLBACK
        ============================== */}

        <Route
          path="*"
          element={
            <Navigate
              to="/"
              replace
            />
          }
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;