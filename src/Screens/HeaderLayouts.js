// src/components/Header.js
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiMenu, FiX, FiShoppingBag, FiSearch, FiUser,FiHeart, FiChevronRight } from "react-icons/fi";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Individual dropdown states
  const [isHeritageOpen, setIsHeritageOpen] = useState(false);
  const [isSareesOpen, setIsSareesOpen] = useState(false);
  const [isFeaturedOpen, setIsFeaturedOpen] = useState(false);
  const [isAccessoriesOpen, setIsAccessoriesOpen] = useState(false);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);

  const closeAllDropdowns = () => {
    setIsHeritageOpen(false);
    setIsSareesOpen(false);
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

  // Close all dropdowns when clicking outside (desktop)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (window.innerWidth > 768) {
        if (!e.target.closest('.heritage-dropdown') &&
            !e.target.closest('.sarees-dropdown') &&
            !e.target.closest('.featured-dropdown') &&
            !e.target.closest('.accessories-dropdown') &&
            !e.target.closest('.currency-dropdown')) {
          closeAllDropdowns();
        }
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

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

  // Toggle dropdown on mobile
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
              alt="Hari Silks Logo" 
              style={logoImage} 
            />
            <h1 style={brandTitleStyle}>HARI </h1>
            <p style={brandSubtitleStyle}>SILKS</p>
          </div>
        </Link>
      </div>

      {/* Desktop Navigation */}
      <nav className={`nav ${isMobileMenuOpen ? 'nav-open' : ''}`} style={navStyle}>
        <ul style={navListStyle}>
          {/* Heritage Sarees Dropdown */}
          <li
            className="heritage-dropdown"
            style={dropdownContainer}
            onMouseEnter={() => window.innerWidth > 768 && setIsHeritageOpen(true)}
            onMouseLeave={() => window.innerWidth > 768 && setIsHeritageOpen(false)}
          >
            <button
              style={dropdownButton}
              onClick={(e) => toggleDropdownMobile(setIsHeritageOpen, e)}
              aria-haspopup="true"
              aria-expanded={isHeritageOpen}
            >
              Heritage Sarees <FiChevronRight size={12} style={{ marginLeft: '4px' }} />
            </button>
            {isHeritageOpen && (
              <div style={megaMenu}>
                <div style={megaMenuColumns}>
                  <div style={column}>
                    <h4 style={columnHeading}>By Category</h4>
                    <ul style={columnList}>
                      <li><Link to="/heritage/banarasi" onClick={closeMobileMenu} style={menuItem}>Banarasi Sarees</Link></li>
                      <li><Link to="/heritage/chaniya" onClick={closeMobileMenu} style={menuItem}>Chaniya Silk Sarees</Link></li>
                      <li><Link to="/heritage/gadwal" onClick={closeMobileMenu} style={menuItem}>Gadwal Sarees</Link></li>
                      <li><Link to="/heritage/patola" onClick={closeMobileMenu} style={menuItem}>Patola Sarees</Link></li>
                      <li><Link to="/heritage/ikat" onClick={closeMobileMenu} style={menuItem}>Ikat Sarees</Link></li>
                      <li><Link to="/heritage/kota" onClick={closeMobileMenu} style={menuItem}>Kota Sarees</Link></li>
                      <li><Link to="/heritage/kani" onClick={closeMobileMenu} style={menuItem}>Kani Silk Sarees</Link></li>
                      <li><Link to="/heritage/upada" onClick={closeMobileMenu} style={menuItem}>Uppada Silk Sarees</Link></li>
                      <li><Link to="/heritage/mysore" onClick={closeMobileMenu} style={menuItem}>Mysore Silk Sarees</Link></li>
                      <li><Link to="/heritage/chanderi" onClick={closeMobileMenu} style={menuItem}>Chanderi Sarees</Link></li>
                      <li><Link to="/heritage/baluchari" onClick={closeMobileMenu} style={menuItem}>Baluchari Sarees</Link></li>
                      <li><Link to="/heritage/view-all-six-yards" onClick={closeMobileMenu} style={menuItem}>View All Six Yards</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </li>

          {/* SAREES Mega Menu */}
          <li
            className="sarees-dropdown"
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
              Sarees <FiChevronRight size={12} style={{ marginLeft: '4px' }} />
            </button>
            {isSareesOpen && (
              <div style={megaMenu}>
                <div style={megaMenuColumns}>
                  {/* Column 1: By Category */}
                  <div style={column}>
                    <h4 style={columnHeading}>By Category</h4>
                    <ul style={columnList}>
                      <li><Link to="/sarees/banarasi" onClick={closeMobileMenu} style={menuItemWithArrow}>Banarasi Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/chaniya" onClick={closeMobileMenu} style={menuItemWithArrow}>Chaniya Silk Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/gadwal" onClick={closeMobileMenu} style={menuItemWithArrow}>Gadwal Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/patola" onClick={closeMobileMenu} style={menuItemWithArrow}>Patola Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/ikat" onClick={closeMobileMenu} style={menuItemWithArrow}>Ikat Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/kota" onClick={closeMobileMenu} style={menuItemWithArrow}>Kota Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/kani" onClick={closeMobileMenu} style={menuItemWithArrow}>Kani Silk Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/upada" onClick={closeMobileMenu} style={menuItemWithArrow}>Uppada Silk Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/mysore" onClick={closeMobileMenu} style={menuItemWithArrow}>Mysore Silk Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/chanderi" onClick={closeMobileMenu} style={menuItemWithArrow}>Chanderi Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/baluchari" onClick={closeMobileMenu} style={menuItemWithArrow}>Baluchari Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/view-all-six-yards" onClick={closeMobileMenu} style={menuItem}>View All Six Yards</Link></li>
                    </ul>
                  </div>
                  {/* Columns 2–5 remain unchanged — same as before */}
                  <div style={column}>
                    <h4 style={columnHeading}>By Occasions</h4>
                    <ul style={columnList}>
                      <li><Link to="/sarees/muhurtham" onClick={closeMobileMenu} style={menuItem}>Muhurtham Sarees</Link></li>
                      <li><Link to="/sarees/traditional" onClick={closeMobileMenu} style={menuItem}>Traditional Sarees</Link></li>
                      <li><Link to="/sarees/bridal" onClick={closeMobileMenu} style={menuItem}>Bridal Sarees</Link></li>
                      <li><Link to="/sarees/fancy" onClick={closeMobileMenu} style={menuItem}>Fancy Sarees</Link></li>
                      <li><Link to="/sarees/party" onClick={closeMobileMenu} style={menuItem}>Party Sarees</Link></li>
                      <li><Link to="/sarees/daily" onClick={closeMobileMenu} style={menuItem}>Daily Sarees</Link></li>
                      <li><Link to="/sarees/festive" onClick={closeMobileMenu} style={menuItem}>Festive Sarees</Link></li>
                      <li><Link to="/sarees/summer" onClick={closeMobileMenu} style={menuItem}>Summer Sarees</Link></li>
                      <li><Link to="/sarees/farewell" onClick={closeMobileMenu} style={menuItem}>Farewell Sarees</Link></li>
                      <li><Link to="/sarees/wedding" onClick={closeMobileMenu} style={menuItem}>Wedding Sarees</Link></li>
                      <li><Link to="/sarees/diwali" onClick={closeMobileMenu} style={menuItem}>Diwali Sarees</Link></li>
                      <li><Link to="/sarees/engagement" onClick={closeMobileMenu} style={menuItem}>Engagement Sarees</Link></li>
                      <li><Link to="/sarees/karwa-chauth" onClick={closeMobileMenu} style={menuItem}>Karwa Chauth Sarees</Link></li>
                      <li><Link to="/sarees/pongal" onClick={closeMobileMenu} style={menuItem}>Pongal Sarees</Link></li>
                    </ul>
                  </div>
                  <div style={column}>
                    <h4 style={columnHeading}>By Fabrics</h4>
                    <ul style={columnList}>
                      <li><Link to="/sarees/silk" onClick={closeMobileMenu} style={menuItemWithArrow}>Silk Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/tussar" onClick={closeMobileMenu} style={menuItemWithArrow}>Tussar Silk Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/soft-silk" onClick={closeMobileMenu} style={menuItemWithArrow}>Soft Silk Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/organza" onClick={closeMobileMenu} style={menuItemWithArrow}>Organza Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/crepe" onClick={closeMobileMenu} style={menuItemWithArrow}>Crepe Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/linen" onClick={closeMobileMenu} style={menuItemWithArrow}>Linen Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/silk-cotton" onClick={closeMobileMenu} style={menuItemWithArrow}>Silk Cotton Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/tussar-georgette" onClick={closeMobileMenu} style={menuItemWithArrow}>Tussar Georgette Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/georgette" onClick={closeMobileMenu} style={menuItemWithArrow}>Georgette Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/raw-silk" onClick={closeMobileMenu} style={menuItemWithArrow}>Raw Silk Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/cotton" onClick={closeMobileMenu} style={menuItemWithArrow}>Cotton Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/chiffon" onClick={closeMobileMenu} style={menuItemWithArrow}>Chiffon Sarees <FiChevronRight size={12} /></Link></li>
                    </ul>
                  </div>
                  <div style={column}>
                    <h4 style={columnHeading}>By Crafts</h4>
                    <ul style={columnList}>
                      <li><Link to="/sarees/printed" onClick={closeMobileMenu} style={menuItemWithArrow}>Printed Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/bandhani" onClick={closeMobileMenu} style={menuItemWithArrow}>Bandhani Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/kalamkari" onClick={closeMobileMenu} style={menuItemWithArrow}>Kalamkari Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/ajrakh" onClick={closeMobileMenu} style={menuItemWithArrow}>Ajrakh Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/kantha" onClick={closeMobileMenu} style={menuItemWithArrow}>Kantha Work Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/embroidered" onClick={closeMobileMenu} style={menuItemWithArrow}>Embroidered Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/hand-printed" onClick={closeMobileMenu} style={menuItemWithArrow}>Hand Printed Sarees <FiChevronRight size={12} /></Link></li>
                      <li><Link to="/sarees/floral" onClick={closeMobileMenu} style={menuItemWithArrow}>Floral Sarees <FiChevronRight size={12} /></Link></li>
                    </ul>
                  </div>
                  <div style={column}>
                    <h4 style={columnHeading}>By Colours</h4>
                    <ul style={columnList}>
                      <li><Link to="/sarees/green" onClick={closeMobileMenu} style={menuItem}>Green Sarees</Link></li>
                      <li><Link to="/sarees/blue" onClick={closeMobileMenu} style={menuItem}>Blue Sarees</Link></li>
                      <li><Link to="/sarees/pink" onClick={closeMobileMenu} style={menuItem}>Pink Sarees</Link></li>
                      <li><Link to="/sarees/magenta" onClick={closeMobileMenu} style={menuItem}>Magenta Sarees</Link></li>
                      <li><Link to="/sarees/white" onClick={closeMobileMenu} style={menuItem}>White Sarees</Link></li>
                      <li><Link to="/sarees/yellow" onClick={closeMobileMenu} style={menuItem}>Yellow Sarees</Link></li>
                      <li><Link to="/sarees/grey" onClick={closeMobileMenu} style={menuItem}>Grey Sarees</Link></li>
                      <li><Link to="/sarees/beige" onClick={closeMobileMenu} style={menuItem}>Beige Sarees</Link></li>
                      <li><Link to="/sarees/purple" onClick={closeMobileMenu} style={menuItem}>Purple Sarees</Link></li>
                      <li><Link to="/sarees/red" onClick={closeMobileMenu} style={menuItem}>Red Sarees</Link></li>
                      <li><Link to="/sarees/maroon" onClick={closeMobileMenu} style={menuItem}>Maroon Sarees</Link></li>
                      <li><Link to="/sarees/orange" onClick={closeMobileMenu} style={menuItem}>Orange Sarees</Link></li>
                      <li><Link to="/sarees/black" onClick={closeMobileMenu} style={menuItem}>Black Sarees</Link></li>
                      <li><Link to="/sarees/brown" onClick={closeMobileMenu} style={menuItem}>Brown Sarees</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </li>

          <li><NavLink to="/new-arrivals" onClick={closeMobileMenu}>New Arrivals</NavLink></li>

          {/* Featured Dropdown */}
          <li
            className="featured-dropdown"
            style={dropdownContainer}
            onMouseEnter={() => window.innerWidth > 768 && setIsFeaturedOpen(true)}
            onMouseLeave={() => window.innerWidth > 768 && setIsFeaturedOpen(false)}
          >
            <button
              style={dropdownButton}
              onClick={(e) => toggleDropdownMobile(setIsFeaturedOpen, e)}
              aria-haspopup="true"
              aria-expanded={isFeaturedOpen}
            >
              Featured <FiChevronRight size={12} style={{ marginLeft: '4px' }} />
            </button>
            {isFeaturedOpen && (
              <div style={megaMenu}>
                <div style={megaMenuColumns}>
                  <div style={column}>
                    <h4 style={columnHeading}>Featured Collections</h4>
                    <ul style={columnList}>
                      <li><Link to="/featured/ikat" onClick={closeMobileMenu} style={menuItem}>Ikat Silk Sarees</Link></li>
                      <li><Link to="/featured/fabrics" onClick={closeMobileMenu} style={menuItem}>Fabrics</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </li>

          <li><NavLink to="/kids-wear" onClick={closeMobileMenu}>Kids Wear</NavLink></li>

          {/* Accessories Dropdown */}
          <li
            className="accessories-dropdown"
            style={dropdownContainer}
            onMouseEnter={() => window.innerWidth > 768 && setIsAccessoriesOpen(true)}
            onMouseLeave={() => window.innerWidth > 768 && setIsAccessoriesOpen(false)}
          >
            <button
              style={dropdownButton}
              onClick={(e) => toggleDropdownMobile(setIsAccessoriesOpen, e)}
              aria-haspopup="true"
              aria-expanded={isAccessoriesOpen}
            >
              Accessories <FiChevronRight size={12} style={{ marginLeft: '4px' }} />
            </button>
            {isAccessoriesOpen && (
              <div style={megaMenu}>
                <div style={megaMenuColumns}>
                  <div style={column}>
                    <h4 style={columnHeading}>Accessories</h4>
                    <ul style={columnList}>
                      <li><Link to="/accessories/jewelry" onClick={closeMobileMenu} style={menuItem}>Jewelry</Link></li>
                      <li><Link to="/accessories/footwear" onClick={closeMobileMenu} style={menuItem}>Footwear</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </li>

          <li><NavLink to="/gift-cards" onClick={closeMobileMenu}>Gift Cards</NavLink></li>
          <li><NavLink to="/blogs" onClick={closeMobileMenu}>Blogs</NavLink></li>

          {/* Currency Dropdown */}
          {/* <li
            className="currency-dropdown"
            style={dropdownContainer}
            onMouseEnter={() => window.innerWidth > 768 && setIsCurrencyOpen(true)}
            onMouseLeave={() => window.innerWidth > 768 && setIsCurrencyOpen(false)}
          >
            <button
              style={dropdownButton}
              onClick={(e) => toggleDropdownMobile(setIsCurrencyOpen, e)}
              aria-haspopup="true"
              aria-expanded={isCurrencyOpen}
            >
              INR <FiChevronRight size={12} style={{ marginLeft: '4px' }} />
            </button>
            {isCurrencyOpen && (
              <div style={megaMenu}>
                <div style={megaMenuColumns}>
                  <div style={column}>
                    <ul style={columnList}>
                      <li><Link to="/currency/inr" onClick={closeMobileMenu} style={menuItem}>INR</Link></li>
                      <li><Link to="/currency/usd" onClick={closeMobileMenu} style={menuItem}>USD</Link></li>
                      <li><Link to="/currency/eur" onClick={closeMobileMenu} style={menuItem}>EUR</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </li> */}
        </ul>
      </nav>

      {/* Top Right Icons */}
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


      {/* Mobile Hamburger Button */}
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
  fontFamily: "'Playfair Display', serif",
};

const logoContainerStyle = { display: 'flex', alignItems: 'center' };
const brandLinkStyle = { textDecoration: 'none' };

const logoWrapper = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.8rem',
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
 ontSize: '1.9rem',
  fontWeight: '700',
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

const hamburgerButtonStyle = {
  display: 'none',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '4px',
};

// ===== DROPDOWN STYLES =====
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

const megaMenu = {
  position: 'absolute',
  top: '100%',
  left: 0,
  backgroundColor: '#fff',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  zIndex: 1001,
  minWidth: '1000px',
  maxWidth: '1200px',
  borderRadius: '0',
  overflow: 'hidden',
  border: '1px solid #eee',
  padding: '1.5rem 2rem',
};

const megaMenuColumns = {
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  gap: '2rem',
};

const column = {
  display: 'flex',
  flexDirection: 'column',
  borderRight: '1px solid #eee',
  paddingRight: '1.5rem',
};

column[':last-child'] = {
  borderRight: 'none',
  paddingRight: '0',
};

const columnHeading = {
  fontSize: '0.9rem',
  fontWeight: '600',
  color: '#F4D03F',
  marginBottom: '0.8rem',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const columnList = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
};

const menuItem = {
  color: '#1a1a1a',
  textDecoration: 'none',
  padding: '0.5rem 0',
  fontSize: '0.9rem',
  fontWeight: '500',
  textTransform: 'none',
  letterSpacing: '0.5px',
  transition: 'color 0.2s',
  display: 'block',
};

menuItem[':hover'] = {
  color: '#F4D03F',
  paddingLeft: '0.3rem',
};

const menuItemWithArrow = {
  ...menuItem,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

// ===== MOBILE CSS =====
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

    /* Hide mega menu on mobile by default */
    .mega-menu {
      display: none !important;
    }

    /* Show SAREES submenu when toggled */
    .sarees-dropdown.active .mega-menu {
      display: block !important;
      position: static !important;
      box-shadow: none !important;
      border: none !important;
      padding: 0.5rem 1rem !important;
      background: #f9f9f9;
      margin-top: 0.5rem;
      border-radius: 0;
    }

    .mega-menu-columns {
      grid-template-columns: 1fr !important;
      gap: 1rem !important;
    }

    .column {
      border-right: none !important;
      padding-right: 0 !important;
    }

    .column-heading {
      font-size: 1rem !important;
      margin-top: 1rem;
    }

    .column-list li a {
      font-size: 1rem !important;
      text-transform: capitalize !important;
    }
  }
`;

export default Header;