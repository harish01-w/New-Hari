import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./AdminLayouts";
import { FiEdit, FiTrash, FiRefreshCw, FiPlus } from "react-icons/fi";
import axios from "axios";
import API_BASE_URL from "./apiConfig";
import localforage from "localforage";

const AdminCategory = () => {
  const [categoryName, setCategoryName] = useState("");
  const [subCategoryNames, setSubCategoryNames] = useState([""]);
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

      // Filter out empty subcategory names
      const validSubCategories = subCategoryNames
        .map(name => name.trim())
        .filter(name => name !== "");

      const payload = {
        CategoryName: categoryName.trim(),
        // Only send SubCategoryNames if there are valid entries, otherwise send empty array
        SubCategoryNames: validSubCategories.length > 0 ? validSubCategories : [],
        ID: editId || 0,
      };

      console.log('Sending payload:', payload); // Debug log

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
        alert(successMsg);
        await fetchCategories();
        resetForm();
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
      console.error('Error details:', err.response?.data); // Debug log
      alert(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setCategoryName("");
    setSubCategoryNames([""]);
    setEditId(null);
  };

  const handleAddSubCategoryField = () => {
    // Add the current value as a badge and reset input
    const currentValue = subCategoryNames[subCategoryNames.length - 1]?.trim();
    if (currentValue) {
      setSubCategoryNames([...subCategoryNames, ""]);
    }
  };

  const handleRemoveSubCategoryField = (index) => {
    const newSubCategories = subCategoryNames.filter((_, i) => i !== index);
    // Always keep at least one empty field for input
    if (newSubCategories.length === 0 || !newSubCategories.some(sc => !sc.trim())) {
      newSubCategories.push("");
    }
    setSubCategoryNames(newSubCategories);
  };

  const handleSubCategoryChange = (index, value) => {
    const newSubCategories = [...subCategoryNames];
    newSubCategories[index] = value;
    setSubCategoryNames(newSubCategories);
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
    
    // Load subcategories if they exist
    if (category.subCategories && Array.isArray(category.subCategories) && category.subCategories.length > 0) {
      setSubCategoryNames(category.subCategories.map(sc => sc.subCategoryName || ""));
    } else {
      setSubCategoryNames([""]);
    }
    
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
      fontSize: "14px",
      whiteSpace: "nowrap",
      color: "#333",
      marginBottom: "5px",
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
      boxSizing: "border-box",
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

        <div style={styles.formContainer}>
          {/* Category Name and Subcategory in Same Row */}
          <div style={{ display: "flex", gap: "15px", alignItems: "flex-start", marginBottom: "15px" }}>
            <div style={{ flex: "0 0 300px" }}>
              <label style={styles.filterLabel}>Category Name:</label>
              <input
                type="text"
                placeholder="Enter category name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                style={styles.input}
                disabled={isLoading}
              />
            </div>

            <div style={{ flex: 1 }}>
              <label style={styles.filterLabel}>Manage Subcategories (Press Enter):</label>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <input
                  type="text"
                  placeholder="Type and press Enter or + button"
                  value={subCategoryNames[subCategoryNames.length - 1] || ""}
                  onChange={(e) => {
                    const newSubCategories = [...subCategoryNames];
                    newSubCategories[newSubCategories.length - 1] = e.target.value;
                    setSubCategoryNames(newSubCategories);
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && subCategoryNames[subCategoryNames.length - 1].trim()) {
                      e.preventDefault();
                      handleAddSubCategoryField();
                    }
                  }}
                  style={{
                    ...styles.input,
                    flex: 1,
                    margin: 0
                  }}
                  disabled={isLoading}
                />
                <button
                  onClick={() => {
                    if (subCategoryNames[subCategoryNames.length - 1].trim()) {
                      handleAddSubCategoryField();
                    }
                  }}
                  style={{
                    padding: "10px",
                    backgroundColor: "#D4AF37",
                    color: "#000",
                    border: "none",
                    borderRadius: "50%",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minWidth: "40px",
                    minHeight: "40px",
                    boxShadow: "0 2px 8px rgba(212, 175, 55, 0.3)"
                  }}
                  disabled={isLoading || !subCategoryNames[subCategoryNames.length - 1]?.trim()}
                  title="Add Sub Category"
                >
                  <FiPlus size={20} />
                </button>
              </div>

              {/* Display subcategories as badges directly below input */}
              {subCategoryNames.filter(sc => sc.trim()).length > 0 && (
                <div style={{ 
                  display: "flex", 
                  flexWrap: "wrap", 
                  gap: "8px", 
                  marginTop: "10px"
                }}>
                  {subCategoryNames.map((subCat, index) => {
                    if (!subCat.trim()) return null;
                    return (
                      <div
                        key={index}
                        style={{
                          backgroundColor: "#f5f5f5",
                          color: "#333",
                          padding: "6px 12px",
                          borderRadius: "20px",
                          fontSize: "13px",
                          fontWeight: "600",
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          border: "1px solid #ddd"
                        }}
                      >
                        {subCat}
                        <button
                          onClick={() => handleRemoveSubCategoryField(index)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#666",
                            cursor: "pointer",
                            padding: "0",
                            display: "flex",
                            alignItems: "center",
                            fontSize: "16px",
                            fontWeight: "bold"
                          }}
                          disabled={isLoading}
                          title="Remove"
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Add/Update Button */}
          <div style={{ display: "flex", gap: "10px", justifyContent: "flex-start" }}>
            <button
              onClick={handleAddCategory}
              disabled={isLoading}
              style={{
                padding: "10px 30px",
                backgroundColor: "#D4AF37",
                color: "#000",
                border: "none",
                borderRadius: "28px",
                fontSize: "15px",
                fontWeight: "700",
                cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.8 : 1,
                fontFamily: "'Montserrat', sans-serif",
                boxShadow: "0 4px 12px rgba(212, 175, 55, 0.3)",
                transition: "all 0.3s ease"
              }}
            >
              {isLoading ? "Processing..." : editId ? "Update Category" : "Add Category"}
            </button>
            {editId && (
              <button
                onClick={resetForm}
                disabled={isLoading}
                style={{
                  padding: "10px 30px",
                  backgroundColor: "transparent",
                  color: "#666",
                  border: "1px solid #ddd",
                  borderRadius: "28px",
                  fontSize: "15px",
                  fontWeight: "600",
                  cursor: "pointer",
                  fontFamily: "'Montserrat', sans-serif",
                  transition: "all 0.3s ease"
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>S.No</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Subcategory</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan="4" style={styles.noData}>
                    No categories found
                  </td>
                </tr>
              ) : (
                categories.flatMap((category, categoryIndex) => {
                  // First row: Category with no subcategory
                  const rows = [
                    <tr key={`cat-${category.id}`} style={{ backgroundColor: '#ffe6e6' }}>
                      <td style={styles.td}>{categoryIndex + 1}</td>
                      <td style={{ ...styles.td, ...styles.tdLeft, fontWeight: "700", color: "#d32f2f" }}>
                        {category.categoryName}
                      </td>
                      <td style={styles.td}>-</td>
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
                  ];

                  // Additional rows: Subcategories
                  if (category.subCategories && category.subCategories.length > 0) {
                    category.subCategories.forEach((subCat, subIndex) => {
                      rows.push(
                        <tr key={`subcat-${category.id}-${subIndex}`} style={{ backgroundColor: '#fff' }}>
                          <td style={styles.td}>{categoryIndex + 1}.{subIndex + 1}</td>
                          <td style={{ ...styles.td, ...styles.tdLeft, color: "#999", paddingLeft: "40px" }}>
                            {category.categoryName}
                          </td>
                          <td style={{ ...styles.td, fontWeight: "600" }}>
                            {subCat.subCategoryName}
                          </td>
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
                      );
                    });
                  }

                  return rows;
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default AdminCategory;