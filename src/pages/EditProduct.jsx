import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import "./EditProduct.css";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
  });

  const [categories, setCategories] = useState([]);
  const [variants, setVariants] = useState([]);
  const [inventories, setInventories] = useState([]);

  // ==============================
  // IMAGES
  // ==============================

  const [productImages, setProductImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingInventory, setSavingInventory] = useState(null);
  const [addingVariant, setAddingVariant] = useState(null);
  const [deletingVariant, setDeletingVariant] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ==============================
  // LOAD DATA
  // ==============================

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        productResponse,
        categoryResponse,
        variantResponse,
        inventoryResponse,
        imageResponse,
      ] = await Promise.all([
        api.get(`/products/${id}/`),
        api.get("/categories/"),
        api.get("/product-variants/"),
        api.get("/inventory/"),
        api.get("/product-images/"),
      ]);

      // ==============================
      // PRODUCT
      // ==============================

      setProduct({
        name: productResponse.data.name || "",
        description: productResponse.data.description || "",
        price: productResponse.data.price || "",
        category: productResponse.data.category || "",
      });

      // ==============================
      // CATEGORIES
      // ==============================

      const categoryData =
        categoryResponse.data.results ??
        categoryResponse.data;

      setCategories(categoryData);

      // ==============================
      // VARIANTS
      // ==============================

      const variantData =
        variantResponse.data.results ??
        variantResponse.data;

      const productVariants = variantData.filter(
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

      setInventories(inventoryData);

      // ==============================
      // PRODUCT IMAGES
      // ==============================

      const imageData =
        imageResponse.data.results ??
        imageResponse.data;

      const productImageData = imageData.filter(
        (image) =>
          Number(image.product) === Number(id)
      );

      setProductImages(productImageData);

    } catch (err) {
      console.error(err);

      if (err.response?.status === 401) {
        navigate("/");
        return;
      }

      setError(
        "Failed to load product information."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // PRODUCT CHANGE
  // ==============================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==============================
  // IMAGE URL
  // ==============================

  const getImageUrl = (image) => {
    if (!image?.image) {
      return "";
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
  // SELECT IMAGES
  // ==============================

  const handleImageSelect = (e) => {
    const files = Array.from(
      e.target.files || []
    );

    setSelectedImages(files);
  };

  // ==============================
  // UPLOAD IMAGES
  // ==============================

  const uploadImages = async () => {
    if (selectedImages.length === 0) {
      setError(
        "Please select at least one image."
      );
      return;
    }

    try {
      setUploadingImages(true);
      setError("");
      setMessage("");

      for (const file of selectedImages) {
        const formData = new FormData();

        formData.append(
          "product",
          Number(id)
        );

        formData.append(
          "image",
          file
        );

        await api.post(
          "/product-images/",
          formData
        );
      }

      setMessage(
        "Product image(s) uploaded successfully."
      );

      setSelectedImages([]);

      // Reload images
      const response = await api.get(
        "/product-images/"
      );

      const imageData =
        response.data.results ??
        response.data;

      const productImageData =
        imageData.filter(
          (image) =>
            Number(image.product) ===
            Number(id)
        );

      setProductImages(
        productImageData
      );

      // Clear file input
      const fileInput =
        document.getElementById(
          "product-image-upload"
        );

      if (fileInput) {
        fileInput.value = "";
      }

      setTimeout(() => {
        setMessage("");
      }, 3000);

    } catch (err) {
      console.error(
        "Image upload error:",
        err
      );

      if (err.response?.status === 401) {
        navigate("/");
        return;
      }

      if (err.response?.status === 403) {
        setError(
          "You do not have permission to upload product images."
        );
        return;
      }

      setError(
        err.response?.data?.image?.[0] ||
          err.response?.data?.detail ||
          "Failed to upload product image."
      );
    } finally {
      setUploadingImages(false);
    }
  };

  // ==============================
  // VARIANT CHANGE
  // ==============================

  const handleVariantChange = (
    variantId,
    field,
    value
  ) => {
    setVariants((prev) =>
      prev.map((variant) =>
        variant.id === variantId
          ? {
              ...variant,
              [field]: value,
            }
          : variant
      )
    );
  };

  // ==============================
  // INVENTORY CHANGE
  // ==============================

  const handleInventoryChange = (
    variantId,
    value
  ) => {
    // Only allow non-negative numbers
    if (value !== "" && Number(value) < 0) {
      return;
    }

    setInventories((prev) => {
      const existingInventory = prev.find(
        (inventory) =>
          String(inventory.variant) ===
          String(variantId)
      );

      if (existingInventory) {
        return prev.map((inventory) =>
          inventory.id ===
          existingInventory.id
            ? {
                ...inventory,
                stock_quantity: value,
              }
            : inventory
        );
      }

      return [
        ...prev,
        {
          id: `new-${variantId}`,
          variant: variantId,
          stock_quantity: value,
          isNew: true,
        },
      ];
    });
  };

  // ==============================
  // STOCK DROPDOWN CHANGE
  // ==============================

  const handleStockPresetChange = (
    variantId,
    value
  ) => {
    handleInventoryChange(
      variantId,
      value
    );
  };

  // ==============================
  // ADD NEW VARIANT ROW
  // ==============================

  const addVariantRow = () => {
    const temporaryId =
      `new-${Date.now()}`;

    const newVariant = {
      id: temporaryId,
      product: Number(id),
      size: "",
      colour: "",
      sku: "",
      isNew: true,
    };

    setVariants((prev) => [
      ...prev,
      newVariant,
    ]);

    setInventories((prev) => [
      ...prev,
      {
        id: `inventory-${temporaryId}`,
        variant: temporaryId,
        stock_quantity: 0,
        isNew: true,
      },
    ]);
  };

  // ==============================
  // REMOVE UNSAVED VARIANT
  // ==============================

  const removeNewVariant = (
    variantId
  ) => {
    setVariants((prev) =>
      prev.filter(
        (variant) =>
          variant.id !== variantId
      )
    );

    setInventories((prev) =>
      prev.filter(
        (inventory) =>
          inventory.variant !==
          variantId
      )
    );
  };

  // ==============================
  // DELETE EXISTING VARIANT
  // ==============================

  const deleteVariant = async (
    variant
  ) => {
    const confirmed =
      window.confirm(
        `Are you sure you want to delete variant #${variant.id}?\n\nIts inventory record will also be deleted.`
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingVariant(
        variant.id
      );
      setError("");
      setMessage("");

      await api.delete(
        `/product-variants/${variant.id}/`
      );

      setVariants((prev) =>
        prev.filter(
          (item) =>
            item.id !== variant.id
        )
      );

      setInventories((prev) =>
        prev.filter(
          (inventory) =>
            Number(inventory.variant) !==
            Number(variant.id)
        )
      );

      setMessage(
        `Variant #${variant.id} deleted successfully.`
      );

      setTimeout(() => {
        setMessage("");
      }, 2500);

    } catch (err) {
      console.error(err);

      if (err.response?.status === 401) {
        navigate("/");
        return;
      }

      if (err.response?.status === 403) {
        setError(
          "You do not have permission to delete this variant."
        );
        return;
      }

      setError(
        err.response?.data?.detail ||
          "Failed to delete variant."
      );
    } finally {
      setDeletingVariant(null);
    }
  };

  // ==============================
  // SAVE PRODUCT
  // ==============================

  const saveProduct = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await api.patch(
        `/products/${id}/`,
        {
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category,
        }
      );

      setMessage(
        "Product updated successfully."
      );

      /*
       * Navigate to Products page
       * after successful update.
       */
      setTimeout(() => {
        navigate("/dashboard/products");
      }, 700);

    } catch (err) {
      console.error(err);

      if (err.response?.status === 401) {
        navigate("/");
        return;
      }

      if (err.response?.status === 403) {
        setError(
          "You do not have permission to edit this product."
        );
        return;
      }

      setError(
        "Failed to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // SAVE VARIANT
  // ==============================

  const saveVariant = async (
    variant
  ) => {
    try {
      setError("");
      setMessage("");

      // ==============================
      // CREATE NEW VARIANT
      // ==============================

      if (variant.isNew) {
        if (!variant.size.trim()) {
          setError(
            "Please enter the variant size."
          );
          return;
        }

        if (!variant.colour.trim()) {
          setError(
            "Please enter the variant colour."
          );
          return;
        }

        if (!variant.sku.trim()) {
          setError(
            "Please enter the variant SKU."
          );
          return;
        }

        setAddingVariant(
          variant.id
        );

        const response =
          await api.post(
            "/product-variants/",
            {
              product: Number(id),
              size: variant.size,
              colour: variant.colour,
              sku: variant.sku,
            }
          );

        const createdVariant =
          response.data;

        const temporaryInventory =
          inventories.find(
            (inventory) =>
              String(inventory.variant) ===
              String(variant.id)
          );

        setVariants((prev) =>
          prev.map((item) =>
            item.id === variant.id
              ? createdVariant
              : item
          )
        );

        try {
          const inventoryResponse =
            await api.post(
              "/inventory/",
              {
                variant:
                  createdVariant.id,
                stock_quantity:
                  Number(
                    temporaryInventory?.stock_quantity ??
                      0
                  ),
              }
            );

          setInventories((prev) =>
            prev.map((item) =>
              item.variant ===
              variant.id
                ? inventoryResponse.data
                : item
            )
          );

        } catch (inventoryError) {
          console.error(
            "Inventory creation error:",
            inventoryError
          );

          setError(
            "Variant was created, but inventory could not be created."
          );

          return;
        }

        setMessage(
          `Variant ${createdVariant.id} added successfully.`
        );

        setTimeout(() => {
          setMessage("");
        }, 2500);

        return;
      }

      // ==============================
      // UPDATE EXISTING VARIANT
      // ==============================

      await api.patch(
        `/product-variants/${variant.id}/`,
        {
          size: variant.size,
          colour: variant.colour,
          sku: variant.sku,
        }
      );

      setMessage(
        `Variant ${variant.id} updated successfully.`
      );

      setTimeout(() => {
        setMessage("");
      }, 2500);

    } catch (err) {
      console.error(err);

      if (err.response?.status === 401) {
        navigate("/");
        return;
      }

      if (err.response?.status === 403) {
        setError(
          "You do not have permission to edit this variant."
        );
        return;
      }

      setError(
        err.response?.data?.sku?.[0] ||
          err.response?.data?.product?.[0] ||
          "Failed to save variant."
      );
    } finally {
      setAddingVariant(null);
    }
  };

  // ==============================
  // GET INVENTORY
  // ==============================

  const getInventoryForVariant = (
    variantId
  ) => {
    return inventories.find(
      (inventory) =>
        String(inventory.variant) ===
        String(variantId)
    );
  };

  // ==============================
  // SAVE INVENTORY
  // ==============================

  const saveInventory = async (
    inventory
  ) => {
    try {
      setSavingInventory(
        inventory.id
      );
      setError("");
      setMessage("");

      const stockQuantity = Number(
        inventory.stock_quantity || 0
      );

      if (stockQuantity < 0) {
        setError(
          "Stock quantity cannot be negative."
        );
        return;
      }

      if (inventory.isNew) {
        const response =
          await api.post(
            "/inventory/",
            {
              variant:
                inventory.variant,
              stock_quantity:
                stockQuantity,
            }
          );

        setInventories((prev) =>
          prev.map((item) =>
            item.id === inventory.id
              ? response.data
              : item
          )
        );

        setMessage(
          `Stock for variant ${inventory.variant} created successfully.`
        );

      } else {
        const response =
          await api.patch(
            `/inventory/${inventory.id}/`,
            {
              stock_quantity:
                stockQuantity,
            }
          );

        setInventories((prev) =>
          prev.map((item) =>
            item.id === inventory.id
              ? response.data
              : item
          )
        );

        setMessage(
          `Stock for variant ${inventory.variant} updated successfully.`
        );
      }

      setTimeout(() => {
        setMessage("");
      }, 2500);

    } catch (err) {
      console.error(err);

      if (err.response?.status === 401) {
        navigate("/");
        return;
      }

      if (err.response?.status === 403) {
        setError(
          "You do not have permission to update stock."
        );
        return;
      }

      setError(
        err.response?.data
          ?.stock_quantity?.[0] ||
          err.response?.data
            ?.variant?.[0] ||
          "Failed to update stock quantity."
      );
    } finally {
      setSavingInventory(null);
    }
  };

  // ==============================
  // LOADING
  // ==============================

  if (loading) {
    return (
      <div className="edit-product-page">
        <div className="edit-loading">
          Loading product...
        </div>
      </div>
    );
  }

  // ==============================
  // PAGE
  // ==============================

  return (
    <div className="edit-product-page">

      {/* HEADER */}

      <div className="edit-product-header">

        <div>
          <h1>Edit Product</h1>

          <p>
            Update product information
          </p>
        </div>

        <button
          className="back-product-btn"
          onClick={() =>
            navigate(
              "/dashboard/products"
            )
          }
        >
          ← Back to Products
        </button>

      </div>

      {/* MESSAGES */}

      {error && (
        <div className="edit-error">
          {error}
        </div>
      )}

      {message && (
        <div className="edit-success">
          {message}
        </div>
      )}

      {/* ==============================
          BASIC INFORMATION
      ============================== */}

      <div className="edit-product-card">

        <div className="edit-section-header">

          <h2>
            Basic Information
          </h2>

          <p>
            Update the main details of
            this product.
          </p>

        </div>

        <form onSubmit={saveProduct}>

          <div className="edit-form-group">

            <label>
              Product Name
            </label>

            <input
              type="text"
              name="name"
              value={product.name}
              onChange={handleChange}
            />

          </div>

          <div className="edit-form-group">

            <label>
              Description
            </label>

            <textarea
              name="description"
              value={
                product.description
              }
              onChange={handleChange}
              rows="6"
            />

          </div>

          <div className="edit-form-group">

            <label>
              Price
            </label>

            <input
              type="number"
              name="price"
              value={product.price}
              onChange={handleChange}
              min="0"
              step="0.01"
            />

          </div>

          <div className="edit-form-group">

            <label>
              Category
            </label>

            <select
              name="category"
              value={
                product.category
              }
              onChange={handleChange}
            >

              <option value="">
                Select category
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

          <div className="edit-actions">

            <button
              type="button"
              className="cancel-btn"
              onClick={() =>
                navigate(
                  "/dashboard/products"
                )
              }
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>

          </div>

        </form>

      </div>

      {/* ==============================
          PRODUCT IMAGES
      ============================== */}

      <div className="edit-product-card images-card">

        <div className="edit-section-header">

          <h2>
            Product Images
          </h2>

          <p>
            Add images that will be
            displayed for this product.
          </p>

        </div>

        {/* CURRENT IMAGES */}

        {productImages.length > 0 ? (

          <div className="current-images-section">

            <h3>
              Current Images
            </h3>

            <div className="current-images-grid">

              {productImages.map(
                (image) => (

                  <div
                    className="current-image-card"
                    key={image.id}
                  >

                    <img
                      src={getImageUrl(image)}
                      alt={
                        product.name
                      }
                    />

                  </div>

                )
              )}

            </div>

          </div>

        ) : (

          <div className="no-images">
            No images have been added
            to this product yet.
          </div>

        )}

        {/* UPLOAD AREA */}

        <div className="image-upload-area">

          <label
            htmlFor="product-image-upload"
            className="image-upload-box"
          >

            <div className="upload-icon">
              +
            </div>

            <strong>
              Choose Product Images
            </strong>

            <span>
              PNG, JPG, JPEG or WEBP
            </span>

            <span>
              You can select multiple
              images
            </span>

          </label>

          <input
            id="product-image-upload"
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            multiple
            onChange={
              handleImageSelect
            }
            hidden
          />

        </div>

        {/* SELECTED FILES */}

        {selectedImages.length >
          0 && (

          <div className="selected-images-section">

            <h3>
              Selected Images
            </h3>

            <div className="selected-files">

              {selectedImages.map(
                (file, index) => (

                  <div
                    className="selected-file"
                    key={`${file.name}-${index}`}
                  >
                    <span>
                      {file.name}
                    </span>

                    <small>
                      {(
                        file.size /
                        1024
                      ).toFixed(1)}
                      {" KB"}
                    </small>
                  </div>

                )
              )}

            </div>

            <button
              type="button"
              className="upload-images-btn"
              onClick={
                uploadImages
              }
              disabled={
                uploadingImages
              }
            >
              {uploadingImages
                ? "Uploading..."
                : "Upload Images"}
            </button>

          </div>

        )}

      </div>

      {/* ==============================
          VARIANTS + INVENTORY
      ============================== */}

      <div className="edit-product-card variants-card">

        <div className="edit-section-header">

          <div className="variants-title-row">

            <div>

              <h2>
                Product Variants & Stock
              </h2>

              <p>
                Manage size, colour, SKU
                and stock for this
                product.
              </p>

            </div>

            <button
              type="button"
              className="add-variant-btn"
              onClick={
                addVariantRow
              }
            >
              + Add Variant
            </button>

          </div>

        </div>

        {variants.length === 0 ? (

          <div className="no-variants">
            No variants available for
            this product.
          </div>

        ) : (

          <div className="variants-table-wrapper">

            <table className="edit-variants-table">

              <thead>

                <tr>
                  <th>ID</th>
                  <th>Size</th>
                  <th>Colour</th>
                  <th>SKU</th>
                  <th>Stock</th>
                  <th>Action</th>
                  <th>Stock Action</th>
                </tr>

              </thead>

              <tbody>

                {variants.map(
                  (variant) => {

                    const inventory =
                      getInventoryForVariant(
                        variant.id
                      );

                    const stockValue =
                      inventory
                        ?.stock_quantity ??
                      0;

                    const inventoryToSave =
                      inventory || {
                        id: `new-${variant.id}`,
                        variant:
                          variant.id,
                        stock_quantity: 0,
                        isNew: true,
                      };

                    return (

                      <tr
                        key={
                          variant.id
                        }
                      >

                        {/* ID */}

                        <td>

                          {variant.isNew ? (

                            <span className="new-variant-label">
                              NEW
                            </span>

                          ) : (

                            `#${variant.id}`

                          )}

                        </td>

                        {/* SIZE */}

                        <td>

                          <input
                            type="text"
                            placeholder="Example: 256GB"
                            value={
                              variant.size ||
                              ""
                            }
                            onChange={(e) =>
                              handleVariantChange(
                                variant.id,
                                "size",
                                e.target.value
                              )
                            }
                          />

                        </td>

                        {/* COLOUR */}

                        <td>

                          <input
                            type="text"
                            placeholder="Example: BLACK"
                            value={
                              variant.colour ||
                              ""
                            }
                            onChange={(e) =>
                              handleVariantChange(
                                variant.id,
                                "colour",
                                e.target.value
                              )
                            }
                          />

                        </td>

                        {/* SKU */}

                        <td>

                          <input
                            type="text"
                            placeholder="Example: SG-256-BLK"
                            value={
                              variant.sku ||
                              ""
                            }
                            onChange={(e) =>
                              handleVariantChange(
                                variant.id,
                                "sku",
                                e.target.value
                              )
                            }
                          />

                        </td>

                        {/* ==============================
                            STOCK
                        ============================== */}
                        {/* STOCK */}

<td>

  <input
    type="number"
    min="0"
    value={stockValue}
    onChange={(e) =>
      handleInventoryChange(
        variant.id,
        e.target.value
      )
    }
    className="stock-input"
    placeholder="Enter stock"
  />

</td>

                        {/* ==============================
                            VARIANT ACTION
                        ============================== */}

                        <td>

                          {variant.isNew ? (

                            <div className="new-variant-actions">

                              <button
                                type="button"
                                className="add-variant-save-btn"
                                disabled={
                                  addingVariant ===
                                  variant.id
                                }
                                onClick={() =>
                                  saveVariant(
                                    variant
                                  )
                                }
                              >
                                {addingVariant ===
                                variant.id
                                  ? "Adding..."
                                  : "Add Variant"}
                              </button>

                              <button
                                type="button"
                                className="remove-variant-btn"
                                onClick={() =>
                                  removeNewVariant(
                                    variant.id
                                  )
                                }
                              >
                                Cancel
                              </button>

                            </div>

                          ) : (

                            <div className="variant-actions">

                              <button
                                type="button"
                                className="variant-save-btn"
                                onClick={() =>
                                  saveVariant(
                                    variant
                                  )
                                }
                              >
                                Save
                              </button>

                              <button
                                type="button"
                                className="variant-delete-btn"
                                disabled={
                                  deletingVariant ===
                                  variant.id
                                }
                                onClick={() =>
                                  deleteVariant(
                                    variant
                                  )
                                }
                              >
                                {deletingVariant ===
                                variant.id
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>

                            </div>

                          )}

                        </td>

                        {/* ==============================
                            STOCK ACTION
                        ============================== */}

                        <td>

                          {variant.isNew ? (

                            <span className="new-stock-note">
                              Added with variant
                            </span>

                          ) : (

                            <button
                              type="button"
                              className="inventory-save-btn"
                              disabled={
                                savingInventory ===
                                inventoryToSave.id
                              }
                              onClick={() =>
                                saveInventory(
                                  inventoryToSave
                                )
                              }
                            >
                              {savingInventory ===
                              inventoryToSave.id
                                ? "Saving..."
                                : "Save Stock"}
                            </button>

                          )}

                        </td>

                      </tr>

                    );
                  }
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}