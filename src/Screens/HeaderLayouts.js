// src/components/Header.js
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiMenu, FiX, FiShoppingBag } from "react-icons/fi";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = mobileCSS;
    document.head.appendChild(style);
    return () => document.head.contains(style) && document.head.removeChild(style);
  }, []);

  return (
    <header style={headerStyle}>
      <div style={logoContainerStyle}>
        <Link to="/" style={brandLinkStyle}>
          <h1 style={brandTitleStyle}>Hari Silk</h1>
        </Link>
      </div>

      <button
        onClick={toggleMobileMenu}
        style={hamburgerButtonStyle}
        aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
      >
        {isMobileMenuOpen ? <FiX size={24} color="#333" /> : <FiMenu size={24} color="#333" />}
      </button>

      <nav className={`nav ${isMobileMenuOpen ? 'nav-open' : ''}`} style={navStyle}>
        <ul style={navListStyle}>
          <li><NavLink to="/" onClick={closeMobileMenu}>Home</NavLink></li>
          <li><NavLink to="/sarees" onClick={closeMobileMenu}>Sarees</NavLink></li>
          <li><NavLink to="/bridal" onClick={closeMobileMenu}>Bridal</NavLink></li>
          <li><NavLink to="/new-arrivals" onClick={closeMobileMenu}>New Arrivals</NavLink></li>
          <li><NavLink to="/bestsellers" onClick={closeMobileMenu}>Bestsellers</NavLink></li>
          <li><NavLink to="/about" onClick={closeMobileMenu}>About</NavLink></li>
          <li><NavLink to="/contact" onClick={closeMobileMenu}>Contact</NavLink></li>
          <li><Link to="/cart" style={cartIconStyle}><FiShoppingBag size={20} /></Link></li>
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
  backgroundColor: '#f9f9e0ff',
  padding: '1rem 2rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  position: 'sticky',
  top: 0,
  zIndex: 1000,
  borderBottom: '1px solid #f0f0f0',
  fontFamily: "'Playfair Display', serif",
};

const logoContainerStyle = { display: 'flex', alignItems: 'center' };
const brandLinkStyle = { textDecoration: 'none' };
const brandTitleStyle = {
  fontSize: '1.8rem',
  fontWeight: '700',
  color: '#1a1a1a',
  margin: 0,
  letterSpacing: '0.5px',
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
  color: '#333',
  textDecoration: 'none',
  fontWeight: '500',
  fontSize: '1rem',
  position: 'relative',
  transition: 'color 0.2s',
};

const cartIconStyle = {
  color: '#333',
  textDecoration: 'none',
  fontSize: '1.2rem',
};

const hamburgerButtonStyle = {
  display: 'none',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  color: '#333',
};

// ===== MOBILE CSS =====
const mobileCSS = `
  @media (max-width: 768px) {
    .nav {
      position: fixed;
      top: 70px;
      left: 0;
      right: 0;
      background: #fff;
      padding: 1.5rem 1rem;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      z-index: 999;
      opacity: 0;
      visibility: hidden;
      transform: scaleY(0);
      transform-origin: top;
      transition: all 0.3s ease;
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
      font-size: 1.2rem;
      color: #1a1a1a !important;
      font-weight: 600;
      display: block;
      text-align: center;
    }

    .hamburger-button {
      display: block !important;
    }

    header {
      padding: 1rem;
    }

    header h1 {
      font-size: 1.5rem;
    }
  }
`;

export default Header;