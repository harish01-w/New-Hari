import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_BASE_URL from './apiConfig';
import AdminLayouts from './AdminLayouts';
import { FiTrash, FiPlus, FiX, FiEdit, FiSave, FiEye } from "react-icons/fi";
import localforage from "localforage";

const Admin_Customer = () => {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [otpResults, setOtpResults] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    address: '',
    city: '',
    state: '',
    pinCode: ''
  });

  // Fetch customers on component mount
  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const token = await localforage.getItem('adminToken') || localStorage.getItem('adminToken');
      const response = await axios.get(`${API_BASE_URL}api/Admin/GetAllCustomers`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data.statusCode === 200) {
        setCustomers(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      alert('Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!newCustomer.firstName.trim()) {
      alert('Please enter first name');
      return;
    }
    if (!newCustomer.phoneNumber.trim()) {
      alert('Please enter phone number');
      return;
    }
    if (!/^\d{10}$/.test(newCustomer.phoneNumber)) {
      alert('Phone number must be exactly 10 digits');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const token = await localforage.getItem('adminToken') || localStorage.getItem('adminToken');
      const customerData = {
        companyId: 1,
        firstName: newCustomer.firstName,
        lastName: newCustomer.lastName,
        email: newCustomer.email,
        phoneNumber: newCustomer.phoneNumber,
        address: newCustomer.address,
        city: newCustomer.city,
        state: newCustomer.state,
        pinCode: newCustomer.pinCode
      };

      const response = await axios.post(`${API_BASE_URL}api/Admin/CreateCustomer`, customerData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data.statusCode === 200) {
        alert('✅ Customer created successfully!');
        setNewCustomer({
          firstName: '',
          lastName: '',
          email: '',
          phoneNumber: '',
          address: '',
          city: '',
          state: '',
          pinCode: ''
        });
        setShowCreateForm(false);
        fetchCustomers(); // Refresh the list
      }
    } catch (error) {
      console.error('Error creating customer:', error);
      alert('Failed to create customer: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectCustomer = (customerId) => {
    setSelectedCustomers(prev => {
      if (prev.includes(customerId)) {
        return prev.filter(id => id !== customerId);
      } else {
        return [...prev, customerId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedCustomers.length === customers.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(customers.map(customer => customer.id));
    }
  };

  const generateOTP = async () => {
    if (selectedCustomers.length === 0) {
      alert('Please select at least one customer');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = await localforage.getItem('adminToken') || localStorage.getItem('adminToken');
      const otpPromises = selectedCustomers.map(async (customerId) => {
        const customer = customers.find(c => c.id === customerId);
        try {
          const response = await axios.post(`${API_BASE_URL}api/Admin/GenerateOTP`, {
            customerId: customerId,
            phoneNumber: customer.phoneNumber
          }, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          return {
            customerId,
            customerName: `${customer.firstName} ${customer.lastName}`,
            phoneNumber: customer.phoneNumber,
            otp: response.data.data?.otp || Math.floor(100000 + Math.random() * 900000).toString(),
            status: 'Success'
          };
        } catch (error) {
          return {
            customerId,
            customerName: `${customer.firstName} ${customer.lastName}`,
            phoneNumber: customer.phoneNumber,
            otp: 'Failed',
            status: 'Error'
          };
        }
      });

      const results = await Promise.all(otpPromises);
      setOtpResults(results);
    } catch (error) {
      console.error('Error generating OTPs:', error);
      alert('Failed to generate OTPs');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewCustomer(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setNewCustomer({
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      address: '',
      city: '',
      state: '',
      pinCode: ''
    });
    setShowCreateForm(false);
  };

  return (
    <>
      <AdminLayouts />
      <div style={styles.container}>
        {/* Header */}
        <h1 style={styles.title}>Customer Management</h1>

        {/* Create Customer Form */}
        <div style={styles.formContainer}>
          <div style={styles.formHeader}>
            <h2 style={styles.formTitle}>
              {showCreateForm ? 'Create New Customer' : 'Customer Operations'}
            </h2>
            <button 
              style={styles.addButton}
              onClick={() => setShowCreateForm(!showCreateForm)}
              disabled={isSubmitting}
            >
              {showCreateForm ? <FiX /> : <FiPlus />}
              {showCreateForm ? 'Cancel' : 'Add Customer'}
            </button>
          </div>

          {showCreateForm && (
            <form onSubmit={handleCreateCustomer}>
              <div style={styles.filterRow}>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={newCustomer.firstName}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="Enter first name"
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={newCustomer.lastName}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="Enter last name"
                    disabled={isSubmitting}
                  />
                </div>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>Phone Number *</label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={newCustomer.phoneNumber}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="10-digit number"
                    maxLength="10"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div style={styles.filterRow}>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={newCustomer.email}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="Enter email address"
                    disabled={isSubmitting}
                  />
                </div>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>City</label>
                  <input
                    type="text"
                    name="city"
                    value={newCustomer.city}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="Enter city"
                    disabled={isSubmitting}
                  />
                </div>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>State</label>
                  <input
                    type="text"
                    name="state"
                    value={newCustomer.state}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="Enter state"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div style={styles.filterRow}>
                <div style={{...styles.filterGroup, flex: 2}}>
                  <label style={styles.filterLabel}>Address</label>
                  <input
                    type="text"
                    name="address"
                    value={newCustomer.address}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="Enter full address"
                    disabled={isSubmitting}
                  />
                </div>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>PIN Code</label>
                  <input
                    type="text"
                    name="pinCode"
                    value={newCustomer.pinCode}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="6-digit PIN"
                    maxLength="6"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div style={styles.formActions}>
                <button 
                  type="submit" 
                  style={styles.addButton} 
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Creating...' : 'Create Customer'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Customer List */}
        <div style={styles.tableContainer}>
          <div style={styles.tableHeader}>
            <div style={styles.tableHeaderLeft}>
              <h2 style={styles.tableTitle}>
                Customer Directory ({customers.length} Total)
              </h2>
            </div>
            <div style={styles.tableActions}>
              <button 
                style={styles.btnSecondary}
                onClick={handleSelectAll}
                disabled={loading}
              >
                {selectedCustomers.length === customers.length ? 'Deselect All' : 'Select All'}
              </button>
              <button 
                style={{
                  ...styles.addButton,
                  backgroundColor: selectedCustomers.length === 0 ? '#ccc' : '#9C27B0',
                  cursor: selectedCustomers.length === 0 ? 'not-allowed' : 'pointer'
                }}
                onClick={generateOTP}
                disabled={selectedCustomers.length === 0 || isSubmitting}
              >
                <FiEye />
                Generate OTP ({selectedCustomers.length})
              </button>
            </div>
          </div>

          {loading ? (
            <div style={styles.noDataRow}>Loading customers...</div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>
                      <input
                        type="checkbox"
                        checked={selectedCustomers.length === customers.length && customers.length > 0}
                        onChange={handleSelectAll}
                        style={styles.checkbox}
                      />
                    </th>
                    <th style={styles.th}>ID</th>
                    <th style={styles.th}>Customer Name</th>
                    <th style={styles.th}>Email</th>
                    <th style={styles.th}>Phone Number</th>
                    <th style={styles.th}>Location</th>
                    <th style={styles.th}>Registration Date</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td style={styles.td}>
                        <input
                          type="checkbox"
                          checked={selectedCustomers.includes(customer.id)}
                          onChange={() => handleSelectCustomer(customer.id)}
                          style={styles.checkbox}
                        />
                      </td>
                      <td style={styles.td}>{customer.id}</td>
                      <td style={{...styles.td, ...styles.tdLeft}}>
                        <div style={styles.customerName}>
                          {`${customer.firstName} ${customer.lastName || ''}`}
                        </div>
                      </td>
                      <td style={styles.td}>{customer.email || 'N/A'}</td>
                      <td style={styles.td}>
                        <span style={styles.phoneNumber}>{customer.phoneNumber}</span>
                      </td>
                      <td style={styles.td}>
                        {customer.city && customer.state 
                          ? `${customer.city}, ${customer.state}` 
                          : customer.city || customer.state || 'N/A'}
                      </td>
                      <td style={styles.td}>
                        {customer.createdDate 
                          ? new Date(customer.createdDate).toLocaleDateString('en-IN')
                          : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {customers.length === 0 && !loading && (
                <div style={styles.noDataRow}>
                  No customers found. Create your first customer using the form above.
                </div>
              )}
            </div>
          )}
        </div>

        {/* OTP Results */}
        {otpResults.length > 0 && (
          <div style={styles.otpContainer}>
            <div style={styles.otpHeader}>
              <h2 style={styles.otpTitle}>🔐 OTP Generation Results</h2>
              <button 
                style={styles.btnSecondary}
                onClick={() => setOtpResults([])}
              >
                <FiX /> Clear Results
              </button>
            </div>
            
            <div style={styles.otpGrid}>
              {otpResults.map((result, index) => (
                <div key={index} style={styles.otpCard}>
                  <div style={styles.otpCustomerInfo}>
                    <div style={styles.otpCustomerName}>{result.customerName}</div>
                    <div style={styles.otpPhone}>{result.phoneNumber}</div>
                  </div>
                  <div style={styles.otpCodeContainer}>
                    <div style={{
                      ...styles.otpCode,
                      color: result.status === 'Success' ? '#10b981' : '#ef4444'
                    }}>
                      {result.status === 'Success' ? `OTP: ${result.otp}` : 'Generation Failed'}
                    </div>
                    <div style={{
                      ...styles.otpStatus,
                      color: result.status === 'Success' ? '#10b981' : '#ef4444'
                    }}>
                      {result.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

const styles = {
  container: {
    padding: "20px",
    fontFamily: "'Lora', serif",
    color: "#1a1a1a",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  title: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: "25px",
    fontFamily: "'Playfair Display', serif",
    textAlign: "center",
  },
  formContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    backdropFilter: "blur(6px)",
    WebkitBackdropFilter: "blur(6px)",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "25px",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(212, 175, 55, 0.2)",
  },
  formHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    paddingBottom: "12px",
    borderBottom: "2px solid rgba(212, 175, 55, 0.2)",
  },
  formTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#1a1a1a",
    fontFamily: "'Playfair Display', serif",
    margin: 0,
  },
  filterRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    alignItems: "flex-end",
    marginBottom: "15px",
  },
  filterGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    flex: "1 1 160px",
    minWidth: "140px",
  },
  filterLabel: {
    fontWeight: "600",
    fontSize: "12px",
    color: "#333",
    fontFamily: "'Lora', serif",
  },
  input: {
    width: "100%",
    padding: "8px 10px",
    fontSize: "13px",
    borderRadius: "8px",
    border: "1px solid rgba(212, 175, 55, 0.3)",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    fontFamily: "'Lora', serif",
    color: "#1a1a1a",
    boxSizing: "border-box",
    transition: "all 0.3s ease",
  },
  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "15px",
  },
  addButton: {
    padding: "10px 20px",
    backgroundColor: "#D4AF37",
    color: "#000",
    border: "none",
    borderRadius: "28px",
    fontSize: "13px",
    fontWeight: "700",
    fontFamily: "'Montserrat', sans-serif",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(212, 175, 55, 0.3)",
    minWidth: "120px",
    whiteSpace: "nowrap",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  btnSecondary: {
    padding: "8px 16px",
    backgroundColor: "#f5f5f5",
    color: "#666",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "'Lora', serif",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  tableContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    backdropFilter: "blur(6px)",
    WebkitBackdropFilter: "blur(6px)",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(212, 175, 55, 0.2)",
    marginBottom: "25px",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 20px",
    backgroundColor: "rgba(212, 175, 55, 0.1)",
    borderBottom: "1px solid rgba(212, 175, 55, 0.2)",
  },
  tableHeaderLeft: {
    flex: 1,
  },
  tableTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#1a1a1a",
    fontFamily: "'Playfair Display', serif",
    margin: 0,
  },
  tableActions: {
    display: "flex",
    gap: "10px",
    alignItems: "center",
  },
  tableWrapper: {
    maxHeight: "400px",
    overflowY: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontFamily: "'Lora', serif",
  },
  th: {
    backgroundColor: "#D4AF37",
    color: "#000",
    textAlign: "center",
    fontSize: "13px",
    fontWeight: "700",
    padding: "12px 8px",
    fontFamily: "'Playfair Display', serif",
    position: "sticky",
    top: 0,
    zIndex: 10,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  td: {
    padding: "12px 8px",
    textAlign: "center",
    fontSize: "12px",
    border: "1px solid rgba(212, 175, 55, 0.15)",
    backgroundColor: "#fff",
    fontFamily: "'Lora', serif",
  },
  tdLeft: {
    textAlign: "left",
    paddingLeft: "15px",
  },
  customerName: {
    fontWeight: "600",
    color: "#1a1a1a",
    fontSize: "13px",
  },
  phoneNumber: {
    fontFamily: "'Montserrat', monospace",
    fontWeight: "600",
    color: "#D4AF37",
    fontSize: "12px",
  },
  checkbox: {
    width: "16px",
    height: "16px",
    cursor: "pointer",
    accentColor: "#D4AF37",
  },
  noDataRow: {
    textAlign: "center",
    padding: "40px 20px",
    color: "#666",
    fontStyle: "italic",
    fontSize: "14px",
    fontFamily: "'Lora', serif",
  },
  otpContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    backdropFilter: "blur(6px)",
    WebkitBackdropFilter: "blur(6px)",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(212, 175, 55, 0.2)",
  },
  otpHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    paddingBottom: "12px",
    borderBottom: "2px solid rgba(212, 175, 55, 0.2)",
  },
  otpTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#1a1a1a",
    fontFamily: "'Playfair Display', serif",
    margin: 0,
  },
  otpGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "15px",
  },
  otpCard: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    padding: "16px",
    borderRadius: "10px",
    border: "1px solid rgba(212, 175, 55, 0.3)",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
    transition: "all 0.3s ease",
  },
  otpCustomerInfo: {
    marginBottom: "12px",
  },
  otpCustomerName: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#1a1a1a",
    fontFamily: "'Playfair Display', serif",
    marginBottom: "4px",
  },
  otpPhone: {
    fontSize: "12px",
    color: "#666",
    fontFamily: "'Montserrat', monospace",
    fontWeight: "600",
  },
  otpCodeContainer: {
    textAlign: "center",
    padding: "10px",
    backgroundColor: "rgba(212, 175, 55, 0.1)",
    borderRadius: "8px",
    border: "1px solid rgba(212, 175, 55, 0.2)",
  },
  otpCode: {
    fontSize: "16px",
    fontWeight: "700",
    fontFamily: "'Montserrat', monospace",
    marginBottom: "4px",
  },
  otpStatus: {
    fontSize: "11px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    fontFamily: "'Montserrat', sans-serif",
  },
};

export default Admin_Customer;