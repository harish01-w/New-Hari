import React, { useState, useMemo, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import { FiEye, FiShoppingBag, FiHeart, FiTrash2 } from 'react-icons/fi';
import axios from "axios";
import API_BASE_URL from "./apiConfig";
import localforage from "localforage";
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';

const KanchipuramPattuSarees = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Parse categoryId from URL query
  const getCategoryIdFromUrl = () => {
    const params = new URLSearchParams(location.search);
    return params.get('categoryId') || '20'; // fallback to 20 if not provided
  };

  const [categoryId] = useState(getCategoryIdFromUrl());
  const [selectedColor, setSelectedColor] = useState(null);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 50000 });
  const [globalPriceRange, setGlobalPriceRange] = useState({ min: 0, max: 50000 });
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [sortOrder, setSortOrder] = useState('position');
  const [currentPage, setCurrentPage] = useState(1);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [hoveredCartItem, setHoveredCartItem] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wishlistLoading, setWishlistLoading] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [clickedWishlistProducts, setClickedWishlistProducts] = useState(new Set());

  // ✅ Modal State
  const [modal, setModal] = useState({
    show: false,
    type: "success", // "success" | "error" | "warning"
    title: "",
    message: "",
    onClose: () => {}
  });

  // Close modal
  const closeModal = () => {
    setModal(prev => ({ ...prev, show: false }));
  };

  // Show modal helper
  const showModal = (type, title, message) => {
    setModal({
      show: true,
      type,
      title,
      message,
      onClose: closeModal
    });
  };

  // Function to get customer ID from token
  const getCustomerIdFromToken = async () => {
    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) return null;
      
      const tokenParts = token.split('.');
      if (tokenParts.length === 3) {
        const payload = JSON.parse(atob(tokenParts[1]));
        return payload.CustomerId || null;
      }
      return null;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  };

  // Function to fetch current wishlist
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

  const isProductInWishlist = (productId) => {
    return wishlist.some(item => item.productId === productId && item.isActive);
  };

  const isProductClicked = (productId) => {
    return clickedWishlistProducts.has(productId);
  };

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

  const handleWishlistClick = async (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    await addToWishlist(productId);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(`${API_BASE_URL}api/Category/GetProductsByCategory`, {
          params: { 
            categoryId,
            companyId: 1
          }
        });

        const apiProducts = Array.isArray(response.data?.data) ? response.data.data : [];

        const mappedProducts = apiProducts.map((item) => {
          const images = (item.imagePath || "")
            .split(",")
            .map(img => img.trim())
            .filter(img => img.length > 0);
          
          const firstImage = images[0] || "https://via.placeholder.com/300/e0e0e0/999999?text=No+Image";

          let discount = null;
          let discountAmount = null;
          let displayPrice = String(item.price ?? 0);
          let originalPrice = null;

          // Use the discountAmnt field directly from API
          if (item.discountAmnt !== null && item.discountAmnt !== undefined && item.discountAmnt > 0) {
            discountAmount = item.discountAmnt;
            
            // Calculate discount percentage
            if (item.price > 0) {
              const discountPercent = Math.round((discountAmount / item.price) * 100);
              if (discountPercent >= 1) {
                discount = `${discountPercent}% OFF`;
                displayPrice = String(item.price - discountAmount);
                originalPrice = String(item.price);
              }
            }
          }

          return {
            id: item.id,
            name: item.prodName || "Unnamed Product",
            price: displayPrice,
            originalPrice: originalPrice,
            discount: discount,
            discountAmount: discountAmount, // Use the discount amount from API
            image: firstImage,
          };
        });

        setAllProducts(mappedProducts);

        // Compute global min/max price
        if (mappedProducts.length > 0) {
          const prices = mappedProducts
            .map(p => parseInt(p.price))
            .filter(p => !isNaN(p) && p >= 0);
          if (prices.length > 0) {
            const minPrice = Math.min(...prices);
            const maxPrice = Math.max(...prices);
            setGlobalPriceRange({ min: minPrice, max: maxPrice });
            setPriceRange({ min: minPrice, max: maxPrice });
          }
        }
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (categoryId) {
      fetchProducts();
    }
  }, [categoryId]);

  const handleAddToCart = async (product) => {
    try {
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
        productId: parseInt(product.id),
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
        showModal("success", "", "Added to Cart Successfully!");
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
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    if (selectedColor) {
      result = result.filter(p => p.color?.toLowerCase() === selectedColor.toLowerCase());
    }

    // Apply price range filter
    result = result.filter(p => {
      const price = parseInt(p.price);
      return price >= priceRange.min && price <= priceRange.max;
    });

    if (sortOrder === 'low') {
      result.sort((a, b) => parseInt(a.price) - parseInt(b.price));
    } else if (sortOrder === 'high') {
      result.sort((a, b) => parseInt(b.price) - parseInt(a.price));
    }

    return result;
  }, [selectedColor, priceRange, sortOrder, allProducts]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQty = (id, qty) => {
    if (qty < 1) return;
    setCart(prev => prev.map(item => item.id === id ? { ...item, qty } : item));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleCheckout = () => {
    localStorage.setItem("cartItems", JSON.stringify(cart));
    navigate("/viewcart");
  };

  const clearFilters = () => {
    setSelectedColor(null);
    setPriceRange({ min: globalPriceRange.min, max: globalPriceRange.max });
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <>
        <Header />
        <div style={pageContainer}>
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading products...</div>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div style={pageContainer}>
          <div style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>{error}</div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      {/* ✅ Modal Popup */}
      {modal.show && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalContent}>
              <h3 style={styles.modalTitle}>{modal.title}</h3>
              <p style={styles.modalMessage}>{modal.message}</p>
              <button
                onClick={modal.onClose}
                style={styles.modalButton}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={pageContainer}>
        <div style={pageTitle}>Kanchipuram Pattu Sarees</div>
        <p style={pageDescription}>
          Select from a wide range of <strong>Kanchipuram Pattu Sarees</strong>. Shop lightweight and elegant silks online in your favourite style and color. We offer silks under ₹5000 for any occasion!
        </p>

        <div style={contentWrapper}>
          {/* Left Filter Panel */}
          <div style={filterSidebar}>
            {/* Price Range Slider */}
            <h3 style={filterTitle}>Price</h3>
            <div style={{ padding: '1rem 0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.9rem', color: '#555' }}>₹{priceRange.min.toLocaleString('en-IN')}</span>
                <span style={{ fontSize: '0.9rem', color: '#555' }}>to</span>
                <span style={{ fontSize: '0.9rem', color: '#555' }}>₹{priceRange.max.toLocaleString('en-IN')}</span>
              </div>

              {/* RC Slider */}
              <Slider
                range
                min={globalPriceRange.min}
                max={globalPriceRange.max}
                value={[priceRange.min, priceRange.max]}
                onChange={(value) => setPriceRange({ min: value[0], max: value[1] })}
                trackStyle={{ backgroundColor: '#F4D03F', height: '6px' }}
                handleStyle={{
                  borderColor: '#F4D03F',
                  backgroundColor: 'white',
                  width: '20px',
                  height: '20px',
                  marginTop: '-7px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                }}
                railStyle={{ backgroundColor: '#ddd', height: '6px' }}
                dotStyle={{ display: 'none' }}
                step={10} // optional: snap to multiples of 10
              />
            </div>

            {/* Color Filter */}
            <h3 style={filterTitle}>Color</h3>
            <div style={colorGrid}>
              {['#ffc0cb', '#e6e6fa', '#93c572', '#ffdb58', '#8b0000', '#4b0082', '#000000', '#ffffff', '#ffff00', '#99cc00', '#ff6600', '#0066cc', '#00cc99'].map((color, i) => (
                <div
                  key={i}
                  style={{
                    ...colorDot,
                    backgroundColor: color,
                    border: selectedColor === color ? '2px solid #F4D03F' : '2px solid transparent'
                  }}
                  onClick={() => setSelectedColor(selectedColor === color ? null : color)}
                />
              ))}
            </div>

            {/* Clear Filters Button */}
            <button
              onClick={clearFilters}
              style={{
                width: '100%',
                padding: '0.6rem',
                backgroundColor: '#f8f9fa',
                border: '1px solid #ddd',
                borderRadius: '8px',
                color: '#e74c3c',
                fontWeight: '600',
                cursor: 'pointer',
                marginTop: '1.5rem'
              }}
            >
              Clear Filters
            </button>
          </div>

          {/* Right Product Grid */}
          <div style={productGridContainer}>
            <div style={{ ...controlsBar, justifyContent: 'center' }}>
              <select
                style={controlSelect}
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={12}>Show 12 per page</option>
                <option value={24}>Show 24 per page</option>
              </select>
              <select
                style={controlSelect}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="position">Sort by Position</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
              <span style={itemCount}>{filteredProducts.length} items</span>
            </div>

            <div style={productGrid}>
              {paginatedProducts.map((product) => {
                const isInWishlist = isProductInWishlist(product.id);
                const isClicked = isProductClicked(product.id);
                const isHovered = hoveredCard === product.id;
                
                return (
                  <Link 
                    key={product.id} 
                    to={`/product/${product.id}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <div
                      style={productCard}
                      onMouseEnter={() => setHoveredCard(product.id)}
                      onMouseLeave={() => setHoveredCard(null)}
                    >
                      <div style={productImageWrapper}>
                        <img
                          src={product.image}
                          alt={product.name}
                          style={{
                            ...productImage,
                            transform: isHovered ? 'scale(1.08)' : 'scale(1)'
                          }}
                        />
                        
                        {/* Discount Badge with Amount */}
                     
                        
                        {isInWishlist && !isClicked && !isHovered && (
                          <div style={wishlistHeartIcon}>
                            <FiHeart size={18} color="#e74c3c" fill="#e74c3c" />
                          </div>
                        )}
                        
                        {isHovered && (
                          <div style={hoverIcons}>
                            <button 
                              style={iconBtn} 
                              onClick={(e) => { 
                                e.preventDefault(); 
                                e.stopPropagation(); 
                                navigate(`/product/${product.id}`);
                              }}
                            >
                              <FiEye size={16} />
                            </button>
                            <button 
                              style={iconBtn} 
                              onClick={(e) => { 
                                e.preventDefault(); 
                                e.stopPropagation(); 
                                handleAddToCart(product); 
                              }}
                            >
                              <FiShoppingBag size={16} />
                            </button>
                            <button 
                              style={{
                                ...iconBtn,
                                backgroundColor: isInWishlist ? '#e74c3c' : wishlistLoading === product.id ? '#F4D03F' : 'white',
                                color: isInWishlist ? 'white' : 'inherit'
                              }}
                              onClick={(e) => handleWishlistClick(e, product.id)}
                              disabled={wishlistLoading === product.id || isInWishlist}
                            >
                              {wishlistLoading === product.id ? (
                                <div style={loadingSpinner}></div>
                              ) : (
                                <FiHeart 
                                  size={16} 
                                  color={isInWishlist ? 'white' : 'inherit'}
                                  fill={isInWishlist ? 'white' : 'none'}
                                />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                      <div style={productInfo}>
                        <h4 style={productName}>{product.name}</h4>
                     <div style={priceWrapper}>
  <span style={productPrice}>₹{parseInt(product.price).toLocaleString('en-IN')}</span>
  {product.originalPrice && (
    <>
      <span style={originalPrice}>₹{parseInt(product.originalPrice).toLocaleString('en-IN')}</span>
      {product.discount && (
        <div style={discountBadgeSmall}>
          {product.discount}
        </div>
      )}
    </>
  )}
</div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div style={pagination}>
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    style={page === currentPage ? paginationActive : paginationLink}
                  >
                    {page}
                  </button>
                );
              })}
              {totalPages > 5 && <span>...</span>}
              {currentPage < totalPages && (
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  style={paginationLink}
                >
                  Next →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {isCartOpen && (
        <div style={overlay} onClick={() => setIsCartOpen(false)}>
          <div style={sideCart} onClick={(e) => e.stopPropagation()}>
            <div style={cartHeader}>
              <h3>Your Cart ({cart.length})</h3>
              <button onClick={() => setIsCartOpen(false)} style={closeBtn}>×</button>
            </div>
            <div style={cartItemsContainer}>
              {cart.length === 0 ? (
                <p style={{ textAlign: 'center', padding: '2rem' }}>Your cart is empty</p>
              ) : (
                cart.map(item => (
                  <div
                    key={item.id}
                    style={cartItem}
                    onMouseEnter={() => setHoveredCartItem(item.id)}
                    onMouseLeave={() => setHoveredCartItem(null)}
                  >
                    <img src={item.image} alt={item.name} style={cartItemImage} />
                    <div style={cartItemDetails}>
                      <h5>{item.name}</h5>
                      <p>₹{parseInt(item.price).toLocaleString('en-IN')}</p>
                      <div style={qtyControl}>
                        <button onClick={() => updateQty(item.id, item.qty - 1)}>-</button>
                        <input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) => updateQty(item.id, Number(e.target.value))}
                          style={qtyInput}
                        />
                        <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                      </div>
                    </div>
                    {hoveredCartItem === item.id && (
                      <button
                        style={deleteBtn}
                        onClick={() => removeFromCart(item.id)}
                      >
                        <FiTrash2 size={18} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <div style={checkoutBar}>
                <button style={checkoutBtn} onClick={handleCheckout}>
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

// ===== STYLES =====
const discountBadgeSmall = {
  backgroundColor: '#E74C3C',
  color: 'white',
  padding: '2px 6px',
  borderRadius: '4px',
  fontSize: '0.75rem',
  fontWeight: '700',
  marginLeft: '8px',
  display: 'inline-block',
};
const pageContainer = {
  maxWidth: '100%',
  marginTop:'0px',
  padding: '0 1.5rem',
  fontFamily: "'Playfair Display', serif",
   backgroundColor: "#fdfaf5",
};

const pageTitle = {
  fontSize: '2.4rem',
  fontWeight: '700',
  color: '#1a1a1a',
  marginBottom: '0.1rem',
  textAlign: 'center',
};

const pageDescription = {
  fontSize: '1.1rem',
  color: '#666',
  lineHeight: '1.7',
  marginBottom: '2rem',
  textAlign: 'center',
  maxWidth: '800px',
  margin: '0 auto 2rem',
};

const contentWrapper = {
  display: 'grid',
  gridTemplateColumns: '260px 1fr',
  gap: '2.5rem',
};

const filterSidebar = {
  backgroundColor: '#fff',
  padding: '1.8rem',
  borderRadius: '12px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  position: 'sticky',
  top: '2rem',
};

const filterTitle = {
  fontSize: '1.2rem',
  fontWeight: '700',
  color: '#1a1a1a',
  marginBottom: '1.2rem',
  borderBottom: '2px solid #F4D03F',
  paddingBottom: '0.5rem',
};

const colorGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  gap: '0.7rem',
  marginTop: '1rem',
};

const colorDot = {
  width: '24px',
  height: '24px',
  borderRadius: '50%',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};

const productGridContainer = {
  display: 'flex',
  flexDirection: 'column',
};

const controlsBar = {
  display: 'flex',
  gap: '1.2rem',
  marginBottom: '2rem',
  alignItems: 'center',
  flexWrap: 'wrap',
};

const controlSelect = {
  padding: '0.6rem 1rem',
  borderRadius: '8px',
  border: '1px solid #ddd',
  fontSize: '1rem',
  backgroundColor: '#fff',
  minWidth: '180px',
  boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
};

const itemCount = {
  fontSize: '1rem',
  color: '#666',
  fontWeight: '600',
};

const productGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
  gap: '2rem',
  marginBottom: '2.5rem',
};

const productCard = {
  backgroundColor: '#fff',
  borderRadius: '12px',
  overflow: 'hidden',
  boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
  transition: 'transform 0.4s ease, box-shadow 0.4s ease',
  position: 'relative',
};

const productImageWrapper = {
  position: 'relative',
  height: '300px',
  overflow: 'hidden',
};

const productImage = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
};

const discountBadge = {
  position: 'absolute',
  top: '16px',
  right: '16px',
  background: '#E74C3C',
  color: 'white',
  padding: '8px 10px',
  borderRadius: '6px',
  fontSize: '0.8rem',
  fontWeight: '700',
  zIndex: 2,
  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '2px',
  minWidth: '70px',
};

const discountPercentage = {
  fontSize: '0.85rem',
  fontWeight: '700',
  lineHeight: 1.2,
};

const discountAmountText = {
  fontSize: '0.7rem',
  fontWeight: '600',
  opacity: 0.9,
  lineHeight: 1.1,
};

const youSaveText = {
  fontSize: '0.85rem',
  color: '#27ae60',
  fontWeight: '600',
  marginTop: '4px',
};

const wishlistHeartIcon = {
  position: 'absolute',
  top: '16px',
  left: '16px',
  backgroundColor: 'white',
  borderRadius: '50%',
  width: '36px',
  height: '36px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
  zIndex: 2,
};

const hoverIcons = {
  position: 'absolute',
  bottom: '20px',
  left: '50%',
  transform: 'translateX(-50%)',
  display: 'flex',
  gap: '12px',
  zIndex: 3,
};

const iconBtn = {
  width: '46px',
  height: '46px',
  borderRadius: '50%',
  background: 'white',
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
  transition: 'all 0.3s ease',
};

const loadingSpinner = {
  width: '16px',
  height: '16px',
  border: '2px solid transparent',
  borderTop: '2px solid #F4D03F',
  borderRadius: '50%',
  animation: 'spin 1s linear infinite',
};

const productInfo = {
  padding: '1.3rem 1rem 1.2rem',
  textAlign: 'center',
};

const productName = {
  fontSize: '1.05rem',
  fontWeight: '600',
  color: '#1a1a1a',
  margin: '0.6rem 0 0.5rem',
  lineHeight: 1.4,
  minHeight: '2.8rem',
};

const priceWrapper = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '0.8rem',
};

const productPrice = {
  fontSize: '1.25rem',
  fontWeight: '800',
  color: '#00A166',
};

const originalPrice = {
  fontSize: '1rem',
  color: '#888',
  textDecoration: 'line-through',
};

const pagination = {
  display: 'flex',
  gap: '0.6rem',
  justifyContent: 'center',
  flexWrap: 'wrap',
  marginBottom: '3rem',
};

const paginationLink = {
  color: '#333',
  textDecoration: 'none',
  padding: '0.6rem 1rem',
  borderRadius: '8px',
  transition: 'all 0.2s',
  border: '1px solid #eee',
  background: 'white',
  minWidth: '40px',
  textAlign: 'center',
};

const paginationActive = {
  backgroundColor: '#F4D03F',
  color: '#1a1a1a',
  fontWeight: '700',
  border: '1px solid #F4D03F',
};

const overlay = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.5)',
  zIndex: 2000,
  display: 'flex',
  justifyContent: 'flex-end',
};

const sideCart = {
  width: '400px',
  backgroundColor: 'white',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
};

const cartHeader = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '1.2rem 1.5rem',
  borderBottom: '1px solid #eee',
};

const closeBtn = {
  background: 'none',
  border: 'none',
  fontSize: '2rem',
  cursor: 'pointer',
  color: '#666',
};

const cartItemsContainer = {
  flex: 1,
  overflowY: 'auto',
  padding: '0 1.5rem',
};

const cartItem = {
  display: 'flex',
  padding: '1.2rem 0',
  borderBottom: '1px solid #f5f5f5',
  position: 'relative',
};

const cartItemImage = {
  width: '70px',
  height: '90px',
  objectFit: 'cover',
  borderRadius: '6px',
};

const cartItemDetails = {
  flex: 1,
  marginLeft: '1.2rem',
};

const qtyControl = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  marginTop: '0.5rem',
};

const qtyInput = {
  width: '50px',
  padding: '6px',
  textAlign: 'center',
  border: '1px solid #ddd',
  borderRadius: '4px',
};

const deleteBtn = {
  position: 'absolute',
  right: '10px',
  top: '50%',
  transform: 'translateY(-50%)',
  background: '#ff6b6b',
  color: 'white',
  border: 'none',
  width: '32px',
  height: '32px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

const checkoutBar = {
  padding: '1.5rem',
  borderTop: '1px solid #eee',
  backgroundColor: '#fdfdfd',
};

const checkoutBtn = {
  width: '100%',
  padding: '14px',
  backgroundColor: '#F4D03F',
  color: '#1a1a1a',
  border: 'none',
  borderRadius: '8px',
  fontSize: '1.1rem',
  fontWeight: '700',
  cursor: 'pointer',
  transition: 'background 0.3s',
};

// ✅ Modal Styles
const styles = {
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
  modalButton: {
    padding: "10px 24px",
    backgroundColor: "#2ecc71",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.2s",
    width: "100%",
    maxWidth: "120px",
    margin: "0 auto"
  }
};

const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
`;
document.head.appendChild(styleSheet);

export default KanchipuramPattuSarees;