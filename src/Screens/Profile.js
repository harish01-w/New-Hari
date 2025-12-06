// src/Screens/Profile.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import localforage from "localforage";
import axios from "axios";

const Profile = () => {
  const [customerData, setCustomerData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Function to fetch customer details from API
  const fetchCustomerDetails = async (customerId) => {
    try {
      // Get token from local storage
      const token = await localforage.getItem("jwtToken");
      
      // Call the GetCustomerFullDetails API
      const response = await axios.get(
        `https://vivifysoft.in/HariSilks/api/Category/GetCustomerFullDetails`,
        {
          params: {
            customerid: customerId
          },
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data && response.data.statusCode === 200) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || "Failed to fetch customer details");
      }
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };

  // Extract customer ID from token
  const getCustomerIdFromToken = (token) => {
    try {
      if (!token) return null;
      
      const tokenParts = token.split('.');
      if (tokenParts.length === 3) {
        const payload = JSON.parse(atob(tokenParts[1]));
        return payload.CustomerId;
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
        setIsLoading(true);
        setError("");
        
        // Get token from storage
        const token = await localforage.getItem("jwtToken");
        let customerId = null;

        // Try to get customer ID from token first
        if (token) {
          customerId = getCustomerIdFromToken(token);
        }

        // If no customer ID from token, try to get from localStorage or session
        if (!customerId) {
          // You can also store customerId directly in localStorage
          const storedCustomerId = await localforage.getItem("customerId");
          if (storedCustomerId) {
            customerId = storedCustomerId;
          }
        }

        if (!customerId) {
          // For testing, you can use a hardcoded ID or prompt user
          // In production, you should redirect to login
          console.warn("No customer ID found, using default for testing");
          // Uncomment the line below to redirect to login instead
          // navigate("/login");
          // return;
          
          // For testing purpose only - remove in production
          customerId = 2; // Default test customer ID
        }

        // Fetch customer details from API
        const apiData = await fetchCustomerDetails(customerId);
        
        // Format the data for display
        const formattedData = {
          name: apiData.name || "Not provided",
          email: apiData.email || "Not provided",
          mobileNo: apiData.mobileNo || "Not provided",
          customerId: apiData.id,
          companyId: apiData.companyId,
          isActive: apiData.isActive,
          crtDate: apiData.crtDate,
          // Store orders if you want to show order history later
          orders: apiData.orders || []
        };
        
        setCustomerData(formattedData);
        
      } catch (error) {
        console.error("Error fetching customer data:", error);
        
        // Show user-friendly error message
        if (error.response) {
          // The request was made and the server responded with a status code
          // that falls out of the range of 2xx
          setError(`Server Error: ${error.response.status} - ${error.response.data?.message || 'Please try again later.'}`);
        } else if (error.request) {
          // The request was made but no response was received
          setError("Network Error: Please check your internet connection.");
        } else {
          // Something happened in setting up the request that triggered an Error
          setError(error.message || "Error loading customer data");
        }

        // Fallback to token data if API fails
        try {
          const token = await localforage.getItem("jwtToken");
          if (token) {
            const tokenParts = token.split('.');
            if (tokenParts.length === 3) {
              const payload = JSON.parse(atob(tokenParts[1]));
              setCustomerData({
                name: payload.Name || "Not provided",
                email: payload.Email || "Not provided",
                mobileNo: payload.MobileNo || "Not provided",
                customerId: payload.CustomerId,
                companyId: payload.CompanyId,
                orders: []
              });
              setError(""); // Clear error if fallback works
            }
          }
        } catch (fallbackError) {
          console.error("Fallback also failed:", fallbackError);
        }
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
              <div style={styles.loadingContainer}>
                <div style={styles.spinner}></div>
                <p>Loading your profile...</p>
              </div>
            </div>
          </main>
        </div>
        <Footer />
      </>
    );
  }

  if (error && !customerData) {
    return (
      <>
        <Header />
        <div style={styles.pageWithBackground}>
          <main style={styles.main}>
            <div style={styles.profileCard}>
              <h2 style={styles.heading}>My Profile</h2>
              <div style={styles.errorCard}>
                <div style={styles.errorIcon}>⚠️</div>
                <h3 style={styles.errorTitle}>Unable to Load Profile</h3>
                <p style={styles.errorMessage}>{error}</p>
                <div style={styles.errorActions}>
                  <button 
                    onClick={() => window.location.reload()}
                    style={styles.retryBtn}
                  >
                    Try Again
                  </button>
                  <button 
                    onClick={() => navigate("/account")}
                    style={styles.backBtn}
                  >
                    Back to Account
                  </button>
                </div>
              </div>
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

            {error && (
              <div style={styles.warningBanner}>
                <span style={styles.warningIcon}>ℹ️</span>
                <span>Showing cached profile data</span>
              </div>
            )}

            {customerData && (
              <div style={styles.profileInfo}>
                <div style={styles.infoSection}>
                  <h3 style={styles.sectionTitle}>Personal Information</h3>
                  <div style={styles.infoGrid}>
                    <div style={styles.infoItem}>
                      <label style={styles.infoLabel}>Full Name</label>
                      <p style={styles.infoValue}>{customerData.name}</p>
                    </div>
                    <div style={styles.infoItem}>
                      <label style={styles.infoLabel}>Email Address</label>
                      <p style={styles.infoValue}>{customerData.email}</p>
                    </div>
                    <div style={styles.infoItem}>
                      <label style={styles.infoLabel}>Mobile Number</label>
                      <p style={styles.infoValue}>{customerData.mobileNo}</p>
                    </div>
                    <div style={styles.infoItem}>
                      <label style={styles.infoLabel}>Account Status</label>
                      <p style={styles.infoValue}>
                        <span style={customerData.isActive ? styles.statusActive : styles.statusInactive}>
                          {customerData.isActive ? "Active" : "Inactive"}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Order Summary Section - Optional */}
                {customerData.orders && customerData.orders.length > 0 && (
                  <div style={styles.infoSection}>
                    <h3 style={styles.sectionTitle}>Order Summary</h3>
                    <div style={styles.orderSummary}>
                      <div style={styles.summaryItem}>
                        <label style={styles.summaryLabel}>Total Orders</label>
                        <p style={styles.summaryValue}>{customerData.orders.length}</p>
                      </div>
                      <div style={styles.summaryItem}>
                        <label style={styles.summaryLabel}>Member Since</label>
                        <p style={styles.summaryValue}>
                          {customerData.crtDate ? new Date(customerData.crtDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          }) : 'Not available'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Customer ID Section - Optional */}
                <div style={styles.infoSection}>
                  <h3 style={styles.sectionTitle}>Account Details</h3>
                  <div style={styles.infoGrid}>
                    <div style={styles.infoItem}>
                      <label style={styles.infoLabel}>Customer ID</label>
                      <p style={styles.infoValue}>{customerData.customerId}</p>
                    </div>
                    {/* Add more fields if needed */}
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
                onClick={() => navigate("/edit-profile")}
                style={styles.editBtn}
              >
                Edit Profile
              </button>
              <button 
                onClick={() => navigate("/orders")}
                style={styles.ordersBtn}
              >
                View Orders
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

  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "60px 20px",
  },

  spinner: {
    border: "4px solid #f3f3f3",
    borderTop: "4px solid #D4AF37",
    borderRadius: "50%",
    width: "50px",
    height: "50px",
    animation: "spin 1s linear infinite",
    marginBottom: "20px",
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
    "&:hover": {
      textDecoration: "underline",
    },
  },

  breadcrumbCurrent: {
    color: "#888",
    fontWeight: "500",
  },

  warningBanner: {
    backgroundColor: "#e8f4fd",
    color: "#0c5460",
    padding: "12px 16px",
    borderRadius: "6px",
    marginBottom: "20px",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderLeft: "4px solid #17a2b8",
  },

  warningIcon: {
    fontSize: "18px",
  },

  profileInfo: {
    margin: "30px 0",
  },

  infoSection: {
    marginBottom: "30px",
    paddingBottom: "20px",
    borderBottom: "1px solid #f0f0f0",
  },

  sectionTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: "20px",
    fontFamily: "'Playfair Display', serif",
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "25px",
  },

  infoItem: {
    marginBottom: "15px",
  },

  infoLabel: {
    display: "block",
    fontSize: "13px",
    color: "#666",
    marginBottom: "8px",
    fontFamily: "'Lora', serif",
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },

  infoValue: {
    fontSize: "16px",
    color: "#1a1a1a",
    fontFamily: "'Lora', serif",
    margin: 0,
    padding: "8px 0",
    minHeight: "24px",
    fontWeight: "500",
  },

  statusActive: {
    color: "#2e7d32",
    backgroundColor: "rgba(46, 125, 50, 0.1)",
    padding: "6px 16px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "600",
    display: "inline-block",
  },

  statusInactive: {
    color: "#d32f2f",
    backgroundColor: "rgba(211, 47, 47, 0.1)",
    padding: "6px 16px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "600",
    display: "inline-block",
  },

  orderSummary: {
    display: "flex",
    gap: "30px",
    flexWrap: "wrap",
  },

  summaryItem: {
    minWidth: "150px",
  },

  summaryLabel: {
    fontSize: "13px",
    color: "#666",
    marginBottom: "5px",
    fontFamily: "'Lora', serif",
  },

  summaryValue: {
    fontSize: "18px",
    color: "#1a1a1a",
    fontWeight: "600",
    fontFamily: "'Playfair Display', serif",
  },

  actionButtons: {
    display: "flex",
    gap: "15px",
    marginTop: "30px",
    justifyContent: "flex-end",
    flexWrap: "wrap",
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
    minWidth: "120px",
    "&:hover": {
      backgroundColor: "#e0e0e0",
    },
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
    minWidth: "120px",
    "&:hover": {
      backgroundColor: "#c19b2e",
    },
  },

  ordersBtn: {
    padding: "10px 20px",
    backgroundColor: "#1a1a1a",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    fontFamily: "'Montserrat', sans-serif",
    transition: "all 0.3s ease",
    minWidth: "120px",
    "&:hover": {
      backgroundColor: "#333",
    },
  },

  errorCard: {
    textAlign: "center",
    padding: "40px 20px",
  },

  errorIcon: {
    fontSize: "48px",
    marginBottom: "20px",
  },

  errorTitle: {
    fontSize: "20px",
    color: "#c62828",
    marginBottom: "15px",
    fontFamily: "'Playfair Display', serif",
  },

  errorMessage: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "25px",
    lineHeight: "1.5",
  },

  errorActions: {
    display: "flex",
    gap: "15px",
    justifyContent: "center",
    flexWrap: "wrap",
  },

  retryBtn: {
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
    "&:hover": {
      backgroundColor: "#c19b2e",
    },
  },
};

// Add CSS animation for spinner
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(styleSheet);
}

export default Profile;