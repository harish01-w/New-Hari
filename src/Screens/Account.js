// src/Screens/Account.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import localforage from "localforage";
import API_BASE_URL from "./apiConfig";
import backgroundImage from "../assets/AdminLog_bg.jpg";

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
  const [isLoginMode, setIsLoginMode] = useState(false);
  const navigate = useNavigate();
  const [mobile, setMobile] = useState("");
  const [customerData, setCustomerData] = useState(null);

  // Function to decode JWT token and get customer ID
  const getCustomerIdFromToken = (token) => {
    try {
      if (!token) return null;
      
      const tokenParts = token.split('.');
      if (tokenParts.length === 3) {
        const payload = JSON.parse(atob(tokenParts[1]));
        return payload.CustomerId || null;
      }
      return null;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  };

  // Function to get customer data from token
  const getCustomerDataFromToken = (token) => {
    try {
      if (!token) return null;
      
      const tokenParts = token.split('.');
      if (tokenParts.length === 3) {
        const payload = JSON.parse(atob(tokenParts[1]));
        return {
          customerId: payload.CustomerId,
          companyId: payload.CompanyId,
          email: payload.Email,
          name: payload.Name,
          mobileNo: payload.MobileNo
        };
      }
      return null;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  };

  // Check if user is logged in on mount and get customer data
 useEffect(() => {
  const checkAuth = async () => {
    const token = await localforage.getItem("jwtToken");
    if (token) {
      const customerData = getCustomerDataFromToken(token);
      if (customerData) {
        setIsLoggedIn(true);
        setCustomerData(customerData);
        console.log('Customer Data:', customerData);
      } else {
        setIsLoggedIn(false);
      }
    } else {
      setIsLoggedIn(false);
    }
  };
  checkAuth();
}, []);

// ADD THIS EXACT CODE - Auto logout when admin login is detected
 // Auto logout when admin login is detected
useEffect(() => {
  const checkAdminLogout = async () => {
    const adminFlag = localStorage.getItem("adminLogoutUser");

    // If admin logged in => logout user immediately
    if (adminFlag === "true") {
      console.log("Admin login detected - auto logging out user");

      await localforage.removeItem("jwtToken");
      await localforage.removeItem("customerId");
      await localforage.removeItem("userRole");

      localStorage.removeItem("adminLogoutUser");

      setCustomerData(null);
      setIsLoggedIn(false);
    }
  };

  checkAdminLogout();
}, [isLoggedIn]);     // Works on mount AND when login status updates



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
      formData.append("CompanyId", "1");

      const response = await fetch(`${API_BASE_URL}api/Category/AddCustomer`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      
      if (response.ok) {
        if (data.token) {
          await localforage.setItem("jwtToken", data.token);
          
          // Extract and log customer ID from token
          const customerId = getCustomerIdFromToken(data.token);
          const customerData = getCustomerDataFromToken(data.token);
          
          console.log('Registration Successful!');
          console.log('Customer ID:', customerId);
          console.log('Customer Data:', customerData);
          
          // You can store customer ID separately if needed
          if (customerId) {
            await localforage.setItem("customerId", customerId);
          }
        }
        
        setSuccessMessage("Account created successfully! Redirecting...");
        setName("");
        setEmail("");
        setMobile("");
        setPassword("");
        setConfirmPassword("");
        
        setTimeout(() => {
          navigate("/account");
        }, 2000);
      } else {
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

  const handleLogin = async (e) => {
    e.preventDefault();
    
    setErrorMessage("");
    setSuccessMessage("");

    if (!email && !mobile) {
      setErrorMessage("Please enter email or mobile number");
      return;
    }

    if (!password) {
      setErrorMessage("Please enter password");
      return;
    }

    setIsLoading(true);
    
    try {
      const formData = new FormData();
      const emailOrMobile = email || mobile;
      formData.append("emailOrMobile", emailOrMobile);
      formData.append("Password", password);

      const response = await fetch(`${API_BASE_URL}api/Category/CustomerLogin`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      
      if (response.ok && data.statusCode === 200) {
        if (data.token || data.data?.token) {
          const token = data.token || data.data.token;
          await localforage.setItem("jwtToken", token);
          
          // Extract and store customer ID from token
          const customerId = getCustomerIdFromToken(token);
          const customerData = getCustomerDataFromToken(token);
          
          console.log('Login Successful!');
          console.log('Customer ID:', customerId);
          console.log('Customer Data:', customerData);
          
          if (customerId) {
            await localforage.setItem("customerId", customerId);
          }
          
          setSuccessMessage("Login successful! Redirecting...");
          setIsLoggedIn(true);
          setCustomerData(customerData);
          
          setTimeout(() => {
            navigate("/account");
          }, 1000);
        } else {
          setErrorMessage("Login successful but no token received.");
        }
      } else {
        const errorMsg = data.message || "Login failed. Please check your credentials.";
        setErrorMessage(errorMsg);
      }
    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage("Network error. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePassword = () => setShowPassword(!showPassword);

  const handleLogout = async () => {
    await localforage.removeItem("jwtToken");
    await localforage.removeItem("customerId");
    setIsLoggedIn(false);
    setCustomerData(null);
    navigate("/account");
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setErrorMessage("");
    setSuccessMessage("");
    setName("");
    setMobile("");
    setPassword("");
    setConfirmPassword("");
    setEmail("");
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

  // If logged in → Show My Account Dashboard with customer info
  if (isLoggedIn) {
    return (
      <>
        <Header />
        <div style={styles.pageWithBackground}>
          <main style={styles.main}>
            <div style={styles.dashboardCard}>
              {/* Top Section with Welcome and Logout */}
              <div style={styles.topSection}>
                <div style={styles.welcomeSection}>
                  <h2 style={styles.heading}>My Account</h2>
                  <p style={styles.subheading}>Manage your info and orders here</p>
                  {customerData && customerData.name && (
                    <div style={styles.welcomeUser}>
                      <span style={styles.welcomeIcon}>👋</span>
                      <span style={styles.welcomeText}>
                        Welcome back, <strong>{customerData.name}</strong>!
                      </span>
                    </div>
                  )}
                </div>
                
                <div style={styles.logoutSection}>
                  <button onClick={handleLogout} style={styles.logoutBtnTop}>
                    <span style={styles.logoutIcon}>🚪</span>
                    Logout
                  </button>
                </div>
              </div>

              <div style={styles.breadcrumb}>
                <span onClick={() => navigate("/")} style={styles.breadcrumbLink}>Home</span> 
                <span style={styles.breadcrumbCurrent}> My Account</span>
              </div>

              <div style={styles.optionsGrid}>
                <div style={styles.optionCard} onClick={() => navigate("/Myorder")}>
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

             
            </div>
          </main>
        </div>
        <Footer />
      </>
    );
  }

  // If NOT logged in → Show Sign Up/Login Form with background
  return (
    <>
      <Header />
      <div style={styles.pageWithBackground}>
        <main style={styles.main}>
          <div style={{
            ...styles.formCard,
            minHeight: isLoginMode ? "250px" : "300px"
          }}>
            <h2 style={styles.heading}>{isLoginMode ? "Login" : "Sign up"}</h2>

            <form onSubmit={isLoginMode ? handleLogin : handleSignUp} style={styles.form}>
              {/* Name - Only show in signup mode */}
              {!isLoginMode && (
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={styles.input}
                    placeholder='Enter your name'
                    required
                  />
                </div>
              )}

              {/* Mobile Number - Only show in signup mode */}
              {!isLoginMode && (
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Mobile Number</label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    style={styles.input}
                    placeholder="e.g. 9890354321"
                    required
                  />
                </div>
              )}

              {/* Email - Show in both modes */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  {isLoginMode ? "Email or Mobile Number" : "E-mail"}
                </label>
                <input
                  type={isLoginMode ? "text" : "email"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={styles.input}
                  placeholder={isLoginMode ? 'Enter email or mobile number' : 'Enter your email'}
                  required={!isLoginMode}
                />
              </div>

              {/* Password Row */}
              <div style={isLoginMode ? styles.singlePassword : styles.passwordRow}>
                <div style={{ ...styles.inputGroup, marginBottom: "8px" }}>
                  <label style={styles.label}>Password</label>
                  <div style={styles.passwordField}>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={styles.input}
                      placeholder='Enter your password'
                      required
                    />
                    <span onClick={togglePassword} style={styles.eyeIcon}>
                      {showPassword ? "🙈" : "👁️"}
                    </span>
                  </div>
                </div>

                {/* Confirm Password - Only show in signup mode */}
                {!isLoginMode && (
                  <div style={{ ...styles.inputGroup, marginBottom: "8px" }}>
                    <label style={styles.label}>Confirm Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      style={styles.input}
                      placeholder='Confirm your password'
                      required
                    />
                  </div>
                )}
              </div>

              {errorMessage && <p style={styles.error}>{errorMessage}</p>}
              {successMessage && <p style={styles.success}>{successMessage}</p>}
              {isLoading && <p style={styles.loading}>{isLoginMode ? "Logging in..." : "Creating account..."}</p>}

              <button 
                type="submit" 
                style={styles.submitBtn}
                disabled={isLoading}
              >
                {isLoading ? (isLoginMode ? "Logging in..." : "Signing Up...") : (isLoginMode ? "Login" : "Sign Up")}
              </button>

              {/* Toggle between Sign Up and Login */}
              <div style={styles.toggleContainer}>
                <p style={styles.toggleText}>
                  {isLoginMode ? "Don't have an account? " : "Already have an account? "}
                  <span onClick={toggleMode} style={styles.toggleLink}>
                    {isLoginMode ? "Sign up" : "Sign in"}
                  </span>
                </p>
              </div>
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
  pageWithBackground: {
    fontFamily: "'Lora', serif",
    backgroundColor: "#fcfaf7",
   backgroundImage: `url(${backgroundImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    // backgroundAttachment: "fixed",
    minHeight: "100vh",
    margin: 0,
    padding: 0,
    position: "relative",
  },

  main: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "40px 15px",
    minHeight: "40vh",
    background: "trasparent",
  },

  // Dynamic form card with height based on mode
  formCard: {
    width: "100%",
    maxWidth: "350px",
    padding: "30px 25px",
    minHeight:"200px",
    backgroundColor: "#fff",
    boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
    borderRadius: "12px",
    textAlign: "center",
    position: "relative",
    zIndex: 2,
    transition: "all 0.3s ease-in-out",
    display: "flex",
    flexDirection: "column",
  },

  heading: {
    fontSize: "20px",
    fontWeight: "700",
    marginBottom: "5px",
    color: "#1a1a1a",
    fontFamily: "'Playfair Display', serif",
  },
  subheading: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "5px",
    fontFamily: "'Lora', serif",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    padding: "5px 0 0 0",
    flex: 1,
    minHeight:"200px",
   
  },

  inputGroup: {
    textAlign: "left",
    marginBottom: "1px",
  },

  label: {
    display: "block",
    marginBottom: "1px",
    fontSize: "13px",
    color: "#0d0d0d",
    fontFamily: "'Lora', serif",
    fontWeight: "500",
  },

  input: {
    width: "100%",
    padding: "8px 10px",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "14px",
    fontFamily: "'Lora', serif",
    transition: "border 0.3s ease",
    height: "38px",
    boxSizing: "border-box",
  },

  passwordRow: {
    display: "flex",
    gap: "15px",
  },

  singlePassword: {
    // For login mode when only one password field is shown
  },

  passwordField: {
    position: "relative",
  },

  eyeIcon: {
    position: "absolute",
    right: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    cursor: "pointer",
    color: "#777",
    fontSize: "16px",
  },

  note: {
    marginTop: "-5px",
    marginBottom: "5px",
  },

  noteText: {
    color: "#666",
    fontSize: "11px",
    fontStyle: "italic",
  },

  submitBtn: {
    width: "100%",
    padding: "10px",
    backgroundColor: "#D4AF37",
    color: "#000",
    border: "none",
    borderRadius: "30px",
    fontSize: "15px",
    fontWeight: "700",
    fontFamily: "'Montserrat', sans-serif",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(212, 175, 55, 0.25)",
    marginTop: "5px",
    height: "42px",
  },

  toggleContainer: {
    marginTop: "12px",
    textAlign: "center",
  },

  toggleText: {
    fontSize: "13px",
    color: "#666",
    fontFamily: "'Lora', serif",
    margin: 0,
  },

  toggleLink: {
    color: "#D4AF37",
    cursor: "pointer",
    fontWeight: "600",
    textDecoration: "underline",
  },

  error: {
    color: "#c62828",
    fontSize: "12px",
    margin: "5px 0",
    padding: "6px 10px",
    backgroundColor: "rgba(244, 67, 54, 0.1)",
    borderRadius: "6px",
    textAlign: "center",
    border: "1px solid rgba(244, 67, 54, 0.2)",
    fontFamily: "'Lora', serif",
  },

  success: {
    color: "#2e7d32",
    fontSize: "12px",
    margin: "5px 0",
    padding: "6px 10px",
    backgroundColor: "rgba(46, 125, 50, 0.1)",
    borderRadius: "6px",
    textAlign: "center",
    border: "1px solid rgba(46, 125, 50, 0.2)",
    fontFamily: "'Lora', serif",
  },

  loading: {
    color: "#1a237e",
    fontSize: "12px",
    margin: "5px 0",
    fontStyle: "italic",
    fontFamily: "'Lora', serif",
  },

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

  // New styles for top section with welcome and logout
  topSection: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "15px",
    flexWrap: "wrap",
    gap: "15px",
  },

  welcomeSection: {
    flex: 1,
    minWidth: "250px",
  },

  welcomeUser: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginTop: "8px",
    padding: "8px 12px",
    backgroundColor: "rgba(212, 175, 55, 0.1)",
    borderRadius: "8px",
    border: "1px solid rgba(212, 175, 55, 0.2)",
  },

  welcomeIcon: {
    fontSize: "16px",
  },

  welcomeText: {
    fontSize: "14px",
    color: "#333",
    fontFamily: "'Lora', serif",
  },

  logoutSection: {
    display: "flex",
    alignItems: "flex-start",
  },

  logoutBtnTop: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    backgroundColor: "#000",
    color: "#fff",
    border: "none",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "600",
    fontFamily: "'Montserrat', sans-serif",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
    whiteSpace: "nowrap",
  },

  logoutIcon: {
    fontSize: "14px",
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

  logoutBtnBottom: {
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