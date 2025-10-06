import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';

// 🔁 Replace this with your real API later
const fetchProducts = async (query) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 600));

  // Mock product data — replace with real API call
  const mockProducts = [
    { id: 1, name: "Kanjivaram Silk Saree - Red", price: 8999, image: "https://via.placeholder.com/150?text=Kanjivaram" },
    { id: 2, name: "Banaras Brocade Saree - Gold", price: 7499, image: "https://via.placeholder.com/150?text=Banaras" },
    { id: 3, name: "Tussar Silk Saree - Green", price: 5999, image: "https://via.placeholder.com/150?text=Tussar" },
    { id: 4, name: "Raw Silk Saree - Maroon", price: 4299, image: "https://via.placeholder.com/150?text=Raw+Silk" },
    { id: 5, name: "Soft Silk Saree - Navy Blue", price: 6799, image: "https://via.placeholder.com/150?text=Soft+Silk" },
  ];

  // Filter mock products by query (case-insensitive)
  if (!query) return [];
  return mockProducts.filter(product =>
    product.name.toLowerCase().includes(query.toLowerCase())
  );
};

const SearchPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // On initial load, check if there's a ?q= query param
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q");
    if (q) {
      setSearchQuery(q);
      performSearch(q);
    }
  }, [location.search]);

  const performSearch = async (query) => {
    if (!query.trim()) {
      setProducts([]);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const results = await fetchProducts(query);
      setProducts(results);
    } catch (err) {
      setError("Failed to load products. Please try again.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Update URL with query (optional but good for UX)
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      performSearch(searchQuery.trim());
    }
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
              <p style={styles.subheading}>Search products on our site</p>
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
                placeholder="Search all products"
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
                    <div key={product.id} style={styles.productCard}>
                      <img
                        src={product.image}
                        alt={product.name}
                        style={styles.productImage}
                      />
                      <h4 style={styles.productName}>{product.name}</h4>
                      <p style={styles.productPrice}>₹{product.price.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!loading && !error && products.length === 0 && searchQuery && (
              <p style={styles.noResults}>No products found for "{searchQuery}"</p>
            )}

            {/* Popular Search Terms */}
            <div style={styles.popularTerms}>
              <p style={styles.popularLabel}>Popular Search Terms</p>
              <div style={styles.termsList}>
                {popularTerms.map((term, index) => (
                  <span
                    key={index}
                    onClick={() => {
                      setSearchQuery(term);
                      navigate(`/search?q=${encodeURIComponent(term)}`);
                      performSearch(term);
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

// ✅ STYLES (Enhanced for Product Display)
const styles = {
  page: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
   backgroundColor: "#f0f1deff",
    minHeight: "100vh",
    margin: 0,
    padding: 0,
  },

  main: {
    display: "flex",
    justifyContent: "center",
    padding: "30px 20px 20px",
  },

  searchContainer: {
    width: "100%",
    maxWidth: "800px", // wider to fit product grid
    padding: "24px",
    backgroundColor: "#fff",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
    borderRadius: "8px",
    textAlign: "center",
  },

  pageHeader: {
    marginBottom: "20px",
    textAlign: "left",
  },

  heading: {
    fontSize: "24px",
    marginBottom: "5px",
    color: "#333",
  },

  subheading: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "15px",
  },

  breadcrumb: {
    fontSize: "12px",
    color: "#888",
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

  searchForm: {
    display: "flex",
    gap: "10px",
    marginBottom: "25px",
  },

  searchInput: {
    flex: 1,
    padding: "12px 15px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
  },

  searchButton: {
    padding: "12px 20px",
    backgroundColor: "#666",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    fontSize: "14px",
    cursor: "pointer",
  },

  loading: {
    color: "#555",
    fontSize: "14px",
    margin: "20px 0",
  },

  error: {
    color: "#c62828",
    fontSize: "14px",
    margin: "20px 0",
    padding: "10px",
    backgroundColor: "rgba(244,67,54,0.1)",
    borderRadius: "6px",
  },

  noResults: {
    color: "#666",
    fontSize: "14px",
    margin: "20px 0",
    fontStyle: "italic",
  },

  resultsSection: {
    marginTop: "20px",
    textAlign: "left",
  },

  resultsHeading: {
    fontSize: "18px",
    marginBottom: "15px",
    color: "#333",
  },

  productGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
    gap: "20px",
    justifyContent: "center",
  },

  productCard: {
    textAlign: "center",
    padding: "12px",
    border: "1px solid #eee",
    borderRadius: "8px",
    transition: "box-shadow 0.2s",
  },

  productImage: {
    width: "100%",
    height: "150px",
    objectFit: "cover",
    borderRadius: "4px",
    backgroundColor: "#f5f5f5",
  },

  productName: {
    fontSize: "14px",
    margin: "10px 0 5px",
    color: "#333",
    fontWeight: "500",
  },

  productPrice: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#000",
    margin: "0",
  },

  popularTerms: {
    marginTop: "30px",
    textAlign: "center",
  },

  popularLabel: {
    fontSize: "14px",
    color: "#555",
    marginBottom: "10px",
  },

  termsList: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "15px",
  },

  term: {
    color: "#000",
    textDecoration: "underline",
    cursor: "pointer",
    fontSize: "14px",
  },

  goBack: {
    marginTop: "25px",
    textAlign: "right",
  },

  goBackLink: {
    color: "#000",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
  },
};

export default SearchPage;