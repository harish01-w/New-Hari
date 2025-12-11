// src/Screens/HeaderLayouts.js
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMenu, FiX, FiShoppingBag, FiSearch, FiUser, FiHeart, FiChevronRight, FiMoreVertical } from "react-icons/fi";
import localforage from "localforage";
import harisilkLogo from "../assets/Harisilklogo.png";

const Header = () => {
  const navigate = useNavigate();
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Check authentication status
  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = await localforage.getItem("jwtToken");
      setIsLoggedIn(!!token);
    };
    checkAuthStatus();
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
          grid-template-columns: repeat(4, 1fr);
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
          font-size: 0.60rem !important; /* Same font size as desktop */
          text-transform: capitalize !important;
          font-weight: 500 !important;
          font-family: 'Playfair Display', serif !important;
        }

        /* Mobile Login Button Styles */
        .mobile-login-button {
          display: flex !important;
          background: none;
          border: 1px solid #1a1a1a;
          color: #1a1a1a;
          font-size: 0.6rem;
          font-weight: 600;
          text-transform: uppercase;
          letterSpacing: 0.5px;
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
  const [isSareesOpen, setIsSareesOpen] = useState(false);
  const [isSalwarOpen, setIsSalwarOpen] = useState(false);
  const [isRasaOpen, setIsRasaOpen] = useState(false);

  // Fetch cart count function
  const fetchCartCount = async () => {
    try {
      const customerId = await localforage.getItem("customerId");
      
      if (!customerId) {
        setCartCount(0);
        return;
      }

      const response = await fetch(`${process.env.REACT_APP_DEVURL || ''}api/Category/GetCustomerCartDetails?customerId=${customerId}`);
      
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
      return !!token;
    } catch (error) {
      console.error('Error checking auth:', error);
      return false;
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
  const handleWishlistClick = async (e) => {
    e.preventDefault();
    console.log('Wishlist clicked, checking auth...');
    
    const authSuccess = await requireAuth("Please login to access your wishlist");
    if (!authSuccess) {
      console.log('Auth failed, not navigating to wishlist');
      return;
    }
    
    console.log('Auth passed, navigating to wishlist');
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

  // Handle login button click
  const handleLoginButtonClick = async (e) => {
    e.preventDefault();
    console.log('Login button clicked');
    
    const authSuccess = await checkAuth();
    if (authSuccess) {
      navigate('http://harisilks.com/ERP/Login');
    } else {
      navigate('http://harisilks.com/ERP/Login');
    }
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
    setIsSareesOpen(false);
    setIsSalwarOpen(false);
    setIsRasaOpen(false);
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

  // Handle Kanchipuram dropdown toggle
  const handleKanchipuramToggle = (e) => {
    e.preventDefault();
    if (window.innerWidth <= 768) {
      // On mobile, show dropdown and hide other navigation items
      setIsKanchipuramOpen(!isKanchipuramOpen);
    } else {
      // On desktop, just toggle the dropdown
      setIsKanchipuramOpen(!isKanchipuramOpen);
    }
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

  const toggleMobileDropdown = (setter, isOpen) => {
    if (window.innerWidth <= 768) {
      setter(!isOpen);
    }
  };

  const navLinkStyle = {
    color: '#1a1a1a',
    fontSize: '0.55rem',
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    fontFamily: "'Playfair Display', serif",
    textDecoration: 'none',
    padding: '0.5rem 0.8rem',
    transition: 'color 0.2s',
  };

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
        
        {/* Mobile Login Button - Visible only on mobile */}
        <div className="mobile-login-container">
          <button
            className="mobile-login-button"
            onClick={handleLoginButtonClick}
          >
            {isLoggedIn ? 'LOGIN' : 'LOGIN'}
          </button>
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
      </div>

      {/* Navigation */}
      <nav className={`nav ${isMobileMenuOpen ? 'nav-open' : ''}`} style={navStyle}>
        <ul style={navListStyle}>
          {/* Show other nav items only if Kanchipuram dropdown is NOT open (on mobile) or always show (on desktop) */}
          {(window.innerWidth > 768 || !isKanchipuramOpen) && (
            <>
              {/* HOME */}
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

              {/* ALL COLLECTION */}
              <li>
                <button
                  style={navItemButtonStyle}
                  onClick={() => {
                    closeMobileMenu();
                    navigate('/ViewAllProducts?categoryId=20');
                  }}
                >
                  ALL COLLECTION
                </button>
              </li>

              {/* NEW ARRIVALS */}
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

              {/* ABOUT US */}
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
            </>
          )}
          
          {/* Kanchipuram Silk Dropdown */}
          <li
            className={`kanchipuram-dropdown ${isKanchipuramOpen ? 'active' : ''}`}
            style={dropdownContainer}
            onMouseEnter={() => window.innerWidth > 768 && setIsKanchipuramOpen(true)}
            onMouseLeave={() => window.innerWidth > 768 && setIsKanchipuramOpen(false)}
          >
            <button
              style={dropdownButton}
              onClick={handleKanchipuramToggle}
            >
              KANCHIPURAM SILK <FiChevronRight size={12} style={{fontWeight:"bold", marginLeft: "4px" }} />
            </button>
            {isKanchipuramOpen && (
              <div style={compactDropdown} className="compact-dropdown">
                <div className="kanchipuram-dropdown-content" style={kanchipuramDropdownContent}>
                  <ul style={compactList}>
                    <li>
                      <Link 
                        to="/ViewAllProducts?categoryId=22" 
                        onClick={closeMobileMenu} 
                        style={dropdownMenuItem}
                      >
                        View All Kanchi Silk
                      </Link>
                    </li>
                    <li><Link to="/kanchipuram-silk/new-arrivals" onClick={closeMobileMenu} style={dropdownMenuItem}>New Arrivals</Link></li>
                    <li><Link to="/kanchipuram-silk/rangh-korvai" onClick={closeMobileMenu} style={dropdownMenuItem}>Rangh – Korvai</Link></li>
                    <li><Link to="/kanchipuram-silk/reka-checks" onClick={closeMobileMenu} style={dropdownMenuItem}>Reka – Checks</Link></li>
                    <li><Link to="/kanchipuram-silk/rajata-silvers" onClick={closeMobileMenu} style={dropdownMenuItem}>Rajata – Silvers</Link></li>
                    <li><Link to="/kanchipuram-silk/arka-brocade" onClick={closeMobileMenu} style={dropdownMenuItem}>Arka – Brocade</Link></li>
                    <li><Link to="/kanchipuram-silk/eka-borderless" onClick={closeMobileMenu} style={dropdownMenuItem}>Eka – Borderless</Link></li>
                    <li><Link to="/kanchipuram-silk/srih-threadwork" onClick={closeMobileMenu} style={dropdownMenuItem}>Srih – Threadwork</Link></li>
                    <li><Link to="/kanchipuram-silk/ritih-traditional" onClick={closeMobileMenu} style={dropdownMenuItem}>Ritih – Traditional</Link></li>
                    <li><Link to="/kanchipuram-silk/mudra-magic" onClick={closeMobileMenu} style={dropdownMenuItem}>Mudra – Magic Of...</Link></li>
                    <li><Link to="/kanchipuram-silk/kriya-contempo" onClick={closeMobileMenu} style={dropdownMenuItem}>Kriya – Contempo...</Link></li>
                    <li><Link to="/kanchipuram-silk/vavah-fusion" onClick={closeMobileMenu} style={dropdownMenuItem}>Vavah – Fusion Ka...</Link></li>
                  </ul>
                </div>
              </div>
            )}
          </li>
        </ul>
      </nav>

      {/* Desktop Icons + Hamburger */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Desktop Icons - Hidden on mobile */}
        <div className="top-right-icons" style={topRightIcons}>
          <button 
            style={loginHeaderButton}
            onClick={handleLoginButtonClick}
          >
            {isLoggedIn ? 'LOGIN' : 'LOGIN'}
          </button>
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
            href="/account" 
            style={iconButton} 
            onClick={handleAccountClick}
          >
            <FiUser size={20} />
          </a>
          <a 
            href="/ViewCart" 
            style={cartIconStyle} 
            onClick={handleCartClick}
          >
            <FiShoppingBag size={20} />
            {cartCount > 0 && <span style={cartCount}>{cartCount}</span>}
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
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  zIndex: 1001,
  minWidth: '200px',
  maxWidth: '250px',
  borderRadius: '0',
  overflow: 'hidden',
  border: '1px solid #eee',
  padding: '0.5rem',
};

// New style for kanchipuram dropdown content with scroll
const kanchipuramDropdownContent = {
  maxHeight: '350px',
  overflowY: 'auto',
  paddingRight: '10px',
};

// Updated dropdown menu item style - smaller font size to match navigation
const dropdownMenuItem = {
  color: '#1a1a1a',
  textDecoration: 'none',
  padding: '0.4rem 0',
  fontSize: '0.60rem', // Same font size for both desktop and mobile
  fontWeight: '500',
  textTransform: 'none',
  letterSpacing: '0.4px',
  transition: 'color 0.2s, padding-left 0.2s',
  display: 'block',
  paddingLeft: '0.5rem',
  paddingRight: '0.5rem',
  fontFamily: "'Playfair Display', serif",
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
  gap: '0.1rem' 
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