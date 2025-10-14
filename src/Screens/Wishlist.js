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
  const navigate = useNavigate();

  // Extract CustomerId from JWT token
  const getCustomerIdFromToken = async () => {
    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        return null;
      }

      const decoded = jwtDecode(token);
      // Use "CustomerId" exactly as it appears in your token payload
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
          setError("You must be logged in to view your wishlist.");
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
              id: item.id, // wishlist entry ID
              productId: item.productId,
              name: item.prodName || "Unnamed Product",
              price: item.discountPrice ?? item.price ?? 0,
              originalPrice: item.price,
              image: images[0] || "https://via.placeholder.com/80?text=No+Image",
              categoryName: item.categoryName || ""
            };
          });

          setWishlistItems(mappedItems);
          localStorage.setItem('wishlist', JSON.stringify(mappedItems));
        } else {
          throw new Error(response.data.message || "Failed to load wishlist");
        }
      } catch (err) {
        console.error("Wishlist fetch error:", err);
        setError("Unable to load your wishlist. Please log in again.");
        const saved = JSON.parse(localStorage.getItem('wishlist')) || [];
        setWishlistItems(saved);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []); // Empty dependency array — runs once on mount

const removeFromWishlist = async (wishlistId, productId) => {
  try {
    const customerId = await getCustomerIdFromToken();
    if (!customerId) {
      alert("You must be logged in to remove items.");
      return;
    }

    // Call DELETE API
    await axios.post(`${API_BASE_URL}api/Category/DeleteWishlist`, {
      CustomerId: customerId,
      ProductId: productId
    });

    // On success: update UI and localStorage
    const updated = wishlistItems.filter(item => item.id !== wishlistId);
    setWishlistItems(updated);
    localStorage.setItem('wishlist', JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to remove from wishlist:", err);
    alert("Failed to remove item. Please try again.");
    // Revert UI if needed (optional)
  }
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
          {/* <p style={styles.subtitle}>This is your wishlist</p> */}
          <div style={styles.breadcrumb}>
            <span onClick={() => navigate("/")} style={styles.breadcrumbLink}>Home</span>
            <span style={styles.breadcrumbSeparator}>/</span>
            <span style={styles.breadcrumbCurrent}>My Wishlist</span>
          </div>
          <button onClick={() => navigate(-1)} style={styles.goBackButton}>
            GO BACK
          </button>
        </div>

        <div style={styles.tableContainer}>
          <div style={styles.tableHeader}>
            <div style={styles.headerColProduct}>PRODUCT</div>
            <div style={styles.headerColPrice}>PRICE</div>
            <div style={styles.headerColActions}>ACTION</div>
          </div>

          {error && (
            <div style={{ padding: '20px', color: 'red', textAlign: 'center' }}>
              {error}
            </div>
          )}

          {wishlistItems.length === 0 ? (
            <div style={styles.emptyState}>
              <p>Your wishlist is empty.</p>
              <button onClick={() => navigate('/')} style={styles.continueShoppingBtn}>
                Continue Shopping
              </button>
            </div>
          ) : (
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
          )}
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

// ✅ STYLES (same as your original)
const styles = {
  page: {
    fontFamily: "'Playfair Display', serif",
    backgroundColor: "#fffaf0",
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
};

export default Wishlist;