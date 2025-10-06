import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';

const Account = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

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

              {/* Password Row - Tight Spacing */}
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

// ✅ COMPACT STYLES
const styles = {
  page: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: "#f0f1deff",
    minHeight: "100vh",
    margin: 0,
    padding: 0,
  },

  main: {
    display: "flex",
    justifyContent: "center",
    padding: "20px 20px 20px", // reduced top/bottom
  },

  formCard: {
    width: "100%",
    maxWidth: "400px",
    padding: "24px 24px", // reduced from 30px
    backgroundColor: "#fff",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
    borderRadius: "8px",
    textAlign: "center",
  },

  heading: {
    fontSize: "20px",
    marginBottom: "5px", // reduced
    color: "#333",
  },

  subheading: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "10px", // reduced
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px", // tighter gap
    padding:"25px",
    minHeight:"300px",
  },

  inputGroup: {
    textAlign: "left",
  },

  label: {
    display: "block",
    marginBottom: "6px", // reduced
    fontSize: "14px",
    color: "#0d0d0dff",
  },

  input: {
    width: "100%",
    padding: "10px 12px", // slightly smaller
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
  },

  passwordRow: {
    display: "flex",
    gap: "50px", // reduced gap between password fields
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
    margin: "10px 0", // reduced
    fontSize: "12px",
  },

  link: {
    color: "#000",
    textDecoration: "none",
    fontWeight: "600",
    cursor: "pointer",
  },

  submitBtn: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#000",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    fontSize: "16px",
    cursor: "pointer",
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
  },
};

export default Account;