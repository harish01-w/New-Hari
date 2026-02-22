import React, { useState, useMemo, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import { FiEye, FiShoppingBag, FiHeart, FiTrash2, FiFilter, FiX, FiCheck } from 'react-icons/fi';
import axios from "axios";
import API_BASE_URL from "./apiConfig";
import localforage from "localforage";
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';

const KanchipuramPattuSarees = () => {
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
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Store product colors from API
  const [productColors, setProductColors] = useState([]);

  // ✅ Modal State
  const [modal, setModal] = useState({
    show: false,
    type: "success",
    title: "",
    message: "",
    autoClose: true
  });

  const location = useLocation();
  const navigate = useNavigate();

  const categoryId = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('categoryId') || '21';
  }, [location.search]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsFilterOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close modal
  const closeModal = () => {
    setModal(prev => ({ ...prev, show: false }));
  };

  // Show modal helper with auto-close
  const showModal = (type, title, message, autoClose = true) => {
    setModal({
      show: true,
      type,
      title,
      message,
      autoClose
    });

    if (autoClose) {
      const closeTime = type === "success" ? 2000 : 3000;
      setTimeout(() => {
        closeModal();
      }, closeTime);
    }
  };

  // Function to get customer ID from token
  // Function to get customer ID from session storage
  const getCustomerIdFromSession = () => {
    try {
      const customerId = sessionStorage.getItem("customerId");
      return customerId ? parseInt(customerId, 10) : null;
    } catch (error) {
      console.error('Error getting customerId from session:', error);
      return null;
    }
  };

  // Function to fetch current wishlist
  const fetchWishlist = async () => {
    try {
      let customerId = getCustomerIdFromSession();
      if (!customerId) {
        customerId = await localforage.getItem("customerId");
      }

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

  const addToWishlist = async (productId) => {
    try {
      setWishlistLoading(productId);

      let customerId = getCustomerIdFromSession();
      if (!customerId) {
        customerId = await localforage.getItem("customerId");
      }

      // If not logged in, add to local wishlist
      if (!customerId) {
        const localWishlist = JSON.parse(localStorage.getItem("localWishlist")) || [];


        if (!localWishlist.some(item => item.productId === productId)) {
          localWishlist.push({ productId });
          localStorage.setItem("localWishlist", JSON.stringify(localWishlist));
        }

        showModal("success", "", "Added To Wishlist Successfully!");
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
    } finally {
      setWishlistLoading(null);
    }
  };

  const handleWishlistClick = async (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    await addToWishlist(productId);
  };

  // Color mapping from color names to hex codes
  const colorMap = {
    'Red': '#FF0000',
    'Pink': '#FFC0CB',
    'Blue': '#0000FF',
    'Green': '#008000',
    'Yellow': '#FFFF00',
    'Purple': '#800080',
    'Black': '#000000',
    'White': '#FFFFFF',
    'Orange': '#FFA500',
    'Gold': '#FFD700',
    'Silver': '#C0C0C0',
    'Maroon': '#800000',
    'Navy': '#000080',
    'Teal': '#008080',
    'Lavender': '#E6E6FA',
    'Beige': '#F5F5DC',
    'Brown': '#A52A2A',
    'Gray': '#808080',
    'Cream': '#FFFDD0',
    'Magenta': '#FF00FF',
    'Violet': '#EE82EE',
    'Indigo': '#4B0082',
    'Cyan': '#00FFFF',
    'Peach': '#FFDAB9',
    'Mint': '#98FF98',
    'Coral': '#FF7F50',
    'Plum': '#DDA0DD',
    'Turquoise': '#40E0D0',
    'Burgundy': '#800020',
    'Mustard': '#FFDB58',
    'Olive': '#808000',
    'Charcoal': '#36454F',
    'Sky Blue': '#87CEEB',
    'Royal Blue': '#4169E1',
    'Lime': '#00FF00',
    'Ruby': '#E0115F',
    'Emerald': '#50C878',
    'Sapphire': '#0F52BA',
    'Amber': '#FFBF00',
    'Copper': '#B87333',
    'Bronze': '#CD7F32',
    'Rose Gold': '#B76E79',
    'Dark Green': '#006400',
    'Light Blue': '#ADD8E6',
    'Dark Blue': '#00008B',
    'Light Pink': '#FFB6C1',
    'Dark Red': '#8B0000',
    'Light Green': '#90EE90',
    'Dark Purple': '#301934',
    'Light Purple': '#CBC3E3',
    'Ivory': '#FFFFF0',
    'Khaki': '#F0E68C',
    'Salmon': '#FA8072',
    'Tan': '#D2B48C',
    'Wine': '#722F37',
    'Coffee': '#6F4E37',
    'Chocolate': '#7B3F00',
    'Honey': '#FFC30B',
    'Lilac': '#C8A2C8',
    'Fuchsia': '#FF00FF',
    'Crimson': '#DC143C',
    'Aqua': '#00FFFF',
    'Cerulean': '#007BA7',
    'Azure': '#007FFF',
    'Vermilion': '#E34234',
    'Scarlet': '#FF2400',
    'Carmine': '#960018',
    'Brick': '#CB4154',
    'Cinnamon': '#D2691E',
    'Sepia': '#704214',
    'Slate': '#708090',
    'Smoke': '#848884',
    'Steel': '#4682B4',
    'Taupe': '#483C32',
    'Umber': '#635147',
    'Vanilla': '#F3E5AB',
    'Verdigris': '#43B3AE',
    'Viridian': '#40826D',
    'Zaffre': '#0014A8',
    'Zinnwaldite': '#EBC2AF',
    'Zomp': '#39A78E'
  };

  // Get color name from hex code
  const getColorName = (hexColor) => {
    // Find closest named color
    let closestColor = "Custom";
    let minDistance = Infinity;

    Object.entries(colorMap).forEach(([name, hex]) => {
      const distance = getColorDistance(hexColor, hex);
      if (distance < minDistance) {
        minDistance = distance;
        closestColor = name;
      }
    });

    return closestColor;
  };

  // Calculate color distance
  const getColorDistance = (hex1, hex2) => {
    const rgb1 = hexToRgb(hex1);
    const rgb2 = hexToRgb(hex2);

    return Math.sqrt(
      Math.pow(rgb1.r - rgb2.r, 2) +
      Math.pow(rgb1.g - rgb2.g, 2) +
      Math.pow(rgb1.b - rgb2.b, 2)
    );
  };

  // Convert hex to RGB
  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  };

  // Helper function to determine contrast color for checkmark
  const getContrastColor = (hexColor) => {
    try {
      const rgb = hexToRgb(hexColor);
      const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
      return luminance > 0.5 ? '#000000' : '#ffffff';
    } catch {
      return '#000000';
    }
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

        const mappedProducts = apiProducts
          // Don't filter by price - show all products
          .map((item, index) => {
            const images = (item.imagePath || "")
              .split(",")
              .map(img => img.trim())
              .filter(img => img.length > 0);

            const firstImage = images[0] || "https://via.placeholder.com/300/e0e0e0/999999?text=No+Image";

            let discount = null;
            let discountAmount = null;
            let displayPrice = String(item.price ?? 0);
            let originalPrice = null;

            if (item.discountAmnt !== null && item.discountAmnt !== undefined && item.discountAmnt > 0) {
              discountAmount = item.discountAmnt;

              if (item.price > 0) {
                const discountPercent = Math.round((discountAmount / item.price) * 100);
                if (discountPercent >= 1) {
                  discount = `${discountPercent}% OFF`;
                  displayPrice = String(item.price - discountAmount);
                  originalPrice = String(item.price);
                }
              }
            }

            // Get product color - assuming your API has a 'color' field
            // If not, we'll extract from product name
            let productColor = item.color || item.colour || item.colorName || '';

            // If no color in API, try to extract from product name
            if (!productColor && item.prodName) {
              const colorKeywords = Object.keys(colorMap);
              for (const color of colorKeywords) {
                if (item.prodName.toLowerCase().includes(color.toLowerCase())) {
                  productColor = color;
                  break;
                }
              }
            }

            // Default color if none found
            if (!productColor) {
              // Use a predefined set of common saree colors
              const commonSareeColors = [
                'Red', 'Green', 'Blue', 'Gold', 'Purple', 'Pink',
                'Orange', 'Maroon', 'Black', 'White', 'Yellow'
              ];
              productColor = commonSareeColors[index % commonSareeColors.length];
            }

            return {
              id: item.id,
              name: item.prodName || "Unnamed Product",
              price: displayPrice,
              originalPrice: originalPrice,
              discount: discount,
              discountAmount: discountAmount,
              image: firstImage,
              color: productColor, // Store color name
              colorHex: colorMap[productColor] || '#cccccc', // Convert to hex
              isSoldOut: item.stockQty === 0 || item.stockQty === null
            };
          });

        setAllProducts(mappedProducts);

        // Extract unique colors from all products
        const allColors = mappedProducts
          .map(p => p.color)
          .filter((color, index, self) => color && self.indexOf(color) === index);

        // Create array of color objects with name, hex, and count
        const colorStats = allColors.map(colorName => {
          const hexColor = colorMap[colorName] || '#cccccc';
          const count = mappedProducts.filter(p => p.color === colorName).length;
          return {
            name: colorName,
            hex: hexColor,
            count: count
          };
        }).sort((a, b) => b.count - a.count); // Sort by most common colors first

        setProductColors(colorStats);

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
        if (err.response?.status === 404) {
          setAllProducts([]);
          setError(null); // Don't show the full-page red error for 404
        } else {
          setError("Unable to load products. Please try again.");
        }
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
      let customerId = getCustomerIdFromSession();
      if (!customerId) {
        customerId = await localforage.getItem("customerId");
      }

      if (!customerId) {
        showModal("warning", "Login Required", "Please login to add items to cart");
        return;
      }

      const token = await localforage.getItem("jwtToken");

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
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    // Filter by selected color
    if (selectedColor) {
      result = result.filter(p => p.color === selectedColor);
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

  // Get updated product colors based on current filters (except color filter)
  const availableColors = useMemo(() => {
    if (selectedColor) {
      // If a color is selected, only show that color
      const selectedColorData = productColors.find(c => c.name === selectedColor);
      return selectedColorData ? [selectedColorData] : [];
    }

    // Get colors from all products that match current price filter
    const priceFilteredProducts = allProducts.filter(p => {
      const price = parseInt(p.price);
      return price >= priceRange.min && price <= priceRange.max;
    });

    // Extract unique colors from price-filtered products
    const colorCounts = {};
    priceFilteredProducts.forEach(product => {
      if (product.color) {
        colorCounts[product.color] = (colorCounts[product.color] || 0) + 1;
      }
    });

    // Convert to array and sort by count
    return Object.entries(colorCounts)
      .map(([name, count]) => ({
        name,
        hex: colorMap[name] || '#cccccc',
        count
      }))
      .sort((a, b) => b.count - a.count);
  }, [allProducts, priceRange, selectedColor, productColors]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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
    if (isMobile) {
      setIsFilterOpen(false);
    }
  };

  // Mobile Filter Sidebar Component
  const FilterSidebar = () => (
    <div style={isMobile ? mobileFilterSidebar : filterSidebar}>
      {isMobile && (
        <div style={mobileFilterHeader}>
          <h3 style={mobileFilterTitle}>Filters</h3>
          <button
            onClick={() => setIsFilterOpen(false)}
            style={mobileCloseFilter}
          >
            <FiX size={24} />
          </button>
        </div>
      )}

      {/* Price Range Slider */}
      <h3 style={filterTitle}>Price</h3>
      <div style={{ padding: '1rem 0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
          <span style={{ fontSize: isMobile ? '0.8rem' : '0.9rem', color: '#555' }}>₹{priceRange.min.toLocaleString('en-IN')}</span>
          <span style={{ fontSize: isMobile ? '0.8rem' : '0.9rem', color: '#555' }}>to</span>
          <span style={{ fontSize: isMobile ? '0.8rem' : '0.9rem', color: '#555' }}>₹{priceRange.max.toLocaleString('en-IN')}</span>
        </div>

        <Slider
          range
          min={globalPriceRange.min}
          max={globalPriceRange.max}
          value={[priceRange.min, priceRange.max]}
          onChange={(value) => setPriceRange({ min: value[0], max: value[1] })}
          trackStyle={{ backgroundColor: '#F4D03F', height: isMobile ? '4px' : '6px' }}
          handleStyle={{
            borderColor: '#F4D03F',
            backgroundColor: 'white',
            width: isMobile ? '16px' : '20px',
            height: isMobile ? '16px' : '20px',
            marginTop: isMobile ? '-6px' : '-7px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
          }}
          railStyle={{ backgroundColor: '#ddd', height: isMobile ? '4px' : '6px' }}
          dotStyle={{ display: 'none' }}
          step={10}
        />
      </div>

      {/* Color Filter - Shows only colors available in current products */}
      <h3 style={filterTitle}>Color</h3>
      {availableColors.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '1rem', color: '#666', fontSize: '0.9rem' }}>
          No colors available for current filters
        </div>
      ) : (
        <>
          <div style={isMobile ? mobileColorGrid : colorGrid}>
            {availableColors.slice(0, 30).map((color, i) => (
              <div
                key={i}
                title={`${color.name} (${color.count} products)`}
                style={{
                  ...(isMobile ? mobileColorDot : colorDot),
                  backgroundColor: color.hex,
                  border: selectedColor === color.name ? '3px solid #F4D03F' : '2px solid #f0f0f0',
                  boxShadow: selectedColor === color.name ? '0 0 8px rgba(244, 208, 63, 0.5)' : '0 1px 3px rgba(0,0,0,0.1)',
                  position: 'relative',
                  cursor: 'pointer'
                }}
                onClick={() => setSelectedColor(selectedColor === color.name ? null : color.name)}
              >
                {selectedColor === color.name && (
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    color: getContrastColor(color.hex),
                    fontSize: isMobile ? '10px' : '12px',
                    fontWeight: 'bold'
                  }}>
                    ✓
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{
            fontSize: isMobile ? '0.8rem' : '0.85rem',
            color: '#666',
            marginTop: '0.5rem',
            textAlign: 'center'
          }}>
            {selectedColor ? (
              <span>
                Showing <strong style={{ color: '#F4D03F' }}>{availableColors[0]?.count || 0}</strong> product(s) in <strong>{selectedColor}</strong>
              </span>
            ) : (
              <span>
                <strong>{availableColors.length}</strong> colors available
              </span>
            )}
          </div>

          {selectedColor && (
            <div style={{
              marginTop: '1rem',
              padding: '0.8rem',
              backgroundColor: '#f9f9f9',
              borderRadius: '8px',
              border: '1px solid #eee',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  backgroundColor: availableColors[0]?.hex || '#cccccc',
                  border: '2px solid #fff',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                }} />
                <span style={{ fontSize: '0.85rem', color: '#333' }}>
                  Filtered by: <strong>{selectedColor}</strong>
                </span>
              </div>
              <button
                onClick={() => setSelectedColor(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#e74c3c',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: '600'
                }}
              >
                Clear
              </button>
            </div>
          )}
        </>
      )}

      {/* Clear Filters Button */}
      <button
        onClick={clearFilters}
        style={isMobile ? mobileClearFilterBtn : clearFilterBtn}
      >
        Clear All Filters
      </button>

      {isMobile && (
        <button
          onClick={() => setIsFilterOpen(false)}
          style={mobileApplyFilterBtn}
        >
          Apply Filters
        </button>
      )}
    </div>
  );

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
              {modal.type === "success" && (
                <div style={styles.successIcon}>
                  <FiCheck size={25} />
                </div>
              )}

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

      <div style={pageContainer} onContextMenu={(e) => e.preventDefault()}>
        {/* Mobile Filter Button */}
        {isMobile && (
          <div style={mobileFilterBar}>
            <button
              onClick={() => setIsFilterOpen(true)}
              style={mobileFilterButton}
            >
              <FiFilter size={18} />
              Filters
            </button>
            <span style={mobileItemCount}>{filteredProducts.length} items</span>
          </div>
        )}

        <div style={isMobile ? mobileContentWrapper : contentWrapper}>
          {/* Left Filter Panel - Desktop */}
          {!isMobile && <FilterSidebar />}

          {/* Mobile Filter Overlay */}
          {isMobile && isFilterOpen && (
            <div style={mobileFilterOverlay} onClick={() => setIsFilterOpen(false)}>
              <div style={mobileFilterContainer} onClick={(e) => e.stopPropagation()}>
                <FilterSidebar />
              </div>
            </div>
          )}

          {/* Right Product Grid */}
          <div style={productGridContainer}>
            {/* Desktop Controls */}
            {!isMobile && (
              <div style={controlsBar}>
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
            )}

            {/* Mobile Sort Controls */}
            {isMobile && (
              <div style={mobileSortControls}>
                <select
                  style={mobileControlSelect}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                >
                  <option value="position">Sort by Position</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                </select>
                <select
                  style={mobileControlSelect}
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={12}>12 per page</option>
                  <option value={24}>24 per page</option>
                </select>
              </div>
            )}

            <div style={isMobile ? mobileProductGrid : productGrid}>
              {paginatedProducts.length === 0 ? (
                <div style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                  padding: '4rem 2rem',
                  backgroundColor: '#f9f9f9',
                  borderRadius: '12px',
                  border: '1px dashed #ccc'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>Saree</div>
                  <h3 style={{ fontSize: '1.2rem', color: '#1a1a1a', marginBottom: '0.5rem' }}>No products found</h3>
                  <p style={{ color: '#666', fontSize: '0.9rem' }}>We couldn't find any products in this category at the moment.</p>
                  <button
                    onClick={() => navigate('/')}
                    style={{
                      marginTop: '1.5rem',
                      padding: '0.8rem 1.5rem',
                      backgroundColor: '#1a1a1a',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    Back to Home
                  </button>
                </div>
              ) : paginatedProducts.map((product) => {
                const isInWishlist = isProductInWishlist(product.id);
                const isHovered = hoveredCard === product.id;

                return (
                  <Link
                    key={product.id}
                    to={`/product/${product.id}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <div
                      style={isMobile ? mobileProductCard : productCard}
                      onMouseEnter={() => setHoveredCard(product.id)}
                      onMouseLeave={() => setHoveredCard(null)}
                      onTouchStart={() => isMobile && setHoveredCard(product.id)}
                    >
                      <div style={isMobile ? mobileProductImageWrapper : productImageWrapper}>
                        <img
                          src={product.image}
                          alt={product.name}
                          onContextMenu={(e) => e.preventDefault()}
                          draggable={false}
                          onDragStart={(e) => e.preventDefault()}
                          onMouseDown={(e) => e.preventDefault()}
                          style={{
                            ...(isMobile ? mobileProductImage : productImage),
                            transform: isHovered ? 'scale(1.08)' : 'scale(1)',
                            userSelect: 'none'
                          }}
                        />
                        <div style={watermarkOverlay}>
                          <span style={watermarkText}>Hari Silks</span>
                        </div>
                        {product.isSoldOut && (
                          <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            backgroundColor: 'rgba(231, 76, 60, 0.9)',
                            color: 'white',
                            padding: isMobile ? '6px 12px' : '8px 16px',
                            borderRadius: '4px',
                            fontWeight: 'bold',
                            fontSize: isMobile ? '0.75rem' : '0.9rem',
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

                        {isInWishlist && !isHovered && (
                          <div style={isMobile ? mobileWishlistHeartIcon : wishlistHeartIcon}>
                            <FiHeart size={isMobile ? 16 : 18} color="#e74c3c" fill="#e74c3c" />
                          </div>
                        )}

                        {isHovered && (
                          <div style={isMobile ? mobileHoverIcons : hoverIcons}>
                            <button
                              style={isMobile ? mobileIconBtn : iconBtn}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                navigate(`/product/${product.id}`);
                              }}
                            >
                              <FiEye size={isMobile ? 14 : 16} />
                            </button>
                            <button
                              style={{
                                ...(isMobile ? mobileIconBtn : iconBtn),
                                opacity: product.isSoldOut ? 0.5 : 1,
                                cursor: product.isSoldOut ? 'not-allowed' : 'pointer'
                              }}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (product.isSoldOut) return;
                                handleAddToCart(product);
                              }}
                              disabled={product.isSoldOut}
                            >
                              <FiShoppingBag size={isMobile ? 14 : 16} />
                            </button>
                            {!product.isSoldOut && (
                              <button
                                style={{
                                  ...(isMobile ? mobileIconBtn : iconBtn),
                                  backgroundColor: isInWishlist ? '#e74c3c' : wishlistLoading === product.id ? '#F4D03F' : 'white',
                                  color: isInWishlist ? 'white' : 'inherit'
                                }}
                                onClick={(e) => handleWishlistClick(e, product.id)}
                                disabled={wishlistLoading === product.id || isInWishlist}
                              >
                                {wishlistLoading === product.id ? (
                                  <div style={isMobile ? mobileLoadingSpinner : loadingSpinner}></div>
                                ) : (
                                  <FiHeart
                                    size={isMobile ? 14 : 16}
                                    color={isInWishlist ? 'white' : 'inherit'}
                                    fill={isInWishlist ? 'white' : 'none'}
                                  />
                                )}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                      <div style={isMobile ? mobileProductInfo : productInfo}>
                        <h4 style={isMobile ? mobileProductName : productName}>{product.name}</h4>
                        {parseInt(product.price) > 0 && (
                          <div style={isMobile ? mobilePriceWrapper : priceWrapper}>
                            <span style={isMobile ? mobileProductPrice : productPrice}>₹{parseInt(product.price).toLocaleString('en-IN')}</span>
                            {product.originalPrice && (
                              <>
                                <span style={isMobile ? mobileOriginalPrice : originalPrice}>₹{parseInt(product.originalPrice).toLocaleString('en-IN')}</span>
                                {product.discount && (
                                  <div style={isMobile ? mobileDiscountBadgeSmall : discountBadgeSmall}>
                                    {product.discount}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        )}

                        {/* Show product color badge */}

                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div style={isMobile ? mobilePagination : pagination}>
              {currentPage > 1 && (
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  style={isMobile ? mobilePaginationLink : paginationLink}
                >
                  ← Prev
                </button>
              )}

              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                const page = i + 1;
                if (page > totalPages) return null;
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    style={page === currentPage ?
                      (isMobile ? mobilePaginationActive : paginationActive) :
                      (isMobile ? mobilePaginationLink : paginationLink)}
                  >
                    {page}
                  </button>
                );
              })}

              {totalPages > 5 && <span style={isMobile ? mobilePaginationDots : {}}>...</span>}

              {currentPage < totalPages && (
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  style={isMobile ? mobilePaginationLink : paginationLink}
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
          <div style={isMobile ? mobileSideCart : sideCart} onClick={(e) => e.stopPropagation()}>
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
                    style={isMobile ? mobileCartItem : cartItem}
                    onMouseEnter={() => !isMobile && setHoveredCartItem(item.id)}
                    onMouseLeave={() => !isMobile && setHoveredCartItem(null)}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={isMobile ? mobileCartItemImage : cartItemImage}
                      onContextMenu={(e) => e.preventDefault()}
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                      onMouseDown={(e) => e.preventDefault()}
                    />
                    <div style={isMobile ? mobileCartItemDetails : cartItemDetails}>
                      <h5 style={isMobile ? { fontSize: '0.9rem', margin: '0 0 0.3rem 0' } : {}}>{item.name}</h5>
                      <p style={isMobile ? { fontSize: '0.8rem', margin: '0 0 0.5rem 0' } : {}}>₹{parseInt(item.price).toLocaleString('en-IN')}</p>
                      <div style={isMobile ? mobileQtyControl : qtyControl}>
                        <button onClick={() => updateQty(item.id, item.qty - 1)}>-</button>
                        <input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) => updateQty(item.id, Number(e.target.value))}
                          style={isMobile ? mobileQtyInput : qtyInput}
                        />
                        <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                      </div>
                    </div>
                    {(!isMobile && hoveredCartItem === item.id) && (
                      <button
                        style={deleteBtn}
                        onClick={() => removeFromCart(item.id)}
                      >
                        <FiTrash2 size={18} />
                      </button>
                    )}
                    {isMobile && (
                      <button
                        style={mobileDeleteBtn}
                        onClick={() => removeFromCart(item.id)}
                      >
                        <FiTrash2 size={16} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <div style={checkoutBar}>
                <button style={isMobile ? mobileCheckoutBtn : checkoutBtn} onClick={handleCheckout}>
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

// Base styles
const pageContainer = {
  maxWidth: '100%',
  marginTop: '0px',
  padding: '0 1.5rem',
  fontFamily: "'Playfair Display', serif",
  backgroundColor: "#fdfaf5",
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
  height: 'fit-content',
  marginTop: '30px',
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
  justifyContent: 'center'
};

const colorDot = {
  width: '28px',
  height: '28px',
  borderRadius: '50%',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  position: 'relative'
};

const clearFilterBtn = {
  width: '100%',
  padding: '0.6rem',
  backgroundColor: '#f8f9fa',
  border: '1px solid #ddd',
  borderRadius: '8px',
  color: '#e74c3c',
  fontWeight: '600',
  cursor: 'pointer',
  marginTop: '1.5rem'
};

const productGridContainer = {
  display: 'flex',
  flexDirection: 'column',
  marginTop: '30px',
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
  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
  gap: '15px',
  marginBottom: '2rem',
};

const productCard = {
  backgroundColor: '#fff',
  borderRadius: '10px',
  overflow: 'hidden',
  boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
  transition: 'transform 0.4s ease, box-shadow 0.4s ease',
  position: 'relative',
};

const productImageWrapper = {
  position: 'relative',
  height: '220px',
  overflow: 'hidden',
};

const productImage = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
};

const wishlistHeartIcon = {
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
};

const hoverIcons = {
  position: 'absolute',
  bottom: '12px',
  left: '50%',
  transform: 'translateX(-50%)',
  display: 'flex',
  gap: '8px',
  zIndex: 3,
};

const iconBtn = {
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
  padding: '0.4rem 0.8rem 0.6rem',
  textAlign: 'center',
};

const productName = {
  fontSize: '0.9rem',
  fontWeight: '600',
  color: '#1a1a1a',
  margin: '0.3rem 0 0',
  lineHeight: 1.3,
  fontFamily: "'Playfair Display', serif",
};

const priceWrapper = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '0.5rem',
  flexWrap: 'wrap',
};

const productPrice = {
  fontSize: '1rem',
  fontWeight: '800',
  color: '#00A166',
  textAlign: "center",
};

const originalPrice = {
  fontSize: '0.85rem',
  color: '#888',
  textDecoration: 'line-through',
  textAlign: 'center',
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
  cursor: 'pointer',
};

const paginationActive = {
  backgroundColor: '#F4D03F',
  color: '#1a1a1a',
  fontWeight: '700',
  border: '1px solid #F4D03F',
  cursor: 'pointer',
};

// Mobile-specific styles
const mobileContentWrapper = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
};

const mobileFilterBar = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '1rem 0',
  borderBottom: '1px solid #eee',
};

const mobileFilterButton = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  padding: '0.7rem 1.2rem',
  backgroundColor: '#F4D03F',
  border: 'none',
  borderRadius: '8px',
  fontWeight: '600',
  cursor: 'pointer',
  fontSize: '0.9rem',
};

const mobileItemCount = {
  fontSize: '0.9rem',
  color: '#666',
  fontWeight: '600',
};

const mobileFilterOverlay = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.5)',
  zIndex: 1000,
  display: 'flex',
  justifyContent: 'flex-start',
};

const mobileFilterContainer = {
  width: '85%',
  maxWidth: '320px',
  height: '100%',
  backgroundColor: 'white',
  overflowY: 'auto',
};

const mobileFilterSidebar = {
  padding: '1.5rem 1rem',
  backgroundColor: '#fff',
  height: '100%',
};

const mobileFilterHeader = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '1.5rem',
  paddingBottom: '1rem',
  borderBottom: '2px solid #F4D03F',
};

const mobileFilterTitle = {
  fontSize: '1.3rem',
  fontWeight: '700',
  color: '#1a1a1a',
  margin: 0,
};

const mobileCloseFilter = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  color: '#666',
};

const mobileColorGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(6, 1fr)',
  gap: '0.6rem',
  marginTop: '1rem',
  justifyContent: 'center'
};

const mobileColorDot = {
  width: '24px',
  height: '24px',
  borderRadius: '50%',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  position: 'relative'
};

const mobileClearFilterBtn = {
  width: '100%',
  padding: '0.8rem',
  backgroundColor: '#f8f9fa',
  border: '1px solid #ddd',
  borderRadius: '8px',
  color: '#e74c3c',
  fontWeight: '600',
  cursor: 'pointer',
  marginTop: '1.5rem',
  fontSize: '0.9rem',
};

const mobileApplyFilterBtn = {
  width: '100%',
  padding: '0.8rem',
  backgroundColor: '#F4D03F',
  border: 'none',
  borderRadius: '8px',
  color: '#1a1a1a',
  fontWeight: '600',
  cursor: 'pointer',
  marginTop: '1rem',
  fontSize: '0.9rem',
};

const mobileSortControls = {
  display: 'flex',
  gap: '0.8rem',
  marginBottom: '1.5rem',
  justifyContent: 'space-between',
};

const mobileControlSelect = {
  flex: 1,
  padding: '0.6rem 0.8rem',
  borderRadius: '8px',
  border: '1px solid #ddd',
  fontSize: '0.9rem',
  backgroundColor: '#fff',
  minWidth: '0',
};

const mobileProductGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(1, 1fr)',
  gap: '1rem',
  marginBottom: '2rem',
};

const mobileProductCard = {
  backgroundColor: '#fff',
  borderRadius: '8px',
  overflow: 'hidden',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  position: 'relative',
};

const mobileProductImageWrapper = {
  position: 'relative',
  height: '220px',
  overflow: 'hidden',
};

const mobileProductImage = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'transform 0.3s ease',
};

const mobileWishlistHeartIcon = {
  position: 'absolute',
  top: '8px',
  left: '8px',
  backgroundColor: 'white',
  borderRadius: '50%',
  width: '28px',
  height: '28px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
  zIndex: 2,
};

const mobileHoverIcons = {
  position: 'absolute',
  bottom: '12px',
  left: '50%',
  transform: 'translateX(-50%)',
  display: 'flex',
  gap: '8px',
  zIndex: 3,
};

const mobileIconBtn = {
  width: '36px',
  height: '36px',
  borderRadius: '50%',
  background: 'white',
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
  transition: 'all 0.3s ease',
};

const mobileLoadingSpinner = {
  width: '12px',
  height: '12px',
  border: '2px solid transparent',
  borderTop: '2px solid #F4D03F',
  borderRadius: '50%',
  animation: 'spin 1s linear infinite',
};

const mobileProductInfo = {
  padding: '0.4rem 0.6rem',
  textAlign: 'center',
};

const mobileProductName = {
  fontSize: '0.85rem',
  fontWeight: '600',
  color: '#1a1a1a',
  margin: '0 0 0 0',
  lineHeight: 1.3,
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
};

const mobilePriceWrapper = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  flexWrap: 'wrap',
  justifyContent: 'center',
};

const mobileProductPrice = {
  fontSize: '0.9rem',
  fontWeight: '700',
  color: '#00A166',
  textAlign: "center",
};

const mobileOriginalPrice = {
  fontSize: '0.75rem',
  color: '#888',
  textDecoration: 'line-through',
  textAlign: "center",
};

const mobileDiscountBadgeSmall = {
  backgroundColor: '#E74C3C',
  color: 'white',
  padding: '1px 4px',
  borderRadius: '3px',
  fontSize: '0.65rem',
  fontWeight: '700',
  marginLeft: '4px',
  display: 'inline-block',
};

const mobilePagination = {
  display: 'flex',
  gap: '0.4rem',
  justifyContent: 'center',
  flexWrap: 'wrap',
  marginBottom: '2rem',
  alignItems: 'center',
};

const mobilePaginationLink = {
  color: '#333',
  textDecoration: 'none',
  padding: '0.5rem 0.8rem',
  borderRadius: '6px',
  transition: 'all 0.2s',
  border: '1px solid #eee',
  background: 'white',
  minWidth: 'auto',
  textAlign: 'center',
  fontSize: '0.8rem',
  cursor: 'pointer',
};

const mobilePaginationActive = {
  backgroundColor: '#F4D03F',
  color: '#1a1a1a',
  fontWeight: '700',
  border: '1px solid #F4D03F',
  padding: '0.5rem 0.8rem',
  borderRadius: '6px',
  fontSize: '0.8rem',
  cursor: 'pointer',
};

const mobilePaginationDots = {
  fontSize: '0.8rem',
  color: '#666',
  padding: '0 0.3rem',
};

// Cart mobile styles
const mobileSideCart = {
  width: '100%',
  backgroundColor: 'white',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
};

const mobileCartItem = {
  display: 'flex',
  padding: '1rem 0',
  borderBottom: '1px solid #f5f5f5',
  position: 'relative',
  alignItems: 'flex-start',
};

const mobileCartItemImage = {
  width: '60px',
  height: '75px',
  objectFit: 'cover',
  borderRadius: '6px',
  flexShrink: 0,
};

const mobileCartItemDetails = {
  flex: 1,
  marginLeft: '1rem',
  paddingRight: '2rem',
};

const mobileQtyControl = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.4rem',
  marginTop: '0.5rem',
};

const mobileQtyInput = {
  width: '40px',
  padding: '4px',
  textAlign: 'center',
  border: '1px solid #ddd',
  borderRadius: '4px',
  fontSize: '0.8rem',
};

const mobileDeleteBtn = {
  position: 'absolute',
  right: '0',
  top: '1rem',
  background: '#ff6b6b',
  color: 'white',
  border: 'none',
  width: '28px',
  height: '28px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: '0.8rem',
};

const mobileCheckoutBtn = {
  width: '100%',
  padding: '12px',
  backgroundColor: '#F4D03F',
  color: '#1a1a1a',
  border: 'none',
  borderRadius: '8px',
  fontSize: '1rem',
  fontWeight: '700',
  cursor: 'pointer',
  transition: 'background 0.3s',
};

// Existing cart styles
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
    height: '60px',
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
  }
};

// Add CSS animations
const watermarkOverlay = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  pointerEvents: 'none',
  zIndex: 2,
};

const watermarkText = {
  fontSize: '24px',
  fontWeight: '700',
  color: 'rgba(0, 0, 0, 0.06)',
  fontFamily: "'Playfair Display', serif",
  textTransform: 'uppercase',
  letterSpacing: '4px',
  transform: 'rotate(-25deg)',
  whiteSpace: 'nowrap',
  userSelect: 'none',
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