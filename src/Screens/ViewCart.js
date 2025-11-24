import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import axios from "axios";
import API_BASE_URL from "./apiConfig"; 
import localforage from "localforage";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingItems, setUpdatingItems] = useState(new Set());
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const navigate = useNavigate();

  // Better fallback image using data URI
  const getFallbackImage = () => {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23f5f5f5'/%3E%3Cpath d='M40 30L30 40L40 50L50 40L40 30Z' fill='%23ddd'/%3E%3Ctext x='40' y='70' text-anchor='middle' font-family='Arial' font-size='8' fill='%23999'%3ENo Image%3C/text%3E%3C/svg%3E";
  };

  // Get customer ID from JWT token
  const getCustomerIdFromToken = async () => {
    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) return null;

      const tokenParts = token.split('.');
      if (tokenParts.length === 3) {
        const payload = JSON.parse(atob(tokenParts[1]));
        return payload.customerId || payload.CustomerId || 
               payload.userId || payload.UserId || 
               payload.sub || payload.id || 
               payload.customerID || payload.CustomerID;
      }
      return null;
    } catch (error) {
      console.error('Error decoding JWT token:', error);
      return null;
    }
  };

  // Fetch cart data from API
  const fetchCartData = async () => {
    try {
      const customerId = await getCustomerIdFromToken();
      if (!customerId) {
        setShowLoginPopup(true);
        setLoading(false);
        return;
      }

      const token = await localforage.getItem("jwtToken");
      const response = await axios.get(
        `${API_BASE_URL}api/Category/GetCustomerCartDetails?customerId=${customerId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      // Transform API response to match our cart item structure
      const transformedItems = response.data?.data?.map(item => {
        const hasDiscount = item.discountPrice && item.discountPrice < item.price;
        const discountPercentage = hasDiscount 
          ? Math.round(((item.price - item.discountPrice) / item.price) * 100)
          : 0;

        return {
          id: item.id,
          productId: item.productId,
          name: item.productName || "Product",
          price: item.discountPrice || item.productPrice || item.price || 0,
          originalPrice: item.price || item.productPrice || 0,
          image: item.productImage || item.imagePath?.split(',')[0] || getFallbackImage(),
          qty: item.quantity || 1,
          discountPercentage: discountPercentage,
          originalData: item
        };
      }) || [];

      setCartItems(transformedItems);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch cart:", err);
      setError("Unable to load cart items. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCartData();
  }, []);

  // Update quantity with API call
  const updateQuantity = async (id, newQty) => {
    if (newQty < 1) {
      removeFromCart(id);
      return;
    }

    try {
      setUpdatingItems(prev => new Set(prev).add(id));
      
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        setShowLoginPopup(true);
        return;
      }

      const customerId = await getCustomerIdFromToken();
      if (!customerId) {
        setShowLoginPopup(true);
        return;
      }

      const item = cartItems.find(i => i.id === id);
      if (!item) return;

      // Update local state immediately for better UX
      setCartItems(prev => 
        prev.map(i => i.id === id ? { ...i, qty: newQty } : i)
      );

      // Call API to update quantity
      const cartData = {
        companyId: 1,
        productId: parseInt(item.productId),
        customerIds: [parseInt(customerId)],
        quantity: newQty
      };

      const response = await axios.post(
        `${API_BASE_URL}api/Category/AddToCart`,
        cartData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.data.statusCode === 200 || response.data.success) {
        console.log("Quantity updated successfully");
        await fetchCartData();
      } else {
        throw new Error(response.data.message || 'Failed to update quantity');
      }

    } catch (error) {
      console.error("Failed to update quantity:", error);
      fetchCartData();
      
      if (error.response?.status === 401) {
        setShowLoginPopup(true);
      } else {
        setError("Failed to update quantity. Please try again.");
      }
    } finally {
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const removeFromCart = async (cartId) => {
    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        setShowLoginPopup(true);
        return;
      }

      // Store the item being removed in case we need to revert
      const itemToRemove = cartItems.find(item => item.id === cartId);
      
      // Update local state immediately for better UX
      setCartItems(prev => prev.filter(item => item.id !== cartId));

      // Call API to remove item
      const response = await axios.post(
        `${API_BASE_URL}api/Category/DeleteCartItem`,
        {
          cartId: parseInt(cartId)
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log("Item removed successfully:", response.data);

      if (response.data.statusCode === 200) {
        console.log("Cart item deleted successfully");
        showCustomNotification('Item removed from cart successfully!', 'success');
      } else {
        throw new Error(response.data.statusDesc || 'Failed to remove item');
      }

    } catch (error) {
      console.error("Failed to remove from cart:", error);
      
      // Revert removal on error by refreshing cart data
      setError("Failed to remove item. Please try again.");
      
      if (error.response?.data?.statusDesc) {
        setError(`Failed to remove item: ${error.response.data.statusDesc}`);
      }
      
      fetchCartData();
    }
  };

  // Login popup handlers
  const handleLoginRedirect = () => {
    setShowLoginPopup(false);
    navigate("/account");
  };

  const handleClosePopup = () => {
    setShowLoginPopup(false);
  };

  // Helper function to show notifications
  const showCustomNotification = (message, type = 'success') => {
    console.log(`${type}: ${message}`);
  };

  // Calculate item total with discount
  const calculateItemTotal = (item) => {
    return item.price * item.qty;
  };

  // Calculate original item total (without discount)
  const calculateOriginalItemTotal = (item) => {
    return item.originalPrice * item.qty;
  };

  const getTotal = () => {
    return cartItems.reduce((sum, item) => sum + calculateItemTotal(item), 0);
  };

  const getOriginalTotal = () => {
    return cartItems.reduce((sum, item) => sum + calculateOriginalItemTotal(item), 0);
  };

  const getTotalDiscount = () => {
    return getOriginalTotal() - getTotal();
  };

  const getTotalDiscountPercentage = () => {
    if (getOriginalTotal() === 0) return 0;
    return Math.round((getTotalDiscount() / getOriginalTotal()) * 100);
  };

  const subtotal = getTotal();
  const originalSubtotal = getOriginalTotal();
  const totalDiscount = getTotalDiscount();
  const shipping = 0;
  const total = subtotal + shipping;

  // Render price display for each item
  const renderItemPrice = (item) => {
    const hasDiscount = item.discountPercentage > 0;
    
    return (
      <div style={styles.priceContainer}>
        {hasDiscount ? (
          <>
            <div style={styles.originalPriceLine}>
              <span style={styles.originalPrice}>
                ₹{calculateOriginalItemTotal(item).toLocaleString('en-IN')}
              </span>
              <span style={styles.discountBadge}>
                {item.discountPercentage}% OFF
              </span>
            </div>
            <span style={styles.discountPrice}>
              ₹{calculateItemTotal(item).toLocaleString('en-IN')}
            </span>
          </>
        ) : (
          <span style={styles.normalPrice}>
            ₹{calculateItemTotal(item).toLocaleString('en-IN')}
          </span>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <>
        <Header />
        <div style={styles.page}>
          <div style={styles.container}>
            <div style={styles.loading}>Loading your cart...</div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div style={styles.page}>
        <div style={styles.container}>
          <h1 style={styles.pageTitle}>Shopping Bag</h1>
          <p style={styles.subText}>Shipping and taxes calculated at checkout</p>

          {/* Breadcrumb */}
          <div style={styles.breadcrumb}>
            <span style={styles.breadcrumbActive}>Shopping Bag</span>
          </div>

          {/* Login Required Popup */}
          {showLoginPopup && (
            <div style={styles.popupOverlay}>
              <div style={styles.popupContent}>
                <h3 style={styles.popupTitle}>Login Required</h3>
                <p style={styles.popupMessage}>Please login to access your cart</p>
                <div style={styles.popupButtons}>
                  <button 
                    onClick={handleLoginRedirect} 
                    style={styles.loginButton}
                  >
                    Login to Your Account
                  </button>
                  <button 
                    onClick={handleClosePopup} 
                    style={styles.cancelButton}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {error && !showLoginPopup && (
            <div style={styles.errorContainer}>
              <p style={styles.errorText}>{error}</p>
            </div>
          )}

          {showLoginPopup ? (
            <div style={styles.emptyCart}>
              <p style={styles.emptyText}>Please login to view your cart</p>
              <button
                onClick={handleLoginRedirect}
                style={styles.loginBtn}
              >
                Login to View Cart
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div style={styles.emptyCart}>
              <p style={styles.emptyText}>Your shopping bag is empty.</p>
              <button
                onClick={() => navigate('/')}
                style={styles.continueBtn}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div style={styles.content}>
              {/* Cart Items */}
              <div style={styles.cartItems}>
                {/* Table Header */}
                <div style={styles.tableHeader}>
                  <div style={styles.headerCol}>Product</div>
                  <div style={styles.headerCol}>Quantity</div>
                  <div style={styles.headerCol}>Price</div>
                </div>

                {/* Cart Rows */}
                {cartItems.map((item) => (
                  <div key={item.id} style={styles.cartRow}>
                    <div style={styles.productCol}>
                      <div style={styles.imageContainer}>
                        <img
                          src={item.image}
                          alt={item.name}
                          style={styles.itemImage}
                          onError={(e) => {
                            e.target.src = getFallbackImage();
                          }}
                        />
                        {item.discountPercentage > 0 && (
                          <div style={styles.discountBadgeOverlay}>
                            {item.discountPercentage}% OFF
                          </div>
                        )}
                      </div>
                      <div style={styles.itemDetails}>
                        <h3 style={styles.itemName}>{item.name}</h3>
                        <p style={styles.unitPrice}>
                          ₹{item.price.toLocaleString('en-IN')} per item
                          {item.discountPercentage > 0 && (
                            <span style={styles.originalUnitPrice}>
                              ₹{item.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div style={styles.quantityCol}>
                      <div style={styles.qtyControl}>
                        <button 
                          onClick={() => updateQuantity(item.id, item.qty - 1)}
                          style={styles.qtyBtn}
                          disabled={updatingItems.has(item.id)}
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) => updateQuantity(item.id, Number(e.target.value))}
                          style={{
                            ...styles.qtyInput,
                            opacity: updatingItems.has(item.id) ? 0.6 : 1
                          }}
                          disabled={updatingItems.has(item.id)}
                        />
                        <button 
                          onClick={() => updateQuantity(item.id, item.qty + 1)}
                          style={styles.qtyBtn}
                          disabled={updatingItems.has(item.id)}
                        >
                          +
                        </button>
                      </div>
                      {updatingItems.has(item.id) && (
                        <div style={styles.updatingText}>Updating...</div>
                      )}
                    </div>
                    <div style={styles.priceCol}>
                      {renderItemPrice(item)}
                      <button
                        onClick={() => removeFromCart(item.id)}
                        style={styles.removeBtn}
                        title="Remove from cart"
                        disabled={updatingItems.has(item.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <div style={styles.orderSummary}>
                <div style={styles.summaryHeader}>
                  <h2 style={styles.summaryTitle}>Bag Total</h2>
                  <span style={styles.itemCount}>({cartItems.length} Item{cartItems.length !== 1 ? 's' : ''})</span>
                </div>

                {totalDiscount > 0 && (
                  <>
                    <div style={styles.summaryRow}>
                      <span>Original Price</span>
                      <span style={styles.originalTotal}>₹{originalSubtotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={styles.summaryRowDiscount}>
                      <span>Discount</span>
                      <span style={styles.discountAmount}>-₹{totalDiscount.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={styles.discountPercentage}>
                      You saved {getTotalDiscountPercentage()}% on this order!
                    </div>
                  </>
                )}

                <div style={styles.summaryRow}>
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div style={styles.summaryRow}>
                  <span>Shipping</span>
                  <span>FREE</span>
                </div>
                <div style={styles.summaryRowTotal}>
                  <strong>Total</strong>
                  <strong style={{ color: '#D4AF37' }}>₹{total.toLocaleString('en-IN')}</strong>
                </div>

                {/* Delivery Options */}
                <div style={styles.deliveryOptions}>
                  <div style={styles.deliveryOption}>
                    <div style={styles.deliveryIcon}>🚚</div>
                    <div>
                      <div style={styles.deliveryLabel}>Delivery</div>
                      <div style={styles.deliveryDesc}>Get it delivered to your doorstep</div>
                    </div>
                  </div>
                  <div style={styles.deliveryOption}>
                    <div style={styles.deliveryIcon}>🏪</div>
                    <div>
                      <div style={styles.deliveryLabel}>Store pickup</div>
                      <div style={styles.deliveryDesc}>Pick up from our store</div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/checkout')}
                  style={styles.checkoutBtn}
                >
                  Checkout
                </button>

                <button
                  onClick={() => navigate('/')}
                  style={styles.continueShoppingBtn}
                >
                  ← Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

// ✅ ELEGANT STYLES (Gold & Serif Theme) with Popup Styles
const styles = {
  page: {
    fontFamily: "'Playfair Display', serif",
    backgroundColor: "#fdfaf5",
    minHeight: "100vh",
    padding: "20px 0",
  },

  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 20px",
  },

  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '18px',
    color: '#666',
  },

  errorContainer: {
    textAlign: 'center',
    padding: '40px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
    maxWidth: '600px',
    margin: '0 auto',
  },

  errorText: {
    fontSize: '18px',
    color: '#f44336',
    marginBottom: '20px',
  },

  loginBtn: {
    padding: '10px 24px',
    backgroundColor: '#D4AF37',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background 0.3s',
  },

  pageTitle: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#222",
    textAlign: "left",
    marginBottom: "10px",
  },

  subText: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "20px",
  },

  breadcrumb: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "30px",
  },

  breadcrumbActive: {
    color: "#222",
    fontWeight: "600",
  },

  content: {
    display: "flex",
    gap: "40px",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: "40px",
  },

  cartItems: {
    flex: "2",
    minWidth: "300px",
    backgroundColor: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
  },

  tableHeader: {
    display: "flex",
    borderBottom: "1px solid #eee",
    paddingBottom: "12px",
    marginBottom: "12px",
    fontSize: "14px",
    fontWeight: "600",
    color: "#222",
  },

  headerCol: {
    flex: 1,
    padding: "0 10px",
  },

  cartRow: {
    display: "flex",
    alignItems: "center",
    padding: "16px 0",
    borderBottom: "1px solid #f0e8d5",
  },

  productCol: {
    flex: 2,
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },

  imageContainer: {
    position: "relative",
  },

  itemImage: {
    width: "80px",
    height: "80px",
    objectFit: "cover",
    borderRadius: "6px",
  },

  discountBadgeOverlay: {
    position: "absolute",
    top: "-8px",
    right: "-8px",
    background: "#E74C3C",
    color: "white",
    padding: "4px 8px",
    borderRadius: "12px",
    fontSize: "10px",
    fontWeight: "700",
    boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
  },

  itemDetails: {
    flex: 1,
  },

  itemName: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#222",
    margin: "0 0 4px 0",
    lineHeight: "1.4",
  },

  unitPrice: {
    fontSize: "12px",
    color: "#666",
    margin: 0,
  },

  originalUnitPrice: {
    fontSize: "11px",
    color: "#999",
    textDecoration: "line-through",
    marginLeft: "8px",
  },

  quantityCol: {
    flex: 1,
    textAlign: "center",
  },

  qtyControl: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },

  qtyBtn: {
    width: "28px",
    height: "28px",
    border: "1px solid #ddd",
    background: "white",
    borderRadius: "4px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
  },

  qtyInput: {
    width: "40px",
    height: "28px",
    textAlign: "center",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
  },

  updatingText: {
    fontSize: "10px",
    color: "#D4AF37",
    marginTop: "4px",
    fontStyle: "italic",
  },

  priceCol: {
    flex: 1,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  // Price display styles
  priceContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "4px",
  },

  originalPriceLine: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  originalPrice: {
    fontSize: "12px",
    color: "#999",
    textDecoration: "line-through",
  },

  discountPrice: {
    fontSize: "14px",
    color: "#D4AF37",
    fontWeight: "700",
  },

  normalPrice: {
    fontSize: "14px",
    color: "#D4AF37",
    fontWeight: "700",
  },

  discountBadge: {
    fontSize: "10px",
    color: "#E74C3C",
    fontWeight: "600",
    background: "#FFEaea",
    padding: "2px 6px",
    borderRadius: "8px",
  },

  removeBtn: {
    background: "none",
    border: "none",
    fontSize: "18px",
    cursor: "pointer",
    color: "#888",
  },

  orderSummary: {
    flex: "1",
    minWidth: "280px",
    backgroundColor: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
  },

  summaryHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },

  summaryTitle: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#222",
    margin: 0,
  },

  itemCount: {
    fontSize: "14px",
    color: "#666",
  },

  summaryRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 0",
    fontSize: "14px",
    color: "#333",
  },

  summaryRowDiscount: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 0",
    fontSize: "14px",
    color: "#E74C3C",
    fontWeight: "600",
  },

  summaryRowTotal: {
    display: "flex",
    justifyContent: "space-between",
    padding: "12px 0",
    borderTop: "1px solid #eee",
    marginTop: "12px",
    fontSize: "16px",
    fontWeight: "700",
    color: "#222",
  },

  originalTotal: {
    textDecoration: "line-through",
    color: "#999",
  },

  discountAmount: {
    color: "#E74C3C",
  },

  discountPercentage: {
    fontSize: "12px",
    color: "#E74C3C",
    fontWeight: "600",
    textAlign: "center",
    padding: "8px",
    background: "#FFEaea",
    borderRadius: "6px",
    margin: "8px 0",
  },

  deliveryOptions: {
    display: "flex",
    gap: "10px",
    marginTop: "20px",
  },

  deliveryOption: {
    flex: 1,
    padding: "12px",
    backgroundColor: "#f9f9f9",
    borderRadius: "8px",
    border: "1px solid #eee",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    cursor: "pointer",
    transition: "background 0.3s",
  },

  deliveryIcon: {
    fontSize: "20px",
    color: "#D4AF37",
  },

  deliveryLabel: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#222",
  },

  deliveryDesc: {
    fontSize: "12px",
    color: "#666",
  },

  checkoutBtn: {
    width: "100%",
    padding: "14px",
    backgroundColor: "#000",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "700",
    cursor: "pointer",
    marginTop: "20px",
    transition: "background 0.3s",
  },

  continueShoppingBtn: {
    width: "100%",
    padding: "12px",
    backgroundColor: "transparent",
    color: "#D4AF37",
    border: "1px solid #D4AF37",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "12px",
    transition: "background 0.3s",
  },

  emptyCart: {
    textAlign: "center",
    padding: "60px 20px",
    backgroundColor: "#fff",
    borderRadius: "12px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
    maxWidth: "600px",
    margin: "0 auto",
  },

  emptyText: {
    fontSize: "18px",
    color: "#666",
    marginBottom: "20px",
  },

  continueBtn: {
    padding: "10px 24px",
    backgroundColor: "#D4AF37",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
  },

  // Popup Styles - Same as wishlist
  popupOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  popupContent: {
    backgroundColor: 'white',
    padding: '40px 30px',
    borderRadius: '12px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    textAlign: 'center',
    maxWidth: '380px',
    width: '90%',
    border: '1px solid #e0e0e0',
  },
  popupTitle: {
    fontSize: '22px',
    fontWeight: 'bold',
    marginBottom: '15px',
    color: '#333',
    fontFamily: 'Arial, sans-serif',
  },
  popupMessage: {
    fontSize: '16px',
    color: '#666',
    marginBottom: '30px',
    lineHeight: '1.5',
    fontFamily: 'Arial, sans-serif',
  },
  popupButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    justifyContent: 'center',
  },
  loginButton: {
    padding: '14px 24px',
    backgroundColor: 'rgb(212, 175, 55)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '15px',
    width: '100%',
    fontFamily: 'Arial, sans-serif',
    letterSpacing: '0.5px',
    transition: 'background-color 0.2s ease',
  },
  cancelButton: {
    padding: '14px 24px',
    backgroundColor: 'transparent',
    color: '#666',
    border: '1px solid #ddd',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '15px',
    width: '100%',
    fontFamily: 'Arial, sans-serif',
    letterSpacing: '0.5px',
    transition: 'background-color 0.2s ease',
  },
};

export default Cart;