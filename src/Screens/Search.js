import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import { FiHeart, FiShoppingBag } from 'react-icons/fi';
import axios from "axios";
import API_BASE_URL from "./apiConfig";

const SearchPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [wishlist, setWishlist] = useState(new Set());
  const navigate = useNavigate();
  const location = useLocation();

  // Load wishlist from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('wishlist');
    if (saved) {
      try {
        setWishlist(new Set(JSON.parse(saved)));
      } catch (e) {
        setWishlist(new Set());
      }
    }
  }, []);

  // Save wishlist to localStorage
  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify([...wishlist]));
  }, [wishlist]);

  // Handle URL query param on load
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q");
    if (q) {
      setSearchQuery(q);
    }
  }, [location.search]);

  // Debounced search
  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Perform actual API search
  const performSearch = async (query) => {
    if (!query.trim()) {
      setProducts([]);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await axios.get(`${API_BASE_URL}api/Category/SearchProducts`, {
        params: { 
          searchpro: query,
          companyId: 1  // 👈 Always send companyId=1
        }
      });

      const apiProducts = response.data?.data || [];

      const mappedProducts = apiProducts.map(item => {
        const images = (item.imagePath || "").split(",").map(img => img.trim()).filter(img => img);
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
      setError("Failed to load products. Please try again.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Trigger search when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim()) {
      performSearch(debouncedQuery.trim());
      // Also update URL for shareability
      navigate(`/search?q=${encodeURIComponent(debouncedQuery.trim())}`, { replace: true });
    } else {
      setProducts([]);
      if (location.search) {
        navigate("/search", { replace: true }); // clear query if empty
      }
    }
  }, [debouncedQuery, navigate]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // This will be handled by the debounced effect above
      // No need to call performSearch directly
    }
  };

  const toggleWishlist = (id) => {
    setWishlist(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Handle product click to navigate to ViewProduct
  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  // Handle Add to Cart click (prevent event propagation)
  const handleAddToCart = (e, productId) => {
    e.stopPropagation(); // Prevent triggering the product click
    alert('Added to cart!');
    // You can add your actual add to cart logic here
  };

  const popularTerms = ["Kanjivaram", "Banaras", "Tussar", "Raw Silk", "Soft Silk"];

  return (
    <>
      <Header />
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
                        <img
                          src={product.image}
                          alt={product.name}
                          style={styles.productImage}
                          onError={(e) => {
                            e.target.src = "https://via.placeholder.com/250/e0e0e0/999999?text=Image+Error";
                          }}
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent triggering product click
                            toggleWishlist(product.id);
                          }}
                          style={{
                            ...styles.heartIcon,
                            color: wishlist.has(product.id) ? '#e74c3c' : '#888'
                          }}
                        >
                          <FiHeart size={18} />
                        </button>
                      </div>
                      <h4 style={styles.productName}>{product.name}</h4>
                      <p style={styles.productPrice}>₹{product.price.toLocaleString()}</p>
                      <button
                        style={styles.addToCartBtn}
                        onClick={(e) => handleAddToCart(e, product.id)}
                      >
                        <FiShoppingBag size={14} /> Add to Cart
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
                    onClick={() => {
                      setSearchQuery(term);
                      // Debounced effect will trigger search
                    }}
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

// ✅ ELEGANT STYLES (Gold & Serif Theme)
const styles = {
  page: {
    fontFamily: "'Playfair Display', serif",
    backgroundColor: "#fdfaf5", // soft cream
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

  pageHeader: {
    marginBottom: "25px",
    textAlign: "left",
  },

  heading: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#2c2c2c",
    margin: 0,
  },

  subheading: {
    fontSize: "15px",
    color: "#777",
    marginBottom: "15px",
    fontStyle: "italic",
  },

  breadcrumb: {
    fontSize: "13px",
    color: "#888",
  },

  breadcrumbLink: {
    color: "#333",
    textDecoration: "none",
    cursor: "pointer",
    fontWeight: "500",
  },

  breadcrumbSeparator: {
    color: "#aaa",
    margin: "0 6px",
  },

  breadcrumbCurrent: {
    color: "#D4AF37", // gold
    fontWeight: "600",
  },

  searchForm: {
    display: "flex",
    gap: "12px",
    marginBottom: "30px",
  },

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
    backgroundColor: "#D4AF37", // gold
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
  },

  loading: {
    color: "#555",
    fontSize: "15px",
    margin: "25px 0",
    fontStyle: "italic",
  },

  error: {
    color: "#c62828",
    fontSize: "15px",
    margin: "25px 0",
    padding: "12px",
    backgroundColor: "rgba(244,67,54,0.08)",
    borderRadius: "8px",
    borderLeft: "4px solid #e53935",
  },

  noResults: {
    color: "#666",
    fontSize: "16px",
    margin: "25px 0",
    fontStyle: "italic",
    color: "#D4AF37",
  },

  resultsSection: {
    marginTop: "20px",
    textAlign: "left",
  },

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
    cursor: "pointer", // Add cursor pointer to indicate clickability
  },

  imageWrapper: {
    position: "relative",
    marginBottom: "12px",
  },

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
    width: "32px",
    height: "32px",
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

  productPrice: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#D4AF37",
    margin: "0 0 12px",
  },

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
    gap: "6px",
    margin: "0 auto",
    transition: "all 0.2s",
  },

  popularTerms: {
    marginTop: "35px",
    textAlign: "center",
  },

  popularLabel: {
    fontSize: "15px",
    color: "#555",
    marginBottom: "12px",
    fontWeight: "600",
  },

  termsList: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "16px",
  },

  term: {
    color: "#D4AF37",
    textDecoration: "none",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    padding: "4px 10px",
    borderRadius: "20px",
    border: "1px solid #D4AF37",
    transition: "background 0.2s",
  },

  goBack: {
    marginTop: "30px",
    textAlign: "right",
  },

  goBackLink: {
    color: "#D4AF37",
    textDecoration: "underline",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },
};

export default SearchPage;