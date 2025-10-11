// src/components/Cart.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';

// Mock cart data — in real app, use context or API
const mockCartItems = [
  {
    id: 1,
    name: "Yellow Banaras Tussar Saree T702757",
    price: 11040,
    image: "https://via.placeholder.com/80/ffd700/ffffff?text=Banaras",
    qty: 1,
  },
];

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const navigate = useNavigate();

  // Load cart from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('cart');
    if (saved) {
      try {
        setCartItems(JSON.parse(saved));
      } catch (e) {
        setCartItems([]);
      }
    } else {
      setCartItems(mockCartItems); // for demo
    }
  }, []);

  // Save to localStorage whenever cart changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const updateQuantity = (id, qty) => {
    if (qty < 1) return;
    setCartItems(prev =>
      prev.map(item => item.id === id ? { ...item, qty } : item)
    );
  };

  const removeFromCart = (id) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const getTotal = () => {
    return cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  };

  const subtotal = getTotal();
  const shipping = 0; // free shipping
  const total = subtotal + shipping;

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

          {cartItems.length === 0 ? (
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
                      <img
                        src={item.image}
                        alt={item.name}
                        style={styles.itemImage}
                      />
                      <div style={styles.itemDetails}>
                        <h3 style={styles.itemName}>{item.name}</h3>
                      </div>
                    </div>
                    <div style={styles.quantityCol}>
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => updateQuantity(item.id, Number(e.target.value))}
                        style={styles.qtyInput}
                      />
                    </div>
                    <div style={styles.priceCol}>
                      <span style={styles.itemPrice}>₹{item.price.toLocaleString()}</span>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        style={styles.removeBtn}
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
                  <span style={styles.itemCount}>({cartItems.length} Item)</span>
                </div>

                <div style={styles.summaryRow}>
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString()}</span>
                </div>
                <div style={styles.summaryRow}>
                  <span>Shipping</span>
                  <span>FREE</span>
                </div>
                <div style={styles.summaryRowTotal}>
                  <strong>Total</strong>
                  <strong style={{ color: '#D4AF37' }}>₹{total.toLocaleString()}</strong>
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
                  onClick={() => alert('Redirect to checkout')}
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

// ✅ ELEGANT STYLES (Gold & Serif Theme)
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

  breadcrumbLink: {
    color: "#D4AF37",
    textDecoration: "none",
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

  itemImage: {
    width: "80px",
    height: "80px",
    objectFit: "cover",
    borderRadius: "6px",
  },

  itemDetails: {
    flex: 1,
  },

  itemName: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#222",
    margin: 0,
    lineHeight: "1.4",
  },

  quantityCol: {
    flex: 1,
    textAlign: "center",
  },

  qtyInput: {
    width: "50px",
    height: "32px",
    textAlign: "center",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
  },

  priceCol: {
    flex: 1,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  itemPrice: {
    fontSize: "14px",
    color: "#D4AF37",
    fontWeight: "700",
    margin: 0,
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
};

export default Cart;