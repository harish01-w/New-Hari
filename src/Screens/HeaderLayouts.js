// src/components/Header.js
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiMenu, FiX, FiShoppingBag } from "react-icons/fi";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSareesMenuOpen, setIsSareesMenuOpen] = useState(false);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  // Close dropdown when clicking elsewhere
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.sarees-dropdown')) {
        setIsSareesMenuOpen(false);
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

  return (
    <header style={headerStyle}>
      <div style={logoContainerStyle}>
        <Link to="/" style={brandLinkStyle}>
          <h1 style={brandTitleStyle}>HARI SILK</h1>
        </Link>
      </div>

      <button
        onClick={toggleMobileMenu}
        style={hamburgerButtonStyle}
        aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
      >
        {isMobileMenuOpen ? <FiX size={24} color="#1a1a1a" /> : <FiMenu size={24} color="#1a1a1a" />}
      </button>

      <nav className={`nav ${isMobileMenuOpen ? 'nav-open' : ''}`} style={navStyle}>
        <ul style={navListStyle}>
          <li><NavLink to="/" onClick={closeMobileMenu}>Home</NavLink></li>

          {/* SAREES Dropdown */}
          <li
            className="sarees-dropdown"
            style={dropdownContainer}
            onMouseEnter={() => setIsSareesMenuOpen(true)}
            onMouseLeave={() => setIsSareesMenuOpen(false)}
          >
            <button
              style={dropdownButton}
              aria-haspopup="true"
              aria-expanded={isSareesMenuOpen}
            >
              Sarees
              <span style={{ marginLeft: '0.3rem' }}></span>
            </button>

            {isSareesMenuOpen && (
              <div style={dropdownMenu}>
                <ul style={dropdownList}>
                  <li><Link to="/sareesView" onClick={closeMobileMenu} style={dropdownItem}>Kanchipuram Pattu Sarees</Link></li>
                  <li><Link to="/sarees/banarasi-silk" onClick={closeMobileMenu} style={dropdownItem}>Banarasi Silk Sarees</Link></li>
                  <li><Link to="/sarees/kanjivaram" onClick={closeMobileMenu} style={dropdownItem}>Kanjivaram Sarees</Link></li>
                  <li><Link to="/sarees/chiffon" onClick={closeMobileMenu} style={dropdownItem}>Chiffon & Georgette</Link></li>
                  <li><Link to="/sarees/bridal" onClick={closeMobileMenu} style={dropdownItem}>Bridal Collection</Link></li>
                </ul>
              </div>
            )}
          </li>

          <li><NavLink to="/bridal" onClick={closeMobileMenu}>Bridal</NavLink></li>
          <li><NavLink to="/new-arrivals" onClick={closeMobileMenu}>New Arrivals</NavLink></li>
          <li><NavLink to="/bestsellers" onClick={closeMobileMenu}>Bestsellers</NavLink></li>
          <li><NavLink to="/about" onClick={closeMobileMenu}>About</NavLink></li>
          <li>
            <Link to="/cart" style={cartIconStyle}>
              <FiShoppingBag size={22} />
            </Link>
          </li>
        </ul>
      </nav>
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
  backgroundColor: '#faf8e1ff', // 🎯 Light background like Kalamandir
  padding: '1rem 2rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  position: 'sticky',
  top: 0,
  zIndex: 1000,
  borderBottom: '1px solid #eee', // Subtle divider
  fontFamily: "'Playfair Display', serif",
  boxShadow: '0 2px 6px rgba(0,0,0,0.05)', // Soft shadow for depth
};

const logoContainerStyle = { display: 'flex', alignItems: 'center' };
const brandLinkStyle = { textDecoration: 'none' };
const brandTitleStyle = {
  fontSize: '1.9rem',
  fontWeight: '700',
  color: '#1a1a1a', // Dark text on white
  margin: 0,
  letterSpacing: '0.5px',
  fontFamily: "'Playfair Display', serif",
};

const navStyle = { display: 'block' };
const navListStyle = {
  display: 'flex',
  listStyle: 'none',
  gap: '1.2rem',
  padding: 0,
  margin: 0,
  alignItems: 'center',
};

const navLinkStyle = {
  color: '#1a1a1a',
  textDecoration: 'none',
  fontWeight: '500',
  fontSize: '1rem',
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
};
cartIconStyle[':hover'] = { color: '#F4D03F' };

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
  fontSize: '1rem',
  fontWeight: '500',
  cursor: 'pointer',
  fontFamily: "'Playfair Display', serif",
  padding: '0.5rem 0.8rem',
  display: 'flex',
  alignItems: 'center',
  transition: 'color 0.2s',
};

dropdownButton[':hover'] = { color: '#F4D03F' };

const dropdownMenu = {
  position: 'absolute',
  top: '100%',
  left: 0,
  backgroundColor: '#fff', // White background
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)', // Soft shadow
  zIndex: 1001,
  minWidth: '220px',
  borderRadius: '6px',
  overflow: 'hidden',
  border: '1px solid #eee',
};

const dropdownList = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
};

const dropdownItem = {
  color: '#1a1a1a',
  textDecoration: 'none',
  padding: '0.7rem 1.2rem',
  display: 'block',
  transition: 'background 0.2s, color 0.2s',
};

dropdownItem[':hover'] = {
  backgroundColor: '#f9f9e0ff', // Creamy highlight
  color: '#F4D03F',
};

// ===== MOBILE CSS =====
const mobileCSS = `
  @media (max-width: 768px) {
    .nav {
      position: fixed;
      top: 70px;
      left: 0;
      right: 0;
      background: #fff; /* Mobile menu also light */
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

    .nav a {
      font-size: 1.25rem !important;
      color: #1a1a1a !important;
      font-weight: 600;
      display: block;
      text-align: center;
      font-family: 'Playfair Display', serif !important;
    }

    .nav a:hover {
      color: #F4D03F !important;
    }

    header {
      padding: 1rem 1.2rem;
    }

    header h1 {
      font-size: 1.6rem;
    }

    .hamburger-button {
      display: block !important;
    }
  }
`;

export default Header;