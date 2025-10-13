import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from '../Screens/HeaderLayouts';
import Footer from '../Screens/FooterLayouts';
import axios from "axios";
import API_BASE_URL from "./apiConfig"; 
import localforage from "localforage";
import { FiEye, FiShoppingBag, FiHeart } from "react-icons/fi";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [openSection, setOpenSection] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [showQuickActions, setShowQuickActions] = useState(false);

  // Check authentication status
  useEffect(() => {
    const checkAuth = async () => {
      const token = await localforage.getItem("jwtToken");
      setIsLoggedIn(!!token);
    };
    checkAuth();
  }, []);

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) {
        setError("Product ID is missing");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(`${API_BASE_URL}api/Category/GetProductWithRelated`, {
          params: { productId: id }
        });

        const data = response.data?.data || response.data;

        // Map main product
        const mainProduct = {
          id: data.product?.id || data.id,
          name: data.product?.prodName || data.prodName || "Unnamed Product",
          code: data.product?.prodCode || data.prodCode || "N/A",
          price: data.product?.price || data.price || 0,
          discountPrice: data.product?.discountPrice || data.discountPrice || null,
          description: data.product?.description || data.description || "No description available.",
          images: ((data.product?.imagePath || data.imagePath || "")
            .split(",")
            .map(img => img.trim())
            .filter(img => img)),
        };

        // Map related products
        const related = Array.isArray(data.relatedProducts)
          ? data.relatedProducts.map((item) => ({
              id: item.id,
              name: item.prodName || "Related Product",
              price: item.price || 0,
              discountPrice: item.discountPrice || null,
              image: (item.imagePath || "")
                .split(",")[0]
                ?.trim() || "https://via.placeholder.com/250/e0e0e0/999999?text=No+Image",
            }))
          : [];

        setProduct({ ...mainProduct, related });
        setSelectedImage(mainProduct.images[0] || "");
      } catch (err) {
        console.error("Failed to fetch product:", err);
        setError("Unable to load product details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  const addToCart = () => {
    alert(`Added ${product.name} to cart!`);
  };

  // Quick add to cart function
  const handleQuickAddToCart = (productId, productName) => {
    showCustomNotification(`Added ${productName} to cart!`, 'success');
    // Add your cart logic here
  };

  // Quick add to wishlist function
  const handleQuickAddToWishlist = async (productId, productName) => {
    if (!isLoggedIn) {
      showCustomNotification('Please login to add items to wishlist!', 'error');
      setTimeout(() => navigate('/login'), 1500);
      return;
    }

    try {
      setWishlistLoading(true);
      
      const customerId = await getCustomerIdFromToken();
      const authToken = await getAuthToken();
      const companyId = getCompanyId();

      if (!customerId || !authToken) {
        showCustomNotification('Please login to add items to wishlist!', 'error');
        setTimeout(() => navigate('/login'), 1500);
        return;
      }

      const wishlistData = {
        companyId: companyId,
        productId: parseInt(productId),
        customerIds: [parseInt(customerId)]
      };

      const response = await axios.post(
        `${API_BASE_URL}api/Category/AddToWishlist`,
        wishlistData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
          }
        }
      );

      if (response.data.statusCode === 200 || response.data.success) {
        showCustomNotification(`❤️ ${productName} added to wishlist!`, 'success');
      } else {
        showCustomNotification('Failed to add to wishlist', 'error');
      }

    } catch (error) {
      console.error('Quick wishlist error:', error);
      showCustomNotification('Failed to add to wishlist', 'error');
    } finally {
      setWishlistLoading(false);
    }
  };

  // Custom notification function
  const showCustomNotification = (message, type = 'success') => {
    setNotification({
      show: true,
      message: message,
      type: type
    });
    
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 3000);
  };

  // Improved function to get customer ID from JWT token
  const getCustomerIdFromToken = async () => {
    try {
      const token = await localforage.getItem("jwtToken");
      
      if (!token) {
        return null;
      }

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

  // Function to get company ID
  const getCompanyId = () => {
    return 1;
  };

  // Function to get the JWT token for authorization header
  const getAuthToken = async () => {
    return await localforage.getItem("jwtToken");
  };

  // Enhanced add to wishlist function
  const addToWishlist = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!product || !id) {
      showCustomNotification('Product information is missing!', 'error');
      return;
    }

    try {
      setWishlistLoading(true);

      const customerId = await getCustomerIdFromToken();
      const authToken = await getAuthToken();
      const companyId = getCompanyId();
      
      if (!customerId) {
        showCustomNotification('Unable to identify user. Please login again!', 'error');
        setTimeout(() => navigate('/login'), 1500);
        return;
      }

      if (!authToken) {
        showCustomNotification('Please login to add items to wishlist!', 'error');
        setTimeout(() => navigate('/login'), 1500);
        return;
      }

      const wishlistData = {
        companyId: companyId,
        productId: parseInt(id),
        customerIds: [parseInt(customerId)]
      };

      const response = await axios.post(
        `${API_BASE_URL}api/Category/AddToWishlist`,
        wishlistData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
          },
          timeout: 10000
        }
      );

      if (response.data.statusCode === 200 || response.data.success) {
        showCustomNotification('✅ Product added to wishlist successfully!', 'success');
        
        const localWishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
        if (!localWishlist.some(item => item.id === product.id)) {
          localStorage.setItem('wishlist', JSON.stringify([...localWishlist, product]));
        }
      } else {
        showCustomNotification('❌ ' + (response.data.message || 'Failed to add to wishlist'), 'error');
      }

    } catch (error) {
      console.error('Error adding to wishlist:', error);
      
      if (error.response) {
        const status = error.response.status;
        const errorMessage = error.response.data?.message || 'Failed to add to wishlist';
        
        if (status === 401) {
          showCustomNotification('🔐 Session expired. Please login again!', 'error');
          setTimeout(() => navigate('/login'), 1500);
        } else if (status === 400) {
          showCustomNotification('❌ ' + (errorMessage || 'Invalid request data'), 'error');
        } else if (status === 404) {
          showCustomNotification('❌ Wishlist service not found', 'error');
        } else if (status === 500) {
          showCustomNotification('❌ Server error. Please try again later.', 'error');
        } else {
          showCustomNotification('❌ ' + errorMessage, 'error');
        }
      } else if (error.request) {
        showCustomNotification('🌐 Network error. Please check your internet connection.', 'error');
      } else if (error.code === 'ECONNABORTED') {
        showCustomNotification('⏰ Request timeout. Please try again.', 'error');
      } else {
        showCustomNotification('❌ An unexpected error occurred. Please try again.', 'error');
      }
    } finally {
      setWishlistLoading(false);
    }
  };

  // Helper function to format price with discount display
  const renderPrice = (price, discountPrice) => {
    const hasDiscount = discountPrice && discountPrice < price;
    
    return (
      <div style={styles.priceContainer}>
        {hasDiscount ? (
          <>
            <span style={styles.originalPrice}>₹{parseInt(price).toLocaleString('en-IN')}</span>
            <span style={styles.discountPrice}>₹{parseInt(discountPrice).toLocaleString('en-IN')}</span>
            <span style={styles.discountBadge}>
              {Math.round(((price - discountPrice) / price) * 100)}% OFF
            </span>
          </>
        ) : (
          <span style={styles.normalPrice}>₹{parseInt(price).toLocaleString('en-IN')}</span>
        )}
      </div>
    );
  };

  // Related Product Card Component with Quick Actions
  const RelatedProductCard = ({ item }) => (
    <div 
      style={styles.relatedCard}
      onMouseEnter={() => setShowQuickActions(item.id)}
      onMouseLeave={() => setShowQuickActions(false)}
    >
      <div style={styles.imageContainer}>
        <img
          src={item.image}
          alt={item.name}
          style={styles.relatedImage}
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/200/e0e0e0/999999?text=Related";
          }}
        />
        
        {/* Quick Actions Overlay */}
        {showQuickActions === item.id && (
          <div style={styles.quickActions}>
            <button 
              style={styles.quickActionBtn}
              onClick={(e) => { 
                e.preventDefault(); 
                e.stopPropagation(); 
                navigate(`/product/${item.id}`);
              }}
              title="Quick View"
            >
              <FiEye size={16} />
            </button>
            <button 
              style={styles.quickActionBtn}
              onClick={() => handleQuickAddToCart(item.id, item.name)}
              title="Add to Cart"
            >
              <FiShoppingBag size={16} />
            </button>
            <button 
              style={styles.quickActionBtn}
              onClick={() => handleQuickAddToWishlist(item.id, item.name)}
              title="Add to Wishlist"
              disabled={wishlistLoading}
            >
              <FiHeart size={16} />
            </button>
          </div>
        )}
      </div>
      
      <h3 style={styles.relatedName}>{item.name.substring(0, 20)}...</h3>
      
      {renderPrice(item.price, item.discountPrice)}
      
      <button 
        style={styles.relatedBuyBtn}
        onClick={() => navigate(`/product/${item.id}`)}
      >
        BUY NOW
      </button>
    </div>
  );

  return (
    <>
      <Header />
      
      {/* Custom Notification */}
      {notification.show && (
        <div style={{
          ...styles.notification,
          backgroundColor: notification.type === 'success' ? '#4CAF50' : 
                          notification.type === 'error' ? '#f44336' : '#2196F3'
        }}>
          {notification.message}
        </div>
      )}

      <div style={styles.page}>
        <div style={styles.container}>
          {loading && <p style={{ textAlign: 'center', fontSize: '1.2rem', padding: '2rem' }}>Loading product...</p>}
          {error && <p style={{ textAlign: 'center', color: 'red', padding: '2rem' }}>{error}</p>}
          {!loading && !error && product && (
            <>
              {/* Breadcrumb */}
              <div style={styles.breadcrumb}>
                <span onClick={() => navigate("/")} style={styles.breadcrumbLink}>Home</span>
                <span style={styles.breadcrumbSeparator}> / </span>
                <span onClick={() => navigate("/ViewAllProducts?categoryId=13")} style={styles.breadcrumbLink}>View All Kanchipuram</span>
                <span style={styles.breadcrumbSeparator}> / </span>
                <span style={styles.breadcrumbCurrent}>{product.name}</span>
              </div>

              {/* Main Product Section */}
              <div style={styles.productLayout}>
                {/* Left: Images */}
                <div style={styles.imageSection}>
                  <img
                    src={selectedImage}
                    alt={product.name}
                    style={styles.mainImage}
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/600/e0e0e0/999999?text=Image+Error";
                    }}
                  />
                  <div style={styles.thumbnailGrid}>
                    {product.images.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt={`Thumbnail ${i + 1}`}
                        style={{
                          ...styles.thumbnail,
                          border: selectedImage === img ? '2px solid #D4AF37' : '2px solid transparent'
                        }}
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/80/e0e0e0/999999?text=Thumb";
                        }}
                        onClick={() => setSelectedImage(img)}
                      />
                    ))}
                  </div>
                </div>

                {/* Right: Info */}
                <div style={styles.infoSection}>
                  <h1 style={styles.productTitle}>{product.name}</h1>
                  <p style={styles.productCode}>Product Code: {product.code}</p>
                  
                  {renderPrice(product.price, product.discountPrice)}

                  <p style={styles.description}>{product.description}</p>

                  {/* Buttons */}
                  <div style={styles.buttonGroup}>
                    <button style={styles.buyNowBtn}>BUY NOW</button>
                    <button onClick={addToCart} style={styles.addToCartBtn}>ADD TO CART</button>
                  </div>

                  <div style={styles.customizeSection}>
                    <button style={styles.customizeBtn}>CUSTOMIZE YOUR SAREE</button>
                  </div>

                  <div style={styles.wishlistSection}>
                    <button 
                      onClick={(e) => addToWishlist(e)} 
                      style={{
                        ...styles.wishlistBtn,
                        opacity: wishlistLoading ? 0.7 : 1,
                        cursor: wishlistLoading ? 'not-allowed' : 'pointer'
                      }}
                      disabled={wishlistLoading}
                    >
                      {wishlistLoading ? (
                        <>
                          <span style={{ marginRight: '8px' }}>⏳</span>
                          ADDING TO WISHLIST...
                        </>
                      ) : (
                        '❤️ ADD TO WISHLIST'
                      )}
                    </button>
                    {wishlistLoading && (
                      <div style={styles.loadingText}>Please wait...</div>
                    )}
                  </div>

                  {/* Accordion Sections */}
                  <div style={styles.accordionSection}>
                    <div style={styles.accordionItem}>
                      <div 
                        style={styles.accordionHeader}
                        onClick={() => toggleSection('description')}
                      >
                        <span>Product Description</span>
                        <span>{openSection === 'description' ? '−' : '+'}</span>
                      </div>
                      {openSection === 'description' && (
                        <div style={styles.accordionContent}>
                          <p>{product.description}</p>
                        </div>
                      )}
                    </div>
                    
                    <div style={styles.accordionItem}>
                      <div 
                        style={styles.accordionHeader}
                        onClick={() => toggleSection('care')}
                      >
                        <span>Care Instructions</span>
                        <span>{openSection === 'care' ? '−' : '+'}</span>
                      </div>
                      {openSection === 'care' && (
                        <div style={styles.accordionContent}>
                          <p>Dry clean only. Store in a cool, dry place. Avoid direct sunlight.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Related Products */}
              {product.related && product.related.length > 0 && (
                <div style={styles.relatedSection}>
                  <h2 style={styles.relatedTitle}>Related Products</h2>
                  <div style={styles.relatedGrid}>
                    {product.related.map((item) => (
                      <RelatedProductCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              )}
            </>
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

  notification: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    color: 'white',
    padding: '15px 20px',
    borderRadius: '5px',
    zIndex: 10000,
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
    fontFamily: 'Arial, sans-serif',
    fontWeight: 'bold'
  },

  breadcrumb: {
    fontSize: "13px",
    color: "#888",
    marginBottom: "20px",
  },

  breadcrumbLink: {
    color: "#333",
    textDecoration: "none",
    cursor: "pointer",
  },

  breadcrumbSeparator: {
    color: "#aaa",
    margin: "0 6px",
  },

  breadcrumbCurrent: {
    color: "#D4AF37",
    fontWeight: "600",
  },

  productLayout: {
    display: "flex",
    gap: "40px",
    flexWrap: "wrap",
    marginBottom: "50px",
  },

  imageSection: {
    flex: "1",
    minWidth: "300px",
  },

  mainImage: {
    width: "100%",
    height: "auto",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    marginBottom: "16px",
  },

  thumbnailGrid: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },

  thumbnail: {
    width: "80px",
    height: "80px",
    objectFit: "cover",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "border 0.2s",
  },

  infoSection: {
    flex: "1",
    minWidth: "300px",
  },

  productTitle: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#222",
    margin: "0 0 8px",
  },

  productCode: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "12px",
  },

  // Price Styles
  priceContainer: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "20px",
    flexWrap: "wrap",
  },

  originalPrice: {
    fontSize: "20px",
    color: "#999",
    textDecoration: "line-through",
  },

  discountPrice: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#D4AF37",
  },

  normalPrice: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#D4AF37",
  },

  discountBadge: {
    backgroundColor: "#ff4444",
    color: "white",
    fontSize: "12px",
    fontWeight: "600",
    padding: "4px 8px",
    borderRadius: "4px",
  },

  description: {
    fontSize: "15px",
    color: "#555",
    lineHeight: "1.6",
    marginBottom: "20px",
  },

  buttonGroup: {
    display: "flex",
    gap: "12px",
    marginBottom: "20px",
  },

  buyNowBtn: {
    padding: "12px 24px",
    backgroundColor: "#D4AF37",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
  },

  addToCartBtn: {
    padding: "12px 24px",
    backgroundColor: "transparent",
    color: "#D4AF37",
    border: "1px solid #D4AF37",
    borderRadius: "6px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
  },

  customizeSection: {
    marginBottom: "20px",
  },

  customizeBtn: {
    padding: "12px 24px",
    backgroundColor: "transparent",
    color: "#D4AF37",
    border: "1px solid #D4AF37",
    borderRadius: "6px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
  },

  wishlistSection: {
    marginBottom: "20px",
  },

  wishlistBtn: {
    background: "none",
    border: "none",
    fontSize: "15px",
    color: "#D4AF37",
    cursor: "pointer",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 0",
  },

  loadingText: {
    fontSize: "12px",
    color: "#666",
    marginTop: "5px",
    fontStyle: "italic"
  },

  accordionSection: {
    marginTop: "20px",
  },

  accordionItem: {
    borderBottom: "1px solid #eee",
    marginBottom: "10px",
  },

  accordionHeader: {
    display: "flex",
    justifyContent: "space-between",
    padding: "12px 0",
    fontSize: "15px",
    color: "#333",
    cursor: "pointer",
    fontWeight: "600",
  },

  accordionContent: {
    padding: "12px 0 20px",
    fontSize: "14px",
    color: "#666",
    lineHeight: "1.6",
  },

  relatedSection: {
    marginTop: "50px",
  },

  relatedTitle: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#222",
    marginBottom: "20px",
    textAlign: "center",
  },

  relatedGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "20px",
  },

  relatedCard: {
    backgroundColor: "#fff",
    borderRadius: "8px",
    overflow: "hidden",
    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
    textAlign: "center",
    padding: "16px",
    transition: "transform 0.3s",
    position: "relative",
  },

  imageContainer: {
    position: "relative",
    overflow: "hidden",
    borderRadius: "6px",
  },

  relatedImage: {
    width: "100%",
    height: "200px",
    objectFit: "cover",
    marginBottom: "12px",
    borderRadius: "6px",
    transition: "transform 0.3s",
  },

  quickActions: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    display: "flex",
    gap: "8px",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    padding: "10px",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },

  quickActionBtn: {
    background: "none",
    border: "none",
    color: "#D4AF37",
    cursor: "pointer",
    padding: "8px",
    borderRadius: "4px",
    transition: "background 0.3s",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  relatedName: {
    fontSize: "14px",
    color: "#333",
    fontWeight: "600",
    margin: "12px 0 8px",
    lineHeight: "1.4",
    minHeight: "40px",
  },

  relatedBuyBtn: {
    padding: "8px 16px",
    backgroundColor: "#D4AF37",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
    marginTop: "10px",
  },
};

export default ProductDetail;