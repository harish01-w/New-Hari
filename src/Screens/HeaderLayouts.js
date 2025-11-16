// src/Screens/HeaderLayouts.js
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMenu, FiX, FiShoppingBag, FiSearch, FiUser, FiHeart, FiChevronRight, FiMoreVertical } from "react-icons/fi";
import localforage from "localforage";

const Header = () => {
  const navigate = useNavigate();
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [cartCount, setCartCount] = useState(0); // State for cart count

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
          font-size: 1rem !important;
          text-transform: capitalize !important;
        }
      }

      /* Ensure mobile icons panel is hidden on desktop */
      @media (min-width: 769px) {
        .mobile-icons-panel {
          display: none !important;
        }
        
        .mobile-icons-toggle {
          display: none !important;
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

  // Handle account click
  const handleAccountClick = async (e) => {
    e.preventDefault();
    console.log('Account clicked, checking auth...');
    
    const authSuccess = await checkAuth();
    if (authSuccess) {
      // User is logged in, go to account page
      navigate('/account');
    } else {
      // User is not logged in, go to login page
      navigate('/account');
    }
    closeMobileMenu();
  };

  // Handle login from popup
  const handleLogin = () => {
    setShowLoginPopup(false);
    navigate('/account');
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
      setIsMobileIconsOpen(false); // Close icons panel when opening nav
    }
  };

  const toggleMobileIcons = () => {
    setIsMobileIconsOpen(!isMobileIconsOpen);
    if (!isMobileIconsOpen) {
      setIsMobileMenuOpen(false); // Close nav when opening icons panel
      closeAllDropdowns();
    }
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setIsMobileIconsOpen(false);
    closeAllDropdowns();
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
    
    // Set up interval to refresh cart count periodically (optional)
    const interval = setInterval(fetchCartCount, 30000); // Refresh every 30 seconds
    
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
  fontWeight: '500',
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

      {/* Logo */}
      <div style={logoContainerStyle}>
        <Link to="/" style={brandLinkStyle} onClick={closeMobileMenu}>
          <div style={logoWrapper}>
            <img 
              src="https://via.placeholder.com/60" 
              alt="HARI SILK Logo" 
              style={logoImage} 
            />
            <div>
              <h1 style={brandTitleStyle}>HARI</h1>
              <p style={brandSubtitleStyle}>SILK</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Mobile Icons Panel - Only visible in mobile view when toggled */}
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
      navigate('/ViewAllProducts?categoryId=20');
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
   {/* Kanchipuram Silk Dropdown */}
  <li
    className={`kanchipuram-dropdown ${isKanchipuramOpen ? 'active' : ''}`}
    style={dropdownContainer}
    onMouseEnter={() => window.innerWidth > 768 && setIsKanchipuramOpen(true)}
    onMouseLeave={() => window.innerWidth > 768 && setIsKanchipuramOpen(false)}
  >
    <button
      style={dropdownButton}
      onClick={(e) => {
        e.preventDefault();
        toggleMobileDropdown(setIsKanchipuramOpen, isKanchipuramOpen);
      }}
    >
      KANCHIPURAM SILK <FiChevronRight size={12} style={{ marginLeft: "4px" }} />
    </button>
    {isKanchipuramOpen && (
      <div style={compactDropdown} className="compact-dropdown">
        <ul style={compactList}>
          <li>
            <Link 
              to="/ViewAllProducts?categoryId=13" 
              onClick={closeMobileMenu} 
              style={menuItemWithArrow}
            >
              View All Kanchi Silk
            </Link>
          </li>
          <li><Link to="/kanchipuram-silk/new-arrivals" onClick={closeMobileMenu} style={menuItemWithArrow}>New Arrivals</Link></li>
          <li><Link to="/kanchipuram-silk/rangh-korvai" onClick={closeMobileMenu} style={menuItemWithArrow}>Rangh – Korvai</Link></li>
          <li><Link to="/kanchipuram-silk/reka-checks" onClick={closeMobileMenu} style={menuItemWithArrow}>Reka – Checks</Link></li>
          <li><Link to="/kanchipuram-silk/rajata-silvers" onClick={closeMobileMenu} style={menuItemWithArrow}>Rajata – Silvers</Link></li>
          <li><Link to="/kanchipuram-silk/arka-brocade" onClick={closeMobileMenu} style={menuItemWithArrow}>Arka – Brocade</Link></li>
          <li><Link to="/kanchipuram-silk/eka-borderless" onClick={closeMobileMenu} style={menuItemWithArrow}>Eka – Borderless</Link></li>
          <li><Link to="/kanchipuram-silk/srih-threadwork" onClick={closeMobileMenu} style={menuItemWithArrow}>Srih – Threadwork</Link></li>
          <li><Link to="/kanchipuram-silk/ritih-traditional" onClick={closeMobileMenu} style={menuItemWithArrow}>Ritih – Traditional</Link></li>
          <li><Link to="/kanchipuram-silk/mudra-magic" onClick={closeMobileMenu} style={menuItemWithArrow}>Mudra – Magic Of...</Link></li>
          <li><Link to="/kanchipuram-silk/kriya-contempo" onClick={closeMobileMenu} style={menuItemWithArrow}>Kriya – Contempo...</Link></li>
          <li><Link to="/kanchipuram-silk/vavah-fusion" onClick={closeMobileMenu} style={menuItemWithArrow}>Vavah – Fusion Ka...</Link></li>
        </ul>
      </div>
    )}
  </li>
 

  {/* === OPTIONAL: Keep dropdowns below if needed === */}
  
 

  {/* Saree Collective */}
  {/* <li
    className={`saree-collective-dropdown ${isSareesOpen ? 'active' : ''}`}
    style={dropdownContainer}
    onMouseEnter={() => window.innerWidth > 768 && setIsSareesOpen(true)}
    onMouseLeave={() => window.innerWidth > 768 && setIsSareesOpen(false)}
  >
    <button
      style={dropdownButton}
      onClick={(e) => {
        e.preventDefault();
        toggleMobileDropdown(setIsSareesOpen, isSareesOpen);
      }}
    >
      SAREE COLLECTIVE <FiChevronRight size={12} style={{ marginLeft: '4px' }} />
    </button>
    {isSareesOpen && (
      <div style={window.innerWidth <= 768 ? compactDropdown : twoColumnDropdown} className="two-column-dropdown">
        {window.innerWidth <= 768 ? (
          <>
            <h4 style={compactHeading}>NEW ARRIVALS</h4>
            <ul style={compactList}>
              {['tussar', 'soft-silk', 'organza', 'banarasi', 'gadwal', 'patola', 'ikkat', 'kota', 'chaniya', 'mysore'].map((item) => (
                <li key={item}>
                  <Link to={`/saree-collective/${item}`} onClick={closeMobileMenu} style={menuItemWithArrow}>
                    {item.charAt(0).toUpperCase() + item.slice(1)} <FiChevronRight size={12} />
                  </Link>
                </li>
              ))}
            </ul>
            <h4 style={compactHeading}>MORE COLLECTIVE</h4>
            <ul style={compactList}>
              {['cotton', 'linen', 'bandhej', 'chiffon', 'raw-silk', 'kattan', 'kora', 'georgette', 'crepe', 'kani'].map((item) => (
                <li key={item}>
                  <Link to={`/saree-collective/${item}`} onClick={closeMobileMenu} style={menuItem}>
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <div style={{ flex: 1 }}>
              <h4 style={compactHeading}>NEW ARRIVALS</h4>
              <ul style={compactList}>
                <li><Link to="/saree-collective/tussar" onClick={closeMobileMenu} style={menuItemWithArrow}>Tussar <FiChevronRight size={12} /></Link></li>
                <li><Link to="/saree-collective/soft-silk" onClick={closeMobileMenu} style={menuItemWithArrow}>Soft Silk <FiChevronRight size={12} /></Link></li>
                <li><Link to="/saree-collective/organza" onClick={closeMobileMenu} style={menuItemWithArrow}>Organza <FiChevronRight size={12} /></Link></li>
                <li><Link to="/saree-collective/banarasi" onClick={closeMobileMenu} style={menuItemWithArrow}>Banarasi <FiChevronRight size={12} /></Link></li>
                <li><Link to="/saree-collective/gadwal" onClick={closeMobileMenu} style={menuItem}>Gadwal Silk</Link></li>
                <li><Link to="/saree-collective/patola" onClick={closeMobileMenu} style={menuItem}>Patola</Link></li>
                <li><Link to="/saree-collective/ikkat" onClick={closeMobileMenu} style={menuItem}>Ikkat</Link></li>
                <li><Link to="/saree-collective/kota" onClick={closeMobileMenu} style={menuItem}>Kota Silk</Link></li>
                <li><Link to="/saree-collective/chaniya" onClick={closeMobileMenu} style={menuItem}>Chaniya Silk</Link></li>
                <li><Link to="/saree-collective/mysore" onClick={closeMobileMenu} style={menuItem}>Mysore Silk</Link></li>
              </ul>
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={compactHeading}>MORE COLLECTIVE</h4>
              <ul style={compactList}>
                <li><Link to="/saree-collective/cotton" onClick={closeMobileMenu} style={menuItem}>Cotton</Link></li>
                <li><Link to="/saree-collective/linen" onClick={closeMobileMenu} style={menuItem}>Linen</Link></li>
                <li><Link to="/saree-collective/bandhej" onClick={closeMobileMenu} style={menuItem}>Bandhej</Link></li>
                <li><Link to="/saree-collective/chiffon" onClick={closeMobileMenu} style={menuItem}>Chiffon</Link></li>
                <li><Link to="/saree-collective/raw-silk" onClick={closeMobileMenu} style={menuItem}>Raw Silk</Link></li>
                <li><Link to="/saree-collective/kattan" onClick={closeMobileMenu} style={menuItem}>Kattan Silk</Link></li>
                <li><Link to="/saree-collective/kora" onClick={closeMobileMenu} style={menuItem}>Kora Silk</Link></li>
                <li><Link to="/saree-collective/georgette" onClick={closeMobileMenu} style={menuItem}>Georgette</Link></li>
                <li><Link to="/saree-collective/crepe" onClick={closeMobileMenu} style={menuItem}>Crepe</Link></li>
                <li><Link to="/saree-collective/kani" onClick={closeMobileMenu} style={menuItem}>Kani Silk</Link></li>
              </ul>
            </div>
          </>
        )}
      </div>
    )}
  </li> */}

  {/* Salwar Collective */}
  {/* <li
    className={`salwar-collective-dropdown ${isSalwarOpen ? 'active' : ''}`}
    style={dropdownContainer}
    onMouseEnter={() => window.innerWidth > 768 && setIsSalwarOpen(true)}
    onMouseLeave={() => window.innerWidth > 768 && setIsSalwarOpen(false)}
  >
    <button
      style={dropdownButton}
      onClick={(e) => {
        e.preventDefault();
        toggleMobileDropdown(setIsSalwarOpen, isSalwarOpen);
      }}
    >
      SALWAR COLLECTIVE <FiChevronRight size={12} style={{ marginLeft: '4px' }} />
    </button>
    {isSalwarOpen && (
      <div style={compactDropdown} className="compact-dropdown">
        <ul style={compactList}>
          <li><Link to="/salwar-collective" onClick={closeMobileMenu} style={menuItem}>View All Salwar</Link></li>
          <li><Link to="/salwar-collective/new-arrivals" onClick={closeMobileMenu} style={menuItem}>New Arrivals</Link></li>
          <li><Link to="/salwar-collective/banarasi" onClick={closeMobileMenu} style={menuItemWithArrow}>Banarasi</Link></li>
          <li><Link to="/salwar-collective/cotton" onClick={closeMobileMenu} style={menuItemWithArrow}>Cotton</Link></li>
          <li><Link to="/salwar-collective/crepe" onClick={closeMobileMenu} style={menuItemWithArrow}>Crepe</Link></li>
          <li><Link to="/salwar-collective/linen" onClick={closeMobileMenu} style={menuItemWithArrow}>Linen</Link></li>
          <li><Link to="/salwar-collective/organza" onClick={closeMobileMenu} style={menuItemWithArrow}>Organza</Link></li>
          <li><Link to="/salwar-collective/tussar" onClick={closeMobileMenu} style={menuItemWithArrow}>Tussar</Link></li>
          <li><Link to="/salwar-collective/chaniya" onClick={closeMobileMenu} style={menuItemWithArrow}>Chaniya Silk</Link></li>
          <li><Link to="/salwar-collective/kota" onClick={closeMobileMenu} style={menuItemWithArrow}>Kota Silk</Link></li>
          <li><Link to="/salwar-collective/dupatta" onClick={closeMobileMenu} style={menuItem}>Dupatta</Link></li>
        </ul>
      </div>
    )}
  </li> */}

  {/* Know Your Rasa */}
  {/* <li
    className={`know-your-rasa-dropdown ${isRasaOpen ? 'active' : ''}`}
    style={dropdownContainer}
    onMouseEnter={() => window.innerWidth > 768 && setIsRasaOpen(true)}
    onMouseLeave={() => window.innerWidth > 768 && setIsRasaOpen(false)}
  >
    <button
      style={dropdownButton}
      onClick={(e) => {
        e.preventDefault();
        toggleMobileDropdown(setIsRasaOpen, isRasaOpen);
      }}
    >
      KNOW YOUR RASA <FiChevronRight size={12} style={{ marginLeft: '4px' }} />
    </button>
    {isRasaOpen && (
      <div style={compactDropdown} className="compact-dropdown">
        <ul style={compactList}>
          <li><Link to="/know-your-rasa/founders-note" onClick={closeMobileMenu} style={menuItem}>Founders Note</Link></li>
          <li><Link to="/know-your-rasa/about-us" onClick={closeMobileMenu} style={menuItem}>About Us</Link></li>
          <li><Link to="/know-your-rasa/brand-ethos" onClick={closeMobileMenu} style={menuItem}>Brand Ethos</Link></li>
          <li><Link to="/know-your-rasa/weavers-connect" onClick={closeMobileMenu} style={menuItem}>Weavers Connect</Link></li>
          <li><Link to="/know-your-rasa/the-store" onClick={closeMobileMenu} style={menuItem}>The Store</Link></li>
          <li><Link to="/gift-cards" onClick={closeMobileMenu} style={menuItem}>Gift Card</Link></li>
          <li><Link to="/know-your-rasa/lore-by-rasa" onClick={closeMobileMenu} style={menuItem}>Lore by Rasa</Link></li>
        </ul>
      </div>
    )}
  </li> */}
</ul>
      </nav>

      {/* Icons + Hamburger */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Desktop Icons - Hidden on mobile */}
        <div className="top-right-icons" style={topRightIcons}>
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
  backgroundColor: '#fff',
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

// Rest of the styles remain the same...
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

const logoContainerStyle = { display: 'flex', alignItems: 'center' };
const brandLinkStyle = { textDecoration: 'none' };

const logoWrapper = { display: 'flex', alignItems: 'center', gap: '0.8rem' };
const logoImage = { width: '50px', height: '50px', borderRadius: '50%' };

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
  fontWeight: '500',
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
  padding: '1rem',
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

const compactList = { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.1rem' };
const navItemButtonStyle = {

  background: 'none',
  border: 'none',
  width: '100%',
  textAlign: 'left',
  cursor: 'pointer',
  padding: '0.5rem 0.8rem',
  fontFamily: "'Playfair Display', serif",
  fontSize: '0.55rem',
  fontWeight: '500',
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

const topRightIcons = {
  display: 'flex',
  gap: '1.2rem',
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