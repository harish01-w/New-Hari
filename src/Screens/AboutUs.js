import React, { useState, useEffect } from "react";
import Header from "./HeaderLayouts";
import Footer from "./FooterLayouts";
import aboutimage from "../assets/saree5.webp";
import productimage from "../assets/saree2.jpg";
import happyclient from "../assets/saree3.jfif";
import customer from "../assets/saree4.webp";
import backgroundimg from "../assets/saree1.jpg";

const styles = {
  aboutUsContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    backgroundColor: "#fdf6f0", // Soft cream (like raw silk)
    minHeight: "100vh",
    position: "relative",
    overflow: "hidden",
    fontFamily: "'Playfair Display', serif",
  },

  animatedBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    zIndex: 1,
    pointerEvents: "none",
    backgroundImage: `url(${backgroundimg})`,
    backgroundSize: "cover",
    opacity: 0.08,
  },

  heroSection: {
    width: "100%",
    height: "300px",
    background: "linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(" + backgroundimg + ")",
    backgroundSize: "cover",
    backgroundPosition: "center",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    zIndex: 2,
  },

  heroTitle: {
    color: "#e6c229", // Gold
    fontSize: "3.2rem",
    fontWeight: "600",
    letterSpacing: "2px",
    textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
    textAlign: "center",
    padding: "0 20px",
    fontFamily: "'Great Vibes', cursive",
  },

  aboutUsHeaderContainer: {
    width: "100%",
    maxWidth: "1150px",
    textAlign: "center",
    position: "relative",
    borderRadius: "8px",
    padding: "40px 30px",
    backgroundColor: "rgba(255, 253, 245, 0.85)",
    backdropFilter: "blur(4px)",
    boxShadow: "0 4px 20px rgba(139, 69, 19, 0.1)",
    margin: "30px 20px 0 20px",
    zIndex: 2,
    border: "1px solid #f0e6d2",
  },

  aboutUsContent: {
    display: "flex",
    gap: "50px",
    alignItems: "center",
    maxWidth: "1200px",
    margin: "0 auto",
    width: "100%",
    flexDirection: "row",
  },

  aboutUsText: {
    flex: 1,
    fontSize: "1.2rem",
    lineHeight: "1.9",
    color: "#5a4a42", // Warm brown
    textAlign: "justify",
    padding: "0 20px",
    fontFamily: "'Cormorant Garamond', serif",
  },

  aboutUsLogoContainer: {
    display: "flex",
    justifyContent: "center",
    minWidth: "320px",
  },

  aboutUsLogo: {
    width: "100%",
    maxWidth: "350px",
    height: "auto",
    borderRadius: "4px",
    boxShadow: "0 8px 25px rgba(139, 69, 19, 0.15)",
    border: "2px solid #f0e6d2",
  },

  statisticsCards: {
    display: "flex",
    gap: "25px",
    justifyContent: "center",
    marginTop: "50px",
    marginBottom: "50px",
    width: "100%",
    maxWidth: "1300px",
    padding: "0 20px",
    flexWrap: "wrap",
    zIndex: 2,
    position: "relative",
  },

  statisticsCard: {
    background: "linear-gradient(145deg, #e6c229, #d4af37)", // Gold gradient
    borderRadius: "12px",
    padding: "28px 20px",
    textAlign: "center",
    width: "260px",
    minWidth: "220px",
    transition: "transform 0.4s ease",
    cursor: "default",
    boxShadow: "0 6px 15px rgba(212, 175, 55, 0.3)",
  },

  statisticsIcon: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    margin: "0 auto 18px auto",
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    backdropFilter: "blur(6px)",
    border: "2px solid white",
  },

  statisticsImage: {
    width: "32px",
    height: "32px",
    objectFit: "contain",
    filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))",
  },

  statisticsCardH2: {
    fontSize: "2rem",
    margin: "0",
    color: "#2c1810",
    fontWeight: "700",
    fontFamily: "'Playfair Display', serif",
  },

  statisticsCardP: {
    fontSize: "1.15rem",
    color: "#2c1810",
    margin: "10px 0 0 0",
    fontWeight: "500",
    fontFamily: "'Cormorant Garamond', serif",
  },

  featuresSection: {
    width: "100%",
    maxWidth: "1300px",
    padding: "50px 20px 60px",
    zIndex: 2,
    position: "relative",
  },

  featuresGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "25px",
    marginTop: "30px",
    padding: "0 20px",
  },

  featureCard: {
    backgroundColor: "rgba(255, 253, 245, 0.7)",
    borderRadius: "10px",
    padding: "25px 15px",
    textAlign: "center",
    boxShadow: "0 4px 12px rgba(139, 69, 19, 0.08)",
    transition: "transform 0.3s ease",
    height: "220px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    border: "1px solid #f8f3e9",
  },

  featureIcon: {
    fontSize: "28px",
    margin: "0 auto 15px",
    color: "#d4af37",
  },

  featureTitle: {
    fontSize: "1.25rem",
    fontWeight: "600",
    color: "#5a4a42",
    margin: "0 0 12px 0",
    fontFamily: "'Playfair Display', serif",
  },

  featureDescription: {
    fontSize: "0.95rem",
    lineHeight: "1.5",
    color: "#7a6a5f",
    margin: "0",
    fontFamily: "'Cormorant Garamond', serif",
  },
};

const mobileStyles = `
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }

  @media (max-width: 768px) {
    .hero-section {
      height: 220px !important;
    }
    
    .hero-title {
      font-size: 2.4rem !important;
      font-family: 'Great Vibes', cursive !important;
    }
    
    .about-content {
      flex-direction: column !important;
      gap: 30px !important;
    }
    
    .about-text {
      font-size: 1.1rem !important;
      padding: 0 10px !important;
    }
    
    .about-logo {
      max-width: 280px !important;
    }
    
    .statistics-card {
      width: 100% !important;
      max-width: 280px !important;
    }
    
    .features-grid {
      grid-template-columns: repeat(2, 1fr) !important;
      gap: 20px !important;
    }
  }

  @media (max-width: 480px) {
    .hero-title {
      font-size: 2rem !important;
    }
    
    .about-header-container {
      padding: 25px 15px !important;
      margin: 20px 10px 0 !important;
    }
    
    .about-logo {
      max-width: 240px !important;
    }
    
    .statistics-card h2 {
      font-size: 1.8rem !important;
    }
    
    .features-grid {
      grid-template-columns: 1fr !important;
    }
    
    .feature-card {
      height: auto !important;
      padding: 20px 15px !important;
    }
  }
`;

const Aboutus = () => {
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = mobileStyles;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return (
    <>
      <Header />

      <div style={styles.aboutUsContainer}>
        {/* Subtle silk-texture background */}
        <div style={styles.animatedBackground} />

        {/* Hero Section */}
        <div style={styles.heroSection} className="hero-section">
          <h1 style={styles.heroTitle} className="hero-title">
            The Art of Silk
          </h1>
        </div>

        {/* Brand Story */}
        <div style={styles.aboutUsHeaderContainer} className="about-header-container">
          <div style={styles.aboutUsContent} className="about-content">
            <div style={styles.aboutUsLogoContainer}>
              <img
                src={aboutimage}
                alt="Handwoven Silk Saree"
                style={styles.aboutUsLogo}
                className="about-logo"
              />
            </div>
            <div style={styles.aboutUsText} className="about-text">
              <p>
                For over three decades, <strong>Sri Gokilaa Silks</strong> has been weaving dreams into reality, one exquisite saree at a time. Rooted in the rich textile heritage of Kanchipuram and Varanasi, we blend age-old craftsmanship with contemporary elegance.
              </p>
              <p>
                Every thread in our sarees tells a story — of skilled artisans, golden zari, and timeless tradition. We source the finest mulberry silk and use only natural dyes to create pieces that drape like poetry and shimmer like moonlight.
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div style={styles.statisticsCards}>
          <div style={styles.statisticsCard}>
            <div style={styles.statisticsIcon}>
              <img src={productimage} alt="Sarees" style={styles.statisticsImage} />
            </div>
            <h2 style={styles.statisticsCardH2}>500+</h2>
            <p style={styles.statisticsCardP}>Handcrafted Sarees</p>
          </div>

          <div style={styles.statisticsCard}>
            <div style={styles.statisticsIcon}>
              <img src={happyclient} alt="Brides" style={styles.statisticsImage} />
            </div>
            <h2 style={styles.statisticsCardH2}>10,000+</h2>
            <p style={styles.statisticsCardP}>Brides Adorned</p>
          </div>

          <div style={styles.statisticsCard}>
            <div style={styles.statisticsIcon}>
              <img src={customer} alt="Legacy" style={styles.statisticsImage} />
            </div>
            <h2 style={styles.statisticsCardH2}>35 Years</h2>
            <p style={styles.statisticsCardP}>Of Legacy</p>
          </div>
        </div>

        {/* Features */}
        <div style={styles.featuresSection}>
          <div style={styles.featuresGrid} className="features-grid">
            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>🧵</div>
              <h3 style={styles.featureTitle}>Artisan Crafted</h3>
              <p style={styles.featureDescription}>
                Each saree is handwoven by master weavers with decades of experience.
              </p>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>🌿</div>
              <h3 style={styles.featureTitle}>Eco-Friendly Dyes</h3>
              <p style={styles.featureDescription}>
                We use natural, plant-based dyes that are gentle on skin and the planet.
              </p>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>🕊️</div>
              <h3 style={styles.featureTitle}>Ethical Production</h3>
              <p style={styles.featureDescription}>
                Fair wages, safe conditions, and respect for every artisan in our chain.
              </p>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>🎁</div>
              <h3 style={styles.featureTitle}>Luxury Packaging</h3>
              <p style={styles.featureDescription}>
                Delivered in handcrafted wooden boxes with silk pouches — perfect for gifting.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Aboutus;