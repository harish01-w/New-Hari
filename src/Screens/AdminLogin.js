import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import localforage from "localforage";
import API_BASE_URL from "./apiConfig";
import backgroundImage from "../assets/AdminLogBG2.jpg"; // Optional: replace with silk texture
import { FaUser, FaLock } from "react-icons/fa";
import Layout from "./HeaderLayouts";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const savedCredentials = localStorage.getItem("savedCredentials");
    if (savedCredentials) {
      const { empNo, pwd } = JSON.parse(savedCredentials);
      setEmail(empNo);
      setPassword(pwd);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

const handleLogin = async () => {
  setIsLoading(true);
  setErrorMessage("");

  const requestBody = {
    EmailId: email.trim(),
    Pwd: password,
  };

  try {
    const authResponse = await axios.post(
      `${API_BASE_URL}api/Security/VerifyAuthentication`,
      requestBody,
      { headers: { "Content-Type": "application/json" } }
    );

    const authData = authResponse.data;

    if (authResponse.status === 200 && authData.statusCode === 200) {
      // ADD THIS LINE - Set flag to auto logout regular users
      localStorage.setItem('adminLogoutUser', 'true');

      // Save JWT token
      await localforage.setItem("jwtToken", authData.result);

      // Decode token to get user info (like Role)
      const token = authData.result;
      const tokenParts = token.split('.');
      if (tokenParts.length !== 3) throw new Error("Invalid JWT");

      const payload = JSON.parse(atob(tokenParts[1]));
      const role = payload.Role ? parseInt(payload.Role, 10) : 3;
      await localforage.setItem("userRole", role.toString());

      // Save credentials if "Remember Me" is checked
      if (rememberMe) {
        localStorage.setItem("savedCredentials", JSON.stringify({
          empNo: email,
          pwd: password
        }));
      } else {
        localStorage.removeItem("savedCredentials");
      }

      navigate("/Dashboard");
    } else {
      setErrorMessage(authData.statusDesc || "Authentication failed");
    }
  } catch (error) {
    console.error("Login error:", error);
    await localforage.removeItem("jwtToken");
    await localforage.removeItem("userRole");
    setErrorMessage(
      error.response?.data?.statusDesc || 
      error.message || 
      "Unable to log in. Please try again."
    );
  } finally {
    setIsLoading(false);
  }
};


  return (
    <>
      <Layout />
      <div style={styles.container}>
        <div style={styles.background}>
          <div style={styles.formContainer}>
            <h1 style={styles.header}>Admin Sign In</h1>

            <div style={styles.inputGroup}>
              <FaUser style={styles.icon} />
              <input
                type="email"
                placeholder="Employee ID or Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <FaLock style={styles.icon} />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.optionsContainer}>
              <label style={styles.rememberMe}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)}
                  style={styles.checkbox}
                />
                Remember me
              </label>
              <span onClick={() => navigate("/ForgotPwd")} style={styles.forgotLink}>
                Forgot password?
              </span>
            </div>

            <button
              onClick={handleLogin}
              disabled={isLoading}
              style={{
                ...styles.loginButton,
                opacity: isLoading ? 0.85 : 1,
                cursor: isLoading ? "not-allowed" : "pointer",
              }}
            >
              {isLoading ? "Authenticating..." : "Sign In"}
            </button>

            {errorMessage && <p style={styles.errorMessage}>{errorMessage}</p>}
          </div>
        </div>
      </div>
    </>
  );
};

// ===== HARI SILK – INSPIRED STYLES =====
const styles = {
  container: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: 0,
    padding: 0,
    fontFamily: "'Lora', serif",
  },
  background: {
    width: "100%",
    height: "100%",
    backgroundImage: `url(${backgroundImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    boxSizing: "border-box",
    position: "relative",
  },
  formContainer: {
    width: "100%",
    maxWidth: "300px", // 👈 Smaller size
    backgroundColor: "rgba(255, 255, 255, 0.75)", // 👈 Semi-transparent (adjust as needed)
    // For fully transparent: "transparent", but then add stronger border
    backdropFilter: "blur(6px)",
    WebkitBackdropFilter: "blur(6px)",
    padding: "28px",
    borderRadius: "12px",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.1)",
    textAlign: "center",
    border: "1px solid rgba(212, 175, 55, 0.3)", // Gold-tinted border for Hari Silk feel
    position: "relative",
    zIndex: 2,
  },
  header: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: "24px",
    fontFamily: "'Playfair Display', serif",
    letterSpacing: "0.5px",
  },
  inputGroup: {
    display: "flex",
    alignItems: "center",
    marginBottom: "18px",
    background: "rgba(255, 255, 255, 0.85)",
    borderRadius: "10px",
    padding: "12px 16px",
    border: "1px solid rgba(212, 175, 55, 0.2)",
    transition: "all 0.3s ease",
  },
  icon: {
    color: "#D4AF37",
    fontSize: "17px",
    marginRight: "12px",
    minWidth: "22px",
    textAlign: "center",
  },
  input: {
    flex: 1,
    border: "none",
    outline: "none",
    fontSize: "15px",
    background: "transparent",
    padding: "4px 0",
    fontFamily: "'Lora', serif",
    color: "#1a1a1a",
    "::placeholder": {
      color: "#888",
      fontFamily: "'Lora', serif",
    },
  },
  optionsContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    margin: "10px 0 22px",
    fontSize: "13px",
    color: "#444",
  },
  rememberMe: {
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
    fontFamily: "'Lora', serif",
  },
  checkbox: {
    marginRight: "8px",
    accentColor: "#D4AF37",
    width: "15px",
    height: "15px",
  },
  loginButton: {
    width: "100%",
    padding: "13px",
    backgroundColor: "#D4AF37",
    color: "#000",
    border: "none",
    borderRadius: "28px",
    fontSize: "15px",
    fontWeight: "700",
    fontFamily: "'Montserrat', sans-serif",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 3px 10px rgba(212, 175, 55, 0.25)",
  },
  errorMessage: {
    color: "#c62828",
    fontSize: "13px",
    margin: "14px 0 0",
    padding: "9px",
    backgroundColor: "rgba(244, 67, 54, 0.1)",
    borderRadius: "7px",
    border: "1px solid rgba(244, 67, 54, 0.25)",
    fontFamily: "'Lora', serif",
  },
  forgotLink: {
    color: "#D4AF37",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "'Montserrat', sans-serif",
    fontSize: "13px",
  },
};

// 💡 Add focus/hover interactivity via JS (since :focus-within not supported in inline styles)
// We'll enhance inputGroup with onFocus/onBlur
export default AdminLogin;