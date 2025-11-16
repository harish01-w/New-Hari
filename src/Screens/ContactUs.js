import React, { useState } from "react";
import { FiMapPin, FiPhone, FiMail, FiClock, FiMessageSquare, FiUser, FiPhoneCall, FiNavigation } from "react-icons/fi";
import Header from '../Screens/HeaderLayouts';
import Footer from '../Screens/FooterLayouts';
import axios from "axios";
import API_BASE_URL from "./apiConfig";
import QR from "../assets/frame.png";
import AdminBG1 from "../assets/AdminLogBG1.jpg";

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contactNumber: "",
    whatsappNumber: "",
    message: ""
  });
  const [sameNumber, setSameNumber] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // If sameNumber is checked and contact number changes, update WhatsApp number too
    if (sameNumber && name === 'contactNumber') {
      setFormData(prev => ({
        ...prev,
        whatsappNumber: value
      }));
    }
  };

  // Handle same number checkbox
  const handleSameNumberChange = (e) => {
    const isChecked = e.target.checked;
    setSameNumber(isChecked);
    
    if (isChecked) {
      setFormData(prev => ({
        ...prev,
        whatsappNumber: prev.contactNumber
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        whatsappNumber: ""
      }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name || !formData.email || !formData.contactNumber || !formData.message) {
      showNotification('Please fill in all required fields', 'error');
      return;
    }

    if (!formData.whatsappNumber) {
      showNotification('Please provide WhatsApp number', 'error');
      return;
    }

    try {
      setLoading(true);
      
      const contactData = {
        name: formData.name,
        email: formData.email,
        contactNumber: formData.contactNumber,
        whatsappNumber: formData.whatsappNumber,
        message: formData.message,
        timestamp: new Date().toISOString(),
        companyId: 1
      };

      // Send to your API
      const response = await axios.post(
        `${API_BASE_URL}api/Contact/SubmitContactForm`,
        contactData,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.statusCode === 200 || response.data.success) {
        showNotification('Thank you for your message! We will get back to you soon.', 'success');
        // Reset form
        setFormData({
          name: "",
          email: "",
          contactNumber: "",
          whatsappNumber: "",
          message: ""
        });
        setSameNumber(false);
      } else {
        showNotification('Failed to send message. Please try again.', 'error');
      }

    } catch (error) {
      console.error('Contact form error:', error);
      showNotification('Failed to send message. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type) => {
    setNotification({
      show: true,
      message,
      type
    });
    
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 5000);
  };

  // QR Code component with actual image
  const QRCodeSection = () => (
    <div style={styles.qrSection}>
      <h4 style={styles.sectionTitle}>Find Our Store</h4>
      <p style={styles.qrDescription}>
        Scan the QR code below to open our shop location directly on Google Maps.
      </p>
      <div style={styles.qrContainer}>
        <img
          src={QR}
          alt="Hari Silk Store Location QR Code"
          style={styles.qrImage}
        />
      </div>
      <a 
        href="https://www.google.com/maps/dir//94,+Pallikudathan+St,+beside+Gandhi+Road,+Ennaikaran,+Kanchipuram,+Tamil+Nadu+631501/@12.8273198,79.6238043,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3a52c2f9ffbc5e59:0x9de020014ac65c24!2m2!1d79.7062062!2d12.8273326?entry=ttu"
        target="_blank" 
        rel="noopener noreferrer"
        style={styles.getDirectionsBtn}
      >
        <FiNavigation style={styles.directionIcon} />
        Get Directions
      </a>
    </div>
  );

  return (
    <>
      <Header />
      
      {/* Notification */}
      {notification.show && (
        <div style={{
          ...styles.notification,
          backgroundColor: notification.type === 'success' ? '#4CAF50' : '#f44336'
        }}>
          {notification.message}
        </div>
      )}

      {/* Hero Section with Background Image */}
      <div style={styles.heroSection}>
        <div style={styles.heroOverlay}>
          <div style={styles.heroContent}>
            <h1 style={styles.heroTitle}>Contact Hari Silks</h1>
            <p style={styles.heroSubtitle}>Experience the finest silk collection at our heritage store in Kanchipuram</p>
          </div>
        </div>
      </div>

      <div style={styles.page}>
        <div style={styles.container}>
          {/* Main Content Grid */}
          <div style={styles.mainGrid}>
            {/* Left Side - Store Information */}
            <div style={styles.leftSection}>
              <div style={styles.infoCard}>
                <h3 style={styles.infoTitle}>Store Information</h3>
                
                <div style={styles.contactItem}>
                  <FiMapPin style={styles.contactIcon} />
                  <div style={styles.contactText}>
                    <strong>Address:</strong><br />
                    New.94, Old.49-B,<br />
                    (Pallikkoodathan Street) Mettu Street,<br />
                    Kanchipuram - 631 501
                  </div>
                </div>

                <div style={styles.contactItem}>
                  <FiPhoneCall style={styles.contactIcon} />
                  <div style={styles.contactText}>
                    <strong>Phone:</strong><br />
                    STD: 044<br />
                    Shop: 27223582 / 27221163
                  </div>
                </div>

                <div style={styles.contactItem}>
                  <FiMail style={styles.contactIcon} />
                  <div style={styles.contactText}>
                    <strong>Email:</strong><br />
                    harisilks@yahoo.co.in
                  </div>
                </div>

                <div style={styles.contactItem}>
                  <FiClock style={styles.contactIcon} />
                  <div style={styles.contactText}>
                    <strong>Business Hours:</strong><br />
                    Monday – Sunday: 10 AM – 8 PM
                  </div>
                </div>
              </div>
            </div>

            {/* Center - Contact Form */}
            <div style={styles.centerSection}>
              <div style={styles.formSection}>
                <h2 style={styles.formTitle}>Send us a Message</h2>
                <form onSubmit={handleSubmit} style={styles.form}>
                  <div style={styles.formRow}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>
                        <FiUser style={styles.inputIcon} />
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        style={styles.input}
                        placeholder="Enter your full name"
                        required
                      />
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.label}>
                        <FiMail style={styles.inputIcon} />
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        style={styles.input}
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                  </div>

                  <div style={styles.formRow}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>
                        <FiPhone style={styles.inputIcon} />
                        Contact Number *
                      </label>
                      <input
                        type="tel"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleInputChange}
                        style={styles.input}
                        placeholder="Enter your contact number"
                        required
                      />
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.label}>
                        <FiMessageSquare style={styles.inputIcon} />
                        WhatsApp Number *
                      </label>
                      <input
                        type="tel"
                        name="whatsappNumber"
                        value={formData.whatsappNumber}
                        onChange={handleInputChange}
                        style={styles.input}
                        placeholder="Enter your WhatsApp number"
                        disabled={sameNumber}
                        required
                      />
                    </div>
                  </div>

                  <div style={styles.checkboxContainer}>
                    <input
                      type="checkbox"
                      id="sameNumber"
                      checked={sameNumber}
                      onChange={handleSameNumberChange}
                      style={styles.checkbox}
                    />
                    <label htmlFor="sameNumber" style={styles.checkboxLabel}>
                      Same as contact number
                    </label>
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      <FiMessageSquare style={styles.inputIcon} />
                      Your Message *
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      style={styles.textarea}
                      placeholder="Tell us how we can help you..."
                      rows="3"
                      required
                    />
                  </div>

                  <button 
                    type="submit" 
                    style={{
                      ...styles.submitButton,
                      opacity: loading ? 0.7 : 1,
                      cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                    disabled={loading}
                  >
                    {loading ? 'SENDING...' : 'SEND MESSAGE'}
                  </button>
                </form>
              </div>
            </div>

            {/* Right Side - QR Code */}
            <div style={styles.rightSection}>
              <QRCodeSection />
            </div>
          </div>

          {/* Map Section - Full Width Below */}
          <div style={styles.mapSection}>
            <h2 style={styles.visitStoreTitle}>Visit Our Store</h2>
            <p style={styles.visitStoreSubtitle}>Walk into a world of heritage, silk, and style</p>
            
            <div style={styles.compactMapContainer}>
              <a 
                href="https://www.google.com/maps/dir//94,+Pallikudathan+St,+beside+Gandhi+Road,+Ennaikaran,+Kanchipuram,+Tamil+Nadu+631501/@12.8273198,79.6238043,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3a52c2f9ffbc5e59:0x9de020014ac65c24!2m2!1d79.7062062!2d12.8273326?entry=ttu"
                target="_blank" 
                rel="noopener noreferrer"
                style={styles.compactMapLink}
              >
                <div style={styles.compactMapWrapper}>
                  <iframe
                    title="Hari Silk Location"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3899.730501285772!2d79.7062062!3d12.8273326!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52c2f9ffbc5e59%3A0x9de020014ac65c24!2s94%2C%20Pallikudathan%20St%2C%20beside%20Gandhi%20Road%2C%20Ennaikaran%2C%20Kanchipuram%2C%20Tamil%20Nadu%20631501!5e0!3m2!1sen!2sin!4v1731343063431!5m2!1sen!2sin"
                    style={styles.compactMapIframe}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
              </a>
            </div>

            <div style={styles.mapActions}>
              <a 
                href="https://www.google.com/maps/dir//94,+Pallikudathan+St,+beside+Gandhi+Road,+Ennaikaran,+Kanchipuram,+Tamil+Nadu+631501/@12.8273198,79.6238043,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3a52c2f9ffbc5e59:0x9de020014ac65c24!2m2!1d79.7062062!2d12.8273326?entry=ttu"
                target="_blank" 
                rel="noopener noreferrer"
                style={styles.directionsButton}
              >
                <FiNavigation style={styles.buttonIcon} />
                Get Directions on Google Maps
              </a>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

// Styles
const styles = {
  page: {
    fontFamily: "'Playfair Display', serif",
    backgroundColor: "#fdfaf5",
    minHeight: "80vh",
  },

  // Hero Section with Background Image
  heroSection: {
    backgroundImage: `url(${AdminBG1})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    height: '250px',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroContent: {
    textAlign: 'center',
    color: 'white',
    zIndex: 2,
    maxWidth: '600px',
    padding: '0 10px',
  },

  heroTitle: {
    fontSize: '36px',
    fontWeight: '700',
    marginBottom: '10px',
    textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
  },

  heroSubtitle: {
    fontSize: '16px',
    fontWeight: '300',
    opacity: 0.9,
    lineHeight: '1.5',
  },

  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "40px 20px",
  },

  notification: {
    position: 'fixed',
    top: '80px',
    right: '20px',
    color: 'white',
    padding: '12px 20px',
    borderRadius: '6px',
    zIndex: 10000,
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    fontFamily: 'Arial, sans-serif',
    fontWeight: '500',
    fontSize: '14px',
  },

  // Main Grid Layout
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.5fr 1fr',
    gap: '20px',
    marginBottom: '40px',
    alignItems: 'start',
  },

  leftSection: {
    display: 'flex',
    flexDirection: 'column',
  },

  centerSection: {
    display: 'flex',
    justifyContent: 'center',
  },

  rightSection: {
    display: 'flex',
    flexDirection: 'column',
  },

  // Form Section - Centered and Compact
  formSection: {
    backgroundColor: '#fff',
    padding: '25px',
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
    border: '1px solid #f0f0f0',
    width: '100%',
    maxWidth: '500px',
    minHeight: '450px',
  },

  formTitle: {
    fontSize: '22px',
    fontWeight: '600',
    color: '#222',
    marginBottom: '20px',
    textAlign: 'center',
    borderBottom: '2px solid #D4AF37',
    paddingBottom: '12px',
  },

  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },

  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },

  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },

  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#333',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },

  inputIcon: {
    color: '#D4AF37',
    fontSize: '14px',
  },

  input: {
    padding: '10px 12px',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '14px',
    fontFamily: "'Playfair Display', serif",
    transition: 'all 0.3s ease',
    outline: 'none',
    '&:focus': {
      borderColor: '#D4AF37',
      boxShadow: '0 0 0 2px rgba(212, 175, 55, 0.1)',
    },
    '&:disabled': {
      backgroundColor: '#f8f8f8',
      color: '#999',
      cursor: 'not-allowed',
    }
  },

  textarea: {
    padding: '10px 12px',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '14px',
    fontFamily: "'Playfair Display', serif",
    transition: 'all 0.3s ease',
    outline: 'none',
    resize: 'vertical',
    minHeight: '80px',
    '&:focus': {
      borderColor: '#D4AF37',
      boxShadow: '0 0 0 2px rgba(212, 175, 55, 0.1)',
    }
  },

  checkboxContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '5px 0',
  },

  checkbox: {
    width: '14px',
    height: '14px',
    accentColor: '#D4AF37',
    cursor: 'pointer',
  },

  checkboxLabel: {
    fontSize: '12px',
    color: '#666',
    cursor: 'pointer',
    fontWeight: '500',
  },

  submitButton: {
    padding: '12px 24px',
    backgroundColor: '#D4AF37',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontFamily: "'Playfair Display', serif",
    marginTop: '5px',
    '&:hover': {
      backgroundColor: '#c19b2e',
      transform: 'translateY(-1px)',
      boxShadow: '0 3px 8px rgba(212, 175, 55, 0.3)',
    }
  },

  // Store Information Card
  infoCard: {
    backgroundColor: '#fff',
    padding: '25px',
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
    border: '1px solid #f0f0f0',
    height: 'fit-content',
  },

  infoTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#222',
    marginBottom: '20px',
    textAlign: 'center',
    borderBottom: '2px solid #D4AF37',
    paddingBottom: '10px',
  },

  contactItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '18px',
    paddingBottom: '18px',
    borderBottom: '1px solid #f0f0f0',
    '&:last-child': {
      marginBottom: '0',
      paddingBottom: '0',
      borderBottom: 'none',
    }
  },

  contactIcon: {
    color: '#D4AF37',
    fontSize: '16px',
    marginTop: '2px',
    flexShrink: 0,
  },

  contactText: {
    fontSize: '13px',
    color: '#555',
    lineHeight: '1.4',
  },

  // QR Code Section
  qrSection: {
    backgroundColor: '#fff',
    padding: '25px',
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
    border: '1px solid #f0f0f0',
    textAlign: 'center',
    height: 'fit-content',
  },

  sectionTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#222',
    marginBottom: '12px',
  },

  qrDescription: {
    fontSize: '13px',
    color: '#666',
    marginBottom: '18px',
    lineHeight: '1.4',
  },

  qrContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '15px',
  },

  qrImage: {
    width: '140px',
    height: '140px',
    borderRadius: '10px',
    border: '2px solid #D4AF37',
    boxShadow: '0 3px 12px rgba(0,0,0,0.1)',
  },

  getDirectionsBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 16px',
    backgroundColor: '#D4AF37',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '6px',
    fontWeight: '600',
    fontSize: '12px',
    transition: 'all 0.3s ease',
    '&:hover': {
      backgroundColor: '#c19b2e',
      transform: 'translateY(-1px)',
    }
  },

  directionIcon: {
    fontSize: '12px',
  },

  // Map Section Styles
  mapSection: {
    backgroundColor: '#fff',
    padding: '30px',
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
    border: '1px solid #f0f0f0',
    textAlign: 'center',
  },

  visitStoreTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#222',
    marginBottom: '8px',
  },

  visitStoreSubtitle: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '25px',
    fontStyle: 'italic',
  },

  compactMapContainer: {
    borderRadius: '10px',
    overflow: 'hidden',
    boxShadow: '0 6px 20px rgba(0,0,0,0.12)',
    marginBottom: '20px',
    transition: 'transform 0.3s ease',
    '&:hover': {
      transform: 'translateY(-3px)',
    }
  },

  compactMapLink: {
    textDecoration: 'none',
    display: 'block',
  },

  compactMapWrapper: {
    width: '100%',
    height: '300px',
    position: 'relative',
  },

  compactMapIframe: {
    width: '100%',
    height: '100%',
    border: 'none',
  },

  mapActions: {
    display: 'flex',
    justifyContent: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },

  directionsButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px',
    backgroundColor: '#D4AF37',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '6px',
    fontWeight: '600',
    fontSize: '13px',
    transition: 'all 0.3s ease',
    '&:hover': {
      backgroundColor: '#c19b2e',
      transform: 'translateY(-2px)',
      boxShadow: '0 3px 8px rgba(212, 175, 55, 0.3)',
    }
  },

  buttonIcon: {
    fontSize: '14px',
  },

  // Responsive Design
  '@media (max-width: 768px)': {
    mainGrid: {
      gridTemplateColumns: '1fr',
      gap: '20px',
    },
    
    formRow: {
      gridTemplateColumns: '1fr',
      gap: '12px',
    },

    compactMapWrapper: {
      height: '250px',
    },

    formSection: {
      padding: '20px',
      minHeight: 'auto',
    },

    heroSection: {
      height: '200px',
    },

    heroTitle: {
      fontSize: '28px',
    },
    
    heroSubtitle: {
      fontSize: '14px',
    },
  }
};

export default ContactUs;