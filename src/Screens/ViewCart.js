import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from './HeaderLayouts';
import Footer from './FooterLayouts';
import axios from "axios";
import API_BASE_URL from "./apiConfig";
import localforage from "localforage";

const Checkout = () => {
  const [step, setStep] = useState(1); // 1: Cart, 2: Customer Details, 3: Order Confirmation
  const [cartItems, setCartItems] = useState([]);
  const [customerInfo, setCustomerInfo] = useState({
    firstName: "",
    lastName: "",
    contactNumber: "",
    whatsappNumber: "",
    email: "",
    address: "",
    city: "",
    district: "",
    state: "",
    pinCode: "",
    sameAsContact: false
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingItems, setUpdatingItems] = useState(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null); // Full API response
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({}); // Store field-specific errors

  const getFallbackImage = () => {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23f5f5f5'/%3E%3Cpath d='M40 30L30 40L40 50L50 40L40 30Z' fill='%23ddd'/%3E%3Ctext x='40' y='70' text-anchor='middle' font-family='Arial' font-size='8' fill='%23999'%3ENo Image%3C/text%3E%3C/svg%3E";
  };

  const getCustomerIdFromSession = () => {
    try {
      const customerId = sessionStorage.getItem("customerId");
      return customerId ? parseInt(customerId, 10) : null;
    } catch (error) {
      console.error('Error getting customerId from session:', error);
      return null;
    }
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchCartData = async () => {
    try {
      let customerId = getCustomerIdFromSession();
      if (!customerId) {
        customerId = await localforage.getItem("customerId");
      }

      if (!customerId) {
        setShowLoginModal(true);
        setLoading(false);
        return;
      }
      const token = await localforage.getItem("jwtToken");
      const response = await axios.get(
        `${API_BASE_URL}api/Category/GetCustomerCartDetails?customerId=${customerId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      const transformedItems = response.data?.data?.map(item => {
        const hasDiscount = item.discountPrice && item.discountPrice < item.price;
        const discountPercentage = hasDiscount
          ? Math.round(((item.price - item.discountPrice) / item.price) * 100)
          : 0;
        return {
          id: item.id,
          productId: item.productId,
          name: item.productName || "Product",
          price: item.discountPrice || item.productPrice || item.price || 0,
          originalPrice: item.price || item.productPrice || 0,
          image: item.productImage || item.imagePath?.split(',')[0] || getFallbackImage(),
          qty: item.quantity || 1,
          discountPercentage: discountPercentage,
          originalData: item
        };
      }) || [];
      setCartItems(transformedItems);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch cart:", err);
      if (err.response?.status === 404 || err.message?.includes("404")) {
        setCartItems([]);
        setError(null);
      } else {
        setError("Unable to load cart items. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCartData();
  }, []);


  const updateQuantity = async (id, newQty) => {
    if (newQty < 1) {
      removeFromCart(id);
      return;
    }
    try {
      setUpdatingItems(prev => new Set(prev).add(id));
      const token = await localforage.getItem("jwtToken");
      let customerId = getCustomerIdFromSession();
      if (!customerId) {
        customerId = await localforage.getItem("customerId");
      }
      const item = cartItems.find(i => i.id === id);
      setCartItems(prev =>
        prev.map(i => i.id === id ? { ...i, qty: newQty } : i)
      );
      const cartData = {
        companyId: 1,
        productId: parseInt(item.productId),
        customerIds: [parseInt(customerId)],
        quantity: newQty
      };
      await axios.post(`${API_BASE_URL}api/Category/AddToCart`, cartData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      await fetchCartData();
    } catch (error) {
      console.error("Failed to update quantity:", error);
      fetchCartData();
    } finally {
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const removeFromCart = async (cartId) => {
    try {
      const token = await localforage.getItem("jwtToken");
      setCartItems(prev => prev.filter(item => item.id !== cartId));
      await axios.post(
        `${API_BASE_URL}api/Category/DeleteCartItem`,
        { cartId: parseInt(cartId) },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      await fetchCartData();
    } catch (error) {
      console.error("Failed to remove from cart:", error);
      fetchCartData();
    }
  };

  // === Form Handlers ===
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCustomerInfo(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Clear field-specific error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }

    if (name === 'sameAsContact' && checked) {
      setCustomerInfo(prev => ({
        ...prev,
        whatsappNumber: prev.contactNumber
      }));
      if (fieldErrors.whatsappNumber) {
        setFieldErrors(prev => ({
          ...prev,
          whatsappNumber: null
        }));
      }
    }
    if (name === 'contactNumber' && customerInfo.sameAsContact) {
      setCustomerInfo(prev => ({
        ...prev,
        whatsappNumber: value
      }));
    }
  };

  const handleDeliveryOptionChange = (option) => {
    // Removed - no longer needed since we only support home delivery
  };

  const handleTermsCheckboxChange = (e) => {
    setTermsAccepted(e.target.checked);
  };

  // === VALIDATION ===
  const validateForm = () => {
    const requiredFields = [
      'firstName', 'contactNumber', 'whatsappNumber',
      'address', 'city', 'district', 'state', 'pinCode'
    ];

    const newFieldErrors = {};

    // Check required fields
    for (let field of requiredFields) {
      if (!customerInfo[field].trim()) {
        const fieldName = field.replace(/([A-Z])/g, ' $1').toLowerCase();
        newFieldErrors[field] = `Please fill in ${fieldName}`;
      }
    }

    // Contact number validation
    const contactNumberStr = customerInfo.contactNumber.toString().trim();
    if (contactNumberStr && !/^\d{10}$/.test(contactNumberStr)) {
      newFieldErrors.contactNumber = "Number must be exactly 10 digits.";
    }

    // WhatsApp number validation
    const whatsappNumberStr = customerInfo.whatsappNumber.toString().trim();
    if (whatsappNumberStr && !/^\d{10}$/.test(whatsappNumberStr)) {
      newFieldErrors.whatsappNumber = "Number must be exactly 10 digits.";
    }

    // PIN code validation
    const pinCodeStr = customerInfo.pinCode.toString().trim();
    if (pinCodeStr && !/^\d{6}$/.test(pinCodeStr)) {
      newFieldErrors.pinCode = "PIN code must be exactly 6 digits.";
    }

    // Set field errors
    setFieldErrors(newFieldErrors);

    // Check if there are any errors
    const hasErrors = Object.keys(newFieldErrors).length > 0;

    if (!termsAccepted) {
      setShowErrorModal(true);
      return false;
    }

    return !hasErrors;
  };

  const prepareOrderData = async () => {
    const customerId = getCustomerIdFromSession(); // Get customerId from session
    const products = cartItems.map(item => ({
      ProductId: parseInt(item.productId),
      Qty: item.qty
    }));
    const orderData = {
      CompanyId: 1,
      CustomerId: parseInt(customerId), // Add CustomerId here
      FirstName: customerInfo.firstName,
      LastName: customerInfo.lastName,
      PhoneNumber: customerInfo.contactNumber,
      AltPhoneNumber: customerInfo.whatsappNumber,
      EmailId: customerInfo.email || "no-email@example.com",
      Address: customerInfo.address,
      City: customerInfo.city,
      District: customerInfo.district,
      State: customerInfo.state,
      PINCode: customerInfo.pinCode,
      DeliveryType: 'Home Delivery', // Always home delivery now
      Products: products
    };
    return orderData;
  };

  // === PLACE ORDER ===
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setSubmitting(true);
    try {
      // Get customerId first to validate
      const customerId = getCustomerIdFromSession();
      if (!customerId) {
        throw new Error("Please login to place an order");
      }
      const orderData = await prepareOrderData();
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        throw new Error("Authentication token not found");
      }
      const response = await axios.post(
        `${API_BASE_URL}api/Category/PlaceOrder`,
        orderData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      );
      if (response.data.statusCode === 200) {
        await clearCart();
        setOrderDetails(response.data);
        setStep(3);
      } else {
        throw new Error(response.data.message || "Order failed");
      }
    } catch (err) {
      console.error("Failed to place order:", err);
      const msg = err.response?.data?.message || err.message || "Failed to place order. Please try again.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // === RENDER LOGIN REQUIRED MODAL ===
  const renderLoginModal = () => {
    if (!showLoginModal) return null;

    return (
      <div style={styles.popupOverlay}>
        <div style={isMobile ? styles.mobilePopupContent : styles.popupContent}>
          <h3 style={isMobile ? styles.mobilePopupTitle : styles.popupTitle}>Login Required</h3>
          <p style={isMobile ? styles.mobilePopupMessage : styles.popupMessage}>Please login to access your cart</p>
          <div style={isMobile ? styles.mobilePopupButtons : styles.popupButtons}>
            <button
              onClick={() => navigate("/account")}
              style={isMobile ? styles.mobileLoginButton : styles.loginButton}
            >
              Login to Your Account
            </button>
            <button
              onClick={() => setShowLoginModal(false)}
              style={isMobile ? styles.mobileCancelButton : styles.cancelButton}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  };

  const clearCart = async () => {
    try {
      const token = await localforage.getItem("jwtToken");
      const customerId = getCustomerIdFromSession();
      if (customerId) {
        await axios.post(
          `${API_BASE_URL}api/Category/ClearCart`,
          { customerId: parseInt(customerId) },
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
      }
    } catch (error) {
      console.error("Failed to clear cart:", error);
    }
  };

  // === Calculations ===
  const calculateItemTotal = (item) => item.price * item.qty;
  const getTotal = () => cartItems.reduce((sum, item) => sum + calculateItemTotal(item), 0);
  const getOriginalTotal = () => cartItems.reduce((sum, item) => sum + (item.originalPrice * item.qty), 0);
  const getTotalDiscount = () => getOriginalTotal() - getTotal();

  // === Render Functions ===
  const renderCartStep = () => (
    <div style={styles.content}>
      {/* Cart Items */}
      <div style={styles.cartItems}>
        {/* Table Header */}
        <div style={styles.tableHeader}>
          <div style={{ ...styles.headerCol, flex: '2.5', textAlign: 'left' }}>Product</div>
          {/* ✅ Hide Quantity header on mobile only */}
          <div
            style={{
              ...styles.headerCol,
              flex: '1',
              textAlign: 'center',
              display: isMobile ? 'none' : 'flex',
            }}
          >
            Quantity
          </div>
          <div style={{ ...styles.headerCol, flex: '1', textAlign: 'right' }}>Price</div>
          <div style={{ ...styles.headerCol, flex: '0.5', textAlign: 'center' }}>Action</div>
        </div>

        {cartItems.map((item) => (
          <div key={item.id} style={styles.cartRow}>
            {/* Product Column */}
            <div style={{ ...styles.productCol, flex: isMobile ? '1' : '2', width: '100%' }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: isMobile ? 'flex-start' : 'center',
                  gap: '12px',
                  width: '100%',
                }}
              >
                {/* Image */}
                <div style={styles.imageContainer}>
                  <img
                    src={item.image}
                    alt={item.name}
                    style={styles.itemImage}
                    onError={(e) => {
                      e.target.src = getFallbackImage();
                    }}
                  />
                  {item.discountPercentage > 0 && (
                    <div style={styles.discountBadgeOverlay}>
                      {item.discountPercentage}% OFF
                    </div>
                  )}
                </div>

                {/* Details + Mobile-only: Price & Qty */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
                    <div>
                      <h3 style={styles.itemName}>{item.name}</h3>
                      <p style={styles.unitPrice}>
                        ₹{item.price.toLocaleString('en-IN')} per item
                        {item.discountPercentage > 0 && (
                          <span style={styles.originalUnitPrice}>
                            ₹{item.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </p>
                    </div>

                    {/* ✅ Price inline ONLY on mobile */}
                    {isMobile && (
                      <div
                        style={{
                          textAlign: 'left',
                          flexShrink: 0,
                          marginRight: '12px',
                          marginTop: '25px',
                        }}
                      >
                        {renderItemPrice(item)}
                      </div>
                    )}
                  </div>

                  {/* ✅ Quantity controls BELOW image/name ONLY on mobile */}
                  {isMobile && (
                    <div style={{ marginTop: '8px' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'flex-start',
                          gap: '2px',
                        }}
                      >
                        <button
                          onClick={() => updateQuantity(item.id, item.qty - 1)}
                          style={{
                            ...styles.qtyBtn,
                            width: '20px',
                            height: '20px',
                            fontSize: '12px',
                            padding: '0',
                          }}
                          disabled={updatingItems.has(item.id)}
                        >
                          –
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) => updateQuantity(item.id, Number(e.target.value))}
                          style={{
                            ...styles.qtyInput,
                            width: '30px',
                            height: '20px',
                            fontSize: '11px',
                            textAlign: 'center',
                            padding: '0 2px',
                          }}
                          disabled={updatingItems.has(item.id)}
                        />
                        <button
                          onClick={() => updateQuantity(item.id, item.qty + 1)}
                          style={{
                            ...styles.qtyBtn,
                            width: '20px',
                            height: '20px',
                            fontSize: '12px',
                            padding: '0',
                          }}
                          disabled={updatingItems.has(item.id)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quantity Column — Desktop ONLY */}
            {!isMobile && (
              <div style={{ ...styles.quantityCol, flex: '1', textAlign: 'center' }}>
                <div style={styles.qtyControl}>
                  <button
                    onClick={() => updateQuantity(item.id, item.qty - 1)}
                    style={styles.qtyBtn}
                    disabled={updatingItems.has(item.id)}
                  >
                    –
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={item.qty}
                    onChange={(e) => updateQuantity(item.id, Number(e.target.value))}
                    style={styles.qtyInput}
                    disabled={updatingItems.has(item.id)}
                  />
                  <button
                    onClick={() => updateQuantity(item.id, item.qty + 1)}
                    style={styles.qtyBtn}
                    disabled={updatingItems.has(item.id)}
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Price Column — Desktop ONLY (mobile already handled above) */}
            {!isMobile && (
              <div style={{ ...styles.priceCol, flex: '1', justifyContent: 'flex-end' }}>
                {renderItemPrice(item)}
              </div>
            )}

            {/* Action Column */}
            <div
              style={{
                ...styles.actionCol,
                flex: isMobile ? '0' : '0.5',
                textAlign: 'center',
                marginLeft: isMobile ? 'auto' : 'unset',
                marginBottom: isMobile ? '8px' : '0',
              }}
            >
              <button
                onClick={() => removeFromCart(item.id)}
                style={{
                  ...styles.removeBtn,
                  fontSize: isMobile ? '15px' : '14px',
                  marginLeft: isMobile ? '8px' : '0',
                }}
                disabled={updatingItems.has(item.id)}
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <div style={styles.orderSummary}>
        <div style={styles.summaryHeader}>
          <h2 style={styles.summaryTitle}>Your Order</h2>
          <span style={styles.itemCount}>
            ({cartItems.length} Item{cartItems.length !== 1 ? 's' : ''})
          </span>
        </div>
        <div style={styles.summaryContent}>
          {getTotal() > 0 && getTotalDiscount() > 0 && (
            <>
              <div style={styles.summaryRow}>
                <span>Original Price</span>
                <span style={styles.originalTotal}>₹{getOriginalTotal().toLocaleString('en-IN')}</span>
              </div>
              <div style={styles.summaryRowDiscount}>
                <span>Discount</span>
                <span style={styles.discountAmount}>-₹{getTotalDiscount().toLocaleString('en-IN')}</span>
              </div>
            </>
          )}
          <div style={styles.summaryRow}>
            <span>Subtotal</span>
            <span>₹{getTotal().toLocaleString('en-IN')}</span>
          </div>
          <div style={styles.summaryRow}>
            <span>Shipping</span>
            <span>FREE</span>
          </div>
          <div style={styles.summaryRowTotal}>
            <strong>Total Amount</strong>
            <strong style={{ color: '#D4AF37' }}>₹{getTotal().toLocaleString('en-IN')}</strong>
          </div>
        </div>
        {/* Delivery Options - Home Delivery Only */}
        <div style={styles.deliverySection}>
          <h3 style={styles.deliveryTitle}>Delivery Option</h3>
          <div style={styles.deliveryOptions}>
            <div style={{ ...styles.deliveryOption, ...styles.deliveryOptionSelected }}>
              <div style={styles.deliveryIcon}>🚚</div>
              <div style={styles.deliveryText}>
                <div style={styles.deliveryLabel}>Home Delivery</div>
                <div style={styles.deliveryDesc}>Get it delivered to your doorstep</div>
              </div>
              <div style={styles.radioCircle}>
                <div style={styles.radioInner} />
              </div>
            </div>
          </div>
        </div>
        {/* Buttons with same width */}
        <div style={styles.summaryButtons}>
          <button
            onClick={() => setStep(2)}
            style={styles.checkoutBtn}
            disabled={cartItems.length === 0}
          >
            CHECKOUT
          </button>
          <button
            onClick={() => navigate('/')}
            style={styles.continueShoppingBtn}
          >
            ← Continue Shopping
          </button>
        </div>

      </div>
    </div>
  );

  const renderCustomerDetailsStep = () => (
    <div style={styles.formContainer}>
      <div style={styles.formContent}>
        <h2 style={styles.formMainTitle}>Fill Your Details</h2>

        {/* Display general error message */}
        {error && (
          <div style={styles.errorContainer}>
            <p style={styles.errorText}>{error}</p>
          </div>
        )}

        <form onSubmit={handlePlaceOrder}>
          {/* Two-column layout: side-by-side on desktop, stacked on mobile */}
          <div style={{
            display: 'flex',
            gap: isMobile ? '20px' : '25px',
            flexDirection: isMobile ? 'column' : 'row',
            marginBottom: '20px',
            width: '100%',
            boxSizing: 'border-box',
          }}>
            {/* Personal Information */}
            <div style={{ flex: 1, minWidth: isMobile ? '100%' : '0' }}>
              <div style={styles.formSection}>
                <h3 style={styles.sectionTitle}>Personal Information</h3>
                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      <strong>First Name*</strong>
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={customerInfo.firstName}
                      onChange={handleInputChange}
                      placeholder="Enter your first name"
                      style={{
                        ...styles.input,
                        ...(fieldErrors.firstName ? styles.inputError : {})
                      }}
                      required
                    />
                    {fieldErrors.firstName && (
                      <p style={styles.fieldError}>{fieldErrors.firstName}</p>
                    )}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      value={customerInfo.lastName}
                      onChange={handleInputChange}
                      placeholder="Enter your last name"
                      style={styles.input}
                    />
                  </div>
                </div>
                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      <strong>Contact Number*</strong>
                    </label>
                    <input
                      type="tel"
                      name="contactNumber"
                      value={customerInfo.contactNumber}
                      onChange={handleInputChange}
                      placeholder="Enter 10-digit mobile number"
                      style={{
                        ...styles.input,
                        ...(fieldErrors.contactNumber ? styles.inputError : {})
                      }}
                      maxLength="10"
                      required
                    />
                    {fieldErrors.contactNumber && (
                      <p style={styles.fieldError}>{fieldErrors.contactNumber}</p>
                    )}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      <strong>WhatsApp Number*</strong>
                    </label>
                    <input
                      type="tel"
                      name="whatsappNumber"
                      value={customerInfo.whatsappNumber}
                      onChange={handleInputChange}
                      placeholder="Enter 10-digit WhatsApp number"
                      style={{
                        ...styles.input,
                        ...(fieldErrors.whatsappNumber ? styles.inputError : {})
                      }}
                      maxLength="10"
                      required
                    />
                    {fieldErrors.whatsappNumber && (
                      <p style={styles.fieldError}>{fieldErrors.whatsappNumber}</p>
                    )}
                  </div>
                </div>
                <div style={styles.checkboxGroup}>
                  <input
                    type="checkbox"
                    name="sameAsContact"
                    checked={customerInfo.sameAsContact}
                    onChange={handleInputChange}
                    style={styles.checkbox}
                  />
                  <label style={styles.checkboxLabel}>Same as Contact Number</label>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={customerInfo.email}
                    onChange={handleInputChange}
                    placeholder="Enter your email address"
                    style={styles.input}
                  />
                </div>
              </div>
            </div>
            {/* Address Information */}
            <div style={{ flex: 1, minWidth: isMobile ? '100%' : '0' }}>
              <div style={styles.formSection}>
                <h3 style={styles.sectionTitle}>Address Information</h3>
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    <strong>House/Flat No., Building Name, Area*</strong>
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={customerInfo.address}
                    onChange={handleInputChange}
                    placeholder="Enter your (House/Flat No., Building Name)"
                    style={{
                      ...styles.input,
                      ...(fieldErrors.address ? styles.inputError : {})
                    }}
                    required
                  />
                  {fieldErrors.address && (
                    <p style={styles.fieldError}>{fieldErrors.address}</p>
                  )}
                </div>
                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      <strong>City*</strong>
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={customerInfo.city}
                      onChange={handleInputChange}
                      placeholder="City"
                      style={{
                        ...styles.input,
                        ...(fieldErrors.city ? styles.inputError : {})
                      }}
                      required
                    />
                    {fieldErrors.city && (
                      <p style={styles.fieldError}>{fieldErrors.city}</p>
                    )}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      <strong>District*</strong>
                    </label>
                    <input
                      type="text"
                      name="district"
                      value={customerInfo.district}
                      onChange={handleInputChange}
                      placeholder="Enter district"
                      style={{
                        ...styles.input,
                        ...(fieldErrors.district ? styles.inputError : {})
                      }}
                      required
                    />
                    {fieldErrors.district && (
                      <p style={styles.fieldError}>{fieldErrors.district}</p>
                    )}
                  </div>
                </div>
                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      <strong>State*</strong>
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={customerInfo.state}
                      onChange={handleInputChange}
                      placeholder="State"
                      style={{
                        ...styles.input,
                        ...(fieldErrors.state ? styles.inputError : {})
                      }}
                      required
                    />
                    {fieldErrors.state && (
                      <p style={styles.fieldError}>{fieldErrors.state}</p>
                    )}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      <strong>PIN Code*</strong>
                    </label>
                    <input
                      type="text"
                      name="pinCode"
                      value={customerInfo.pinCode}
                      onChange={handleInputChange}
                      placeholder="PIN Code"
                      style={{
                        ...styles.input,
                        ...(fieldErrors.pinCode ? styles.inputError : {})
                      }}
                      maxLength="6"
                      required
                    />
                    {fieldErrors.pinCode && (
                      <p style={styles.fieldError}>{fieldErrors.pinCode}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Product Summary Section */}
          <div style={styles.productSummarySection}>
            <h3 style={styles.sectionTitle}>Order Summary</h3>
            <div style={styles.productSummaryContainer}>
              {cartItems.map((item) => (
                <div key={item.id} style={styles.summaryItem}>
                  <div style={styles.summaryItemImage}>
                    <img
                      src={item.image}
                      alt={item.name}
                      style={styles.summaryItemImg}
                      onError={(e) => {
                        e.target.src = getFallbackImage();
                      }}
                    />
                  </div>
                  <div style={styles.summaryItemDetails}>
                    <div style={styles.summaryItemName}>{item.name}</div>
                    <div style={styles.summaryItemInfo}>
                      <span style={styles.summaryItemQty}>Qty: {item.qty}</span>
                      <span style={styles.summaryItemPrice}>₹{item.price.toLocaleString('en-IN')} each</span>
                    </div>
                  </div>
                  <div style={styles.summaryItemTotal}>
                    ₹{calculateItemTotal(item).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
              <div style={styles.summaryTotalRow}>
                <span style={styles.summaryTotalLabel}>Total Amount:</span>
                <span style={styles.summaryTotalAmount}>₹{getTotal().toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Purchase Rules */}
          <div style={styles.rulesContainer}>
            <span style={styles.rulesTitle}>Important Purchase Rules:</span>
            <span style={styles.ruleItem}>• <strong>Strict No-Return Policy:</strong> Saree returns/exchanges are not allowed once purchased.</span>
            <span style={styles.ruleItem}>• <strong>Opening Video Mandatory:</strong> To claim for any manufacturing defects or damages, an unedited parcel opening video is mandatory.</span>
            <span style={styles.ruleItem}>• <strong>24-Hour Notification:</strong> Any issues must be reported within 24 hours of delivery.</span>
          </div>
          {/* Terms and Conditions */}
          <div style={styles.termsSection}>
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={handleTermsCheckboxChange}
              style={styles.checkbox}
            />
            <label style={styles.termsLabel}>
              <strong>I agree to the </strong>
              <span
                style={styles.termsLink}
                onClick={() => setShowTermsModal(true)}
              >
                Terms and Conditions
              </span>
              <strong> and acknowledge that there is </strong>
              <span style={styles.noReturnNotice}>NO RETURN/EXCHANGE option *</span>
            </label>
          </div>
          <div style={styles.formActions}>
            <button
              type="button"
              onClick={() => setStep(1)}
              style={styles.backBtn}
            >
              Back
            </button>
            <button
              type="submit"
              style={{
                ...styles.placeOrderBtn,
                ...(submitting ? styles.submitBtnDisabled : {})
              }}
              disabled={submitting}
            >
              {submitting ? "Placing Order..." : `Place Order  ₹${getTotal().toLocaleString('en-IN')}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderOrderConfirmation = () => {
    if (!orderDetails) return null;
    return (
      <div style={styles.confirmationContainer}>
        <div style={styles.confirmationContent}>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <div style={{ fontSize: '50px', color: '#4CAF50', marginBottom: '10px' }}>✓</div>
            <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#222', margin: '0' }}>
              Order Confirmed!
            </h2>
            <p style={{ fontSize: '16px', color: '#666', marginTop: '12px', lineHeight: '1.5' }}>
              Thank you for your order! 🙏<br />
              We'll get in touch with you shortly to confirm the details.
            </p>
          </div>
          <div style={styles.confirmationButtons}>
            <button
              onClick={() => navigate('/')}
              style={styles.confirmationContinueBtn}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderProgressSteps = () => (
    <div style={styles.progressSteps}>
      {/* Step 1 */}
      <div
        style={{
          ...styles.progressStep,
          ...(step >= 1 ? styles.progressStepActive : {})
        }}
        onClick={() => step > 1 && setStep(1)}
      >
        <div style={{
          ...styles.stepNumber,
          ...(step >= 1 ? styles.stepNumberActive : {})
        }}>1</div>
        <div style={styles.stepLabel}>Shopping Bag</div>
      </div>
      {/* Line 1 (only show on desktop) */}
      {!isMobile && <div style={styles.progressLine}></div>}
      {/* Step 2 */}
      <div
        style={{
          ...styles.progressStep,
          ...(step >= 2 ? styles.progressStepActive : {})
        }}
        onClick={() => step > 2 && setStep(2)}
      >
        <div style={{
          ...styles.stepNumber,
          ...(step >= 2 ? styles.stepNumberActive : {})
        }}>2</div>
        <div style={styles.stepLabel}>Customer Details</div>
      </div>
      {/* Line 2 (only show on desktop) */}
      {!isMobile && <div style={styles.progressLine}></div>}
      {/* Step 3 */}
      <div
        style={{
          ...styles.progressStep,
          ...(step >= 3 ? styles.progressStepActive : {})
        }}
        onClick={() => step > 3 && setStep(3)}
      >
        <div style={{
          ...styles.stepNumber,
          ...(step >= 3 ? styles.stepNumberActive : {})
        }}>3</div>
        <div style={styles.stepLabel}>Confirmation</div>
      </div>
    </div>
  );

  // === RENDER ERROR MODAL ===
  const renderErrorModal = () => {
    if (!showErrorModal) return null;

    return (
      <div style={styles.modalOverlay}>
        <div style={styles.errorModalContent}>

          {/* HEADER */}
          <div style={styles.errorModalHeader}>
            <span style={styles.headerTitle}>Warning!</span>
            <button style={styles.closeBtn} onClick={() => setShowErrorModal(false)}>✖</button>
          </div>

          {/* BODY */}
          <div style={styles.errorModalBody}>
            {/* Red Error Icon */}
            <div style={styles.errorIcon}>✕</div>

            <p style={styles.errorMessage}>
              Please accept the Terms and acknowledge the No-Return policy to proceed.
            </p>

          </div>

          {/* FOOTER */}
          <div style={styles.errorModalFooter}>
            <button style={styles.okBtn} onClick={() => setShowErrorModal(false)}>OK</button>
            <button style={styles.cancelBtn} onClick={() => setShowErrorModal(false)}>Cancel</button>
          </div>

        </div>
      </div>
    );
  };

  const renderTermsModal = () => {
    if (!showTermsModal) return null;
    return (
      <div style={styles.modalOverlay}>
        <div style={styles.modalContent}>
          <div style={styles.modalHeader}>
            <h2 style={styles.modalTitle}>Terms and Conditions</h2>
            <button
              onClick={() => setShowTermsModal(false)}
              style={styles.closeButton}
            >
              ×
            </button>
          </div>
          <div style={styles.modalBody}>
            <p><strong>Welcome to Hari Silk Sarees.</strong> These Terms and Conditions govern your use of our website and services. Please read them carefully before placing an order.</p>
            <h3>1. Acceptance of Terms</h3>
            <p>By accessing or using our services, you agree to be bound by these terms. If you do not agree, please do not use our services.</p>
            <h3>2. Product Information</h3>
            <p>We make every effort to display our silk sarees and products as accurately as possible. However, slight variations in color, texture, and design may occur due to photographic lighting, monitor settings, and the handmade nature of our products.</p>
            <h3>3. Orders and Payments</h3>
            <p>All orders are subject to availability and confirmation of payment. We reserve the right to cancel any order at any time. Payments are processed securely through our payment gateway partners.</p>
            <h3>4. Shipping and Delivery</h3>
            <p>We aim to dispatch your order within 2-3 business days. Delivery times may vary based on your location. For silk sarees, we recommend choosing insured shipping for valuable items. Standard delivery usually takes 5-7 business days across India.</p>
            <h3>5. NO RETURNS & EXCHANGES POLICY</h3>
            <p><strong>Strict Policy:</strong> Due to the exclusive and delicate nature of handwoven silk products, we maintain a strict <strong>NO RETURN and NO EXCHANGE</strong> policy. Once a product is sold, it cannot be returned or exchanged under any circumstances except for proven manufacturing defects.</p>
            <p>In case of a manufacturing defect, you must provide opening video proof and notify us within 24 hours of delivery. The product must be in its original condition with all tags and packaging intact.</p>
            <h3>6. Care Instructions</h3>
            <p>Silk sarees require special care. We recommend dry cleaning only. Store in a cool, dry place away from direct sunlight. Use padded hangers for sarees and avoid folding for long periods to prevent creases.</p>
            <h3>7. Authenticity Guarantee</h3>
            <p>All our silk sarees come with authenticity certification. We guarantee the purity of silk and the quality of craftsmanship. Any claims regarding authenticity will be thoroughly investigated.</p>
            <h3>8. Custom Orders</h3>
            <p>For custom-designed sarees, please allow 4-6 weeks for completion. Custom orders cannot be cancelled once production has begun. A 50% advance is required for all custom orders.</p>
            <h3>9. Pricing and Availability</h3>
            <p>Prices are subject to change without notice. While we strive to maintain accurate stock levels, occasionally items may be out of stock. In such cases, we will notify you promptly and offer alternatives or refund.</p>
            <h3>10. Limitation of Liability</h3>
            <p>In no event shall Hari Silk Sarees be liable for any indirect, incidental, or consequential damages arising out of the use of our products beyond the cost of the product itself.</p>
            <h3>11. Policy Updates</h3>
            <p>We may update these terms from time to time. Continued use of the service constitutes acceptance of the updated terms.</p>
            <h3>12. Governing Law</h3>
            <p>These Terms are governed by the laws of India. Any disputes shall be resolved in the courts of [Your City], India.</p>
            <h3>13. Contact Information</h3>
            <p>For any queries regarding these terms or our products, please contact us at:<br />
              Email: info@harisilksarees.com<br />
              Phone: [Your Phone Number]<br />
              Address: [Your Store Address]</p>
          </div>
          <div style={styles.modalFooter}>
            <button
              onClick={() => setShowTermsModal(false)}
              style={styles.modalCloseBtn}
            >
              I Understand
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Helper function for item price display
  const renderItemPrice = (item) => {
    const hasDiscount = item.discountPercentage > 0;
    return (
      <div style={styles.priceContainer}>
        {hasDiscount ? (
          <>
            <div style={styles.originalPriceLine}>
              <span style={styles.originalPrice}>
                ₹{(item.originalPrice * item.qty).toLocaleString('en-IN')}
              </span>
              <span style={styles.discountBadge}>
                {item.discountPercentage}% OFF
              </span>
            </div>
            <span style={styles.discountPrice}>
              ₹{calculateItemTotal(item).toLocaleString('en-IN')}
            </span>
          </>
        ) : (
          <span style={styles.normalPrice}>
            ₹{calculateItemTotal(item).toLocaleString('en-IN')}
          </span>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <>
        <Header />
        <div style={styles.page}>
          <div style={styles.container}>
            <div style={styles.loading}>Loading...</div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div style={styles.page}>
        <div style={styles.container}>
          {renderProgressSteps()}
          {cartItems.length === 0 && step === 1 ? (
            <div style={styles.emptyCart}>
              <p style={styles.emptyText}>Your shopping bag is empty.</p>
              <button
                onClick={() => navigate('/')}
                style={styles.continueBtn}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              {step === 1 && renderCartStep()}
              {step === 2 && renderCustomerDetailsStep()}
              {step === 3 && renderOrderConfirmation()}
            </>
          )}
        </div>
      </div>
      <Footer />
      {renderTermsModal()}
      {renderErrorModal()}
      {renderLoginModal()}
    </>
  );
};

// ✅ Updated Styles (added error modal styles)
const styles = {
  // ADD THESE STYLES TO YOUR EXISTING STYLES OBJECT
  popupOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  popupContent: {
    backgroundColor: 'white',
    padding: '40px 30px',
    borderRadius: '12px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    textAlign: 'center',
    maxWidth: '380px',
    width: '100%',
    border: '1px solid #e0e0e0',
  },
  mobilePopupContent: {
    backgroundColor: 'white',
    padding: '30px 20px',
    borderRadius: '12px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    textAlign: 'center',
    width: '100%',
    maxWidth: '320px',
    border: '1px solid #e0e0e0',
  },
  popupTitle: {
    fontSize: '22px',
    fontWeight: 'bold',
    marginBottom: '15px',
    color: '#333',
    fontFamily: 'Arial, sans-serif',
  },
  mobilePopupTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '12px',
    color: '#333',
    fontFamily: 'Arial, sans-serif',
  },
  popupMessage: {
    fontSize: '16px',
    color: '#666',
    marginBottom: '30px',
    lineHeight: '1.5',
    fontFamily: 'Arial, sans-serif',
  },
  mobilePopupMessage: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '25px',
    lineHeight: '1.4',
    fontFamily: 'Arial, sans-serif',
  },
  popupButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    justifyContent: 'center',
  },
  mobilePopupButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    justifyContent: 'center',
  },
  loginButton: {
    padding: '14px 24px',
    backgroundColor: 'rgb(212, 175, 55)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '15px',
    width: '100%',
    fontFamily: 'Arial, sans-serif',
    letterSpacing: '0.5px',
  },
  mobileLoginButton: {
    padding: '12px 20px',
    backgroundColor: 'rgb(212, 175, 55)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    width: '100%',
    fontFamily: 'Arial, sans-serif',
  },
  cancelButton: {
    padding: '14px 24px',
    backgroundColor: 'transparent',
    color: '#666',
    border: '1px solid #ddd',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '15px',
    width: '100%',
    fontFamily: 'Arial, sans-serif',
    letterSpacing: '0.5px',
  },
  mobileCancelButton: {
    padding: '12px 20px',
    backgroundColor: 'transparent',
    color: '#666',
    border: '1px solid #ddd',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    width: '100%',
    fontFamily: 'Arial, sans-serif',
  },
  twoColumnLayout: {
    display: 'flex',
    gap: '25px',
    marginBottom: '20px',
    width: '100%',
    boxSizing: 'border-box',
  },
  column: {
    flex: 1,
    minWidth: '0',
    boxSizing: 'border-box',
  },
  leftColumn: {
    flex: 1,
    minWidth: '0',
    boxSizing: 'border-box',
  },
  rightColumn: {
    flex: 1,
    minWidth: '0',
    boxSizing: 'border-box',
  },
  page: {
    fontFamily: "'Playfair Display', serif",
    backgroundColor: "#fdfaf5",
    minHeight: "100vh",
    padding: "20px 0",
  },
  container: {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "0 15px",
    boxSizing: 'border-box',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '18px',
    color: '#666',
  },
  // Error styles
  errorContainer: {
    textAlign: 'center',
    padding: '12px 20px',
    backgroundColor: '#fff5f5',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    maxWidth: '800px',
    margin: '0 auto 20px',
    boxSizing: 'border-box',
    border: '1px solid #feb2b2',
  },
  errorText: {
    fontSize: '14px',
    color: '#c53030',
    margin: 0,
    fontWeight: '500',
  },
  fieldError: {
    fontSize: '12px',
    color: '#c53030',
    margin: '4px 0 0 0',
    fontWeight: '500',
  },
  inputError: {
    borderColor: '#fc8181',
    backgroundColor: '#fff5f5',
  },
  content: {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: "30px",
    width: '100%',
    boxSizing: 'border-box',
    flexDirection: 'row',
  },
  summaryButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    width: '100%',
    marginTop: '15px',
  },
  progressSteps: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '30px',
    padding: '15px 0',
    flexWrap: 'nowrap',
    overflowX: 'auto',
    boxSizing: 'border-box',
  },
  progressStep: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    color: '#999',
    cursor: 'pointer',
    transition: 'all 0.3s',
    minWidth: '80px',
    flexShrink: 0,
    boxSizing: 'border-box',
  },
  progressStepActive: {
    color: '#D4AF37',
  },
  stepNumber: {
    width: '35px',
    height: '35px',
    borderRadius: '50%',
    backgroundColor: '#f0f0f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    marginBottom: '6px',
    fontSize: '14px',
    transition: 'all 0.3s',
    boxSizing: 'border-box',
  },
  stepNumberActive: {
    backgroundColor: '#D4AF37',
    color: '#fff',
  },
  stepLabel: {
    fontSize: '12px',
    fontWeight: '600',
    textAlign: 'center',
    whiteSpace: 'nowrap',
  },
  progressLine: {
    width: '40px',
    height: '2px',
    backgroundColor: '#f0f0f0',
    margin: '0 8px',
    flexShrink: 0,
  },
  deliverySection: {
    margin: '15px 0',
    padding: '15px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    border: '1px solid #eee',
    boxSizing: 'border-box',
    width: '100%',
    overflow: 'hidden',
  },
  deliveryOptions: {
    display: 'flex',
    gap: '10px',
    width: '100%',
    boxSizing: 'border-box',
    flexDirection: 'row',
    '@media (max-width: 480px)': {
      flexDirection: 'column',
    }
  },
  deliveryOption: {
    flex: '1 1 auto',
    padding: '10px',
    backgroundColor: '#fff',
    borderRadius: '6px',
    border: '2px solid #eee',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s',
    minWidth: '0',
    boxSizing: 'border-box',
    overflow: 'hidden',
    '@media (max-width: 480px)': {
      flex: '1 1 100%',
    },
    '@media (min-width: 481px)': {
      flex: '1 1 calc(50% - 5px)',
    }
  },
  deliveryTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#222',
    marginBottom: '12px',
  },
  deliveryOptionSelected: {
    borderColor: '#D4AF37',
    backgroundColor: '#fffaf0',
  },
  deliveryIcon: {
    fontSize: '20px',
    flexShrink: 0,
    minWidth: '24px',
  },
  deliveryText: {
    flex: 1,
    minWidth: '0',
    overflow: 'hidden',
  },
  deliveryLabel: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#222',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  deliveryDesc: {
    fontSize: '11px',
    color: '#666',
    marginTop: '2px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  radioCircle: {
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    border: '2px solid #ddd',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioInner: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#D4AF37',
  },
  formContainer: {
    width: '100%',
    marginBottom: '30px',
    boxSizing: 'border-box',
  },
  formContent: {
    backgroundColor: "#fff",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    width: '100%',
    maxWidth: '900px',
    margin: '0 auto',
    boxSizing: 'border-box',
  },
  formMainTitle: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#222",
    marginBottom: "20px",
    borderBottom: "2px solid #D4AF37",
    paddingBottom: "10px",
    textAlign: 'center',
  },
  formSection: {
    marginBottom: "0",
    padding: "0",
    backgroundColor: "transparent",
    borderRadius: "0",
    width: '100%',
    height: '100%',
    boxSizing: 'border-box',
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#222",
    marginBottom: "15px",
    paddingBottom: "8px",
    borderBottom: "1px solid #f0f0f0",
  },
  formRow: {
    display: "flex",
    gap: "12px",
    marginBottom: "15px",
    width: '100%',
    boxSizing: 'border-box',
  },
  formGroup: {
    flex: "1",
    minWidth: '0',
    marginBottom: "15px",
    boxSizing: 'border-box',
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "600",
    color: "#222",
    marginBottom: "6px",
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #e0e0e0",
    borderRadius: "6px",
    fontSize: "14px",
    fontFamily: "'Playfair Display', serif",
    backgroundColor: '#fff',
    transition: 'all 0.3s ease',
    boxSizing: 'border-box',
    '@media (max-width: 768px)': {
      width: '100%',
      fontSize: '13px',
      padding: '8px 10px',
    }
  },
  checkboxGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "15px",
    padding: "8px 0",
    width: '100%',
    boxSizing: 'border-box',
  },
  checkbox: {
    width: "16px",
    height: "16px",
    accentColor: '#D4AF37',
    flexShrink: 0,
  },
  checkboxLabel: {
    fontSize: "13px",
    color: "#666",
    fontWeight: "500",
  },
  termsSection: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    margin: "20px 0 15px 0",
    padding: "15px",
    backgroundColor: "#fffaf0",
    borderRadius: "6px",
    border: "1px solid #D4AF37",
    width: '100%',
    boxSizing: 'border-box',
  },
  termsLabel: {
    fontSize: "13px",
    color: "#222",
    fontWeight: "600",
  },
  noReturnNotice: {
    color: "#E74C3C",
    fontWeight: "700",
  },
  rulesContainer: {
    padding: "15px",
    backgroundColor: "#fff5f5",
    borderRadius: "8px",
    border: "1px solid #feb2b2",
    marginBottom: "15px",
    width: '100%',
    boxSizing: 'border-box',
  },
  rulesTitle: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#c53030",
    marginBottom: "10px",
    display: "block",
  },
  ruleItem: {
    fontSize: "12px",
    color: "#4a5568",
    display: "block",
    marginBottom: "5px",
    lineHeight: "1.4",
  },
  formActions: {
    display: 'flex',
    gap: '15px',
    marginTop: '20px',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    width: '100%',
    boxSizing: 'border-box',
  },
  backBtn: {
    padding: '12px 20px',
    backgroundColor: 'transparent',
    color: '#666',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: "14px",
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
    minWidth: '100px',
    boxSizing: 'border-box',
    flex: '1',
    maxWidth: '200px',
  },
  placeOrderBtn: {
    padding: '12px 20px',
    backgroundColor: '#D4AF37',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: "14px",
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s',
    minWidth: '180px',
    boxSizing: 'border-box',
    flex: '2',
    maxWidth: '300px',
  },
  submitBtnDisabled: {
    backgroundColor: "#ccc",
    cursor: "not-allowed",
  },
  confirmationContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    width: '100%',
    padding: '20px',
    boxSizing: 'border-box',
    minHeight: '50vh',
    backgroundColor: 'rgba(253, 250, 245, 0.9)',
  },
  confirmationContent: {
    backgroundColor: '#fff',
    padding: '25px',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    width: '100%',
    maxWidth: '800px',
    boxSizing: 'border-box',
    wordBreak: 'break-word',
    overflow: 'hidden',
    '@media (max-width: 768px)': {
      padding: '20px 15px',
    }
  },
  confirmationButtons: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginTop: '20px',
  },
  confirmationContinueBtn: {
    padding: '12px 30px',
    backgroundColor: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
    textAlign: 'center',
    minWidth: '200px',
    '&:hover': {
      backgroundColor: '#45a049',
    },
    '@media (max-width: 768px)': {
      padding: '10px 25px',
      fontSize: '15px',
      minWidth: '180px',
    }
  },
  cartItems: {
    flex: "2",
    minWidth: "280px",
    backgroundColor: "#fff",
    padding: "15px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    boxSizing: 'border-box',
    width: '100%',
    '@media (max-width: 768px)': {
      flex: "1.5",
      padding: "12px",
      minWidth: "200px",
    }
  },
  tableHeader: {
    display: "flex",
    borderBottom: "1px solid #eee",
    paddingBottom: "10px",
    marginBottom: "10px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#222",
    '@media (max-width: 768px)': {
      display: "none",
    }
  },
  headerCol: {
    flex: 1,
    padding: "0 8px",
  },
  cartRow: {
    display: "flex",
    alignItems: "center",
    padding: "10px 0",
    borderBottom: "1px solid #f0e8d5",
    flexWrap: 'wrap',
    gap: '8px',
    '@media (max-width: 768px)': {
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: '10px',
    },
    '@media (min-width: 769px)': {
      flexDirection: 'row',
      alignItems: 'center',
    }
  },
  productCol: {
    flex: 2,
    display: "flex",
    alignItems: "center",
    gap: "10px",
    minWidth: '180px',
    '@media (max-width: 768px)': {
      width: '100%',
      minWidth: 'auto',
    }
  },
  imageContainer: {
    position: "relative",
  },
  itemImage: {
    width: "60px",
    height: "60px",
    objectFit: "cover",
    borderRadius: "6px",
  },
  discountBadgeOverlay: {
    position: "absolute",
    top: "-6px",
    right: "-6px",
    background: "#E74C3C",
    color: "white",
    padding: "3px 6px",
    borderRadius: "10px",
    fontSize: "9px",
    fontWeight: "700",
    boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#222",
    margin: "0 0 3px 0",
    lineHeight: "1.3",
  },
  unitPrice: {
    fontSize: "11px",
    color: "#666",
    margin: 0,
  },
  originalUnitPrice: {
    fontSize: "10px",
    color: "#999",
    textDecoration: "line-through",
    marginLeft: "6px",
  },
  quantityCol: {
    flex: 1,
    textAlign: "center",
    minWidth: '90px',
    '@media (max-width: 768px)': {
      width: '100%',
      textAlign: 'left',
      minWidth: 'auto',
    }
  },
  qtyControl: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
  },
  qtyBtn: {
    width: "24px",
    height: "24px",
    border: "1px solid #ddd",
    background: "white",
    borderRadius: "4px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
  },
  qtyInput: {
    width: "35px",
    height: "24px",
    textAlign: "center",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "12px",
  },
  priceCol: {
    flex: 1,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    minWidth: '100px',
    '@media (max-width: 768px)': {
      width: '100%',
      justifyContent: 'space-between',
      minWidth: 'auto',
    }
  },
  priceContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "3px",
  },
  originalPriceLine: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  originalPrice: {
    fontSize: "11px",
    color: "#999",
    textDecoration: "line-through",
  },
  discountPrice: {
    fontSize: "13px",
    color: "#D4AF37",
    fontWeight: "700",
  },
  normalPrice: {
    fontSize: "13px",
    color: "#D4AF37",
    fontWeight: "700",
  },
  discountBadge: {
    fontSize: "9px",
    color: "#E74C3C",
    fontWeight: "600",
    background: "#FFEaea",
    padding: "2px 5px",
    borderRadius: "6px",
  },
  removeBtn: {
    background: "none",
    border: "none",
    fontSize: "16px",
    cursor: "pointer",
    color: "#888",
  },
  summaryHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },
  summaryTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#222",
    margin: 0,
  },
  itemCount: {
    fontSize: "13px",
    color: "#666",
  },
  summaryRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "6px 0",
    fontSize: "13px",
    color: "#333",
  },
  summaryRowDiscount: {
    display: "flex",
    justifyContent: "space-between",
    padding: "6px 0",
    fontSize: "13px",
    color: "#E74C3C",
    fontWeight: "600",
  },
  summaryRowTotal: {
    display: "flex",
    justifyContent: "space-between",
    padding: "10px 0",
    borderTop: "1px solid #eee",
    marginTop: "10px",
    fontSize: "15px",
    fontWeight: "700",
    color: "#222",
  },
  orderSummary: {
    flex: "1",
    minWidth: "280px",
    backgroundColor: "#fff",
    padding: "15px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    boxSizing: 'border-box',
    width: '100%',
    '@media (max-width: 768px)': {
      flex: "1",
      padding: "12px",
      minWidth: "200px",
    },
    '@media (min-width: 1024px)': {
      position: 'sticky',
      top: '20px',
      maxHeight: 'calc(100vh - 100px)',
      overflowY: 'auto',
    }
  },
  originalTotal: {
    textDecoration: "line-through",
    color: "#999",
  },
  discountAmount: {
    color: "#E74C3C",
  },
  checkoutBtn: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#000",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    marginTop: "15px",
    transition: "background 0.3s",
    '@media (max-width: 768px)': {
      padding: "10px",
      fontSize: "13px",
    }
  },
  continueShoppingBtn: {
    width: "100%",
    padding: "12px",
    backgroundColor: "transparent",
    color: "#D4AF37",
    border: "1px solid #D4AF37",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.3s",
    textAlign: "center",
    '@media (max-width: 768px)': {
      padding: "10px",
      fontSize: "13px",
    }
  },
  viewOrdersBtn: {
    padding: '12px 24px',
    backgroundColor: '#000',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    flex: 1,
    maxWidth: '220px',
    '@media (max-width: 768px)': {
      fontSize: '13px',
      padding: '10px 16px',
    }
  },
  emptyCart: {
    textAlign: "center",
    padding: "40px 20px",
    backgroundColor: "#fff",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    maxWidth: "400px",
    margin: "0 auto",
  },
  emptyText: {
    fontSize: "16px",
    color: "#666",
    marginBottom: "15px",
  },
  continueBtn: {
    padding: "10px 20px",
    backgroundColor: "#D4AF37",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.3s",
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    maxWidth: '600px',
    width: '100%',
    maxHeight: '80vh',
    overflow: 'hidden',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
    borderBottom: '2px solid #D4AF37',
    backgroundColor: '#fffaf0',
  },
  modalTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#222',
    margin: 0,
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '28px',
    cursor: 'pointer',
    color: '#666',
    padding: '0',
    width: '30px',
    height: '30px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    padding: '20px',
    maxHeight: '50vh',
    overflowY: 'auto',
    lineHeight: '1.6',
  },
  modalFooter: {
    padding: '20px',
    borderTop: '1px solid #eee',
    display: 'flex',
    justifyContent: 'center',
  },
  modalCloseBtn: {
    padding: '12px 30px',
    backgroundColor: '#D4AF37',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  termsLink: {
    color: '#D4AF37',
    textDecoration: 'underline',
    cursor: 'pointer',
    fontWeight: '600',
  },
  personalInfoSection: {
    marginBottom: '20px',
    padding: '15px',
    backgroundColor: '#fff',
    borderRadius: '8px',
    border: '1px solid #eee',
    boxSizing: 'border-box',
  },
  addressInfoSection: {
    marginBottom: '20px',
    padding: '15px',
    backgroundColor: '#fff',
    borderRadius: '8px',
    border: '1px solid #eee',
    boxSizing: 'border-box',
  },
  errorModalContent: {
    width: "420px",
    backgroundColor: "#fff",
    borderRadius: "14px",
    overflow: "hidden",
    boxShadow: "0 10px 25px rgba(0,0,0,0.25)",
    border: "1px solid #e0e0e0",
  },
  errorModalHeader: {
    background: "linear-gradient(to bottom, #ffb8b8, #ff6b6b)",
    padding: "12px 18px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "17px",
    letterSpacing: "0.3px",
    borderBottom: "1px solid #e55a5a",
  },
  headerTitle: {
    margin: 0,
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    fontSize: "18px",
    color: "#fff",
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
  errorModalBody: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    padding: "22px 20px",
    justifyContent: "center",
    textAlign: "center",
  },
  errorIcon: {
    width: "42px",
    height: "42px",
    backgroundColor: "#ff4b4b",
    borderRadius: "50%",
    color: "#fff",
    fontSize: "20px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    boxShadow: "0 3px 8px rgba(255, 75, 75, 0.4)",
  },
  errorMessage: {
    fontSize: "16px",
    color: "#333",
    fontWeight: 500,
    margin: 0,
    lineHeight: "1.5",
  },
  errorModalFooter: {
    padding: "16px",
    display: "flex",
    justifyContent: "center",
    gap: "15px",
    backgroundColor: "#f7f7f7",
    borderTop: "1px solid #e6e6e6",
  },
  okBtn: {
    padding: "8px 28px",
    backgroundColor: "#ff4b4b",
    color: "#fff",
    border: "1px solid #d63434",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "600",
    transition: "0.2s",
    boxShadow: "0px 3px 10px rgba(255, 75, 75, 0.3)",
  },
  cancelBtn: {
    padding: "8px 28px",
    backgroundColor: "#6c757d",
    color: "#fff",
    border: "1px solid #545b62",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "600",
    transition: "0.2s",
  },
  // Product Summary Styles
  productSummarySection: {
    marginBottom: "20px",
    padding: "15px",
    backgroundColor: "#f9f9f9",
    borderRadius: "8px",
    border: "1px solid #eee",
    boxSizing: 'border-box',
    width: '100%',
  },
  productSummaryContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  summaryItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px',
    backgroundColor: '#fff',
    borderRadius: '6px',
    border: '1px solid #eee',
  },
  summaryItemImage: {
    flexShrink: 0,
  },
  summaryItemImg: {
    width: '40px',
    height: '40px',
    objectFit: 'cover',
    borderRadius: '4px',
  },
  summaryItemDetails: {
    flex: 1,
    minWidth: 0,
  },
  summaryItemName: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#222',
    marginBottom: '4px',
    lineHeight: '1.3',
  },
  summaryItemInfo: {
    display: 'flex',
    gap: '12px',
    fontSize: '11px',
    color: '#666',
  },
  summaryItemQty: {
    fontWeight: '500',
  },
  summaryItemPrice: {
    fontWeight: '500',
  },
  summaryItemTotal: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#D4AF37',
    flexShrink: 0,
  },
  summaryTotalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 10px',
    marginTop: '8px',
    backgroundColor: '#fff',
    borderRadius: '6px',
    border: '2px solid #D4AF37',
  },
  summaryTotalLabel: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#222',
  },
  summaryTotalAmount: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#D4AF37',
  },
};

export default Checkout;