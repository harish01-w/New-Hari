// src/components/Home.js
import { Link } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import {
  FiStar, FiShoppingBag
} from 'react-icons/fi';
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
// Add more as needed
// ✅ Real silk saree images from Unsplash (free to use, no spaces, verified)
const heroSlides = [
  sareebanner1,
  sareebanner2,
  sareebanner3,
  sareebanner4
];

const newArrivalImgs = [
  saree5,
  saree2,
  saree3,
  saree4
];

const bestsellerImgs = [
  saree2,
  saree3,
  saree5,
  saree4
];

const categoryImgs = [
  saree5, // Banarasi
  saree2, // Kanjivaram
  saree3, // Chiffon
  saree4  // Bridal
];

function Home() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto slide every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const ProductCard = ({ img, title, price, isNew = false }) => (
    <div style={isMobile ? mobileProductCard : productCard}>
      <div style={productImageWrapper}>
        <img src={img} alt={title} style={productImage} />
        {isNew && <div style={newBadge}>New</div>}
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

      {/* Auto-Sliding Hero Carousel */}
    {/* Auto-Sliding Hero Carousel */}
<section style={heroSectionStyle}>
  {heroSlides.map((slide, index) => (
    <div
      key={index}
      style={{
        ...heroSlideStyle,
        opacity: index === currentSlide ? 1 : 0,
        zIndex: index === currentSlide ? 1 : 0,
      }}
    >
      <img src={slide} alt={`Slide ${index + 1}`} style={heroImageStyle} />
    </div>
  ))}
  <div style={heroOverlay}></div>
  <div style={heroContentWrapper}>
    <h1 style={heroTitle}>HARI SILK EMPORIUM</h1>
    <p style={heroSubtitle}>Handwoven Elegance • Timeless Tradition • Ethically Crafted</p>
    <Link to="/new-arrivals" style={primaryButton}>Shop New Arrivals</Link>
  </div>

  {/* Dots Navigation */}
  <div style={dotsContainer}>
    {heroSlides.map((_, index) => (
      <div
  key={index}
  style={{
    ...dotStyle,
    backgroundColor: index === currentSlide ? '#F4D03F' : '#ffffffcc',
    border: index === currentSlide ? '2px solid #F4D03F' : '1px solid #ffffff66',
    transform: index === currentSlide ? 'scale(1.3)' : 'scale(1)', // Optional: slight zoom on active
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

// ===== STYLES (unchanged) =====
const container = { maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem' };
const sectionStyle = { padding: '2.5rem 0' }; // was '4rem 0'

const heroSectionStyle = {
  height: '70vh',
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
  transition: 'opacity 1s ease-in-out',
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
  background: 'rgba(0,0,0,0.4)',
  zIndex: 2,
};

const heroContentWrapper = {
  position: 'relative',
  zIndex: 3,
  padding: '0 1rem',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  height: '100%',
};

const heroTitle = { fontSize: '3.2rem', fontWeight: '700', margin: '0 0 1rem' };
const heroSubtitle = { fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto 1.5rem' };

const sectionHeader = { textAlign: 'center', marginBottom: '1.5rem' }; // was '2.5rem'
const sectionTitle = { fontSize: '2.4rem', color: '#1a1a1a', margin: '0 0 0.6rem' };
const sectionSubtitle = { fontSize: '1.1rem', color: '#666', maxWidth: '600px', margin: '0 auto' };

const primaryButton = {
  padding: '12px 32px',
  backgroundColor: '#eff0ccff',
  color: '#252323ff',
  textDecoration: 'none',
  borderRadius: '30px',
  fontWeight: '600',
  display: 'inline-block',
};
const secondaryButton = {
  ...primaryButton,
  backgroundColor: 'transparent',
  border: '2px solid #1a1a1a',
  color: '#1a1a1a',
};

const productGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: '1rem', // was '2rem'
  marginBottom: '1.25rem', // was '2rem'
};

const categoryGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: '1.25rem', // was '2rem'
  marginBottom: '1.25rem', // was '2rem'
};

const productCard = {
  background: '#fff',
  borderRadius: '10px',
  overflow: 'hidden',
  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
  maxWidth: '280px',
  margin: '0 auto',
};

const mobileProductCard = { ...productCard, maxWidth: '100%' };

const productImageWrapper = { position: 'relative' };
const productImage = { width: '100%', height: '300px', objectFit: 'cover' };
const newBadge = {
  position: 'absolute',
  top: '10px',
  left: '10px',
  background: '#F39C12',
  color: 'white',
  padding: '4px 8px',
  borderRadius: '4px',
  fontSize: '0.8rem',
  fontWeight: '600',
};

const productInfo = { padding: '1rem' };
const productTitle = { fontSize: '1.1rem', margin: '0 0 0.4rem', color: '#1a1a1a' };
const productPrice = { fontSize: '1.2rem', fontWeight: '700', color: '#1a1a1a', margin: '0.3rem 0' };
const rating = { display: 'flex', gap: '2px', marginTop: '0.4rem' };



const categoryCard = {
  textAlign: 'center',
  background: '#fff',
  padding: '1.2rem 0.8rem',
  borderRadius: '10px',
  boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
};

const mobileCategoryCard = { ...categoryCard };
const categoryImage = { width: '100%', height: '180px', objectFit: 'cover', borderRadius: '6px', marginBottom: '1rem' };
const categoryName = { fontSize: '1.1rem', fontWeight: '600', color: '#1a1a1a' };

const viewAllButtonWrapper = { textAlign: 'center', marginTop: '1rem' }; // was '1.5rem'

const ctaSection = {
  padding: '1rem 0',
  background: '#1a1a1a',
  color: '#fff',
  textAlign: 'center',
};
const ctaTitle = { fontSize: '1.8rem', margin: '0 0 1.5rem' };
const dotsContainer = {
  position: 'absolute',
  bottom: '20px',
  left: '50%',
  transform: 'translateX(-50%)',
  display: 'flex',
  gap: '8px',
  zIndex: 4,
};

const dotStyle = {
  width: '8px',          // Smaller than before
  height: '8px',         // Smaller than before
  borderRadius: '50%',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  backgroundColor: '#ffffffcc', // Light white with 80% opacity
  border: '1px solid #ffffff66', // Subtle border for definition
};

export default Home;