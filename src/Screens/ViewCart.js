import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from '../Screens/HeaderLayouts';
import Footer from '../Screens/FooterLayouts';

// Mock cart data — in real app, use context or API
const mockCartItems = [
  {
    id: 1,
    name: "Kanjivaram Silk Saree - Red",
    price: 8999,
    image: "https://via.placeholder.com/120/ff6347/ffffff?text=Kanjivaram",
    qty: 1,
  },
  {
    id: 2,
    name: "Banaras Brocade Saree - Gold",
    price: 7499,
    image: "https://via.placeholder.com/120/daa520/ffffff?text=Banaras",
    qty: 2,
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
          <h1 style={styles.pageTitle}>Your Shopping Cart</h1>

          {cartItems.length === 0 ? (
            <div style={styles.emptyCart}>
              <p style={styles.emptyText}>Your cart is empty.</p>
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
                {cartItems.map((item) => (
                  <div key={item.id} style={styles.cartItem}>
                    <img
                      src={item.image}
                      alt={item.name}
                      style={styles.itemImage}
                    />
                    <div style={styles.itemDetails}>
                      <h3 style={styles.itemName}>{item.name}</h3>
                      <p style={styles.itemPrice}>₹{item.price.toLocaleString()}</p>
                    </div>
                    <div style={styles.quantityControl}>
                      <button
                        onClick={() => updateQuantity(item.id, item.qty - 1)}
                        style={styles.qtyBtn}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => updateQuantity(item.id, Number(e.target.value))}
                        style={styles.qtyInput}
                      />
                      <button
                        onClick={() => updateQuantity(item.id, item.qty + 1)}
                        style={styles.qtyBtn}
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      style={styles.removeBtn}
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <div style={styles.orderSummary}>
                <h2 style={styles.summaryTitle}>Order Summary</h2>
                <div style={styles.summaryRow}>
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString()}</span>
                </div>
                <div style={styles.summaryRow}>
                  <span>Shipping</span>
                  <span>FREE</span>
                </div>
                <div style={{ ...styles.summaryRow, borderTop: '1px solid #eee', paddingTop: '12px', marginTop: '12px' }}>
                  <strong>Total</strong>
                  <strong style={{ color: '#D4AF37' }}>₹{total.toLocaleString()}</strong>
                </div>

                <button
                  onClick={() => alert('Redirect to checkout')}
                  style={styles.checkoutBtn}
                >
                  Proceed to Checkout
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
    textAlign: "center",
    marginBottom: "30px",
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

  cartItem: {
    display: "flex",
    alignItems: "center",
    padding: "16px 0",
    borderBottom: "1px solid #f0e8d5",
  },

  itemImage: {
    width: "90px",
    height: "90px",
    objectFit: "cover",
    borderRadius: "6px",
    marginRight: "16px",
  },

  itemDetails: {
    flex: 1,
  },

  itemName: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#222",
    margin: "0 0 8px",
    lineHeight: "1.4",
  },

  itemPrice: {
    fontSize: "16px",
    color: "#D4AF37",
    fontWeight: "700",
    margin: 0,
  },

  quantityControl: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginRight: "16px",
  },

  qtyBtn: {
    width: "32px",
    height: "32px",
    border: "1px solid #ddd",
    backgroundColor: "#fff",
    borderRadius: "4px",
    fontSize: "16px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  qtyInput: {
    width: "50px",
    height: "32px",
    textAlign: "center",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
  },

  removeBtn: {
    background: "none",
    border: "none",
    fontSize: "18px",
    cursor: "pointer",
    color: "#888",
    marginLeft: "auto",
  },

  orderSummary: {
    flex: "1",
    minWidth: "280px",
    backgroundColor: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
  },

  summaryTitle: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#222",
    marginBottom: "20px",
    textAlign: "center",
  },

  summaryRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 0",
    fontSize: "16px",
    color: "#333",
  },

  checkoutBtn: {
    width: "100%",
    padding: "14px",
    backgroundColor: "#D4AF37",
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
};

export default Cart;