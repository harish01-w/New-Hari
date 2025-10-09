import React, { useState, useEffect } from "react";
import Layout from "./AdminLayouts";
import { FiEdit, FiTrash } from "react-icons/fi";
import axios from "axios";
import localforage from "localforage";
import API_BASE_URL from "./apiConfig";

const AdminProduct = () => {
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [discount, setDiscount] = useState("");
  const [image, setImage] = useState("");
  const [expiryDate, setExpiryDate] = useState("");

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");

  const [products, setProducts] = useState([]);
  const [editId, setEditId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = await localforage.getItem("jwtToken");
        if (!token) throw new Error("No token");

        const response = await axios.get(`${API_BASE_URL}api/Category/GetCategories`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const categoriesData = (response.data?.data || [])
          .map(cat => ({
            id: cat.id || cat.categoryId,
            name: cat.name || cat.categoryName,
          }))
          .filter(cat => cat.id && cat.name);

        setCategories(categoriesData);
      } catch (err) {
        setError("Failed to load categories");
      }
    };
    fetchCategories();
  }, []);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const token = await localforage.getItem("jwtToken");
        if (!token) throw new Error("No token");

        const response = await axios.get(`${API_BASE_URL}api/Category/GetProducts`, {
          headers: { Authorization: `Bearer ${token}` },
         
        });

       setProducts(response.data?.data || []);
      } catch (err) {
        setError("Failed to load products");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleAddProduct = async () => {
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      const token = await localforage.getItem("jwtToken");
      if (!token) throw new Error("No token");

      const formData = new FormData();
      formData.append("CategoryID", selectedCategory);
      formData.append("ProdName", productName.trim());
      formData.append("Price", parseFloat(productPrice));
      formData.append("DiscountPrice", parseFloat(discount) || 0);
      
      // Only pass ID when editing, for new product don't include it or pass 0
      if (editId) {
        formData.append("ID", editId);
      } else {
        formData.append("ID", 0); // Pass 0 for new products
      }

      if (image && typeof image !== "string") {
        formData.append("ImageFile", image);
      }
      if (typeof image === "string" && image.trim() !== "") {
        formData.append("ImageFile", image.trim());
      }

      const response = await axios.post(`${API_BASE_URL}api/Category/AddOrUpdateProductInfo`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // Check API response for success message
      if (response.data && response.data.statusCode === 200) {
        // Refresh products list
        const productsResponse = await axios.get(`${API_BASE_URL}api/Category/GetProducts`, {
    
          headers: { Authorization: `Bearer ${token}` },
        });

        setProducts(productsResponse.data?.result || []);
        resetForm();
        
        // Use success message from API response
        const successMessage = response.data.statusDesc || `Product ${editId ? "updated" : "added"} successfully!`;
        alert(successMessage);
      } else {
        throw new Error(response.data?.statusDesc );
      }
    } catch (error) {
      if (error.response?.status === 401) {
        alert("Session expired. Please log in again.");
        window.location.href = "/login";
      } else {
        alert(error.response?.data?.statusDesc || "Failed to save product.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const validateForm = () => {
    if (!productName.trim()) {
      alert("Please enter a product name.");
      return false;
    }
    if (!selectedCategory) {
      alert("Please select a category.");
      return false;
    }
    if (!productPrice || isNaN(productPrice) || parseFloat(productPrice) <= 0) {
      alert("Please enter a valid price.");
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setProductName("");
    setProductPrice("");
    setDiscount("");
    setImage("");
    setExpiryDate("");
    setEditId(null);
    setSelectedCategory("");
    setPreviewUrl("");
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = "";
  };

  const handleEdit = async (id) => {
    try {
      setIsLoading(true);
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        alert("Session expired.");
        window.location.href = "/login";
        return;
      }

      const response = await axios.get(`${API_BASE_URL}api/Crackers/GetProductById`, {
        params: { productId: id },
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.statusCode === 200 && response.data.data) {
        const product = response.data.data;
        setProductName(product.prodName || "");
        setProductPrice(product.prodPrice || "");
        setDiscount(product.discountPercentage || "");
        const img = product.prodImage?.trim() || "";
        setImage(img);
        setPreviewUrl(img);
        setExpiryDate(product.expiryDate ? product.expiryDate.split("T")[0] : "");
        setSelectedCategory(product.categoryId?.toString() || "");
        setEditId(id);
      }
    } catch (error) {
      alert("Failed to load product.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) {
      alert("Image must be smaller than 300KB");
      return;
    }
    setImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        alert("Not authenticated.");
        window.location.href = "/login";
        return;
      }

      const deleteResponse = await axios.post(
        `${API_BASE_URL}api/Crackers/DeleteProduct`,
        { productId: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (deleteResponse.data.statusCode === 200) {
        setProducts(prev => prev.filter(p => p.id !== id));
        alert("Product deleted successfully!");
      } else {
        throw new Error(deleteResponse.data.statusDesc);
      }
    } catch (error) {
      alert(error.response?.data?.statusDesc || "Failed to delete product.");
    }
  };

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  // ===== HARI SILK STYLES =====
  const styles = {
    container: {
      padding: "10px",
      fontFamily: "'Lora', serif",
      color: "#1a1a1a",
      maxWidth: "100%",
    },
    title: {
      fontSize: "24px",
      fontWeight: "700",
      color: "#1a1a1a",
      marginBottom: "10px",
      fontFamily: "'Playfair Display', serif",
      textAlign: "center",
    },
    formContainer: {
      backgroundColor: "rgba(255, 255, 255, 0.85)",
      backdropFilter: "blur(6px)",
      WebkitBackdropFilter: "blur(6px)",
      borderRadius: "12px",
      padding: "20px",
      marginBottom: "30px",
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
      border: "1px solid rgba(212, 175, 55, 0.2)",
    },
    filterRow: {
      display: "flex",
      flexWrap: "wrap",
      gap: "15px",
      alignItems: "flex-end",
    },
    filterGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      flex: "1 1 180px",
      minWidth: "150px",
    },
    filterLabel: {
      fontWeight: "600",
      fontSize: "14px",
      color: "#333",
      fontFamily: "'Lora', serif",
    },
    input: {
      width: "100%",
      padding: "10px 12px",
      fontSize: "14px",
      borderRadius: "8px",
      border: "1px solid rgba(212, 175, 55, 0.3)",
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      fontFamily: "'Lora', serif",
      color: "#1a1a1a",
      boxSizing: "border-box",
    },
    dropdown: {
      position: "relative",
      width: "100%",
    },
    dropdownToggle: {
      width: "100%",
      padding: "10px 12px",
      fontSize: "14px",
      borderRadius: "8px",
      border: "1px solid rgba(212, 175, 55, 0.3)",
      backgroundColor: "white",
      cursor: "pointer",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      fontFamily: "'Lora', serif",
    },
    dropdownMenu: {
      position: "absolute",
      top: "100%",
      left: 0,
      right: 0,
      maxHeight: "200px",
      overflowY: "auto",
      backgroundColor: "white",
      border: "1px solid rgba(212, 175, 55, 0.3)",
      borderRadius: "8px",
      marginTop: "4px",
      zIndex: 1000,
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    },
    dropdownSearch: {
      width: "100%",
      padding: "8px 12px",
      fontSize: "13px",
      border: "none",
      borderBottom: "1px solid #eee",
      outline: "none",
      fontFamily: "'Lora', serif",
    },
    dropdownItem: {
      padding: "10px 12px",
      cursor: "pointer",
      fontSize: "14px",
      fontFamily: "'Lora', serif",
    },
    addButtonContainer: {
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "flex-end",
      flex: "1 1 150px",
      minWidth: "150px",
    },
    addButton: {
      padding: "12px 24px",
      backgroundColor: "#D4AF37",
      color: "#000",
      border: "none",
      borderRadius: "28px",
      fontSize: "15px",
      fontWeight: "700",
      fontFamily: "'Montserrat', sans-serif",
      cursor: "pointer",
      transition: "all 0.3s ease",
      boxShadow: "0 4px 12px rgba(212, 175, 55, 0.3)",
      minWidth: "140px",
      whiteSpace: "nowrap",
    },
    fileInputDisplay: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      width: "100%",
    },
    browseButton: {
      padding: "8px 16px",
      backgroundColor: "#f5f5f5",
      border: "1px solid #ddd",
      borderRadius: "6px",
      cursor: "pointer",
      fontSize: "14px",
      color: "#333",
      fontFamily: "'Lora', serif",
    },
    removeImage: {
      fontSize: "18px",
      color: "#c62828",
      fontWeight: "bold",
      cursor: "pointer",
    },
     tableContainer: {
  backgroundColor: "rgba(255, 255, 255, 0.85)",
  backdropFilter: "blur(6px)",
  WebkitBackdropFilter: "blur(6px)",
  borderRadius: "12px",
  overflow: "hidden",
  boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
  border: "1px solid rgba(212, 175, 55, 0.2)",
  maxHeight: "500px", // 👈 SET MAX HEIGHT HERE
  overflowY: "auto",  // 👈 ENABLE VERTICAL SCROLL
},
    table: {
      width: "100%",
      borderCollapse: "collapse",
      fontFamily: "'Lora', serif",
    },
    th: {
      backgroundColor: "#D4AF37",
      color: "#000",
      textAlign: "center",
      fontSize: "15px",
      fontWeight: "700",
      padding: "14px 12px",
      fontFamily: "'Playfair Display', serif",
    },
    td: {
      padding: "12px",
      textAlign: "center",
      fontSize: "14px",
      border: "1px solid rgba(212, 175, 55, 0.15)",
      backgroundColor: "#fff",
    },
    tdLeft: {
      textAlign: "left",
      paddingLeft: "20px",
    },
    productImage: {
      width: "40px",
      height: "40px",
      objectFit: "cover",
      borderRadius: "6px",
      border: "1px solid #eee",
    },
    actionButton: {
      width: "34px",
      height: "34px",
      borderRadius: "50%",
      border: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      transition: "all 0.2s ease",
      fontSize: "16px",
    },
    editButton: {
      backgroundColor: "#e0e0e0",
      color: "#333",
    },
    deleteButton: {
      backgroundColor: "#ffcdd2",
      color: "#c62828",
    },
    noDataRow: {
      textAlign: "center",
      padding: "24px",
      color: "#666",
      fontStyle: "italic",
      fontSize: "15px",
    },
  };

  return (
    <>
      <Layout />

      <div style={styles.container}>
        <h2 style={styles.title}>Product Management</h2>

        {/* Form - ALL IN ONE ROW */}
        <div style={styles.formContainer}>
          <div style={styles.filterRow}>
            {/* Category */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Category</label>
              <div style={styles.dropdown}>
                <div
                  style={styles.dropdownToggle}
                  onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                >
                  <span>
                    {selectedCategory
                      ? categories.find(c => c.id.toString() === selectedCategory)?.name || "Select Category"
                      : "Select Category"}
                  </span>
                  <span>▼</span>
                </div>

                {isCategoryOpen && (
                  <div style={styles.dropdownMenu}>
                    <input
                      type="text"
                      placeholder="Search categories..."
                      style={styles.dropdownSearch}
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                    />
                    <div>
                      {filteredCategories.length === 0 ? (
                        <div style={{ padding: "12px", color: "#999", textAlign: "center" }}>
                          No categories found
                        </div>
                      ) : (
                        filteredCategories.map((cat) => (
                          <div
                            key={cat.id}
                            style={{
                              ...styles.dropdownItem,
                              backgroundColor:
                                selectedCategory === cat.id.toString()
                                  ? "#fdf6e3"
                                  : "white",
                            }}
                            onClick={() => {
                              setSelectedCategory(cat.id.toString());
                              setIsCategoryOpen(false);
                              setCategorySearch("");
                            }}
                          >
                            {cat.name}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Product Name */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Product Name</label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                style={styles.input}
                placeholder="Enter product name"
              />
            </div>

            {/* Price */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Price</label>
              <input
                type="number"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
                style={styles.input}
                placeholder="Enter the price"
              />
            </div>

            {/* Discount */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Discount (%)</label>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                style={styles.input}
                placeholder="Enter discount percentage"
              />
            </div>

            {/* Image */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Image</label>
              <div style={styles.fileInputDisplay}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: "none" }}
                  id="file-input"
                />
                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt="Preview"
                      style={{ width: "40px", height: "40px", objectFit: "cover", borderRadius: "4px" }}
                    />
                    <span
                      onClick={() => {
                        setImage("");
                        setPreviewUrl("");
                        document.getElementById("file-input").value = "";
                      }}
                      style={styles.removeImage}
                      title="Remove image"
                    >
                      ×
                    </span>
                  </>
                ) : (
                  <label htmlFor="file-input" style={styles.browseButton}>
                    Choose Image
                  </label>
                )}
              </div>
            </div>

            {/* Add Product Button - Aligned to right end */}
            <div style={styles.addButtonContainer}>
              <button
                onClick={handleAddProduct}
                disabled={isSubmitting}
                style={{
                  ...styles.addButton,
                  opacity: isSubmitting ? 0.8 : 1,
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                }}
              >
                {isSubmitting ? "Processing..." : editId ? "Update Product" : "Add Product"}
              </button>
            </div>
          </div>
        </div>

        {/* Products Table */}
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>S.No</th>
                <th style={styles.th}>Product No</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Product Name</th>
                <th style={styles.th}>Price (₹)</th>
                <th style={styles.th}>Discount (%)</th>
                <th style={styles.th}>Image</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={styles.noDataRow}>
                    Loading products...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="8" style={styles.noDataRow}>
                    {error}
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="8" style={styles.noDataRow}>
                    No products found
                  </td>
                </tr>
              ) : (
              products.map((product, index) => (
  <tr key={product.id}>
    <td style={styles.td}>{index + 1}</td>
    <td style={styles.td}>{product.id}</td>
    <td style={{ ...styles.td, ...styles.tdLeft }}>
      {categories.find(c => c.id === product.categoryID)?.name || '—'}
    </td>
    <td style={{ ...styles.td, ...styles.tdLeft }}>{product.prodName}</td>
    <td style={styles.td}>{parseFloat(product.price).toFixed(2)}</td>
    <td style={styles.td}>
      {product.discountPrice ? 
        (((product.price - product.discountPrice) / product.price) * 100).toFixed(1) 
        : "0"}%
    </td>
    <td style={styles.td}>
      {product.imagePath?.trim() ? (
        <img
          src={
            product.imagePath.startsWith("http")
              ? product.imagePath
              : `${API_BASE_URL}${product.imagePath}`
          }
          alt="Product"
          style={styles.productImage}
        />
      ) : (
        <span style={{ color: "#999" }}>—</span>
      )}
    </td>
    <td style={styles.td}>
      <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
        <button
          onClick={() => handleEdit(product.id)}
          style={{ ...styles.actionButton, ...styles.editButton }}
          title="Edit"
        >
          <FiEdit />
        </button>
        <button
          onClick={() => handleDelete(product.id)}
          style={{ ...styles.actionButton, ...styles.deleteButton }}
          title="Delete"
        >
          <FiTrash />
        </button>
      </div>
    </td>
  </tr>
))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default AdminProduct;