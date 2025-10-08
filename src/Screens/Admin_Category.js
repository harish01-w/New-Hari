import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./AdminLayouts";
import { FiEdit, FiTrash, FiRefreshCw } from "react-icons/fi";
import axios from "axios";
import API_BASE_URL from "./apiConfig";
import localforage from "localforage";

const AdminCategory = () => {
  const [categoryName, setCategoryName] = useState("");
  const [editId, setEditId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const navigate = useNavigate();

  localforage.config({
    name: "MyAppStorage",
    storeName: "jwt_tokens",
    description: "JWT token storage",
  });

  const handleUnauthorized = async () => {
    await localforage.removeItem("jwtToken");
    navigate("/login");
  };

  useEffect(() => {
    fetchCategories();
  }, []);

const fetchCategories = async () => {
  try {
    const token = await localforage.getItem("jwtToken");
    if (!token) {
      await handleUnauthorized();
      return;
    }

    // ✅ Removed companyId param — API doesn't need it anymore
    const response = await axios.get(
      `${API_BASE_URL}api/Category/GetCategories`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (response.data.statusCode === 200) {
      setCategories(response.data.data || []);
    } else {
      throw new Error(response.data.statusDesc || "Failed to fetch categories");
    }
  } catch (err) {
    console.error("Error fetching categories:", err);
    setError("Unable to fetch categories");
    setShowErrorPopup(true);
  }
};

  const handleAddCategory = async () => {
  if (!categoryName.trim()) {
    setError("Please enter a category name");
    setShowErrorPopup(true);
    return;
  }

  try {
    const token = await localforage.getItem("jwtToken");
    if (!token) {
      await handleUnauthorized();
      return;
    }

    setIsLoading(true);
    setError(null);

    // Prepare payload as per new API spec
    const payload = {
      CategoryName: categoryName.trim(),
      Description: "-", // or use a state for description if needed later
      ID: editId ? String(editId) : "", // ID must be string; empty for new
    };

    const response = await axios.post(
      `${API_BASE_URL}api/Category/AddOrUpdateCategoryInfo`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // Check success (adjust based on actual API response structure)
    if (response.data.statusCode === 200 || response.data.success) {
      setSuccessMessage(response.data.statusDesc || "Category saved successfully");
      setShowSuccessPopup(true);
      await fetchCategories();
      setCategoryName("");
      setEditId(null);
    } else {
      throw new Error(response.data.statusDesc || "Failed to save category");
    }
  } catch (err) {
    let errorMsg = "Network error occurred";
    if (err.response?.status === 401) {
      await handleUnauthorized();
      return;
    } else if (err.response?.data?.statusDesc) {
      errorMsg = err.response.data.statusDesc;
    } else if (err.response?.data?.message) {
      errorMsg = err.response.data.message;
    } else {
      errorMsg = err.message;
    }
    setError(errorMsg);
    setShowErrorPopup(true);
  } finally {
    setIsLoading(false);
  }
};

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;

    try {
      setIsLoading(true);
      setError(null);
      setSuccessMessage(null);

      const token = await localforage.getItem("jwtToken");
      if (!token) {
        await handleUnauthorized();
        return;
      }

      const response = await axios.post(
        `${API_BASE_URL}api/Crackers/DeleteCategoryById`,
        { id },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.statusCode === 200) {
        setSuccessMessage(response.data.statusDesc || "Category deleted successfully!");
        setShowSuccessPopup(true);
        await fetchCategories();
      } else {
        throw new Error(response.data.statusDesc || "Failed to delete category");
      }
    } catch (err) {
      console.error("Error deleting category:", err);
      let errorMsg = "Failed to delete category.";
      if (err.response?.status === 401) {
        errorMsg = "Session expired. Please login again.";
        await handleUnauthorized();
      } else if (err.response?.data?.statusDesc) {
        errorMsg = err.response.data.statusDesc;
      } else if (err.message) {
        errorMsg = err.message;
      }
      setError(errorMsg);
      setShowErrorPopup(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (category) => {
    setCategoryName(category.categoryName);
    setEditId(category.id);
  };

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
      marginBottom: "24px",
      fontFamily: "'Playfair Display', serif",
      textAlign: "center",
    },
    filterContainer: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      gap: "60px",
      marginBottom: "28px",
      flexWrap: "wrap",
    },
    filterLabel: {
      fontWeight: "600",
      fontSize: "15px",
      whiteSpace: "nowrap",
      color: "#333",
    },
    inputWrapper: {
      position: "relative",
      width: "280px",
    },
    input: {
      width: "100%",
      padding: "8px 16px",
      fontSize: "15px",
      borderRadius: "8px",
      border: "1px solid rgba(212, 175, 55, 0.3)",
      backgroundColor: "rgba(255, 255, 255, 0.9)",
      fontFamily: "'Lora', serif",
      color: "#1a1a1a",
      boxShadow: "inset 0 1px 3px rgba(0,0,0,0.05)",
      transition: "border-color 0.3s, box-shadow 0.3s",
    },
    inputFocus: {
      borderColor: "#D4AF37",
      boxShadow: "0 0 0 3px rgba(212, 175, 55, 0.2)",
    },
    addButton: {
      padding: "8px 16px",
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
    },
    tableContainer: {
      backgroundColor: "rgba(255, 255, 255, 0.85)",
      backdropFilter: "blur(6px)",
      WebkitBackdropFilter: "blur(6px)",
      borderRadius: "12px",
      overflow: "hidden",
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
      border: "1px solid rgba(212, 175, 55, 0.2)",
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
      padding: "8px 5px",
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
    actionButton: {
      width: "32px",
      height: "32px",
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
    noData: {
      textAlign: "center",
      padding: "24px",
      color: "#666",
      fontStyle: "italic",
    },
    refreshButton: {
      position: "absolute",
      right: "24px",
      top: "24px",
      background: "none",
      border: "none",
      cursor: "pointer",
      color: "#D4AF37",
      fontSize: "18px",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      fontFamily: "'Lora', serif",
    },
  };

  // ===== POPUPS =====
  const Overlay = () => (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        zIndex: 999,
      }}
    />
  );

  const ErrorPopup = () => (
    <div
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        backgroundColor: "#fff9f9",
        color: "#c62828",
        padding: "24px",
        borderRadius: "12px",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
        zIndex: 1000,
        minWidth: "320px",
        maxWidth: "90%",
        textAlign: "center",
        border: "1px solid #ffcdd2",
        fontFamily: "'Lora', serif",
      }}
    >
      <div style={{ fontSize: "20px", fontWeight: "700", marginBottom: "12px" }}>
        Error
      </div>
      <div style={{ marginBottom: "20px", lineHeight: 1.5 }}>{error}</div>
      <button
        onClick={() => setShowErrorPopup(false)}
        style={{
          backgroundColor: "#c62828",
          color: "white",
          border: "none",
          padding: "10px 20px",
          borderRadius: "28px",
          cursor: "pointer",
          fontSize: "15px",
          fontWeight: "600",
          fontFamily: "'Montserrat', sans-serif",
        }}
      >
        OK
      </button>
    </div>
  );

  const SuccessPopup = () => (
    <div
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        backgroundColor: "#f8fff8",
        color: "#2e7d32",
        padding: "24px",
        borderRadius: "12px",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
        zIndex: 1000,
        minWidth: "320px",
        maxWidth: "90%",
        textAlign: "center",
        border: "1px solid #c8e6c9",
        fontFamily: "'Lora', serif",
      }}
    >
      <div style={{ fontSize: "20px", fontWeight: "700", marginBottom: "12px" }}>
        Success
      </div>
      <div style={{ marginBottom: "20px", lineHeight: 1.5 }}>{successMessage}</div>
      <button
        onClick={() => setShowSuccessPopup(false)}
        style={{
          backgroundColor: "#2e7d32",
          color: "white",
          border: "none",
          padding: "10px 20px",
          borderRadius: "28px",
          cursor: "pointer",
          fontSize: "15px",
          fontWeight: "600",
          fontFamily: "'Montserrat', sans-serif",
        }}
      >
        OK
      </button>
    </div>
  );

  return (
    <>
      <Layout />

      {showErrorPopup && (
        <>
          <Overlay />
          <ErrorPopup />
        </>
      )}
      {showSuccessPopup && (
        <>
          <Overlay />
          <SuccessPopup />
        </>
      )}

      <div style={styles.container}>
        <h2 style={styles.title}></h2>

        <div style={styles.filterContainer}>
          <div style={{ display: "flex", alignItems: "center", gap: "40px" }}>
            <label style={styles.filterLabel}>Category Name:</label>
            <div style={styles.inputWrapper}>
              <input
                type="text"
                placeholder="Enter category name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                style={styles.input}
                disabled={isLoading}
              />
            </div>
          </div>

          <button
            onClick={handleAddCategory}
            disabled={isLoading}
            style={{
              ...styles.addButton,
              opacity: isLoading ? 0.8 : 1,
              cursor: isLoading ? "not-allowed" : "pointer",
            }}
          >
            {isLoading ? "Processing..." : editId ? "Update Category" : "Add Category"}
          </button>
        </div>

        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>S.No</th>
                <th style={styles.th}>Category No</th>
                <th style={styles.th}>Category Name</th>
                <th style={styles.th}>Created By</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan="5" style={styles.noData}>
                    No categories found
                  </td>
                </tr>
              ) : (
                categories.map((category, index) => (
                  <tr key={category.id}>
                    <td style={styles.td}>{index + 1}</td>
                    <td style={styles.td}>{category.categoryID}</td>
                    <td style={{ ...styles.td, ...styles.tdLeft }}>{category.categoryName}</td>
                    <td style={styles.td}>{category.crT_BY || "-"}</td>
                    <td style={styles.td}>
                      <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                        <button
                          onClick={() => handleEdit(category)}
                          disabled={isLoading}
                          style={{
                            ...styles.actionButton,
                            ...styles.editButton,
                            opacity: isLoading ? 0.6 : 1,
                          }}
                          title="Edit"
                        >
                          <FiEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(category.id)}
                          disabled={isLoading}
                          style={{
                            ...styles.actionButton,
                            ...styles.deleteButton,
                            opacity: isLoading ? 0.6 : 1,
                          }}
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

export default AdminCategory;