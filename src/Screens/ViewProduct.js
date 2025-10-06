import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from '../Screens/HeaderLayouts';
import Footer from '../Screens/FooterLayouts';

// Mock product data — replace with real API
const mockProducts = [
  {
    id: 1,
    name: "Jade Green Kanchipuram Silk Saree",
    code: "D0187318",
    price: 28980,
    description: "This Jade Green Kanchipuram Silk Saree has zari buttas all over the body, and it's paired with a matching zari border.",
    images: [
      "https://via.placeholder.com/600/228b22/ffffff?text=Jade+Green+Saree",
      "https://via.placeholder.com/150/228b22/ffffff?text=Front",
      "https://via.placeholder.com/150/228b22/ffffff?text=Back",
      "https://via.placeholder.com/150/228b22/ffffff?text=Border",
      "https://via.placeholder.com/150/228b22/ffffff?text=Pallu",
    ],
    related: [
      {
        id: 2,
        name: "Blue Kanchipuram Silk Saree",
        price: 21350,
        image: "https://via.placeholder.com/250/4169e1/ffffff?text=Blue+Saree"
      },
      {
        id: 3,
        name: "Black Kanchipuram Silk Saree",
        price: 39630,
        image: "https://via.placeholder.com/250/000000/ffffff?text=Black+Saree"
      },
      {
        id: 4,
        name: "Maroon Kanchipuram Silk Saree",
        price: 25580,
        image: "https://via.placeholder.com/250/800000/ffffff?text=Maroon+Saree"
      },
      {
        id: 5,
        name: "Rose Gold Kanchipuram Silk Saree",
        price: 39160,
        image: "https://via.placeholder.com/250/bc8f8f/ffffff?text=Rose+Gold"
      },
    ]
  },
  // Add more products if needed
];

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const product = mockProducts.find(p => p.id === parseInt(id)) || mockProducts[0];

  const [selectedImage, setSelectedImage] = useState(product.images[0]);
  const [openSection, setOpenSection] = useState(null);

  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  const addToCart = () => {
    alert(`Added ${product.name} to cart!`);
    // In real app: dispatch(addToCart(product))
  };

  const addToWishlist = () => {
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    if (!wishlist.some(item => item.id === product.id)) {
      localStorage.setItem('wishlist', JSON.stringify([...wishlist, product]));
      alert('Added to Wishlist!');
    } else {
      alert('Already in Wishlist!');
    }
  };

  return (
    <>
      <Header />

      <div style={styles.page}>
        <div style={styles.container}>
          {/* Breadcrumb */}
          <div style={styles.breadcrumb}>
            <span onClick={() => navigate("/")} style={styles.breadcrumbLink}>Home</span>
            <span style={styles.breadcrumbSeparator}> / </span>
            <span onClick={() => navigate("/kanchipuram-silk")} style={styles.breadcrumbLink}>View All Kanchipuram</span>
            <span style={styles.breadcrumbSeparator}> / </span>
            <span style={styles.breadcrumbCurrent}>{product.name}</span>
          </div>

          {/* Main Product Section */}
          <div style={styles.productLayout}>
            {/* Left: Images */}
            <div style={styles.imageSection}>
              <img
                src={selectedImage}
                alt={product.name}
                style={styles.mainImage}
              />
              <div style={styles.thumbnailGrid}>
                {product.images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`Thumbnail ${i + 1}`}
                    style={{
                      ...styles.thumbnail,
                      border: selectedImage === img ? '2px solid #D4AF37' : '2px solid transparent'
                    }}
                    onClick={() => setSelectedImage(img)}
                  />
                ))}
              </div>
            </div>

            {/* Right: Info */}
            <div style={styles.infoSection}>
              <h1 style={styles.productTitle}>{product.name}</h1>
              <p style={styles.productCode}>{product.code}</p>
              <p style={styles.productPrice}>₹{product.price.toLocaleString()}</p>
              <p style={styles.description}>{product.description}</p>

              {/* Buttons */}
              <div style={styles.buttonGroup}>
                <button style={styles.buyNowBtn}>BUY NOW</button>
                <button onClick={addToCart} style={styles.addToCartBtn}>ADD TO CART</button>
              </div>

              {/* Customize */}
              <div style={styles.customizeSection}>
                <button style={styles.customizeBtn}>CUSTOMIZE YOUR SAREE</button>
              </div>

              {/* Wishlist */}
              <div style={styles.wishlistSection}>
                <button onClick={addToWishlist} style={styles.wishlistBtn}>
                  ❤️ ADD TO WISHLIST
                </button>
              </div>

              {/* Accordion Sections */}
              <div style={styles.accordionSection}>
                <div
                  onClick={() => toggleSection('details')}
                  style={styles.accordionHeader}
                >
                  <span>DETAILS AND CARE</span>
                  <span>{openSection === 'details' ? '−' : '+'}</span>
                </div>
                {openSection === 'details' && (
                  <div style={styles.accordionContent}>
                    <p>• Handwoven silk with gold zari work.</p>
                    <p>• Dry clean only.</p>
                    <p>• Avoid direct sunlight for long periods.</p>
                  </div>
                )}

                <div
                  onClick={() => toggleSection('shipping')}
                  style={styles.accordionHeader}
                >
                  <span>SHIPPING AND RETURNS</span>
                  <span>{openSection === 'shipping' ? '−' : '+'}</span>
                </div>
                {openSection === 'shipping' && (
                  <div style={styles.accordionContent}>
                    <p>• Free shipping on orders above ₹5000.</p>
                    <p>• Returns accepted within 7 days.</p>
                    <p>• Contact support for exchanges.</p>
                  </div>
                )}

                <div
                  onClick={() => toggleSection('disclaimer')}
                  style={styles.accordionHeader}
                >
                  <span>DISCLAIMER</span>
                  <span>{openSection === 'disclaimer' ? '−' : '+'}</span>
                </div>
                {openSection === 'disclaimer' && (
                  <div style={styles.accordionContent}>
                    <p>Colors may vary slightly due to screen settings.</p>
                    <p>Actual product may have minor variations from image.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Related Products */}
          <div style={styles.relatedSection}>
            <h2 style={styles.relatedTitle}>Related Products</h2>
            <div style={styles.relatedGrid}>
              {product.related.map((item) => (
                <div key={item.id} style={styles.relatedCard}>
                  <img
                    src={item.image}
                    alt={item.name}
                    style={styles.relatedImage}
                  />
                  <h3 style={styles.relatedName}>{item.name.substring(0, 20)}...</h3>
                  <p style={styles.relatedPrice}>₹{item.price.toLocaleString()}</p>
                  <button style={styles.relatedBuyBtn}>BUY NOW</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

// ✅ ELEGANT STYLES (Gold & Serif Theme)
const styles = {
  page: {
    fontFamily: "'Playfair Display', serif",
    backgroundColor: "#fdfaf5",
    minHeight: "100vh",
    padding: "20px 0",
  },

  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 20px",
  },

  breadcrumb: {
    fontSize: "13px",
    color: "#888",
    marginBottom: "20px",
  },

  breadcrumbLink: {
    color: "#333",
    textDecoration: "none",
    cursor: "pointer",
  },

  breadcrumbSeparator: {
    color: "#aaa",
    margin: "0 6px",
  },

  breadcrumbCurrent: {
    color: "#D4AF37",
    fontWeight: "600",
  },

  productLayout: {
    display: "flex",
    gap: "40px",
    flexWrap: "wrap",
    marginBottom: "50px",
  },

  imageSection: {
    flex: "1",
    minWidth: "300px",
  },

  mainImage: {
    width: "100%",
    height: "auto",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    marginBottom: "16px",
  },

  thumbnailGrid: {
    display: "flex",
    gap: "10px",
  },

  thumbnail: {
    width: "80px",
    height: "80px",
    objectFit: "cover",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "border 0.2s",
  },

  infoSection: {
    flex: "1",
    minWidth: "300px",
  },

  productTitle: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#222",
    margin: "0 0 8px",
  },

  productCode: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "12px",
  },

  productPrice: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#D4AF37",
    margin: "0 0 20px",
  },

  description: {
    fontSize: "15px",
    color: "#555",
    lineHeight: "1.6",
    marginBottom: "20px",
  },

  buttonGroup: {
    display: "flex",
    gap: "12px",
    marginBottom: "20px",
  },

  buyNowBtn: {
    padding: "12px 24px",
    backgroundColor: "#D4AF37",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
  },

  addToCartBtn: {
    padding: "12px 24px",
    backgroundColor: "transparent",
    color: "#D4AF37",
    border: "1px solid #D4AF37",
    borderRadius: "6px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
  },

  customizeSection: {
    marginBottom: "20px",
  },

  customizeBtn: {
    padding: "12px 24px",
    backgroundColor: "transparent",
    color: "#D4AF37",
    border: "1px solid #D4AF37",
    borderRadius: "6px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
  },

  wishlistSection: {
    marginBottom: "20px",
  },

  wishlistBtn: {
    background: "none",
    border: "none",
    fontSize: "15px",
    color: "#D4AF37",
    cursor: "pointer",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },

  accordionSection: {
    marginTop: "20px",
  },

  accordionHeader: {
    display: "flex",
    justifyContent: "space-between",
    padding: "12px 0",
    borderBottom: "1px solid #eee",
    fontSize: "15px",
    color: "#333",
    cursor: "pointer",
    fontWeight: "600",
  },

  accordionContent: {
    padding: "12px 0 20px",
    fontSize: "14px",
    color: "#666",
    lineHeight: "1.6",
  },

  relatedSection: {
    marginTop: "50px",
  },

  relatedTitle: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#222",
    marginBottom: "20px",
    textAlign: "center",
  },

  relatedGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "20px",
  },

  relatedCard: {
    backgroundColor: "#fff",
    borderRadius: "8px",
    overflow: "hidden",
    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
    textAlign: "center",
    padding: "16px",
  },

  relatedImage: {
    width: "100%",
    height: "200px",
    objectFit: "cover",
    marginBottom: "12px",
    borderRadius: "6px",
  },

  relatedName: {
    fontSize: "14px",
    color: "#333",
    fontWeight: "600",
    margin: "0 0 8px",
    lineHeight: "1.4",
    minHeight: "40px",
  },

  relatedPrice: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#D4AF37",
    margin: "0 0 12px",
  },

  relatedBuyBtn: {
    padding: "8px 16px",
    backgroundColor: "#D4AF37",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
  },
};

export default ProductDetail;