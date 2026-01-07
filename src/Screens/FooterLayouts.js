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
  FiSend,
  FiMessageCircle
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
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

  // WhatsApp click handlers
  const handleWhatsApp1 = () => {
    window.open(`https://wa.me/919443223582`, '_blank');
  };

  const handleWhatsApp2 = () => {
    window.open(`https://wa.me/919487526953`, '_blank');
  };

  const handleEmailClick = () => {
    window.location.href = "mailto:info@harisilks.com";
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
            <a href="https://facebook.com" target="_blank" rel="noreferrer" style={socialIcon}>
              <FiFacebook />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" style={socialIcon}>
              <FiInstagram />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" style={socialIcon}>
              <FiTwitter />
            </a>
          </div>
        </div>

        {/* QR Code Section */}
        <div style={footerColumn}>
          <h4 style={footerSubtitle}>Find Us</h4>
          <p style={footerText}>
            Scan the QR code below to open our shop location directly.
          </p>
          <img
            src={QR}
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
        </div>

        {/* Contact Information */}
        <div style={footerColumn}>
          <h4 style={footerSubtitle}>Contact Us</h4>
          
          {/* Address */}
          <div style={contactItem}>
            <FiMapPin style={contactIcon} />
            <span style={contactText}>
              New.94, Old.49-B,(Pallikkoodathan Street)Mettu Street,
              <br/> Kanchipuram - 631 501.
            </span>
          </div>
          
          {/* Landline Phone */}
          <div style={contactItem}>
            <FiPhone style={contactIcon} />
            <span style={contactText}>
              Shop: 044-27223582 / 27221163
            </span>
          </div>
          
          {/* WhatsApp Numbers */}
          <div style={contactItem}>
            <FaWhatsapp style={{...contactIcon, color: '#f1fd0eff'}} />
            <div style={whatsappContainer}>
              <div style={whatsappNumber} onClick={handleWhatsApp1}>
                <span style={whatsappText}>+91 94432 23582 / +91 94875 26953</span>
                {/* <span style={whatsappLabel}>(Click to chat)</span> */}
              </div>
              {/* <div style={whatsappNumber} onClick={handleWhatsApp2}>
                <span style={whatsappText}></span>
                <span style={whatsappLabel}>(Click to chat)</span>
              </div> */}
            </div>
          </div>
          
          {/* Email Addresses */}
          <div style={contactItem}>
            <FiMail style={contactIcon} />
            <div style={emailContainer}>
              {/* <div style={emailAddress}>
                <span style={contactText}>harisilks@yahoo.co.in</span>
              </div> */}
              <div style={emailAddress} onClick={handleEmailClick}>
                <span style={{...contactText, cursor: 'pointer', textDecoration: 'underline'}}>
                  info@harisilks.com
                </span>
                {/* <span style={emailLabel}>(Click to email)</span> */}
              </div>
            </div>
          </div>
          
          {/* Business Hours */}
          <div style={contactItem}>
            <FiClock style={contactIcon} />
            <span style={contactText}>Mon–Sun: 10 AM – 8 PM</span>
          </div>
        </div>

        {/* Newsletter */}
        <div style={footerColumn}>
          <h4 style={footerSubtitle}>Join Our Newsletter</h4>
          <p style={footerText}>
            Get early access to new collections and exclusive offers.
          </p>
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
            <p style={successMessage}>
              Thank you for subscribing!
            </p>
          )}
        </div>
      </div>

      {/* Bottom Bar */}
      <div style={bottomBar}>
        <p style={copyright}>
          © {new Date().getFullYear()} Hari Silk. All rights reserved.
        </p>
        <p style={developer}>
          Designed with elegance • Developed by{" "}
          <a href="https://vivifysoft.in" target="_blank" rel="noreferrer" style={devLink}>
            VivifySoft
          </a>
        </p>
      </div>
    </footer>
  );
};

// ===== STYLES =====
const footerStyle = {
  backgroundColor: '#1a1a1a',
  color: '#fff',
  padding: '2rem 0 1.5rem',
  fontFamily: "'Playfair Display', serif",
};

const footerContainer = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '0 2rem',
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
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

const socialIcons = {
  display: 'flex',
  gap: '1rem',
  marginTop: '0.8rem',
};

const socialIcon = {
  color: '#ccc',
  fontSize: '1.4rem',
  transition: 'color 0.3s',
  textDecoration: 'none',
  ':hover': {
    color: '#F4D03F',
  },
};

const contactItem = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: '0.8rem',
  marginBottom: '0.8rem',
};

const contactIcon = {
  color: '#F4D03F',
  fontSize: '1.2rem',
  marginTop: '3px',
  flexShrink: 0,
};

const contactText = {
  color: '#ccc',
  fontSize: '0.95rem',
  lineHeight: '1.4',
};

const whatsappContainer = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.4rem',
};

const whatsappNumber = {
  display: 'flex',
  flexDirection: 'column',
  cursor: 'pointer',
  transition: 'opacity 0.2s',
  ':hover': {
    opacity: 0.8,
  },
};

const whatsappText = {
  color: '#fff',
  fontSize: '0.95rem',
  fontWeight: '500',
};

const whatsappLabel = {
  color: '#25D366',
  fontSize: '0.8rem',
  fontStyle: 'italic',
};

const emailContainer = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.4rem',
};

const emailAddress = {
  display: 'flex',
  flexDirection: 'column',
};

const emailLabel = {
  color: '#F4D03F',
  fontSize: '0.8rem',
  fontStyle: 'italic',
};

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
  transition: 'background 0.2s',
  ':hover': {
    background: '#e6c135',
  },
};

const successMessage = {
  color: '#27ae60',
  fontSize: '0.85rem',
  marginTop: '0.5rem',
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

const copyright = {
  margin: '0 0 0.3rem',
  fontSize: '0.9rem',
};

const developer = {
  margin: 0,
  fontSize: '0.85rem',
};

const devLink = {
  color: '#F4D03F',
  textDecoration: 'none',
  fontWeight: '500',
  ':hover': {
    textDecoration: 'underline',
  },
};

// Add hover effects to social icons
Object.assign(socialIcon, {
  ':hover': {
    color: '#F4D03F',
  },
});

export default Footer;