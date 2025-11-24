// src/components/Footer.js
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FiFacebook,
  FiInstagram,
  FiTwitter,
  FiMapPin,
  FiPhone,
  FiMail,
  FiClock,
  FiSend
} from "react-icons/fi";
import QR from "../assets/frame.png";
const Footer = () => {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim() && /\S+@\S+\.\S+/.test(email)) {
      setIsSubscribed(true);
      setEmail("");
      setTimeout(() => setIsSubscribed(false), 3000);
    }
  };

  return (
    <footer style={footerStyle}>
      <div style={footerContainer}>
        {/* About */}
        <div style={footerColumn}>
          <h3 style={footerTitle}>Hari Silk</h3>
          <p style={footerText}>
            Exquisite handwoven silk sarees from the heart of South India. 
            Celebrating tradition, craftsmanship, and timeless elegance since 2010.
          </p>
          <div style={socialIcons}>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" style={socialIcon}><FiFacebook /></a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" style={socialIcon}><FiInstagram /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" style={socialIcon}><FiTwitter /></a>
          </div>
        </div>

        {/* Quick Links */}
        {/* <div style={footerColumn}>
          <h4 style={footerSubtitle}>Quick Links</h4>
          <ul style={linkList}>
            <li><Link to="/" style={footerLink}>Home</Link></li>
            <li><Link to="/collection" style={footerLink}>Sarees</Link></li>
            <li><Link to="/bridal" style={footerLink}>Bridal Collection</Link></li>
            <li><Link to="/new-arrivals" style={footerLink}>New Arrivals</Link></li>
            <li><Link to="/bestsellers" style={footerLink}>Bestsellers</Link></li>
            <li><Link to="/about" style={footerLink}>About Us</Link></li>
            <li><Link to="/contact" style={footerLink}>Contact</Link></li>
          </ul>
        </div> */}


{/* QR Code Section */}
<div style={footerColumn}>
  <h4 style={footerSubtitle}>Find Us</h4>
<p style={footerText}>
    Scan the QR code below to open our shop location directly.
  </p>
  <img
    src={QR} // ✅ use curly braces, not quotes
    alt="Hari Silk Location QR"
    style={{
      width: '150px',
      height: '150px',
      borderRadius: '8px',
      border: '2px solid #F4D03F',
      marginTop: '0.5rem',
      backgroundColor: '#fff',
    }}
  />

  {/* Optional text below QR */}
  {/* <p style={{ fontSize: '0.85rem', color: '#aaa', marginTop: '0.6rem' }}>
    12, Silk Nagar, Kanchipuram, Tamil Nadu 631501
  </p> */}
</div>


        {/* Contact */}
        <div style={footerColumn}>
          <h4 style={footerSubtitle}>Contact Us</h4>
          <div style={contactItem}>
            <FiMapPin style={contactIcon} />
            <span style={contactText}>New.94, Old.49-B,(Pallikkoodathan Street)Mettu Street,<br/> Kanchipuram - 631 501.</span>
          </div>
          <div style={contactItem}>
            <FiPhone style={contactIcon} />
            <span style={contactText}>Phone: STD:044 Shop:27223582 / 27221163</span>
          </div>
          <div style={contactItem}>
            <FiMail style={contactIcon} />
            <span style={contactText}>harisilks@yahhoo.co.in</span>
          </div>
          <div style={contactItem}>
            <FiClock style={contactIcon} />
            <span style={contactText}>Mon–Sun: 10 AM – 8 PM</span>
          </div>
        </div>

        {/* Newsletter */}
        <div style={footerColumn}>
          <h4 style={footerSubtitle}>Join Our Newsletter</h4>
          <p style={footerText}>Get early access to new collections and exclusive offers.</p>
          <form onSubmit={handleSubscribe} style={newsletterForm}>
            <input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={newsletterInput}
              required
            />
            <button type="submit" style={newsletterButton}>
              <FiSend size={16} />
            </button>
          </form>
          {isSubscribed && (
            <p style={{ color: '#27ae60', fontSize: '0.85rem', marginTop: '0.5rem' }}>
              Thank you for subscribing!
            </p>
          )}
        </div>
      </div>

      <div style={bottomBar}>
        <p style={copyright}>
          © {new Date().getFullYear()} Hari Silk Emporium. All rights reserved.
        </p>
        <p style={developer}>
          Designed with elegance • Developed by <a href="https://vivifysoft.in" target="_blank" rel="noreferrer" style={devLink}>VivifySoft</a>
        </p>
      </div>
    </footer>
  );
};

// ===== STYLES =====
const footerStyle = {
  backgroundColor: '#1a1a1a',
  color: '#fff',
  padding: '1rem 0 1.5rem',
  fontFamily: "'Playfair Display', serif",
};

const footerContainer = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '0 2rem',
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '2.5rem',
};

const footerColumn = {
  display: 'flex',
  flexDirection: 'column',
};

const footerTitle = {
  fontSize: '1.8rem',
  fontWeight: '700',
  marginBottom: '1rem',
  color: '#F4D03F',
  fontFamily: "'Playfair Display', serif",
};

const footerSubtitle = {
  fontSize: '1.2rem',
  fontWeight: '600',
  marginBottom: '1rem',
  color: '#F4D03F',
};

const footerText = {
  fontSize: '0.95rem',
  lineHeight: '1.6',
  color: '#ccc',
  marginBottom: '1rem',
};

const socialIcons = { display: 'flex', gap: '1rem', marginTop: '0.8rem' };
const socialIcon = {
  color: '#ccc',
  fontSize: '1.4rem',
  transition: 'color 0.3s',
  textDecoration: 'none',
};
socialIcon[':hover'] = { color: '#F4D03F' };

const linkList = {
  listStyle: 'none',
  padding: 0,
  margin: 0,
};
const footerLink = {
  color: '#ccc',
  textDecoration: 'none',
  fontSize: '0.95rem',
  marginBottom: '0.6rem',
  display: 'block',
  transition: 'color 0.2s',
};
footerLink[':hover'] = { color: '#F4D03F' };

const contactItem = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: '0.8rem',
  marginBottom: '0.8rem',
};
const contactIcon = { color: '#F4D03F', fontSize: '1.2rem', marginTop: '3px' };
const contactText = { color: '#ccc', fontSize: '0.95rem', lineHeight: '1.4' };

const newsletterForm = {
  display: 'flex',
  gap: '0.5rem',
  marginTop: '0.8rem',
};
const newsletterInput = {
  flex: 1,
  padding: '0.6rem',
  borderRadius: '4px',
  border: '1px solid #444',
  backgroundColor: '#2a2a2a',
  color: '#fff',
  fontSize: '0.9rem',
};
const newsletterButton = {
  background: '#F4D03F',
  border: 'none',
  color: '#1a1a1a',
  borderRadius: '4px',
  padding: '0.6rem',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const bottomBar = {
  borderTop: '1px solid #333',
  paddingTop: '1.2rem',
  marginTop: '2rem',
  textAlign: 'center',
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '0 2rem',
  color: '#888',
  fontSize: '0.9rem',
  lineHeight: '1.5',
};

const copyright = { margin: '0 0 0.3rem', fontSize: '0.9rem' };
const developer = { margin: 0, fontSize: '0.85rem' };
const devLink = {
  color: '#F4D03F',
  textDecoration: 'none',
  fontWeight: '500',
};

export default Footer;