import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from '../Screens/HeaderLayouts';
import Footer from '../Screens/FooterLayouts';
import axios from "axios";
import API_BASE_URL from "./apiConfig";
import localforage from "localforage";
import { FiEye, FiShoppingBag, FiHeart, FiArrowLeft, FiCheck } from "react-icons/fi";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [openSection, setOpenSection] = useState(null);
  const [modal, setModal] = useState({
    show: false,
    title: '',
    message: '',
    type: 'success',
    autoClose: true,
    duration: 1000
  });
  const [wishlistItems, setWishlistItems] = useState([]);
  const [addToCartLoading, setAddToCartLoading] = useState(false);
  const [buyNowLoading, setBuyNowLoading] = useState({});


  const getFallbackImage = () => {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%23f5f5f5'/%3E%3Cpath d='M150 100L120 150L150 200L180 150L150 100Z' fill='%23ddd'/%3E%3Ctext x='150' y='250' text-anchor='middle' font-family='Arial' font-size='12' fill='%23999'%3ENo Image%3C/text%3E%3C/svg%3E";
  };


  const fetchWishlistItems = async () => {
    try {
      const customerId = getCustomerIdFromSession();
      const token = getAuthToken();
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

      if (response.data && response.data.wishlist) {
        const wishlistProductIds = response.data.wishlist
          .filter(item => item.isActive)
          .map(item => item.productId.toString());

        setWishlistItems(wishlistProductIds);
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    }
  };

  // Check authentication status and fetch wishlist
  useEffect(() => {
    const checkAuthAndFetchWishlist = async () => {
      const token = await localforage.getItem("jwtToken");

      if (token) {
        await fetchWishlistItems();
      }
    };
    checkAuthAndFetchWishlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check if product is in wishlist
  const isProductInWishlist = (productId) => {
    if (!productId || !Array.isArray(wishlistItems)) return false;

    const productIdNum = parseInt(productId);

    return wishlistItems.some(wishlistItem => {
      const wishlistProductId = parseInt(wishlistItem);
      return wishlistProductId === productIdNum;
    });
  };

  // Enhanced modal function with auto-close
  const showModal = (title, message, type = 'success', autoClose = true, duration = 3000) => {
    setModal({
      show: true,
      title: title,
      message: message,
      type: type,
      autoClose: autoClose,
      duration: duration
    });

    // Auto close after specified duration
    if (autoClose) {
      setTimeout(() => {
        hideModal();
      }, duration);
    }
  };

  const hideModal = () => {
    setModal({
      show: false,
      title: '',
      message: '',
      type: 'success',
      autoClose: true,
      duration: 3000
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
        console.log("Full API Response:", data);

        // Extract product data with proper discount handling
        const productData = data.product || data;

        // Calculate final price based on discount
        const originalPrice = parseFloat(productData.price || 0);
        const discountPercentage = parseFloat(productData.discount || 0);
        const discountAmount = parseFloat(productData.discountAmmt || 0);

        let finalPrice = originalPrice;
        let calculatedDiscountAmount = discountAmount;
        let calculatedDiscountPercentage = discountPercentage;

        // If we have discount percentage but not amount, calculate the amount
        if (discountPercentage > 0 && discountAmount === 0) {
          calculatedDiscountAmount = (originalPrice * discountPercentage) / 100;
        }

        // If we have discount amount but not percentage, calculate the percentage
        if (discountAmount > 0 && discountPercentage === 0) {
          calculatedDiscountPercentage = (discountAmount / originalPrice) * 100;
        }

        // Calculate final price
        if (calculatedDiscountAmount > 0) {
          finalPrice = originalPrice - calculatedDiscountAmount;
        }

        // Map main product with proper discount handling
        const mainProduct = {
          id: productData.id,
          name: productData.prodName || "Unnamed Product",
          code: productData.prodCode || "N/A",
          price: originalPrice,
          discountPrice: finalPrice,
          discountPercentage: Math.round(calculatedDiscountPercentage),
          discountAmount: calculatedDiscountAmount,
          description: productData.description || "No description available.",
          images: ((productData.imagePath || "")
            .split(",")
            .map(img => img.trim())
            .filter(img => img)),
          isSoldOut: productData.stockQty === 0 || productData.stockQty === null
        };

        // Don't redirect if price is 0 - just don't show the price
        // Product details and images will still be visible

        // Map related products with proper discount handling - don't filter by price
        const related = Array.isArray(data.relatedProducts)
          ? data.relatedProducts
            // Don't filter by price - show all related products
            .map((item) => {
              const relatedOriginalPrice = parseFloat(item.price || 0);
              const relatedDiscountPercentage = parseFloat(item.discount || 0);
              const relatedDiscountAmount = parseFloat(item.discountAmmt || 0);

              let relatedFinalPrice = relatedOriginalPrice;
              let relatedCalculatedDiscountAmount = relatedDiscountAmount;
              let relatedCalculatedDiscountPercentage = relatedDiscountPercentage;

              // Calculate discounts for related products
              if (relatedDiscountPercentage > 0 && relatedDiscountAmount === 0) {
                relatedCalculatedDiscountAmount = (relatedOriginalPrice * relatedDiscountPercentage) / 100;
              }

              if (relatedDiscountAmount > 0 && relatedDiscountPercentage === 0) {
                relatedCalculatedDiscountPercentage = (relatedDiscountAmount / relatedOriginalPrice) * 100;
              }

              if (relatedCalculatedDiscountAmount > 0) {
                relatedFinalPrice = relatedOriginalPrice - relatedCalculatedDiscountAmount;
              }

              return {
                id: item.id,
                name: item.prodName || "Related Product",
                price: relatedOriginalPrice,
                discountPrice: relatedFinalPrice,
                discountPercentage: Math.round(relatedCalculatedDiscountPercentage),
                discountAmount: relatedCalculatedDiscountAmount,
                image: (item.imagePath || "")
                  .split(",")[0]
                  ?.trim() || getFallbackImage(),
                isSoldOut: item.stockQty === 0 || item.stockQty === null
              };
            })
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

  // ADD TO CART function - Shows popup message
  const addToCart = async () => {
    if (!product || !id) {
      showModal('Error', 'Product information is missing!', 'error');
      return;
    }

    try {
      setAddToCartLoading(true);

      const token = await localforage.getItem("jwtToken");

      const customerId = getCustomerIdFromSession();
      if (!customerId) {
        showModal('Login Required', 'Please login to add items to cart', 'error');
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
        showModal(`Added ${product.name} to cart!`);
      } else {
        showModal('Error', 'Failed to add to cart', 'error');
      }

    } catch (error) {
      console.error('Add to cart error:', error);
      if (error.response?.status === 401) {
        showModal('Login Required', 'Please login to add items to cart', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
      } else {
        showModal('Error', 'Failed to add to cart', 'error');
      }
    } finally {
      setAddToCartLoading(false);
    }
  };

  // UPDATED: BUY NOW function - NO POPUP, redirects immediately
  const handleBuyNow = async () => {
    if (!product || !id) {
      showModal('Error', 'Product information is missing!', 'error');
      return;
    }

    try {
      // Set loading for this specific product
      setBuyNowLoading(prev => ({ ...prev, [id]: true }));

      const token = await localforage.getItem("jwtToken");

      const customerId = getCustomerIdFromSession();
      if (!customerId) {
        showModal('Login Required', 'Please login to proceed with purchase', 'error');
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
        // NO POPUP - Directly redirect to cart page
        navigate("/viewcart");
      } else {
        // Only show error popup if there's an error
        showModal('Error', 'Failed to add to cart', 'error');
      }

    } catch (error) {
      console.error('Buy Now error:', error);
      if (error.response?.status === 401) {
        showModal('Login Required', 'Please login to proceed with purchase', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
      } else {
        showModal('Error', 'Failed to proceed with purchase', 'error');
      }
    } finally {
      // Clear loading for this specific product
      setBuyNowLoading(prev => ({ ...prev, [id]: false }));
    }
  };

  // UPDATED: Quick Add to Cart for related products
  const handleQuickAddToCart = async (productId, productName) => {
    try {
      setAddToCartLoading(true);

      const token = await localforage.getItem("jwtToken");

      const customerId = getCustomerIdFromSession();
      if (!customerId) {
        showModal('Login Required', 'Please login to add items to cart', 'error');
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
        showModal(`Added ${productName} to cart!`);
      } else {
        showModal('Error', 'Failed to add to cart', 'error');
      }

    } catch (error) {
      console.error('Quick add to cart error:', error);
      if (error.response?.status === 401) {
        showModal('Login Required', 'Please login to add items to cart', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
      } else {
        showModal('Error', 'Failed to add to cart', 'error');
      }
    } finally {
      setAddToCartLoading(false);
    }
  };

  // UPDATED: Quick Buy Now for related products - NO POPUP
  const handleQuickBuyNow = async (productId, productName) => {
    try {
      // Set loading for this specific product
      setBuyNowLoading(prev => ({ ...prev, [productId]: true }));

      const token = await localforage.getItem("jwtToken");

      const customerId = getCustomerIdFromSession();
      if (!customerId) {
        showModal('Login Required', 'Please login to proceed with purchase', 'error');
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
        // NO POPUP - Directly redirect to cart page
        navigate("/viewcart");
      } else {
        showModal('Error', 'Failed to add to cart', 'error');
      }

    } catch (error) {
      console.error('Quick Buy Now error:', error);
      if (error.response?.status === 401) {
        showModal('Login Required', 'Please login to proceed with purchase', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
      } else {
        showModal('Error', 'Failed to proceed with purchase', 'error');
      }
    } finally {
      // Clear loading for this specific product
      setBuyNowLoading(prev => ({ ...prev, [productId]: false }));
    }
  };

  const handleQuickAddToWishlist = async (productId, productName) => {
    try {
      setWishlistLoading(true);

      const customerId = getCustomerIdFromSession();

      // If not logged in, add to local wishlist
      if (!customerId) {
        const localWishlist = JSON.parse(localStorage.getItem("localWishlist")) || [];

        // Check if product already in local wishlist
        if (!localWishlist.some(item => item.productId === productId)) {
          localWishlist.push({ productId });
          localStorage.setItem("localWishlist", JSON.stringify(localWishlist));
        }

        showModal(`❤️ ${productName} added to wishlist!`);
        return;
      }

      const authToken = getAuthToken();
      const companyId = getCompanyId();

      if (!authToken) {
        const localWishlist = JSON.parse(localStorage.getItem("localWishlist")) || [];
        if (!localWishlist.some(item => item.productId === productId)) {
          localWishlist.push({ productId });
          localStorage.setItem("localWishlist", JSON.stringify(localWishlist));
        }
        showModal(`❤️ ${productName} added to wishlist!`);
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
        showModal(`❤️ ${productName} added to wishlist!`);
        await fetchWishlistItems();
      } else {
        showModal('Error', 'Failed to add to wishlist', 'error');
      }

    } catch (error) {
      console.error('Quick wishlist error:', error);
      if (error.response?.status === 401) {
        const localWishlist = JSON.parse(localStorage.getItem("localWishlist")) || [];
        if (!localWishlist.some(item => item.productId === productId)) {
          localWishlist.push({ productId });
          localStorage.setItem("localWishlist", JSON.stringify(localWishlist));
        }
        showModal(`❤️ ${productName} added to wishlist!`);
      } else {
        showModal('Error', 'Failed to add to wishlist', 'error');
      }
    } finally {
      setWishlistLoading(false);
    }
  };

  // Helper functions
  const getCustomerIdFromSession = () => {
    try {
      const customerId = sessionStorage.getItem("customerId");
      return customerId ? parseInt(customerId, 10) : null;
    } catch (error) {
      console.error('Error getting customerId from session:', error);
      return null;
    }
  };

  const getCompanyId = () => {
    return 1;
  };

  const getAuthToken = () => {
    // Get customer token from sessionStorage
    return sessionStorage.getItem("customerToken");
  };

  // Enhanced add to wishlist function
  const addToWishlist = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!product || !id) {
      showModal('Error', 'Product information is missing!', 'error');
      return;
    }

    try {
      setWishlistLoading(true);

      const customerId = getCustomerIdFromSession();
      const authToken = getAuthToken();

      console.log('AddToWishlist - CustomerId:', customerId);
      console.log('AddToWishlist - AuthToken:', authToken ? 'Present' : 'Missing');

      // If not logged in, add to local wishlist
      if (!authToken || !customerId) {
        console.log('Not authenticated, adding to local wishlist');
        const localWishlist = JSON.parse(localStorage.getItem("localWishlist")) || [];

        // Check if product already in local wishlist
        if (!localWishlist.some(item => item.productId === parseInt(id))) {
          localWishlist.push({ productId: parseInt(id) });
          localStorage.setItem("localWishlist", JSON.stringify(localWishlist));
        }

        showModal('Added To Wishlist Successfully!');
        return;
      }

      const companyId = getCompanyId();
      const wishlistData = {
        companyId: companyId,
        productId: parseInt(id),
        customerIds: [parseInt(customerId)]
      };

      console.log('Calling AddToWishlist API with data:', wishlistData);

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

      console.log('AddToWishlist API Response:', response.data);

      if (response.data.statusCode === 200 || response.data.success) {
        showModal('Added To Wishlist Successfully!');
        await fetchWishlistItems();

        const localWishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
        if (!localWishlist.some(item => item.id === product.id)) {
          localStorage.setItem('wishlist', JSON.stringify([...localWishlist, product]));
        }
      } else {
        console.error('AddToWishlist failed:', response.data);
        showModal('Error', response.data.message || 'Failed to add to wishlist', 'error');
      }

    } catch (error) {
      console.error('Error adding to wishlist:', error);
      console.error('Error details:', error.response?.data);

      if (error.response?.status === 401) {
        console.log('401 error, adding to local wishlist');
        const localWishlist = JSON.parse(localStorage.getItem("localWishlist")) || [];
        if (!localWishlist.some(item => item.productId === parseInt(id))) {
          localWishlist.push({ productId: parseInt(id) });
          localStorage.setItem("localWishlist", JSON.stringify(localWishlist));
        }
        showModal('Added To Wishlist Successfully!');
      } else {
        const errorMsg = error.response?.data?.message || error.message || 'Failed to add to wishlist';
        showModal('Error', errorMsg, 'error');
      }
    } finally {
      setWishlistLoading(false);
    }
  };

  // Helper function to format price with discount display
  const renderPrice = (price, discountPrice, discountPercentage, discountAmount, customContainerStyle = null) => {
    // Don't render anything if price is 0
    if (price <= 0) {
      return null;
    }

    const hasDiscount = discountPrice < price && discountPrice > 0;

    return (
      <div style={customContainerStyle || styles.priceContainer}>
        {hasDiscount ? (
          <>
            <span style={styles.discountPrice}>₹{parseInt(discountPrice).toLocaleString('en-IN')}</span>
            <span style={styles.originalPrice}>₹{parseInt(price).toLocaleString('en-IN')}</span>
            {discountPercentage > 0 && (
              <span style={styles.discountBadge}>
                {discountPercentage}% OFF
              </span>
            )}
          </>
        ) : (
          <span style={styles.normalPrice}>₹{parseInt(price).toLocaleString('en-IN')}</span>
        )}
      </div>
    );
  };

  // Related Product Card Component with Circular Quick Actions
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
            style={{ ...styles.relatedImage, userSelect: 'none' }}
            onContextMenu={(e) => e.preventDefault()}
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            onMouseDown={(e) => e.preventDefault()}
            onError={(e) => {
              e.target.src = getFallbackImage();
            }}
          />
          {/* Watermark overlay */}
          <div style={styles.watermarkOverlay}>
            <span style={styles.watermarkText}>Hari Silks</span>
          </div>

          {/* Circular Quick Actions - Center of the image */}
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
                <FiEye size={16} />
              </button>
              <button
                style={{
                  ...styles.quickActionBtn,
                  opacity: item.isSoldOut ? 0.5 : 1,
                  cursor: item.isSoldOut ? 'not-allowed' : 'pointer'
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (item.isSoldOut) return;
                  handleQuickAddToCart(item.id, item.name);
                }}
                title={item.isSoldOut ? "Sold Out" : "Add to Cart"}
                disabled={addToCartLoading || item.isSoldOut}
              >
                <FiShoppingBag size={16} />
              </button>
              {!item.isSoldOut && (
                <button
                  style={{
                    ...styles.quickActionBtn,
                    backgroundColor: isInWishlist ? '#e74c3c' : 'rgba(255, 255, 255, 0.9)',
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
                    size={16}
                    fill={isInWishlist ? 'white' : 'none'}
                    color={isInWishlist ? 'white' : '#D4AF37'}
                  />
                </button>
              )}
            </div>
          )}

          {item.isSoldOut && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: 'rgba(231, 76, 60, 0.9)',
              color: 'white',
              padding: '6px 12px',
              borderRadius: '4px',
              fontWeight: 'bold',
              fontSize: '0.8rem',
              zIndex: 10,
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
              pointerEvents: 'none',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              whiteSpace: 'nowrap'
            }}>
              Sold Out
            </div>
          )}
          {/* Static Wishlist indicator badge - top left */}
          {isInWishlist && (
            <div style={styles.wishlistBadge}>
              <FiHeart size={12} fill="#e74c3c" color="#e74c3c" />
            </div>
          )}
        </div>

        <div style={styles.productInfo}>
          <h3 style={styles.relatedName}>{item.name}</h3>

          {item.price > 0 && (
            <div style={styles.priceSection}>
              {item.discountPrice > 0 && item.discountPrice < item.price ? (
                <>
                  <span style={{ fontSize: "16px", fontWeight: "700", color: "#00A166" }}>
                    ₹{parseInt(item.discountPrice).toLocaleString('en-IN')}
                  </span>
                  <span style={{ fontSize: "12px", color: "#555", textDecoration: "line-through" }}>
                    ₹{parseInt(item.price).toLocaleString('en-IN')}
                  </span>
                  {item.discountPercentage > 0 && (
                    <span style={styles.discountBadge}>
                      {item.discountPercentage}% OFF
                    </span>
                  )}
                </>
              ) : (
                <span style={{ fontSize: "16px", fontWeight: "700", color: "#00A166" }}>
                  ₹{parseInt(item.price).toLocaleString('en-IN')}
                </span>
              )}
            </div>
          )}

          {/* Only show Buy Now button if price > 0 */}
          {item.price > 0 && (
            <button
              style={{
                ...styles.relatedBuyBtn,
                opacity: buyNowLoading[item.id] || item.isSoldOut ? 0.7 : 1,
                cursor: buyNowLoading[item.id] || item.isSoldOut ? 'not-allowed' : 'pointer',
                backgroundColor: item.isSoldOut ? '#999' : styles.relatedBuyBtn.backgroundColor
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (item.isSoldOut) return;
                handleQuickBuyNow(item.id, item.name);
              }}
              disabled={buyNowLoading[item.id] || item.isSoldOut}
            >
              {item.isSoldOut ? 'SOLD OUT' : buyNowLoading[item.id] ? 'PROCESSING...' : 'BUY NOW'}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <Header />

      {/* Enhanced Modal Popup */}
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
            </div>
          </div>
        </div>
      )}

      <div style={styles.page} onContextMenu={(e) => e.preventDefault()}>
        <div style={styles.container}>
          {loading && <p style={{ textAlign: 'center', fontSize: '1.2rem', padding: '2rem' }}>Loading product...</p>}
          {error && <p style={{ textAlign: 'center', color: 'red', padding: '2rem' }}>{error}</p>}
          {!loading && !error && product && (
            <>
              {/* Simplified Breadcrumb - Back button only */}
              <div style={styles.breadcrumb}>
                <button
                  onClick={() => navigate(-1)}
                  style={styles.backButton}
                >
                  <FiArrowLeft size={16} style={{ marginRight: '8px' }} />
                  Back
                </button>
              </div>

              {/* Main Product Section */}
              <div style={styles.productLayout}>
                {/* Left: Images with fixed container */}
                <div style={styles.imageSection}>
                  <div style={styles.mainImageContainer}>
                    <img
                      src={selectedImage}
                      alt={product.name}
                      style={{ ...styles.mainImage, userSelect: 'none' }}
                      onContextMenu={(e) => e.preventDefault()}
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                      onMouseDown={(e) => e.preventDefault()}
                      onError={(e) => {
                        e.target.src = getFallbackImage();
                      }}
                    />
                    {/* Watermark overlay */}
                    <div style={styles.watermarkOverlay}>
                      <span style={styles.watermarkText}>Hari Silks</span>
                    </div>
                    {product.isSoldOut && (
                      <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        backgroundColor: 'rgba(231, 76, 60, 0.9)',
                        color: 'white',
                        padding: '12px 24px',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        fontSize: '1.2rem',
                        zIndex: 10,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                        pointerEvents: 'none',
                        textTransform: 'uppercase',
                        letterSpacing: '2px',
                        whiteSpace: 'nowrap'
                      }}>
                        Sold Out
                      </div>
                    )}
                  </div>
                  <div style={styles.thumbnailGrid}>
                    {product.images.map((img, i) => (
                      <div key={i} style={styles.thumbnailContainer}>
                        <img
                          src={img}
                          alt={`Thumbnail ${i + 1}`}
                          style={{
                            ...styles.thumbnail,
                            border: selectedImage === img ? '2px solid #D4AF37' : '2px solid transparent',
                            userSelect: 'none'
                          }}
                          onContextMenu={(e) => e.preventDefault()}
                          draggable={false}
                          onDragStart={(e) => e.preventDefault()}
                          onMouseDown={(e) => e.preventDefault()}
                          onError={(e) => {
                            e.target.src = getFallbackImage();
                          }}
                          onClick={() => setSelectedImage(img)}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Info */}
                <div style={styles.infoSection}>
                  <h1 style={styles.productTitle}>{product.name}</h1>
                  <p style={styles.productCode}>Product Code: {product.code}</p>

                  {renderPrice(product.price, product.discountPrice, product.discountPercentage, product.discountAmount)}

                  <p style={styles.description}>{product.description}</p>

                  {/* Buttons - Only show if price > 0 */}
                  {product.price > 0 && (
                    <div style={styles.buttonGroup}>
                      <button
                        onClick={handleBuyNow}
                        style={{
                          ...styles.buyNowBtn,
                          opacity: buyNowLoading[id] || product.isSoldOut ? 0.7 : 1,
                          cursor: buyNowLoading[id] || product.isSoldOut ? 'not-allowed' : 'pointer',
                          backgroundColor: product.isSoldOut ? '#999' : styles.buyNowBtn.backgroundColor
                        }}
                        disabled={buyNowLoading[id] || product.isSoldOut}
                      >
                        {product.isSoldOut ? 'SOLD OUT' : buyNowLoading[id] ? 'PROCESSING...' : 'BUY NOW'}
                      </button>

                      <button
                        onClick={addToCart}
                        style={{
                          ...styles.addToCartBtn,
                          opacity: addToCartLoading || product.isSoldOut ? 0.7 : 1,
                          cursor: addToCartLoading || product.isSoldOut ? 'not-allowed' : 'pointer'
                        }}
                        disabled={addToCartLoading || product.isSoldOut}
                      >
                        {product.isSoldOut ? 'SOLD OUT' : addToCartLoading ? 'ADDING...' : 'ADD TO CART'}
                      </button>
                    </div>
                  )}

                  {!product.isSoldOut && (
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
                          <>Processing...</>
                        ) : isProductInWishlist(product.id) ? (
                          <>
                            <FiHeart
                              size={18}
                              fill="#e74c3c"
                              stroke="#e74c3c"
                              style={{ marginRight: "6px" }}
                            />
                            ADDED TO WISHLIST
                          </>
                        ) : (
                          <>
                            <FiHeart
                              size={18}
                              fill="none"
                              stroke="#D4AF37"
                              style={{ marginRight: "6px" }}
                            />
                            ADD TO WISHLIST
                          </>
                        )}
                      </button>

                      {wishlistLoading && (
                        <div style={styles.loadingText}>Please wait...</div>
                      )}
                    </div>
                  )}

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

// Styles remain the same...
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
    padding: "0 10px",
  },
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
  breadcrumb: {
    fontSize: "13px",
    color: "#888",
    marginBottom: "20px",
  },
  backButton: {
    display: 'flex',
    alignItems: 'center',
    background: 'none',
    border: '1px solid #D4AF37',
    color: '#D4AF37',
    padding: '4px 10px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    fontFamily: "'Playfair Display', serif",
  },
  productLayout: {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "30px",
  },
  imageSection: {
    flex: "1",
    minWidth: "320px",
    maxWidth: "320px",
    position: "relative",
  },
  mainImageContainer: {
    width: "100%",
    height: "320px",
    overflow: "hidden",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    marginBottom: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8f8f8",
    position: "relative",
  },
  mainImage: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    borderRadius: "8px",
  },
  thumbnailGrid: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  thumbnailContainer: {
    width: "60px",
    height: "60px",
    overflow: "hidden",
    borderRadius: "6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8f8f8",
  },
  thumbnail: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    cursor: "pointer",
    transition: "border 0.2s",
  },
  infoSection: {
    flex: "1",
    minWidth: "300px",
  },
  productTitle: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#222",
    margin: "0 0 8px",
  },
  productCode: {
    fontSize: "11px",
    color: "#888",
    marginBottom: "6px",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
  },
  priceContainer: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "12px",
    flexWrap: "wrap",
  },
  originalPrice: {
    fontSize: "20px",
    color: "#999",
    textDecoration: "line-through",
    fontWeight: "500",
  },
  discountPrice: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#00A166",
  },
  normalPrice: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#00A166",
  },
  discountBadge: {
    backgroundColor: "#ff4444",
    color: "white",
    fontSize: "10px",
    fontWeight: "600",
    padding: "2px 6px",
    borderRadius: "4px",
    textTransform: "uppercase",
  },
  description: {
    fontSize: "13px",
    color: "#555",
    lineHeight: "1.6",
    marginBottom: "12px",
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
  wishlistSection: {
    marginBottom: "20px",
  },
  wishlistBtn: {
    background: "none",
    border: "none",
    fontSize: "12px",
    cursor: "pointer",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "4px 0",
    transition: "all 0.3s ease",
    color: "#D4AF37",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  loadingText: {
    fontSize: "12px",
    color: "#666",
    marginTop: "5px",
    fontStyle: "italic"
  },
  accordionSection: {
    marginTop: "10px",
    borderTop: "1px solid #eee",
  },
  accordionItem: {
    borderBottom: "1px solid #eee",
    marginBottom: "0",
  },
  accordionHeader: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 0",
    fontSize: "13px",
    color: "#333",
    cursor: "pointer",
    fontWeight: "600",
    fontFamily: "'Playfair Display', serif",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  accordionContent: {
    padding: "6px 0 10px",
    fontSize: "12px",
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
    gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
    gap: "15px",
  },
  relatedCard: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
    transition: "all 0.3s ease",
    position: "relative",
    cursor: "pointer",
    border: "1px solid #f0f0f0",
  },
  imageContainer: {
    position: "relative",
    overflow: "hidden",
    borderRadius: "10px 10px 0 0",
    marginBottom: "0",
    height: "180px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8f8f8",
  },
  relatedImage: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    transition: "transform 0.3s ease",
  },
  productInfo: {
    padding: "8px",
    textAlign: "center",
  },
  relatedName: {
    fontSize: "15px",
    color: "#333",
    fontWeight: "600",
    margin: "0 0 8px 0",
    lineHeight: "1.3",
    minHeight: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Playfair Display', serif",
  },
  priceSection: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    marginBottom: "10px",
    flexWrap: "wrap",
  },
  relatedBuyBtn: {
    padding: "4px 10px",
    backgroundColor: "#D4AF37",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    fontSize: "10px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease",
    width: "100%",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  quickActions: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    display: "flex",
    gap: "8px",
    backgroundColor: "transparent",
    padding: "4px",
    borderRadius: "50px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
    zIndex: 10,
    border: "1px solid rgba(212, 175, 55, 0.2)",
    backdropFilter: "blur(8px)",
  },
  quickActionBtn: {
    background: "rgba(255, 255, 255, 0.95)",
    border: "none",
    color: "#D4AF37",
    cursor: "pointer",
    padding: "8px",
    borderRadius: "50%",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "34px",
    height: "34px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },
  wishlistBadge: {
    position: "absolute",
    top: "12px",
    left: "12px",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: "50%",
    width: "28px",
    height: "28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
    zIndex: 5,
  },
  watermarkOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
    zIndex: 2,
  },
  watermarkText: {
    fontSize: "28px",
    fontWeight: "700",
    color: "rgba(0, 0, 0, 0.06)",
    fontFamily: "'Playfair Display', serif",
    textTransform: "uppercase",
    letterSpacing: "6px",
    transform: "rotate(-25deg)",
    whiteSpace: "nowrap",
    userSelect: "none",
  },
};

export default ProductDetail;