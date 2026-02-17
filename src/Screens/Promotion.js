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
        // Fetch products with discount > 0 or special promotion flag
        const response = await axios.get(`${API_BASE_URL}api/Category/GetPromotionProducts`);
        
        if (response.data && response.data.statusCode === 200) {
          setPromotionProducts(response.data.data || []);
        } else {
          setError('Failed to load promotion products');
        }
      } catch (err) {
        console.error('Error fetching promotion products:', err);
        setError('Failed to load promotion products');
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
          <div style={styles.heroContent}>
            <h1 style={styles.heroTitle}>Special Promotions</h1>
            <p style={styles.heroSubtitle}>Exclusive deals on premium silk sarees</p>
          </div>
        </div>

        {/* Products Grid */}
        <div style={styles.container}>
          <div style={styles.productsHeader}>
            <h2 style={styles.sectionTitle}>
              <FiTag style={styles.titleIcon} />
              Promotional Offers
            </h2>
            <p style={styles.productCount}>
              {promotionProducts.length} {promotionProducts.length === 1 ? 'product' : 'products'} on sale
            </p>
          </div>

          {promotionProducts.length === 0 ? (
            <div style={styles.emptyState}>
              <FiTag size={64} color="#ddd" />
              <p style={styles.emptyText}>No promotions available at the moment</p>
              <button style={styles.shopButton} onClick={() => navigate('/ViewAllProducts')}>
                Browse All Products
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
                    transform: hoveredCard === product.id ? 'translateY(-8px)' : 'translateY(0)',
                    boxShadow: hoveredCard === product.id 
                      ? '0 12px 24px rgba(0,0,0,0.15)' 
                      : '0 4px 12px rgba(0,0,0,0.08)'
                  }}>
                    {/* Discount Badge */}
                    {product.discount > 0 && (
                      <div style={styles.discountBadge}>
                        {product.discount}% OFF
                      </div>
                    )}

                    {/* Product Image */}
                    <div style={styles.imageWrapper}>
                      <img
                        src={product.imagePath}
                        alt={product.prodName}
                        style={styles.productImage}
                      />
                      
                      {/* Hover Actions */}
                      {hoveredCard === product.id && (
                        <div style={styles.hoverActions}>
                          <button
                            style={styles.actionButton}
                            onClick={(e) => {
                              e.preventDefault();
                              navigate(`/product/${product.id}`);
                            }}
                            title="Quick View"
                          >
                            <FiEye size={18} />
                          </button>
                          <button
                            style={{
                              ...styles.actionButton,
                              backgroundColor: isInWishlist(product.id) ? '#ef4444' : '#fff'
                            }}
                            onClick={(e) => toggleWishlist(product, e)}
                            disabled={wishlistLoading === product.id}
                            title={isInWishlist(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                          >
                            <FiHeart 
                              size={18} 
                              fill={isInWishlist(product.id) ? '#fff' : 'none'}
                              color={isInWishlist(product.id) ? '#fff' : '#1a1a1a'}
                            />
                          </button>
                          {product.price > 0 && (
                            <button
                              style={styles.actionButton}
                              onClick={(e) => addToCart(product, e)}
                              title="Add to Cart"
                            >
                              <FiShoppingBag size={18} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div style={styles.productInfo}>
                      <h3 style={styles.productName}>{product.prodName}</h3>
                      
                      {product.price > 0 ? (
                        <div style={styles.priceContainer}>
                          {product.discount > 0 ? (
                            <>
                              <span style={styles.originalPrice}>
                                ₹{product.price.toLocaleString('en-IN')}
                              </span>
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
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

// Styles - Updated to match ViewAllProducts theme
const styles = {
  pageContainer: {
    minHeight: '100vh',
    backgroundColor: '#fcfaf7',
    fontFamily: "'Lora', serif"
  },
  heroSection: {
    background: 'linear-gradient(135deg, #D4AF37 0%, #c19a2a 100%)',
    padding: '3rem 2rem',
    textAlign: 'center',
    color: '#fff',
    marginBottom: '2rem',
    boxShadow: '0 4px 12px rgba(212, 175, 55, 0.2)'
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto'
  },
  heroTitle: {
    fontSize: '2.8rem',
    fontWeight: '700',
    margin: '0 0 0.5rem',
    fontFamily: "'Playfair Display', serif",
    textShadow: '0 2px 4px rgba(0,0,0,0.2)',
    letterSpacing: '1px'
  },
  heroSubtitle: {
    fontSize: '1.2rem',
    opacity: 0.95,
    fontWeight: '400',
    fontFamily: "'Lora', serif"
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 2rem 4rem'
  },
  productsHeader: {
    marginBottom: '2rem',
    textAlign: 'center',
    paddingBottom: '1rem',
    borderBottom: '2px solid #e0d6c9'
  },
  sectionTitle: {
    fontSize: '2.2rem',
    fontWeight: '700',
    color: '#1a1a1a',
    margin: '0 0 0.5rem',
    fontFamily: "'Playfair Display', serif",
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem'
  },
  titleIcon: {
    color: '#D4AF37',
    fontSize: '2rem'
  },
  productCount: {
    fontSize: '1rem',
    color: '#666',
    margin: 0,
    fontFamily: "'Lora', serif"
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '2rem',
    marginTop: '2rem'
  },
  productCardLink: {
    textDecoration: 'none',
    color: 'inherit'
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    overflow: 'hidden',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    position: 'relative',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    border: '1px solid #f0f0f0'
  },
  discountBadge: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    backgroundColor: '#ef4444',
    color: '#fff',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: '700',
    zIndex: 2,
    boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
    fontFamily: "'Montserrat', sans-serif"
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    paddingTop: '133%',
    overflow: 'hidden',
    backgroundColor: '#f5f5f5'
  },
  productImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.4s ease'
  },
  hoverActions: {
    position: 'absolute',
    bottom: '1rem',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    gap: '0.75rem',
    zIndex: 3,
    animation: 'fadeInUp 0.3s ease'
  },
  actionButton: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    backgroundColor: '#fff',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    transition: 'all 0.2s ease',
    color: '#1a1a1a'
  },
  productInfo: {
    padding: '1.5rem',
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    background: 'linear-gradient(135deg, #fffaf0 0%, #ffffff 100%)'
  },
  productName: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#1a1a1a',
    margin: '0 0 1rem',
    lineHeight: 1.4,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    fontFamily: "'Lora', serif"
  },
  priceContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap'
  },
  price: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: '#D4AF37',
    fontFamily: "'Montserrat', sans-serif"
  },
  originalPrice: {
    fontSize: '1.1rem',
    color: '#999',
    textDecoration: 'line-through',
    fontFamily: "'Montserrat', sans-serif",
    fontWeight: '500'
  },
  discountedPrice: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: '#ef4444',
    fontFamily: "'Montserrat', sans-serif"
  },
  contactPrice: {
    fontSize: '1rem',
    color: '#666',
    fontStyle: 'italic',
    fontFamily: "'Lora', serif"
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.5rem',
    backgroundColor: '#fff',
    borderRadius: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
  },
  emptyText: {
    fontSize: '1.2rem',
    color: '#666',
    fontFamily: "'Lora', serif"
  },
  shopButton: {
    padding: '1rem 2rem',
    backgroundColor: '#D4AF37',
    color: '#000',
    border: 'none',
    borderRadius: '30px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontFamily: "'Montserrat', sans-serif",
    boxShadow: '0 4px 12px rgba(212, 175, 55, 0.25)'
  },
  loadingContainer: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: '#fff',
    borderRadius: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
  },
  loadingText: {
    fontSize: '1.2rem',
    color: '#666',
    fontFamily: "'Lora', serif"
  },
  errorContainer: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: '#fff',
    borderRadius: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
  },
  errorText: {
    fontSize: '1.2rem',
    color: '#ef4444',
    fontFamily: "'Lora', serif"
  }
};

export default Promotion;
