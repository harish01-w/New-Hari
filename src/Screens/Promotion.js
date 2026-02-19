import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import { FiEye, FiShoppingBag, FiHeart, FiTag } from 'react-icons/fi';
import axios from "axios";
import API_BASE_URL from "./apiConfig";
import localforage from "localforage";

const Promotion = () => {
  const [hoveredCard, setHoveredCard] = useState(null);
  const [promotionProducts, setPromotionProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(null);
  
  const navigate = useNavigate();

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
            promo && promo.isActive // Only check if promotion is active in database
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
    e.preventDefault();
    e.stopPropagation();

    const customerId = await localforage.getItem("customerId");
    if (!customerId) {
      alert('Please login to add items to wishlist');
      navigate('/account');
      return;
    }

    setWishlistLoading(product.id);

    try {
      if (isInWishlist(product.id)) {
        // Remove from wishlist
        await axios.delete(`${API_BASE_URL}api/Category/RemoveFromWishlist`, {
          data: { customerId, productId: product.id }
        });
        setWishlist(prev => prev.filter(item => item.productId !== product.id && item.id !== product.id));
      } else {
        // Add to wishlist
        await axios.post(`${API_BASE_URL}api/Category/AddToWishlist`, {
          customerId,
          productId: product.id
        });
        setWishlist(prev => [...prev, { productId: product.id }]);
      }
    } catch (err) {
      console.error('Error toggling wishlist:', err);
      alert('Failed to update wishlist');
    } finally {
      setWishlistLoading(null);
    }
  };

  // Add to cart
  const addToCart = async (product, e) => {
    e.preventDefault();
    e.stopPropagation();

    const customerId = await localforage.getItem("customerId");
    if (!customerId) {
      alert('Please login to add items to cart');
      navigate('/account');
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}api/Category/AddToCart`, {
        customerId,
        productId: product.id,
        quantity: 1
      });
      alert('Product added to cart!');
    } catch (err) {
      console.error('Error adding to cart:', err);
      alert('Failed to add to cart');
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
      <div style={styles.pageContainer}>
        {/* Hero Section */}
        <div style={styles.heroSection}>
          <div style={styles.heroOverlay}></div>
          <div style={styles.heroContent}>
            <div style={styles.heroIcon}>
              <FiTag size={48} />
            </div>
            <h1 style={styles.heroTitle}>Exclusive Promotions</h1>
            <p style={styles.heroSubtitle}>Discover our finest silk sarees at special prices</p>
            <div style={styles.heroDivider}></div>
          </div>
        </div>

        {/* Products Grid */}
        <div style={styles.container}>
          <div style={styles.productsHeader}>
            <h2 style={styles.sectionTitle}>
              Limited Time Offers
            </h2>
            <p style={styles.productCount}>
              {promotionProducts.length} {promotionProducts.length === 1 ? 'exclusive offer' : 'exclusive offers'} available
            </p>
          </div>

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
                <div 
                  key={product.id} 
                  style={styles.productCardWrapper}
                  onMouseEnter={() => setHoveredCard(product.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  {/* Action Buttons Above Card - Only on Hover */}
                  {hoveredCard === product.id && (
                    <div style={styles.actionButtonsTop}>
                      <button
                        style={styles.topActionButton}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/product/${product.id}`);
                        }}
                        title="View Product"
                      >
                        <FiEye size={16} />
                      </button>
                      <button
                        style={{
                          ...styles.topActionButton,
                          backgroundColor: isInWishlist(product.id) ? '#ef4444' : '#fff',
                          color: isInWishlist(product.id) ? '#fff' : '#1a1a1a'
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          toggleWishlist(product, e);
                        }}
                        disabled={wishlistLoading === product.id}
                        title={isInWishlist(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                      >
                        <FiHeart 
                          size={16} 
                          fill={isInWishlist(product.id) ? '#fff' : 'none'}
                        />
                      </button>
                      {product.price > 0 && (
                        <button
                          style={styles.topActionButton}
                          onClick={(e) => {
                            e.preventDefault();
                            addToCart(product, e);
                          }}
                          title="Add to Cart"
                        >
                          <FiShoppingBag size={16} />
                        </button>
                      )}
                    </div>
                  )}

                  <Link
                    to={`/product/${product.id}`}
                    style={styles.productCardLink}
                  >
                  <div style={{
                    ...styles.productCard,
                    transform: hoveredCard === product.id ? 'translateY(-8px)' : 'translateY(0)',
                    boxShadow: hoveredCard === product.id 
                      ? '0 16px 32px rgba(212, 175, 55, 0.25)' 
                      : '0 4px 16px rgba(0,0,0,0.08)'
                  }}>
                    {/* Expired Badge */}
                    {!product.isCurrentlyActive && product.daysRemaining < 0 && (
                      <div style={styles.expiredBadge}>
                        <span style={styles.expiredText}>EXPIRED</span>
                      </div>
                    )}
                    
                    {/* Discount Badge */}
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
                    <div style={styles.imageWrapper}>
                      <img
                        src={product.imagePath}
                        alt={product.prodName}
                        style={{
                          ...styles.productImage,
                          transform: hoveredCard === product.id ? 'scale(1.05)' : 'scale(1)'
                        }}
                      />
                    </div>

                    {/* Product Info */}
                    <div style={styles.productInfo}>
                      <h3 style={styles.productName}>{product.prodName}</h3>
                      
                      {product.price > 0 ? (
                        <div style={styles.priceContainer}>
                          {product.discount > 0 ? (
                            <>
                              <div style={styles.priceRow}>
                                <span style={styles.originalPrice}>
                                  ₹{product.price.toLocaleString('en-IN')}
                                </span>
                                <span style={styles.savingsText}>
                                  Save ₹{(product.price - product.discountAmnt).toLocaleString('en-IN')}
                                </span>
                              </div>
                              <span style={styles.discountedPrice}>
                                ₹{product.discountAmnt.toLocaleString('en-IN')}
                              </span>
                            </>
                          ) : (
                            <span style={styles.price}>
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
              </div>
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
const styles = {
  pageContainer: {
    minHeight: '100vh',
    backgroundColor: '#fdfbf7',
    fontFamily: "'Lora', serif"
  },
  heroSection: {
    position: 'relative',
    background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)',
    padding: '5rem 2rem',
    textAlign: 'center',
    color: '#fff',
    marginBottom: '3rem',
    overflow: 'hidden'
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.1) 0%, transparent 70%)',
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
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #D4AF37 0%, #f4d03f 100%)',
    color: '#1a1a1a',
    marginBottom: '1.5rem',
    boxShadow: '0 8px 24px rgba(212, 175, 55, 0.4)',
    animation: 'pulse 2s ease-in-out infinite'
  },
  heroTitle: {
    fontSize: '3.5rem',
    fontWeight: '700',
    margin: '0 0 1rem',
    fontFamily: "'Playfair Display', serif",
    textShadow: '0 2px 8px rgba(0,0,0,0.3)',
    letterSpacing: '2px',
    background: 'linear-gradient(135deg, #fff 0%, #D4AF37 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text'
  },
  heroSubtitle: {
    fontSize: '1.3rem',
    opacity: 0.9,
    fontWeight: '400',
    fontFamily: "'Lora', serif",
    color: '#e0e0e0',
    marginBottom: '2rem',
    letterSpacing: '0.5px'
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
    fontSize: '2.5rem',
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
    fontSize: '1.1rem',
    color: '#666',
    margin: 0,
    fontFamily: "'Lora', serif",
    fontStyle: 'italic'
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '1.5rem',
    marginTop: '2rem'
  },
  productCardWrapper: {
    position: 'relative'
  },
  actionButtonsTop: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.5rem',
    marginBottom: '0.75rem',
    padding: '0.5rem',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    border: '1px solid rgba(212, 175, 55, 0.2)',
    animation: 'slideDown 0.3s ease'
  },
  topActionButton: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#fff',
    border: '1px solid #e0e0e0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    color: '#1a1a1a',
    boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
  },
  productCardLink: {
    textDecoration: 'none',
    color: 'inherit',
    display: 'block'
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    overflow: 'hidden',
    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    position: 'relative',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    border: '1px solid rgba(212, 175, 55, 0.1)'
  },
  discountBadge: {
    position: 'absolute',
    top: '0.75rem',
    right: '0.75rem',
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
    top: '0.75rem',
    left: '0.75rem',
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
    top: '0.75rem',
    right: '0.75rem',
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
  imageWrapper: {
    position: 'relative',
    width: '100%',
    paddingTop: '133%',
    overflow: 'hidden',
    backgroundColor: '#f8f8f8'
  },
  productImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
  },
  hoverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.7) 100%)',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    padding: '1.5rem',
    animation: 'fadeIn 0.3s ease',
    zIndex: 2
  },
  hoverActions: {
    display: 'flex',
    gap: '1rem',
    animation: 'slideUp 0.3s ease'
  },
  actionButton: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    backgroundColor: '#fff',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
    transition: 'all 0.3s ease',
    color: '#1a1a1a'
  },
  productInfo: {
    padding: '1rem',
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    background: 'linear-gradient(180deg, #ffffff 0%, #fffef9 100%)'
  },
  productName: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#1a1a1a',
    margin: '0 0 0.75rem',
    lineHeight: 1.4,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    fontFamily: "'Lora', serif",
    minHeight: '2.8rem'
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
    fontFamily: "'Lora', serif"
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
};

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
