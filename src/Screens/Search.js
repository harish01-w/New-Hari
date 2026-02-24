import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import { FiHeart, FiShoppingBag, FiCheck, FiX } from 'react-icons/fi';
import axios from "axios";
import API_BASE_URL from "./apiConfig";
import localforage from "localforage";
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';

const SearchPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [wishlist, setWishlist] = useState(new Set());
  const [wishlistLoading, setWishlistLoading] = useState(null);
  const [cartLoading, setCartLoading] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Updated Modal State
  const [modal, setModal] = useState({
    show: false,
    type: "success", // "success" | "error"
    title: "",
    message: "",
    autoClose: true,
    duration: 2000
  });

  // Close modal
  const closeModal = () => {
    setModal(prev => ({ ...prev, show: false }));
  };

  // Show modal helper with auto-close
  const showModal = (type, title, message, autoClose = true, duration = 2000) => {
    setModal({
      show: true,
      type,
      title,
      message,
      autoClose,
      duration
    });

    // Auto close after specified duration
    if (autoClose) {
      setTimeout(() => {
        closeModal();
      }, duration);
    }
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

  // Fetch wishlist from API
  const fetchWishlist = async () => {
    try {
      const customerId = await getCustomerIdFromToken();
      
      if (!customerId) {
        setWishlist(new Set());
        return;
      }

      const token = await localforage.getItem("jwtToken");
      
      const response = await axios.get(
        `${API_BASE_URL}api/Category/GetCurrentWishlist`,
        {
          params: {
            customerId: customerId,
            companyId: 1
          },
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.statusCode === 200 || response.data.statusCode === 260) {
        const activeWishlist = response.data.wishlist.filter(item => item.isActive);
        const wishlistIds = new Set(activeWishlist.map(item => item.productId));
        setWishlist(wishlistIds);
      } else {
        setWishlist(new Set());
      }
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      setWishlist(new Set());
    }
  };

  // Add to wishlist function
  const addToWishlist = async (productId) => {
    try {
      setWishlistLoading(productId);

      const customerId = await getCustomerIdFromToken();
      
      if (!customerId) {
        showModal("warning", "Login Required", "Please login to add items to wishlist");
        setTimeout(() => {
          navigate("/account");
        }, 2000);
        return;
      }

      const wishlistData = {
        companyId: 1,
        productId: productId,
        customerIds: [customerId]
      };

      const token = await localforage.getItem("jwtToken");
      
      const response = await axios.post(
        `${API_BASE_URL}api/Category/AddToWishlist`,
        wishlistData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.statusCode === 200 || response.data.statusCode === 209) {
        showModal("success", "", "Added To Wishlist Successfully!");
        await fetchWishlist();
      } else {
        throw new Error(response.data.message || "Failed to add to wishlist");
      }
    } catch (error) {
      console.error("Wishlist error:", error);
      const msg = error.response?.status === 401
        ? "Please login to add items to wishlist"
        : error.response?.data?.message || "Failed to add to wishlist";
      showModal("error", "Oops!", msg);
      if (error.response?.status === 401) {
        setTimeout(() => navigate("/account"), 2000);
      }
    } finally {
      setWishlistLoading(null);
    }
  };

  // Remove from wishlist function
  const removeFromWishlist = async (productId) => {
    try {
      setWishlistLoading(productId);
      
      const customerId = await getCustomerIdFromToken();
      if (!customerId) return;

      const token = await localforage.getItem("jwtToken");
      
      const response = await axios.post(
        `${API_BASE_URL}api/Category/DeleteWishlistItem`,
        {
          productId: productId,
          customerId: customerId
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.statusCode === 200) {
        showModal("success", "Success!", "Removed from wishlist!");
        await fetchWishlist();
      } else {
        throw new Error("Failed to remove from wishlist");
      }
    } catch (error) {
      console.error("Remove wishlist error:", error);
      showModal("error", "Oops!", "Failed to remove from wishlist");
    } finally {
      setWishlistLoading(null);
    }
  };

  // Toggle wishlist
  const toggleWishlist = async (productId) => {
    if (wishlist.has(productId)) {
      await removeFromWishlist(productId);
    } else {
      await addToWishlist(productId);
    }
  };

  // Add to cart function
  const addToCart = async (productId) => {
    try {
      setCartLoading(productId);

      const customerId = await getCustomerIdFromToken();
      
      if (!customerId) {
        showModal("warning", "Login Required", "Please login to add items to cart");
        setTimeout(() => {
          navigate("/account");
        }, 2000);
        return;
      }

      const token = await localforage.getItem("jwtToken");
      if (!token) {
        navigate("/account");
        return;
      }

      const cartData = {
        companyId: 1,
        productId: parseInt(productId),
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
        showModal("success", "", "Added To Cart Successfully!");
      } else {
        throw new Error(response.data?.message || "Failed to add to cart");
      }
    } catch (error) {
      console.error("Add to cart error:", error);
      const msg = error.response?.status === 401
        ? "Please login to add items to cart"
        : error.response?.data?.message || "Failed to add to cart";
      showModal("error", "Oops!", msg);
      if (error.response?.status === 401) {
        setTimeout(() => navigate("/account"), 2000);
      }
    } finally {
      setCartLoading(null);
    }
  };

  // --- Search Logic ---
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q");
    if (q) setSearchQuery(q);
  }, [location.search]);

  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const performSearch = async (query) => {
    if (!query.trim()) { setProducts([]); return; }
    setLoading(true); setError("");
    try {
      const response = await axios.get(`${API_BASE_URL}api/Category/SearchProducts`, {
        params: { searchpro: query, companyId: 1 }
      });
      const apiProducts = response.data?.data || [];
      const mappedProducts = apiProducts.map(item => {
        const images = (item.imagePath || "").split(",").map(img => img.trim()).filter(Boolean);
        const firstImage = images[0] || "https://via.placeholder.com/250/e0e0e0/999999?text=No+Image";
        return {
          id: item.id,
          name: item.prodName || "Unnamed Product",
          price: item.discountPrice ?? item.price ?? 0,
          image: firstImage,
          originalPrice: item.price,
          inStock: item.stockQty !== 0
        };
      });
      setProducts(mappedProducts);
    } catch (err) {
      console.error("Search API Error:", err);
      setError("No products Avalible");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (debouncedQuery.trim()) {
      performSearch(debouncedQuery.trim());
      navigate(`/search?q=${encodeURIComponent(debouncedQuery.trim())}`, { replace: true });
    } else if (location.search) {
      navigate("/search", { replace: true });
    }
  }, [debouncedQuery, navigate]);

  useEffect(() => { fetchWishlist(); }, []);

  // Handlers
  const handleSearch = (e) => e.preventDefault();
  const handleProductClick = (productId) => navigate(`/product/${productId}`);
  const handleAddToCart = async (e, productId) => { e.stopPropagation(); await addToCart(productId); };
  const handleWishlistClick = async (e, productId) => { e.stopPropagation(); await toggleWishlist(productId); };

  const popularTerms = ["Kanjivaram", "Banaras", "Tussar", "Raw Silk", "Soft Silk"];

  // Get modal styles based on type
  const getModalStyles = () => {
    const baseStyle = {
      ...styles.modal,
      ...(modal.type === 'success' && styles.successModal),
      ...(modal.type === 'error' && styles.errorModal),
      ...(modal.type === 'warning' && styles.warningModal),
    };
    return baseStyle;
  };

  // Get icon based on modal type
  const getModalIcon = () => {
    switch (modal.type) {
      case 'success':
        return (
          <div style={styles.successIcon}>
            <FiCheck size={28} />
          </div>
        );
      case 'error':
        return (
          <div style={styles.errorIcon}>
            <FiX size={28} />
          </div>
        );
      case 'warning':
        return (
          <div style={styles.warningIcon}>
            <FiX size={28} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Header />
      
      {/* ✅ Updated Modal Popup - No OK button, auto-close */}
     {modal.show && (
                <div style={styles.modalOverlay}>
                  <div style={styles.modal}>
                    <div style={styles.modalContent}>
                      {/* Success Icon for success modals */}
                      {modal.type === "success" && (
                        <div style={styles.successIcon}>
                          <FiCheck size={25} />
                        </div>
                      )}
                      
                      {/* Warning/Error Icon for other modals */}
                      {modal.type !== "success" && (
                        <div style={modal.type === "warning" ? styles.warningIcon : styles.errorIcon}>
                          {modal.type === "warning" ? "⚠️" : "❌"}
                        </div>
                      )}
                      
                      <h3 style={styles.modalTitle}>{modal.title}</h3>
                      <p style={styles.modalMessage}>{modal.message}</p>
                      {/* Remove the OK button since modal auto-closes */}
                    </div>
                  </div>
                </div>
              )}

      <div style={styles.page}>
        <main style={styles.main}>
          <div style={styles.searchContainer}>
            {/* Page Header */}
            <div style={styles.pageHeader}>
              <h1 style={styles.heading}>Search</h1>
              <p style={styles.subheading}>Discover your perfect saree</p>
              <div style={styles.breadcrumb}>
                <span onClick={() => navigate("/")} style={styles.breadcrumbLink}>Home</span>
                <span style={styles.breadcrumbSeparator}> / </span>
                <span style={styles.breadcrumbCurrent}>Search</span>
              </div>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} style={styles.searchForm}>
              <input
                type="text"
                placeholder="Search by saree type, color, or occasion..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={styles.searchInput}
              />
              <button type="submit" style={styles.searchButton}>
                Search
              </button>
            </form>

            {/* Loading / Results / Error */}
            {loading && <p style={styles.loading}>Searching...</p>}
            {error && <p style={styles.error}>{error}</p>}

            {!loading && !error && products.length > 0 && (
              <div style={styles.resultsSection}>
                <h3 style={styles.resultsHeading}>Results for "{searchQuery}"</h3>
                <div style={styles.productGrid}>
                  {products.map((product) => (
                    <div 
                      key={product.id} 
                      style={styles.productCard}
                      onClick={() => handleProductClick(product.id)}
                    >
                      <div style={styles.imageWrapper}>
                        <ProductImageWithWatermark
                          src={product.image}
                          alt={product.name}
                          style={styles.productImage}
                          watermarkText="Hari Silks"
                          watermarkOpacity={0.3}
                          watermarkFontSize="24px"
                          onError={(e) => {
                            e.target.src = "https://via.placeholder.com/250/e0e0e0/999999?text=Image+Error";
                          }}
                        />
                        <button
                          onClick={(e) => handleWishlistClick(e, product.id)}
                          style={{
                            ...styles.heartIcon,
                            color: wishlist.has(product.id) ? "#e74c3c" : "#888",
                            opacity: wishlistLoading === product.id ? 0.5 : 1
                          }}
                          disabled={wishlistLoading === product.id}
                        >
                          <FiHeart
                            size={20}
                            color={wishlist.has(product.id) ? "#e74c3c" : "#888"}
                            style={{
                              fill: wishlist.has(product.id) ? "#e74c3c" : "none",
                              transition: "fill 0.2s, color 0.2s"
                            }}
                          />
                          {wishlistLoading === product.id && (
                            <div style={styles.loadingSpinner}></div>
                          )}
                        </button>
                      </div>
                      <h4 style={styles.productName}>{product.name}</h4>
                      <p style={styles.productPrice}>₹{product.price.toLocaleString()}</p>
                      <button
                        style={{
                          ...styles.addToCartBtn,
                          opacity: cartLoading === product.id ? 0.5 : 1
                        }}
                        onClick={(e) => handleAddToCart(e, product.id)}
                        disabled={cartLoading === product.id}
                      >
                        {cartLoading === product.id ? (
                          <div style={styles.loadingSpinner}></div>
                        ) : (
                          <>
                            <FiShoppingBag size={14} /> Add to Cart
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!loading && !error && products.length === 0 && searchQuery && (
              <p style={styles.noResults}>No sarees found for "{searchQuery}"</p>
            )}

            {/* Popular Search Terms */}
            <div style={styles.popularTerms}>
              <p style={styles.popularLabel}>Popular Searches</p>
              <div style={styles.termsList}>
                {popularTerms.map((term, index) => (
                  <span
                    key={index}
                    onClick={() => setSearchQuery(term)}
                    style={styles.term}
                  >
                    {term}
                  </span>
                ))}
              </div>
            </div>

            {/* Go Back Link */}
            <div style={styles.goBack}>
              <span onClick={() => navigate(-1)} style={styles.goBackLink}>
                GO BACK
              </span>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </>
  );
};

// ✅ UPDATED STYLES - No OK button, auto-close with progress bar
const styles = {
  page: {
    fontFamily: "'Playfair Display', serif",
    backgroundColor: "#fdfaf5",
    minHeight: "100vh",
    margin: 0,
    padding: 0,
  },
  main: {
    display: "flex",
    justifyContent: "center",
    padding: "40px 20px 30px",
  },
  searchContainer: {
    width: "100%",
    maxWidth: "1200px",
    padding: "30px",
    backgroundColor: "#fff",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    borderRadius: "12px",
    textAlign: "center",
  },

  // ✅ Updated Modal Styles - No OK button, auto-close
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backdropFilter: "blur(2px)"
  },
  modal: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    textAlign: "center",
    boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
    maxWidth: "320px",
    width: "85%",
    animation: "fadeIn 0.3s ease-out",
    overflow: "hidden"
  },
  modalContent: {
    padding: "25px 20px",
  },
  successIcon: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: "#4CAF50",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 15px",
    color: "white",
  },
  warningIcon: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    backgroundColor: "#FF9800",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 15px",
    fontSize: "24px",
  },
  errorIcon: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    backgroundColor: "#F44336",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 15px",
    fontSize: "24px",
  },
  modalTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#2c2c2c",
    margin: "0 0 12px",
    lineHeight: "1.3"
  },
  modalMessage: {
    fontSize: "14px",
    color: "#555",
    marginBottom: "20px",
    lineHeight: "1.4"
  },
  progressBar: {
    height: "3px",
    backgroundColor: "#f0f0f0",
    width: "100%",
    position: "relative",
  },
  progressFill: {
    height: "100%",
    width: "100%",
    transformOrigin: "left",
  },

  // Rest of the styles remain the same
  pageHeader: { marginBottom: "25px", textAlign: "left" },
  heading: { fontSize: "28px", fontWeight: "700", color: "#2c2c2c", margin: 0 },
  subheading: { fontSize: "15px", color: "#777", marginBottom: "15px", fontStyle: "italic" },
  breadcrumb: { fontSize: "13px", color: "#888" },
  breadcrumbLink: { color: "#333", textDecoration: "none", cursor: "pointer", fontWeight: "500" },
  breadcrumbSeparator: { color: "#aaa", margin: "0 6px" },
  breadcrumbCurrent: { color: "#D4AF37", fontWeight: "600" },
  searchForm: { display: "flex", gap: "12px", marginBottom: "30px" },
  searchInput: {
    flex: 1,
    padding: "14px 18px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "15px",
    fontFamily: "'Playfair Display', serif",
    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.05)",
  },
  searchButton: {
    padding: "14px 24px",
    backgroundColor: "#D4AF37",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },
  loading: { color: "#555", fontSize: "15px", margin: "25px 0", fontStyle: "italic" },
  error: {
    color: "#b8860b",
    fontSize: "15px",
    margin: "25px 0",
    padding: "12px",
    backgroundColor: "rgba(212,175,55,0.10)",
    borderRadius: "8px",
    borderLeft: "4px solid #D4AF37"
  },
  noResults: { color: "#D4AF37", fontSize: "16px", margin: "25px 0", fontStyle: "italic" },
  resultsSection: { marginTop: "20px", textAlign: "left" },
  resultsHeading: {
    fontSize: "20px",
    marginBottom: "20px",
    color: "#333",
    borderBottom: "1px solid #eee",
    paddingBottom: "8px",
  },
  productGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: "25px",
    justifyContent: "center",
  },
  productCard: {
    textAlign: "center",
    padding: "16px",
    borderRadius: "10px",
    transition: "transform 0.3s, box-shadow 0.3s",
    backgroundColor: "#fcfaf6",
    border: "1px solid #f0e8d5",
    cursor: "pointer",
    position: "relative",
  },
  imageWrapper: { position: "relative", marginBottom: "12px" },
  productImage: {
    width: "100%",
    height: "100px",
    objectFit: "cover",
    borderRadius: "8px",
    backgroundColor: "#f9f5ee",
  },
  heartIcon: {
    position: "absolute",
    top: "10px",
    right: "10px",
    background: "white",
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #eee",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  productName: {
    fontSize: "15px",
    margin: "12px 0 8px",
    color: "#222",
    fontWeight: "600",
    lineHeight: "1.4",
    minHeight: "40px",
  },
  productPrice: { fontSize: "18px", fontWeight: "700", color: "#D4AF37", margin: "0 0 12px" },
  addToCartBtn: {
    padding: "8px 16px",
    backgroundColor: "transparent",
    color: "#D4AF37",
    border: "1px solid #D4AF37",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    margin: "0 auto",
    minWidth: "120px",
    transition: "all 0.2s",
  },
  popularTerms: { marginTop: "35px", textAlign: "center" },
  popularLabel: { fontSize: "15px", color: "#555", marginBottom: "12px", fontWeight: "600" },
  termsList: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "16px" },
  term: {
    color: "#D4AF37",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    padding: "4px 10px",
    borderRadius: "20px",
    border: "1px solid #D4AF37",
  },
  goBack: { marginTop: "30px", textAlign: "right" },
  goBackLink: {
    color: "#D4AF37",
    textDecoration: "underline",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },
};

// ✅ Inject animations
if (!document.getElementById("search-page-styles")) {
  const styleSheet = document.createElement("style");
  styleSheet.id = "search-page-styles";
  styleSheet.innerText = `
    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes slideIn {
      from { opacity: 0; transform: translateY(-20px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes shrink {
      from { transform: scaleX(1); }
      to { transform: scaleX(0); }
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(styleSheet);
}

export default SearchPage;