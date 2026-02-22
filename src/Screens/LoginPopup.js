// src/Screens/LoginPopup.js
import React, { useState } from 'react';
import axios from 'axios';
import API_BASE_URL from './apiConfig';
import localforage from 'localforage';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import backgroundImage from "../assets/sareebanner1.jpg";

const LoginPopup = ({ onClose, onLoginSuccess }) => {
  const [mode, setMode] = useState('signup'); // 'signup', 'otp', 'googleOtp'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNumber: ''
  });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleUser, setGoogleUser] = useState(null);
  const [visitId, setVisitId] = useState(null); // Store visitId from AddCustomerVisit response
  const googleClientId = "553234772572-c6jsrlhblt9mhgloa18nvc8f6cl8eicj.apps.googleusercontent.com";

  // Prevent closing the popup - make it mandatory
  const handleOverlayClick = (e) => {
    e.stopPropagation();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  // Handle Google Sign-In Success
  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError('');

    try {
      const { credential } = credentialResponse;
      const tokenParts = credential.split('.');
      const payload = JSON.parse(atob(tokenParts[1]));

      const googleUserData = {
        name: payload.name,
        email: payload.email,
        googleId: payload.sub,
        picture: payload.picture
      };

      setGoogleUser(googleUserData);
      setFormData(prev => ({
        ...prev,
        name: googleUserData.name,
        email: googleUserData.email
      }));

      // Switch to Google OTP mode to ask for mobile number
      setMode('googleOtp');
    } catch (err) {
      setError('Google sign-in failed. Please try again.');
      console.error('Google sign-in error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle Google Sign-In Error
  const handleGoogleError = () => {
    setError('Google Sign-In failed. Please try again.');
  };

  // Handle signup - call AddCustomerVisit API
  const handleSignup = async (e) => {
    e.preventDefault();

    setError('');

    if (!formData.name.trim()) {
      setError('Please enter your name');
      return;
    }

    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(formData.phoneNumber)) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    if (!formData.email.trim()) {
      setError('Please enter your email');
      return;
    }

    setLoading(true);

    try {
      const token = await localforage.getItem("jwtToken");

      // Get current date and time
      const now = new Date();
      const loginDate = now.toISOString().split('T')[0]; // YYYY-MM-DD
      const loginTime = now.toTimeString().split(' ')[0]; // HH:MM:SS

      // Call AddCustomerVisit API - generates verification code and sends to admin email
      const response = await axios.post(
        `${API_BASE_URL}api/Category/AddCustomerVisit`,
        {
          companyId: 1, // Required when not authenticated
          name: formData.name.trim(),
          mobileNum: formData.phoneNumber,
          email: formData.email.trim(),
          loginDate: loginDate,
          loginTime: loginTime
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );

      if (response.data.statusCode === 201 || response.data.statusCode === 200 || response.data.StatusCode === 201 || response.data.StatusCode === 200) {
        // Store visitId and customerId from response
        const responseData = response.data.data || response.data.Data;
        const visitIdFromResponse = responseData?.id || responseData?.Id;
        const customerIdFromResponse = responseData?.customerData?.id || responseData?.CustomerData?.Id || responseData?.customerId;

        if (visitIdFromResponse) {
          setVisitId(visitIdFromResponse);
        }

        // Store customer data temporarily (including customerId for later use)
        await localforage.setItem('tempCustomerData', {
          name: formData.name,
          phoneNumber: formData.phoneNumber,
          email: formData.email,
          visitId: visitIdFromResponse,
          customerId: customerIdFromResponse,
          customerType: responseData?.customerType,
          totalVisits: responseData?.totalVisits
        });
        setMode('otp');
      } else {
        setError(response.data.statusDesc || 'Failed to process request');
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError(err.response?.data?.statusDesc || 'Failed to process request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Send verification code for Google signup
  const handleSendGoogleOTP = async (e) => {
    e.preventDefault();

    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(formData.phoneNumber)) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = await localforage.getItem("jwtToken");

      // Get current date and time
      const now = new Date();
      const loginDate = now.toISOString().split('T')[0];
      const loginTime = now.toTimeString().split(' ')[0];

      // Call AddCustomerVisit API
      const response = await axios.post(
        `${API_BASE_URL}api/Category/AddCustomerVisit`,
        {
          companyId: 1, // Required when not authenticated
          name: formData.name.trim(),
          mobileNum: formData.phoneNumber,
          email: formData.email.trim(),
          loginDate: loginDate,
          loginTime: loginTime
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );

      if (response.data.statusCode === 201 || response.data.statusCode === 200 || response.data.StatusCode === 201 || response.data.StatusCode === 200) {
        // Store visitId and customerId from response
        const responseData = response.data.data || response.data.Data;
        const visitIdFromResponse = responseData?.id || responseData?.Id;
        const customerIdFromResponse = responseData?.customerData?.id || responseData?.CustomerData?.Id || responseData?.customerId;

        if (visitIdFromResponse) {
          setVisitId(visitIdFromResponse);
        }

        await localforage.setItem('tempCustomerData', {
          name: formData.name,
          phoneNumber: formData.phoneNumber,
          email: formData.email,
          visitId: visitIdFromResponse,
          customerId: customerIdFromResponse,
          customerType: responseData?.customerType,
          totalVisits: responseData?.totalVisits
        });
        setMode('otp');
      } else {
        setError(response.data.statusDesc || 'Failed to process request');
      }
    } catch (err) {
      console.error('Send verification error:', err);
      setError(err.response?.data?.statusDesc || 'Failed to process request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (!otp.trim() || otp.length !== 6) {
      setError('Please enter a valid 6-digit verification code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Retrieve temporary customer data
      const tempData = await localforage.getItem('tempCustomerData');

      if (!tempData || !tempData.visitId) {
        setError('Session expired. Please start again.');
        setMode('signup');
        return;
      }

      const token = await localforage.getItem("jwtToken");

      // Call VerifyCustomerVisit API with visitId and verification code
      const response = await axios.post(
        `${API_BASE_URL}api/Category/VerifyCustomerVisit`,
        {
          companyId: 1, // Required when not authenticated
          visitId: tempData.visitId,
          verificationCode: otp
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );

      if (response.data.statusCode === 200 || response.data.StatusCode === 200) {
        // Store authentication data in sessionStorage (clears when browser closes)
        if (response.data.token) {
          sessionStorage.setItem('customerToken', response.data.token);
          localforage.setItem('jwtToken', response.data.token);
        } else {
          // If no token returned, create a verified flag
          sessionStorage.setItem('customerToken', 'customer-verified');
        }

        // Store customerId - prioritize from tempData (from AddCustomerVisit response)
        const customerId = tempData.customerId || response.data.customerId || tempData.visitId;
        sessionStorage.setItem('customerId', customerId);
        localforage.setItem('customerId', customerId);

        // Store customer information in sessionStorage
        sessionStorage.setItem('customerName', tempData.name);
        sessionStorage.setItem('customerEmail', tempData.email);
        sessionStorage.setItem('customerPhone', tempData.phoneNumber);
        sessionStorage.setItem('visitId', tempData.visitId);
        sessionStorage.setItem('isVerified', 'true');

        // Store additional customer data
        if (tempData.customerType) {
          sessionStorage.setItem('customerType', tempData.customerType);
        }
        if (tempData.totalVisits) {
          sessionStorage.setItem('totalVisits', tempData.totalVisits);
        }

        if (googleUser) {
          sessionStorage.setItem('googleUser', JSON.stringify(googleUser));
        }

        // Clear temporary data
        await localforage.removeItem('tempCustomerData');

        onLoginSuccess();
        onClose();
      } else {
        setError(response.data.statusDesc || 'Invalid verification code');
      }
    } catch (err) {
      console.error('Verify code error:', err);
      setError(err.response?.data?.statusDesc || 'Failed to verify code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setError('');
    setOtp('');
  };

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <div style={styles.overlay} onClick={handleOverlayClick}>
        <div style={styles.popup} onClick={(e) => e.stopPropagation()}>

          {/* SIGNUP MODE */}
          {mode === 'signup' && (
            <div style={styles.content}>
              <h2 style={styles.title}>Welcome to Hari Silks</h2>

              {error && <div style={styles.error}>{error}</div>}

              <form onSubmit={handleSignup} style={styles.form}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                    style={styles.input}
                    disabled={loading}
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Mobile Number</label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    placeholder="10-digit mobile number"
                    maxLength="10"
                    style={styles.input}
                    disabled={loading}
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter your email"
                    style={styles.input}
                    disabled={loading}
                    required
                  />
                </div>

                <button
                  type="submit"
                  style={styles.button}
                  disabled={loading}
                >
                  {loading ? 'Sending OTP...' : 'Continue'}
                </button>
              </form>

              <div style={styles.dividerContainer}>
                <div style={styles.dividerLine}></div>
                <span style={styles.dividerText}>OR</span>
                <div style={styles.dividerLine}></div>
              </div>

              <div style={styles.googleButtonContainer}>
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  theme="outline"
                  size="large"
                  text="signup_with"
                  shape="rectangular"
                  width="100%"
                />
              </div>
            </div>
          )}

          {/* GOOGLE OTP MODE */}
          {mode === 'googleOtp' && (
            <div style={styles.content}>
              <h2 style={styles.title}>Complete Your Profile</h2>
              <p style={styles.subtitle}>
                Welcome, {formData.name}! Please provide your mobile number Your Mobile number is mandatory.Admin will share the OTP with you for verification.
              </p>

              {error && <div style={styles.error}>{error}</div>}

              <form onSubmit={handleSendGoogleOTP} style={styles.form}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Mobile Number</label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    placeholder="Enter 10-digit mobile number"
                    maxLength="10"
                    style={styles.input}
                    disabled={loading}
                    required
                  />
                </div>

                <button
                  type="submit"
                  style={styles.button}
                  disabled={loading}
                >
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>

              <button
                style={styles.backButton}
                onClick={() => switchMode('signup')}
                disabled={loading}
              >
                Back
              </button>
            </div>
          )}

          {/* OTP VERIFICATION MODE */}
          {mode === 'otp' && (
            <div style={styles.content}>
              <h2 style={styles.title}>Verify Code</h2>
              <p style={styles.subtitle}>
                A verification code has been sent to the admin's email. Please contact admin to get your 6-digit code.
              </p>

              {error && <div style={styles.error}>{error}</div>}

              <form onSubmit={handleVerifyOTP} style={styles.form}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Verification Code</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value);
                      setError('');
                    }}
                    placeholder="Enter 6-digit code from admin"
                    maxLength="6"
                    style={styles.input}
                    disabled={loading}
                    required
                  />
                </div>

                <button
                  type="submit"
                  style={styles.button}
                  disabled={loading}
                >
                  {loading ? 'Verifying...' : 'Verify & Continue'}
                </button>
              </form>

              <button
                style={styles.backButton}
                onClick={() => switchMode(googleUser ? 'googleOtp' : 'signup')}
                disabled={loading}
              >
                Back
              </button>
            </div>
          )}
        </div>
      </div>
    </GoogleOAuthProvider>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    backgroundImage: `linear-gradient(rgba(212, 175, 55, 0.1), rgba(193, 154, 42, 0.1)), url(${backgroundImage})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backdropFilter: 'blur(10px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: '1rem',
    cursor: 'not-allowed'
  },
  popup: {
    background: 'rgba(255, 255, 255, 0.98)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
    padding: '20px',
    maxWidth: '340px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
    position: 'relative',
    cursor: 'default',
    border: '2px solid rgba(212, 175, 55, 0.3)'
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.8rem'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.7rem'
  },
  title: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: '0.2rem',
    fontFamily: "'Playfair Display', serif",
    letterSpacing: '0.3px'
  },
  subtitle: {
    fontSize: '11px',
    color: '#666',
    textAlign: 'center',
    marginBottom: '0.2rem',
    fontFamily: "'Lora', serif",
    lineHeight: '1.3'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem'
  },
  label: {
    fontSize: '10px',
    fontWeight: '600',
    color: '#333',
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
    fontFamily: "'Montserrat', sans-serif"
  },
  input: {
    padding: '8px 12px',
    fontSize: '12px',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontFamily: "'Lora', serif",
    transition: 'all 0.3s',
    outline: 'none',
    backgroundColor: '#ffffff',
    color: '#1a1a1a'
  },
  button: {
    padding: '10px 18px',
    background: 'linear-gradient(135deg, #D4AF37 0%, #c19a2a 100%)',
    color: '#000',
    border: 'none',
    borderRadius: '24px',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    fontFamily: "'Montserrat', sans-serif",
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(212, 175, 55, 0.3)',
    textTransform: 'uppercase',
    letterSpacing: '0.4px'
  },
  dividerContainer: {
    display: 'flex',
    alignItems: 'center',
    margin: '0.2rem 0',
    gap: '6px'
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    backgroundColor: '#ddd'
  },
  dividerText: {
    fontSize: '10px',
    fontWeight: '600',
    color: '#999',
    fontFamily: "'Montserrat', sans-serif"
  },
  googleButtonContainer: {
    width: '100%',
    display: 'flex',
    justifyContent: 'center'
  },
  backButton: {
    padding: '8px 16px',
    backgroundColor: 'transparent',
    color: '#666',
    border: '2px solid #ddd',
    borderRadius: '24px',
    fontSize: '11px',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: "'Lora', serif",
    transition: 'all 0.3s ease'
  },
  error: {
    padding: '8px',
    backgroundColor: '#ffebee',
    color: '#c62828',
    borderRadius: '6px',
    fontSize: '11px',
    textAlign: 'center',
    fontFamily: "'Lora', serif",
    border: '1px solid #ffcdd2',
    lineHeight: '1.3'
  }
};

export default LoginPopup;
