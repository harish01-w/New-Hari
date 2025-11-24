import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from '../Screens/HeaderLayouts';
import Footer from '../Screens/FooterLayouts';
import axios from "axios";
import API_BASE_URL from "../Screens/apiConfig";
import localforage from "localforage";
import { jwtDecode } from "jwt-decode";

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const navigate = useNavigate();

  // Extract CustomerId from JWT token
  const getCustomerIdFromToken = async () => {
    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        return null;
      }

      const decoded = jwtDecode(token);
      return decoded.CustomerId ? parseInt(decoded.CustomerId, 10) : null;
    } catch (err) {
      console.error("Failed to decode token:", err);
      return null;
    }
  };

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);
        setError(null);

        const customerId = await getCustomerIdFromToken();
        if (!customerId) {
          setShowLoginPopup(true);
          setLoading(false);
          return;
        }

        const response = await axios.get(`${API_BASE_URL}api/Category/GetCustomerWishlist`, {
          params: { customerId }
        });

        if (response.data.statusCode === 200) {
          const wishlistData = response.data.wishlist || [];

          const mappedItems = wishlistData.map(item => {
            const images = (item.imagePath || "")
              .split(",")
              .map(url => url.trim())
              .filter(url => url.length > 0);

            return {
              id: item.id,
              productId: item.productId,
              name: item.prodName || "Unnamed Product",
              price: item.discountPrice ?? item.price ?? 0,
              originalPrice: item.price,
              image: images[0] || "https://via.placeholder.com/80?text=No+Image",
              categoryName: item.categoryName || ""
            };
          });

          setWishlistItems(mappedItems);
        } else {
          throw new Error(response.data.message || "Failed to load wishlist");
        }
      } catch (err) {
        console.error("Wishlist fetch error:", err);
        setError("Unable to load your wishlist. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  const removeFromWishlist = async (wishlistId, productId) => {
    try {
      const customerId = await getCustomerIdFromToken();
      if (!customerId) {
        setShowLoginPopup(true);
        return;
      }

      await axios.post(`${API_BASE_URL}api/Category/DeleteWishlist`, {
        CustomerId: customerId,
        ProductId: productId
      });

      const updated = wishlistItems.filter(item => item.id !== wishlistId);
      setWishlistItems(updated);
    } catch (err) {
      console.error("Failed to remove from wishlist:", err);
      alert("Failed to remove item. Please try again.");
    }
  };

  const handleLoginRedirect = () => {
    setShowLoginPopup(false);
    navigate("/account"); // Fixed: redirect to account page instead of login
  };

  const handleClosePopup = () => {
    setShowLoginPopup(false);
  };

  const handlePurchase = (item) => {
    navigate(`/product/${item.productId}`);
  };

  if (loading) {
    return (
      <>
        <Header />
        <div style={styles.page}>
          <div style={{ textAlign: 'center', padding: '40px', fontSize: '18px' }}>
            Loading your wishlist...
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
        <div style={styles.headerSection}>
          <h1 style={styles.title}>My Wishlist</h1>
          <div style={styles.breadcrumb}>
            <span onClick={() => navigate("/")} style={styles.breadcrumbLink}>Home</span>
            <span style={styles.breadcrumbSeparator}>/</span>
            <span style={styles.breadcrumbCurrent}>My Wishlist</span>
          </div>
          <button onClick={() => navigate(-1)} style={styles.goBackButton}>
            GO BACK
          </button>
        </div>

        {/* Login Required Popup */}
        {showLoginPopup && (
          <div style={styles.popupOverlay}>
            <div style={styles.popupContent}>
              <h3 style={styles.popupTitle}>Login Required</h3>
              <p style={styles.popupMessage}>Please login to access your wishlist</p>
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

        <div style={styles.tableContainer}>
          <div style={styles.tableHeader}>
            <div style={styles.headerColProduct}>PRODUCT</div>
            <div style={styles.headerColPrice}>PRICE</div>
            <div style={styles.headerColActions}>ACTION</div>
          </div>

          {error && !showLoginPopup && (
            <div style={{ padding: '20px', color: 'red', textAlign: 'center' }}>
              {error}
            </div>
          )}

          {!showLoginPopup && wishlistItems.length === 0 ? (
            <div style={styles.emptyState}>
              <p>Your wishlist is empty.</p>
              <button onClick={() => navigate('/')} style={styles.continueShoppingBtn}>
                Continue Shopping
              </button>
            </div>
          ) : !showLoginPopup ? (
            wishlistItems.map((item) => (
              <div key={item.id} style={styles.tableRow}>
                <div style={styles.productCell}>
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    style={styles.productImage}
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/80?text=No+Image";
                    }}
                  />
                  <div>
                    <span style={styles.productName}>{item.name}</span>
                    {item.categoryName && (
                      <div style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                        {item.categoryName}
                      </div>
                    )}
                  </div>
                </div>
                <div style={styles.priceCell}>
                  ₹{Number(item.price).toLocaleString('en-IN')}
                  {item.originalPrice && item.originalPrice > item.price && (
                    <div style={{ fontSize: '12px', color: '#888', textDecoration: 'line-through' }}>
                      ₹{Number(item.originalPrice).toLocaleString('en-IN')}
                    </div>
                  )}
                </div>
                <div style={styles.actionCell}>
                  <button onClick={() => handlePurchase(item)} style={styles.purchaseButton}>
                    PURCHASE
                  </button>
                  <button 
                    onClick={() => removeFromWishlist(item.id, item.productId)} 
                    style={styles.deleteButton}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))
          ) : null}
        </div>
      </div>

      {/* WhatsApp Support */}
      <div style={styles.whatsappIcon}>
        <a href="https://wa.me/1234567890" target="_blank" rel="noopener noreferrer">
          💬
        </a>
      </div>

      <Footer />
    </>
  );
};

// Styles remain exactly the same as in your previous code
const styles = {
  page: {
    fontFamily: "'Playfair Display', serif",
    backgroundColor: "#fffaf0",
    padding: "30px 20px",
    minHeight: "100vh",
    position: 'relative',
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
    backgroundColor: "#f9f2e0",
    padding: "12px 20px",
    fontWeight: "600",
    fontSize: "14px",
    color: "#333",
    borderBottom: "1px solid #eee",
  },
  headerColProduct: { flex: "3", textAlign: "left" },
  headerColPrice: { flex: "1", textAlign: "center" },
  headerColActions: { flex: "1", textAlign: "center" },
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
    border: "1px solid #d4af37",
    color: "#d4af37",
    fontSize: "12px",
    fontWeight: "600",
    borderRadius: "4px",
    cursor: "pointer",
  },
  deleteButton: {
    background: "none",
    border: "none",
    fontSize: "16px",
    cursor: "pointer",
    color: "#666",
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

export default Wishlist;