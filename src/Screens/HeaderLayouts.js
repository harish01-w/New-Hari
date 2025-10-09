// src/components/Header.js
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiMenu, FiX, FiShoppingBag, FiSearch, FiUser, FiHeart, FiChevronRight } from "react-icons/fi";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Dropdown states
  const [isKanchipuramOpen, setIsKanchipuramOpen] = useState(false);
  const [isSareesOpen, setIsSareesOpen] = useState(false);
  const [isSalwarOpen, setIsSalwarOpen] = useState(false);       // 👈
  const [isRasaOpen, setIsRasaOpen] = useState(false);           // 👈
  const [isFeaturedOpen, setIsFeaturedOpen] = useState(false);
  const [isAccessoriesOpen, setIsAccessoriesOpen] = useState(false);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);

  const closeAllDropdowns = () => {
    setIsKanchipuramOpen(false);
    setIsSareesOpen(false);
    setIsSalwarOpen(false);
    setIsRasaOpen(false);
    setIsFeaturedOpen(false);
    setIsAccessoriesOpen(false);
    setIsCurrencyOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    if (!isMobileMenuOpen) closeAllDropdowns();
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    closeAllDropdowns();
  };

  // Close dropdowns on outside click (desktop)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (window.innerWidth > 768) {
        if (
          !e.target.closest('.kanchipuram-dropdown') &&
          !e.target.closest('.saree-collective-dropdown') &&
          !e.target.closest('.salwar-collective-dropdown') &&
          !e.target.closest('.know-your-rasa-dropdown') &&
          !e.target.closest('.featured-dropdown') &&
          !e.target.closest('.accessories-dropdown') &&
          !e.target.closest('.currency-dropdown')
        ) {
          closeAllDropdowns();
        }
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Inject mobile CSS
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = mobileCSS;
    document.head.appendChild(style);
    return () => {
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  const toggleDropdownMobile = (setter, e) => {
    e.preventDefault();
    if (window.innerWidth <= 768) {
      closeAllDropdowns();
      setter(true);
    }
  };

  return (
    <header style={headerStyle}>
      {/* Logo & Brand */}
      <div style={logoContainerStyle}>
        <Link to="/" style={brandLinkStyle}>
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

      {/* Desktop Navigation */}
      <nav className={`nav ${isMobileMenuOpen ? 'nav-open' : ''}`} style={navStyle}>
        <ul style={navListStyle}>
          {/* Kanchipuram Silk */}
          <li
            className="kanchipuram-dropdown"
            style={dropdownContainer}
            onMouseEnter={() => window.innerWidth > 768 && setIsKanchipuramOpen(true)}
            onMouseLeave={() => window.innerWidth > 768 && setIsKanchipuramOpen(false)}
          >
            <button
              style={dropdownButton}
              onClick={(e) => toggleDropdownMobile(setIsKanchipuramOpen, e)}
              aria-haspopup="true"
              aria-expanded={isKanchipuramOpen}
            >
              KANCHIPURAM SILK <FiChevronRight size={12} style={{ marginLeft: "4px" }} />
            </button>
            {isKanchipuramOpen && (
              <div style={compactDropdown}>
                <ul style={compactList}>
                   <li><Link to="/kanchipuram-silk/new-arrivals" onClick={closeMobileMenu} style={menuItemWithArrow}>View All Kanchi Silk </Link></li>
                  <li><Link to="/kanchipuram-silk/new-arrivals" onClick={closeMobileMenu} style={menuItemWithArrow}>New Arrivals </Link></li>
                  <li><Link to="/kanchipuram-silk/rangh-korvai" onClick={closeMobileMenu} style={menuItemWithArrow}>Rangh – Korvai </Link></li>
                  <li><Link to="/kanchipuram-silk/reka-checks" onClick={closeMobileMenu} style={menuItemWithArrow}>Reka – Checks </Link></li>
                  <li><Link to="/kanchipuram-silk/rajata-silvers" onClick={closeMobileMenu} style={menuItemWithArrow}>Rajata – Silvers </Link></li>
                  <li><Link to="/kanchipuram-silk/arka-brocade" onClick={closeMobileMenu} style={menuItemWithArrow}>Arka – Brocade</Link></li>
                  <li><Link to="/kanchipuram-silk/eka-borderless" onClick={closeMobileMenu} style={menuItemWithArrow}>Eka – Borderless </Link></li>
                  <li><Link to="/kanchipuram-silk/srih-threadwork" onClick={closeMobileMenu} style={menuItemWithArrow}>Srih – Threadwork </Link></li>
                  <li><Link to="/kanchipuram-silk/ritih-traditional" onClick={closeMobileMenu} style={menuItemWithArrow}>Ritih – Traditional </Link></li>
                  <li><Link to="/kanchipuram-silk/mudra-magic" onClick={closeMobileMenu} style={menuItemWithArrow}>Mudra – Magic Of...</Link></li>
                  <li><Link to="/kanchipuram-silk/kriya-contempo" onClick={closeMobileMenu} style={menuItemWithArrow}>Kriya – Contempo... </Link></li>
                  <li><Link to="/kanchipuram-silk/vavah-fusion" onClick={closeMobileMenu} style={menuItemWithArrow}>Vavah – Fusion Ka...</Link></li>
                </ul>
              </div>
            )}
          </li>

          {/* Saree Collective */}
          {/* Saree Collective */}
<li
  className="saree-collective-dropdown"
  style={dropdownContainer}
  onMouseEnter={() => window.innerWidth > 768 && setIsSareesOpen(true)}
  onMouseLeave={() => window.innerWidth > 768 && setIsSareesOpen(false)}
>
  <button
    style={dropdownButton}
    onClick={(e) => toggleDropdownMobile(setIsSareesOpen, e)}
    aria-haspopup="true"
    aria-expanded={isSareesOpen}
  >
    SAREE COLLECTIVE <FiChevronRight size={12} style={{ marginLeft: '4px' }} />
  </button>
  {isSareesOpen && (
    <div style={twoColumnDropdown}>
      {/* Column 1: New Arrivals */}
      <div style={{ flex: 1 }}>
        <h4 style={compactHeading}>NEW ARRIVALS</h4>
        <ul style={compactList}>
         
          <li><Link to="/saree-collective/tussar" onClick={closeMobileMenu} style={menuItemWithArrow}>Tussar <FiChevronRight size={12} /></Link></li>
          <li><Link to="/saree-collective/soft-silk" onClick={closeMobileMenu} style={menuItemWithArrow}>Soft Silk <FiChevronRight size={12} /></Link></li>
          <li><Link to="/saree-collective/organza" onClick={closeMobileMenu} style={menuItemWithArrow}>Organza <FiChevronRight size={12} /></Link></li>
          <li><Link to="/saree-collective/banarasi" onClick={closeMobileMenu} style={menuItemWithArrow}>Banarasi <FiChevronRight size={12} /></Link></li>
          <li><Link to="/saree-collective/gadwal" onClick={closeMobileMenu} style={menuItemWithArrow}>Gadwal Silk </Link></li>
          <li><Link to="/saree-collective/patola" onClick={closeMobileMenu} style={menuItemWithArrow}>Patola </Link></li>
          <li><Link to="/saree-collective/ikkat" onClick={closeMobileMenu} style={menuItemWithArrow}>Ikkat </Link></li>
          <li><Link to="/saree-collective/kota" onClick={closeMobileMenu} style={menuItemWithArrow}>Kota Silk </Link></li>
          <li><Link to="/saree-collective/chaniya" onClick={closeMobileMenu} style={menuItemWithArrow}>Chaniya Silk </Link></li>
          <li><Link to="/saree-collective/mysore" onClick={closeMobileMenu} style={menuItemWithArrow}>Mysore Silk </Link></li>
        </ul>
      </div>

      {/* Column 2: More Collective */}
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
    </div>
  )}
</li>

          {/* Salwar Collective Dropdown */}
          <li
            className="salwar-collective-dropdown"
            style={dropdownContainer}
            onMouseEnter={() => window.innerWidth > 768 && setIsSalwarOpen(true)}
            onMouseLeave={() => window.innerWidth > 768 && setIsSalwarOpen(false)}
          >
            <button
              style={dropdownButton}
              onClick={(e) => toggleDropdownMobile(setIsSalwarOpen, e)}
              aria-haspopup="true"
              aria-expanded={isSalwarOpen}
            >
              SALWAR COLLECTIVE <FiChevronRight size={12} style={{ marginLeft: '4px' }} />
            </button>
            {isSalwarOpen && (
              <div style={compactDropdown}>
                <ul style={compactList}>
                  <li><Link to="/salwar-collective" onClick={closeMobileMenu} style={menuItem}>View All Salwar</Link></li>
                  <li><Link to="/salwar-collective/new-arrivals" onClick={closeMobileMenu} style={menuItem}>New Arrivals</Link></li>
                  <li><Link to="/salwar-collective/banarasi" onClick={closeMobileMenu} style={menuItemWithArrow}>Banarasi </Link></li>
                  <li><Link to="/salwar-collective/cotton" onClick={closeMobileMenu} style={menuItemWithArrow}>Cotton </Link></li>
                  <li><Link to="/salwar-collective/crepe" onClick={closeMobileMenu} style={menuItemWithArrow}>Crepe </Link></li>
                  <li><Link to="/salwar-collective/linen" onClick={closeMobileMenu} style={menuItemWithArrow}>Linen </Link></li>
                  <li><Link to="/salwar-collective/organza" onClick={closeMobileMenu} style={menuItemWithArrow}>Organza </Link></li>
                  <li><Link to="/salwar-collective/tussar" onClick={closeMobileMenu} style={menuItemWithArrow}>Tussar </Link></li>
                  <li><Link to="/salwar-collective/chaniya" onClick={closeMobileMenu} style={menuItemWithArrow}>Chaniya Silk </Link></li>
                  <li><Link to="/salwar-collective/kota" onClick={closeMobileMenu} style={menuItemWithArrow}>Kota Silk </Link></li>
                  <li><Link to="/salwar-collective/dupatta" onClick={closeMobileMenu} style={menuItem}>Dupatta</Link></li>
                </ul>
              </div>
            )}
          </li>

          {/* Know Your Rasa Dropdown */}
          <li
            className="know-your-rasa-dropdown"
            style={dropdownContainer}
            onMouseEnter={() => window.innerWidth > 768 && setIsRasaOpen(true)}
            onMouseLeave={() => window.innerWidth > 768 && setIsRasaOpen(false)}
          >
            <button
              style={dropdownButton}
              onClick={(e) => toggleDropdownMobile(setIsRasaOpen, e)}
              aria-haspopup="true"
              aria-expanded={isRasaOpen}
            >
              KNOW YOUR RASA <FiChevronRight size={12} style={{ marginLeft: '4px' }} />
            </button>
            {isRasaOpen && (
              <div style={compactDropdown}>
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
          </li>

   

          

         
        </ul>
      </nav>

        <div style={topRightIcons}>
  <Link to="/search" style={iconButton}>
    <FiSearch size={20} />
  </Link>

  <Link to="/wishlist" style={iconButton}>
    <FiHeart size={20} />
  </Link>

  <Link to="/account" style={iconButton}>
    <FiUser size={20} />
  </Link>

  <Link to="/ViewCart" style={cartIconStyle}>
    <FiShoppingBag size={20} />
    <span style={cartCount}>0</span>
  </Link>
</div>

      {/* Mobile Hamburger */}
      <button
        onClick={toggleMobileMenu}
        style={hamburgerButtonStyle}
        aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
      >
        {isMobileMenuOpen ? <FiX size={24} color="#1a1a1a" /> : <FiMenu size={24} color="#1a1a1a" />}
      </button>
    </header>
  );
};

const NavLink = ({ to, children, onClick }) => (
  <Link to={to} style={navLinkStyle} onClick={onClick}>
    {children}
  </Link>
);

// ===== STYLES (unchanged from previous version) =====
const headerStyle = {
  backgroundColor: '#fff',
  padding: '1rem 2rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  position: 'sticky',
  top: 0,
  zIndex: 1000,
 borderBottom: '1px solid transparent',
transition: 'color 0.2s, padding-left 0.2s, border-color 0.2s',
};

const logoContainerStyle = { display: 'flex', alignItems: 'center' };
const brandLinkStyle = { textDecoration: 'none' };

const logoWrapper = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.8rem',
};
const twoColumnDropdown = {
  position: 'absolute',
  top: '100%',
  left: 0,
  backgroundColor: '#fff',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  zIndex: 1001,
  minWidth: '500px', // Wider to fit two columns
  maxWidth: '600px',
  borderRadius: '0',
  overflow: 'hidden',
  border: '1px solid #eee',
  padding: '1.5rem 2rem',
  display: 'flex',
  gap: '2rem',
};
const logoImage = {
  width: '50px',
  height: '50px',
  borderRadius: '50%',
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

const navLinkStyle = {
  color: '#1a1a1a',
  textDecoration: 'none',
  fontWeight: '500',
  fontSize: '0.70rem',
  textTransform: 'uppercase',
  letterSpacing: '1px',
  position: 'relative',
  transition: 'color 0.2s',
  fontFamily: "'Playfair Display', serif",
};
navLinkStyle[':hover'] = { color: '#F4D03F' };

const dropdownContainer = {
  position: 'relative',
  display: 'inline-block',
};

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
dropdownButton[':hover'] = { color: '#F4D03F' };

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
  alignItems:'left'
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
  gap: '0.1rem', // slightly tighter
};

const menuItem = {
  color: '#1a1a1a',
  textDecoration: 'none',
  padding: '0.4rem 0', // slightly more vertical padding
  fontSize: '0.70rem',
  fontWeight: '500',
  textTransform: 'none',
  letterSpacing: '0.4px',
  transition: 'color 0.2s, padding-left 0.2s',
  display: 'block',
  paddingLeft: '0.5rem', // consistent left padding
  paddingRight: '0.5rem',
};

menuItem[':hover'] = {
  color: '#F4D03F',
  paddingLeft: '0.1rem',
  borderColor: 'rgba(244, 208, 63, 0.2)', // subtle gold tint
};

const menuItemWithArrow = {
  ...menuItem,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'left', // ✅ vertically centers the arrow
 
  paddingRight: '0.5rem',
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
};
iconButton[':hover'] = { color: '#F4D03F' };

const cartIconStyle = {
  color: '#1a1a1a',
  fontSize: '1.3rem',
  marginLeft: '0.5rem',
  transition: 'color 0.2s',
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  cursor: 'pointer',
};
cartIconStyle[':hover'] = { color: '#F4D03F' };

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

const hamburgerButtonStyle = {
  display: 'none',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
};

const mobileCSS = `
  @media (max-width: 768px) {
    .hamburger-button {
      display: block !important;
    }

    .top-right-icons {
      display: none !important;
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
.saree-collective-dropdown.active .two-column-dropdown {
  display: flex !important;
  flex-direction: column !important;
  position: static !important;
  box-shadow: none !important;
  border: none !important;
  padding: 0.5rem 1rem !important;
  background: #f9f9f9;
  margin-top: 0.5rem;
  border-radius: 0;
  gap: 1rem !important;
  min-width: auto !important;
  max-width: none !important;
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

    .nav a:hover,
    .nav button[style*="dropdownButton"]:hover {
      color: #F4D03F !important;
    }

    .compact-dropdown {
      display: none !important;
    }

    .kanchipuram-dropdown.active .compact-dropdown,
    .saree-collective-dropdown.active .compact-dropdown,
    .salwar-collective-dropdown.active .compact-dropdown,
    .know-your-rasa-dropdown.active .compact-dropdown,
    .featured-dropdown.active .compact-dropdown,
    .accessories-dropdown.active .compact-dropdown,
    .currency-dropdown.active .compact-dropdown {
      display: block !important;
      position: static !important;
      box-shadow: none !important;
      border: none !important;
      padding: 0.5rem 1rem !important;
      background: #f9f9f9;
      margin-top: 0.5rem;
      border-radius: 0;
    }

    .compact-dropdown h4 {
      font-size: 1rem !important;
      margin-top: 1rem !important;
    }

    .compact-dropdown ul li a {
      font-size: 1rem !important;
      text-transform: capitalize !important;
    }
  }
`;

export default Header;