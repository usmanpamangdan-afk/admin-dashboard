import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RefreshCw,
  Plus,
  LayoutGrid,
  List,
  Eye,
  Pencil,
  X,
  Package,
} from "lucide-react";
import api from "../api";
import "./Products.css";

export default function Products() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [productImages, setProductImages] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ==============================
  // FILTER STATES
  // ==============================

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [ordering, setOrdering] = useState("");

  // ==============================
  // VIEW MODE
  // ==============================

  const [viewMode, setViewMode] = useState(
    () => localStorage.getItem("productsViewMode") || "table"
  );

  // ==============================
  // FETCH PRODUCTS
  // ==============================

  const fetchProducts = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const productParams = {};

      if (search.trim()) {
        productParams.search = search.trim();
      }

      if (category) {
        productParams.category = category;
      }

      if (ordering) {
        productParams.ordering = ordering;
      }

      const [productsResponse, imagesResponse] =
        await Promise.all([
          api.get("/products/", {
            params: productParams,
          }),
          api.get("/product-images/"),
        ]);

      // Products

      const productsData = productsResponse.data;

      setProducts(
        productsData.results ?? productsData
      );

      // Product images

      const imagesData = imagesResponse.data;

      setProductImages(
        imagesData.results ?? imagesData
      );

    } catch (error) {
      console.error("Products error:", error);

      if (error.response?.status === 401) {
        sessionStorage.removeItem("admin_access");
        sessionStorage.removeItem("admin_refresh");

        navigate("/");
        return;
      }

      if (error.response?.status === 403) {
        setError(
          "You are not authorized to view products."
        );
        return;
      }

      setError("Failed to load products.");

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ==============================
  // LOAD PRODUCTS
  // ==============================

  useEffect(() => {
    fetchProducts();
  }, [navigate, search, category, ordering]);

  // ==============================
  // FETCH CATEGORIES
  // ==============================

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories/");

        const categoryData =
          response.data.results ?? response.data;

        setCategories(categoryData);

      } catch (error) {
        console.error(
          "Categories error:",
          error
        );
      }
    };

    fetchCategories();
  }, []);

  // ==============================
  // GET PRODUCT IMAGE
  // ==============================

  const getProductImage = (productId) => {
    const image = productImages.find(
      (item) =>
        Number(item.product) === Number(productId)
    );

    if (!image || !image.image) {
      return null;
    }

    if (image.image.startsWith("http")) {
      return image.image;
    }

    const baseURL =
      api.defaults.baseURL ||
      "http://127.0.0.1:8000";

    return new URL(
      image.image,
      baseURL.endsWith("/")
        ? baseURL
        : `${baseURL}/`
    ).href;
  };

  // ==============================
  // GET CATEGORY NAME
  // ==============================

  const getCategoryName = (product) => {
    const foundCategory = categories.find(
      (item) =>
        Number(item.id) === Number(product.category)
    );

    return (
      foundCategory?.name ||
      product.category ||
      "Uncategorized"
    );
  };

  // ==============================
  // CLEAR FILTERS
  // ==============================

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setOrdering("");
  };

  // ==============================
  // CHANGE VIEW
  // ==============================

  const changeView = (mode) => {
    setViewMode(mode);

    localStorage.setItem(
      "productsViewMode",
      mode
    );
  };

  // ==============================
  // REFRESH
  // ==============================

  const handleRefresh = () => {
    fetchProducts(true);
  };

  // ==============================
  // LOADING
  // ==============================

  if (loading) {
    return (
      <div className="products-loading-page">
        <div className="products-loading-spinner"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  // ==============================
  // ERROR
  // ==============================

  if (error) {
    return (
      <div className="products-page">

        <div className="products-error-card">

          <div className="products-error-icon">
            !
          </div>

          <h3>Unable to load products</h3>

          <p>{error}</p>

          <button
            onClick={() => fetchProducts()}
          >
            Try Again
          </button>

        </div>

      </div>
    );
  }

  // ==============================
  // PRODUCTS PAGE
  // ==============================

  return (
    <div className="products-page">

      {/* ==============================
          HEADER
      ============================== */}

      <div className="products-header">

        <div className="products-title-section">

          <div className="products-title-icon">
            <Package size={22} />
          </div>

          <div>
            <h1>Products</h1>

            <p>
              Manage and organize your store products
            </p>
          </div>

        </div>


        <div className="products-header-actions">

          {/* REFRESH */}

          <button
            className="refresh-products-button"
            onClick={handleRefresh}
            disabled={refreshing}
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


          {/* ADD PRODUCT */}

          <button
            className="add-product-button"
            onClick={() =>
              navigate(
                "/dashboard/products/add"
              )
            }
          >
            <Plus size={18} />
            Add Product
          </button>

        </div>

      </div>


      {/* ==============================
          FILTER BAR
      ============================== */}

      <div className="products-filter-bar">

        {/* SEARCH */}

        <div className="product-filter-search">

          <Search size={18} />

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          {search && (
            <button
              className="search-clear"
              onClick={() => setSearch("")}
            >
              <X size={15} />
            </button>
          )}

        </div>


        {/* CATEGORY */}

        <select
          className="product-filter-select"
          value={category}
          onChange={(e) =>
            setCategory(e.target.value)
          }
        >

          <option value="">
            All Categories
          </option>

          {categories.map((item) => (
            <option
              key={item.id}
              value={item.id}
            >
              {item.name}
            </option>
          ))}

        </select>


        {/* SORT */}

        <select
          className="product-filter-select"
          value={ordering}
          onChange={(e) =>
            setOrdering(e.target.value)
          }
        >

          <option value="">
            Sort By
          </option>

          <option value="price">
            Price: Low to High
          </option>

          <option value="-price">
            Price: High to Low
          </option>

          <option value="name">
            Name: A to Z
          </option>

          <option value="-name">
            Name: Z to A
          </option>

        </select>


        {/* CLEAR */}

        {(search || category || ordering) && (
          <button
            className="clear-filter-button"
            onClick={clearFilters}
          >
            <X size={15} />
            Clear
          </button>
        )}

      </div>


      {/* ==============================
          PRODUCTS CARD
      ============================== */}

      <div className="products-card">

        {/* CARD HEADER */}

        <div className="products-card-header">

          <div>

            <h2>
              All Products
            </h2>

            <p>
              Browse and manage your store inventory
            </p>

          </div>


          <div className="products-card-header-right">

            <span className="products-count">
              {products.length}{" "}
              {products.length === 1
                ? "Product"
                : "Products"}
            </span>


            {/* VIEW TOGGLE */}

            <div className="view-toggle">

              <button
                className={
                  viewMode === "table"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  changeView("table")
                }
                title="Table view"
              >
                <List size={17} />
                <span>Table</span>
              </button>

              <button
                className={
                  viewMode === "card"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  changeView("card")
                }
                title="Card view"
              >
                <LayoutGrid size={17} />
                <span>Cards</span>
              </button>

            </div>

          </div>

        </div>


        {/* ==============================
            TABLE VIEW
        ============================== */}

        {viewMode === "table" && (

          <div className="products-table-wrapper">

            <table className="products-table">

              <thead>

                <tr>

                  <th>ID</th>
                  <th>Product</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Actions</th>

                </tr>

              </thead>


              <tbody>

                {products.length === 0 ? (

                  <tr>

                    <td
                      colSpan="6"
                      className="no-products-found"
                    >
                      <div className="empty-products">

                        <Package size={35} />

                        <h3>
                          No products found
                        </h3>

                        <p>
                          Try changing your search
                          or filters.
                        </p>

                      </div>
                    </td>

                  </tr>

                ) : (

                  products.map((product) => {

                    const productImage =
                      getProductImage(product.id);

                    return (

                      <tr key={product.id}>

                        {/* ID */}

                        <td>

                          <span className="product-id">
                            #{product.id}
                          </span>

                        </td>


                        {/* PRODUCT */}

                        <td>

                          <div className="product-table-info">

                            <div className="product-image-cell">

                              {productImage ? (

                                <img
                                  src={productImage}
                                  alt={product.name}
                                  className="product-table-image"
                                />

                              ) : (

                                <div className="no-product-image">
                                  <Package size={20} />
                                </div>

                              )}

                            </div>


                            <div>

                              <strong>
                                {product.name}
                              </strong>

                              <span>
                                Product #{product.id}
                              </span>

                            </div>

                          </div>

                        </td>


                        {/* DESCRIPTION */}

                        <td>

                          <div className="product-description">

                            {product.description ||
                              "No description"}

                          </div>

                        </td>


                        {/* PRICE */}

                        <td>

                          <strong className="product-price">
                            ₹
                            {Number(
                              product.price
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </strong>

                        </td>


                        {/* CATEGORY */}

                        <td>

                          <span className="category-badge">
                            {getCategoryName(product)}
                          </span>

                        </td>


                        {/* ACTIONS */}

                        <td>

                          <div className="product-actions">

                            <button
                              className="view-button"
                              onClick={() =>
                                navigate(
                                  `/dashboard/products/${product.id}`
                                )
                              }
                            >
                              <Eye size={15} />
                              View
                            </button>


                            <button
                              className="edit-button"
                              onClick={() =>
                                navigate(
                                  `/dashboard/products/${product.id}/edit`
                                )
                              }
                            >
                              <Pencil size={15} />
                              Edit
                            </button>

                          </div>

                        </td>

                      </tr>

                    );

                  })

                )}

              </tbody>

            </table>

          </div>

        )}


        {/* ==============================
            CARD VIEW
        ============================== */}

        {viewMode === "card" && (

          <div className="products-grid">

            {products.length === 0 ? (

              <div className="empty-products-card">

                <Package size={40} />

                <h3>
                  No products found
                </h3>

                <p>
                  Try changing your search
                  or filters.
                </p>

              </div>

            ) : (

              products.map((product) => {

                const productImage =
                  getProductImage(product.id);

                return (

                  <div
                    className="product-card-item"
                    key={product.id}
                  >

                    {/* IMAGE */}

                    <div className="product-card-image">

                      {productImage ? (

                        <img
                          src={productImage}
                          alt={product.name}
                        />

                      ) : (

                        <div className="card-no-image">
                          <Package size={35} />
                          <span>No Image</span>
                        </div>

                      )}

                    </div>


                    {/* CONTENT */}

                    <div className="product-card-content">

                      <div className="product-card-top">

                        <span className="product-card-id">
                          #{product.id}
                        </span>

                        <span className="category-badge">
                          {getCategoryName(product)}
                        </span>

                      </div>


                      <h3>
                        {product.name}
                      </h3>


                      <p className="product-card-description">
                        {product.description ||
                          "No description available."}
                      </p>


                      <div className="product-card-bottom">

                        <strong>
                          ₹
                          {Number(
                            product.price
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </strong>

                      </div>


                      <div className="product-card-actions">

                        <button
                          className="view-button"
                          onClick={() =>
                            navigate(
                              `/dashboard/products/${product.id}`
                            )
                          }
                        >
                          <Eye size={15} />
                          View
                        </button>


                        <button
                          className="edit-button"
                          onClick={() =>
                            navigate(
                              `/dashboard/products/${product.id}/edit`
                            )
                          }
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                      </div>

                    </div>

                  </div>

                );

              })

            )}

          </div>

        )}

      </div>

    </div>
  );
}