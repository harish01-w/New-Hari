import React from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import useScreenshotPrevention from './Hooks/useScreenshotPrevention';
import { initializeAllProtections } from './utils/screenshotPrevention';
 
import Home from './Screens/Home';
import AdminLogin from './Screens/AdminLogin';
import Dashboard from './Screens/Dashboard';

import ViewCart from './Screens/ViewCart';
import Admin_Category from './Screens/Admin_Category';
import Admin_Product from './Screens/Admin_Product';
import Admin_Customer from './Screens/Admin_Customer';
import Admin_Promotions from './Screens/Admin_Promotions';
import Admin_Order from './Screens/Admin_Order';
import Wishlist from "./Screens/Wishlist";
import Admin_OrderView from './Screens/Admin_OrderView';
import AboutUs from "./Screens/AboutUs";
import ContactUs from "./Screens/ContactUs";
import ViewAllProducts from "./Screens/ViewAllProducts";
import Promotion from "./Screens/Promotion";
import Admin_Reports from "./Screens/Admin_Reports";
import useScrollToTop from './Hooks/useScrollToTop'; 
import Search from "./Screens/Search";
import Account from "./Screens/Account";
import ViewProduct from "./Screens/ViewProduct";
import Profile from "./Screens/Profile";
import Myorder from "./Screens/Myorder";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  useScrollToTop();
  useScreenshotPrevention();
  
  useEffect(() => {
    // Initialize all screenshot prevention protections
    initializeAllProtections();
  }, []);
  
  return (
    <div className="main-content">
      <Routes>
        {/* Protected Customer Routes - Require Login */}
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/about" element={<ProtectedRoute><AboutUs/></ProtectedRoute>} />
        <Route path="/Wishlist" element={<Wishlist/>} />
        <Route path="/ViewAllProducts" element={<ProtectedRoute><ViewAllProducts /></ProtectedRoute>} />
        <Route path="/Promotion" element={<ProtectedRoute><Promotion /></ProtectedRoute>} />
        <Route path="/viewCart" element={<ProtectedRoute><ViewCart /></ProtectedRoute>} />
        <Route path="/ContactUs" element={<ProtectedRoute><ContactUs/></ProtectedRoute>} />
        <Route path="/ViewAllProducts/:categoryId" element={<ProtectedRoute><ViewAllProducts /></ProtectedRoute>} />
        <Route path="/search" element={<ProtectedRoute><Search /></ProtectedRoute>} />
        <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
        <Route path="/Profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/Myorder" element={<ProtectedRoute><Myorder /></ProtectedRoute>} />
        <Route path="/ViewProduct" element={<Navigate to="/product/:id" replace />} />
        <Route path="/product/:id" element={<ProtectedRoute><ViewProduct /></ProtectedRoute>} />
        
        {/* Admin Routes - No Protection (Admin has separate login) */}
        <Route path="/AdminLogin" element={<AdminLogin />} />
        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/Admin_Category" element={<Admin_Category />} />
        <Route path="/Admin_Product" element={<Admin_Product />} />
        <Route path="/Admin_Customer" element={<Admin_Customer />} />
        <Route path="/Admin_Promotions" element={<Admin_Promotions />} />
        <Route path="/Admin_Order" element={<Admin_Order />} />
        <Route path="/Admin_OrderView" element={<Admin_OrderView />} />
        <Route path="/admin/order/:id" element={<Admin_OrderView />} />
        <Route path="/Admin_Reports" element={<Admin_Reports />} />
        
        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

export default function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}
