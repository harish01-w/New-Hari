import React, { useState } from 'react';
import AdminLayouts from './AdminLayouts';
import API_BASE_URL from './apiConfig';
import localforage from 'localforage';

const Admin_Reports = () => {
  const [formData, setFormData] = useState({
    fromDate: '',
    toDate: ''
  });

  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearch = async () => {
    setIsLoading(true);
    setError(null);
    setSummary(null);
    
    try {
      // Get JWT token from localforage
      const token = await localforage.getItem('jwtToken');
      
      if (!token) {
        setError('Authentication required. Please login to view reports.');
        setIsLoading(false);
        // Redirect to admin login after 2 seconds
        setTimeout(() => {
          window.location.href = '/#/AdminLogin';
        }, 2000);
        return;
      }

      // Build query parameters
      const params = new URLSearchParams();
      if (formData.fromDate) {
        params.append('fromDate', formData.fromDate);
      }
      if (formData.toDate) {
        params.append('toDate', formData.toDate);
      }

      console.log('Calling API with params:', params.toString());
      
      // Call API
      const response = await fetch(
        `${API_BASE_URL}api/Category/GetCustomerVisitReport?${params.toString()}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Handle 401 Unauthorized
      if (response.status === 401) {
        await localforage.removeItem('jwtToken');
        setError('Your session has expired. Redirecting to login...');
        setIsLoading(false);
        // Redirect to admin login
        setTimeout(() => {
          window.location.href = '/#/AdminLogin';
        }, 2000);
        return;
      }

      const data = await response.json();

      if (response.ok && data.statusCode === 200) {
        // Filter by customer name if provided (client-side filtering)
        let filteredData = data.data || [];
        
        if (formData.customerName && formData.customerName.trim() !== '') {
          const searchTerm = formData.customerName.toLowerCase().trim();
          filteredData = filteredData.filter(item => 
            item.customerName?.toLowerCase().includes(searchTerm) ||
            item.email?.toLowerCase().includes(searchTerm)
          );
        }

        // Transform data for display
        const transformedResults = filteredData.map(item => ({
          customerName: item.customerName || 'Unknown',
          email: item.email || 'N/A',
          phoneNumber: item.mobileNum || 'Not Provided',
          visitedCount: item.totalLogins || 0,
          customerId: item.customerId,
          firstLogin: item.firstLogin,
          lastLogin: item.lastLogin
        }));

        setResults(transformedResults);
        setSummary(data.summary);
        
        console.log('API Response:', data);
      } else {
        setError(data.statusDesc || 'Failed to fetch customer visit report');
        setResults([]);
        setSummary(null);
      }
    } catch (err) {
      console.error('Error fetching customer visit report:', err);
      setError('An error occurred while fetching the report. Please try again.');
      setResults([]);
      setSummary(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      fromDate: '',
      toDate: ''
    });
    setResults([]);
    setSummary(null);
    setError(null);
  };

  // === STYLES ===
  const styles = {
    container: {
      marginTop: "10px",
      padding: "20px",
    },
    titleContainer: {
      padding: "2px",
      borderRadius: "4px",
      textAlign: "left",
      marginBottom: "20px",
    },
    title: {
      color: "#D4AF37",
      fontWeight: "900",
      fontSize: "24px",
      marginBottom: "5px",
      fontFamily: "'Playfair Display', serif",
    },
    filterContainer: {
      display: "flex",
      flexDirection: "column",
      gap: "15px",
      marginBottom: "20px",
      backgroundColor: "#fff",
      padding: "20px",
      borderRadius: "8px",
      boxShadow: "0 2px 8px rgba(212, 175, 55, 0.2)",
    },
    filterRow: {
      display: "flex",
      flexWrap: "nowrap",
      gap: "15px",
      alignItems: "center",
      justifyContent: "center",
    },
    filterGroup: {
      display: "flex",
      alignItems: "center",
     
      flex: "0 0 auto",
    },
    filterLabel: {
      fontWeight: "600",
      fontSize: "14px",
      minWidth: "80px",
      color: "#333",
      whiteSpace: "nowrap",
      fontFamily: "'Lora', serif",
    },
    input: {
      width: "180px",
      padding: "10px 14px",
      borderRadius: "8px",
      border: "1px solid #ddd",
      fontSize: "14px",
      transition: "all 0.3s",
      fontFamily: "'Lora', serif",
      backgroundColor: "#fff",
      color: "#666",
      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    },
    buttonGroup: {
      display: "flex",
      gap: "15px",
      marginLeft: "0",
    },
    searchButton: {
      backgroundColor: "#D4AF37",
      border: "none",
      color: "#000",
      cursor: "pointer",
      padding: "12px 32px",
      fontWeight: "bold",
      fontSize: "16px",
      borderRadius: "30px",
      transition: "all 0.3s",
      boxShadow: "0 4px 8px rgba(212, 175, 55, 0.3)",
      fontFamily: "'Lora', serif",
      textTransform: "capitalize",
      minWidth: "120px",
    },
    resetButton: {
      backgroundColor: "#6c757d",
      border: "none",
      color: "white",
      cursor: "pointer",
      padding: "12px 32px",
      fontWeight: "bold",
      fontSize: "16px",
      borderRadius: "30px",
      transition: "all 0.3s",
      fontFamily: "'Lora', serif",
      textTransform: "capitalize",
      minWidth: "120px",
      boxShadow: "0 4px 8px rgba(108, 117, 125, 0.3)",
    },
    tableContainer: {
      maxHeight: "400px",
      overflowY: "auto",
      marginBottom: "40px",
      border: "2px solid #D4AF37",
      borderRadius: "8px",
      boxShadow: "0 2px 8px rgba(212, 175, 55, 0.2)",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
    },
    th: {
      backgroundColor: "#D4AF37",
      color: "#fff",
      textAlign: "center",
      fontSize: "14px",
      padding: "12px",
      position: "sticky",
      top: 0,
      zIndex: "1",
      whiteSpace: "nowrap",
      fontWeight: "bold",
      fontFamily: "'Lora', serif",
    },
    td: {
      padding: "10px",
      border: "1px solid #e0e0e0",
      textAlign: "left",
      fontSize: "13px",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
      fontFamily: "'Lora', serif",
    },
    tdCenter: {
      textAlign: "center",
      padding: "10px",
      border: "1px solid #e0e0e0",
      fontSize: "13px",
      fontFamily: "'Lora', serif",
    },
    noDataRow: {
      textAlign: "center",
      color: "#666",
      fontStyle: "italic",
      padding: "2rem",
      fontFamily: "'Lora', serif",
    },
    summaryContainer: {
      marginTop: "15px",
      padding: "15px",
      backgroundColor: "#fff",
      borderRadius: "6px",
      textAlign: "center",
      boxShadow: "0 2px 8px rgba(212, 175, 55, 0.2)",
    },
    summaryText: {
      fontWeight: "bold",
      color: "black",
      margin: 0,
      fontSize: "14px",
      fontFamily: "'Lora', serif",
    },
    errorContainer: {
      backgroundColor: '#fee',
      border: '1px solid #fcc',
      borderRadius: '6px',
      padding: '12px 16px',
      marginBottom: '15px',
      color: '#c33',
      fontSize: '14px',
      fontFamily: "'Lora', serif"
    },
    summaryGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '20px',
      marginBottom: '20px',
      padding: '0',
    },
    summaryCard: {
      backgroundColor: '#fff',
      padding: '15px 20px',
      borderRadius: '8px',
     
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      boxShadow: '0 2px 6px rgba(212, 175, 55, 0.15)',
    },
    summaryLabel: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#333',
      fontFamily: "'Lora', serif",
    },
    summaryValue: {
      fontSize: '16px',
      fontWeight: 'bold',
      color: '#D4AF37',
      fontFamily: "'Lora', serif",
    }
  };

  return (
    <>
    <AdminLayouts />
     <div style={styles.container}>
      <div style={styles.titleContainer}>
        
      </div>

      {/* Error Message */}
      {error && (
        <div style={styles.errorContainer}>
          {error}
        </div>
      )}

      {/* Filter Section */}
      <div style={styles.filterContainer}>
        {/* Single Row for All Filters and Buttons */}
        <div style={styles.filterRow}>
       

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>From Date:</label>
            <input
              type="date"
              name="fromDate"
              value={formData.fromDate}
              onChange={handleInputChange}
              style={styles.input}
              onFocus={(e) => {
                e.target.style.borderColor = '#D4AF37';
                e.target.style.boxShadow = '0 0 0 3px rgba(212, 175, 55, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#ddd';
                e.target.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
              }}
            />
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>To Date:</label>
            <input
              type="date"
              name="toDate"
              value={formData.toDate}
              onChange={handleInputChange}
              style={styles.input}
              onFocus={(e) => {
                e.target.style.borderColor = '#D4AF37';
                e.target.style.boxShadow = '0 0 0 3px rgba(212, 175, 55, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#ddd';
                e.target.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
              }}
            />
          </div>

          {/* Buttons in the same row */}
          <div style={styles.buttonGroup}>
            <button 
              onClick={handleSearch} 
              style={styles.searchButton}
              disabled={isLoading}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#B8941E';
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 12px rgba(212, 175, 55, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#D4AF37';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 8px rgba(212, 175, 55, 0.3)';
              }}
            >
              {isLoading ? 'Searching...' : 'Search'}
            </button>
            <button 
              onClick={handleReset} 
              style={styles.resetButton}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#5a6268';
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 12px rgba(108, 117, 125, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#6c757d';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 8px rgba(108, 117, 125, 0.3)';
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Summary Grid - Above Table */}
      {results.length > 0 && (
        <div style={styles.summaryGrid}>
          <div style={styles.summaryCard}>
            <span style={styles.summaryLabel}>Total Customers:</span>
            <span style={styles.summaryValue}>{results.length}</span>
          </div>
          <div style={styles.summaryCard}>
            <span style={styles.summaryLabel}>Total Logins:</span>
            <span style={styles.summaryValue}>
              {results.reduce((sum, item) => sum + item.visitedCount, 0)}
            </span>
          </div>
          <div style={styles.summaryCard}>
            <span style={styles.summaryLabel}>Avg Logins/Customer:</span>
            <span style={styles.summaryValue}>
              {results.length > 0 
                ? Math.round(results.reduce((sum, item) => sum + item.visitedCount, 0) / results.length)
                : 0
              }
            </span>
          </div>
        </div>
      )}

      {/* Results Table */}
      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>SL NO</th>
              <th style={styles.th}>Customer Name</th>
              <th style={styles.th}>Phone Number</th>
              <th style={styles.th}>No of Visited Count</th>
            </tr>
          </thead>
          <tbody>
            {results.length === 0 ? (
              <tr>
                <td colSpan="4" style={styles.noDataRow}>
                  No customer data found.
                </td>
              </tr>
            ) : (
              results.map((item, index) => (
                <tr key={index} style={{ backgroundColor: index % 2 === 0 ? "#f9f9f9" : "#fff" }}>
                  <td style={styles.tdCenter}>{index + 1}</td>
                  <td style={styles.td}>{item.customerName}</td>
                  <td style={styles.td}>{item.phoneNumber}</td>
                  <td style={styles.tdCenter}>{item.visitedCount}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

     
    
      
    
    </div>
    </>
   
  );
};

export default Admin_Reports;