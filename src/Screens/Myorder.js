// src/Screens/MyOrders.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import localforage from "localforage";
import axios from "axios";
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [viewMode, setViewMode] = useState("list"); // "list" or "tracking"
  const navigate = useNavigate();

  // Function to fetch customer details from API
  const fetchCustomerDetails = async (customerId) => {
    try {
      const token = await localforage.getItem("jwtToken");
      
      const response = await axios.get(
        `https://vivifysoft.in/HariSilks/api/Category/GetCustomerFullDetails`,
        {
          params: { customerid: customerId },
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data && response.data.statusCode === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || "Failed to fetch orders");
      }
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };

  // Extract customer ID from token
  const getCustomerIdFromToken = (token) => {
    try {
      if (!token) return null;
      const tokenParts = token.split('.');
      if (tokenParts.length === 3) {
        const payload = JSON.parse(atob(tokenParts[1]));
        return payload.CustomerId;
      }
      return null;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Get status badge style
  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered':
        return styles.statusDelivered;
      case 'new order':
        return styles.statusNew;
      case 'processing':
        return styles.statusProcessing;
      case 'shipped':
        return styles.statusShipped;
      case 'cancelled':
        return styles.statusCancelled;
      default:
        return styles.statusDefault;
    }
  };

  // Get tracking steps based on status
  const getTrackingSteps = (status) => {
    const steps = [
      { id: 1, name: 'Order Confirmed', completed: true },
      { id: 2, name: 'Processing', completed: false },
      { id: 3, name: 'Shipped', completed: false },
      { id: 4, name: 'Delivered', completed: false }
    ];

    switch (status?.toLowerCase()) {
      case 'new order':
        steps[1].completed = false;
        steps[2].completed = false;
        steps[3].completed = false;
        break;
      case 'processing':
        steps[1].completed = true;
        steps[2].completed = false;
        steps[3].completed = false;
        break;
      case 'shipped':
        steps[1].completed = true;
        steps[2].completed = true;
        steps[3].completed = false;
        break;
      case 'delivered':
        steps[1].completed = true;
        steps[2].completed = true;
        steps[3].completed = true;
        break;
    }

    return steps;
  };

  // Get expected delivery date
  const getExpectedDeliveryDate = (orderDate, status) => {
    const orderDt = new Date(orderDate);
    if (status?.toLowerCase() === 'delivered') {
      orderDt.setDate(orderDt.getDate() + 5);
      return `Delivered on ${formatDate(orderDt.toISOString())}`;
    }
    orderDt.setDate(orderDt.getDate() + 7);
    return `Expected by ${formatDate(orderDt.toISOString())}`;
  };

  // Fetch data on component mount
  useEffect(() => {
    const fetchOrdersData = async () => {
      try {
        setIsLoading(true);
        setError("");
        
        const token = await localforage.getItem("jwtToken");
        let customerId = null;

        if (token) {
          customerId = getCustomerIdFromToken(token);
        }

        if (!customerId) {
          const storedCustomerId = await localforage.getItem("customerId");
          if (storedCustomerId) {
            customerId = storedCustomerId;
          }
        }

        if (!customerId) {
          customerId = 2;
        }

        const apiData = await fetchCustomerDetails(customerId);
        
        // Sort orders by date (newest first)
        const sortedOrders = [...(apiData.orders || [])].sort((a, b) => 
          new Date(b.orderDate) - new Date(a.orderDate)
        );
        
        setOrders(sortedOrders);
        
      } catch (error) {
        console.error("Error fetching orders:", error);
        setError(error.response?.data?.message || error.message || "Failed to load orders");
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrdersData();
  }, []);

  // Handle track order click
  const handleTrackOrder = (order, item) => {
    setSelectedOrder(order);
    setSelectedItem(item);
    setViewMode("tracking");
  };

  // Handle back to list
  const handleBackToList = () => {
    setSelectedOrder(null);
    setSelectedItem(null);
    setViewMode("list");
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div style={styles.pageContainer}>
          <main style={styles.main}>
            <div style={styles.loadingContainer}>
              <div style={styles.spinner}></div>
              <p>Loading your orders...</p>
            </div>
          </main>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div style={styles.pageContainer}>
        <main style={styles.main}>
          <div style={styles.ordersCard}>
            {/* Simple Header */}
            <div style={styles.header}>
              <div>
                <h2 style={styles.heading}>
                  {viewMode === "list" ? "My Orders" : "Track Order"}
                </h2>
                {viewMode === "list" && (
                  <span style={styles.orderCount}>{orders.length} orders</span>
                )}
              </div>
              {viewMode === "tracking" && (
                <button 
                  onClick={handleBackToList}
                  style={styles.backButton}
                >
                  ← Back to Orders
                </button>
              )}
            </div>

            {viewMode === "list" ? (
              <>
                {error && !orders.length ? (
                  <div style={styles.errorCard}>
                    <div style={styles.errorIcon}>⚠️</div>
                    <h3 style={styles.errorTitle}>Unable to Load Orders</h3>
                    <p style={styles.errorMessage}>{error}</p>
                    <button 
                      onClick={() => window.location.reload()}
                      style={styles.retryBtn}
                    >
                      Try Again
                    </button>
                  </div>
                ) : orders.length === 0 ? (
                  <div style={styles.emptyState}>
                    <div style={styles.emptyIcon}>📦</div>
                    <h3 style={styles.emptyTitle}>No Orders Yet</h3>
                    <p style={styles.emptyMessage}>You haven't placed any orders yet.</p>
                    <button 
                      onClick={() => navigate("/")}
                      style={styles.shopBtn}
                    >
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  // Compact Orders List
                  <div style={styles.ordersList}>
                    {orders.map((order) => (
                      <div key={order.id} style={styles.orderCard}>
                        {/* Order Header */}
                        <div style={styles.orderHeader}>
                          <div style={styles.orderInfo}>
                            <span style={styles.orderId}>Order #{order.orderId}</span>
                            <span style={styles.orderDate}>{formatDate(order.orderDate)}</span>
                          </div>
                          <div style={styles.orderStatus}>
                            <span style={getStatusStyle(order.statusDescription)}>
                              {order.statusDescription}
                            </span>
                            <span style={styles.orderAmount}>
                              {formatCurrency(order.payableAmount)}
                            </span>
                          </div>
                        </div>

                        {/* Order Items - Compact */}
                        <div style={styles.orderItems}>
                          {order.orderItems.map((item, index) => (
                            <div key={item.id || index} style={styles.orderItem}>
                              <div style={styles.itemImageContainer}>
                                <ProductImageWithWatermark
                                  src={item.productImage || "https://via.placeholder.com/60x60/eee/999?text=Product"} 
                                  alt={item.productName}
                                  style={styles.itemImage}
                                  watermarkText="Hari Silks"
                                  watermarkOpacity={0.3}
                                  watermarkFontSize="12px"
                                  onError={(e) => {
                                    e.target.src = "https://via.placeholder.com/60x60/eee/999?text=Product";
                                  }}
                                />
                              </div>
                              <div style={styles.itemDetails}>
                                <h5 style={styles.itemName}>{item.productName}</h5>
                                <div style={styles.itemMeta}>
                                  <span style={styles.itemQty}>Qty: {item.qty}</span>
                                  <span style={styles.itemPrice}>
                                    {formatCurrency(item.perProdNetAmount)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Simple Actions */}
                        <div style={styles.orderActions}>
                          <button 
                            style={styles.trackBtn}
                            onClick={() => handleTrackOrder(order, order.orderItems[0])}
                          >
                            Track Order
                          </button>
                          {order.statusDescription?.toLowerCase() === 'delivered' && (
                            <button 
                              style={styles.viewDetailsBtn}
                              onClick={() => alert(`View invoice for order ${order.orderId}`)}
                            >
                              View Invoice
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              // Compact Tracking View
              <div style={styles.trackingContainer}>
                {selectedOrder && selectedItem && (
                  <>
                    {/* Order Info */}
                    <div style={styles.trackingInfo}>
                      <div style={styles.trackingProduct}>
                        <div style={styles.trackingImageContainer}>
                          <ProductImageWithWatermark
                            src={selectedItem.productImage || "https://via.placeholder.com/70x70/eee/999?text=Product"} 
                            alt={selectedItem.productName}
                            style={styles.trackingImage}
                            watermarkText="Hari Silks"
                            watermarkOpacity={0.3}
                            watermarkFontSize="14px"
                          />
                        </div>
                        <div style={styles.trackingProductInfo}>
                          <h3 style={styles.trackingProductName}>{selectedItem.productName}</h3>
                          <div style={styles.trackingOrderInfo}>
                            <span style={styles.trackingOrderId}>Order #{selectedOrder.orderId}</span>
                            <span style={styles.trackingDate}>{formatDate(selectedOrder.orderDate)}</span>
                          </div>
                        </div>
                      </div>
                      <div style={styles.trackingStatusSection}>
                        <span style={styles.trackingStatusLabel}>Status:</span>
                        <span style={getStatusStyle(selectedOrder.statusDescription)}>
                          {selectedOrder.statusDescription}
                        </span>
                      </div>
                    </div>

                    {/* Delivery Info */}
                    <div style={styles.deliveryInfo}>
                      <div style={styles.deliveryItem}>
                        <span style={styles.deliveryLabel}>Expected Delivery:</span>
                        <span style={styles.deliveryValue}>
                          {getExpectedDeliveryDate(selectedOrder.orderDate, selectedOrder.statusDescription)}
                        </span>
                      </div>
                    </div>

                    {/* Tracking Timeline - Compact */}
                    <div style={styles.trackingTimeline}>
                      <h4 style={styles.timelineTitle}>Order Progress</h4>
                      <div style={styles.timelineSteps}>
                        {getTrackingSteps(selectedOrder.statusDescription).map((step) => (
                          <div key={step.id} style={styles.timelineStep}>
                            <div style={styles.stepIndicator}>
                              <div 
                                style={{
                                  ...styles.stepCircle,
                                  backgroundColor: step.completed ? '#2874f0' : '#e0e0e0',
                                  color: step.completed ? '#fff' : '#999'
                                }}
                              >
                                {step.completed ? '✓' : step.id}
                              </div>
                              {step.id < 4 && (
                                <div 
                                  style={{
                                    ...styles.stepConnector,
                                    backgroundColor: step.completed ? '#2874f0' : '#e0e0e0'
                                  }}
                                />
                              )}
                            </div>
                            <div style={styles.stepDetails}>
                              <span style={{
                                ...styles.stepName,
                                color: step.completed ? '#1a1a1a' : '#999',
                                fontWeight: step.completed ? '600' : '400'
                              }}>
                                {step.name}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Order Amount */}
                    <div style={styles.orderAmountSection}>
                      <div style={styles.amountItem}>
                        <span style={styles.amountLabel}>Item Total:</span>
                        <span style={styles.amountValue}>
                          {formatCurrency(selectedItem.perProdNetAmount)}
                        </span>
                      </div>
                      <div style={styles.amountItem}>
                        <span style={styles.amountLabel}>Quantity:</span>
                        <span style={styles.amountValue}>{selectedItem.qty}</span>
                      </div>
                      <div style={styles.totalAmount}>
                        <span style={styles.totalLabel}>Total Amount:</span>
                        <span style={styles.totalValue}>
                          {formatCurrency(selectedItem.perProdNetAmount * selectedItem.qty)}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div style={styles.trackingActions}>
                      <button 
                        style={styles.helpBtn}
                        onClick={() => alert("Contact support for help")}
                      >
                        Need Help?
                      </button>
                      <button 
                        style={styles.downloadBtn}
                        onClick={() => alert("Download invoice")}
                      >
                        Download Invoice
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </>
  );
};

const styles = {
  pageContainer: {
    fontFamily: "'Lora', serif",
    backgroundColor: "#fcfaf7",
    minHeight: "100vh",
    margin: 0,
    padding: 0,
  },

  main: {
    padding: "20px 15px",
    minHeight: "70vh",
  },

  ordersCard: {
    width: "100%",
    maxWidth: "800px",
    margin: "0 auto",
    padding: "20px",
    backgroundColor: "#fff",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    borderRadius: "8px",
  },

  // Header
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "25px",
    paddingBottom: "15px",
    borderBottom: "1px solid #eee",
  },

  heading: {
    fontSize: "22px",
    fontWeight: "600",
    color: "#1a1a1a",
    margin: "0 0 8px 0",
    fontFamily: "'Playfair Display', serif",
  },

  orderCount: {
    fontSize: "14px",
    color: "#666",
    backgroundColor: "#f5f5f5",
    padding: "4px 12px",
    borderRadius: "12px",
    display: "inline-block",
  },

  backButton: {
    padding: "8px 16px",
    backgroundColor: "transparent",
    color: " #D4AF37",
    border: "1px solid  #D4AF37",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    "&:hover": {
      backgroundColor: "#f0f8ff",
    },
  },

  // Orders List
  ordersList: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },

  orderCard: {
    border: "1px solid #e0e0e0",
    borderRadius: "6px",
    overflow: "hidden",
  },

  orderHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 15px",
    backgroundColor: "#f9f9f9",
    borderBottom: "1px solid #e0e0e0",
    flexWrap: "wrap",
    gap: "10px",
  },

  orderInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },

  orderId: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#1a1a1a",
  },

  orderDate: {
    fontSize: "12px",
    color: "#666",
  },

  orderStatus: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  orderAmount: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#1a1a1a",
    fontFamily: "'Playfair Display', serif",
  },

  // Order Items
  orderItems: {
    padding: "15px",
  },

  orderItem: {
    display: "flex",
    alignItems: "center",
    padding: "10px 0",
    borderBottom: "1px solid #f5f5f5",
    "&:last-child": {
      borderBottom: "none",
    },
  },

  itemImageContainer: {
    width: "60px",
    height: "60px",
    marginRight: "15px",
    flexShrink: 0,
  },

  itemImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "4px",
  },

  itemDetails: {
    flex: 1,
  },

  itemName: {
    fontSize: "14px",
    fontWeight: "500",
    color: "#1a1a1a",
    margin: "0 0 8px 0",
    lineHeight: "1.3",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },

  itemMeta: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  itemQty: {
    fontSize: "12px",
    color: "#666",
  },

  itemPrice: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#1a1a1a",
  },

  // Order Actions
  orderActions: {
    display: "flex",
    gap: "10px",
    padding: "12px 15px",
    borderTop: "1px solid #eee",
    backgroundColor: "#fafafa",
  },

  viewDetailsBtn: {
    padding: "8px 16px",
    backgroundColor: "#f0f0f0",
    color: "#333",
    border: "1px solid #ddd",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "500",
    "&:hover": {
      backgroundColor: "#e0e0e0",
    },
  },

  trackBtn: {
    padding: "8px 16px",
    backgroundColor: " #D4AF37",
    color: "#000000ff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "500",
    "&:hover": {
      backgroundColor: " #D4AF37",
    },
  },

  // Tracking View
  trackingContainer: {
    animation: "fadeIn 0.3s ease",
  },

  trackingInfo: {
    marginBottom: "20px",
  },

  trackingProduct: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginBottom: "15px",
  },

  trackingImageContainer: {
    width: "70px",
    height: "70px",
    flexShrink: 0,
  },

  trackingImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "4px",
  },

  trackingProductInfo: {
    flex: 1,
  },

  trackingProductName: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#1a1a1a",
    margin: "0 0 8px 0",
    lineHeight: "1.3",
  },

  trackingOrderInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },

  trackingOrderId: {
    fontSize: "13px",
    color: "#666",
    fontWeight: "500",
  },

  trackingDate: {
    fontSize: "12px",
    color: "#999",
  },

  trackingStatusSection: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginTop: "10px",
  },

  trackingStatusLabel: {
    fontSize: "14px",
    color: "#666",
  },

  // Delivery Info
  deliveryInfo: {
    backgroundColor: "#f8f9fa",
    padding: "15px",
    borderRadius: "6px",
    marginBottom: "20px",
  },

  deliveryItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  deliveryLabel: {
    fontSize: "14px",
    color: "#666",
    fontWeight: "500",
  },

  deliveryValue: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#1a1a1a",
  },

  // Tracking Timeline
  trackingTimeline: {
    marginBottom: "20px",
  },

  timelineTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: "15px",
    fontFamily: "'Playfair Display', serif",
  },

  timelineSteps: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },

  timelineStep: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  stepIndicator: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    position: "relative",
  },

  stepCircle: {
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    fontWeight: "600",
    zIndex: 2,
  },

  stepConnector: {
    width: "2px",
    height: "30px",
    position: "absolute",
    top: "28px",
    zIndex: 1,
  },

  stepDetails: {
    flex: 1,
  },

  stepName: {
    fontSize: "14px",
  },

  // Order Amount Section
  orderAmountSection: {
    backgroundColor: "#f8f9fa",
    padding: "15px",
    borderRadius: "6px",
    marginBottom: "20px",
  },

  amountItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },

  amountLabel: {
    fontSize: "14px",
    color: "#666",
  },

  amountValue: {
    fontSize: "14px",
    fontWeight: "500",
    color: "#1a1a1a",
  },

  totalAmount: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "10px",
    paddingTop: "10px",
    borderTop: "1px solid #e0e0e0",
  },

  totalLabel: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#1a1a1a",
  },

  totalValue: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#1a1a1a",
    fontFamily: "'Playfair Display', serif",
  },

  // Tracking Actions
  trackingActions: {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
  },

  helpBtn: {
    padding: "10px 20px",
    backgroundColor: "#fff",
    color: " #D4AF37",
    border: "1px solid  #D4AF37",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    "&:hover": {
      backgroundColor: "#f0f8ff",
    },
  },

  downloadBtn: {
    padding: "10px 20px",
    backgroundColor: " #D4AF37",
    color: "#000000ff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    "&:hover": {
      backgroundColor: " #D4AF37",
    },
  },

  // Status Badges
  statusDelivered: {
    backgroundColor: "#d4edda",
    color: "#155724",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "600",
    display: "inline-block",
  },

  statusNew: {
    backgroundColor: "#cce5ff",
    color: "#004085",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "600",
    display: "inline-block",
  },

  statusProcessing: {
    backgroundColor: "#fff3cd",
    color: "#856404",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "600",
    display: "inline-block",
  },

  statusShipped: {
    backgroundColor: "#d1ecf1",
    color: "#0c5460",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "600",
    display: "inline-block",
  },

  statusCancelled: {
    backgroundColor: "#f8d7da",
    color: "#721c24",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "600",
    display: "inline-block",
  },

  statusDefault: {
    backgroundColor: "#e2e3e5",
    color: "#383d41",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "600",
    display: "inline-block",
  },

  // Loading, Error, Empty States
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "60px 20px",
  },

  spinner: {
    border: "3px solid #f3f3f3",
    borderTop: "3px solid #D4AF37",
    borderRadius: "50%",
    width: "40px",
    height: "40px",
    animation: "spin 1s linear infinite",
    marginBottom: "15px",
  },

  errorCard: {
    textAlign: "center",
    padding: "40px 20px",
  },

  errorIcon: {
    fontSize: "36px",
    marginBottom: "15px",
    opacity: "0.7",
  },

  errorTitle: {
    fontSize: "18px",
    color: "#c62828",
    marginBottom: "10px",
    fontFamily: "'Playfair Display', serif",
  },

  errorMessage: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "20px",
    lineHeight: "1.4",
  },

  retryBtn: {
    padding: "10px 20px",
    backgroundColor: "#D4AF37",
    color: "#000",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    "&:hover": {
      backgroundColor: "#c19b2e",
    },
  },

  emptyState: {
    textAlign: "center",
    padding: "50px 20px",
  },

  emptyIcon: {
    fontSize: "48px",
    marginBottom: "15px",
    opacity: "0.5",
  },

  emptyTitle: {
    fontSize: "18px",
    color: "#1a1a1a",
    marginBottom: "10px",
    fontFamily: "'Playfair Display', serif",
  },

  emptyMessage: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "25px",
    maxWidth: "300px",
    margin: "0 auto 25px",
    lineHeight: "1.5",
  },

  shopBtn: {
    padding: "10px 24px",
    backgroundColor: "#D4AF37",
    color: "#000",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    "&:hover": {
      backgroundColor: "#c19b2e",
    },
  },
};

// Add CSS animations
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `;
  document.head.appendChild(styleSheet);
}

export default MyOrders;