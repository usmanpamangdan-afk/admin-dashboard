import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import "./AddProduct.css";

export default function AddProduct() {
  const navigate = useNavigate();

  // ==============================
  // PRODUCT DATA
  // ==============================

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
  });

  // ==============================
  // CATEGORIES
  // ==============================

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // ==============================
  // IMAGES
  // ==============================

  const [images, setImages] = useState([]);

  // ==============================
  // PRODUCT VARIANTS
  // ==============================

  const [variants, setVariants] = useState([
    {
      colour: "",
      size: "",
      sku: "",
      stock: "",
    },
  ]);

  // ==============================
  // STATUS
  // ==============================

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==============================
  // LOAD CATEGORIES
  // ==============================

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories/");

        const data = response.data;

        setCategories(data.results ?? data);
      } catch (error) {
        console.error("Categories error:", error);

        if (error.response?.status === 401) {
          sessionStorage.removeItem("admin_access");
          sessionStorage.removeItem("admin_refresh");

          navigate("/");
          return;
        }

        setError("Failed to load categories.");
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, [navigate]);

  // ==============================
  // BASIC FORM CHANGE
  // ==============================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ==============================
  // IMAGE SELECTION
  // ==============================

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    setImages((previousImages) => [
      ...previousImages,
      ...selectedFiles,
    ]);

    // Allow selecting the same file again
    e.target.value = "";
  };

  // ==============================
  // REMOVE IMAGE
  // ==============================

  const removeImage = (index) => {
    setImages((previousImages) =>
      previousImages.filter(
        (_, imageIndex) => imageIndex !== index
      )
    );
  };

  // ==============================
  // VARIANT CHANGE
  // ==============================

  const handleVariantChange = (
    index,
    field,
    value
  ) => {
    setVariants((previousVariants) =>
      previousVariants.map((variant, variantIndex) =>
        variantIndex === index
          ? {
              ...variant,
              [field]: value,
            }
          : variant
      )
    );
  };

  // ==============================
  // ADD VARIANT
  // ==============================

  const addVariant = () => {
    setVariants((previousVariants) => [
      ...previousVariants,
      {
        colour: "",
        size: "",
        sku: "",
        stock: "",
      },
    ]);
  };

  // ==============================
  // REMOVE VARIANT
  // ==============================

  const removeVariant = (index) => {
    if (variants.length === 1) {
      return;
    }

    setVariants((previousVariants) =>
      previousVariants.filter(
        (_, variantIndex) => variantIndex !== index
      )
    );
  };

  // ==============================
  // CREATE PRODUCT
  // ==============================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      // ==============================
      // VALIDATE VARIANTS
      // ==============================

      for (const variant of variants) {
        if (
          !variant.colour.trim() ||
          !variant.size.trim() ||
          !variant.sku.trim() ||
          variant.stock === ""
        ) {
          setError(
            "Please complete all variant fields."
          );

          setSaving(false);
          return;
        }
      }

      // ==============================
      // STEP 1
      // CREATE PRODUCT
      // ==============================

      const productResponse = await api.post(
        "/products/",
        {
          name: formData.name,
          description: formData.description,
          price: formData.price,
          category: formData.category,
        }
      );

      const productId = productResponse.data.id;

      // ==============================
      // STEP 2
      // UPLOAD IMAGES
      // ==============================

      for (const image of images) {
        const imageFormData = new FormData();

        imageFormData.append(
          "product",
          productId
        );

        imageFormData.append(
          "image",
          image
        );

        await api.post(
          "/product-images/",
          imageFormData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      // ==============================
      // STEP 3
      // CREATE VARIANTS
      // ==============================

      for (const variant of variants) {
        const variantResponse =
          await api.post(
            "/product-variants/",
            {
              product: productId,
              colour: variant.colour,
              size: variant.size,
              sku: variant.sku,
            }
          );

        const variantId =
          variantResponse.data.id;

        // ==============================
        // STEP 4
        // CREATE INVENTORY
        // ==============================

        await api.post(
          "/inventory/",
          {
            variant: variantId,
            stock_quantity: Number(
              variant.stock
            ),
          }
        );
      }

      setSuccess(
        "Product, images and variants added successfully."
      );

      // ==============================
      // GO BACK TO PRODUCTS
      // ==============================

      setTimeout(() => {
        navigate("/products");
      }, 1200);

    } catch (error) {
      console.error(
        "Add product error:",
        error
      );

      if (error.response?.status === 401) {
        sessionStorage.removeItem(
          "admin_access"
        );

        sessionStorage.removeItem(
          "admin_refresh"
        );

        navigate("/");
        return;
      }

      if (error.response?.status === 403) {
        setError(
          "You are not authorized to add products."
        );
      } else {
        setError(
          error.response?.data?.detail ||
          "Failed to add product."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // UI
  // ==============================

  return (
    <div className="add-product-page">

      {/* ==============================
          HEADER
      ============================== */}

      <div className="add-product-header">

        <div>
          <h1>Add Product</h1>

          <p>
            Create a new product for your store
          </p>
        </div>

        <button
          type="button"
          className="back-button"
          onClick={() =>
            navigate("/products")
          }
        >
          ← Back to Products
        </button>

      </div>


      {/* ==============================
          FORM CARD
      ============================== */}

      <div className="add-product-card">

        <form onSubmit={handleSubmit}>

          {/* ==============================
              BASIC INFORMATION
          ============================== */}

          <div className="section-title">
            <h2>Basic Information</h2>
            <p>
              Enter the main details of your product.
            </p>
          </div>


          {/* PRODUCT NAME */}

          <div className="form-group">

            <label>Product Name</label>

            <input
              type="text"
              name="name"
              placeholder="Enter product name"
              value={formData.name}
              onChange={handleChange}
              required
            />

          </div>


          {/* DESCRIPTION */}

          <div className="form-group">

            <label>Description</label>

            <textarea
              name="description"
              placeholder="Enter product description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
            />

          </div>


          {/* PRICE */}

          <div className="form-group">

            <label>Price</label>

            <input
              type="number"
              name="price"
              placeholder="Enter product price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />

          </div>


          {/* CATEGORY */}

          <div className="form-group">

            <label>Category</label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              disabled={loadingCategories}
            >

              <option value="">
                {loadingCategories
                  ? "Loading categories..."
                  : "Select a category"}
              </option>

              {categories.map(
                (category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                )
              )}

            </select>

          </div>


          {/* ==============================
              PRODUCT IMAGES
          ============================== */}

          <div className="product-section">

            <div className="section-title">

              <h2>Product Images</h2>

              <p>
                Add multiple images for this product.
              </p>

            </div>


            <div className="image-upload-area">

              <label
                htmlFor="product-images"
                className="image-upload-button"
              >
                + Add Images
              </label>

              <input
                id="product-images"
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                hidden
              />

            </div>


            {/* IMAGE PREVIEWS */}

            {images.length > 0 && (

              <div className="image-preview-container">

                {images.map(
                  (image, index) => (

                    <div
                      className="image-preview"
                      key={`${image.name}-${index}`}
                    >

                      <img
                        src={URL.createObjectURL(
                          image
                        )}
                        alt={`Product ${index + 1}`}
                      />

                      <button
                        type="button"
                        className="remove-image-button"
                        onClick={() =>
                          removeImage(index)
                        }
                      >
                        ×
                      </button>

                      <span>
                        Image {index + 1}
                      </span>

                    </div>

                  )
                )}

              </div>

            )}

          </div>


          {/* ==============================
              PRODUCT VARIANTS
          ============================== */}

          <div className="product-section">

            <div className="section-title variant-title">

              <div>
                <h2>Product Variants</h2>

                <p>
                  Add different colours, sizes,
                  SKUs and stock quantities.
                </p>
              </div>

              <button
                type="button"
                className="add-variant-button"
                onClick={addVariant}
              >
                + Add Variant
              </button>

            </div>


            {/* VARIANT TABLE */}

            <div className="variant-table-wrapper">

              <table className="variant-table">

                <thead>

                  <tr>
                    <th>Colour</th>
                    <th>Size</th>
                    <th>SKU</th>
                    <th>Stock</th>
                    <th>Action</th>
                  </tr>

                </thead>

                <tbody>

                  {variants.map(
                    (variant, index) => (

                      <tr key={index}>

                        <td>

                          <input
                            type="text"
                            placeholder="Black"
                            value={
                              variant.colour
                            }
                            onChange={(e) =>
                              handleVariantChange(
                                index,
                                "colour",
                                e.target.value
                              )
                            }
                            required
                          />

                        </td>


                        <td>

                          <input
                            type="text"
                            placeholder="M"
                            value={
                              variant.size
                            }
                            onChange={(e) =>
                              handleVariantChange(
                                index,
                                "size",
                                e.target.value
                              )
                            }
                            required
                          />

                        </td>


                        <td>

                          <input
                            type="text"
                            placeholder="PROD-BLK-M"
                            value={
                              variant.sku
                            }
                            onChange={(e) =>
                              handleVariantChange(
                                index,
                                "sku",
                                e.target.value
                              )
                            }
                            required
                          />

                        </td>


                        <td>

                          <input
                            type="number"
                            placeholder="10"
                            min="0"
                            value={
                              variant.stock
                            }
                            onChange={(e) =>
                              handleVariantChange(
                                index,
                                "stock",
                                e.target.value
                              )
                            }
                            required
                          />

                        </td>


                        <td>

                          <button
                            type="button"
                            className="remove-variant-button"
                            onClick={() =>
                              removeVariant(index)
                            }
                            disabled={
                              variants.length === 1
                            }
                          >
                            Remove
                          </button>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          </div>


          {/* ==============================
              MESSAGES
          ============================== */}

          {error && (
            <p className="form-error">
              {error}
            </p>
          )}

          {success && (
            <p className="form-success">
              {success}
            </p>
          )}


          {/* ==============================
              SUBMIT
          ============================== */}

          <div className="form-actions">

            <button
              type="submit"
              className="save-product-button"
              disabled={saving}
            >
              {saving
                ? "Creating Product..."
                : "Create Product"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}