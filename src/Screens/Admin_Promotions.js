import React, { useState, useEffect, useRef } from "react";
import Layout from "./AdminLayouts";
import { FiTrash, FiPlus, FiX, FiChevronDown, FiChevronRight, FiEdit } from "react-icons/fi";
import axios from "axios";
import localforage from "localforage";
import API_BASE_URL from "./apiConfig";
import { createPortal } from 'react-dom';

const AdminPromotions = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [promotionName, setPromotionName] = useState("");
  const [discount, setDiscount] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showProductSelector, setShowProductSelector] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  
  // Success modal states
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const dropdownToggleRef = useRef(null);
  
  // Table filter states
  const [filterCategory, setFilterCategory] = useState("");
  const [filterSubcategory, setFilterSubcategory] = useState("");
  const [filterSubList, setFilterSubList] = useState([]);
  const [displayCampaigns, setDisplayCampaigns] = useState([]);
  const [expandedRows, setExpandedRows] = useState(new Set());
  
  // Edit states
  const [editingProductId, setEditingProductId] = useState(null);
  const [editingPromotionName, setEditingPromotionName] = useState(null); // Track which promotion is being edited
  const [editFormData, setEditFormData] = useState({
    promotionName: "",
    originalPrice: "",
    discountPercentage: "",
    promotionalPrice: "",
    startDate: "",
    endDate: "",
    status: 1
  });
  
  // Bulk edit states
  const [bulkEditData, setBulkEditData] = useState({}); // Store edit data for all products in a promotion
  const [commonEditFields, setCommonEditFields] = useState({
    discountPercentage: "",
    startDate: "",
    endDate: ""
  });
  
  // Subcategory states for product selector
  const [subcategories, setSubcategories] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [isSubcategoryOpen, setIsSubcategoryOpen] = useState(false);
  const [subcategorySearch, setSubcategorySearch] = useState("");
  const subCategoryDropdownRef = useRef(null);

  const DropdownPortal = ({ children, isOpen, targetRef }) => {
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
      setMounted(true);
      return () => setMounted(false);
    }, []);
    
    if (!mounted || !isOpen || !targetRef?.current) return null;

    const rect = targetRef.current.getBoundingClientRect();
    return createPortal(
      <div
        style={{
          position: 'fixed',
          top: `${rect.bottom + window.scrollY}px`,
          left: `${rect.left + window.scrollX}px`,
          width: `${rect.width}px`,
          zIndex: 10001, // Higher than modal overlay (10000)
        }}
      >
        {children}
      </div>,
      document.body
    );
  };

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = await localforage.getItem("jwtToken");
        if (!token) throw new Error("No token");

        const response = await axios.get(`${API_BASE_URL}api/Category/GetCategories`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const categoriesData = (response.data?.data || [])
          .map(cat => ({
            id: cat.id || cat.categoryId,
            name: cat.name || cat.categoryName,
          }))
          .filter(cat => cat.id && cat.name);

        setCategories(categoriesData);
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    };
    fetchCategories();
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownToggleRef.current && !dropdownToggleRef.current.contains(event.target)) {
        setIsCategoryOpen(false);
      }
      if (subCategoryDropdownRef.current && !subCategoryDropdownRef.current.contains(event.target)) {
        setIsSubcategoryOpen(false);
      }
    };

    if (isCategoryOpen || isSubcategoryOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isCategoryOpen, isSubcategoryOpen]);

  // Fetch subcategories when category is selected in product selector
  useEffect(() => {
    const fetchSubcategories = async () => {
      if (selectedCategory) {
        try {
          const token = await localforage.getItem("jwtToken");
          if (!token) return;

          const response = await axios.get(
            `${API_BASE_URL}api/Category/GetSubCategoriesByCategory?categoryId=${selectedCategory}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

          if (response.data?.statusCode === 200 && Array.isArray(response.data.data)) {
            const subCatsData = response.data.data.map(sc => ({
              id: sc.id,
              name: sc.subCategoryName
            }));
            setSubcategories(subCatsData);
          } else {
            setSubcategories([]);
          }
        } catch (err) {
          console.error('Error fetching subcategories:', err);
          setSubcategories([]);
        }
      } else {
        setSubcategories([]);
        setSelectedSubcategory("");
      }
    };

    fetchSubcategories();
  }, [selectedCategory]);

  // Fetch subcategories for table filter
  useEffect(() => {
    const fetchFilterSubcategories = async () => {
      if (filterCategory) {
        try {
          const token = await localforage.getItem("jwtToken");
          if (!token) return;

          const response = await axios.get(
            `${API_BASE_URL}api/Category/GetSubCategoriesByCategory?categoryId=${filterCategory}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

          if (response.data?.statusCode === 200 && Array.isArray(response.data.data)) {
            const subCatsData = response.data.data.map(sc => ({
              id: sc.id,
              name: sc.subCategoryName
            }));
            setFilterSubList(subCatsData);
          } else {
            setFilterSubList([]);
          }
        } catch (err) {
          console.error('Error fetching filter subcategories:', err);
          setFilterSubList([]);
        }
      } else {
        setFilterSubList([]);
        setFilterSubcategory("");
      }
    };

    fetchFilterSubcategories();
  }, [filterCategory]);

  // Filter campaigns based on category and subcategory
  useEffect(() => {
    let filtered = campaigns;
    
    // Filter by category - check if any product in the promotion matches the category
    if (filterCategory) {
      filtered = filtered.filter(campaign => 
        campaign.products?.some(product => product.categoryID?.toString() === filterCategory)
      );
    }
    
    // Filter by subcategory - check if any product in the promotion matches the subcategory
    if (filterSubcategory) {
      filtered = filtered.filter(campaign => 
        campaign.products?.some(product => product.subCategoryID?.toString() === filterSubcategory)
      );
    }
    
    setDisplayCampaigns(filtered);
  }, [campaigns, filterCategory, filterSubcategory]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = await localforage.getItem("jwtToken");
        if (!token) throw new Error("No token");

        const response = await axios.get(`${API_BASE_URL}api/Category/GetProducts`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setProducts(response.data?.data || []);
      } catch (err) {
        console.error("Failed to load products:", err);
      }
    };
    fetchProducts();
  }, []);

  // Fetch campaigns
  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        const token = await localforage.getItem("jwtToken");
        if (!token) throw new Error("No token");

        const response = await axios.get(`${API_BASE_URL}api/Category/GetWeeklyPromotions`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Group promotions by promotion name
        const promotionsData = response.data?.data || [];
        const groupedPromotions = {};
        
        promotionsData.forEach(promo => {
          if (!groupedPromotions[promo.promotionName]) {
            groupedPromotions[promo.promotionName] = {
              id: promo.id,
              promotionName: promo.promotionName,
              discountPercentage: promo.discountPercentage,
              startDate: promo.startDate,
              endDate: promo.endDate,
              isActive: promo.isActive,
              status: promo.status,
              daysRemaining: promo.daysRemaining,
              isCurrentlyActive: promo.isCurrentlyActive,
              products: []
            };
          }
          groupedPromotions[promo.promotionName].products.push({
            id: promo.productID,
            productName: promo.productName,
            originalPrice: promo.originalPrice,
            promotionalPrice: promo.promotionalPrice,
            productImage: promo.productImage,
            categoryID: promo.categoryID,
            subCategoryID: promo.subCategoryID
          });
        });

        setCampaigns(Object.values(groupedPromotions));
      } catch (err) {
        setError("Failed to load promotions");
        console.error("Fetch promotions error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  const handleAddCampaign = async () => {
    if (!promotionName.trim()) {
      alert("Please enter a promotion name.");
      return;
    }

    const discountValue = parseFloat(discount);
    if (isNaN(discountValue) || discountValue < 0 || discountValue > 100) {
      alert("Discount must be between 0 and 100.");
      return;
    }

    if (!startDate || !endDate) {
      alert("Please select start and end dates.");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      alert("End date must be after start date.");
      return;
    }

    if (selectedProducts.length === 0) {
      alert("Please select at least one product.");
      return;
    }

    try {
      setIsSubmitting(true);
      const token = await localforage.getItem("jwtToken");
      if (!token) throw new Error("No token");

      const payload = {
        promotionName: promotionName.trim(),
        productIds: selectedProducts.map(p => p.id),
        discountPercentage: discountValue,
        startDate: startDate,
        endDate: endDate,
        status: isActive ? 1 : 0,
        description: ""
      };

      const response = await axios.post(
        `${API_BASE_URL}api/Category/CreatePromotion`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data?.statusCode === 201 || response.data?.statusCode === 200) {
        // Store success data and show modal
        setSuccessData(response.data);
        setShowSuccessModal(true);
        
        // Refresh promotions list using GetWeeklyPromotions
        const campaignsResponse = await axios.get(
          `${API_BASE_URL}api/Category/GetWeeklyPromotions`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        // Group promotions by promotion name
        const promotionsData = campaignsResponse.data?.data || [];
        const groupedPromotions = {};
        
        promotionsData.forEach(promo => {
          if (!groupedPromotions[promo.promotionName]) {
            groupedPromotions[promo.promotionName] = {
              id: promo.id,
              promotionName: promo.promotionName,
              discountPercentage: promo.discountPercentage,
              startDate: promo.startDate,
              endDate: promo.endDate,
              isActive: promo.isActive,
              status: promo.status,
              daysRemaining: promo.daysRemaining,
              isCurrentlyActive: promo.isCurrentlyActive,
              products: []
            };
          }
          groupedPromotions[promo.promotionName].products.push({
            id: promo.productID,
            productName: promo.productName,
            originalPrice: promo.originalPrice,
            promotionalPrice: promo.promotionalPrice,
            productImage: promo.productImage,
            categoryID: promo.categoryID,
            subCategoryID: promo.subCategoryID
          });
        });

        setCampaigns(Object.values(groupedPromotions));
        resetForm();
      } else {
        throw new Error(response.data?.statusDesc || "Unknown error");
      }
    } catch (error) {
      console.error("Save promotion error:", error);
      alert(error.response?.data?.statusDesc || error.message || "Failed to save promotion.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this promotion?")) return;

    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        alert("Not authenticated.");
        window.location.href = "/login";
        return;
      }

      const deleteResponse = await axios.post(
        `${API_BASE_URL}api/Category/DeletePromotionCampaign`,
        null,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: { id },
        }
      );

      if (deleteResponse.data.statusCode === 200) {
        setCampaigns(prev => prev.filter(c => c.id !== id));
        alert("Promotion deleted successfully!");
      } else {
        throw new Error(deleteResponse.data.statusDesc);
      }
    } catch (error) {
      alert(error.response?.data?.statusDesc || "Failed to delete campaign.");
    }
  };

  const toggleRowExpansion = (promotionName) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(promotionName)) {
        newSet.delete(promotionName);
      } else {
        newSet.add(promotionName);
      }
      return newSet;
    });
  };

  const handleDeleteProduct = async (productId, promotionName) => {
    if (!window.confirm("Are you sure you want to remove this product from the promotion?")) return;

    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        alert("Not authenticated.");
        return;
      }

      // Call DeleteWeeklyPromotions API with array of IDs
      const deleteResponse = await axios.post(
        `${API_BASE_URL}api/Category/DeleteWeeklyPromotions`,
        {
          promotionIds: [productId] // Send as array
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (deleteResponse.data.statusCode === 200) {
        // Refresh the promotions list
        const response = await axios.get(`${API_BASE_URL}api/Category/GetWeeklyPromotions`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const promotionsData = response.data?.data || [];
        const groupedPromotions = {};
        
        promotionsData.forEach(promo => {
          if (!groupedPromotions[promo.promotionName]) {
            groupedPromotions[promo.promotionName] = {
              id: promo.id,
              promotionName: promo.promotionName,
              discountPercentage: promo.discountPercentage,
              startDate: promo.startDate,
              endDate: promo.endDate,
              isActive: promo.isActive,
              status: promo.status,
              daysRemaining: promo.daysRemaining,
              isCurrentlyActive: promo.isCurrentlyActive,
              products: []
            };
          }
          groupedPromotions[promo.promotionName].products.push({
            id: promo.id,
            productID: promo.productID,
            productName: promo.productName,
            originalPrice: promo.originalPrice,
            promotionalPrice: promo.promotionalPrice,
            productImage: promo.productImage,
            categoryID: promo.categoryID,
            subCategoryID: promo.subCategoryID,
            isActive: promo.isActive
          });
        });

        setCampaigns(Object.values(groupedPromotions));
        alert("Product removed from promotion successfully!");
      } else {
        throw new Error(deleteResponse.data.statusDesc);
      }
    } catch (error) {
      alert(error.response?.data?.statusDesc || "Failed to remove product.");
    }
  };

  const handleDeleteAllProducts = async (promotionName, productIds) => {
    if (!window.confirm(`Are you sure you want to delete all products in "${promotionName}" promotion?`)) return;

    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        alert("Not authenticated.");
        return;
      }

      // Call DeleteWeeklyPromotions API with array of all product IDs
      const deleteResponse = await axios.post(
        `${API_BASE_URL}api/Category/DeleteWeeklyPromotions`,
        {
          promotionIds: productIds // Send all IDs as array
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (deleteResponse.data.statusCode === 200) {
        // Refresh the promotions list
        const response = await axios.get(`${API_BASE_URL}api/Category/GetWeeklyPromotions`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const promotionsData = response.data?.data || [];
        const groupedPromotions = {};
        
        promotionsData.forEach(promo => {
          if (!groupedPromotions[promo.promotionName]) {
            groupedPromotions[promo.promotionName] = {
              id: promo.id,
              promotionName: promo.promotionName,
              discountPercentage: promo.discountPercentage,
              startDate: promo.startDate,
              endDate: promo.endDate,
              isActive: promo.isActive,
              status: promo.status,
              daysRemaining: promo.daysRemaining,
              isCurrentlyActive: promo.isCurrentlyActive,
              products: []
            };
          }
          groupedPromotions[promo.promotionName].products.push({
            id: promo.id,
            productID: promo.productID,
            productName: promo.productName,
            originalPrice: promo.originalPrice,
            promotionalPrice: promo.promotionalPrice,
            productImage: promo.productImage,
            categoryID: promo.categoryID,
            subCategoryID: promo.subCategoryID,
            isActive: promo.isActive
          });
        });

        setCampaigns(Object.values(groupedPromotions));
        alert(`All products in "${promotionName}" deleted successfully!`);
      } else {
        throw new Error(deleteResponse.data.statusDesc);
      }
    } catch (error) {
      alert(error.response?.data?.statusDesc || "Failed to delete promotion.");
    }
  };

  const handleEditPromotion = (campaign) => {
    setEditingPromotionName(campaign.promotionName);
    
    // Initialize bulk edit data with existing values for all products
    const initialBulkData = {};
    campaign.products.forEach(product => {
      // Get the actual values from the product, handling both 0 and positive prices
      const originalPrice = product.originalPrice !== undefined && product.originalPrice !== null 
        ? product.originalPrice.toString() 
        : "0";
      const promotionalPrice = product.promotionalPrice !== undefined && product.promotionalPrice !== null 
        ? product.promotionalPrice.toString() 
        : "0";
      
      initialBulkData[product.id] = {
        originalPrice: originalPrice,
        promotionalPrice: promotionalPrice,
        status: product.isActive ? 1 : 0
      };
    });
    setBulkEditData(initialBulkData);
    
    // Set common fields with existing campaign values
    setCommonEditFields({
      discountPercentage: campaign.discountPercentage ? campaign.discountPercentage.toString() : "0",
      startDate: campaign.startDate ? campaign.startDate.split('T')[0] : "",
      endDate: campaign.endDate ? campaign.endDate.split('T')[0] : ""
    });
    
    // Expand the row to show products
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      newSet.add(campaign.promotionName);
      return newSet;
    });
  };

  const handleCancelPromotionEdit = () => {
    setEditingPromotionName(null);
    setEditingProductId(null);
    setBulkEditData({});
    setCommonEditFields({
      discountPercentage: "",
      startDate: "",
      endDate: ""
    });
  };

  const handleBulkEditChange = (productId, field, value) => {
    setBulkEditData(prev => {
      const updated = { ...prev };
      if (!updated[productId]) {
        updated[productId] = {
          originalPrice: "",
          promotionalPrice: "",
          status: 1
        };
      }
      
      updated[productId] = { ...updated[productId], [field]: value };
      
      // Auto-calculate promotional price when original price changes
      if (field === 'originalPrice') {
        const originalPrice = parseFloat(value) || 0;
        const discount = parseFloat(commonEditFields.discountPercentage) || 0;
        const discountAmount = (originalPrice * discount) / 100;
        updated[productId].promotionalPrice = (originalPrice - discountAmount).toFixed(2);
      }
      
      return updated;
    });
  };

  const handleCommonFieldChange = (field, value) => {
    setCommonEditFields(prev => ({ ...prev, [field]: value }));
    
    // If discount changes, recalculate all promotional prices
    if (field === 'discountPercentage') {
      const discount = parseFloat(value) || 0;
      setBulkEditData(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(productId => {
          const originalPrice = parseFloat(updated[productId].originalPrice) || 0;
          const discountAmount = (originalPrice * discount) / 100;
          updated[productId].promotionalPrice = (originalPrice - discountAmount).toFixed(2);
        });
        return updated;
      });
    }
  };

  const handleSaveAllChanges = async (promotionName, campaign) => {
    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        alert("Not authenticated.");
        return;
      }

      // Validate common fields
      const discountPercentage = parseFloat(commonEditFields.discountPercentage);
      if (isNaN(discountPercentage) || discountPercentage < 0 || discountPercentage > 100) {
        alert("Discount percentage must be between 0 and 100.");
        return;
      }

      if (!commonEditFields.startDate || !commonEditFields.endDate) {
        alert("Please select start and end dates.");
        return;
      }

      if (new Date(commonEditFields.startDate) > new Date(commonEditFields.endDate)) {
        alert("End date must be after start date.");
        return;
      }

      // Prepare array of updates for all products
      const updates = campaign.products.map(product => {
        const productData = bulkEditData[product.id] || {
          originalPrice: product.originalPrice.toString(),
          promotionalPrice: product.promotionalPrice.toString(),
          status: product.isActive ? 1 : 0
        };

        const originalPrice = parseFloat(productData.originalPrice);
        const promotionalPrice = parseFloat(productData.promotionalPrice);

        if (isNaN(originalPrice) || originalPrice < 0) {
          throw new Error(`Invalid original price for ${product.productName}`);
        }

        return {
          promotionId: product.id,
          promotionName: promotionName,
          originalPrice: originalPrice,
          discountPercentage: discountPercentage,
          promotionalPrice: promotionalPrice,
          startDate: commonEditFields.startDate,
          endDate: commonEditFields.endDate,
          status: parseInt(productData.status)
        };
      });

      // Call UpdateWeeklyPromotion API for each product
      let successCount = 0;
      let failCount = 0;

      for (const update of updates) {
        try {
          const response = await axios.post(
            `${API_BASE_URL}api/Category/UpdateWeeklyPromotion`,
            update,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (response.data?.statusCode === 200) {
            successCount++;
          } else {
            failCount++;
          }
        } catch (err) {
          console.error(`Failed to update product ${update.promotionId}:`, err);
          failCount++;
        }
      }

      // Refresh the promotions list
      const refreshResponse = await axios.get(`${API_BASE_URL}api/Category/GetWeeklyPromotions`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const promotionsData = refreshResponse.data?.data || [];
      const groupedPromotions = {};
      
      promotionsData.forEach(promo => {
        if (!groupedPromotions[promo.promotionName]) {
          groupedPromotions[promo.promotionName] = {
            id: promo.id,
            promotionName: promo.promotionName,
            discountPercentage: promo.discountPercentage,
            startDate: promo.startDate,
            endDate: promo.endDate,
            isActive: promo.isActive,
            status: promo.status,
            daysRemaining: promo.daysRemaining,
            isCurrentlyActive: promo.isCurrentlyActive,
            products: []
          };
        }
        groupedPromotions[promo.promotionName].products.push({
          id: promo.id,
          productID: promo.productID,
          productName: promo.productName,
          originalPrice: promo.originalPrice,
          promotionalPrice: promo.promotionalPrice,
          productImage: promo.productImage,
          categoryID: promo.categoryID,
          subCategoryID: promo.subCategoryID,
          isActive: promo.isActive
        });
      });

      setCampaigns(Object.values(groupedPromotions));
      handleCancelPromotionEdit();
      
      if (failCount === 0) {
        alert(`✅ All ${successCount} products updated successfully!`);
      } else {
        alert(`⚠️ Updated ${successCount} products. ${failCount} failed.`);
      }
    } catch (error) {
      console.error("Bulk update error:", error);
      alert(error.message || "Failed to update products.");
    }
  };

  const handleTogglePromotionStatus = async (campaign) => {
    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        alert("Not authenticated.");
        return;
      }

      // Toggle status for all products in this promotion
      const newStatus = !campaign.isCurrentlyActive;
      let successCount = 0;
      let failCount = 0;

      for (const product of campaign.products) {
        try {
          const response = await axios.post(
            `${API_BASE_URL}api/Category/ToggleCampaignStatus`,
            { id: product.id, isActive: newStatus },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (response.data?.statusCode === 200) {
            successCount++;
          } else {
            failCount++;
          }
        } catch (err) {
          console.error(`Failed to update product ${product.id}:`, err);
          failCount++;
        }
      }

      // Refresh the promotions list
      const refreshResponse = await axios.get(`${API_BASE_URL}api/Category/GetWeeklyPromotions`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const promotionsData = refreshResponse.data?.data || [];
      const groupedPromotions = {};
      
      promotionsData.forEach(promo => {
        if (!groupedPromotions[promo.promotionName]) {
          groupedPromotions[promo.promotionName] = {
            id: promo.id,
            promotionName: promo.promotionName,
            discountPercentage: promo.discountPercentage,
            startDate: promo.startDate,
            endDate: promo.endDate,
            isActive: promo.isActive,
            status: promo.status,
            daysRemaining: promo.daysRemaining,
            isCurrentlyActive: promo.isCurrentlyActive,
            products: []
          };
        }
        groupedPromotions[promo.promotionName].products.push({
          id: promo.id,
          productID: promo.productID,
          productName: promo.productName,
          originalPrice: promo.originalPrice,
          promotionalPrice: promo.promotionalPrice,
          productImage: promo.productImage,
          categoryID: promo.categoryID,
          subCategoryID: promo.subCategoryID,
          isActive: promo.isActive
        });
      });

      setCampaigns(Object.values(groupedPromotions));
      
      if (failCount === 0) {
        alert(`✅ Promotion status updated for all ${successCount} products!`);
      } else {
        alert(`⚠️ Updated ${successCount} products. ${failCount} failed.`);
      }
    } catch (error) {
      console.error("Toggle promotion status error:", error);
      alert("Failed to update promotion status.");
    }
  };

  const handleToggleProductStatus = async (productId, currentStatus, promotionName) => {
    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        alert("Not authenticated.");
        return;
      }

      // Call API to toggle product status
      const response = await axios.post(
        `${API_BASE_URL}api/Category/ToggleCampaignStatus`,
        { id: productId, isActive: !currentStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data?.statusCode === 200) {
        // Update the local state
        setCampaigns(prev => prev.map(campaign => {
          if (campaign.promotionName === promotionName) {
            return {
              ...campaign,
              products: campaign.products.map(product => 
                product.id === productId 
                  ? { ...product, isActive: !currentStatus }
                  : product
              )
            };
          }
          return campaign;
        }));
        alert("Product status updated successfully!");
      } else {
        throw new Error(response.data?.statusDesc || "Failed to update status");
      }
    } catch (error) {
      alert(error.response?.data?.statusDesc || "Failed to update product status.");
    }
  };

  const handleEditProduct = (product, campaign) => {
    setEditingProductId(product.id);
    setEditFormData({
      promotionName: campaign.promotionName,
      originalPrice: product.originalPrice.toString(),
      discountPercentage: campaign.discountPercentage.toString(),
      promotionalPrice: product.promotionalPrice.toString(),
      startDate: campaign.startDate.split('T')[0],
      endDate: campaign.endDate.split('T')[0],
      status: product.isActive ? 1 : 0
    });
  };

  const handleCancelEdit = () => {
    setEditingProductId(null);
    setEditFormData({
      promotionName: "",
      originalPrice: "",
      discountPercentage: "",
      promotionalPrice: "",
      startDate: "",
      endDate: "",
      status: 1
    });
  };

  const handleEditFormChange = (field, value) => {
    setEditFormData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Auto-calculate promotional price when original price or discount changes
      if (field === 'originalPrice' || field === 'discountPercentage') {
        const originalPrice = parseFloat(field === 'originalPrice' ? value : prev.originalPrice) || 0;
        const discount = parseFloat(field === 'discountPercentage' ? value : prev.discountPercentage) || 0;
        const discountAmount = (originalPrice * discount) / 100;
        updated.promotionalPrice = (originalPrice - discountAmount).toFixed(2);
      }
      
      return updated;
    });
  };

  const handleSaveEdit = async (productId, promotionName) => {
    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        alert("Not authenticated.");
        return;
      }

      // Validate inputs
      const originalPrice = parseFloat(editFormData.originalPrice);
      const discountPercentage = parseFloat(editFormData.discountPercentage);
      const promotionalPrice = parseFloat(editFormData.promotionalPrice);

      if (isNaN(originalPrice) || originalPrice < 0) {
        alert("Please enter a valid original price.");
        return;
      }

      if (isNaN(discountPercentage) || discountPercentage < 0 || discountPercentage > 100) {
        alert("Discount percentage must be between 0 and 100.");
        return;
      }

      if (!editFormData.startDate || !editFormData.endDate) {
        alert("Please select start and end dates.");
        return;
      }

      if (new Date(editFormData.startDate) > new Date(editFormData.endDate)) {
        alert("End date must be after start date.");
        return;
      }

      // Prepare payload
      const payload = {
        promotionId: productId,
        promotionName: editFormData.promotionName.trim(),
        originalPrice: originalPrice,
        discountPercentage: discountPercentage,
        promotionalPrice: promotionalPrice,
        startDate: editFormData.startDate,
        endDate: editFormData.endDate,
        status: editFormData.status
      };

      // Call UpdateWeeklyPromotion API
      const response = await axios.post(
        `${API_BASE_URL}api/Category/UpdateWeeklyPromotion`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data?.statusCode === 200) {
        // Refresh the promotions list
        const refreshResponse = await axios.get(`${API_BASE_URL}api/Category/GetWeeklyPromotions`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const promotionsData = refreshResponse.data?.data || [];
        const groupedPromotions = {};
        
        promotionsData.forEach(promo => {
          if (!groupedPromotions[promo.promotionName]) {
            groupedPromotions[promo.promotionName] = {
              id: promo.id,
              promotionName: promo.promotionName,
              discountPercentage: promo.discountPercentage,
              startDate: promo.startDate,
              endDate: promo.endDate,
              isActive: promo.isActive,
              status: promo.status,
              daysRemaining: promo.daysRemaining,
              isCurrentlyActive: promo.isCurrentlyActive,
              products: []
            };
          }
          groupedPromotions[promo.promotionName].products.push({
            id: promo.id,
            productID: promo.productID,
            productName: promo.productName,
            originalPrice: promo.originalPrice,
            promotionalPrice: promo.promotionalPrice,
            productImage: promo.productImage,
            categoryID: promo.categoryID,
            subCategoryID: promo.subCategoryID,
            isActive: promo.isActive
          });
        });

        setCampaigns(Object.values(groupedPromotions));
        handleCancelEdit();
        alert("Product updated successfully!");
      } else {
        throw new Error(response.data?.statusDesc || "Failed to update product");
      }
    } catch (error) {
      console.error("Update product error:", error);
      alert(error.response?.data?.statusDesc || error.message || "Failed to update product.");
    }
  };

  const handleProductSelect = (product) => {
    if (selectedProducts.find(p => p.id === product.id)) {
      setSelectedProducts(prev => prev.filter(p => p.id !== product.id));
    } else {
      setSelectedProducts(prev => [...prev, product]);
    }
  };

  const resetForm = () => {
    setPromotionName("");
    setDiscount("");
    setStartDate("");
    setEndDate("");
    setIsActive(true);
    setSelectedProducts([]);
    setShowProductSelector(false);
    setProductSearch("");
    setSelectedCategory("");
  };

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.prodName.toLowerCase().includes(productSearch.toLowerCase());
    const matchesCategory = !selectedCategory || product.categoryID?.toString() === selectedCategory;
    const matchesSubcategory = !selectedSubcategory || product.subCategoryID?.toString() === selectedSubcategory;
    return matchesSearch && matchesCategory && matchesSubcategory;
  });

  const filteredSubcategories = subcategories.filter(subCat =>
    subCat.name.toLowerCase().includes(subcategorySearch.toLowerCase())
  );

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
      marginBottom: "15px",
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
    filterRow: {
      display: "flex",
      flexWrap: "wrap",
      gap: "12px",
      alignItems: "flex-end",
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
    },
    dropdown: {
      position: "relative",
      width: "100%",
    },
    dropdownToggle: {
      width: "100%",
      padding: "8px 10px",
      fontSize: "13px",
      borderRadius: "8px",
      border: "1px solid rgba(212, 175, 55, 0.3)",
      backgroundColor: "white",
      cursor: "pointer",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      fontFamily: "'Lora', serif",
    },
    dropdownMenu: {
      position: "absolute",
      top: "100%",
      left: 0,
      right: 0,
      maxHeight: "180px",
      overflowY: "auto",
      backgroundColor: "white",
      border: "1px solid rgba(212, 175, 55, 0.3)",
      borderRadius: "8px",
      marginTop: "4px",
      zIndex: 9999,
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    },
    dropdownSearch: {
      width: "100%",
      padding: "6px 10px",
      fontSize: "12px",
      border: "none",
      borderBottom: "1px solid #eee",
      outline: "none",
      fontFamily: "'Lora', serif",
    },
    dropdownItem: {
      padding: "8px 10px",
      cursor: "pointer",
      fontSize: "13px",
      fontFamily: "'Lora', serif",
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
    },
    checkboxContainer: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      padding: "8px 0",
    },
    checkbox: {
      width: "16px",
      height: "16px",
      cursor: "pointer",
    },
    productSelectorButton: {
      padding: "8px 14px",
      backgroundColor: "#f5f5f5",
      border: "1px solid #ddd",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "13px",
      color: "#333",
      fontFamily: "'Lora', serif",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    selectedProductsContainer: {
      display: "flex",
      flexWrap: "wrap",
      gap: "6px",
      marginTop: "8px",
    },
    selectedProductTag: {
      padding: "5px 10px",
      backgroundColor: "#D4AF37",
      color: "#000",
      borderRadius: "16px",
      fontSize: "12px",
      fontWeight: "600",
      display: "flex",
      alignItems: "center",
      gap: "5px",
      fontFamily: "'Lora', serif",
    },
    removeTag: {
      cursor: "pointer",
      fontWeight: "bold",
      fontSize: "14px",
    },
    modalOverlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.7)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 10000,
    },
    modalContent: {
      backgroundColor: "white",
      borderRadius: "12px",
      padding: "24px",
      maxWidth: "800px",
      width: "90%",
      maxHeight: "80vh",
      overflow: "auto",
      boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
    },
    modalHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "20px",
      paddingBottom: "12px",
      borderBottom: "2px solid #e0e0e0",
    },
    modalTitle: {
      fontSize: "18px",
      fontWeight: "700",
      color: "#1a1a1a",
      fontFamily: "'Playfair Display', serif",
    },
    closeButton: {
      backgroundColor: "transparent",
      border: "none",
      fontSize: "20px",
      cursor: "pointer",
      color: "#666",
    },
    productGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
      gap: "10px",
      marginTop: "14px",
    },
    productCard: {
      border: "2px solid #e0e0e0",
      borderRadius: "8px",
      padding: "10px",
      cursor: "pointer",
      transition: "all 0.2s ease",
      textAlign: "center",
    },
    productCardSelected: {
      borderColor: "#D4AF37",
      backgroundColor: "#fdf6e3",
    },
    productImage: {
      width: "100%",
      height: "90px",
      objectFit: "cover",
      borderRadius: "6px",
      marginBottom: "6px",
    },
    productName: {
      fontSize: "12px",
      fontWeight: "600",
      color: "#333",
      fontFamily: "'Lora', serif",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    tableContainer: {
      backgroundColor: "rgba(255, 255, 255, 0.85)",
      backdropFilter: "blur(6px)",
      WebkitBackdropFilter: "blur(6px)",
      borderRadius: "12px",
      overflow: "hidden",
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
      border: "1px solid rgba(212, 175, 55, 0.2)",
      maxHeight: "350px",
      overflowY: "auto",
      position: "relative",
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
      padding: "8px 5px",
      fontFamily: "'Playfair Display', serif",
      position: "sticky",
      top: 0,
      zIndex: 10,
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    },
    td: {
      padding: "8px",
      textAlign: "center",
      fontSize: "12px",
      border: "1px solid rgba(212, 175, 55, 0.15)",
      backgroundColor: "#fff",
    },
    tdLeft: {
      textAlign: "left",
      paddingLeft: "20px",
    },
    actionButton: {
      width: "22px",
      height: "22px",
      borderRadius: "50%",
      border: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      transition: "all 0.2s ease",
      fontSize: "14px",
    },
    editButton: {
      backgroundColor: "#e0e0e0",
      color: "#333",
    },
    deleteButton: {
      backgroundColor: "#ffcdd2",
      color: "#c62828",
    },
    statusBadge: {
      padding: "3px 10px",
      borderRadius: "12px",
      fontSize: "11px",
      fontWeight: "600",
      cursor: "pointer",
      display: "inline-block",
      fontFamily: "'Montserrat', sans-serif",
    },
    statusActive: {
      backgroundColor: "#c8e6c9",
      color: "#2e7d32",
    },
    statusInactive: {
      backgroundColor: "#ffcdd2",
      color: "#c62828",
    },
    noDataRow: {
      textAlign: "center",
      padding: "20px",
      color: "#666",
      fontStyle: "italic",
      fontSize: "13px",
    },
  };

  return (
    <>
      <Layout />

      <div style={styles.container}>
        {/* <h1 style={styles.title}>
          <FiTag style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          Promotion Management
        </h1> */}

        {/* Form */}
        <div style={styles.formContainer}>

          <form onSubmit={(e) => { e.preventDefault(); handleAddCampaign(); }}>
            <div style={styles.filterRow}>
              {/* Promotion Name */}
              <div style={styles.filterGroup}>
                <label style={styles.filterLabel}>Promotion Name</label>
                <input
                  type="text"
                  value={promotionName}
                  onChange={(e) => setPromotionName(e.target.value)}
                  placeholder="Enter promotion name"
                  style={styles.input}
                  disabled={isSubmitting}
                />
              </div>

              {/* Discount */}
              <div style={styles.filterGroup}>
                <label style={styles.filterLabel}>Discount (%)</label>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  placeholder="0-100"
                  min="0"
                  max="100"
                  style={styles.input}
                  disabled={isSubmitting}
                />
              </div>

              {/* Start Date */}
              <div style={styles.filterGroup}>
                <label style={styles.filterLabel}>Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={styles.input}
                  disabled={isSubmitting}
                />
              </div>

              {/* End Date */}
              <div style={styles.filterGroup}>
                <label style={styles.filterLabel}>End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={styles.input}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Active Status */}
            <div style={styles.checkboxContainer}>
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                style={styles.checkbox}
                disabled={isSubmitting}
              />
              <label htmlFor="isActive" style={styles.filterLabel}>
                Active Promotion
              </label>
            </div>

            {/* Product Selection */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Products</label>
              <button
                type="button"
                style={styles.productSelectorButton}
                onClick={() => setShowProductSelector(true)}
                disabled={isSubmitting}
              >
                <FiPlus />
                {selectedProducts.length > 0 
                  ? `${selectedProducts.length} product(s) selected` 
                  : 'Select Products'}
              </button>

              {selectedProducts.length > 0 && (
                <div style={styles.selectedProductsContainer}>
                  {selectedProducts.map(product => (
                    <div key={product.id} style={styles.selectedProductTag}>
                      {product.prodName}
                      <span
                        style={styles.removeTag}
                        onClick={() => handleProductSelect(product)}
                      >
                        ×
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
              <button
                type="submit"
                style={styles.addButton}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating...' : 'Create Promotion'}
              </button>
            </div>
          </form>
        </div>

        {/* Table Filters */}
        <div style={{ ...styles.formContainer, marginBottom: '15px', padding: '15px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
            <div style={{ ...styles.filterGroup, flex: '0 0 200px' }}>
              <label style={styles.filterLabel}>Filter by Category</label>
              <select
                style={styles.input}
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            
            <div style={{ ...styles.filterGroup, flex: '0 0 200px' }}>
              <label style={styles.filterLabel}>Filter by Subcategory</label>
              <select
                style={styles.input}
                value={filterSubcategory}
                onChange={(e) => setFilterSubcategory(e.target.value)}
                disabled={!filterCategory || filterSubList.length === 0}
              >
                <option value="">All Subcategories</option>
                {filterSubList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            
            <button
              style={{ ...styles.btnSecondary, marginTop: '20px' }}
              onClick={() => { setFilterCategory(""); setFilterSubcategory(""); }}
            >
              Reset Filters
            </button>
            
            <div style={{ fontSize: '13px', color: '#666', marginTop: '20px', marginLeft: 'auto' }}>
              <b>{displayCampaigns.length}</b> of <b>{campaigns.length}</b> promotions
            </div>
          </div>
        </div>

        {/* Campaigns Table */}
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={{ ...styles.th, width: '40px' }}></th>
                <th style={styles.th}>Promotion Name</th>
                <th style={styles.th}>Discount %</th>
                <th style={styles.th}>Discount Amt</th>
                <th style={styles.th}>Start Date</th>
                <th style={styles.th}>End Date</th>
                <th style={styles.th}>Products</th>
                <th style={styles.th}>Days Left</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="10" style={styles.noDataRow}>
                    Loading promotions...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="10" style={styles.noDataRow}>
                    {error}
                  </td>
                </tr>
              ) : displayCampaigns.length === 0 ? (
                <tr>
                  <td colSpan="10" style={styles.noDataRow}>
                    {filterCategory || filterSubcategory ? 'No promotions match the selected filters.' : 'No promotions found. Create your first promotion!'}
                  </td>
                </tr>
              ) : (
                displayCampaigns.map((campaign) => {
                  const isExpanded = expandedRows.has(campaign.promotionName);
                  const isEditingThisPromotion = editingPromotionName === campaign.promotionName;
                  
                  // Calculate total discount amount for all products
                  const totalDiscountAmount = campaign.products?.reduce((sum, product) => {
                    const discount = product.originalPrice - product.promotionalPrice;
                    return sum + discount;
                  }, 0) || 0;
                  
                  return (
                    <React.Fragment key={campaign.promotionName}>
                      <tr style={{ cursor: 'pointer', backgroundColor: isEditingThisPromotion ? '#fff3cd' : 'transparent' }}>
                        <td 
                          style={{ ...styles.td, textAlign: 'center' }}
                          onClick={() => toggleRowExpansion(campaign.promotionName)}
                        >
                          {isExpanded ? <FiChevronDown size={16} /> : <FiChevronRight size={16} />}
                        </td>
                        <td 
                          style={{ ...styles.td, ...styles.tdLeft }}
                          onClick={() => toggleRowExpansion(campaign.promotionName)}
                        >
                          {campaign.promotionName}
                        </td>
                        <td 
                          style={styles.td}
                          onClick={() => toggleRowExpansion(campaign.promotionName)}
                        >
                          {campaign.discountPercentage}%
                        </td>
                        <td 
                          style={styles.td}
                          onClick={() => toggleRowExpansion(campaign.promotionName)}
                        >
                          <span style={{ color: '#c62828', fontWeight: '600' }}>
                            ₹{totalDiscountAmount.toFixed(2)}
                          </span>
                        </td>
                        <td 
                          style={styles.td}
                          onClick={() => toggleRowExpansion(campaign.promotionName)}
                        >
                          {new Date(campaign.startDate).toLocaleDateString()}
                        </td>
                        <td 
                          style={styles.td}
                          onClick={() => toggleRowExpansion(campaign.promotionName)}
                        >
                          {new Date(campaign.endDate).toLocaleDateString()}
                        </td>
                        <td 
                          style={styles.td}
                          onClick={() => toggleRowExpansion(campaign.promotionName)}
                        >
                          {campaign.products?.length || 0}
                        </td>
                        <td 
                          style={styles.td}
                          onClick={() => toggleRowExpansion(campaign.promotionName)}
                        >
                          <span style={{ 
                            color: campaign.daysRemaining < 0 ? '#c62828' : campaign.daysRemaining <= 3 ? '#f57c00' : '#2e7d32',
                            fontWeight: '600'
                          }}>
                            {campaign.daysRemaining < 0 ? 'Expired' : `${campaign.daysRemaining} days`}
                          </span>
                        </td>
                        <td style={styles.td}>
                          <span
                            style={{
                              ...styles.statusBadge,
                              ...(campaign.isCurrentlyActive ? styles.statusActive : styles.statusInactive),
                              cursor: 'pointer'
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTogglePromotionStatus(campaign);
                            }}
                            title="Click to toggle status"
                          >
                            {campaign.isCurrentlyActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td style={styles.td}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                            {isEditingThisPromotion ? (
                              <button
                                style={{ 
                                  ...styles.actionButton, 
                                  backgroundColor: '#ffcdd2',
                                  color: '#c62828'
                                }}
                                onClick={handleCancelPromotionEdit}
                                title="Cancel Edit"
                              >
                                <FiX />
                              </button>
                            ) : (
                              <>
                                <button
                                  style={{ 
                                    ...styles.actionButton, 
                                    backgroundColor: '#ffecb3',
                                    color: '#f57c00'
                                  }}
                                  onClick={() => handleEditPromotion(campaign)}
                                  title="Edit All Products"
                                >
                                  <FiEdit />
                                </button>
                                <button
                                  style={{ ...styles.actionButton, ...styles.deleteButton }}
                                  onClick={() => handleDeleteAllProducts(campaign.promotionName, campaign.products.map(p => p.id))}
                                  title="Delete Promotion"
                                >
                                  <FiTrash />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                      
                      {/* Expanded Product Details */}
                      {isExpanded && campaign.products && campaign.products.length > 0 && (
                        <tr>
                          <td colSpan="10" style={{ padding: 0, border: 'none' }}>
                            <div style={{
                              backgroundColor: '#f9fafb',
                              padding: '15px 20px',
                              borderTop: '2px solid #e5e7eb',
                              borderBottom: '2px solid #e5e7eb'
                            }}>
                              {/* Edit Form for Promotion Details */}
                              {editingProductId && campaign.products.some(p => p.id === editingProductId) && (
                                <div style={{
                                  backgroundColor: '#fff3cd',
                                  padding: '12px 15px',
                                  borderRadius: '8px',
                                  marginBottom: '15px',
                                  border: '1px solid #ffc107'
                                }}>
                                  <div style={{ fontSize: '13px', fontWeight: '700', marginBottom: '10px', color: '#856404' }}>
                                    Edit Promotion Details
                                  </div>
                                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                                    <div style={{ flex: '1 1 150px', minWidth: '120px' }}>
                                      <label style={{ fontSize: '11px', fontWeight: '600', color: '#333', display: 'block', marginBottom: '4px' }}>
                                        Promotion Name
                                      </label>
                                      <input
                                        type="text"
                                        value={editFormData.promotionName}
                                        onChange={(e) => handleEditFormChange('promotionName', e.target.value)}
                                        style={{
                                          width: '100%',
                                          padding: '6px 8px',
                                          fontSize: '12px',
                                          border: '1px solid #D4AF37',
                                          borderRadius: '4px'
                                        }}
                                      />
                                    </div>
                                    <div style={{ flex: '0 0 100px' }}>
                                      <label style={{ fontSize: '11px', fontWeight: '600', color: '#333', display: 'block', marginBottom: '4px' }}>
                                        Discount (%)
                                      </label>
                                      <input
                                        type="number"
                                        value={editFormData.discountPercentage}
                                        onChange={(e) => handleEditFormChange('discountPercentage', e.target.value)}
                                        style={{
                                          width: '100%',
                                          padding: '6px 8px',
                                          fontSize: '12px',
                                          border: '1px solid #D4AF37',
                                          borderRadius: '4px'
                                        }}
                                        min="0"
                                        max="100"
                                      />
                                    </div>
                                    <div style={{ flex: '0 0 130px' }}>
                                      <label style={{ fontSize: '11px', fontWeight: '600', color: '#333', display: 'block', marginBottom: '4px' }}>
                                        Start Date
                                      </label>
                                      <input
                                        type="date"
                                        value={editFormData.startDate}
                                        onChange={(e) => handleEditFormChange('startDate', e.target.value)}
                                        style={{
                                          width: '100%',
                                          padding: '6px 8px',
                                          fontSize: '12px',
                                          border: '1px solid #D4AF37',
                                          borderRadius: '4px'
                                        }}
                                      />
                                    </div>
                                    <div style={{ flex: '0 0 130px' }}>
                                      <label style={{ fontSize: '11px', fontWeight: '600', color: '#333', display: 'block', marginBottom: '4px' }}>
                                        End Date
                                      </label>
                                      <input
                                        type="date"
                                        value={editFormData.endDate}
                                        onChange={(e) => handleEditFormChange('endDate', e.target.value)}
                                        style={{
                                          width: '100%',
                                          padding: '6px 8px',
                                          fontSize: '12px',
                                          border: '1px solid #D4AF37',
                                          borderRadius: '4px'
                                        }}
                                      />
                                    </div>
                                  </div>
                                  <div style={{ fontSize: '11px', color: '#856404', marginTop: '8px', fontStyle: 'italic' }}>
                                    💡 Edit product prices and status in the table below, then click ✓ to save all changes.
                                  </div>
                                </div>
                              )}
                              
                              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                  <tr>
                                    <th style={{
                                      ...styles.th,
                                      backgroundColor: '#e5e7eb',
                                      fontSize: '11px',
                                      padding: '6px 8px',
                                      textAlign: 'left'
                                    }}>
                                      Product Image
                                    </th>
                                    <th style={{
                                      ...styles.th,
                                      backgroundColor: '#e5e7eb',
                                      fontSize: '11px',
                                      padding: '6px 8px',
                                      textAlign: 'left'
                                    }}>
                                      Product Name
                                    </th>
                                    <th style={{
                                      ...styles.th,
                                      backgroundColor: '#e5e7eb',
                                      fontSize: '11px',
                                      padding: '6px 8px'
                                    }}>
                                      Original Price
                                    </th>
                                    <th style={{
                                      ...styles.th,
                                      backgroundColor: '#e5e7eb',
                                      fontSize: '11px',
                                      padding: '6px 8px'
                                    }}>
                                      Discount %
                                    </th>
                                    <th style={{
                                      ...styles.th,
                                      backgroundColor: '#e5e7eb',
                                      fontSize: '11px',
                                      padding: '6px 8px'
                                    }}>
                                      Discount Amt
                                    </th>
                                    <th style={{
                                      ...styles.th,
                                      backgroundColor: '#e5e7eb',
                                      fontSize: '11px',
                                      padding: '6px 8px'
                                    }}>
                                      Promo Price
                                    </th>
                                    <th style={{
                                      ...styles.th,
                                      backgroundColor: '#e5e7eb',
                                      fontSize: '11px',
                                      padding: '6px 8px'
                                    }}>
                                      Status
                                    </th>
                                    <th style={{
                                      ...styles.th,
                                      backgroundColor: '#e5e7eb',
                                      fontSize: '11px',
                                      padding: '6px 8px'
                                    }}>
                                      Actions
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {campaign.products.map((product) => {
                                    const isEditing = isEditingThisPromotion;
                                    const productEditData = bulkEditData[product.id] || {
                                      originalPrice: product.originalPrice.toString(),
                                      promotionalPrice: product.promotionalPrice.toString(),
                                      status: product.isActive ? 1 : 0
                                    };
                                    
                                    // Calculate discount amount for this product
                                    const originalPrice = parseFloat(isEditing ? productEditData.originalPrice : product.originalPrice) || 0;
                                    const promoPrice = parseFloat(isEditing ? productEditData.promotionalPrice : product.promotionalPrice) || 0;
                                    const discountAmount = originalPrice - promoPrice;
                                    const discountPercentage = isEditing ? (parseFloat(commonEditFields.discountPercentage) || 0) : campaign.discountPercentage;
                                    
                                    return (
                                      <tr key={product.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '8px', textAlign: 'left' }}>
                                          <img
                                            src={product.productImage}
                                            alt={product.productName}
                                            style={{
                                              width: '50px',
                                              height: '50px',
                                              objectFit: 'cover',
                                              borderRadius: '6px'
                                            }}
                                          />
                                        </td>
                                        <td style={{ 
                                          padding: '8px',
                                          fontSize: '12px',
                                          fontWeight: '600',
                                          color: '#333',
                                          textAlign: 'left'
                                        }}>
                                          {product.productName}
                                        </td>
                                        <td style={{ 
                                          padding: '8px',
                                          fontSize: '12px',
                                          textAlign: 'center'
                                        }}>
                                          {isEditing ? (
                                            <input
                                              type="number"
                                              value={productEditData.originalPrice}
                                              onChange={(e) => handleBulkEditChange(product.id, 'originalPrice', e.target.value)}
                                              style={{
                                                width: '80px',
                                                padding: '4px 6px',
                                                fontSize: '11px',
                                                border: '1px solid #D4AF37',
                                                borderRadius: '4px',
                                                textAlign: 'center'
                                              }}
                                              min="0"
                                              step="0.01"
                                            />
                                          ) : (
                                            <span style={{
                                              textDecoration: product.originalPrice > 0 ? 'line-through' : 'none',
                                              color: '#666'
                                            }}>
                                              ₹{product.originalPrice.toFixed(2)}
                                            </span>
                                          )}
                                        </td>
                                        <td style={{ 
                                          padding: '8px',
                                          fontSize: '12px',
                                          textAlign: 'center'
                                        }}>
                                          <span style={{
                                            color: '#f57c00',
                                            fontWeight: '600'
                                          }}>
                                            {discountPercentage}%
                                          </span>
                                        </td>
                                        <td style={{ 
                                          padding: '8px',
                                          fontSize: '12px',
                                          textAlign: 'center'
                                        }}>
                                          <span style={{
                                            color: '#c62828',
                                            fontWeight: '600'
                                          }}>
                                            ₹{discountAmount.toFixed(2)}
                                          </span>
                                        </td>
                                        <td style={{ 
                                          padding: '8px',
                                          fontSize: '12px',
                                          textAlign: 'center'
                                        }}>
                                          {isEditing ? (
                                            <input
                                              type="number"
                                              value={productEditData.promotionalPrice}
                                              readOnly
                                              style={{
                                                width: '80px',
                                                padding: '4px 6px',
                                                fontSize: '11px',
                                                border: '1px solid #10b981',
                                                borderRadius: '4px',
                                                textAlign: 'center',
                                                backgroundColor: '#d1fae5',
                                                color: '#10b981',
                                                fontWeight: '600',
                                                cursor: 'not-allowed'
                                              }}
                                            />
                                          ) : (
                                            <span style={{
                                              color: '#10b981',
                                              fontWeight: '600'
                                            }}>
                                              ₹{product.promotionalPrice.toFixed(2)}
                                            </span>
                                          )}
                                        </td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>
                                          {isEditing ? (
                                            <select
                                              value={productEditData.status}
                                              onChange={(e) => handleBulkEditChange(product.id, 'status', parseInt(e.target.value))}
                                              style={{
                                                padding: '4px 8px',
                                                fontSize: '11px',
                                                border: '1px solid #D4AF37',
                                                borderRadius: '4px',
                                                fontWeight: '600'
                                              }}
                                            >
                                              <option value={1}>Active</option>
                                              <option value={0}>Inactive</option>
                                            </select>
                                          ) : (
                                            <span
                                              style={{
                                                ...styles.statusBadge,
                                                ...(product.isActive ? styles.statusActive : styles.statusInactive),
                                                cursor: 'pointer'
                                              }}
                                              onClick={() => handleToggleProductStatus(product.id, product.isActive, campaign.promotionName)}
                                            >
                                              {product.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                          )}
                                        </td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>
                                          {!isEditing && (
                                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                              <button
                                                style={{ ...styles.actionButton, ...styles.deleteButton }}
                                                onClick={() => handleDeleteProduct(product.id, campaign.promotionName)}
                                                title="Remove from Promotion"
                                              >
                                                <FiTrash />
                                              </button>
                                            </div>
                                          )}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Selector Modal */}
      {showProductSelector && (
        <div style={styles.modalOverlay} onClick={(e) => {
          // Don't close if clicking on dropdown portal elements
          if (e.target === e.currentTarget) {
            setShowProductSelector(false);
          }
        }}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Select Products</h2>
              <button
                style={styles.closeButton}
                onClick={() => setShowProductSelector(false)}
              >
                <FiX />
              </button>
            </div>

            {/* Search and Filter */}
            <div style={styles.filterRow}>
              <div style={styles.filterGroup}>
                <label style={styles.filterLabel}>Search Products</label>
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search by name..."
                  style={styles.input}
                />
              </div>

              <div style={styles.filterGroup}>
                <label style={styles.filterLabel}>Filter by Category</label>
                <div style={styles.dropdown}>
                  <div
                    ref={dropdownToggleRef}
                    style={styles.dropdownToggle}
                    onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                  >
                    <span>
                      {selectedCategory
                        ? categories.find(c => c.id.toString() === selectedCategory)?.name || "All Categories"
                        : "All Categories"}
                    </span>
                    <span>▼</span>
                  </div>

                  {isCategoryOpen && (
                    <DropdownPortal isOpen={isCategoryOpen} targetRef={dropdownToggleRef}>
                      <div style={{
                        ...styles.dropdownMenu,
                        position: 'static',
                        margin: 0,
                        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                        borderRadius: "8px",
                        border: "1px solid rgba(212, 175, 55, 0.3)",
                      }}>
                        <input
                          type="text"
                          placeholder="Search categories..."
                          style={styles.dropdownSearch}
                          value={categorySearch}
                          onChange={(e) => setCategorySearch(e.target.value)}
                          autoFocus
                        />
                        <div
                          style={{
                            ...styles.dropdownItem,
                            backgroundColor: !selectedCategory ? "#fdf6e3" : "white",
                          }}
                          onClick={() => {
                            setSelectedCategory("");
                            setIsCategoryOpen(false);
                            setCategorySearch("");
                          }}
                        >
                          All Categories
                        </div>
                        {filteredCategories.map((cat) => (
                          <div
                            key={cat.id}
                            style={{
                              ...styles.dropdownItem,
                              backgroundColor:
                                selectedCategory === cat.id.toString()
                                  ? "#fdf6e3"
                                  : "white",
                            }}
                            onClick={() => {
                              setSelectedCategory(cat.id.toString());
                              setIsCategoryOpen(false);
                              setCategorySearch("");
                            }}
                          >
                            {cat.name}
                          </div>
                        ))}
                      </div>
                    </DropdownPortal>
                  )}
                </div>
              </div>

              <div style={styles.filterGroup}>
                <label style={styles.filterLabel}>Filter by Subcategory</label>
                <div style={styles.dropdown}>
                  <div
                    ref={subCategoryDropdownRef}
                    style={{
                      ...styles.dropdownToggle,
                      opacity: !selectedCategory || subcategories.length === 0 ? 0.5 : 1,
                      cursor: !selectedCategory || subcategories.length === 0 ? 'not-allowed' : 'pointer'
                    }}
                    onClick={() => {
                      if (selectedCategory && subcategories.length > 0) {
                        setIsSubcategoryOpen(!isSubcategoryOpen);
                      }
                    }}
                  >
                    <span>
                      {!selectedCategory 
                        ? "Select category first"
                        : subcategories.length === 0
                        ? "No subcategories"
                        : selectedSubcategory 
                          ? subcategories.find(sc => sc.id.toString() === selectedSubcategory)?.name || "All Subcategories"
                          : "All Subcategories"}
                    </span>
                    <span>▼</span>
                  </div>

                  {isSubcategoryOpen && subcategories.length > 0 && (
                    <DropdownPortal isOpen={isSubcategoryOpen} targetRef={subCategoryDropdownRef}>
                      <div style={{
                        ...styles.dropdownMenu,
                        position: 'static',
                        margin: 0,
                        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                        borderRadius: "8px",
                        border: "1px solid rgba(212, 175, 55, 0.3)",
                      }}>
                        <input
                          type="text"
                          placeholder="Search subcategories..."
                          style={styles.dropdownSearch}
                          value={subcategorySearch}
                          onChange={(e) => setSubcategorySearch(e.target.value)}
                          autoFocus
                        />
                        <div
                          style={{
                            ...styles.dropdownItem,
                            backgroundColor: !selectedSubcategory ? "#fdf6e3" : "white",
                          }}
                          onClick={() => {
                            setSelectedSubcategory("");
                            setIsSubcategoryOpen(false);
                            setSubcategorySearch("");
                          }}
                        >
                          All Subcategories
                        </div>
                        {filteredSubcategories.map((subCat) => (
                          <div
                            key={subCat.id}
                            style={{
                              ...styles.dropdownItem,
                              backgroundColor:
                                selectedSubcategory === subCat.id.toString()
                                  ? "#fdf6e3"
                                  : "white",
                            }}
                            onClick={() => {
                              setSelectedSubcategory(subCat.id.toString());
                              setIsSubcategoryOpen(false);
                              setSubcategorySearch("");
                            }}
                          >
                            {subCat.name}
                          </div>
                        ))}
                      </div>
                    </DropdownPortal>
                  )}
                </div>
              </div>
            </div>

            {/* Product Grid */}
            <div style={styles.productGrid}>
              {filteredProducts.map(product => {
                const isSelected = selectedProducts.find(p => p.id === product.id);
                const imageUrl = product.imagePath?.split(',')[0]?.trim() || '';
                const categoryName = categories.find(c => c.id === product.categoryID)?.name || 'Unknown';
                
                return (
                  <div
                    key={product.id}
                    style={{
                      ...styles.productCard,
                      ...(isSelected ? styles.productCardSelected : {})
                    }}
                    onClick={() => handleProductSelect(product)}
                  >
                    {imageUrl && (
                      <img
                        src={imageUrl.startsWith('http') ? imageUrl : `${API_BASE_URL}${imageUrl}`}
                        alt={product.prodName}
                        style={styles.productImage}
                      />
                    )}
                    <div style={styles.productName}>{product.prodName}</div>
                    <div style={{ fontSize: '10px', color: '#D4AF37', fontWeight: '600', marginTop: '4px', textTransform: 'uppercase' }}>
                      {categoryName}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                      ₹{product.price}
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredProducts.length === 0 && (
              <div style={styles.noDataRow}>
                No products found
              </div>
            )}

            <div style={{ marginTop: '20px', textAlign: 'right' }}>
              <button
                style={styles.addButton}
                onClick={() => setShowProductSelector(false)}
              >
                Done ({selectedProducts.length} selected)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && successData && (
        <div style={styles.modalOverlay} onClick={() => setShowSuccessModal(false)}>
          <div style={{
            ...styles.modalContent,
            maxWidth: '600px'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={{ ...styles.modalTitle, color: '#10b981' }}>
                ✅ Promotion Created Successfully!
              </h2>
              <button
                style={styles.closeButton}
                onClick={() => setShowSuccessModal(false)}
              >
                <FiX />
              </button>
            </div>

            <div style={{ padding: '20px 0' }}>
              {/* Promotion Details */}
              <div style={{ marginBottom: '20px', padding: '15px', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #86efac' }}>
                <div style={{ fontSize: '14px', marginBottom: '8px' }}>
                  <strong style={{ color: '#166534' }}>Promotion Name:</strong> {successData.data.promotionName}
                </div>
                <div style={{ fontSize: '14px', marginBottom: '8px' }}>
                  <strong style={{ color: '#166534' }}>Discount:</strong> {successData.data.discountPercentage}%
                </div>
                <div style={{ fontSize: '14px', marginBottom: '8px' }}>
                  <strong style={{ color: '#166534' }}>Period:</strong> {successData.data.startDate} to {successData.data.endDate}
                </div>
                <div style={{ fontSize: '14px' }}>
                  <strong style={{ color: '#166534' }}>Total Products:</strong> {successData.data.totalProducts}
                </div>
              </div>

              {/* Products List */}
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', color: '#333' }}>
                  Products in Promotion:
                </h3>
                <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                  {successData.data.products.map((product, index) => (
                    <div key={product.promotionId} style={{
                      padding: '12px',
                      borderBottom: index < successData.data.products.length - 1 ? '1px solid #e5e7eb' : 'none',
                      background: index % 2 === 0 ? '#fff' : '#f9fafb'
                    }}>
                      <div style={{ fontSize: '13px', fontWeight: '600', color: '#1f2937', marginBottom: '4px' }}>
                        {product.productName}
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        Original: <span style={{ textDecoration: product.originalPrice > 0 ? 'line-through' : 'none' }}>
                          ₹{product.originalPrice.toFixed(2)}
                        </span>
                        {product.originalPrice > 0 && (
                          <span style={{ marginLeft: '8px', color: '#10b981', fontWeight: '600' }}>
                            → ₹{product.promotionalPrice.toFixed(2)}
                          </span>
                        )}
                        <span style={{ marginLeft: '8px', color: '#ef4444', fontWeight: '600' }}>
                          ({product.discountPercentage}% OFF)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <button
                style={{
                  ...styles.addButton,
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  padding: '12px 32px'
                }}
                onClick={() => setShowSuccessModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminPromotions;
