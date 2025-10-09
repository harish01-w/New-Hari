// src/components/Home.js
import { Link } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { FiStar, FiShoppingBag, FiEye } from 'react-icons/fi';
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import saree5 from "../assets/saree5.webp";
import saree2 from "../assets/saree2.jpg";
import saree3 from "../assets/saree3.jfif";
import saree4 from "../assets/saree4.webp";
import saree6 from "../assets/saree6.jpg";
import Artsaree1 from "../assets/Artsaree1.jpg";
import Artsaree2 from "../assets/Artsaree2.jfif";
import Artsaree3 from "../assets/Artsaree3.jfif";
import Artsaree4 from "../assets/Artsaree4.jfif";
import signsaree1 from "../assets/signsaree1.jfif";
import signsaree2 from "../assets/signsaree2.jpeg";
import signsaree3 from "../assets/signsaree3.jpeg";
import signsaree4 from "../assets/signsaree4.jpeg";
import sareebanner1 from "../assets/sareebanner1.webp";
import sareebanner2 from "../assets/sareebanner2.webp";
import sareebanner3 from "../assets/sareebanner3.webp";
import sareebanner4 from "../assets/sareebanner4.webp";
import saree_img_1 from  "../assets/saree_img_1.jpg";
import saree_img_2 from  "../assets/saree_img_2.jpg";
import saree_img_3 from  "../assets/saree_img_3.jpg";
import saree_img_4 from  "../assets/saree_img_4.jpg";
import ourcollection6 from  "../assets/ourcollection6.jpeg";
import ourcollection2 from  "../assets/ourcollection2.jpeg";
import ourcollection3 from  "../assets/ourcollection3.jpeg";
import ourcollection4 from  "../assets/ourcollection4.jpeg";
import sareeimg10 from "../assets/sareeimg10.jpg";
import sareeimg11 from "../assets/sareeimg11.jpg";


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
const sections = [
  {
    id: 'our-collection',
    title: 'Our Collection',
    subtitle: 'Curated with love, crafted for you',
    bgColor: '#fcfaf7', // Very light beige
     items: [
        { img: ourcollection2, title: 'Banarasi Silk', price: '₹9,499' },
        { img: ourcollection6, title: 'Kanjivaram', price: '₹11,299' },
        { img: ourcollection3, title: 'Chanderi', price: '₹6,899' },
        { img: ourcollection4, title: 'Mysore Silk', price: '₹8,799' },
      ],
  },
  {
    id: 'new-arrivals',
    title: 'New Arrivals',
    subtitle: 'Fresh off the loom — just for you',
    bgColor: '#ffffff', // Pure white
  items: [
        { img: saree5, title: 'Golden Zari', price: '₹12,500' },
        { img: saree2, title: 'Emerald Green', price: '₹9,299' },
        { img: sareeimg10, title: 'Royal Blue', price: '₹7,899' },
        { img: saree4, title: 'Crimson Bridal', price: '₹14,999' },
      ],
  },
  // {
  //   id: 'occasions',
  //   title: 'Shop by Occasion',
  //   subtitle: 'From weddings to festivals',
  //   bgColor: '#fdf9f3', // Warm off-white
  //    items: [
  //       { img: saree2, title: 'Wedding', price: 'From ₹8,999' },
  //       { img: saree3, title: 'Festivals', price: 'From ₹4,299' },
  //       { img: saree4, title: 'Party Wear', price: 'From ₹6,499' },
  //       { img: saree5, title: 'Daily Elegance', price: 'From ₹3,999' },
  //     ],
  // },
  {
    id: 'trending',
    title: 'Trending Collection',
    subtitle: 'What everyone is wearing',
    bgColor: '#f8f5f0', // Soft cream
       items: [
        { img: saree_img_1, title: 'Pastel Dreams', price: '₹7,499' },
        { img: saree_img_4, title: 'Floral Banarasi', price: '₹10,299' },
        { img: saree_img_3, title: 'Modern Kanjivaram', price: '₹11,999' },
        { img: saree_img_2, title: 'Minimalist Silk', price: '₹5,899' },
      ],
  },
  {
    id: 'signature',
    title: 'Signature Sarees',
    subtitle: 'Our most iconic weaves',
    bgColor: '#fcfcfa', // Nearly white
    items: [
        { img: signsaree1, title: 'Heritage Red', price: '₹15,999' },
        { img: signsaree2, title: 'Gold Brocade', price: '₹18,500' },
        { img: signsaree3, title: 'Temple Border', price: '₹13,299' },
        { img: signsaree4, title: 'Royal Ivory', price: '₹16,799' },
      ],
  },
  // {
  //   id: 'featured',
  //   title: 'Featured Collection',
  //   subtitle: 'Editor’s picks of the season',
  //   bgColor: '#fdfcf8', // Light ivory
  //    items: [
  //       { img: saree5, title: 'Monsoon Special', price: '₹8,299' },
  //       { img: saree2, title: 'Summer Linen', price: '₹5,499' },
  //       { img: saree3, title: 'Winter Velvet', price: '₹12,999' },
  //       { img: saree4, title: 'Diwali Edition', price: '₹14,299' },
  //     ],
  // },
  // {
  //   id: 'kids',
  //   title: 'Silk Collection for Kids',
  //   subtitle: 'Mini elegance for little ones',
  //   bgColor: '#fffaf5', // Delicate peach tone
  //    items: [
  //       { img: saree2, title: 'Kids Banarasi', price: '₹3,499' },
  //       { img: saree3, title: 'Festive Set', price: '₹2,899' },
  //       { img: saree4, title: 'Cotton Silk', price: '₹2,299' },
  //       { img: saree5, title: 'Party Wear', price: '₹3,199' },
  //     ],
  // },
  {
    id: 'weaves',
    title: 'The Art of Weaves',
    subtitle: 'Celebrating India’s textile legacy',
    bgColor: '#f9f7f2', // Subtle parchment
     items: [
        { img: Artsaree4, title: 'Jamdani', price: 'From ₹9,999' },
        { img: Artsaree1, title: 'Baluchari', price: 'From ₹12,499' },
        { img: Artsaree2, title: 'Patola', price: 'From ₹22,999' },
        { img: Artsaree3, title: 'Ikat', price: 'From ₹7,899' },
      ],
  },
];
const CollectionCard = ({ 
  img, title, price, 
  imageStyle, cardStyle, contentStyle,
  hoverStyle = {} 
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const finalCardStyle = isHovered ? { ...cardStyle, ...hoverStyle } : cardStyle;

  return (
    <div 
      style={{ ...collectionCard, ...finalCardStyle }}
      onMouseEnter={() => hoverStyle && setIsHovered(true)}
      onMouseLeave={() => hoverStyle && setIsHovered(false)}
    >
      <div style={{ ...imageWrapper, ...imageStyle }}>
        <img
          src={img}
          alt={title}
          style={{ ...collectionImage, ...(imageStyle?.img || {}) }}
        />
      </div>
      <div style={{ ...cardContent, ...contentStyle }}>
        <h4 style={cardTitle}>{title}</h4>
        <p style={cardPrice}>{price}</p>
      </div>
    </div>
  );
};
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4000);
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
            <FiStar key={i} style={{ color: '#D4AF37', fontSize: '0.9rem' }} />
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
            }}
          >
            <img src={slide} alt={`Slide ${index + 1}`} style={heroImageStyle} />
          </div>
        ))}
        <div style={heroOverlay}></div>
        <div style={heroContentWrapper}>
          <h1 style={heroTitle}>HARI SILK</h1>
          <p style={heroSubtitle}>Handwoven Elegance • Timeless Tradition • Ethically Crafted</p>
          <Link to="/new-arrivals" style={primaryButton}>Shop New Arrivals</Link>
        </div>

        <div style={dotsContainer}>
          {heroSlides.map((_, index) => (
            <div
              key={index}
              style={{
                ...dotStyle,
                backgroundColor: index === currentSlide ? '#D4AF37' : '#ffffff80',
                border: 'none',
              }}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </section>
{sections.map((section) => {
  const styles = sectionStyles[section.id] || {};
  return (
    <section
      key={section.id}
      style={{
        ...sectionStyle,
        backgroundColor: section.bgColor || '#ffffff',
      }}
    >
      <div style={container}>
        <div style={sectionHeader}>
          <h2 style={sectionTitle}>{section.title}</h2>
          <p style={sectionSubtitle}>{section.subtitle}</p>
        </div>
        <div style={collectionGrid}>
          {section.items.map((item, i) => (
            <CollectionCard
              key={i}
              img={item.img}
              title={item.title}
              price={item.price}
              cardStyle={styles.card}
              imageStyle={styles.image}
              contentStyle={styles.content}
            />
          ))}
        </div>
        <div style={viewAllButtonWrapper}>
          <Link to={`/${section.id}`} style={secondaryButton}>
            View All
          </Link>
        </div>
      </div>
    </section>
  );
})}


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

// ===== TULSI SILKS–INSPIRED STYLES =====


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
  background: 'linear-gradient(to bottom, rgba(90, 82, 82, 0.2), rgba(113, 97, 97, 0.6))',
  zIndex: 1,
};

const heroContentWrapper = {
  position: 'relative',
  zIndex: 3,
  padding: '0 2rem',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  height: '100%',
};

const heroTitle = {
  fontSize: '4rem',
  fontWeight: '700',
  margin: '0 0 1.2rem',
  textShadow: '0 2px 6px rgba(0,0,0,0.4)',
  fontFamily: "'Playfair Display', serif",
  letterSpacing: '1.5px',
};
const heroSubtitle = {
  fontSize: '1.4rem',
  maxWidth: '750px',
  margin: '0 auto 2rem',
  fontWeight: '400',
  opacity: 0.95,
  fontFamily: "'Lora', serif",
};



const primaryButton = {
  padding: '14px 40px',
  backgroundColor: '#D4AF37', // Traditional gold
  color: '#000',
  textDecoration: 'none',
  borderRadius: '30px',
  fontWeight: '700',
  display: 'inline-block',
  fontSize: '1.15rem',
  transition: 'all 0.3s ease',
  boxShadow: '0 4px 10px rgba(212, 175, 55, 0.25)',
  fontFamily: "'Montserrat', sans-serif",
};
primaryButton[':hover'] = {
  backgroundColor: '#c19a2a',
  transform: 'translateY(-3px)',
  boxShadow: '0 6px 15px rgba(212, 175, 55, 0.35)',
};



const productGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
  gap: '2.2rem',
  marginBottom: '2.5rem',
};

const categoryGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: '2rem',
  marginBottom: '2rem',
};

const productCard = {
  background: '#fff',
  borderRadius: '12px',
  overflow: 'hidden',
  boxShadow: '0 6px 20px rgba(0,0,0,0.06)',
  transition: 'transform 0.4s ease, box-shadow 0.4s ease',
  maxWidth: '280px',
  margin: '0 auto',
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  height: '490px',
};
productCard[':hover'] = {
  transform: 'translateY(-10px)',
  boxShadow: '0 14px 35px rgba(0,0,0,0.12)',
};

const mobileProductCard = { 
  ...productCard, 
  height: 'auto',
  maxWidth: '100%',
  transform: 'none',
};

const productImageWrapper = {
  position: 'relative',
  overflow: 'hidden',
  height: '330px',
};

const productImage = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'transform 0.5s ease',
};

const newBadge = {
  position: 'absolute',
  top: '16px',
  left: '16px',
  background: '#D4AF37',
  color: '#000',
  padding: '5px 12px',
  borderRadius: '4px',
  fontSize: '0.85rem',
  fontWeight: '700',
  zIndex: 2,
  boxShadow: '0 2px 5px rgba(0,0,0,0.15)',
  fontFamily: "'Montserrat', sans-serif",
};
const ctaSection = {
  padding: '3rem 0',
  background: '#000', // Keep this
  color: '#fff',
  textAlign: 'center',
};
const hoverActions = {
  position: 'absolute',
  bottom: '20px',
  left: '50%',
  transform: 'translateX(-50%)',
  display: 'flex',
  gap: '14px',
  zIndex: 3,
};

const iconBtn = {
  width: '46px',
  height: '46px',
  borderRadius: '50%',
  background: 'white',
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
  transition: 'all 0.3s ease',
};
iconBtn[':hover'] = {
  transform: 'scale(1.12)',
  background: '#D4AF37',
  color: '#000',
};

const productInfo = {
  padding: '1.3rem 1rem 1.2rem',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  flexGrow: 1,
  minHeight: 0,
};

const productTitle = {
  fontSize: '1.2rem',
  margin: '0 0 0.7rem',
  color: '#1a1a1a',
  fontWeight: '600',
  lineHeight: 1.4,
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  fontFamily: "'Lora', serif",
};

const productPrice = {
  fontSize: '1.35rem',
  fontWeight: '800',
  color: '#1a1a1a',
  margin: '0.4rem 0',
  fontFamily: "'Montserrat', sans-serif",
};

const rating = { display: 'flex', gap: '4px', marginTop: '0.6rem' };

const categoryCard = {
  textAlign: 'center',
  background: '#fff',
  padding: '1.8rem 1.2rem',
  borderRadius: '12px',
  boxShadow: '0 6px 18px rgba(0,0,0,0.06)',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  height: '280px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
};
categoryCard[':hover'] = {
  transform: 'translateY(-8px)',
  boxShadow: '0 12px 28px rgba(0,0,0,0.1)',
};

const mobileCategoryCard = { ...categoryCard, height: 'auto' };

const categoryImage = {
  width: '100%',
  height: '160px',
  objectFit: 'cover',
  borderRadius: '8px',
  marginBottom: '1.4rem',
  transition: 'transform 0.4s ease',
};

const categoryName = {
  fontSize: '1.25rem',
  fontWeight: '700',
  color: '#1a1a1a',
  fontFamily: "'Playfair Display', serif",
};

const ctaTitle = {
  fontSize: '2.1rem',
  margin: '0 0 2rem',
  fontWeight: '600',
  letterSpacing: '0.8px',
  fontFamily: "'Lora', serif",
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
  width: '12px',
  height: '12px',
  borderRadius: '50%',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  backgroundColor: '#ffffff80',
};
const container = { maxWidth: '1280px', margin: '0 auto', padding: '0 2rem' };
const sectionStyle = { padding: '2rem 0' };
// ===== SECTION-SPECIFIC STYLES =====

const sectionStyles = {
  'our-collection': {
    card: { border: '2px solid #e0d6c9', borderRadius: '16px' },
    image: { height: '340px' },
    content: { backgroundColor: '#fcfaf7' }
  },
  'new-arrivals': {
    card: { 
      boxShadow: '0 8px 25px rgba(212, 175, 55, 0.15)',
      borderRadius: '20px'
    },
    image: { 
      height: '300px',
      filter: 'brightness(1.05)'
    },
    content: { 
      textAlign: 'center',
      background: 'linear-gradient(to bottom, #fff9f0, #ffffff)'
    }
  },
  'occasions': {
    card: { 
      background: 'linear-gradient(135deg, #fff8f0 0%, #ffffff 100%)',
      border: '1px solid #f0e6db'
    },
    image: { height: '280px', objectFit: 'contain', padding: '10px' },
    content: { fontWeight: '700', color: '#8B5A2B' }
  },
  'trending': {
  card: { transform: 'rotate(-1deg)' },
  hoverStyle: { transform: 'rotate(0) scale(1.05)' },
  image: { height: '310px' },
  content: { fontFamily: "'Playfair Display', serif" }
},
  'signature': {
    card: { 
      border: '3px solid #D4AF37',
      borderRadius: '8px'
    },
    image: { height: '330px' },
    content: { color: '#5a4a3a', fontWeight: '800' }
  },
  'featured': {
    card: { 
      background: '#fdfcf8',
      borderRadius: '24px',
      overflow: 'hidden'
    },
    image: { height: '290px' },
    content: { padding: '1.5rem' }
  },
  'kids': {
    card: { 
      background: '#fffaf5',
      borderRadius: '18px',
      boxShadow: '0 4px 12px rgba(255, 200, 180, 0.2)'
    },
    image: { height: '270px', borderRadius: '12px' },
    content: { color: '#c27b5c' }
  },
  'weaves': {
    card: { 
      background: '#f9f7f2',
      textAlign: 'center',
      borderLeft: '4px solid #D4AF37'
    },
    image: { height: '300px' },
    content: { 
      fontFamily: "'Cormorant Garamond', serif",
      fontStyle: 'italic'
    }
  }
};
const sectionHeader = { textAlign: 'center', marginBottom: '2.5rem' };
const sectionTitle = {
  fontSize: '2.6rem',
  color: '#1a1a1a',
  margin: '0 0 0.8rem',
  fontWeight: '700',
  fontFamily: "'Playfair Display', serif",
};
const sectionSubtitle = {
  fontSize: '1.2rem',
  color: '#666',
  maxWidth: '650px',
  margin: '0 auto',
  fontWeight: '400',
  fontFamily: "'Lora', serif",
};

const collectionGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
  gap: '2.2rem',
  marginBottom: '2.5rem',
};

const collectionCard = {
  background: '#fff',
  borderRadius: '12px',
  overflow: 'hidden',
  boxShadow: '0 6px 20px rgba(0,0,0,0.06)',
  transition: 'transform 0.4s ease, box-shadow 0.4s ease',
  display: 'flex',
  flexDirection: 'column',
  height: '460px',
};

const imageWrapper = {
  height: '320px',
  overflow: 'hidden',
};

const collectionImage = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'transform 0.5s ease',
};
// Hover zoom (only on desktop)
collectionImage[':hover'] = {
  transform: 'scale(1.08)',
};

const cardContent = {
  padding: '1.3rem 1rem',
  textAlign: 'center', // ← CENTERED
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
};

const cardTitle = {
  fontSize: '1.25rem',
  fontWeight: '600',
  color: '#1a1a1a',
  margin: '0 0 0.6rem',
  fontFamily: "'Lora', serif",
  lineHeight: 1.4,
};

const cardPrice = {
  fontSize: '1.3rem',
  fontWeight: '800',
  color: '#D4AF37', // Gold accent
  margin: 0,
  fontFamily: "'Montserrat', sans-serif",
};

const secondaryButton = {
  padding: '12px 36px',
  backgroundColor: 'transparent',
  color: '#1a1a1a',
  textDecoration: 'none',
  borderRadius: '30px',
  fontWeight: '700',
  display: 'inline-block',
  fontSize: '1.1rem',
  border: '2px solid #1a1a1a',
  transition: 'all 0.3s ease',
  fontFamily: "'Montserrat', sans-serif",
};
secondaryButton[':hover'] = {
  backgroundColor: '#1a1a1a',
  color: '#fff',
  transform: 'translateY(-3px)',
};

const viewAllButtonWrapper = {
  textAlign: 'center',
  marginTop: '1.5rem',
};
export default Home;