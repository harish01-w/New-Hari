import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import LoginPopup from '../Screens/LoginPopup';

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      // Use sessionStorage instead of localforage for customer tokens
      // This ensures token is cleared when browser/tab closes
      const token = sessionStorage.getItem('customerToken');
      
      if (!token) {
        setIsAuthenticated(false);
        setShowLoginPopup(true);
      } else {
        setIsAuthenticated(true);
        setShowLoginPopup(false);
      }
    };

    checkAuth();
  }, []);

  const handleLoginSuccess = async () => {
    setShowLoginPopup(false);
    setIsAuthenticated(true);
    // Reload to update all components
    window.location.reload();
  };

  // Show nothing while checking authentication
  if (isAuthenticated === null) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontFamily: "'Lora', serif"
      }}>
        <p>Loading...</p>
      </div>
    );
  }

  // If not authenticated, show login popup (mandatory, cannot be closed)
  if (!isAuthenticated && showLoginPopup) {
    return (
      <LoginPopup 
        onClose={() => {}} // Empty function - popup cannot be closed
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // If authenticated, render the protected content
  return children;
};

export default ProtectedRoute;
