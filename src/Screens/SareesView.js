// src/pages/KanchipuramPattuSarees.js
import React from "react";
import { Link } from "react-router-dom";
import Header from '../Screens/HeaderLayouts';
import Footer from '../Screens/FooterLayouts';
import saree5 from "../assets/saree5.webp";
import saree2 from "../assets/saree2.jpg";
import saree3 from "../assets/saree3.jfif";
import saree4 from "../assets/saree4.webp";

const KanchipuramPattuSarees = () => {
  // Mock data — replace with real API later
  const products = [
    { id: 1, name: "Light Pink Floral Jaal Silk Blend", price: "₹1,560", image: saree5, originalPrice: "₹1,950", discount: "-20%" },
    { id: 2, name: "Lavender Gold Floral Jaal", price: "₹1,560", image: saree2, originalPrice: "₹1,950", discount: "-20%" },
    { id: 3, name: "Pista Green Floral Jaal", price: "₹1,560", image: saree3, originalPrice: "₹1,950", discount: "-20%" },
    { id: 4, name: "Mustard Yellow Buttis", price: "₹1,750", image: saree4, originalPrice: "₹2,499", discount: "-30%" },
  ];

  return (
    <>
      <Header />

      <div style={pageContainer}>
        {/* Breadcrumb */}
        <div style={breadcrumb}>
          <Link to="/" style={breadcrumbLink}>Home</Link> {' > '}
          <Link to="/sarees" style={breadcrumbLink}>Sarees</Link> {' > '}
          <span style={breadcrumbCurrent}>Kanchipuram Pattu Sarees</span>
        </div>

        {/* Page Title & Intro */}
        <h1 style={pageTitle}>Kanchipuram Pattu Sarees</h1>
        <p style={pageDescription}>
          Select from a wide range of <strong>Kanchipuram Pattu Sarees</strong> from us. Shop from a large selection of lightweight and elegant silks online in your favourite style and color. We also offer silks under ₹5000, so you can shop the saree you want for any occasion with us!
        </p>

        {/* Filter Sidebar + Product Grid */}
        <div style={contentWrapper}>
          {/* Left Filter Panel */}
          <div style={filterSidebar}>
            <h3 style={filterTitle}>Price</h3>
            <div style={filterOption}>
              <input type="checkbox" id="price1" />
              <label htmlFor="price1" style={filterLabel}>₹0 - ₹1,000</label>
            </div>
            <div style={filterOption}>
              <input type="checkbox" id="price2" />
              <label htmlFor="price2" style={filterLabel}>₹1,000 - ₹2,000</label>
            </div>
            <div style={filterOption}>
              <input type="checkbox" id="price3" />
              <label htmlFor="price3" style={filterLabel}>₹2,000 - ₹3,000</label>
            </div>
            <div style={filterOption}>
              <input type="checkbox" id="price4" />
              <label htmlFor="price4" style={filterLabel}>₹3,000 and above</label>
            </div>

            <h3 style={filterTitle}>Color</h3>
            <div style={colorGrid}>
              {['#000', '#004d00', '#993300', '#ff00cc', '#1a1a1a', '#f0f0f0', '#ffffcc', '#cccccc', '#ffff00', '#99cc00', '#ff6600', '#0066cc', '#00cc99'].map((color, i) => (
                <div key={i} style={{ ...colorDot, backgroundColor: color }}></div>
              ))}
            </div>
          </div>

          {/* Right Product Grid */}
          <div style={productGridContainer}>
            {/* Top Controls */}
            <div style={controlsBar}>
              <select style={controlSelect}>
                <option>Show 12 per page</option>
                <option>Show 24 per page</option>
              </select>
              <select style={controlSelect}>
                <option>Sort by Position</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
              <span style={itemCount}>149 items</span>
            </div>

            {/* Product Cards */}
            <div style={productGrid}>
              {products.map((product) => (
                <div key={product.id} style={productCard}>
                  <div style={productImageWrapper}>
                    <img src={product.image} alt={product.name} style={productImage} />
                    {product.discount && (
                      <div style={discountBadge}>{product.discount}</div>
                    )}
                  </div>
                  <div style={productInfo}>
                    <h4 style={productName}>{product.name}</h4>
                    <div style={priceWrapper}>
                      <span style={productPrice}>{product.price}</span>
                      {product.originalPrice && (
                        <span style={originalPrice}>₹{product.originalPrice}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div style={pagination}>
              <span style={paginationActive}>1</span>
              <Link to="#" style={paginationLink}>2</Link>
              <Link to="#" style={paginationLink}>3</Link>
              <Link to="#" style={paginationLink}>4</Link>
              <Link to="#" style={paginationLink}>5</Link>
              <Link to="#" style={paginationLink}>Next →</Link>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

// ===== STYLES =====
const pageContainer = {
  maxWidth: '1200px',
  margin: '2rem auto',
  padding: '0 1.5rem',
  fontFamily: "'Playfair Display', serif",
};

const breadcrumb = {
  fontSize: '0.9rem',
  color: '#888',
  marginBottom: '1rem',
};

const breadcrumbLink = {
  color: '#ccc',
  textDecoration: 'none',
};

const breadcrumbCurrent = {
  color: '#F4D03F',
  fontWeight: '600',
};

const pageTitle = {
  fontSize: '2.2rem',
  fontWeight: '700',
  color: '#1a1a1a',
  marginBottom: '0.5rem',
};

const pageDescription = {
  fontSize: '1rem',
  color: '#666',
  lineHeight: '1.6',
  marginBottom: '1.5rem',
};

const contentWrapper = {
  display: 'grid',
  gridTemplateColumns: '250px 1fr',
  gap: '2rem',
};

const filterSidebar = {
  backgroundColor: '#fff',
  padding: '1.5rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
};

const filterTitle = {
  fontSize: '1.1rem',
  fontWeight: '600',
  color: '#1a1a1a',
  marginBottom: '1rem',
  borderBottom: '2px solid #F4D03F',
  paddingBottom: '0.5rem',
};

const filterOption = {
  marginBottom: '0.8rem',
  display: 'flex',
  alignItems: 'center',
};

const filterLabel = {
  marginLeft: '0.5rem',
  color: '#333',
  fontSize: '0.95rem',
};

const colorGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  gap: '0.5rem',
  marginTop: '0.8rem',
};

const colorDot = {
  width: '20px',
  height: '20px',
  borderRadius: '50%',
  cursor: 'pointer',
  border: '2px solid transparent',
};

colorDot[':hover'] = { border: '2px solid #F4D03F' };

const productGridContainer = {
  display: 'flex',
  flexDirection: 'column',
};

const controlsBar = {
  display: 'flex',
  gap: '1rem',
  marginBottom: '1.5rem',
  alignItems: 'center',
  flexWrap: 'wrap',
};

const controlSelect = {
  padding: '0.5rem',
  borderRadius: '4px',
  border: '1px solid #ddd',
  fontSize: '0.9rem',
  backgroundColor: '#fff',
};

const itemCount = {
  fontSize: '0.9rem',
  color: '#666',
};

const productGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '1.5rem',
  marginBottom: '2rem',
};

const productCard = {
  backgroundColor: '#fff',
  borderRadius: '8px',
  overflow: 'hidden',
  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
};

productCard[':hover'] = {
  transform: 'translateY(-4px)',
  boxShadow: '0 6px 16px rgba(0,0,0,0.1)',
};

const productImageWrapper = {
  position: 'relative',
  overflow: 'hidden',
};

const productImage = {
  width: '100%',
  height: '250px',
  objectFit: 'cover',
  transition: 'transform 0.3s ease',
};

productImage[':hover'] = {
  transform: 'scale(1.05)',
};

const discountBadge = {
  position: 'absolute',
  top: '10px',
  right: '10px',
  background: '#E74C3C',
  color: 'white',
  padding: '4px 8px',
  borderRadius: '4px',
  fontSize: '0.8rem',
  fontWeight: '600',
  zIndex: 1,
};

const productInfo = {
  padding: '1rem',
  textAlign: 'center',
};

const productName = {
  fontSize: '0.95rem',
  fontWeight: '600',
  color: '#1a1a1a',
  margin: '0.5rem 0 0.3rem',
  lineHeight: '1.4',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
};

const priceWrapper = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '0.5rem',
};

const productPrice = {
  fontSize: '1rem',
  fontWeight: '700',
  color: '#F4D03F',
};

const originalPrice = {
  fontSize: '0.9rem',
  color: '#888',
  textDecoration: 'line-through',
};

const pagination = {
  display: 'flex',
  gap: '0.5rem',
  justifyContent: 'center',
  flexWrap: 'wrap',
};

const paginationLink = {
  color: '#333',
  textDecoration: 'none',
  padding: '0.5rem 0.8rem',
  borderRadius: '4px',
  transition: 'background 0.2s',
};

paginationLink[':hover'] = { backgroundColor: '#f0f0f0' };

const paginationActive = {
  backgroundColor: '#F4D03F',
  color: '#1a1a1a',
  padding: '0.5rem 0.8rem',
  borderRadius: '4px',
  fontWeight: '600',
};

export default KanchipuramPattuSarees;