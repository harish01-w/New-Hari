import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from '../Screens/HeaderLayouts';
import Footer from '../Screens/FooterLayouts';
import axios from "axios";
import API_BASE_URL from "../Screens/apiConfig";
import localforage from "localforage";
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const navigate = useNavigate();


  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Get CustomerId from sessionStorage
  const getCustomerIdFromSession = () => {
    try {
      const customerId = sessionStorage.getItem("customerId");
      return customerId ? parseInt(customerId, 10) : null;
    } catch (err) {
      console.error("Failed to get customerId:", err);
      return null;
    }
  };

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);
        setError(null);

        let customerId = getCustomerIdFromSession();
        if (!customerId) {
          customerId = await localforage.getItem("customerId");
        }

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
        if (err.response?.status === 404 || err.message?.includes("404")) {
          setWishlistItems([]);
        } else {
          setError("Unable to load your wishlist. Please try again later.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  const removeFromWishlist = async (wishlistId, productId) => {
    try {
      let customerId = getCustomerIdFromSession();
      if (!customerId) {
        customerId = await localforage.getItem("customerId");
      }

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
    navigate("/account");
  };

  const handleClosePopup = () => {
    setShowLoginPopup(false);
  };

  const showModal = (type, title, message) => {
    // You can replace this with your preferred modal/notification system
    alert(`${title}: ${message}`);
  };

  const handleAddToCart = async (product) => {
    try {
      let customerId = getCustomerIdFromSession();
      if (!customerId) {
        customerId = await localforage.getItem("customerId");
      }

      if (!customerId) {
        setShowLoginPopup(true);
        return;
      }

      const token = await localforage.getItem("jwtToken");

      const cartData = {
        companyId: 1,
        productId: parseInt(product.productId),
        customerIds: [parseInt(customerId)],
        quantity: 1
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

      if (response.data?.statusCode === 200 || response.status === 200) {
        // Redirect to view cart without showing success message
        navigate("/viewCart");
      } else {
        throw new Error(response.data?.message || "Failed to add to cart");
      }
    } catch (error) {
      console.error("Add to cart error:", error);
      // Redirect to login on auth error, otherwise just log the error
      if (error.response?.status === 401) {
        setShowLoginPopup(true);
      }
      // No alert shown for other errors
    }
  };

  const handleBuyNow = (item) => {
    handleAddToCart(item);
  };

  if (loading) {
    return (
      <>
        <Header />
        <div style={styles.page}>
          <div style={{
            textAlign: 'center',
            padding: isMobile ? '20px' : '40px',
            fontSize: isMobile ? '16px' : '18px'
          }}>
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
        <div style={isMobile ? styles.mobileHeaderSection : styles.headerSection}>
          <div>
            <h1 style={isMobile ? styles.mobileTitle : styles.title}>My Wishlist</h1>
            <div style={isMobile ? styles.mobileBreadcrumb : styles.breadcrumb}>
              <span onClick={() => navigate("/")} style={styles.breadcrumbLink}>Home</span>
              <span style={styles.breadcrumbSeparator}>/</span>
              <span style={styles.breadcrumbCurrent}>My Wishlist</span>
            </div>
          </div>
          <button onClick={() => navigate(-1)} style={isMobile ? styles.mobileGoBackButton : styles.goBackButton}>
            GO BACK
          </button>
        </div>

        {/* Login Required Popup */}
        {showLoginPopup && (
          <div style={styles.popupOverlay}>
            <div style={isMobile ? styles.mobilePopupContent : styles.popupContent}>
              <h3 style={isMobile ? styles.mobilePopupTitle : styles.popupTitle}>Login Required</h3>
              <p style={isMobile ? styles.mobilePopupMessage : styles.popupMessage}>Please login to access your wishlist</p>
              <div style={isMobile ? styles.mobilePopupButtons : styles.popupButtons}>
                <button
                  onClick={handleLoginRedirect}
                  style={isMobile ? styles.mobileLoginButton : styles.loginButton}
                >
                  Login to Your Account
                </button>
                <button
                  onClick={handleClosePopup}
                  style={isMobile ? styles.mobileCancelButton : styles.cancelButton}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div style={isMobile ? styles.mobileTableContainer : styles.tableContainer}>
          {/* Table Header - Show for both desktop and mobile */}
          <div style={isMobile ? styles.mobileTableHeader : styles.tableHeader}>
            <div style={isMobile ? styles.mobileHeaderColProduct : styles.headerColProduct}>PRODUCT</div>
            <div style={isMobile ? styles.mobileHeaderColPrice : styles.headerColPrice}>PRICE</div>
            <div style={isMobile ? styles.mobileHeaderColActions : styles.headerColActions}>ACTION</div>
          </div>

          {error && !showLoginPopup && (
            <div style={isMobile ? styles.mobileError : styles.desktopError}>
              {error}
            </div>
          )}

          {!showLoginPopup && wishlistItems.length === 0 ? (
            <div style={isMobile ? styles.mobileEmptyState : styles.emptyState}>
              <p style={isMobile ? { fontSize: '16px', marginBottom: '15px' } : {}}>Your wishlist is empty.</p>
              <button onClick={() => navigate('/')} style={isMobile ? styles.mobileContinueShoppingBtn : styles.continueShoppingBtn}>
                Continue Shopping
              </button>
            </div>
          ) : !showLoginPopup ? (
            wishlistItems.map((item) => (
              isMobile ? (
                // Mobile Card View
                <div key={item.id} style={styles.mobileCard}>
                  <div style={styles.mobileProductSection}>
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <img
                        src={item.image}
                        alt={item.name}
                        style={styles.mobileProductImage}
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/80?text=No+Image";
                        }}
                      />
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none',
                        zIndex: 2,
                      }}>
                        <span style={{
                          fontSize: '10px',
                          fontWeight: '700',
                          color: 'rgba(255, 255, 255, 0.3)',
                          textShadow: '1px 1px 2px rgba(0, 0, 0, 0.3)',
                          transform: 'rotate(-45deg)',
                          whiteSpace: 'nowrap',
                          letterSpacing: '1px',
                        }}>Hari Silks</span>
                      </div>
                    </div>
                    <div style={styles.mobileProductInfo}>
                      <span style={styles.mobileProductName}>{item.name}</span>
                      {item.categoryName && (
                        <div style={styles.mobileCategoryName}>
                          {item.categoryName}
                        </div>
                      )}
                      <div style={styles.mobilePrice}>
                        ₹{Number(item.price).toLocaleString('en-IN')}
                        {item.originalPrice && item.originalPrice > item.price && (
                          <span style={styles.mobileOriginalPrice}>
                            ₹{Number(item.originalPrice).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div style={styles.mobileActionSection}>
                    <button onClick={() => handleBuyNow(item)} style={styles.mobilePurchaseButton}>
                      BUY NOW
                    </button>
                    <button
                      onClick={() => removeFromWishlist(item.id, item.productId)}
                      style={styles.mobileDeleteButton}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ) : (
                // Desktop Table View
                <div key={item.id} style={styles.tableRow}>
                  <div style={styles.productCell}>
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <img
                        src={item.image}
                        alt={item.name}
                        style={styles.productImage}
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/80?text=No+Image";
                        }}
                      />
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none',
                        zIndex: 2,
                      }}>
                        <span style={{
                          fontSize: '8px',
                          fontWeight: '700',
                          color: 'rgba(255, 255, 255, 0.3)',
                          textShadow: '1px 1px 2px rgba(0, 0, 0, 0.3)',
                          transform: 'rotate(-45deg)',
                          whiteSpace: 'nowrap',
                          letterSpacing: '0.5px',
                        }}>Hari Silks</span>
                      </div>
                    </div>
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
                    <button onClick={() => handleBuyNow(item)} style={styles.purchaseButton}>
                      BUY NOW
                    </button>
                    <button
                      onClick={() => removeFromWishlist(item.id, item.productId)}
                      style={styles.deleteButton}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              )
            ))
          ) : null}
        </div>
      </div>

      {/* WhatsApp Support */}
      <div style={isMobile ? styles.mobileWhatsappIcon : styles.whatsappIcon}>
        <a href="https://wa.me/1234567890" target="_blank" rel="noopener noreferrer">
          💬
        </a>
      </div>

      <Footer />
    </>
  );
};

// Updated Styles with Mobile Responsiveness including mobile table header
const styles = {
  page: {
    fontFamily: "'Playfair Display', serif",
    backgroundColor: "#fffaf0",
    padding: "20px 15px",
    minHeight: "100vh",
    position: 'relative',
  },

  // Desktop Header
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
  breadcrumb: {
    fontSize: "12px",
    color: "#888",
    marginTop: "10px",
  },

  // Mobile Header
  mobileHeaderSection: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "15px",
    paddingBottom: "15px",
    borderBottom: "1px solid #eee",
  },
  mobileTitle: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#333",
    margin: 0,
  },
  mobileBreadcrumb: {
    fontSize: "11px",
    color: "#888",
    marginTop: "5px",
  },

  // Common Header Styles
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
  mobileGoBackButton: {
    padding: "6px 12px",
    backgroundColor: "transparent",
    border: "none",
    fontSize: "12px",
    color: "#333",
    cursor: "pointer",
    fontWeight: "600",
    textDecoration: "underline",
    whiteSpace: "nowrap",
  },

  // Desktop Table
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
    borderTopLeftRadius: "8px",
    borderTopRightRadius: "8px",
  },
  headerColProduct: { flex: "3", textAlign: "left" },
  headerColPrice: { flex: "1", textAlign: "center" },
  headerColActions: { flex: "1", textAlign: "center" },

  // Mobile Table Header
  mobileTableHeader: {
    display: "flex",
    backgroundColor: "#f9f2e0",
    padding: "10px 15px",
    fontWeight: "600",
    fontSize: "12px",
    color: "#333",
    borderBottom: "1px solid #eee",
    borderTopLeftRadius: "8px",
    borderTopRightRadius: "8px",
  },
  mobileHeaderColProduct: { flex: "3", textAlign: "left" },
  mobileHeaderColPrice: { flex: "1", textAlign: "center" },
  mobileHeaderColActions: { flex: "1", textAlign: "center" },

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

  // Mobile Card View
  mobileTableContainer: {
    width: "100%",
    margin: "0 auto",
    backgroundColor: "#fff",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  mobileCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px",
    borderBottom: "1px solid #eee",
  },
  mobileProductSection: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flex: 1,
  },
  mobileProductImage: {
    width: "50px",
    height: "50px",
    objectFit: "cover",
    borderRadius: "4px",
  },
  mobileProductInfo: {
    flex: 1,
  },
  mobileProductName: {
    fontSize: "14px",
    color: "#333",
    fontWeight: "500",
    lineHeight: "1.3",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  mobileCategoryName: {
    fontSize: "11px",
    color: "#888",
    marginTop: "2px",
  },
  mobilePrice: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#333",
    marginTop: "4px",
  },
  mobileOriginalPrice: {
    fontSize: "11px",
    color: "#888",
    textDecoration: "line-through",
    marginLeft: "8px",
  },
  mobileActionSection: {
    display: "flex",
    gap: "8px",
    marginLeft: "10px",
  },

  // Buttons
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
  mobilePurchaseButton: {
    padding: "6px 12px",
    backgroundColor: "#fff",
    border: "1px solid #d4af37",
    color: "#d4af37",
    fontSize: "11px",
    fontWeight: "600",
    borderRadius: "4px",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  deleteButton: {
    background: "none",
    border: "none",
    fontSize: "16px",
    cursor: "pointer",
    color: "#666",
  },
  mobileDeleteButton: {
    background: "none",
    border: "none",
    fontSize: "14px",
    cursor: "pointer",
    color: "#666",
    padding: "4px",
  },

  // Empty States
  emptyState: {
    textAlign: "center",
    padding: "40px 20px",
    color: "#666",
  },
  mobileEmptyState: {
    textAlign: "center",
    padding: "30px 20px",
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
  mobileContinueShoppingBtn: {
    marginTop: "10px",
    padding: "10px 20px",
    backgroundColor: "#d4af37",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },

  // Error Messages
  desktopError: {
    padding: '20px',
    color: 'red',
    textAlign: 'center'
  },
  mobileError: {
    padding: '15px',
    color: 'red',
    textAlign: 'center',
    fontSize: '14px'
  },

  // WhatsApp Icons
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
  mobileWhatsappIcon: {
    position: "fixed",
    bottom: "15px",
    right: "15px",
    width: "45px",
    height: "45px",
    backgroundColor: "#25D366",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontSize: "20px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    cursor: "pointer",
    zIndex: 1000,
  },

  // Popup Styles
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
    padding: '20px',
  },
  popupContent: {
    backgroundColor: 'white',
    padding: '40px 30px',
    borderRadius: '12px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    textAlign: 'center',
    maxWidth: '380px',
    width: '100%',
    border: '1px solid #e0e0e0',
  },
  mobilePopupContent: {
    backgroundColor: 'white',
    padding: '30px 20px',
    borderRadius: '12px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    textAlign: 'center',
    width: '100%',
    maxWidth: '320px',
    border: '1px solid #e0e0e0',
  },
  popupTitle: {
    fontSize: '22px',
    fontWeight: 'bold',
    marginBottom: '15px',
    color: '#333',
    fontFamily: 'Arial, sans-serif',
  },
  mobilePopupTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '12px',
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
  mobilePopupMessage: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '25px',
    lineHeight: '1.4',
    fontFamily: 'Arial, sans-serif',
  },
  popupButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    justifyContent: 'center',
  },
  mobilePopupButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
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
  },
  mobileLoginButton: {
    padding: '12px 20px',
    backgroundColor: 'rgb(212, 175, 55)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    width: '100%',
    fontFamily: 'Arial, sans-serif',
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
  },
  mobileCancelButton: {
    padding: '12px 20px',
    backgroundColor: 'transparent',
    color: '#666',
    border: '1px solid #ddd',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    width: '100%',
    fontFamily: 'Arial, sans-serif',
  },
};

export default Wishlist;