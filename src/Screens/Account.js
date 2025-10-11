// src/Screens/Account.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import localforage from "localforage";
import API_BASE_URL from "./apiConfig";

const Account = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(null);
  const navigate = useNavigate();
  const [mobile, setMobile] = useState("");

  // Check if user is logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = await localforage.getItem("jwtToken");
      setIsLoggedIn(!!token);
    };
    checkAuth();
  }, []);

  const handleSignUp = async (e) => {
    e.preventDefault();
    
    // Reset messages
    setErrorMessage("");
    setSuccessMessage("");
    
    // Basic mobile validation: 10 digits, only numbers
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobile)) {
      setErrorMessage("Please enter a valid 10-digit Indian mobile number");
      return;
    }

    // Password validation
    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    setIsLoading(true);
    
    try {
      // Create FormData object
      const formData = new FormData();
      formData.append("Name", name);
      formData.append("Email", email);
      formData.append("MobileNo", mobile);
      formData.append("Password", password);
      formData.append("CompanyId", "1"); // Always pass CompanyId = 1

      const response = await fetch(`${API_BASE_URL}api/Category/AddCustomer`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      
      if (response.ok) {
        // Store token if received (adjust based on your API response)
        if (data.token) {
          await localforage.setItem("jwtToken", data.token);
        }
        
        setSuccessMessage("Account created successfully! Redirecting to login...");
        // Reset form
        setName("");
        setEmail("");
        setMobile("");
        setPassword("");
        setConfirmPassword("");
        
        // Redirect after success
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        // Handle API errors
        const errorMsg = data.message || "Failed to create account. Please try again.";
        setErrorMessage(errorMsg);
      }
    } catch (error) {
      console.error("Signup error:", error);
      setErrorMessage("Network error. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePassword = () => setShowPassword(!showPassword);

  const handleLogout = async () => {
    await localforage.removeItem("jwtToken");
    await localforage.removeItem("userRole");
    setIsLoggedIn(false);
    navigate("/account");
  };

  // While checking auth, show loader with background
  if (isLoggedIn === null) {
    return (
      <>
        <Header />
        <div style={styles.pageWithBackground}>
          <main style={styles.main}>
            <div style={{ textAlign: "center", padding: "40px" }}>
              <p>Loading...</p>
            </div>
          </main>
        </div>
        <Footer />
      </>
    );
  }

  // If logged in → Show My Account Dashboard
  if (isLoggedIn) {
    return (
      <>
        <Header />
        <div style={styles.pageWithBackground}>
          <main style={styles.main}>
            <div style={styles.dashboardCard}>
              <h2 style={styles.heading}>My Account</h2>
              <p style={styles.subheading}>Manage your info and orders here</p>

              <div style={styles.breadcrumb}>
                <span onClick={() => navigate("/")} style={styles.breadcrumbLink}>Home</span> 
                <span style={styles.breadcrumbCurrent}> My Account</span>
              </div>

              <div style={styles.optionsGrid}>
                <div style={styles.optionCard} onClick={() => navigate("/orders")}>
                  <div style={styles.iconBox}>📋</div>
                  <div>
                    <h3 style={styles.optionTitle}>My Orders</h3>
                    <p style={styles.optionDesc}>Track your orders</p>
                  </div>
                </div>

                <div style={styles.optionCard} onClick={() => navigate("/profile")}>
                  <div style={styles.iconBox}>👤</div>
                  <div>
                    <h3 style={styles.optionTitle}>My Profile</h3>
                    <p style={styles.optionDesc}>Edit your personal info and addresses</p>
                  </div>
                </div>

                <div style={styles.optionCard} onClick={() => navigate("/wishlist")}>
                  <div style={styles.iconBox}>❤️</div>
                  <div>
                    <h3 style={styles.optionTitle}>My Wishlist</h3>
                    <p style={styles.optionDesc}>Keep track of all your favourite products</p>
                  </div>
                </div>

                <div style={styles.optionCard} onClick={() => navigate("/feedback")}>
                  <div style={styles.iconBox}>😊</div>
                  <div>
                    <h3 style={styles.optionTitle}>Give Feedback</h3>
                    <p style={styles.optionDesc}>Rate the quality of our products and services</p>
                  </div>
                </div>
              </div>

              <button onClick={handleLogout} style={styles.logoutBtn}>
                Logout
              </button>
            </div>
          </main>
        </div>
        <Footer />
      </>
    );
  }

  // If NOT logged in → Show Sign Up Form with background
  return (
    <>
      <Header />
      <div style={styles.pageWithBackground}>
        <main style={styles.main}>
          <div style={styles.formCard}>
            <h2 style={styles.heading}>Sign up</h2>

            <form onSubmit={handleSignUp} style={styles.form}>
              {/* Name */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={styles.input}
                  placeholder='Enter the Name'
                  required
                />
              </div>

              {/* Mobile Number */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Mobile Number</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  style={styles.input}
                  placeholder="e.g. 98903543210"
                  required
                />
              </div>

              {/* Email */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>E-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={styles.input}
                  placeholder='Enter the E-mail'
                  required
                />
              </div>

              {/* Password Row */}
              <div style={styles.passwordRow}>
                <div style={{ ...styles.inputGroup, marginBottom: "12px" }}>
                  <label style={styles.label}>Password</label>
                  <div style={styles.passwordField}>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={styles.input}
                      placeholder='Enter the pwd'
                      required
                    />
                    <span onClick={togglePassword} style={styles.eyeIcon}>
                      {showPassword ? "🙈" : "👁️"}
                    </span>
                  </div>
                </div>

                <div style={{ ...styles.inputGroup, marginBottom: "12px" }}>
                  <label style={styles.label}>Re-Pwd</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={styles.input}
                    placeholder='Enter the re-pwd'
                    required
                  />
                </div>
              </div>

              {errorMessage && <p style={styles.error}>{errorMessage}</p>}
              {successMessage && <p style={styles.success}>{successMessage}</p>}
              {isLoading && <p style={styles.loading}>Creating account...</p>}

              <button 
                type="submit" 
                style={styles.submitBtn}
                disabled={isLoading}
              >
                {isLoading ? "Signing Up..." : "Sign Up"}
              </button>
            </form>
          </div>
        </main>
      </div>
      <Footer />
    </>
  );
};

// ===== STYLES =====
const styles = {
  // Background image style for all states
  pageWithBackground: {
    fontFamily: "'Lora', serif",
    backgroundColor: "#fcfaf7",
    backgroundImage: "url('https://via.placeholder.com/1920x1080/f5f0e6/999999?text=Hari+Silk+Background')", // Replace with your actual background image URL
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundAttachment: "fixed",
    minHeight: "100vh",
    margin: 0,
    padding: 0,
    position: "relative",
  },

  main: {
    display: "flex",
    justifyContent: "center",
    padding: "40px 15px",
    minHeight: "100vh",
    // Add semi-transparent overlay for better text readability
    background: "rgba(252, 250, 247, 0.85)",
  },

  // ——— SIGN UP FORM ———
  formCard: {
    width: "100%",
    maxWidth: "400px",
    padding: "28px",
    backgroundColor: "#fff",
    boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
    borderRadius: "12px",
    textAlign: "center",
    position: "relative",
    zIndex: 2,
  },

  heading: {
    fontSize: "20px",
    fontWeight: "700",
    marginBottom: "2px",
    color: "#1a1a1a",
    fontFamily: "'Playfair Display', serif",
  },
  subheading: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "10px",
    fontFamily: "'Lora', serif",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    padding: "15px",
  },

  inputGroup: {
    textAlign: "left",
  },

  label: {
    display: "block",
    marginBottom: "6px",
    fontSize: "14px",
    color: "#0d0d0d",
    fontFamily: "'Lora', serif",
  },

  input: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "14px",
    fontFamily: "'Lora', serif",
  },

  passwordRow: {
    display: "flex",
    gap: "30px",
  },

  passwordField: {
    position: "relative",
  },

  eyeIcon: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    cursor: "pointer",
    color: "#777",
    fontSize: "16px",
  },

  submitBtn: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#D4AF37",
    color: "#000",
    border: "none",
    borderRadius: "30px",
    fontSize: "16px",
    fontWeight: "700",
    fontFamily: "'Montserrat', sans-serif",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(212, 175, 55, 0.25)",
  },

  error: {
    color: "#c62828",
    fontSize: "13px",
    margin: "8px 0",
    padding: "8px 12px",
    backgroundColor: "rgba(244, 67, 54, 0.1)",
    borderRadius: "6px",
    textAlign: "center",
    border: "1px solid rgba(244, 67, 54, 0.2)",
    fontFamily: "'Lora', serif",
  },

  success: {
    color: "#2e7d32",
    fontSize: "13px",
    margin: "8px 0",
    padding: "8px 12px",
    backgroundColor: "rgba(46, 125, 50, 0.1)",
    borderRadius: "6px",
    textAlign: "center",
    border: "1px solid rgba(46, 125, 50, 0.2)",
    fontFamily: "'Lora', serif",
  },

  loading: {
    color: "#1a237e",
    fontSize: "13px",
    margin: "8px 0",
    fontStyle: "italic",
    fontFamily: "'Lora', serif",
  },

  // ——— ACCOUNT DASHBOARD ———
  dashboardCard: {
    width: "100%",
    maxWidth: "800px",
    padding: "32px",
    backgroundColor: "#fff",
    boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
    borderRadius: "12px",
    textAlign: "left",
    position: "relative",
    zIndex: 2,
  },

  breadcrumb: {
    fontSize: "12px",
    color: "#888",
    marginBottom: "24px",
    fontFamily: "'Lora', serif",
  },
  breadcrumbLink: {
    color: "#D4AF37",
    textDecoration: "none",
    cursor: "pointer",
  },
  breadcrumbCurrent: {
    color: "#888",
    fontWeight: "500",
  },

  optionsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
    marginBottom: "30px",
  },

  optionCard: {
    display: "flex",
    alignItems: "center",
    padding: "20px",
    background: "#f9f9f9",
    borderRadius: "10px",
    border: "1px solid #eee",
    cursor: "pointer",
    transition: "all 0.3s ease",
    gap: "16px",
  },

  iconBox: {
    fontSize: "24px",
    color: "#666",
  },

  optionTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: "4px",
    fontFamily: "'Playfair Display', serif",
  },

  optionDesc: {
    fontSize: "13px",
    color: "#666",
    fontFamily: "'Lora', serif",
  },

  logoutBtn: {
    width: "50%",
    padding: "12px",
    backgroundColor: "#000",
    color: "#fff",
    border: "none",
    borderRadius: "30px",
    fontSize: "15px",
    fontWeight: "600",
    fontFamily: "'Montserrat', sans-serif",
    cursor: "pointer",
    transition: "all 0.3s ease",
    marginTop: "20px",
  },
};

export default Account;