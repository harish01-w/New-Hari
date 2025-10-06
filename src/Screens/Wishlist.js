import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from '../Screens/HeaderLayouts';
import Footer from '../Screens/FooterLayouts';

// Mock wishlist data — replace with real state/context later
const mockWishlist = [
  {
    id: 1,
    name: "Orange Kanchipuram Silk Saree",
    price: 23120,
    image: "https://via.placeholder.com/80?text=Orange+Saree",
    slug: "orange-kanchipuram-silk-saree"
  },
  {
    id: 2,
    name: "Emerald Green Banarasi Saree",
    price: 18999,
    image: "https://via.placeholder.com/80?text=Green+Banarasi",
    slug: "emerald-green-banarasi-saree"
  },
  {
    id: 3,
    name: "Royal Blue Tussar Saree",
    price: 15499,
    image: "https://via.placeholder.com/80?text=Blue+Tussar",
    slug: "royal-blue-tussar-saree"
  }
];

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const navigate = useNavigate();

  // Load wishlist from localStorage or API on mount
  useEffect(() => {
    // Simulate fetching from localStorage or API
    const savedWishlist = JSON.parse(localStorage.getItem('wishlist')) || mockWishlist;
    setWishlistItems(savedWishlist);
  }, []);

  const removeFromWishlist = (id) => {
    const updated = wishlistItems.filter(item => item.id !== id);
    setWishlistItems(updated);
    localStorage.setItem('wishlist', JSON.stringify(updated));
  };

  const handlePurchase = (item) => {
    // Redirect to product page or cart
    alert(`Purchasing: ${item.name}`);
    // navigate(`/product/${item.slug}`); // Uncomment for real flow
  };

  return (
    <>
      <Header />

      <div style={styles.page}>
        {/* Page Header */}
        <div style={styles.headerSection}>
          <h1 style={styles.title}>My Wishlist</h1>
          <p style={styles.subtitle}>This is your wishlist</p>

          <div style={styles.breadcrumb}>
            <span onClick={() => navigate("/")} style={styles.breadcrumbLink}>Home</span>
            <span style={styles.breadcrumbSeparator}>/  </span>
            <span style={styles.breadcrumbCurrent}>My Wishlist</span>
          </div>

          <button
            onClick={() => navigate(-1)}
            style={styles.goBackButton}
          >
            GO BACK
          </button>
        </div>

        {/* Wishlist Table */}
        <div style={styles.tableContainer}>
          <div style={styles.tableHeader}>
            <div style={styles.headerColProduct}>PRODUCT</div>
            <div style={styles.headerColPrice}>PRICE</div>
            <div style={styles.headerColActions}>ACTION</div>
          </div>

          {wishlistItems.length === 0 ? (
            <div style={styles.emptyState}>
              <p>Your wishlist is empty.</p>
              <button
                onClick={() => navigate('/')}
                style={styles.continueShoppingBtn}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            wishlistItems.map((item) => (
              <div key={item.id} style={styles.tableRow}>
                <div style={styles.productCell}>
                  <img src={item.image} alt={item.name} style={styles.productImage} />
                  <span style={styles.productName}>{item.name}</span>
                </div>
                <div style={styles.priceCell}>₹{item.price.toLocaleString()}</div>
                <div style={styles.actionCell}>
                  <button
                    onClick={() => handlePurchase(item)}
                    style={styles.purchaseButton}
                  >
                    PURCHASE
                  </button>
                  <button
                    onClick={() => removeFromWishlist(item.id)}
                    style={styles.deleteButton}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* WhatsApp Support Icon (Bottom Right) */}
      <div style={styles.whatsappIcon}>
        <a href="https://wa.me/1234567890" target="_blank" rel="noopener noreferrer">
          💬
        </a>
      </div>

      <Footer />
    </>
  );
};

// ✅ STYLES (Matched to Screenshot Design)
const styles = {
  page: {
    fontFamily: "'Playfair Display', serif",
    backgroundColor: "#fffaf0", // soft cream background like screenshot
    padding: "30px 20px",
    minHeight: "100vh",
  },

  headerSection: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
    paddingBottom: "20px",
    borderBottom: "1px solid #eee",
    position: "relative",
  },

  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#333",
    margin: 0,
  },

  subtitle: {
    fontSize: "14px",
    color: "#666",
    marginTop: "5px",
    marginBottom: "15px",
  },

  breadcrumb: {
    fontSize: "12px",
    color: "#888",
    marginTop: "10px",
  },

  breadcrumbLink: {
    color: "#000",
    textDecoration: "none",
    cursor: "pointer",
  },

  breadcrumbSeparator: {
    color: "#888",
    margin: "0 5px",
  },

  breadcrumbCurrent: {
    color: "#888",
    fontWeight: "500",
  },

  goBackButton: {
    padding: "8px 16px",
    backgroundColor: "transparent",
    border: "none",
    fontSize: "14px",
    color: "#333",
    cursor: "pointer",
    fontWeight: "600",
    textDecoration: "underline",
  },

  tableContainer: {
    width: "100%",
    maxWidth: "900px",
    margin: "0 auto",
    backgroundColor: "#fff",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },

  tableHeader: {
    display: "flex",
    backgroundColor: "#f9f2e0", // light beige header
    padding: "12px 20px",
    fontWeight: "600",
    fontSize: "14px",
    color: "#333",
    borderBottom: "1px solid #eee",
  },

  headerColProduct: {
    flex: "3",
    textAlign: "left",
  },

  headerColPrice: {
    flex: "1",
    textAlign: "center",
  },

  headerColActions: {
    flex: "1",
    textAlign: "center",
  },

  tableRow: {
    display: "flex",
    padding: "15px 20px",
    borderBottom: "1px solid #eee",
    alignItems: "center",
  },

  productCell: {
    flex: "3",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  productImage: {
    width: "60px",
    height: "60px",
    objectFit: "cover",
    borderRadius: "4px",
  },

  productName: {
    fontSize: "14px",
    color: "#333",
    fontWeight: "500",
  },

  priceCell: {
    flex: "1",
    textAlign: "center",
    fontSize: "14px",
    color: "#333",
  },

  actionCell: {
    flex: "1",
    display: "flex",
    justifyContent: "center",
    gap: "10px",
  },

  purchaseButton: {
    padding: "6px 16px",
    backgroundColor: "#fff",
    border: "1px solid #d4af37", // gold border
    color: "#d4af37",
    fontSize: "12px",
    fontWeight: "600",
    borderRadius: "4px",
    cursor: "pointer",
    transition: "background 0.2s",
  },

  purchaseButtonHover: {
    backgroundColor: "#d4af37",
    color: "#fff",
  },

  deleteButton: {
    background: "none",
    border: "none",
    fontSize: "16px",
    cursor: "pointer",
    color: "#666",
    transition: "color 0.2s",
  },

  deleteButtonHover: {
    color: "#c62828",
  },

  emptyState: {
    textAlign: "center",
    padding: "40px 20px",
    color: "#666",
  },

  continueShoppingBtn: {
    marginTop: "15px",
    padding: "8px 20px",
    backgroundColor: "#d4af37",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },

  whatsappIcon: {
    position: "fixed",
    bottom: "20px",
    right: "20px",
    width: "50px",
    height: "50px",
    backgroundColor: "#25D366",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontSize: "24px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    cursor: "pointer",
    zIndex: 1000,
  },
};

export default Wishlist;