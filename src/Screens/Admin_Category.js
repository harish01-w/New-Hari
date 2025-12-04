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
      alert("Unable to fetch categories");
    }
  };

  const handleAddCategory = async () => {
    if (!categoryName.trim()) {
      alert("Please enter a category name");
      return;
    }

    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        await handleUnauthorized();
        return;
      }

      setIsLoading(true);

      const payload = {
        CategoryName: categoryName.trim(),
        ID: editId ? String(editId) : 0,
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

      if (response.data.statusCode === 200 || response.data.success) {
        const successMsg = response.data.statusDesc || 
          `Category ${editId ? "updated" : "added"} successfully!`;
        alert(successMsg); // ✅ Using native alert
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
      alert(errorMsg); // ✅ Using native alert
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    // ✅ Using native confirm dialog
    const isConfirmed = window.confirm("Are you sure you want to delete this category?");
    if (!isConfirmed) return;

    try {
      setIsLoading(true);

      const token = await localforage.getItem("jwtToken");
      if (!token) {
        await handleUnauthorized();
        return;
      }

      const response = await axios.post(
        `${API_BASE_URL}api/Category/DeleteCategory`,
        null,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: { id },
        }
      );

      if (response.data.statusCode === 200) {
        const successMsg = response.data.statusDesc || "Category deleted successfully!";
        alert(successMsg); // ✅ Using native alert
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
      alert(errorMsg); // ✅ Using native alert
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
      maxHeight: "500px",
      overflowY: "auto",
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
      padding: "10px",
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
      width: "23px",
      height: "23px",
      borderRadius: "50%",
      border: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      transition: "all 0.2s ease",
      fontSize: "20px",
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

  return (
    <>
      <Layout />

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
          <table style={{ ...styles.table, width: "100%", tableLayout: "fixed" }}>
            <thead>
              <tr>
                <th style={styles.th}>S.No</th>
                <th style={styles.th}>Category No</th>
                <th style={styles.th}>Category Name</th>
                {/* <th style={styles.th}>Created By</th> */}
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
          </table>

          <div style={{ 
            maxHeight: "450px",
            overflowY: "auto" 
          }}>
            <table style={{ ...styles.table, width: "100%", tableLayout: "fixed" }}>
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
                      {/* <td style={styles.td}>{category.crT_BY || "-"}</td> */}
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
      </div>
    </>
  );
};

export default AdminCategory;