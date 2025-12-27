// src/components/AdminOrderView.js
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "./AdminLayouts";
import axios from "axios";
import localforage from "localforage";
import API_BASE_URL from "./apiConfig";

const AdminOrderView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

// Fetch order details from API
useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      setOrder(null);
      const token = await localforage.getItem("jwtToken");

      // Fetch order details only
      let orderLines = [];
      let orderResData = null;

      if (id) {
        const orderRes = await axios.get(
          `${API_BASE_URL}api/Category/GetOrderDetailsByOrderId?OrderId=${id}&CompanyId=1`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (orderRes.data.statusCode === 200) {
          orderLines = orderRes.data.orderLines || [];
          orderResData = orderRes.data;
          console.log("Raw API response:", orderRes.data);
        } else {
          console.warn("Order API returned non-200:", orderRes.data);
        }
      }

      // Transform order lines to items - IMPROVED: Better productCode handling
      const items = orderLines.map((line, index) => {
        const originalPrice = line.originalProductPrice || line.productPrice || 0;
        const discountPrice = line.discountedPrice || originalPrice;
        const currentPrice = line.perProdNetAmount || discountPrice || originalPrice;

        const discountPercent = originalPrice > 0 && originalPrice > currentPrice
          ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
          : 0;

        // IMPROVED: Better productCode handling
        let productCode = "";
        if (line.productCode) {
          productCode = line.productCode.toString();
        } else if (line.prodcutID) {
          productCode = line.prodcutID.toString();
        }

        console.log(`Transforming line ${index}:`, {
          name: line.productName,
          productCode: line.productCode,
          prodcutID: line.prodcutID,
          finalProductCode: productCode
        });

        return {
          id: line.prodcutID || `item-${index}`,
          productId: line.prodcutID,
          productCode: productCode, // Use the properly handled productCode
          name: line.productName || "Unknown Product",
          qty: line.qty || 0,
          pieces: parseInt(line.pieces) || 0,
          price: currentPrice,
          totalPrice: line.finalTotalAmt || (line.qty * currentPrice) || 0,
          isInOrder: true,
          category: line.categoryName || "Uncategorized",
          originalPrice,
          discountPercent: discountPercent > 0 ? discountPercent : 0,
          unit: line.unitName || "",
          discountedPrice: line.discountedPrice || 0,
          totalDiscPrice: line.totalDiscPrice || 0
        };
      });

      // Set order data
      setOrder({
        id: orderResData?.orderHeader?.orderId || id || "N/A",
        customerName: `${orderResData?.orderHeader?.firstName || ""} ${orderResData?.orderHeader?.lastName || ""}`.trim() || "N/A",
        orderDate: orderResData?.orderHeader?.orderDate || "",
        items,
        discountAmount: orderResData?.totals?.totalDiscountAmount || 0,
        totals: orderResData?.totals || {}
      });

    } catch (err) {
      console.error("Error loading order details:", err);
      setError("Failed to load order details.");
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, [id]);
  // Handlers for editing items
  const handleItemChange = (itemId, field, value) => {
    const numValue = value === "" ? 0 : parseFloat(value) || 0;

    setOrder((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id === itemId) {
          const updated = { ...item, [field]: numValue };
          updated.totalPrice = updated.qty * updated.price;
          return updated;
        }
        return item;
      }),
    }));
  };

  const handleDeleteItem = (itemId) => {
    setOrder((prev) => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId)
    }));
  };

const handleSave = async () => {
  if (!order || !id) return;

  try {
    // Debug: Check what data we have
    console.log("=== SAVE - CURRENT ORDER ITEMS ===");
    order.items.forEach((item, index) => {
      console.log(`Item ${index + 1}:`, {
        name: item.name,
        productId: item.productId,
        productCode: item.productCode,
        qty: item.qty
      });
    });

    // Prepare payload for UpdateOrderDetails API - IMPROVED: Better product code handling
    const orderItems = order.items
      .filter(item => item.qty > 0)
      .map(item => {
        let productId = 0;
        
        // IMPROVED: Multiple fallback strategies for product ID
        if (item.productCode && item.productCode !== "") {
          // Try to parse productCode first
          const parsedCode = parseInt(item.productCode);
          if (!isNaN(parsedCode) && parsedCode > 0) {
            productId = parsedCode;
          }
        }
        
        // If productCode didn't work, try productId
        if (productId === 0 && item.productId && item.productId > 0) {
          productId = item.productId;
        }
        
        // Final fallback - use the item ID
        if (productId === 0 && item.id && typeof item.id === 'number' && item.id > 0) {
          productId = item.id;
        }

        console.log(`Mapping: "${item.name}" - productCode: "${item.productCode}", productId: ${item.productId} -> Final ProdcutID: ${productId}`);
        
        return {
          ProdcutID: productId,
          Qty: item.qty
        };
      });

    // Validate that all items have valid ProductID
    const invalidItems = orderItems.filter(item => 
      item.ProdcutID <= 0 || 
      isNaN(item.ProdcutID)
    );
    
    if (invalidItems.length > 0) {
      console.log("Invalid items found:", invalidItems);
      const invalidProductNames = order.items
        .filter(item => item.qty > 0)
        .filter((item, index) => {
          const orderItem = orderItems[index];
          return orderItem && (orderItem.ProdcutID <= 0 || isNaN(orderItem.ProdcutID));
        })
        .map(item => item.name)
        .join(', ');
      
      alert(`The following products have invalid product codes: ${invalidProductNames}\n\nPlease check the product data and try again.`);
      return;
    }

    const payload = {
      OrderId: id,
      CompanyId: 1,
      OrderItems: orderItems
    };

    console.log("Final payload to send:", payload);

    const token = await localforage.getItem("jwtToken");

    // Call the UpdateOrderDetails API
    const response = await axios.post(
      `${API_BASE_URL}api/Category/UpdateOrderDetails`,
      payload,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (response.data.statusCode === 200) {
      alert(`Order ${id} updated successfully!`);
      
      // Simple refresh - reload the page
      window.location.reload();
    } else {
      alert("Failed to update order: " + (response.data.statusDesc || "Unknown error"));
    }

  } catch (err) {
    console.error("Save failed:", err);
    console.error("Error details:", err.response?.data);
    alert("Failed to save order: " + (err.response?.data?.message || err.message));
  }
};
  const formatDate = (isoDate) => {
    if (!isoDate) return "-";
    return new Date(isoDate).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Calculate totals
  const totalAmount = order?.items.reduce((sum, item) => sum + (item.qty * item.price), 0) || 0;
  
  const calculatedDiscount = order?.items.reduce((sum, item) => {
    const originalTotal = item.qty * item.originalPrice;
    const currentTotal = item.qty * item.price;
    return sum + (originalTotal - currentTotal);
  }, 0);

  const finalTotal = Math.max(0, totalAmount - calculatedDiscount);

  if (loading) return <Layout><div style={styles.loading}>Loading order details...</div></Layout>;
  if (error) return <Layout><div style={styles.error}>{error}</div></Layout>;

  return (
    <>
      <Layout />
      <div style={styles.container}>
        <div style={styles.summaryHeader}>
          <div style={{ display: "flex", alignItems: "center", gap: "40px", flex: 1 }}>
            <h3 style={{ ...styles.sectionHeader, margin: 0, fontWeight: "500" }}>
              {order?.id}
            </h3>

            {/* Search Input */}
            <div style={{ position: "relative", flex: 1, maxWidth: "300px" }}>
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%",
                  padding: "6px 10px 6px 28px",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  fontSize: "13px",
                  background: "#fff",
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='%23666' viewBox='0 0 16 16'%3E%3Cpath d='M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.125 3.125a1 1 0 1 0 1.414-1.414l-3.125-3.125zm-4.742 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "8px center",
                  backgroundSize: "12px",
                }}
              />
            </div>

            {/* Item Count Badge */}
            <div
              style={{
                backgroundColor: "#D4AF37",
                color: "white",
                padding: "6px 12px",
                borderRadius: "6px",
                fontSize: "13px",
                fontWeight: "bold",
                whiteSpace: "nowrap",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                marginLeft: "10px"
              }}
            >
              {order?.items.filter(i => i.qty > 0).length} Items
            </div>
          </div>

       
<div style={styles.summaryAmounts}>
  {calculatedDiscount > 0 && (
    <span>Discount: -₹{calculatedDiscount.toFixed(2)}</span>
  )}
  <strong>Total: ₹{finalTotal.toFixed(2)}</strong>
  

 
  
  <button onClick={handleSave} style={styles.saveButton}>
    Save Changes
  </button>
</div>
        </div>

        {/* Order Items Table */}
        <div style={styles.section}>
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
              <tr>
          <th style={{ ...styles.th, width: '5%', textAlign: 'center' }}>Sno</th>
          <th style={{ ...styles.th, width: '40%' }}>Product</th>
          <th style={{ ...styles.th, width: '15%', textAlign: 'center' }}>Price (₹)</th>
          <th style={{ ...styles.th, width: '10%', textAlign: 'center' }}>Qty</th>
          <th style={{ ...styles.th, width: '15%', textAlign: 'center' }}>Total (₹)</th>
          <th style={{ ...styles.th, width: '15%', textAlign: 'center' }}>Action</th>
        </tr>
              </thead>
              <tbody>
                {(() => {
                  if (!order?.items || order.items.length === 0) {
                    return (
                      <tr>
                        <td colSpan="6" style={{ textAlign: "center", padding: "16px", color: "#999" }}>
                          No products in this order.
                        </td>
                      </tr>
                    );
                  }

                  // Filter items by search term
                  const filteredItems = searchTerm
                    ? order.items.filter(item =>
                        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        item.category.toLowerCase().includes(searchTerm.toLowerCase())
                      )
                    : order.items;

                  // Group by category
                  const grouped = filteredItems.reduce((acc, item) => {
                    const category = item.category || "Uncategorized";
                    if (!acc[category]) acc[category] = [];
                    acc[category].push(item);
                    return acc;
                  }, {});

                  const categoryEntries = Object.entries(grouped);

                  if (categoryEntries.length === 0) {
                    return (
                      <tr>
                        <td colSpan="6" style={{ textAlign: "center", padding: "16px", color: "#999" }}>
                          No products match your search.
                        </td>
                      </tr>
                    );
                  }

                  return categoryEntries.map(([category, itemsInCat]) => (
                    <React.Fragment key={category}>
                      {/* Category Header */}
                      <tr>
                        <td colSpan="6" style={{
                          backgroundColor: "#e9ecef",
                          fontWeight: "bold",
                          color: "#444",
                          fontSize: "12px",
                          padding: "6px 10px",
                          textAlign: "left",
                        }}>
                          {category}
                        </td>
                      </tr>
                      {/* Product Rows */}
                      {itemsInCat.map((item, index) => (
                        <tr key={item.id}>
                          <td style={styles.tdCenter}>{index + 1}</td>
                          <td style={styles.td}>
                            <div style={{ fontWeight: "500", fontSize: "13px" }}>
                              {/* Product Name */}
                              {item.name}

                              {/* (50 Pieces) */}
                              {item.pieces > 0 && (
                                <span style={{ marginLeft: "6px", color: "#930808ff", fontSize: "11px" }}>
                                  ({item.pieces} Pieces)
                                </span>
                              )}

                              {/* • Packet */}
                              {item.unit && (
                                <>
                                  <span style={{ margin: "0 6px", color: "#890606ff" }}>•</span>
                                  <span style={{ color: "#1a73e8", fontSize: "11px" }}>{item.unit}</span>
                                </>
                              )}

                              {/* • ₹50.00 → ₹25.00 (50% off) */}
                              {item.discountPercent > 0 && (
                                <>
                                  <span style={{ margin: "0 6px", color: "#999" }}>•</span>
                                  <span style={{ fontSize: "11px", color: "#555" }}>
                                    <del>₹{item.originalPrice.toFixed(2)}</del> →{" "}
                                    <strong>₹{item.price.toFixed(2)}</strong>{" "}
                                    <span style={{
                                      backgroundColor: "#e8f5e9",
                                      color: "#2e7d32",
                                      padding: "1px 6px",
                                      borderRadius: "12px",
                                      fontSize: "10px",
                                      fontWeight: "500",
                                      marginLeft: "4px"
                                    }}>
                                      {item.discountPercent}% off
                                    </span>
                                  </span>
                                </>
                              )} 
                            </div>
                          </td>
                          <td style={styles.tdCenter}>
                            ₹{(item.price).toFixed(2)}
                          </td>
                          <td style={styles.tdCenter}>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={item.qty === 0 ? "" : item.qty}
                              onChange={(e) => handleItemChange(item.id, "qty", e.target.value)}
                              style={{ ...styles.compactInput, width: "60px" }}
                              placeholder=""
                            />
                          </td>
                          <td style={styles.tdCenter}>
                            ₹{(item.qty * item.price).toFixed(2)}
                          </td>
                          <td style={styles.tdCenter}>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              style={styles.deleteButton}
                              title="Remove product from order"
                            >
                              🗑️
                            </button>
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

const styles = {
  container: {
    padding: "15px",
    maxWidth: "1200px",
    margin: "0 auto",
    fontSize: "13px",
  },
  header: {
    color: "#1a237e",
    marginBottom: "15px",
    fontSize: "18px",
    fontWeight: "600",
  },
  summaryHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
    padding: "10px",
    backgroundColor: "#f8f9fa",
    borderRadius: "6px",
    border: "1px solid #ddd",
  },
  summaryAmounts: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    fontSize: "13px",
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: "6px",
    padding: "15px",
    marginBottom: "15px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  sectionHeader: {
    color: "#1a237e",
    marginBottom: "12px",
    fontSize: "14px",
    fontWeight: "500",
  },
  tableContainer: {
    maxHeight: "350px",
    overflowY: "auto",
    overflowX: "auto",
    fontSize: "12px",
    border: "1px solid #ddd",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    backgroundColor: "#D4AF37",
    color: "#fff",
    padding: "5px 10px",
    textAlign: "left",
    fontSize: "11px",
    fontWeight: "500",
    position: "sticky",
    top: 0,
    zIndex: 2
  },
  td: {
    padding: "4px 6px",
    borderBottom: "1px solid #eee",
    fontSize: "11px",
  },
  tdCenter: {
    textAlign: "center",
    padding: "4px 6px",
    borderBottom: "1px solid #eee",
    fontSize: "11px",
  },
  compactInput: {
    width: "100%",
    padding: "3px 5px",
    border: "1px solid #ddd",
    borderRadius: "3px",
    backgroundColor: "#fff",
    fontSize: "11px",
    height: "24px",
  },
  saveButton: {
    backgroundColor: "#D4AF37",
    color: "#fff",
    border: "none",
    padding: "6px 15px",
    borderRadius: "3px",
    cursor: "pointer",
    fontSize: "12px",
  },
  deleteButton: {
    backgroundColor: "transparent",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
    padding: "4px 8px",
    borderRadius: "3px",
    transition: "background-color 0.2s",
  },
  loading: {
    textAlign: "center",
    padding: "20px",
    color: "#555",
  },
  error: {
    color: "red",
    textAlign: "center",
    padding: "20px",
  },
};

export default AdminOrderView;