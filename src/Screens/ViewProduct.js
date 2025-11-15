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
const [wishlist, setWishlist] = useState([]); // Store wishlist data
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [openSection, setOpenSection] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [wishlistItems, setWishlistItems] = useState([]); // Store wishlist items
  const [wishlistLoadingState, setWishlistLoadingState] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  // Better fallback image using data URI
  const getFallbackImage = () => {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%23f5f5f5'/%3E%3Cpath d='M150 100L120 150L150 200L180 150L150 100Z' fill='%23ddd'/%3E%3Ctext x='150' y='250' text-anchor='middle' font-family='Arial' font-size='12' fill='%23999'%3ENo Image%3C/text%3E%3C/svg%3E";
  };
 // Fetch wishlist when component mounts and when customer logs in/out
  useEffect(() => {
    fetchWishlist();
  }, []);
  // Check authentication status and fetch wishlist
  useEffect(() => {
    const checkAuthAndFetchWishlist = async () => {
      const token = await localforage.getItem("jwtToken");
      const isAuthenticated = !!token;
      setIsLoggedIn(isAuthenticated);

      if (isAuthenticated) {
        await fetchWishlistItems();
      }
    };
    checkAuthAndFetchWishlist();
  }, []);
  
  const fetchWishlist = async () => {
    try {
      const customerId = await getCustomerIdFromToken();
      
      if (!customerId) {
        setWishlist([]);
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
        // Filter only active wishlist items
        const activeWishlist = response.data.wishlist.filter(item => item.isActive);
        setWishlist(activeWishlist);
      } else {
        setWishlist([]);
      }
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      setWishlist([]);
    }
  };
  // Fetch wishlist items from API
 // Fetch wishlist items from API
const fetchWishlistItems = async () => {
  try {
    setWishlistLoadingState(true);
    const customerId = await getCustomerIdFromToken();
    const token = await getAuthToken();
    const companyId = getCompanyId();

    if (!customerId || !token) {
      return;
    }

    const response = await axios.get(
      `${API_BASE_URL}api/Category/GetCurrentWishlist`,
      {
        params: {
          companyId: companyId,
          customerId: parseInt(customerId)
        },
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    console.log('Wishlist API Response:', response.data); // Debug log

    if (response.data && response.data.wishlist) {
      // Extract product IDs from wishlist response
      const wishlistProductIds = response.data.wishlist
        .filter(item => item.isActive) // Only include active items
        .map(item => item.productId.toString()); // Convert to string for consistent comparison
      
      console.log('Extracted Wishlist Product IDs:', wishlistProductIds); // Debug log
      setWishlistItems(wishlistProductIds);
    }
  } catch (error) {
    console.error('Error fetching wishlist:', error);
  } finally {
    setWishlistLoadingState(false);
  }
};

  // Check if product is in wishlist
const isProductInWishlist = (productId) => {
  if (!productId || !Array.isArray(wishlistItems)) return false;
  
  // Convert productId to number for comparison
  const productIdNum = parseInt(productId);
  
  // Check if this productId exists in the wishlistItems array
  return wishlistItems.some(wishlistItem => {
    // Since wishlistItems contains product IDs directly, compare them
    const wishlistProductId = parseInt(wishlistItem);
    return wishlistProductId === productIdNum;
  });
};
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
                ?.trim() || getFallbackImage(),
            }))
          : [];

        setProduct({ ...mainProduct, related });
        setSelectedImage(mainProduct.images[0] || getFallbackImage());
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

  const addToCart = async () => {
    if (!product || !id) {
      showCustomNotification('Product information is missing!', 'error');
      return;
    }

    try {
      setCartLoading(true);
      
      const token = await localforage.getItem("jwtToken");
      // Check if user is logged in (has token)
      if (!token) {
        showCustomNotification('Please login to add items to cart', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
        return;
      }

      const customerId = await getCustomerIdFromToken();
      if (!customerId) {
        showCustomNotification('Please login to add items to cart', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
        return;
      }

      const cartData = {
        companyId: 1,
        productId: parseInt(id),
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

      if (response.data.statusCode === 200 || response.data.success) {
        showCustomNotification(`Added ${product.name} to cart!`, 'success');
      } else {
        showCustomNotification('Failed to add to cart', 'error');
      }

    } catch (error) {
      console.error('Add to cart error:', error);
      if (error.response?.status === 401) {
        showCustomNotification('Please login to add items to cart', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
      } else {
        showCustomNotification('Failed to add to cart', 'error');
      }
    } finally {
      setCartLoading(false);
    }
  };
// BUY NOW function - adds to cart and navigates to viewcart
const handleBuyNow = async () => {
  if (!product || !id) {
    showCustomNotification('Product information is missing!', 'error');
    return;
  }

  try {
    setCartLoading(true);
    
    const token = await localforage.getItem("jwtToken");
    // Check if user is logged in (has token)
    if (!token) {
      showCustomNotification('Please login to proceed with purchase', 'error');
      setTimeout(() => {
        navigate("/account");
      }, 2000);
      return;
    }

    const customerId = await getCustomerIdFromToken();
    if (!customerId) {
      showCustomNotification('Please login to proceed with purchase', 'error');
      setTimeout(() => {
        navigate("/account");
      }, 2000);
      return;
    }

    const cartData = {
      companyId: 1,
      productId: parseInt(id),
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

    if (response.data.statusCode === 200 || response.data.success) {
      showCustomNotification(`Added ${product.name} to cart! Redirecting to cart...`, 'success');
      // Navigate to viewcart after a short delay
      setTimeout(() => {
        navigate("/viewcart");
      }, 1500);
    } else {
      showCustomNotification('Failed to add to cart', 'error');
    }

  } catch (error) {
    console.error('Buy Now error:', error);
    if (error.response?.status === 401) {
      showCustomNotification('Please login to proceed with purchase', 'error');
      setTimeout(() => {
        navigate("/account");
      }, 2000);
    } else {
      showCustomNotification('Failed to proceed with purchase', 'error');
    }
  } finally {
    setCartLoading(false);
  }
};
// Quick BUY NOW function for related products
const handleQuickBuyNow = async (productId, productName) => {
  try {
    setCartLoading(true);
    
    const token = await localforage.getItem("jwtToken");
    if (!token) {
      showCustomNotification('Please login to proceed with purchase', 'error');
      setTimeout(() => {
        navigate("/account");
      }, 2000);
      return;
    }

    const customerId = await getCustomerIdFromToken();
    if (!customerId) {
      showCustomNotification('Please login to proceed with purchase', 'error');
      setTimeout(() => {
        navigate("/account");
      }, 2000);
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

    if (response.data.statusCode === 200 || response.data.success) {
      showCustomNotification(`Added ${productName} to cart! Redirecting to cart...`, 'success');
      // Navigate to viewcart after a short delay
      setTimeout(() => {
        navigate("/viewcart");
      }, 1500);
    } else {
      showCustomNotification('Failed to add to cart', 'error');
    }

  } catch (error) {
    console.error('Quick Buy Now error:', error);
    if (error.response?.status === 401) {
      showCustomNotification('Please login to proceed with purchase', 'error');
      setTimeout(() => {
        navigate("/account");
      }, 2000);
    } else {
      showCustomNotification('Failed to proceed with purchase', 'error');
    }
  } finally {
    setCartLoading(false);
  }
};
  // Quick add to cart function
  const handleQuickAddToCart = async (productId, productName) => {
    try {
      setCartLoading(true);
      
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        showCustomNotification('Please login to add items to cart', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
        return;
      }

      const customerId = await getCustomerIdFromToken();
      if (!customerId) {
        showCustomNotification('Please login to add items to cart', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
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

      if (response.data.statusCode === 200 || response.data.success) {
        showCustomNotification(`Added ${productName} to cart!`, 'success');
      } else {
        showCustomNotification('Failed to add to cart', 'error');
      }

    } catch (error) {
      console.error('Quick add to cart error:', error);
      if (error.response?.status === 401) {
        showCustomNotification('Please login to add items to cart', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
      } else {
        showCustomNotification('Failed to add to cart', 'error');
      }
    } finally {
      setCartLoading(false);
    }
  };

  // Quick add to wishlist function
  const handleQuickAddToWishlist = async (productId, productName) => {
    const token = await localforage.getItem("jwtToken");
    if (!token) {
      showCustomNotification('Please login to add items to wishlist', 'error');
      setTimeout(() => {
        navigate("/account");
      }, 2000);
      return;
    }

    try {
      setWishlistLoading(true);
      
      const customerId = await getCustomerIdFromToken();
      const authToken = await getAuthToken();
      const companyId = getCompanyId();

      if (!customerId || !authToken) {
        showCustomNotification('Please login to add items to wishlist', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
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
        // Refresh wishlist items after adding
        await fetchWishlistItems();
      } else {
        showCustomNotification('Failed to add to wishlist', 'error');
      }

    } catch (error) {
      console.error('Quick wishlist error:', error);
      if (error.response?.status === 401) {
        showCustomNotification('Please login to add items to wishlist', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
      } else {
        showCustomNotification('Failed to add to wishlist', 'error');
      }
    } finally {
      setWishlistLoading(false);
    }
  };

  // Custom notification function
const showCustomNotification = (message, type = 'success') => {
  setNotification({
    show: true,
    message: message,
    type: type // This will now use black background regardless of type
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
      
      // Check if user is logged in (has token)
      if (!authToken) {
        showCustomNotification('Please login to add items to wishlist', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
        return;
      }

      if (!customerId) {
        showCustomNotification('Please login to add items to wishlist', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
        return;
      }

      const companyId = getCompanyId();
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
        // Refresh wishlist items after adding
        await fetchWishlistItems();
        
        const localWishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
        if (!localWishlist.some(item => item.id === product.id)) {
          localStorage.setItem('wishlist', JSON.stringify([...localWishlist, product]));
        }
      } else {
        showCustomNotification('❌ ' + (response.data.message || 'Failed to add to wishlist'), 'error');
      }

    } catch (error) {
      console.error('Error adding to wishlist:', error);
      
      if (error.response?.status === 401) {
        showCustomNotification('Please login to add items to wishlist', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
      } else {
        showCustomNotification('❌ ' + (error.response?.data?.message || 'Failed to add to wishlist'), 'error');
      }
    } finally {
      setWishlistLoading(false);
    }
  };

  // Helper function to format price with discount display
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
const RelatedProductCard = ({ item }) => {
  const isInWishlist = isProductInWishlist(item.id);
  const [showActions, setShowActions] = useState(false);
  
  return (
    <div 
      style={styles.relatedCard}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div style={styles.imageContainer}>
        <img
          src={item.image}
          alt={item.name}
          style={styles.relatedImage}
          onError={(e) => {
            e.target.src = getFallbackImage();
          }}
        />
        
        {/* Quick Actions - Top Right Corner */}
        {showActions && (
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
              <FiEye size={14} />
            </button>
            <button 
              style={styles.quickActionBtn}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleQuickAddToCart(item.id, item.name);
              }}
              title="Add to Cart"
              disabled={cartLoading}
            >
              <FiShoppingBag size={14} />
            </button>
            <button 
              style={{
                ...styles.quickActionBtn,
                backgroundColor: isInWishlist ? '#e74c3c' : 'white',
                color: isInWishlist ? 'white' : '#D4AF37'
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleQuickAddToWishlist(item.id, item.name);
              }}
              title={isInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
              disabled={wishlistLoading}
            >
              <FiHeart 
                size={14}
                fill={isInWishlist ? 'white' : 'none'}
                color={isInWishlist ? 'white' : '#D4AF37'}
              />
            </button>
          </div>
        )}

        {/* Static Wishlist indicator badge - top left */}
        {isInWishlist && (
          <div style={styles.wishlistBadge}>
            <FiHeart size={10} fill="#e74c3c" color="#e74c3c" />
          </div>
        )}
      </div>
      
      <div style={styles.productInfo}>
        <h3 style={styles.relatedName}>{item.name}</h3>
        
        <div style={styles.priceSection}>
          {renderPrice(item.price, item.discountPrice)}
        </div>
        
        <button 
          style={styles.relatedBuyBtn}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleQuickBuyNow(item.id, item.name);
          }}
          disabled={cartLoading}
        >
          {cartLoading ? 'PROCESSING...' : 'BUY NOW'}
        </button>
      </div>
    </div>
  );
};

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
                <span onClick={() => navigate("/ViewAllProducts?categoryId=20")} style={styles.breadcrumbLink}>View All Kanchipuram</span>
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
                      e.target.src = getFallbackImage();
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
                          e.target.src = getFallbackImage();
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
  <button 
    onClick={handleBuyNow} 
    style={{
      ...styles.buyNowBtn,
      opacity: cartLoading ? 0.7 : 1,
      cursor: cartLoading ? 'not-allowed' : 'pointer'
    }}
    disabled={cartLoading}
  >
    {cartLoading ? 'PROCESSING...' : 'BUY NOW'}
  </button>
  <button 
    onClick={addToCart} 
    style={{
      ...styles.addToCartBtn,
      opacity: cartLoading ? 0.7 : 1,
      cursor: cartLoading ? 'not-allowed' : 'pointer'
    }}
    disabled={cartLoading}
  >
    {cartLoading ? 'ADDING...' : 'ADD TO CART'}
  </button>
</div>
                  {/* <div style={styles.customizeSection}>
                    <button style={styles.customizeBtn}>CUSTOMIZE YOUR SAREE</button>
                  </div> */}

                  <div style={styles.wishlistSection}>
  <button 
    onClick={(e) => addToWishlist(e)} 
    style={{
      ...styles.wishlistBtn,
      opacity: wishlistLoading ? 0.7 : 1,
      cursor: wishlistLoading ? 'not-allowed' : 'pointer',
      color: isProductInWishlist(product.id) ? '#e74c3c' : '#D4AF37'
    }}
    disabled={wishlistLoading}
  >
    {wishlistLoading ? (
      <>
        <span style={{ marginRight: '8px' }}>⏳</span>
        ADDING TO WISHLIST...
      </>
    ) : isProductInWishlist(product.id) ? (
      '❤️ ADDED TO WISHLIST'
    ) : (
      '🤍 ADD TO WISHLIST'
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
  top: '80px',
  right: '20px',
  color: 'white',
  padding: '8px 12px', // Reduced padding
  borderRadius: '4px',
  zIndex: 10000,
  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
  fontFamily: 'Arial, sans-serif',
  fontWeight: '500',
  fontSize: '12px', // Smaller font size
  backgroundColor: '#222', // Black color
  transition: 'opacity 0.3s ease',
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
wishlistBadge: {
  position: "absolute",
  top: "8px",
  left: "8px",
  backgroundColor: "rgba(255, 255, 255, 0.9)",
  borderRadius: "50%",
  width: "20px",
  height: "20px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
  zIndex: 5,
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
    cursor: "pointer",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 0",
    transition: "color 0.3s",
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
    transition: "all 0.3s ease",
    position: "relative",
    cursor: "pointer",
    border: "1px solid #f0f0f0",
    '&:hover': {
      transform: "translateY(-5px)",
      boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
    }
  },

  imageContainer: {
    position: "relative",
    overflow: "hidden",
    borderRadius: "6px 6px 0 0",
    marginBottom: "0",
  },

  relatedImage: {
    width: "100%",
    height: "250px",
    objectFit: "cover",
    transition: "transform 0.3s ease",
  },

  productInfo: {
    padding: "16px",
    textAlign: "center",
  },

  relatedName: {
    fontSize: "16px",
    color: "#333",
    fontWeight: "600",
    margin: "0 0 12px 0",
    lineHeight: "1.4",
    minHeight: "44px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  priceSection: {
    marginBottom: "15px",
  },

  // Update price styles for better appearance
  priceContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "5px",
    marginBottom: "15px",
  },

  originalPrice: {
    fontSize: "14px",
    color: "#999",
    textDecoration: "line-through",
  },

  discountPrice: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#D4AF37",
  },

  normalPrice: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#D4AF37",
  },

  discountBadge: {
    backgroundColor: "#ff4444",
    color: "white",
    fontSize: "11px",
    fontWeight: "600",
    padding: "3px 6px",
    borderRadius: "3px",
    marginTop: "2px",
  },

  relatedBuyBtn: {
    padding: "10px 20px",
    backgroundColor: "#D4AF37",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
    width: "100%",
    '&:hover': {
      backgroundColor: "#c19b2e",
    }
  },

  quickActions: {
    position: "absolute",
    top: "8px",
    right: "8px",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    padding: "6px",
    borderRadius: "6px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
    zIndex: 10,
    border: "1px solid rgba(0,0,0,0.1)",
  },

  quickActionBtn: {
    background: "none",
    border: "none",
    color: "#D4AF37",
    cursor: "pointer",
    padding: "6px",
    borderRadius: "4px",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "28px",
    height: "28px",
    '&:hover': {
      backgroundColor: "#f8f8f8",
    }
  },

  wishlistBadge: {
    position: "absolute",
    top: "8px",
    left: "8px",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: "50%",
    width: "20px",
    height: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
    zIndex: 5,
  },

  productCodeBadge: {
    position: "absolute",
    bottom: "8px",
    left: "8px",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    color: "white",
    fontSize: "11px",
    fontWeight: "600",
    padding: "3px 8px",
    borderRadius: "4px",
  },

  relatedGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
    gap: "25px",
  },
  relatedBuyBtn: {
  padding: "10px 20px",
  backgroundColor: "#D4AF37",
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  fontSize: "14px",
  fontWeight: "600",
  cursor: "pointer",
  transition: "background 0.3s",
  width: "100%",
  '&:hover': {
    backgroundColor: "#c19b2e",
  },
  '&:disabled': {
    backgroundColor: "#cccccc",
    cursor: "not-allowed",
    opacity: 0.7,
  }
},
};

export default ProductDetail;