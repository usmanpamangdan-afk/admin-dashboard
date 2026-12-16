
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import "./ProductDetails.css";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([]);
  const [inventory, setInventory] = useState([]);

  const [selectedImage, setSelectedImage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const [
          productResponse,
          imagesResponse,
          variantsResponse,
          inventoryResponse,
        ] = await Promise.all([
          api.get(`/products/${id}/`),
          api.get("/product-images/"),
          api.get("/product-variants/"),
          api.get("/inventory/"),
        ]);

        const productData = productResponse.data;

        setProduct(productData);

        // ==============================
        // PRODUCT IMAGES
        // ==============================

        const imagesData =
          imagesResponse.data.results ?? imagesResponse.data;

        const productImages = imagesData.filter(
          (image) =>
            Number(image.product) === Number(id)
        );

        setImages(productImages);

        // ==============================
        // PRODUCT VARIANTS
        // ==============================

        const variantsData =
          variantsResponse.data.results ??
          variantsResponse.data;

        const productVariants = variantsData.filter(
          (variant) =>
            Number(variant.product) === Number(id)
        );

        setVariants(productVariants);

        // ==============================
        // INVENTORY
        // ==============================

        const inventoryData =
          inventoryResponse.data.results ??
          inventoryResponse.data;

        setInventory(inventoryData);

      } catch (error) {
        console.error(
          "Product details error:",
          error
        );

        if (error.response?.status === 401) {
          sessionStorage.removeItem("admin_access");
          sessionStorage.removeItem("admin_refresh");

          navigate("/");
          return;
        }

        setError("Failed to load product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [id, navigate]);

  // ==============================
  // IMAGE URL
  // ==============================

  const getImageUrl = (image) => {
    if (!image?.image) {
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
  // GET STOCK
  // ==============================

  const getStock = (variantId) => {
    const item = inventory.find(
      (inventoryItem) =>
        Number(inventoryItem.variant) ===
        Number(variantId)
    );

    return item
      ? item.stock_quantity
      : 0;
  };

  // ==============================
  // STOCK STATUS
  // ==============================

  const getStockStatus = (stock) => {
    if (stock === 0) {
      return "Out of Stock";
    }

    if (stock <= 5) {
      return "Low Stock";
    }

    return "In Stock";
  };

  // ==============================
  // LOADING
  // ==============================

  if (loading) {
    return (
      <div className="product-details-message">
        Loading product...
      </div>
    );
  }

  // ==============================
  // ERROR
  // ==============================

  if (error) {
    return (
      <div className="product-details-message">
        {error}
      </div>
    );
  }

  // ==============================
  // PRODUCT NOT FOUND
  // ==============================

  if (!product) {
    return (
      <div className="product-details-message">
        Product not found.
      </div>
    );
  }

  const currentImage =
    images.length > 0
      ? getImageUrl(images[selectedImage])
      : null;

  return (
    <div className="product-details-page">

      {/* ==============================
          HEADER
      ============================== */}

      <div className="product-details-header">

        <div>
          <h1>Product Details</h1>

          <p>
            View and manage product information
          </p>
        </div>

        <button
          className="back-button"
          onClick={() =>
            navigate("/dashboard/products")
          }
        >
          ← Back to Products
        </button>

      </div>


      {/* ==============================
          MAIN PRODUCT SECTION
      ============================== */}

      <div className="product-main-card">

        {/* ==============================
            LEFT - IMAGE GALLERY
        ============================== */}

        <div className="product-gallery">

          <div className="main-product-image">

            {currentImage ? (
              <img
                src={currentImage}
                alt={product.name}
              />
            ) : (
              <div className="no-detail-image">
                No Image Available
              </div>
            )}

          </div>


          {/* THUMBNAILS */}

          {images.length > 0 && (
            <div className="product-image-thumbnails">

              {images.map((image, index) => {

                const imageUrl =
                  getImageUrl(image);

                return (
                  <button
                    key={image.id}
                    className={`thumbnail ${
                      selectedImage === index
                        ? "active"
                        : ""
                    }`}
                    onClick={() =>
                      setSelectedImage(index)
                    }
                  >
                    <img
                      src={imageUrl}
                      alt={`${product.name} ${index + 1}`}
                    />
                  </button>
                );

              })}

            </div>
          )}

          {images.length > 0 && (
            <div className="image-count">
              {images.length}{" "}
              {images.length === 1
                ? "Image"
                : "Images"}
            </div>
          )}

        </div>


        {/* ==============================
            RIGHT - PRODUCT INFORMATION
        ============================== */}

        <div className="product-summary">

          <div className="product-summary-top">

            <span className="product-id">
              PRODUCT #{product.id}
            </span>

            <h2>
              {product.name}
            </h2>

            <div className="product-price">
              ₹
              {Number(
                product.price
              ).toLocaleString("en-IN")}
            </div>

          </div>


          {/* CATEGORY */}

          <div className="summary-row">

            <span className="summary-label">
              Category
            </span>

            <span className="category-badge">
              {product.category}
            </span>

          </div>


          {/* DESCRIPTION */}

          <div className="summary-description">

            <span className="summary-label">
              Description
            </span>

            <p>
              {product.description ||
                "No description available."}
            </p>

          </div>


          {/* QUICK INFO */}

          <div className="quick-info">

            <div className="quick-info-item">

              <span>
                Images
              </span>

              <strong>
                {images.length}
              </strong>

            </div>


            <div className="quick-info-item">

              <span>
                Variants
              </span>

              <strong>
                {variants.length}
              </strong>

            </div>


            <div className="quick-info-item">

              <span>
                Colours
              </span>

              <strong>
                {
                  new Set(
                    variants.map(
                      (variant) =>
                        variant.colour
                    )
                  ).size
                }
              </strong>

            </div>

          </div>

        </div>

      </div>


      {/* ==============================
          VARIANTS
      ============================== */}

      <div className="product-section-card">

        <div className="section-header">

          <div>
            <h2>
              Product Variants
            </h2>

            <p>
              Colours, sizes, SKU and stock
            </p>
          </div>

          <span className="section-count">
            {variants.length}{" "}
            {variants.length === 1
              ? "Variant"
              : "Variants"}
          </span>

        </div>


        {variants.length > 0 ? (

          <div className="variants-table-wrapper">

            <table className="variants-table">

              <thead>
                <tr>
                  <th>Colour</th>
                  <th>Size</th>
                  <th>SKU</th>
                  <th>Stock</th>
                  <th>Status</th>
                </tr>
              </thead>


              <tbody>

                {variants.map(
                  (variant) => {

                    const stock =
                      getStock(
                        variant.id
                      );

                    return (
                      <tr
                        key={variant.id}
                      >

                        <td>

                          <div className="colour-cell">

                            <span
                              className="colour-dot"
                            />

                            {variant.colour ||
                              "—"}

                          </div>

                        </td>


                        <td>
                          {variant.size ||
                            "—"}
                        </td>


                        <td>
                          <span className="sku-text">
                            {variant.sku ||
                              "—"}
                          </span>
                        </td>


                        <td>
                          <strong>
                            {stock}
                          </strong>
                        </td>


                        <td>

                          <span
                            className={`stock-badge ${
                              stock === 0
                                ? "out-stock"
                                : stock <= 5
                                ? "low-stock"
                                : "in-stock"
                            }`}
                          >
                            {getStockStatus(
                              stock
                            )}
                          </span>

                        </td>

                      </tr>
                    );

                  }
                )}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="empty-section">
            No variants added to this product.
          </div>

        )}

      </div>

    </div>
  );
}
