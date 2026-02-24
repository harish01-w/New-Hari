// src/components/Home.js
import { Link, useNavigate } from 'react-router-dom';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FiStar, FiShoppingBag, FiEye } from 'react-icons/fi';
import axios from "axios";
import API_BASE_URL from "./apiConfig";
import localforage from "localforage";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';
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
import sareebanner1 from "../assets/sareebanner1.jpg";
import sareebanner2 from "../assets/sareebanner2.jpg";
import sareebanner3 from "../assets/sareebanner3.jpg";
import sareebanner4 from "../assets/sareebanner4.jpg";
import saree_img_1 from "../assets/saree_img_1.jpg";
import saree_img_2 from "../assets/saree_img_2.jpg";
import saree_img_3 from "../assets/saree_img_3.jpg";
import saree_img_4 from "../assets/saree_img_4.jpg";
import ourcollection6 from "../assets/ourcollection6.jpeg";
import ourcollection2 from "../assets/ourcollection2.jpeg";
import ourcollection3 from "../assets/ourcollection3.jpeg";
import ourcollection4 from "../assets/ourcollection4.jpeg";
import sareeimg10 from "../assets/sareeimg10.jpg";
import sareeimg11 from "../assets/sareeimg11.jpg";

const heroSlides = [sareebanner1, sareebanner2, sareebanner3, sareebanner4];
const newArrivalImgs = [saree5, saree2, saree3, saree4];
const bestsellerImgs = [saree2, saree3, saree5, saree4];
const categoryImgs = [saree5, saree2, saree3, saree4];

// Custom hook for mobile detection
const useMobileDetection = (breakpoint = 768) => {
  const [isMobile, setIsMobile] = useState(() => {
    // Check on initial render
    return typeof window !== 'undefined' && window.innerWidth < breakpoint;
  });

  useEffect(() => {
    // Update function
    const updateMobileStatus = () => {
      const mobile = window.innerWidth < breakpoint;
      setIsMobile(mobile);
    };

    // Initial check
    updateMobileStatus();

    // Add event listeners
    window.addEventListener('resize', updateMobileStatus);
    window.addEventListener('orientationchange', updateMobileStatus);

    // For Chrome DevTools device emulation
    if (window.matchMedia) {
      const mediaQuery = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
      const handleMediaChange = (e) => setIsMobile(e.matches);
      mediaQuery.addListener(handleMediaChange);

      return () => {
        window.removeEventListener('resize', updateMobileStatus);
        window.removeEventListener('orientationchange', updateMobileStatus);
        mediaQuery.removeListener(handleMediaChange);
      };
    }

    return () => {
      window.removeEventListener('resize', updateMobileStatus);
      window.removeEventListener('orientationchange', updateMobileStatus);
    };
  }, [breakpoint]);

  return isMobile;
};

function Home() {
  // Use the custom hook
  const isMobile = useMobileDetection(768);
  const navigate = useNavigate();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [ourCollectionProducts, setOurCollectionProducts] = useState([]);
  const [signatureProducts, setSignatureProducts] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [newArrivalProducts, setNewArrivalProducts] = useState([]);
  const [weavesProducts, setWeavesProducts] = useState([]);
  const [loading, setLoading] = useState({
    ourCollection: true,
    signature: true,
    trending: true,
    newArrivals: true,
    weaves: true
  });
  const [error, setError] = useState(null);

  const sectionRefs = useRef({});

  // Fetch all products from API
  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        setLoading({
          ourCollection: true,
          signature: true,
          trending: true,
          newArrivals: true,
          weaves: true
        });

        // Fetch all categories in parallel
        const [
          ourCollectionResponse,
          signatureResponse,
          trendingResponse,
          newArrivalResponse,
          weavesResponse
        ] = await Promise.all([
          axios.get(`${API_BASE_URL}api/Category/GetProducts?categoryId=20`),
          axios.get(`${API_BASE_URL}api/Category/GetProducts?categoryId=21`),
          axios.get(`${API_BASE_URL}api/Category/GetProducts?categoryId=22`),
          axios.get(`${API_BASE_URL}api/Category/GetProducts?categoryId=23`),
          axios.get(`${API_BASE_URL}api/Category/GetProducts?categoryId=24`)
        ]);

        // Transform and set data for each category
        const transformProducts = (response) => {
          if (response.data && response.data.statusCode === 200 && Array.isArray(response.data.data)) {
            return response.data.data
              // Don't filter out price 0 products - show all products
              .map(product => ({
                id: product.id,
                img: product.imagePath,
                title: product.prodName,
                price: product.price > 0 ? `₹${product.price?.toLocaleString('en-IN')}` : '', // Empty string if price is 0
                originalPrice: product.price,
                productCode: product.prodCode,
                showPrice: product.price > 0, // Flag to control price display
                isSoldOut: product.stockQty === 0 || product.stockQty === null
              }));
          }
          return getFallbackProducts();
        };

        setOurCollectionProducts(transformProducts(ourCollectionResponse));
        setSignatureProducts(transformProducts(signatureResponse));
        setTrendingProducts(transformProducts(trendingResponse));
        setNewArrivalProducts(transformProducts(newArrivalResponse));
        setWeavesProducts(transformProducts(weavesResponse));

      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Failed to load products');
        // Set fallback for all sections
        const fallbackProducts = getFallbackProducts();
        setOurCollectionProducts(fallbackProducts);
        setSignatureProducts(fallbackProducts);
        setTrendingProducts(fallbackProducts);
        setNewArrivalProducts(fallbackProducts);
        setWeavesProducts(fallbackProducts);
      } finally {
        setLoading({
          ourCollection: false,
          signature: false,
          trending: false,
          newArrivals: false,
          weaves: false
        });
      }
    };

    fetchAllProducts();
  }, []);

  // Fallback function if API fails
  const getFallbackProducts = () => [
    { img: ourcollection2, title: 'Banarasi Silk', price: '₹9,499', id: 1 },
    { img: ourcollection6, title: 'Kanjivaram', price: '₹11,299', id: 2 },
    { img: ourcollection3, title: 'Chanderi', price: '₹6,899', id: 3 },
    { img: ourcollection4, title: 'Mysore Silk', price: '₹8,799', id: 4 },
  ];

  // Default image fallback
  const getDefaultImage = useCallback(() => {
    const defaultImages = [ourcollection2, ourcollection6, ourcollection3, ourcollection4];
    return defaultImages[Math.floor(Math.random() * defaultImages.length)];
  }, []);

  const sections = [
    {
      id: 'our-collection',
      title: 'Our Collection',
      subtitle: 'Curated with love, crafted for you',
      bgColor: '#fcfaf7',
      items: ourCollectionProducts,
      loading: loading.ourCollection,
    },
    {
      id: 'signature',
      title: 'Signature Sarees',
      subtitle: 'Our most iconic weaves',
      bgColor: '#fcfcfa',
      items: signatureProducts,
      loading: loading.signature,
    },
    {
      id: 'trending',
      title: 'Trending Collection',
      subtitle: 'What everyone is wearing',
      bgColor: '#f8f5f0',
      items: trendingProducts,
      loading: loading.trending,
    },
    {
      id: 'new-arrivals',
      title: 'New Arrivals',
      subtitle: 'Fresh off the loom — just for you',
      bgColor: '#ffffff',
      items: newArrivalProducts,
      loading: loading.newArrivals,
    },
    {
      id: 'weaves',
      title: 'Our Saree Categories',
      subtitle: 'Celebrating India\'s textile legacy',
      bgColor: '#f9f7f2',
      items: weavesProducts,
      loading: loading.weaves,
    },
  ];
  const giftVoucherImageWrapper = {
    flex: '1 1 400px',
    overflow: 'hidden',
    borderRadius: '12px',
    boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
    height: isMobile ? '250px' : 'auto', // Responsive height
    maxHeight: isMobile ? '250px' : '500px', // Limit max height on mobile
  };
  // Make the entire gift voucher section more compact on mobile
  const giftVoucherSection = {
    padding: isMobile ? '2rem 0' : '3rem 0', // Reduce padding on mobile
    background: '#f8f8f8',
  };

  const giftVoucherContainer = {
    display: 'flex',
    alignItems: 'center',
    gap: isMobile ? '1.5rem' : '3rem', // Reduce gap on mobile
    flexWrap: 'wrap',
  };

  const giftVoucherTextWrapper = {
    flex: '1 1 400px',
    textAlign: isMobile ? 'center' : 'left', // Center text on mobile
    padding: isMobile ? '0 1rem' : '0', // Add padding on mobile
  };
  // You might want to use different images optimized for mobile
  const giftVoucherImage = {
    width: '100%',
    height: isMobile ? 'auto' : '400px', // Fixed height on desktop, auto on mobile
    objectFit: isMobile ? 'contain' : 'cover',
    display: 'block',
    maxWidth: '100%',
    maxHeight: isMobile ? '350px' : '500px',
  };
  const carouselArrowLeft = {
    position: 'absolute',
    left: isMobile ? '0.5rem' : '0',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'white',
    border: '2px solid #e0e0e0',
    borderRadius: '50%',
    width: isMobile ? '36px' : '44px',
    height: isMobile ? '36px' : '44px',
    fontSize: isMobile ? '1.1rem' : '1.4rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    zIndex: 3,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    color: '#333',
  };

  const carouselArrowRight = {
    ...carouselArrowLeft,
    left: 'auto',
    right: isMobile ? '0.5rem' : '0',
  };
  // Add these styles inside your component function (like you did for gift voucher)
  const ourStoryImageWrapper = {
    flex: '1 1 400px',
    overflow: 'hidden',
    borderRadius: '12px',
    boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
    height: isMobile ? '250px' : 'auto',
    maxHeight: isMobile ? '250px' : '500px',
  };

  const ourStoryImage = {
    width: '100%',
    height: isMobile ? '100%' : 'auto',
    objectFit: 'cover',
    display: 'block',
  };

  const ourStoryTextWrapper = {
    flex: '1 1 400px',
    textAlign: isMobile ? 'center' : 'left',
    padding: isMobile ? '0 1rem' : '0',
  };

  const ourStoryContainer = {
    display: 'flex',
    alignItems: 'center',
    gap: isMobile ? '1.5rem' : '3rem',
    flexWrap: 'wrap',
    flexDirection: isMobile ? 'column' : 'row', // This is key - column on mobile
  };
  const CollectionCard = ({
    img, title, price,
    imageStyle, cardStyle, contentStyle,
    hoverStyle = {},
    productId,
    showPrice = true,
    isSoldOut = false
  }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [imageError, setImageError] = useState(false);

    const shouldApplyHover = !isMobile && hoverStyle && Object.keys(hoverStyle).length > 0;
    const finalCardStyle = shouldApplyHover && isHovered
      ? { ...cardStyle, ...hoverStyle }
      : cardStyle;

    const handleImageError = () => {
      setImageError(true);
    };

    return (
      <Link
        to={`/product/${productId}`}
        style={{ textDecoration: 'none' }}
        key={productId}
      >
        <div
          style={{ ...collectionCard, ...finalCardStyle }}
          onMouseEnter={() => shouldApplyHover && setIsHovered(true)}
          onMouseLeave={() => shouldApplyHover && setIsHovered(false)}
        >
          <div style={{ ...imageWrapper, ...imageStyle }}>
            <ProductImageWithWatermark
              src={imageError ? getDefaultImage() : img}
              alt={title}
              style={{ ...collectionImage, ...(imageStyle?.img || {}), userSelect: 'none' }}
              onError={handleImageError}
              loading="lazy"
              watermarkText="Hari Silks"
              watermarkOpacity={0.3}
              watermarkFontSize="24px"
            />
            {isSoldOut && (
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                backgroundColor: 'rgba(231, 76, 60, 0.9)',
                color: 'white',
                padding: isMobile ? '4px 8px' : '6px 12px',
                borderRadius: '4px',
                fontWeight: 'bold',
                fontSize: isMobile ? '0.65rem' : '0.8rem',
                zIndex: 10,
                boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                pointerEvents: 'none',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                whiteSpace: 'nowrap'
              }}>
                Sold Out
              </div>
            )}
          </div>
          <div style={{ ...cardContent, ...contentStyle }}>
            <h4 style={cardTitle}>{title}</h4>
            <p style={cardPrice}>{price}</p>
          </div>
        </div>
      </Link>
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
          onContextMenu={(e) => e.preventDefault()}
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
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

  const renderSection = (section) => {
    if (!section) return null;

    // Show loading state for any section
    if (section.loading) {
      return (
        <section style={{ ...sectionStyle, backgroundColor: section.bgColor }}>
          <div style={container}>
            <div style={traditionalBorder}>
              <div style={borderPattern}></div>
              <div style={sectionHeader}>
                <h2 style={sectionTitle}>{section.title}</h2>
                <p style={sectionSubtitle}>{section.subtitle}</p>
              </div>
              <div style={borderPattern}></div>
            </div>
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p>Loading {section.title.toLowerCase()}...</p>
            </div>
          </div>
        </section>
      );
    }

    // Show error state if no items
    if (error && (!section.items || section.items.length === 0)) {
      return (
        <section style={{ ...sectionStyle, backgroundColor: section.bgColor }}>
          <div style={container}>
            <div style={traditionalBorder}>
              <div style={borderPattern}></div>
              <div style={sectionHeader}>
                <h2 style={sectionTitle}>{section.title}</h2>
                <p style={sectionSubtitle}>{section.subtitle}</p>
              </div>
              <div style={borderPattern}></div>
            </div>
            <div style={{ textAlign: 'center', padding: '2rem', color: '#ff6b6b' }}>
              <p>{error}</p>
            </div>
          </div>
        </section>
      );
    }

    const styles = sectionStyles[section.id] || {};

    if (!sectionRefs.current[section.id]) {
      sectionRefs.current[section.id] = React.createRef();
    }
    const scrollRef = sectionRefs.current[section.id];

    const scrollLeft = () => scrollRef.current?.scrollBy({ left: -300, behavior: 'smooth' });
    const scrollRight = () => scrollRef.current?.scrollBy({ left: 300, behavior: 'smooth' });
    const showArrows = section.items && section.items.length > (isMobile ? 1 : 4);

    return (
      <section key={section.id} style={{ ...sectionStyle, backgroundColor: section.bgColor }}>
        <div style={container}>
          <div style={traditionalBorder}>
            <div style={borderPattern}></div>
            <div style={sectionHeader}>
              <h2 style={sectionTitle}>{section.title}</h2>
              <p style={sectionSubtitle}>{section.subtitle}</p>
            </div>
            <div style={borderPattern}></div>
          </div>

          <div style={{ position: 'relative', marginBottom: '1rem' }}>
            {showArrows && (
              <>
                <button onClick={scrollLeft} style={carouselArrowLeft}>‹</button>
                <button onClick={scrollRight} style={carouselArrowRight}>›</button>
              </>
            )}
            <div
              ref={scrollRef}
              className="hide-scrollbar"
              style={{
                display: 'flex',
                overflowX: 'auto',
                scrollBehavior: 'smooth',
                gap: isMobile ? '1.2rem' : '2.5rem',
                padding: isMobile ? '0 1rem' : '0 2rem',
                WebkitOverflowScrolling: 'touch',
                scrollbarWidth: 'none', // Firefox
                msOverflowStyle: 'none', // IE/Edge
              }}
            >
              {section.items && section.items.map((item, i) => (
                <div
                  key={item.id || i}
                  style={{
                    flex: isMobile ? '0 0 85%' : '0 0 22%',
                    minWidth: 0,
                    scrollSnapAlign: 'start',
                  }}
                >
                  <CollectionCard
                    img={item.img}
                    title={item.title}
                    price={item.price}
                    productId={item.id}
                    showPrice={item.showPrice}
                    isSoldOut={item.isSoldOut}
                    cardStyle={styles.card}
                    imageStyle={styles.image}
                    contentStyle={styles.content}
                    hoverStyle={styles.hoverStyle}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  };

  const CategoryCard = ({ img, name }) => (
    <div style={isMobile ? mobileCategoryCard : categoryCard}>
      <img
        src={img}
        alt={name}
        style={categoryImage}
        onContextMenu={(e) => e.preventDefault()}
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
        onMouseDown={(e) => e.preventDefault()}
      />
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
            <img
              src={slide}
              alt={`Slide ${index + 1}`}
              style={{ ...heroImageStyle, userSelect: 'none' }}
              onContextMenu={(e) => e.preventDefault()}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              onMouseDown={(e) => e.preventDefault()}
            />
          </div>
        ))}
        <div style={heroOverlay}></div>
        <div style={heroContentWrapper}>
          <h1 style={{ ...heroTitle, fontSize: isMobile ? '2.5rem' : '4rem' }}>HARI SILKS</h1>
          <p style={{ ...heroSubtitle, fontSize: isMobile ? '1rem' : '1.4rem' }}>Wedding Silks & Jari Sarees Manufacturers</p>
          <p style={{ ...heroSubtitle, fontSize: isMobile ? '1rem' : '1.4rem' }}>Handwoven Elegance • Timeless Tradition • Ethically Crafted</p>
          <Link to="/ViewAllProducts?categoryId=23" style={primaryButton}>Shop New Arrivals</Link>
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

      {/* Collection Sections */}
      {renderSection(sections.find(s => s.id === 'signature'))}

      {/* 30 Years Banner */}
      <section style={yearsBannerSection}>
        <div style={container}>
          <div style={yearsBannerContent}>
            <h2 style={{ ...yearsBannerTitle, fontSize: isMobile ? '1.8rem' : '2.2rem' }}>
              30 Years of Timeless Excellence, Where Every Saree Is Truly Unique
            </h2>
            <p style={{ ...yearsBannerText, fontSize: isMobile ? '1rem' : '1.1rem' }}>
              For over 30 years, Hari Silk has been weaving tradition into every saree, with each uniquely handcrafted piece reflecting a legacy of timeless elegance and unmatched craftsmanship.
            </p>
            <Link to="/about" style={secondaryButton}>Learn More</Link>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {renderSection(sections.find(s => s.id === 'new-arrivals'))}

      {/* Our Story */}
      {/* Our Story */}
      <section style={ourStorySection}>
        <div style={container}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? '1.5rem' : '3rem',
            flexWrap: 'wrap',
            flexDirection: isMobile ? 'column' : 'row'
          }}>
            <div style={{
              flex: '1 1 400px',
              overflow: 'hidden',
              borderRadius: '12px',
              boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
              height: isMobile ? '250px' : 'auto',
              maxHeight: isMobile ? '250px' : '500px',
              order: isMobile ? 1 : 1 // Image first on mobile, left on desktop
            }}>
              <img
                src={sareebanner3}
                alt="Hari Silk Store"
                style={{
                  width: '100%',
                  height: isMobile ? '100%' : 'auto',
                  objectFit: 'cover',
                  display: 'block',
                  userSelect: 'none'
                }}
                onContextMenu={(e) => e.preventDefault()}
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                onMouseDown={(e) => e.preventDefault()}
              />
            </div>
            <div style={{
              flex: '1 1 400px',
              textAlign: isMobile ? 'center' : 'left',
              padding: isMobile ? '0 1rem' : '0',
              order: isMobile ? 2 : 2 // Text second on mobile, right on desktop
            }}>
              <h2 style={{
                fontSize: isMobile ? '1.8rem' : '2.2rem',
                fontWeight: '700',
                color: '#1a1a1a',
                marginBottom: '1rem',
                fontFamily: "'Playfair Display', serif"
              }}>
                Our Story
              </h2>
              <p style={{
                fontSize: isMobile ? '1rem' : '1.1rem',
                color: '#555',
                lineHeight: 1.6,
                fontFamily: "'Lora', serif"
              }}>
                Established in 1993, Hari Silk has been a trusted name in Chennai for timeless silk sarees and traditional wear.
                With over 30 years of expertise, we bring you handwoven masterpieces that blend traditional craftsmanship
                with contemporary designs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Collection */}
      {renderSection(sections.find(s => s.id === 'trending'))}

      {/* Gift Voucher */}

      {/* Gift Voucher */}
      <section style={giftVoucherSection}>
        <div style={container}>
          <div style={{ ...giftVoucherContainer, flexDirection: isMobile ? 'column' : 'row' }}>
            <div style={giftVoucherTextWrapper}>
              <h2 style={{ ...giftVoucherTitle, fontSize: isMobile ? '1.8rem' : '2.2rem' }}>Gift Voucher</h2>
              <p style={{ ...giftVoucherSubtitle, fontSize: isMobile ? '1rem' : '1.2rem' }}>Celebrate elegance, gift tradition</p>
              <p style={{ ...giftVoucherText, fontSize: isMobile ? '1rem' : '1.1rem' }}>
                Delight your loved ones with the timeless charm of handwoven sarees from Hari Silk.
                Whether it's a wedding, festival, or just a heartfelt gesture, our gift voucher lets them choose something truly special.
              </p>
              <Link to="/ViewAllProducts" style={primaryButton}>Shop Now</Link>
            </div>
            <div style={{
              ...giftVoucherImageWrapper,
              height: isMobile ? '250px' : 'auto', // Add this line for mobile height
              minHeight: isMobile ? '250px' : '300px' // Optional: set minimum height
            }}>
              <img
                src={sareebanner1}
                alt="Gift Cards"
                style={{
                  ...giftVoucherImage,
                  height: isMobile ? '100%' : 'auto', // Make image fill container on mobile
                  objectFit: 'cover', // Ensure image covers the container properly
                  userSelect: 'none'
                }}
                onContextMenu={(e) => e.preventDefault()}
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                onMouseDown={(e) => e.preventDefault()}
              />
            </div>
          </div>
        </div>
      </section>

      {/* The Art of Weaves */}
      {renderSection(sections.find(s => s.id === 'weaves'))}

      {/* Our Collection */}
      {renderSection(sections.find(s => s.id === 'our-collection'))}

      {/* CTA */}
      <section style={ctaSection}>
        <div style={container}>
          <h3 style={{ ...ctaTitle, fontSize: isMobile ? '1.6rem' : '2.1rem' }}>
            Free Shipping • Easy Returns • Pan-India Delivery
          </h3>
          <Link to="/collection" style={primaryButton}>Explore Full Collection</Link>
        </div>
      </section>

      {/* Visit Our Store */}
      {/* Visit Our Store */}
      <section style={visitStoreSection}>
        <h2 style={{ ...visitStoreTitle, fontSize: isMobile ? '2rem' : '2.5rem' }}>Visit Our Store</h2>
        <p style={{ ...visitStoreSubtitle, fontSize: isMobile ? '1rem' : '1.2rem' }}>
          Walk into a world of heritage, silk, and style
        </p>
        <div style={{ ...compactMapContainer, padding: isMobile ? '0' : '0 1rem' }}>
          <a
            href="https://www.google.com/maps/dir//94,+Pallikudathan+St,+beside+Gandhi+Road,+Ennaikaran,+Kanchipuram,+Tamil+Nadu+631501/@12.8273198,79.6238043,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3a52c2f9ffbc5e59:0x9de020014ac65c24!2m2!1d79.7062062!2d12.8273326?entry=ttu"
            target="_blank"
            rel="noopener noreferrer"
            style={{ ...compactMapLink, width: '100%' }}
          >
            <div style={{ ...compactMapWrapper, height: isMobile ? '300px' : '400px', width: '100%' }}>
              <iframe
                title="Hari Silk Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3899.730501285772!2d79.7062062!3d12.8273326!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52c2f9ffbc5e59%3A0x9de020014ac65c24!2s94%2C%20Pallikudathan%20St%2C%20beside%20Gandhi%20Road%2C%20Ennaikaran%2C%20Kanchipuram%2C%20Tamil%20Nadu%20631501!5e0!3m2!1sen!2sin!4v1731343063431!5m2!1sen!2sin"
                style={{ ...compactMapIframe, width: '100%' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </a>
        </div>
      </section>
      <Footer />
    </>
  );
}

// ===== STYLES (Keep all your existing styles, they remain the same) =====

const compactMapContainer = {
  width: "100%",
  textAlign: "center",
  marginTop: "20px",
};

const compactMapLink = {
  display: "inline-block",
  textDecoration: "none",
  borderRadius: "12px",
  overflow: "hidden",
  boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
};

const compactMapWrapper = {
  width: "100%",
  height: "300px",
  borderRadius: "12px",
  overflow: "hidden",
};

const compactMapIframe = {
  border: "0",
  width: "100%",
  height: "100%",
};

const giftVoucherTitle = {
  fontSize: '2.2rem',
  fontWeight: '700',
  color: '#1a1a1a',
  marginBottom: '0.5rem',
  fontFamily: "'Playfair Display', serif",
};

const giftVoucherSubtitle = {
  fontSize: '1.2rem',
  color: '#666',
  marginBottom: '1rem',
  fontFamily: "'Lora', serif",
  fontStyle: 'italic',
};

const giftVoucherText = {
  fontSize: '1.1rem',
  color: '#555',
  lineHeight: 1.6,
  marginBottom: '1.5rem',
  fontFamily: "'Lora', serif",
};

const giftVoucherImageWrapper = {
  flex: '1 1 400px',
  overflow: 'hidden',
  borderRadius: '12px',
  boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
};

const giftVoucherImage = {
  width: '100%',
  height: 'auto',
  objectFit: 'cover',
};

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

const visitStoreSection = {
  padding: '0.2rem 0',
  background: '#fff',
  textAlign: 'center',
};

const visitStoreTitle = {
  fontSize: '2.5rem',
  fontWeight: '700',
  color: '#1a1a1a',
  marginBottom: '0.1rem',
  fontFamily: "'Playfair Display', serif",
};

const visitStoreSubtitle = {
  fontSize: '1.2rem',
  color: '#666',
  marginBottom: '2rem',
  fontFamily: "'Lora', serif",
  fontStyle: 'italic',
};

const heroContentWrapper = {
  position: 'relative',
  zIndex: 4,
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

const yearsBannerSection = {
  padding: '1rem 0',
  background: '#fffaf0',
  textAlign: 'center',
};

const yearsBannerContent = {
  maxWidth: '800px',
  margin: '0 auto',
  padding: '2rem',
  background: '#ffffffff',
  borderRadius: '12px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
};

const yearsBannerTitle = {
  fontSize: '2.2rem',
  fontWeight: '700',
  color: '#1a1a1a',
  marginBottom: '1rem',
  fontFamily: "'Playfair Display', serif",
  lineHeight: 1.4,
};

const yearsBannerText = {
  fontSize: '1.1rem',
  color: '#555',
  marginBottom: '1.5rem',
  fontFamily: "'Lora', serif",
  lineHeight: 1.6,
};

const ourStorySection = {
  padding: '1rem 0',
  background: '#f8f8f8',
};

const ourStoryContainer = {
  display: 'flex',
  alignItems: 'center',
  gap: '3rem',
  flexWrap: 'wrap',
};

const ourStoryImageWrapper = {
  flex: '1 1 400px',
  overflow: 'hidden',
  borderRadius: '12px',
  boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
};

const ourStoryImage = {
  width: '100%',
  height: 'auto',
  objectFit: 'cover',
};

const ourStoryTextWrapper = {
  flex: '1 1 400px',
  textAlign: 'left',
};

const ourStoryTitle = {
  fontSize: '2.2rem',
  fontWeight: '700',
  color: '#1a1a1a',
  marginBottom: '1rem',
  fontFamily: "'Playfair Display', serif",
};

const ourStoryText = {
  fontSize: '1.1rem',
  color: '#555',
  lineHeight: 1.6,
  fontFamily: "'Lora', serif",
};

const primaryButton = {
  padding: '14px 40px',
  backgroundColor: '#D4AF37',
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
  maxWidth: '140px',
  margin: '0 auto',
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  height: '200px',
};

const mobileProductCard = {
  ...productCard,
  height: 'auto',
  maxWidth: '160%',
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
  background: '#ede7c0ff',
  color: '#000000ff',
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
  margin: '0 0 0.2rem',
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
  margin: '0 0',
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

const container = {
  maxWidth: '1280px',
  margin: '0 auto',
  padding: '0 1rem',
  width: '100%',
  boxSizing: 'border-box',
};

const sectionStyle = {
  padding: '0.5rem 0',
  width: '100%',
  boxSizing: 'border-box',
};

const traditionalBorder = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '30px',
  marginBottom: '1rem',
};

const borderPattern = {
  flex: 1,
  height: '3px',
  background: 'linear-gradient(90deg, transparent, #D4AF37, #c19a2a, #D4AF37, transparent)',
  borderRadius: '2px',
  position: 'relative',
};

const sectionHeader = {
  textAlign: 'center',
  marginBottom: '0',
  padding: '0 20px',
};

const sectionTitle = {
  fontSize: '2.8rem',
  color: '#1a1a1a',
  margin: '0 0 1rem',
  fontWeight: '700',
  fontFamily: "'Playfair Display', serif",
  textTransform: 'uppercase',
  letterSpacing: '1px',
};

const sectionSubtitle = {
  fontSize: '1.3rem',
  color: '#666',
  maxWidth: '650px',
  margin: '0 auto',
  fontWeight: '400',
  fontFamily: "'Lora', serif",
  fontStyle: 'italic',
};

const collectionCard = {
  background: '#fff',
  borderRadius: '16px',
  overflow: 'hidden',
  boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
  transition: 'transform 0.4s ease, box-shadow 0.4s ease',
  display: 'flex',
  flexDirection: 'column',
  height: '280px',
  transition: 'transform 0.4s ease, box-shadow 0.4s ease',
  willChange: 'transform, box-shadow',
};

const imageWrapper = {
  height: '300px',
  overflow: 'hidden',
  position: 'relative',
};

const collectionImage = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'transform 0.5s ease',
};

const cardContent = {
  padding: '1.5rem 1rem',
  textAlign: 'center',
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  background: 'linear-gradient(135deg, #fffaf0 0%, #ffffff 100%)',
};

const cardTitle = {
  fontSize: '1.3rem',
  fontWeight: '600',
  color: '#1a1a1a',
  margin: '0 0 0.2rem',
  fontFamily: "'Lora', serif",
  lineHeight: 1.4,
};

const cardPrice = {
  fontSize: '1.4rem',
  fontWeight: '800',
  color: '#D4AF37',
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

const sectionStyles = {
  'our-collection': {
    card: {
      border: '2px solid #e0d6c9',
      borderRadius: '16px',
      background: 'linear-gradient(135deg, #fffaf0 0%, #ffffff 100%)'
    },
    image: { height: '340px' },
    content: { backgroundColor: 'transparent' },
    hoverStyle: { transform: 'translateY(-8px)', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }
  },
  'new-arrivals': {
    card: {
      boxShadow: '0 8px 25px rgba(212, 175, 55, 0.15)',
      borderRadius: '20px',
      border: '1px solid #f4e4a6'
    },
    image: {
      height: '320px',
      filter: 'brightness(1.05)'
    },
    content: {
      textAlign: 'center',
      background: 'linear-gradient(to bottom, #fff9f0, #ffffff)'
    },
    hoverStyle: { transform: 'translateY(-8px) scale(1.02)', boxShadow: '0 15px 35px rgba(212, 175, 55, 0.25)' }
  },
  'trending': {
    card: {
      transform: 'rotate(-1deg)',
      background: 'linear-gradient(135deg, #f8f5f0 0%, #ffffff 100%)'
    },
    hoverStyle: { transform: 'rotate(0) translateY(-8px) scale(1.05)' },
    image: { height: '320px' },
    content: { fontFamily: "'Playfair Display', serif" }
  },
  'signature': {
    card: {
      border: '3px solid #D4AF37',
      borderRadius: '12px',
      background: 'linear-gradient(135deg, #fffaf0 0%, #ffffff 100%)'
    },
    image: { height: '340px' },
    content: { color: '#5a4a3a', fontWeight: '800' },
    hoverStyle: { transform: 'translateY(-8px)', boxShadow: '0 20px 40px rgba(212, 175, 55, 0.2)' }
  },
  'weaves': {
    card: {
      background: '#f9f7f2',
      textAlign: 'center',
      borderLeft: '4px solid #D4AF37',
      borderRadius: '12px'
    },
    image: { height: '320px' },
    content: {
      fontFamily: "'Cormorant Garamond', serif",
      fontStyle: 'italic',
      background: 'transparent'
    },
    hoverStyle: { transform: 'translateY(-8px)', boxShadow: '0 15px 35px rgba(0,0,0,0.1)' }
  }
};

// Add CSS for hiding scrollbar
const style = document.createElement('style');
style.textContent = `
  .hide-scrollbar::-webkit-scrollbar {
    display: none;
  }
`;
document.head.appendChild(style);

export default Home;