import React, { useState, useEffect } from "react";
import { FiMapPin, FiPhone, FiMail, FiClock, FiMessageSquare, FiUser, FiPhoneCall, FiNavigation, FiCheck } from "react-icons/fi";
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
  const [modal, setModal] = useState({ show: false, message: '', type: '' }); // 👈 Modal state
  const [contactError, setContactError] = useState('');
  // Detect mobile view (< 768px)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Validate contact number if it's the contactNumber field
    if (name === 'contactNumber') {
      const trimmedValue = value.trim();
      if (trimmedValue && trimmedValue.length !== 10) {
        setContactError('Number must be exactly 10 digits.');
      } else {
        setContactError('');
      }
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (sameNumber && name === 'contactNumber') {
      setFormData(prev => ({ ...prev, whatsappNumber: value }));
    }
  };

  const handleSameNumberChange = (e) => {
    const isChecked = e.target.checked;
    setSameNumber(isChecked);
    if (isChecked) {
      setFormData(prev => ({ ...prev, whatsappNumber: prev.contactNumber }));
    } else {
      setFormData(prev => ({ ...prev, whatsappNumber: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check for contact number error first
    if (contactError) {
      showNotification('Please fix the contact number error.', 'error');
      return;
    }

    if (!formData.name?.trim() || !formData.email?.trim() || !formData.contactNumber?.trim() || !formData.message?.trim()) {
      showNotification('Please fill in all required fields', 'error');
      return;
    }
    if (!formData.whatsappNumber?.trim()) {
      showNotification('Please provide WhatsApp number', 'error');
      return;
    }

    try {
      setLoading(true);
      const contactData = {
        FullName: formData.name.trim(),
        Email: formData.email.trim(),
        ContactNumber: formData.contactNumber.trim(),
        WhatsAppNumber: formData.whatsappNumber.trim(),
        Message: formData.message.trim(),
        CompanyId: "1"
      };

      const response = await axios.post(
        `${API_BASE_URL}api/Category/SendContactEmail`,
        new URLSearchParams(contactData),
        {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        }
      );

      if (response.data.statusCode === 200) {
        showNotification("Your message sent successfully!", 'success');
        setFormData({ name: "", email: "", contactNumber: "", whatsappNumber: "", message: "" });
        setSameNumber(false);
      } else {
        showNotification(response.data.statusDesc || 'Failed to send message.', 'error');
      }

    } catch (error) {
      console.error('Error:', error);
      const msg = error.response?.data?.statusDesc ||
        error.response?.data?.StatusDesc ||
        error.message ||
        'Failed to send message. Please try again.';
      showNotification(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Show modal popup instead of notification bar
  const showNotification = (message, type) => {
    setModal({ show: true, message, type });
    setTimeout(() => setModal({ show: false, message: '', type: '' }), 3000); // Auto-close after 3 seconds
  };

  // Modal Popup Component (Inline for simplicity)
  const ModalPopup = () => {
    if (!modal.show) return null;

    return (

      <div style={styles.modalOverlay}>
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            {/* Success Icon for success modals */}
            {modal.type === "success" && (
              <div style={styles.successIcon}>
                <FiCheck size={25} />
              </div>
            )}

            {/* Warning/Error Icon for other modals */}
            {modal.type !== "success" && (
              <div style={modal.type === "warning" ? styles.warningIcon : styles.errorIcon}>
                {modal.type === "warning" ? "⚠️" : "❌"}
              </div>
            )}

            <h3 style={styles.modalTitle}>{modal.title}</h3>
            <p style={styles.modalMessage}>{modal.message}</p>
            {/* Remove the OK button since modal auto-closes */}
          </div>
        </div>
      </div>

    );
  };

  const QRCodeSection = () => (
    <div style={styles.qrSection}>
      <h4 style={styles.sectionTitle}>Find Our Store</h4>
      <p style={styles.qrDescription}>
        Scan the QR code below to open our shop location directly on Google Maps.
      </p>
      <div style={styles.qrContainer}>
        <img src={QR} alt="Store QR" style={styles.qrImage} />
      </div>
      <a
        href="https://www.google.com/maps/dir//94  ,+Pallikudathan+St,+beside+Gandhi+Road,+Ennaikaran,+Kanchipuram,+Tamil+Nadu+631501/@12.8273198,79.6238043,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3a52c2f9ffbc5e59:0x9de020014ac65c24!2m2!1d79.7062062!2d12.8273326?entry=ttu"
        target="_blank"
        rel="noopener noreferrer"
        style={styles.getDirectionsBtn}
      >
        <FiNavigation style={styles.directionIcon} /> Get Directions
      </a>
    </div>
  );

  // Responsive grid columns
  const mainGridColumns = isMobile ? '1fr' : '1fr 1.5fr 1fr';
  const formRowColumns = isMobile ? '1fr' : '1fr 1fr';

  return (
    <>
      <Header />

      {/* Modal Popup */}
      <ModalPopup />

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
          {/* Main Grid: On mobile → single column */}
          <div style={{ ...styles.mainGrid, gridTemplateColumns: mainGridColumns }}>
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

            <div style={styles.centerSection}>
              <div style={styles.formSection}>
                <h2 style={styles.formTitle}>Send us a Message</h2>
                <form onSubmit={handleSubmit} style={styles.form}>
                  {/* Name & Email */}
                  <div style={{ display: 'grid', gridTemplateColumns: formRowColumns, gap: '12px' }}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>
                        <FiUser style={styles.inputIcon} /> Full Name *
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
                        <FiMail style={styles.inputIcon} /> Email Address *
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

                  {/* Contact & WhatsApp */}
                  <div style={{ display: 'grid', gridTemplateColumns: formRowColumns, gap: '12px' }}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>
                        <FiPhone style={styles.inputIcon} /> Contact Number *
                      </label>
                      <input
                        type="tel"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleInputChange}
                        style={{
                          ...styles.input,
                          borderColor: contactError ? '#F44336' : '#e0e0e0'
                        }}
                        placeholder="Enter your contact number"
                        required
                      />
                      {contactError && (
                        <span style={styles.errorMessage}>{contactError}</span>
                      )}
                    </div>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>
                        <FiMessageSquare style={styles.inputIcon} /> WhatsApp Number *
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
                      <FiMessageSquare style={styles.inputIcon} /> Your Message *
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

            <div style={styles.rightSection}>
              <QRCodeSection />
            </div>
          </div>

          {/* Map Section (always full-width) */}
          <div style={styles.mapSection}>
            <h2 style={styles.visitStoreTitle}>Visit Our Store</h2>
            <p style={styles.visitStoreSubtitle}>Walk into a world of heritage, silk, and style</p>
            <div style={styles.compactMapContainer}>
              <a
                href="https://www.google.com/maps/dir//94  ,+Pallikudathan+St,+beside+Gandhi+Road,+Ennaikaran,+Kanchipuram,+Tamil+Nadu+631501/@12.8273198,79.6238043,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3a52c2f9ffbc5e59:0x9de020014ac65c24!2m2!1d79.7062062!2d12.8273326?entry=ttu"
                target="_blank"
                rel="noopener noreferrer"
                style={styles.compactMapLink}
              >
                <div style={styles.compactMapWrapper}>
                  <iframe
                    title="Hari Silk Location"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3890.353342531327!2d79.70428994511097!3d12.820412808061482!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52c2f9ffbc5e59%3A0x9de020014ac65c24!2sHari%20Silks!5e0!3m2!1sen!2sin!4v1740203000000!5m2!1sen!2sin"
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
                href="https://www.google.com/maps/dir//94  ,+Pallikudathan+St,+beside+Gandhi+Road,+Ennaikaran,+Kanchipuram,+Tamil+Nadu+631501/@12.8273198,79.6238043,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3a52c2f9ffbc5e59:0x9de020014ac65c24!2m2!1d79.7062062!2d12.8273326?entry=ttu"
                target="_blank"
                rel="noopener noreferrer"
                style={styles.directionsButton}
              >
                <FiNavigation style={styles.buttonIcon} /> Get Directions on Google Maps
              </a>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

// Styles (no hardcoded grid columns for responsive parts)
const styles = {
  page: {
    fontFamily: "'Playfair Display', serif",
    backgroundColor: "#fdfaf5",
    minHeight: "80vh",
  },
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
    top: 0, left: 0, right: 0, bottom: 0,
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
  mainGrid: {
    display: 'grid',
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
  errorMessage: {
    fontSize: '12px',
    color: '#F44336',
    marginTop: '4px',
    textAlign: 'left',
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
  },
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
  qrSection: {
    backgroundColor: '#fff',
    padding: '25px',
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
    border: '1px solid #f0f0f0',
    textAlign: 'center',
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
  },
  directionIcon: {
    fontSize: '12px',
  },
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
  },
  buttonIcon: {
    fontSize: '14px',
  },

  // Modal Styles
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backdropFilter: "blur(2px)"
  },
  modal: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    textAlign: "center",
    boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
    maxWidth: "320px",
    width: "85%",
    animation: "fadeIn 0.3s ease-out",
    overflow: "hidden"
  },
  modalContent: {
    padding: "25px 20px",
  },
  successIcon: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: "#4CAF50",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 15px",
    color: "white",
  },
  warningIcon: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    backgroundColor: "#FF9800",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 15px",
    fontSize: "24px",
  },
  errorIcon: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    backgroundColor: "#F44336",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 15px",
    fontSize: "24px",
  },
  modalTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#2c2c2c",
    margin: "0 0 12px",
    lineHeight: "1.3"
  },
  modalMessage: {
    fontSize: "14px",
    color: "#555",
    marginBottom: "20px",
    lineHeight: "1.4"
  }
};

export default ContactUs;