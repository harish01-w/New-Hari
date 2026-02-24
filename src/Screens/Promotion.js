import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import { FiEye, FiShoppingBag, FiHeart, FiTag, FiCheck } from 'react-icons/fi';
import axios from "axios";
import API_BASE_URL from "./apiConfig";
import localforage from "localforage";
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';
import sareeLeft from '../assets/ourcollection1.jpeg';
import sareeRight from '../assets/ourcollection2.jpeg';

const Promotion = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [promotionProducts, setPromotionProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(null);
  const [addToCartLoading, setAddToCartLoading] = useState(false);
  const [modal, setModal] = useState({
    show: false,
    title: '',
    message: '',
    type: 'success',
    autoClose: true,
    duration: 3000
  });

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navigate = useNavigate();
  const styles = getStyles(isMobile);

  // Helper functions
  const getCustomerIdFromSession = () => {
    try {
      const customerIdSession = sessionStorage.getItem("customerId");
      return customerIdSession ? parseInt(customerIdSession, 10) : null;
    } catch (error) {
      console.error('Error getting customerId from session:', error);
      return null;
    }
  };

  const getCompanyId = () => 1;

  const getAuthToken = () => {
    return sessionStorage.getItem("customerToken");
  };

  const showModal = (title, message, type = 'success', autoClose = true, duration = 3000) => {
    setModal({
      show: true,
      title: title,
      message: message,
      type: type,
      autoClose: autoClose,
      duration: duration
    });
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

  // Fetch promotion products
  useEffect(() => {
    const fetchPromotionProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch products from GetWeeklyPromotions API
        const response = await axios.get(`${API_BASE_URL}api/Category/GetWeeklyPromotions`);

        // Handle different response formats
        const statusCode = response.data?.statusCode || response.data?.StatusCode;
        const data = response.data?.data || response.data?.Data;

        if (statusCode === 200 && data) {
          // Show all active promotions (don't filter by isCurrentlyActive)
          // This allows showing expired promotions too
          const allPromotions = (Array.isArray(data) ? data : []).filter(promo =>
            promo && promo.masterIsActive !== false // Changed from promo.isActive to match API response
          );

          // Transform the data to match the product card format
          const products = allPromotions
            .filter(promo => promo.productID && promo.productName) // Ensure required fields exist
            .map(promo => ({
              id: promo.productID,
              prodName: promo.productName || 'Unnamed Product',
              imagePath: promo.productImage || '',
              price: promo.originalPrice || 0,
              discountAmnt: promo.promotionalPrice || 0,
              discount: promo.discountPercentage || 0,
              categoryID: promo.categoryID,
              subCategoryID: promo.subCategoryID,
              promotionName: promo.promotionName || '',
              isCurrentlyActive: promo.isCurrentlyActive,
              daysRemaining: promo.daysRemaining,
              startDate: promo.startDate,
              endDate: promo.endDate
            }));

          // Remove duplicates (same product might be in multiple promotions)
          const uniqueProducts = products.reduce((acc, current) => {
            const exists = acc.find(item => item.id === current.id);
            if (!exists) {
              acc.push(current);
            }
            return acc;
          }, []);

          setPromotionProducts(uniqueProducts);
        } else if (statusCode === 500) {
          // Backend error - show empty state instead of error
          console.warn('Backend returned 500 error, showing empty state');
          setPromotionProducts([]);
        } else {
          setError('Failed to load promotion products');
        }
      } catch (err) {
        console.error('Error fetching promotion products:', err);

        // If it's a 500 error or null data error, show empty state instead of error message
        if (err.response?.status === 500 || err.response?.data?.error?.includes('Null')) {
          console.warn('Backend error detected, showing empty state');
          setPromotionProducts([]);
        } else {
          setError('Failed to load promotion products');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPromotionProducts();
  }, []);

  // Fetch wishlist
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const customerId = await localforage.getItem("customerId");
        if (!customerId) return;

        const response = await axios.get(`${API_BASE_URL}api/Category/GetWishlist?customerId=${customerId}`);
        if (response.data && response.data.statusCode === 200) {
          setWishlist(response.data.data || []);
        }
      } catch (err) {
        console.error('Error fetching wishlist:', err);
      }
    };

    fetchWishlist();
  }, []);

  // Check if product is in wishlist
  const isInWishlist = (productId) => {
    return wishlist.some(item => item.productId === productId || item.id === productId);
  };

  // Toggle wishlist
  const toggleWishlist = async (product, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!product || !product.id) {
      showModal('Error', 'Product information is missing!', 'error');
      return;
    }

    try {
      setWishlistLoading(product.id);

      const customerIdSession = getCustomerIdFromSession();
      const customerIdLocal = await localforage.getItem("customerId");
      const customerId = customerIdSession || customerIdLocal;
      const authToken = getAuthToken();

      // If not logged in, just tell user
      if (!customerId) {
        showModal('Login Required', 'Please login to add items to your wishlist', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
        return;
      }

      const companyId = getCompanyId();

      if (isInWishlist(product.id)) {
        // Remove from wishlist
        await axios.post(`${API_BASE_URL}api/Category/DeleteWishlist`, {
          customerId: parseInt(customerId),
          productId: parseInt(product.id)
        });
        setWishlist(prev => prev.filter(item => item.productId !== product.id && item.id !== product.id));
        showModal('Removed', 'Removed from Wishlist!', 'success');
      } else {
        // Add to wishlist
        const wishlistData = {
          companyId: companyId,
          productId: parseInt(product.id),
          customerIds: [parseInt(customerId)]
        };

        const response = await axios.post(
          `${API_BASE_URL}api/Category/AddToWishlist`,
          wishlistData,
          {
            headers: authToken ? {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authToken}`
            } : {
              'Content-Type': 'application/json'
            }
          }
        );

        if (response.data.statusCode === 200 || response.data.success) {
          setWishlist(prev => [...prev, { productId: product.id, id: product.id }]);
          showModal('Added', 'Added To Wishlist Successfully!', 'success');
        } else {
          showModal('Error', response.data.message || 'Failed to add to wishlist', 'error');
        }
      }

    } catch (error) {
      console.error('Error toggling wishlist:', error);
      if (error.response?.status === 401) {
        showModal('Login Required', 'Please login to add items to your wishlist', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
      } else {
        showModal('Error', 'Failed to update wishlist', 'error');
      }
    } finally {
      setWishlistLoading(null);
    }
  };

  // Add to cart
  const addToCart = async (product, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!product || !product.id) {
      showModal('Error', 'Product information is missing!', 'error');
      return;
    }

    try {
      setAddToCartLoading(true);

      const token = await localforage.getItem("jwtToken");
      const customerIdSession = getCustomerIdFromSession();
      const customerIdLocal = await localforage.getItem("customerId");
      const customerId = customerIdSession || customerIdLocal;

      if (!customerId) {
        showModal('Login Required', 'Please login to add items to cart', 'error');
        setTimeout(() => {
          navigate("/account");
        }, 2000);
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
          headers: token ? {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          } : {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.statusCode === 200 || response.data.success) {
        showModal('Success', `Added ${product.prodName || 'Item'} to cart!`, 'success');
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

  if (loading) {
    return (
      <>
        <Header />
        <div style={styles.container}>
          <div style={styles.loadingContainer}>
            <p style={styles.loadingText}>Loading promotions...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div style={styles.container}>
          <div style={styles.errorContainer}>
            <p style={styles.errorText}>{error}</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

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

      <div style={styles.pageContainer}>
        {/* Hero Section */}
        <div style={styles.heroSection}>
          <img src={sareeLeft} alt="Saree Bundle Left" style={styles.sideImageLeft} />
          <img src={sareeRight} alt="Saree Bundle Right" style={styles.sideImageRight} />
          <div style={styles.heroOverlay}></div>
          <div style={styles.heroContent}>
            <div style={styles.heroIcon}>
              <FiTag size={32} />
            </div>
            <div style={styles.limitedOfferBadge}>
              Limited Time Offer
            </div>
            <h1 style={styles.heroTitle}>Exclusive Promotions</h1>
            <p style={styles.heroSubtitle}>Discover our finest silk sarees at special prices</p>
            <div style={styles.heroDivider}></div>
          </div>
        </div>

        {/* Products Grid */}
        <div style={styles.container}>

          {promotionProducts.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>
                <FiTag size={80} color="#D4AF37" />
              </div>
              <h3 style={styles.emptyTitle}>No Active Promotions</h3>
              <p style={styles.emptyText}>Check back soon for exclusive deals on our premium silk sarees</p>
              <button style={styles.shopButton} onClick={() => navigate('/ViewAllProducts')}>
                Explore All Collections
              </button>
            </div>
          ) : (
            <div style={styles.productsGrid}>
              {promotionProducts.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  style={styles.productCardLink}
                  onMouseEnter={() => setHoveredCard(product.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div style={{
                    ...styles.productCard,
                    transform: hoveredCard === product.id ? 'translateY(-5px)' : 'translateY(0)',
                    boxShadow: hoveredCard === product.id
                      ? '0 8px 25px rgba(0,0,0,0.15)'
                      : '0 4px 15px rgba(0,0,0,0.06)'
                  }}>
                    {/* Product Image Container */}
                    <div style={styles.imageWrapper}>
                      {/* Watermark overlay */}
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: 0.1,
                        pointerEvents: 'none',
                        zIndex: 1,
                      }}>
                        <span style={{
                          fontSize: '2rem',
                          fontWeight: 'bold',
                          color: '#000',
                          transform: 'rotate(-45deg)',
                          whiteSpace: 'nowrap'
                        }}>Hari Silks</span>
                      </div>

                      {isInWishlist(product.id) && hoveredCard !== product.id && (
                        <div style={{
                          position: 'absolute',
                          top: '10px',
                          left: '10px',
                          backgroundColor: 'transparent',
                          borderRadius: '50%',
                          width: '30px',
                          height: '30px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          zIndex: 2,
                        }}>
                          <FiHeart size={18} color="#e74c3c" fill="#e74c3c" />
                        </div>
                      )}

                      {/* Expired Badge - Top Right */}
                      {!product.isCurrentlyActive && product.daysRemaining < 0 && (
                        <div style={styles.expiredBadge}>
                          <span style={styles.expiredText}>EXPIRED</span>
                        </div>
                      )}

                      {/* Discount Badge - Top Right */}
                      {product.discount > 0 && product.isCurrentlyActive && (
                        <div style={styles.discountBadge}>
                          <span style={styles.discountText}>{product.discount}%</span>
                          <span style={styles.discountLabel}>OFF</span>
                        </div>
                      )}

                      {/* Discount Badge for Expired (grayed out) */}
                      {product.discount > 0 && !product.isCurrentlyActive && (
                        <div style={styles.discountBadgeExpired}>
                          <span style={styles.discountText}>{product.discount}%</span>
                          <span style={styles.discountLabel}>OFF</span>
                        </div>
                      )}

                      {/* Product Image */}
                      <ProductImageWithWatermark
                        src={product.imagePath}
                        alt={product.prodName}
                        style={{
                          ...styles.productImage,
                          transform: hoveredCard === product.id ? 'scale(1.08)' : 'scale(1)'
                        }}
                        watermarkText="Hari Silks"
                        watermarkOpacity={0.3}
                        watermarkFontSize="24px"
                      />

                      {/* Hover Action Buttons - Bottom Center */}
                      {hoveredCard === product.id && (
                        <div style={styles.hoverIcons}>
                          <button
                            style={styles.iconBtn}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              navigate(`/product/${product.id}`);
                            }}
                            title="View Product"
                          >
                            <FiEye size={16} />
                          </button>
                          {product.price > 0 && (
                            <button
                              style={styles.iconBtn}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                addToCart(product, e);
                              }}
                              title="Add to Cart"
                            >
                              <FiShoppingBag size={16} />
                            </button>
                          )}
                          <button
                            style={{
                              ...styles.iconBtn,
                              backgroundColor: isInWishlist(product.id) ? '#e74c3c' : wishlistLoading === product.id ? '#F4D03F' : 'white',
                              color: isInWishlist(product.id) ? 'white' : 'inherit'
                            }}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleWishlist(product, e);
                            }}
                            disabled={wishlistLoading === product.id || isInWishlist(product.id)}
                            title={isInWishlist(product.id) ? 'In Wishlist' : 'Add to Wishlist'}
                          >
                            {wishlistLoading === product.id ? (
                              <div style={{
                                width: '16px', height: '16px', border: '2px solid transparent',
                                borderTop: '2px solid #F4D03F', borderRadius: '50%', animation: 'spin 1s linear infinite'
                              }}></div>
                            ) : (
                              <FiHeart
                                size={16}
                                color={isInWishlist(product.id) ? 'white' : 'inherit'}
                                fill={isInWishlist(product.id) ? 'white' : 'none'}
                              />
                            )}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div style={{
                      padding: '0.4rem 0.8rem 0.6rem',
                      textAlign: 'center',
                      flexGrow: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}>
                      <h4 style={{
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        color: '#1a1a1a',
                        margin: '0.3rem 0 0',
                        lineHeight: 1.3,
                        fontFamily: "'Playfair Display', serif",
                      }}>{product.prodName}</h4>

                      {product.price > 0 ? (
                        <div style={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          gap: '0.5rem',
                          flexWrap: 'wrap',
                        }}>
                          {product.discount > 0 ? (
                            <>
                              <span style={{
                                fontSize: '1rem',
                                fontWeight: '800',
                                color: '#00A166',
                                textAlign: "center",
                              }}>
                                ₹{product.discountAmnt.toLocaleString('en-IN')}
                              </span>
                              <span style={{
                                fontSize: '0.85rem',
                                color: '#888',
                                textDecoration: 'line-through',
                                textAlign: 'center',
                              }}>
                                ₹{product.price.toLocaleString('en-IN')}
                              </span>
                              <div style={{
                                backgroundColor: '#E74C3C',
                                color: 'white',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                marginLeft: '8px',
                                display: 'inline-block',
                              }}>
                                {product.discount}% OFF
                              </div>
                            </>
                          ) : (
                            <span style={{
                              fontSize: '1rem',
                              fontWeight: '800',
                              color: '#00A166',
                              textAlign: "center",
                            }}>
                              ₹{product.price.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      ) : (
                        <p style={styles.contactPrice}>Contact for price</p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

// Styles - Premium Hari Silks Theme
const getStyles = (isMobile) => ({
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
    lineHeight: "1.3",
    fontFamily: "'Playfair Display', serif",
  },
  modalMessage: {
    fontSize: "14px",
    color: "#555",
    marginBottom: "20px",
    lineHeight: "1.4"
  },
  pageContainer: {
    minHeight: '100vh',
    backgroundColor: '#fdfbf7',
    fontFamily: "'Lora', serif"
  },
  heroSection: {
    position: 'relative',
    background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
    padding: '2.5rem 1rem',
    textAlign: 'center',
    color: '#fff',
    marginBottom: '2rem',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '220px',
    borderBottom: '3px solid #D4AF37'
  },
  sideImageLeft: {
    position: 'absolute',
    left: isMobile ? '-80px' : '-40px',
    top: '50%',
    transform: 'translateY(-50%) rotate(-5deg)',
    height: isMobile ? '140px' : '180px',
    width: isMobile ? '180px' : '260px',
    objectFit: 'cover',
    borderRadius: '10px',
    opacity: 0.6,
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
    zIndex: 0,
    pointerEvents: 'none'
  },
  sideImageRight: {
    position: 'absolute',
    right: isMobile ? '-80px' : '-40px',
    top: '50%',
    transform: 'translateY(-50%) rotate(5deg)',
    height: isMobile ? '140px' : '180px',
    width: isMobile ? '180px' : '260px',
    objectFit: 'cover',
    borderRadius: '10px',
    opacity: 0.6,
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
    zIndex: 0,
    pointerEvents: 'none'
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.05) 0%, transparent 70%)',
    pointerEvents: 'none'
  },
  heroContent: {
    position: 'relative',
    maxWidth: '900px',
    margin: '0 auto',
    zIndex: 1
  },
  heroIcon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '45px',
    height: '45px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #D4AF37 0%, #f4d03f 100%)',
    color: '#1a1a1a',
    marginBottom: '0.8rem',
    boxShadow: '0 8px 18px rgba(212, 175, 55, 0.4)',
    animation: 'pulse 2s ease-in-out infinite'
  },
  heroTitle: {
    fontSize: '2.5rem',
    fontWeight: '700',
    margin: '0 0 0.5rem',
    fontFamily: "'Playfair Display', serif",
    textShadow: '0 4px 15px rgba(0,0,0,0.8)',
    letterSpacing: '1.5px',
    background: 'linear-gradient(135deg, #fff 0%, #D4AF37 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text'
  },
  heroSubtitle: {
    fontSize: '1.1rem',
    opacity: 1,
    fontWeight: '500',
    fontFamily: "'Lora', serif",
    color: '#ffffff',
    marginBottom: '1.2rem',
    letterSpacing: '0.5px',
    textShadow: '0 2px 10px rgba(0,0,0,0.8)'
  },
  limitedOfferBadge: {
    display: 'inline-block',
    padding: '4px 12px',
    background: 'rgba(212, 175, 55, 0.2)',
    border: '1px solid #D4AF37',
    borderRadius: '20px',
    color: '#D4AF37',
    fontSize: '0.75rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    marginBottom: '10px'
  },
  heroDivider: {
    width: '100px',
    height: '3px',
    background: 'linear-gradient(90deg, transparent, #D4AF37, transparent)',
    margin: '0 auto'
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 2rem 5rem'
  },
  productsHeader: {
    marginBottom: '3rem',
    textAlign: 'center',
    paddingBottom: '1.5rem',
    borderBottom: '2px solid rgba(212, 175, 55, 0.2)'
  },
  sectionTitle: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#1a1a1a',
    margin: '0 0 0.75rem',
    fontFamily: "'Playfair Display', serif",
    letterSpacing: '1px'
  },
  titleIcon: {
    color: '#D4AF37',
    fontSize: '2rem',
    marginRight: '0.5rem'
  },
  productCount: {
    fontSize: '0.9rem',
    color: '#666',
    margin: 0,
    fontFamily: "'Lora', serif",
    fontStyle: 'italic'
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '15px',
    marginTop: '2rem'
  },
  productCardLink: {
    textDecoration: 'none',
    color: 'inherit',
    display: 'block'
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: '10px',
    overflow: 'hidden',
    boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
    transition: 'transform 0.4s ease, box-shadow 0.4s ease',
    position: 'relative',
    height: '100%',
    display: 'flex',
    flexDirection: 'column'
  },
  imageWrapper: {
    position: 'relative',
    height: '220px',
    overflow: 'hidden',
    backgroundColor: '#f8f8f8'
  },
  productImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  },
  wishlistHeartIcon: {
    position: 'absolute',
    top: '10px',
    left: '10px',
    backgroundColor: 'white',
    borderRadius: '50%',
    width: '30px',
    height: '30px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
    zIndex: 2,
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  hoverIcons: {
    position: 'absolute',
    bottom: '12px',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    gap: '8px',
    zIndex: 3,
    animation: 'slideUp 0.3s ease'
  },
  iconBtn: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    background: 'white',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
    transition: 'all 0.3s ease',
    color: '#1a1a1a'
  },
  productInfo: {
    padding: '0.2rem 0.8rem 0.4rem',
    textAlign: 'center',
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  },
  productName: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#1a1a1a',
    margin: '0.3rem 0 0',
    lineHeight: 1.3,
    fontFamily: "'Playfair Display', serif",
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden'
  },
  discountBadge: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    color: '#fff',
    padding: '0.5rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '800',
    zIndex: 3,
    boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4)',
    fontFamily: "'Montserrat', sans-serif",
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    lineHeight: 1.1,
    minWidth: '50px'
  },
  discountText: {
    fontSize: '1rem',
    fontWeight: '900'
  },
  discountLabel: {
    fontSize: '0.6rem',
    fontWeight: '600',
    letterSpacing: '0.5px'
  },
  expiredBadge: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
    color: '#fff',
    padding: '0.4rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.65rem',
    fontWeight: '800',
    zIndex: 3,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
    fontFamily: "'Montserrat', sans-serif",
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  expiredText: {
    fontSize: '0.65rem',
    fontWeight: '800'
  },
  discountBadgeExpired: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
    color: '#fff',
    padding: '0.5rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '800',
    zIndex: 3,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
    fontFamily: "'Montserrat', sans-serif",
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    lineHeight: 1.1,
    minWidth: '50px',
    opacity: 0.7
  },
  priceContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem'
  },
  priceRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flexWrap: 'wrap'
  },
  price: {
    fontSize: '1.2rem',
    fontWeight: '800',
    color: '#D4AF37',
    fontFamily: "'Montserrat', sans-serif"
  },
  originalPrice: {
    fontSize: '0.85rem',
    color: '#999',
    textDecoration: 'line-through',
    fontFamily: "'Montserrat', sans-serif",
    fontWeight: '500'
  },
  discountedPrice: {
    fontSize: '1.3rem',
    fontWeight: '900',
    color: '#ef4444',
    fontFamily: "'Montserrat', sans-serif"
  },
  savingsText: {
    fontSize: '0.7rem',
    color: '#10b981',
    fontWeight: '700',
    fontFamily: "'Montserrat', sans-serif",
    backgroundColor: '#d1fae5',
    padding: '0.2rem 0.5rem',
    borderRadius: '8px'
  },
  contactPrice: {
    fontSize: '1.1rem',
    color: '#666',
    fontStyle: 'italic',
    fontFamily: "'Lora', serif",
    margin: 0
  },
  emptyState: {
    textAlign: 'center',
    padding: '5rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2rem',
    backgroundColor: '#fff',
    borderRadius: '24px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
    border: '2px dashed rgba(212, 175, 55, 0.3)'
  },
  emptyIcon: {
    animation: 'float 3s ease-in-out infinite'
  },
  emptyTitle: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#1a1a1a',
    margin: 0,
    fontFamily: "'Playfair Display', serif"
  },
  emptyText: {
    fontSize: '1.2rem',
    color: '#666',
    fontFamily: "'Lora', serif",
    maxWidth: '500px',
    lineHeight: 1.6
  },
  shopButton: {
    padding: '1.25rem 3rem',
    background: 'linear-gradient(135deg, #D4AF37 0%, #f4d03f 100%)',
    color: '#1a1a1a',
    border: 'none',
    borderRadius: '50px',
    fontSize: '1.1rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontFamily: "'Montserrat', sans-serif",
    boxShadow: '0 6px 20px rgba(212, 175, 55, 0.3)',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },
  loadingContainer: {
    textAlign: 'center',
    padding: '5rem 2rem',
    backgroundColor: '#fff',
    borderRadius: '24px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.06)'
  },
  loadingText: {
    fontSize: '1.3rem',
    color: '#666',
    fontFamily: "'Lora', serif"
  },
  errorContainer: {
    textAlign: 'center',
    padding: '5rem 2rem',
    backgroundColor: '#fff',
    borderRadius: '24px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.06)'
  },
  errorText: {
    fontSize: '1.3rem',
    color: '#ef4444',
    fontFamily: "'Lora', serif"
  }
});

// Add CSS animations
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
    
    @keyframes slideUp {
      from {
        transform: translateY(20px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
    
    @keyframes slideDown {
      from {
        transform: translateY(-10px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
    
    @keyframes pulse {
      0%, 100% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.05);
      }
    }
    
    @keyframes float {
      0%, 100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-20px);
      }
    }
  `;
  if (!document.querySelector('#promotion-animations')) {
    style.id = 'promotion-animations';
    document.head.appendChild(style);
  }
}

export default Promotion;
