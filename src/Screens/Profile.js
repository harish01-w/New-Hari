// src/Screens/Profile.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import localforage from "localforage";

const Profile = () => {
  const [customerData, setCustomerData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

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

  // Fetch customer data on component mount
  useEffect(() => {
    const fetchCustomerData = async () => {
      try {
        const token = await localforage.getItem("jwtToken");
        if (!token) {
          setError("No authentication token found");
          setIsLoading(false);
          navigate("/account");
          return;
        }

        const data = getCustomerDataFromToken(token);
        if (data) {
          setCustomerData(data);
        } else {
          setError("Failed to decode customer data");
        }
      } catch (error) {
        console.error("Error fetching customer data:", error);
        setError("Error loading customer data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCustomerData();
  }, [navigate]);

  if (isLoading) {
    return (
      <>
        <Header />
        <div style={styles.pageWithBackground}>
          <main style={styles.main}>
            <div style={styles.profileCard}>
              <p>Loading your profile...</p>
            </div>
          </main>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div style={styles.pageWithBackground}>
          <main style={styles.main}>
            <div style={styles.profileCard}>
              <p style={styles.error}>{error}</p>
              <button 
                onClick={() => navigate("/account")}
                style={styles.backBtn}
              >
                Back to Account
              </button>
            </div>
          </main>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div style={styles.pageWithBackground}>
        <main style={styles.main}>
          <div style={styles.profileCard}>
            <h2 style={styles.heading}>My Profile</h2>
            <p style={styles.subheading}>Your personal information</p>

            <div style={styles.breadcrumb}>
              <span onClick={() => navigate("/")} style={styles.breadcrumbLink}>Home</span> 
              <span onClick={() => navigate("/account")} style={styles.breadcrumbLink}> My Account</span>
              <span style={styles.breadcrumbCurrent}> My Profile</span>
            </div>

            {customerData && (
              <div style={styles.profileInfo}>
                <div style={styles.infoSection}>
                  <h3 style={styles.sectionTitle}>Personal Information</h3>
                  <div style={styles.infoGrid}>
                    <div style={styles.infoItem}>
                      <label style={styles.infoLabel}>Full Name</label>
                      <p style={styles.infoValue}>{customerData.name || "Not provided"}</p>
                    </div>
                    <div style={styles.infoItem}>
                      <label style={styles.infoLabel}>Email Address</label>
                      <p style={styles.infoValue}>{customerData.email || "Not provided"}</p>
                    </div>
                    <div style={styles.infoItem}>
                      <label style={styles.infoLabel}>Mobile Number</label>
                      <p style={styles.infoValue}>{customerData.mobileNo || "Not provided"}</p>
                    </div>
                    <div style={styles.infoItem}>
                      <label style={styles.infoLabel}>Customer ID</label>
                      <p style={styles.infoValue}>{customerData.customerId || "Not available"}</p>
                    </div>
                  </div>
                </div>

                <div style={styles.infoSection}>
                  <h3 style={styles.sectionTitle}>Account Details</h3>
                  <div style={styles.infoGrid}>
                    <div style={styles.infoItem}>
                      <label style={styles.infoLabel}>Company ID</label>
                      <p style={styles.infoValue}>{customerData.companyId || "Not available"}</p>
                    </div>
                    <div style={styles.infoItem}>
                      <label style={styles.infoLabel}>Account Status</label>
                      <p style={styles.infoValue}>
                        <span style={styles.statusActive}>Active</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div style={styles.actionButtons}>
              <button 
                onClick={() => navigate("/account")}
                style={styles.backBtn}
              >
                Back to Account
              </button>
              <button 
                onClick={() => alert("Edit profile functionality coming soon!")}
                style={styles.editBtn}
              >
                Edit Profile
              </button>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </>
  );
};

const styles = {
  pageWithBackground: {
    fontFamily: "'Lora', serif",
    backgroundColor: "#fcfaf7",
    backgroundImage: "url('https://via.placeholder.com/1920x1080/f5f0e6/999999?text=Hari+Silk+Background')",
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
    alignItems: "center",
    padding: "40px 15px",
    minHeight: "70vh",
    background: "rgba(252, 250, 247, 0.85)",
  },

  profileCard: {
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

  heading: {
    fontSize: "24px",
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
    marginRight: "5px",
  },

  breadcrumbCurrent: {
    color: "#888",
    fontWeight: "500",
  },

  profileInfo: {
    margin: "30px 0",
  },

  infoSection: {
    marginBottom: "30px",
  },

  sectionTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: "15px",
    fontFamily: "'Playfair Display', serif",
    borderBottom: "1px solid #eee",
    paddingBottom: "8px",
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
  },

  infoItem: {
    marginBottom: "15px",
  },

  infoLabel: {
    display: "block",
    fontSize: "13px",
    color: "#666",
    marginBottom: "5px",
    fontFamily: "'Lora', serif",
    fontWeight: "500",
  },

  infoValue: {
    fontSize: "15px",
    color: "#1a1a1a",
    fontFamily: "'Lora', serif",
    margin: 0,
    padding: "8px 0",
  },

  statusActive: {
    color: "#2e7d32",
    backgroundColor: "rgba(46, 125, 50, 0.1)",
    padding: "4px 12px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "600",
  },

  actionButtons: {
    display: "flex",
    gap: "15px",
    marginTop: "30px",
    justifyContent: "flex-end",
  },

  backBtn: {
    padding: "10px 20px",
    backgroundColor: "#f0f0f0",
    color: "#333",
    border: "1px solid #ddd",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontFamily: "'Lora', serif",
    transition: "all 0.3s ease",
  },

  editBtn: {
    padding: "10px 20px",
    backgroundColor: "#D4AF37",
    color: "#000",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    fontFamily: "'Montserrat', sans-serif",
    transition: "all 0.3s ease",
  },

  error: {
    color: "#c62828",
    fontSize: "14px",
    textAlign: "center",
    padding: "20px",
  },
};

export default Profile;