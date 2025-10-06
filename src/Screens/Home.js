// src/components/Home.js
import { Link } from 'react-router-dom';
import React, { useState, useEffect, useRef } from 'react';
import { FiStar, FiShoppingBag, FiEye } from 'react-icons/fi';
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import saree5 from "../assets/saree5.webp";
import saree2 from "../assets/saree2.jpg";
import saree3 from "../assets/saree3.jfif";
import saree4 from "../assets/saree4.webp";
import sareebanner1 from "../assets/sareebanner1.webp";
import sareebanner2 from "../assets/sareebanner2.webp";
import sareebanner3 from "../assets/sareebanner3.webp";
import sareebanner4 from "../assets/sareebanner4.webp";

const heroSlides = [sareebanner1, sareebanner2, sareebanner3, sareebanner4];
const newArrivalImgs = [saree5, saree2, saree3, saree4];
const bestsellerImgs = [saree2, saree3, saree5, saree4];
const categoryImgs = [saree5, saree2, saree3, saree4];

function Home() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [hoveredCard, setHoveredCard] = useState(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const ProductCard = ({ img, title, price, isNew = false, id }) => (
    <div
      style={isMobile ? mobileProductCard : productCard}
      onMouseEnter={() => !isMobile && setHoveredCard(id)}
      onMouseLeave={() => !isMobile && setHoveredCard(null)}
    >
      <div style={productImageWrapper}>
        <img
          src={img}
          alt={title}
          style={{
            ...productImage,
            transform: hoveredCard === id ? 'scale(1.08)' : 'scale(1)',
          }}
        />
        {isNew && <div style={newBadge}>New</div>}
        
        {/* Hover Action Icons */}
        {!isMobile && hoveredCard === id && (
          <div style={hoverActions}>
            <button style={iconBtn} onClick={(e) => { e.stopPropagation(); alert('Quick View'); }}>
              <FiEye size={16} />
            </button>
            <button style={iconBtn} onClick={(e) => { e.stopPropagation(); alert('Added to Cart'); }}>
              <FiShoppingBag size={16} />
            </button>
          </div>
        )}
      </div>
      <div style={productInfo}>
        <h4 style={productTitle}>{title}</h4>
        <p style={productPrice}>{price}</p>
        <div style={rating}>
          {[...Array(5)].map((_, i) => (
            <FiStar key={i} style={{ color: '#F39C12', fontSize: '0.9rem' }} />
          ))}
        </div>
      </div>
    </div>
  );

  const CategoryCard = ({ img, name }) => (
    <div style={isMobile ? mobileCategoryCard : categoryCard}>
      <img src={img} alt={name} style={categoryImage} />
      <h4 style={categoryName}>{name}</h4>
    </div>
  );

  return (
    <>
      <Header />

      {/* Hero Carousel */}
      <section style={heroSectionStyle}>
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            style={{
              ...heroSlideStyle,
              opacity: index === currentSlide ? 1 : 0,
              transform: index === currentSlide ? 'scale(1.02)' : 'scale(1)',
            }}
          >
            <img src={slide} alt={`Slide ${index + 1}`} style={heroImageStyle} />
          </div>
        ))}
        <div style={heroOverlay}></div>
        <div style={heroContentWrapper}>
          <h1 style={heroTitle}>HARI SILK </h1>
          <p style={heroSubtitle}>Handwoven Elegance • Timeless Tradition • Ethically Crafted</p>
          <Link to="/new-arrivals" style={primaryButton}>Shop New Arrivals</Link>
        </div>

        <div style={dotsContainer}>
          {heroSlides.map((_, index) => (
            <div
              key={index}
              style={{
                ...dotStyle,
                backgroundColor: index === currentSlide ? '#F4D03F' : '#ffffffcc',
                border: index === currentSlide ? '2px solid #F4D03F' : '1px solid #ffffff66',
                transform: index === currentSlide ? 'scale(1.3)' : 'scale(1)',
              }}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section style={sectionStyle}>
        <div style={container}>
          <div style={sectionHeader}>
            <h2 style={sectionTitle}>New Arrivals</h2>
            <p style={sectionSubtitle}>Fresh off the loom — just for you</p>
          </div>
          <div style={productGrid}>
            {newArrivalImgs.map((img, i) => (
              <ProductCard
                key={i}
                id={`new-${i}`}
                img={img}
                title={['Golden Zari Banarasi', 'Emerald Green Kanjivaram', 'Royal Blue Silk', 'Crimson Bridal Set'][i]}
                price={['₹8,499', '₹9,299', '₹7,899', '₹12,500'][i]}
                isNew={true}
              />
            ))}
          </div>
          <div style={viewAllButtonWrapper}>
            <Link to="/new-arrivals" style={secondaryButton}>View All</Link>
          </div>
        </div>
      </section>

      {/* Bestsellers */}
      <section style={{ ...sectionStyle, background: '#fdf9f5' }}>
        <div style={container}>
          <div style={sectionHeader}>
            <h2 style={sectionTitle}>Bestsellers</h2>
            <p style={sectionSubtitle}>Loved by thousands across India</p>
          </div>
          <div style={productGrid}>
            {bestsellerImgs.map((img, i) => (
              <ProductCard
                key={i}
                id={`best-${i}`}
                img={img}
                title={['Classic Red Kanjivaram', 'Pastel Pink Chiffon', 'Navy Blue Banarasi', 'Ivory Wedding Saree'][i]}
                price={['₹8,999', '₹4,299', '₹10,499', '₹14,999'][i]}
              />
            ))}
          </div>
          <div style={viewAllButtonWrapper}>
            <Link to="/bestsellers" style={secondaryButton}>View All</Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section style={sectionStyle}>
        <div style={container}>
          <div style={sectionHeader}>
            <h2 style={sectionTitle}>Shop by Category</h2>
            <p style={sectionSubtitle}>Find your perfect weave</p>
          </div>
          <div style={categoryGrid}>
            {categoryImgs.map((img, i) => (
              <CategoryCard
                key={i}
                img={img}
                name={['Banarasi Silk', 'Kanjivaram', 'Chiffon & Georgette', 'Bridal Collection'][i]}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={ctaSection}>
        <div style={container}>
          <h3 style={ctaTitle}>Free Shipping • Easy Returns • Pan-India Delivery</h3>
          <Link to="/collection" style={primaryButton}>Explore Full Collection</Link>
        </div>
      </section>

      <Footer />
    </>
  );
}

// ===== ENHANCED STYLES WITH ANIMATIONS =====
const container = { maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem' };
const sectionStyle = { padding: '3rem 0' };

const heroSectionStyle = {
  height: '75vh',
  position: 'relative',
  overflow: 'hidden',
  textAlign: 'center',
  color: '#fff',
};

const heroSlideStyle = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  transition: 'opacity 1s ease, transform 1s ease',
};

const heroImageStyle = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
};

const heroOverlay = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  background: 'linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.7))',
  zIndex: 2,
};

const heroContentWrapper = {
  position: 'relative',
  zIndex: 3,
  padding: '0 1.5rem',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  height: '100%',
};

const heroTitle = {
  fontSize: '3.5rem',
  fontWeight: '800',
  margin: '0 0 1.2rem',
  textShadow: '0 2px 8px rgba(0,0,0,0.3)',
  letterSpacing: '1px',
};
const heroSubtitle = {
  fontSize: '1.3rem',
  maxWidth: '700px',
  margin: '0 auto 1.8rem',
  fontWeight: '400',
  opacity: 0.95,
};

const sectionHeader = { textAlign: 'center', marginBottom: '2rem' };
const sectionTitle = {
  fontSize: '2.5rem',
  color: '#1a1a1a',
  margin: '0 0 0.8rem',
  fontWeight: '700',
};
const sectionSubtitle = {
  fontSize: '1.15rem',
  color: '#666',
  maxWidth: '600px',
  margin: '0 auto',
  fontWeight: '400',
};

const primaryButton = {
  padding: '14px 36px',
  backgroundColor: '#F4D03F',
  color: '#1a1a1a',
  textDecoration: 'none',
  borderRadius: '30px',
  fontWeight: '700',
  display: 'inline-block',
  fontSize: '1.1rem',
  transition: 'all 0.3s ease',
  boxShadow: '0 4px 12px rgba(244, 208, 63, 0.3)',
};
primaryButton[':hover'] = {
  backgroundColor: '#e6c229',
  transform: 'translateY(-2px)',
  boxShadow: '0 6px 16px rgba(244, 208, 63, 0.4)',
};

const secondaryButton = {
  ...primaryButton,
  backgroundColor: 'transparent',
  border: '2px solid #1a1a1a',
  color: '#1a1a1a',
  boxShadow: 'none',
};
secondaryButton[':hover'] = {
  backgroundColor: '#1a1a1a',
  color: '#fff',
  transform: 'translateY(-2px)',
  boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
};

const productGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
  gap: '2rem',
  marginBottom: '2rem',
};

const categoryGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '1.8rem',
  marginBottom: '2rem',
};

const productCard = {
  background: '#fff',
  borderRadius: '12px',
  overflow: 'hidden',
  boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
  transition: 'transform 0.4s ease, box-shadow 0.4s ease',
  maxWidth: '280px',
  margin: '0 auto',
  position: 'relative',
};
productCard[':hover'] = {
  transform: 'translateY(-8px)',
  boxShadow: '0 12px 30px rgba(0,0,0,0.15)',
};

const mobileProductCard = { ...productCard, maxWidth: '100%', transform: 'none' };

const productImageWrapper = {
  position: 'relative',
  overflow: 'hidden',
  height: '320px',
};

const productImage = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
};

const newBadge = {
  position: 'absolute',
  top: '16px',
  left: '16px',
  background: '#E74C3C',
  color: 'white',
  padding: '6px 12px',
  borderRadius: '4px',
  fontSize: '0.85rem',
  fontWeight: '700',
  zIndex: 2,
  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
};

const hoverActions = {
  position: 'absolute',
  bottom: '20px',
  left: '50%',
  transform: 'translateX(-50%)',
  display: 'flex',
  gap: '12px',
  zIndex: 3,
};

const iconBtn = {
  width: '44px',
  height: '44px',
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
iconBtn[':hover'] = {
  transform: 'scale(1.1)',
  background: '#F4D03F',
};

const productInfo = { padding: '1.2rem 1rem 1rem' };
const productTitle = {
  fontSize: '1.15rem',
  margin: '0 0 0.6rem',
  color: '#1a1a1a',
  fontWeight: '600',
  lineHeight: 1.3,
};
const productPrice = {
  fontSize: '1.3rem',
  fontWeight: '800',
  color: '#1a1a1a',
  margin: '0.4rem 0',
};
const rating = { display: 'flex', gap: '3px', marginTop: '0.5rem' };

const categoryCard = {
  textAlign: 'center',
  background: '#fff',
  padding: '1.5rem 1rem',
  borderRadius: '12px',
  boxShadow: '0 6px 18px rgba(0,0,0,0.07)',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
};
categoryCard[':hover'] = {
  transform: 'translateY(-6px)',
  boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
};

const mobileCategoryCard = { ...categoryCard };
const categoryImage = {
  width: '100%',
  height: '180px',
  objectFit: 'cover',
  borderRadius: '8px',
  marginBottom: '1.2rem',
  transition: 'transform 0.4s ease',
};
categoryImage[':hover'] = {
  transform: 'scale(1.05)',
};

const categoryName = {
  fontSize: '1.2rem',
  fontWeight: '700',
  color: '#1a1a1a',
};

const viewAllButtonWrapper = { textAlign: 'center', marginTop: '1.5rem' };

const ctaSection = {
  padding: '2.5rem 0',
  background: '#1a1a1a',
  color: '#fff',
  textAlign: 'center',
};
const ctaTitle = {
  fontSize: '2rem',
  margin: '0 0 1.8rem',
  fontWeight: '600',
  letterSpacing: '0.5px',
};

const dotsContainer = {
  position: 'absolute',
  bottom: '30px',
  left: '50%',
  transform: 'translateX(-50%)',
  display: 'flex',
  gap: '10px',
  zIndex: 4,
};

const dotStyle = {
  width: '10px',
  height: '10px',
  borderRadius: '50%',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  backgroundColor: '#ffffffcc',
  border: '1px solid #ffffff66',
};

export default Home;