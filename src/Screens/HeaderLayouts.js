import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiMenu,
  FiX,
  FiShoppingBag,
  FiSearch,
  FiUser,
  FiHeart,
  FiChevronRight,
  FiMoreVertical,
  FiExternalLink,
  FiLock,
  FiDatabase, FiBox, FiSquare, FiTruck
} from "react-icons/fi";
import localforage from "localforage";
import harisilkLogo from "../assets/Harisilklogo.png";
import API_BASE_URL from "./apiConfig";

const Header = () => {
  const navigate = useNavigate();
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginDropdown, setShowLoginDropdown] = useState(false);
  const [categories, setCategories] = useState([]);
  const loginDropdownRef = useRef(null);

  // Remove the useEffect that fetches categories on page load
  // Categories will be fetched when Kanchipuram dropdown is opened

  // Check authentication status
  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = await localforage.getItem("jwtToken");
      setIsLoggedIn(!!token);
    };
    checkAuthStatus();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (loginDropdownRef.current && !loginDropdownRef.current.contains(event.target)) {
        setShowLoginDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Inject mobile CSS
  useEffect(() => {
    const mobileCSS = `
      @media (max-width: 768px) {
        .hamburger-button {
          display: block !important;
        }

        .top-right-icons {
          display: none !important;
        }

        .mobile-icons-toggle {
          display: block !important;
        }

        .mobile-icons-panel {
          position: fixed;
          top: 70px;
          left: 0;
          right: 0;
          background: #fff;
          padding: 1rem;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          z-index: 1000;
          display: none;
          grid-template-columns: repeat(5, 1fr);
          gap: 1rem;
          border-bottom: 1px solid #eee;
        }

        .mobile-icons-panel.mobile-icons-open {
          display: grid;
        }

        .mobile-icon-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
          color: #1a1a1a;
          padding: 0.5rem;
          border-radius: 8px;
          transition: background-color 0.2s;
        }

        .mobile-icon-item:hover {
          background-color: #f5f5f5;
        }

        .mobile-icon-label {
          font-size: 0.7rem;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .nav {
          position: fixed;
          top: 70px;
          left: 0;
          right: 0;
          background: #fff;
          padding: 1.4rem 1rem;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          z-index: 999;
          opacity: 0;
          visibility: hidden;
          transform: scaleY(0);
          transform-origin: top;
          transition: opacity 0.3s ease, transform 0.3s ease;
        }

        .nav.nav-open {
          opacity: 1;
          visibility: visible;
          transform: scaleY(1);
        }

        .nav ul {
          flex-direction: column;
          gap: 1.2rem;
        }

        .nav a,
        .nav button[style*="dropdownButton"] {
          font-size: 1.25rem !important;
          color: #1a1a1a !important;
          font-weight: 600;
          display: block;
          text-align: left;
          font-family: 'Playfair Display', serif !important;
          text-transform: uppercase !important;
          letter-spacing: 1px !important;
          background: none !important;
          border: none !important;
          width: 100%;
          padding: 0.5rem 0;
        }

        .compact-dropdown,
        .two-column-dropdown {
          position: static !important;
          box-shadow: none !important;
          border: none !important;
          padding: 0.5rem 1rem !important;
          background: #f9f9f9 !important;
          margin-top: 0.5rem !important;
          border-radius: 0 !important;
          display: block !important;
          min-width: auto !important;
          max-width: none !important;
          flex-direction: column !important;
          gap: 1rem !important;
        }

        .compact-dropdown h4,
        .two-column-dropdown h4 {
          font-size: 1rem !important;
          margin-top: 1rem !important;
        }

        .compact-dropdown ul li a,
        .two-column-dropdown ul li a {
          font-size: 0.60rem !important;
          text-transform: capitalize !important;
          font-weight: 500 !important;
          font-family: 'Playfair Display', serif !important;
        }

        /* Mobile Login Dropdown Styles */
        .mobile-login-dropdown {
          position: relative;
        }

        .mobile-login-dropdown-menu {
          position: absolute;
          top: 100%;
          left: 0;
          background: #fff;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          z-index: 1002;
          min-width: 180px;
          border-radius: 4px;
          overflow: hidden;
          border: 1px solid #eee;
          margin-top: 0.5rem;
        }

        .mobile-login-dropdown-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          text-decoration: none;
          color: #1a1a1a;
          font-size: 0.8rem;
          font-weight: 500;
          transition: background-color 0.2s;
          border-bottom: 1px solid #f5f5f5;
          background: none;
          border: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
          font-family: 'Playfair Display', serif;
        }

        .mobile-login-dropdown-item:last-child {
          border-bottom: none;
        }

        .mobile-login-dropdown-item:hover {
          background-color: #f9f9f9;
        }

        .mobile-login-dropdown-icon {
          font-size: 0.9rem;
          min-width: 16px;
        }

        /* FIX: Mobile external link icon */
        .mobile-external-link-icon {
          margin-left: auto;
          opacity: 0.7;
          color: #666;
          font-size: 0.9rem;
          flex-shrink: 0;
        }

        .mobile-login-button {
          display: flex !important;
          background: none;
          border: 1px solid #1a1a1a;
          color: #1a1a1a;
          font-size: 0.6rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          padding: 0.3rem 0.6rem;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: 'Playfair Display', serif;
          white-space: nowrap;
          align-items: center;
          justify-content: center;
          margin-left: 1rem;
        }

        .mobile-login-button:hover {
          background-color: #1a1a1a;
          color: #fff;
        }

        .logo-with-login {
          display: flex;
          align-items: center;
          gap: 0;
        }
        
        .mobile-login-container {
          display: flex;
          align-items: center;
          position: relative;
        }

        /* Icon colors for mobile */
        .admin-icon {
          color: #3498db !important;
        }

        .erp-icon {
          color: #2ecc71 !important;
        }
      }

      /* Desktop styles */
      @media (min-width: 769px) {
        .mobile-icons-panel {
          display: none !important;
        }
        
        .mobile-icons-toggle {
          display: none !important;
        }
        
        .mobile-login-button {
          display: none !important;
        }
        
        .mobile-login-dropdown {
          display: none !important;
        }
        
        .logo-with-login {
          gap: 0;
        }
        
        .mobile-login-container {
          display: none !important;
        }
        
        /* Kanchipuram dropdown scroll */
        .kanchipuram-dropdown-content {
          max-height: 400px;
          overflow-y: auto;
          padding-right: 10px;
        }
        
        .kanchipuram-dropdown-content::-webkit-scrollbar {
          width: 6px;
        }
        
        .kanchipuram-dropdown-content::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        
        .kanchipuram-dropdown-content::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 3px;
        }
        
        .kanchipuram-dropdown-content::-webkit-scrollbar-thumb:hover {
          background: #555;
        }

        /* Desktop Login Dropdown */
        .login-dropdown-container {
          position: relative;
          display: inline-block;
        }

        .login-dropdown-menu {
          position: absolute;
          top: 100%;
          right: 0;
          background: #fff;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          z-index: 1002;
          min-width: 200px;
          border-radius: 4px;
          overflow: hidden;
          border: 1px solid #eee;
          margin-top: 0.5rem;
        }

        .login-dropdown-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          text-decoration: none;
          color: #1a1a1a;
          font-size: 0.8rem;
          font-weight: 500;
          transition: background-color 0.2s;
          border-bottom: 1px solid #f5f5f5;
          background: none;
          border: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
          font-family: 'Playfair Display', serif;
        }

        .login-dropdown-item:last-child {
          border-bottom: none;
        }

        .login-dropdown-item:hover {
          background-color: #f9f9f9;
        }

        .login-dropdown-icon {
          font-size: 0.9rem;
          min-width: 16px;
        }

        /* FIX: Desktop external link icon */
        .external-link-icon {
          margin-left: auto;
          opacity: 0.7;
          color: #666;
          font-size: 0.9rem;
          flex-shrink: 0;
        }

        /* Icon colors for desktop */
        .admin-icon {
          color: #3498db !important;
        }

        .erp-icon {
          color: #2ecc71 !important;
        }

        /* Hover effects for icons */
        .login-dropdown-item:hover .admin-icon {
          color: #2980b9 !important;
        }

        .login-dropdown-item:hover .erp-icon {
          color: #27ae60 !important;
        }

        .login-dropdown-item:hover .external-link-icon {
          opacity: 1;
        }
      }
       /* Add to your desktop styles section (within @media min-width: 769px) */

/* Subcategory menu positioning */
.subcategory-menu {
  position: absolute;
  left: 100%;
  top: -8px;
  background: #ffffff;
  border-radius: 6px;
  min-width: 200px;      /* 👈 reduced */
  max-width: 220px;      /* 👈 reduced */
  padding: 0.5rem;       /* 👈 compact */
  margin-left: 0.5rem;
  z-index: 1002;
  border: 1px solid rgba(0,0,0,0.05);
  box-shadow: 0 8px 20px rgba(0,0,0,0.08);
}


@keyframes slideFadeIn {
  from {
    opacity: 0;
    transform: translateX(-15px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}


/* Ensure parent dropdown has higher z-index */
.kanchipuram-dropdown {
  position: relative;
  z-index: 1001;
}

/* Prevent subcategory menu from being cut off */
.kanchipuram-dropdown:hover .compact-dropdown {
  overflow: visible !important;
}

.compact-dropdown {
  overflow: visible !important;
}

.kanchipuram-dropdown-content {
  overflow: visible !important;
} 
    `;

    const style = document.createElement('style');
    style.textContent = mobileCSS;
    document.head.appendChild(style);

    return () => {
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileIconsOpen, setIsMobileIconsOpen] = useState(false);
  const [isKanchipuramOpen, setIsKanchipuramOpen] = useState(false);
  const [isMobileLoginOpen, setIsMobileLoginOpen] = useState(false);
  const [categoriesFetched, setCategoriesFetched] = useState(false);

  // Fetch categories with subcategories from API - called when dropdown opens
  const fetchCategories = async () => {
    if (categoriesFetched) return; // Don't fetch if already fetched

    try {
      const response = await fetch(`${API_BASE_URL}api/Category/GetCategoriesWithSubCategories`);
      if (response.ok) {
        const data = await response.json();
        console.log('API Response:', data); // Debug log

        // Handle both lowercase and uppercase property names
        const statusCode = data.statusCode || data.StatusCode;
        const responseData = data.data || data.Data;

        if (statusCode === 200 && Array.isArray(responseData)) {
          console.log('Categories with subcategories fetched:', responseData);
          setCategories(responseData);
          setCategoriesFetched(true);
        }
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Fetch cart count function
  const fetchCartCount = async () => {
    try {
      const customerId = await localforage.getItem("customerId");

      if (!customerId) {
        setCartCount(0);
        return;
      }

      const response = await fetch(`${API_BASE_URL}api/Category/GetCustomerCartDetails?customerId=${customerId}`);

      if (response.ok) {
        const data = await response.json();

        if (data.statusCode === 200) {
          setCartCount(data.productCount || 0);
        } else {
          setCartCount(0);
        }
      } else {
        setCartCount(0);
      }
    } catch (error) {
      console.error('Error fetching cart count:', error);
      setCartCount(0);
    }
  };

  // Check if user is authenticated
  const checkAuth = async () => {
    try {
      const token = await localforage.getItem("jwtToken");
      const customerIdLocal = await localforage.getItem("customerId");
      const customerIdSession = sessionStorage.getItem("customerId");
      return !!token || !!customerIdLocal || !!customerIdSession;
    } catch (error) {
      console.error('Error checking auth:', error);
      // Fallback check for session storage just in case localforage fails
      return !!sessionStorage.getItem("customerId");
    }
  };

  // Authentication requirement function
  const requireAuth = async (message) => {
    const isAuthenticated = await checkAuth();

    if (!isAuthenticated) {
      setPopupMessage(message);
      setShowLoginPopup(true);
      return false;
    }

    return true;
  };

  // Handle wishlist click
  const handleWishlistClick = (e) => {
    e.preventDefault();
    console.log('Navigating to wishlist');
    navigate('/wishlist');
    closeMobileMenu();
  };

  // Handle cart click
  const handleCartClick = async (e) => {
    e.preventDefault();
    console.log('Cart clicked, checking auth...');

    const authSuccess = await requireAuth("Please login to access your cart");
    if (!authSuccess) {
      console.log('Auth failed, not navigating to cart');
      return;
    }

    console.log('Auth passed, navigating to cart');
    navigate('/ViewCart');
    closeMobileMenu();
  };

  // Handle My Orders click
  const handleMyOrdersClick = async (e) => {
    e.preventDefault();
    console.log('My Orders clicked, checking auth...');

    const authSuccess = await requireAuth("Please login to view your orders");
    if (!authSuccess) {
      console.log('Auth failed, not navigating to orders');
      return;
    }

    console.log('Auth passed, navigating to orders');
    navigate('/Myorder');
    closeMobileMenu();
  };

  // Handle account icon click
  const handleAccountClick = async (e) => {
    e.preventDefault();
    console.log('Account icon clicked');

    const authSuccess = await checkAuth();
    if (authSuccess) {
      navigate('/account');
    } else {
      navigate('/account');
    }
    closeMobileMenu();
  };

  // Handle login dropdown toggle (desktop)
  const handleLoginDropdownToggle = (e) => {
    e.stopPropagation();
    setShowLoginDropdown(!showLoginDropdown);
  };

  // Handle mobile login dropdown toggle
  const handleMobileLoginDropdownToggle = (e) => {
    e.stopPropagation();
    setIsMobileLoginOpen(!isMobileLoginOpen);
  };

  // Handle admin login
  const handleAdminLogin = () => {
    window.open('http://harisilks.com/#/adminlogin', '_blank');
    setShowLoginDropdown(false);
    setIsMobileLoginOpen(false);
    closeMobileMenu();
  };

  // Handle ERP login - opens in new tab
  const handleERPLogin = () => {
    window.open('http://harisilks-erp.in/login', '_blank');
    setShowLoginDropdown(false);
    setIsMobileLoginOpen(false);
    closeMobileMenu();
  };

  // Handle login from popup
  const handleLogin = () => {
    setShowLoginPopup(false);
    navigate('/account');
    setIsLoggedIn(true);
  };

  // Handle cancel from popup
  const handleCancel = () => {
    setShowLoginPopup(false);
  };

  const closeAllDropdowns = () => {
    setIsKanchipuramOpen(false);
    setShowLoginDropdown(false);
    setIsMobileLoginOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    if (!isMobileMenuOpen) {
      closeAllDropdowns();
      setIsMobileIconsOpen(false);
    }
  };

  const toggleMobileIcons = () => {
    setIsMobileIconsOpen(!isMobileIconsOpen);
    if (!isMobileIconsOpen) {
      setIsMobileMenuOpen(false);
      closeAllDropdowns();
    }
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setIsMobileIconsOpen(false);
    closeAllDropdowns();
  };

  // Handle Kanchipuram dropdown toggle - fetch categories when opened
  const handleKanchipuramToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const newState = !isKanchipuramOpen;
    setIsKanchipuramOpen(newState);

    // Fetch categories when opening the dropdown
    if (newState) {
      fetchCategories();
    }
  };

  // Handle Kanchipuram header click - navigate to all Kanchipuram products
  const handleKanchipuramHeaderClick = (e) => {
    // Only navigate if clicking directly on the text, not the chevron
    if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
      return; // Let the toggle handler manage this
    }
    closeMobileMenu();
    navigate('/ViewAllProducts?categoryId=20'); // Navigate to Kanchipuram category
  };

  // Close dropdowns on outside click (desktop only)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (window.innerWidth > 768) {
        closeAllDropdowns();
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Fetch cart count on component mount and when authentication state might change
  useEffect(() => {
    fetchCartCount();

    const interval = setInterval(fetchCartCount, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header style={headerStyle}>
      {/* Login Popup Modal */}
      {showLoginPopup && (
        <div style={popupOverlay}>
          <div style={popupContainer}>
            <div style={popupContent}>
              <h3 style={popupTitle}>Login Required</h3>
              <p style={popupMessageStyle}>{popupMessage}</p>
              <div style={popupButtons}>
                <button
                  style={loginButton}
                  onClick={handleLogin}
                >
                  Login to Your Account
                </button>
                <button
                  style={cancelButton}
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Left Side - Mobile Icons Toggle */}
      <div style={leftSectionStyle}>
        <button
          className="mobile-icons-toggle"
          onClick={toggleMobileIcons}
          aria-label={isMobileIconsOpen ? "Close icons" : "Open icons"}
          style={mobileIconsToggleStyle}
        >
          <FiMoreVertical size={20} color="#1a1a1a" />
        </button>
      </div>

      {/* Logo with Mobile Login Button */}
      <div style={logoContainerStyle}>
        <Link to="/" style={brandLinkStyle} onClick={closeMobileMenu}>
          <div style={logoWrapper}>
            <img
              src={harisilkLogo}
              alt="HARI SILKS Logo"
              style={logoImage}
            />
            <div>
              <h1 style={brandTitleStyle}>HARI</h1>
              <p style={brandSubtitleStyle}>SILKS</p>
            </div>
          </div>
        </Link>

        {/* Mobile Login Button with Dropdown - Visible only on mobile */}
        <div className="mobile-login-container">
          <div className="mobile-login-dropdown">
            <button
              className="mobile-login-button"
              onClick={handleMobileLoginDropdownToggle}
            >
              {isLoggedIn ? 'LOGIN' : 'LOGIN'}
            </button>

            {isMobileLoginOpen && (
              <div className="mobile-login-dropdown-menu">
                <button
                  className="mobile-login-dropdown-item"
                  onClick={handleAdminLogin}
                >
                  <FiLock className="mobile-login-dropdown-icon admin-icon" />
                  Admin Login
                </button>
                <button
                  className="mobile-login-dropdown-item"
                  onClick={handleERPLogin}
                >
                  <FiDatabase className="mobile-login-dropdown-icon erp-icon" />
                  ERP Login
                  <FiExternalLink className="mobile-external-link-icon" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Icons Panel */}
      <div className={`mobile-icons-panel ${isMobileIconsOpen ? 'mobile-icons-open' : ''}`}>
        <Link to="/search" className="mobile-icon-item" onClick={closeMobileMenu}>
          <FiSearch size={15} />
          <span className="mobile-icon-label">Search</span>
        </Link>
        <a
          href="/account"
          className="mobile-icon-item"
          onClick={handleAccountClick}
        >
          <FiUser size={15} />
          <span className="mobile-icon-label">Account</span>
        </a>
        <a
          href="/wishlist"
          className="mobile-icon-item"
          onClick={handleWishlistClick}
        >
          <FiHeart size={15} />
          <span className="mobile-icon-label">Wishlist</span>
        </a>
        <a
          href="/ViewCart"
          className="mobile-icon-item"
          onClick={handleCartClick}
        >
          <FiShoppingBag size={15} />
          <span className="mobile-icon-label">Bag</span>
          {cartCount > 0 && <span style={mobileCartCount}>{cartCount}</span>}
        </a>
        <a
          href="/Myorder"
          className="mobile-icon-item"
          onClick={handleMyOrdersClick}
        >
          <FiTruck size={15} />
          <span className="mobile-icon-label">Orders</span>
        </a>
      </div>

      {/* Navigation */}
      <nav className={`nav ${isMobileMenuOpen ? 'nav-open' : ''}`} style={navStyle}>
        <ul style={navListStyle}>

          <li>
            <button
              style={navItemButtonStyle}
              onClick={() => {
                closeMobileMenu();
                navigate('/');
              }}
            >
              HOME
            </button>
          </li>

          <li>
            <button
              style={navItemButtonStyle}
              onClick={() => {
                closeMobileMenu();
                navigate('/ViewAllProducts?categoryId=22');
              }}
            >
              ALL COLLECTION
            </button>
          </li>

          <li>
            <button
              style={navItemButtonStyle}
              onClick={() => {
                closeMobileMenu();
                navigate('/ViewAllProducts?categoryId=21');
              }}
            >
              NEW ARRIVALS
            </button>
          </li>

          <li>
            <button
              style={navItemButtonStyle}
              onClick={() => {
                closeMobileMenu();
                navigate('/Promotion');
              }}
            >
              PROMOTIONS
            </button>
          </li>
          {/* Kanchipuram Silk Dropdown */}
          <li
            className={`kanchipuram-dropdown ${isKanchipuramOpen ? 'active' : ''}`}
            style={dropdownContainer}
            onMouseEnter={() => {
              if (window.innerWidth > 768) {
                setIsKanchipuramOpen(true);
                fetchCategories();
              }
            }}
            onMouseLeave={() => {
              if (window.innerWidth > 768) {
                setIsKanchipuramOpen(false);
              }
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                style={{
                  ...dropdownButton,
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
                onClick={handleKanchipuramToggle}
              >
                <span>KANCHIPURAM SILK</span>
                <FiChevronRight
                  size={12}
                  style={{
                    fontWeight: "bold",
                    transform: isKanchipuramOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease'
                  }}
                />
              </button>
            </div>
            {isKanchipuramOpen && (
              <div style={{
                ...compactDropdown,
                overflow: 'visible',
              }} className="compact-dropdown">
                <div className="kanchipuram-dropdown-content" style={{
                  ...kanchipuramDropdownContent,
                  overflow: 'visible',
                }}>
                  <ul style={compactList}>
                    <li style={{ marginBottom: '0.8rem' }}>
                      <Link
                        to="/ViewAllProducts?categoryId=22"
                        onClick={closeMobileMenu}
                        style={{
                          ...dropdownMenuItem,
                          backgroundColor: 'transparent',
                          color: '#333',
                          padding: '0.6rem 0.8rem',
                          fontWeight: '600',
                          borderRadius: '4px',
                          fontSize: '0.60rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          display: 'flex',
                          justifyContent: 'flex-start',
                          alignItems: 'center',
                          textDecoration: 'none',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = '#f9f9f9';
                          e.target.style.color = '#333'; // Keep text normal
                          e.target.style.paddingLeft = '1rem';

                          // Make only the arrow gold on hover
                          const arrow = e.currentTarget.querySelector('svg');
                          if (arrow) arrow.style.color = '#D4AF37';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = 'transparent';
                          e.target.style.color = '#333';
                          e.target.style.paddingLeft = '0.8rem';

                          // Reset arrow color
                          const arrow = e.currentTarget.querySelector('svg');
                          if (arrow) arrow.style.color = '#999';
                        }}
                      >
                        {/* <span style={{ color: '#333' }}>View All Kanchi Silk</span> 
    {categories.length > 0 && (
      <FiChevronRight size={14} style={{ marginLeft: '0.5rem', color: '#999' }} />
    )} */}
                      </Link>
                    </li>
                    {/* Categories listed vertically - NO BACKGROUND COLOR */}
                    {categories.map((category) => {
                      const categoryId = category.id || category.ID;
                      const categoryName = category.categoryName || category.CategoryName;
                      const subCategories = category.subCategories || category.SubCategories || [];
                      const hasSubCategories = subCategories && subCategories.length > 0;

                      return (
                        <li
                          key={categoryId}
                          style={{
                            position: 'relative',

                          }}
                        >
                          <Link
                            to={`/ViewAllProducts?categoryId=${categoryId}`}
                            onClick={closeMobileMenu}
                            style={{
                              backgroundColor: 'transparent',
                              color: '#333', // Normal text color
                              padding: '0.6rem 0.8rem',
                              fontWeight: '600',
                              borderRadius: '4px',
                              fontSize: '0.60rem',
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              textDecoration: 'none',
                              transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#f9f9f9';
                              e.currentTarget.style.color = '#333'; // Keep text color normal (not gold)
                              e.currentTarget.style.paddingLeft = '1rem';

                              // Make only the dot gold on hover
                              const dot = e.currentTarget.querySelector('.main-dot');
                              if (dot) {
                                dot.style.backgroundColor = '#D4AF37';
                                dot.style.transform = 'scale(1.4)';
                              }

                              // Make arrow gold on hover if exists
                              const arrow = e.currentTarget.querySelector('svg');
                              if (arrow) arrow.style.color = '#D4AF37';

                              if (hasSubCategories) {
                                const subMenu = document.getElementById(`submenu-${categoryId}`);
                                if (subMenu) subMenu.style.display = 'block';
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                              e.currentTarget.style.color = '#333'; // Reset to normal
                              e.currentTarget.style.paddingLeft = '0.8rem';

                              // Reset dot
                              const dot = e.currentTarget.querySelector('.main-dot');
                              if (dot) {
                                dot.style.backgroundColor = '#D4AF37'; // Keep gold but reset scale
                                dot.style.transform = 'scale(1)';
                              }

                              // Reset arrow
                              const arrow = e.currentTarget.querySelector('svg');
                              if (arrow) arrow.style.color = ''; // Reset to default

                              setTimeout(() => {
                                const subMenu = document.getElementById(`submenu-${categoryId}`);
                                if (subMenu && !subMenu.matches(':hover')) {
                                  subMenu.style.display = 'none';
                                }
                              }, 100);
                            }}
                          >
                            {/* LEFT SECTION (Dot + Text) */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span
                                className="main-dot"
                                style={{
                                  width: '6px',
                                  height: '6px',
                                  borderRadius: '50%',
                                  backgroundColor: '#D4AF37', // Always gold
                                  transition: 'all 0.3s ease',
                                  flexShrink: 0
                                }}
                              />
                              <span style={{ color: '#333' }}>{categoryName}</span> {/* Explicit text color */}
                            </div>

                            {hasSubCategories && (
                              <FiChevronRight size={14} style={{ marginLeft: '0.5rem', color: '#333' }} /> // Normal arrow color
                            )}
                          </Link>

                          {hasSubCategories && (
                            <div
                              id={`submenu-${categoryId}`}
                              className="subcategory-menu"
                              style={{ display: 'none' }}
                              onMouseEnter={() => {
                                const subMenu = document.getElementById(`submenu-${categoryId}`);
                                if (subMenu) subMenu.style.display = 'block';
                              }}
                              onMouseLeave={() => {
                                const subMenu = document.getElementById(`submenu-${categoryId}`);
                                if (subMenu) subMenu.style.display = 'none';
                              }}
                            >
                              <ul
                                style={{
                                  listStyle: 'none',
                                  margin: 0,
                                  padding: 0,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '6px',
                                  alignItems: 'flex-start',   // 👈 important
                                  textAlign: 'left',          // 👈 important
                                }}
                              >

                                {subCategories.map((subCategory) => {
                                  const subCategoryId = subCategory.id || subCategory.Id;
                                  const subCategoryName =
                                    subCategory.subCategoryName || subCategory.SubCategoryName;

                                  return (
                                    <li key={subCategoryId}>
                                      <Link
                                        to={`/ViewAllProducts?categoryId=${categoryId}&subCategoryId=${subCategoryId}`}
                                        onClick={closeMobileMenu}
                                        style={{
                                          fontSize: '0.75rem',
                                          color: '#333', // Normal text color
                                          padding: '0.45rem 0.8rem',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '10px',
                                          borderRadius: '6px',
                                          transition: 'all 0.25s ease',
                                          backgroundColor: 'transparent',
                                          textDecoration: 'none',
                                          fontWeight: '500',
                                          letterSpacing: '0.4px',
                                          borderLeft: '3px solid transparent',
                                        }}
                                        onMouseEnter={(e) => {
                                          e.currentTarget.style.background = 'linear-gradient(90deg, #f9f6ee, #ffffff)';
                                          e.currentTarget.style.color = '#333'; // Keep text normal (not gold)
                                          e.currentTarget.style.paddingLeft = '1.4rem';
                                          e.currentTarget.style.boxShadow = '0 2px 8px rgba(212,175,55,0.15)';
                                          e.currentTarget.style.borderLeft = '3px solid #D4AF37';

                                          // Make only the dot effects
                                          const dot = e.currentTarget.querySelector('.sub-dot');
                                          if (dot) {
                                            dot.style.backgroundColor = '#D4AF37';
                                            dot.style.transform = 'scale(1.4)';
                                          }
                                        }}
                                        onMouseLeave={(e) => {
                                          e.currentTarget.style.background = 'transparent';
                                          e.currentTarget.style.color = '#333';
                                          e.currentTarget.style.paddingLeft = '1rem';
                                          e.currentTarget.style.boxShadow = 'none';
                                          e.currentTarget.style.borderLeft = '3px solid transparent';

                                          // Reset dot
                                          const dot = e.currentTarget.querySelector('.sub-dot');
                                          if (dot) {
                                            dot.style.backgroundColor = '#D4AF37';
                                            dot.style.transform = 'scale(1)';
                                          }
                                        }}
                                      >
                                        {/* Dot Icon */}
                                        <span
                                          className="sub-dot"
                                          style={{
                                            width: '6px',
                                            height: '6px',
                                            borderRadius: '50%',
                                            backgroundColor: '#D4AF37', // Always gold
                                            transition: 'all 0.3s ease',
                                            flexShrink: 0
                                          }}
                                        />
                                        <span style={{ color: '#333' }}>{subCategoryName}</span> {/* Explicit text color */}
                                      </Link>


                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          )}


                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            )}
          </li>
          <li>
            <button
              style={navItemButtonStyle}
              onClick={() => {
                closeMobileMenu();
                navigate('/about');
              }}
            >
              ABOUT US
            </button>
          </li>

          <li>
            <button
              style={navItemButtonStyle}
              onClick={() => {
                closeMobileMenu();
                navigate('/contactus');
              }}
            >
              CONTACT US
            </button>
          </li>



        </ul>
      </nav>

      {/* Desktop Icons + Hamburger */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Desktop Icons - Hidden on mobile */}
        <div className="top-right-icons" style={topRightIcons}>
          {/* Desktop Login Dropdown Container */}
          <div className="login-dropdown-container" ref={loginDropdownRef}>
            <button
              style={loginHeaderButton}
              onClick={handleLoginDropdownToggle}
            >
              {isLoggedIn ? 'LOGIN' : 'LOGIN'}
            </button>

            {showLoginDropdown && (
              <div className="login-dropdown-menu">
                <button
                  className="login-dropdown-item"
                  onClick={handleAdminLogin}
                >
                  <FiLock className="login-dropdown-icon admin-icon" />
                  Admin Login
                </button>
                <button
                  className="login-dropdown-item"
                  onClick={handleERPLogin}
                >
                  <FiDatabase className="login-dropdown-icon erp-icon" />
                  ERP Login
                  <FiExternalLink className="external-link-icon" />
                </button>
              </div>
            )}
          </div>

          <Link to="/search" style={iconButton} onClick={closeMobileMenu}>
            <FiSearch size={20} />
          </Link>
          <a
            href="/wishlist"
            style={iconButton}
            onClick={handleWishlistClick}
          >
            <FiHeart size={20} />
          </a>
          <a
            href="/ViewCart"
            style={cartIconStyle}
            onClick={handleCartClick}
          >
            <FiShoppingBag size={20} />
            {cartCount > 0 && <span style={cartCount}>{cartCount}</span>}
          </a>
          <a
            href="/Myorder"
            style={iconButton}
            onClick={handleMyOrdersClick}
          >
            <FiTruck size={20} />
          </a>
        </div>

        <button
          className="hamburger-button"
          onClick={toggleMobileMenu}
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          style={hamburgerButtonStyle}
        >
          {isMobileMenuOpen ? <FiX size={24} color="#1a1a1a" /> : <FiMenu size={24} color="#1a1a1a" />}
        </button>
      </div>
    </header>
  );
};

// ===== STYLES =====
const headerStyle = {
  backgroundColor: '#ffffffff',
  padding: '1rem 2rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  position: 'sticky',
  top: 0,
  zIndex: 1000,
  borderBottom: '1px solid #eee',
};

// Popup Styles
const popupOverlay = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 2000,
};

const popupContainer = {
  backgroundColor: '#fff',
  borderRadius: '12px',
  padding: '2rem',
  maxWidth: '400px',
  width: '90%',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
  textAlign: 'center',
};

const popupContent = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
};

const popupTitle = {
  fontSize: '1.5rem',
  fontWeight: '700',
  color: '#1a1a1a',
  margin: 0,
  fontFamily: "'Playfair Display', serif",
};

const popupMessageStyle = {
  fontSize: '1rem',
  color: '#666',
  lineHeight: '1.5',
  margin: 0,
};

const popupButtons = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
  marginTop: '1rem',
};

const loginButton = {
  backgroundColor: '#D4AF37',
  color: '#fff',
  border: 'none',
  padding: '12px 20px',
  borderRadius: '8px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'background-color 0.3s',
};

const cancelButton = {
  backgroundColor: 'transparent',
  color: '#666',
  border: '1px solid #ddd',
  padding: '12px 20px',
  borderRadius: '8px',
  fontSize: '1rem',
  fontWeight: '500',
  cursor: 'pointer',
  transition: 'background-color 0.3s',
};

const leftSectionStyle = {
  display: 'flex',
  alignItems: 'center',
};

const mobileIconsToggleStyle = {
  display: 'none',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
};

const logoContainerStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 1,
};

const brandLinkStyle = { textDecoration: 'none' };

const logoWrapper = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.8rem'
};

const logoImage = {
  width: '50px',
  height: '50px',
  borderRadius: '50%'
};

const brandTitleStyle = {
  fontSize: '1.9rem',
  fontWeight: '700',
  color: '#1a1a1a',
  margin: 0,
  letterSpacing: '0.5px',
  fontFamily: "'Playfair Display', serif",
};

const brandSubtitleStyle = {
  fontSize: '0.8rem',
  fontWeight: '500',
  color: '#1a1a1a',
  margin: 0,
  textTransform: 'uppercase',
  letterSpacing: '1px',
};

const navStyle = { display: 'block' };

const navListStyle = {
  display: 'flex',
  listStyle: 'none',
  gap: '1.0rem',
  padding: 0,
  margin: 0,
  alignItems: 'center',
};

const dropdownContainer = { position: 'relative', display: 'inline-block' };

const dropdownButton = {
  background: 'none',
  border: 'none',
  color: '#1a1a1a',
  fontSize: '0.55rem',
  fontWeight: '900',
  cursor: 'pointer',
  textTransform: 'uppercase',
  letterSpacing: '1px',
  fontFamily: "'Playfair Display', serif",
  padding: '0.5rem 0.8rem',
  display: 'flex',
  alignItems: 'center',
  transition: 'color 0.2s',
};

const compactDropdown = {
  position: 'absolute',
  top: '100%',
  left: 0,
  backgroundColor: '#fff',
  boxShadow: 'none',
  zIndex: 1001,

  minWidth: '210px',   // 👈 reduced
  maxWidth: '230px',   // 👈 reduced

  borderRadius: '0',
  overflow: 'hidden',
  border: '1px solid #eee',
  padding: '0.4rem',
};

const kanchipuramDropdownContent = {
  maxHeight: '500px',
  overflowY: 'auto',
  paddingRight: '10px',
};

const dropdownMenuItem = {
  color: '#1a1a1a',
  textDecoration: 'none',
  padding: '0.4rem 0',
  fontSize: '0.60rem',
  fontWeight: '500',
  textTransform: 'none',
  letterSpacing: '0.4px',
  transition: 'color 0.2s, padding-left 0.2s',
  display: 'block',
  paddingLeft: '0.5rem',
  paddingRight: '0.5rem',
  fontFamily: "'Playfair Display', serif",
  textAlign: 'left',  // Add this line
};

const twoColumnDropdown = {
  ...compactDropdown,
  minWidth: '500px',
  maxWidth: '600px',
  padding: '1.5rem 2rem',
  display: 'flex',
  gap: '2rem',
};

const compactHeading = {
  fontSize: '0.85rem',
  fontWeight: '600',
  color: '#F4D03F',
  margin: '1rem 0 0.5rem 0',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const compactList = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: '0.1rem',
  textAlign: 'left',  // Add this
  alignItems: 'flex-start',  // Add this
};

const navItemButtonStyle = {
  background: 'none',
  border: 'none',
  width: '100%',
  textAlign: 'left',
  cursor: 'pointer',
  padding: '0.5rem 0.8rem',
  fontFamily: "'Playfair Display', serif",
  fontSize: '0.60rem',
  fontWeight: '900',
  textTransform: 'uppercase',
  letterSpacing: '1px',
  color: '#1a1a1a',
};

const menuItem = {
  color: '#1a1a1a',
  textDecoration: 'none',
  padding: '0.4rem 0',
  fontSize: '0.70rem',
  fontWeight: '500',
  textTransform: 'none',
  letterSpacing: '0.4px',
  transition: 'color 0.2s, padding-left 0.2s',
  display: 'block',
  paddingLeft: '0.5rem',
  paddingRight: '0.5rem',
};

const menuItemWithArrow = {
  ...menuItem,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

// Desktop Login Button Style
const loginHeaderButton = {
  backgroundColor: 'transparent',
  color: '#1a1a1a',
  border: '1px solid #1a1a1a',
  fontSize: '0.65rem',
  fontWeight: '500',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  padding: '0.3rem 0.6rem',
  borderRadius: '4px',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  fontFamily: "'Playfair Display', serif",
  marginRight: '0.5rem',
  marginLeft: '0.5rem',
  whiteSpace: 'nowrap',
};

const topRightIcons = {
  display: 'flex',
  gap: '0.8rem',
  alignItems: 'center',
};

const iconButton = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  color: '#1a1a1a',
  transition: 'color 0.2s',
  textDecoration: 'none',
  display: 'flex',
  alignItems: 'center',
};

const cartIconStyle = {
  color: '#1a1a1a',
  fontSize: '1.3rem',
  marginLeft: '0.5rem',
  transition: 'color 0.2s',
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  cursor: 'pointer',
  textDecoration: 'none',
};

const cartCount = {
  position: 'absolute',
  top: '-8px',
  right: '-8px',
  background: '#F4D03F',
  color: '#1a1a1a',
  borderRadius: '50%',
  width: '24px',
  height: '24px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '0.8rem',
  fontWeight: '700',
};

const mobileCartCount = {
  position: 'absolute',
  top: '-2px',
  right: '-2px',
  background: '#F4D03F',
  color: '#1a1a1a',
  borderRadius: '50%',
  width: '16px',
  height: '16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '0.6rem',
  fontWeight: '700',
};

const hamburgerButtonStyle = {
  display: 'none',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
};

export default Header;