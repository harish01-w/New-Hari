import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import localforage from "localforage";

const Account = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(null); // null = loading, true/false = result
  const navigate = useNavigate();

  // Check if user is logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = await localforage.getItem("jwtToken");
      setIsLoggedIn(!!token);
    };
    checkAuth();
  }, []);

  const handleSignUp = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }
    console.log({ name, email, password });
    alert("Sign up successful!");
    navigate("/login");
  };

  const togglePassword = () => setShowPassword(!showPassword);

  const handleLogout = async () => {
    await localforage.removeItem("jwtToken");
    await localforage.removeItem("userRole");
    setIsLoggedIn(false);
    navigate("/account"); // reload to show login form
  };

  // While checking auth, show nothing or loader
  if (isLoggedIn === null) {
    return (
      <>
        <Header />
        <div style={styles.page}>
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
        <div style={styles.page}>
          <main style={styles.main}>
            <div style={styles.dashboardCard}>
              <h2 style={styles.heading}>My Account</h2>
              <p style={styles.subheading}>Manage your info and orders here</p>

              {/* Breadcrumb */}
              <div style={styles.breadcrumb}>
                <span onClick={() => navigate("/")} style={styles.breadcrumbLink}>Home</span> 
                <span style={styles.breadcrumbCurrent}> My Account</span>
              </div>

              {/* Account Options Grid */}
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

              {/* Logout Button */}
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

  // If NOT logged in → Show Sign Up Form
  return (
    <>
      <Header />
      <div style={styles.page}>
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
                      required
                    />
                    <span onClick={togglePassword} style={styles.eyeIcon}>
                      👁️
                    </span>
                  </div>
                </div>

                <div style={{ ...styles.inputGroup, marginBottom: "12px" }}>
                  <label style={styles.label}>Re-Type Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={styles.input}
                    required
                  />
                </div>
              </div>

              {errorMessage && <p style={styles.error}>{errorMessage}</p>}

              <div style={styles.signinLink}>
                Already a member?{" "}
                <span onClick={() => navigate("/login")} style={styles.link}>
                  Sign in
                </span>
              </div>

              <button type="submit" style={styles.submitBtn}>
                Sign Up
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
  page: {
    fontFamily: "'Lora', serif",
    backgroundColor: "#fcfaf7",
    minHeight: "100vh",
    margin: 0,
    padding: 0,
  },

  main: {
    display: "flex",
    justifyContent: "center",
    padding: "30px 20px",
  },

  // ——— SIGN UP FORM ———
  formCard: {
    width: "100%",
    maxWidth: "800px",
    padding: "28px",
    backgroundColor: "#fff",
    boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
    borderRadius: "12px",
    textAlign: "center",
  },

  heading: {
    fontSize: "24px",
    fontWeight: "700",
    marginBottom: "8px",
    color: "#1a1a1a",
    fontFamily: "'Playfair Display', serif",
  },
  subheading: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "20px",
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
    gap: "12px",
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

  signinLink: {
    textAlign: "center",
    margin: "12px 0",
    fontSize: "13px",
    fontFamily: "'Lora', serif",
  },

  link: {
    color: "#D4AF37",
    textDecoration: "none",
    fontWeight: "600",
    cursor: "pointer",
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
  submitBtnHover: {
    backgroundColor: "#c19a2a",
    transform: "translateY(-2px)",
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

  // ——— ACCOUNT DASHBOARD ———
  dashboardCard: {
    width: "100%",
    maxWidth: "800px",
    padding: "32px",
    backgroundColor: "#fff",
    boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
    borderRadius: "12px",
    textAlign: "left",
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
  optionCardHover: {
    background: "#f0f0f0",
    borderColor: "#ddd",
    transform: "translateY(-2px)",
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
  logoutBtnHover: {
    backgroundColor: "#333",
    transform: "translateY(-2px)",
  },
};

export default Account;