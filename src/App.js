import React from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
// Import your screens
import Home from './Screens/Home';
import AdminLogin from './Screens/AdminLogin';
import Dashboard from './Screens/Dashboard';

import ViewCart from './Screens/ViewCart';
import Admin_Category from './Screens/Admin_Category';
import Admin_Product from './Screens/Admin_Product';
import Admin_Promotions from './Screens/Admin_Promotions';
import Admin_Order from './Screens/Admin_Order';
import Wishlist from "./Screens/Wishlist";
import Admin_OrderView from './Screens/Admin_OrderView';
import AboutUs from "./Screens/AboutUs";
import ContactUs from "./Screens/ContactUs";
import ViewAllProducts from "./Screens/ViewAllProducts";
import Admin_Reports from "./Screens/Admin_Reports";
import useScrollToTop from './Hooks/useScrollToTop'; 
import Search from "./Screens/Search";
import Account from "./Screens/Account";
 import ViewProduct from "./Screens/ViewProduct";
 import Profile from "./Screens/Profile";
  import Myorder from "./Screens/Myorder";
function App() {
  useScrollToTop();
  return (
    <div className="main-content">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutUs/>} />
       
        <Route path="/Wishlist" element={<Wishlist/>} />
        <Route path="/ViewAllProducts" element={<ViewAllProducts />} />
        <Route path="/viewCart" element={<ViewCart />} />
        <Route path="/AdminLogin" element={<AdminLogin />} />
        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/Admin_Category" element={<Admin_Category />} />
        <Route path="/Admin_Product" element={<Admin_Product />} />
        <Route path="/Admin_Promotions" element={<Admin_Promotions />} />
        <Route path="/Admin_Order" element={<Admin_Order />} />
        <Route path="/Admin_OrderView" element={<Admin_OrderView />} />
        <Route path="/admin/order/:id" element={<Admin_OrderView />} />
     <Route path="/ContactUs" element={<ContactUs/>} />
         <Route path="/Admin_Reports" element={<Admin_Reports />} />
         <Route path="/ViewAllProducts/:categoryId" element={<ViewAllProducts />} />
        <Route path="/search" element={<Search />} />
        <Route path="/account" element={<Account />} />
        <Route path="/Profile" element={<Profile />} />
        <Route path="/Myorder" element={<Myorder />} />
       <Route path="/ViewProduct" element={<Navigate to="/product/:id" replace />} />
<Route path="/product/:id" element={<ViewProduct />} />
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