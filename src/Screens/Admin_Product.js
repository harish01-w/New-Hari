import React, { useState, useEffect, useRef } from "react";
import Layout from "./AdminLayouts";
import { FiEdit, FiTrash, FiPlus, FiX, FiPackage } from "react-icons/fi";
import axios from "axios";
import localforage from "localforage";
import API_BASE_URL from "./apiConfig";
import { createPortal } from 'react-dom';

const AdminProduct = () => {
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [discount, setDiscount] = useState("");
  const [existingImages, setExistingImages] = useState([]); // For existing image URLs
  const [newImages, setNewImages] = useState([]); // For new image files
  const [expiryDate, setExpiryDate] = useState("");
  const dropdownToggleRef = useRef(null);
  const subCategoryDropdownRef = useRef(null);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubCategory, setSelectedSubCategory] = useState("");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isSubCategoryOpen, setIsSubCategoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [subCategorySearch, setSubCategorySearch] = useState("");
  const [products, setProducts] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [showImageGallery, setShowImageGallery] = useState(false);
  const [selectedProductImages, setSelectedProductImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // NEW: Stock management states
  const [productStock, setProductStock] = useState("");
  const [showSoldOutModal, setShowSoldOutModal] = useState(false);
  const [selectedProductForSoldOut, setSelectedProductForSoldOut] = useState(null);
  const [soldOutQuantity, setSoldOutQuantity] = useState("");
  const [updatingStock, setUpdatingStock] = useState(false);
  
  // Filter states
  const [filterCategory, setFilterCategory] = useState("");
  const [filterSubCategory, setFilterSubCategory] = useState("");
  const [filterSubList, setFilterSubList] = useState([]);
  const [displayProducts, setDisplayProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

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
          zIndex: 9999,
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
            subCategoryName: cat.subCategoryName || null,
          }))
          .filter(cat => cat.id && cat.name);

        setCategories(categoriesData);
      } catch (err) {
        setError("Failed to load categories");
      }
    };
    fetchCategories();
  }, []);

  // Fetch subcategories when category is selected
  useEffect(() => {
    const fetchSubCategories = async () => {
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
            setSubCategories(subCatsData);
            console.log('Subcategories loaded:', subCatsData); // Debug log
          } else {
            setSubCategories([]);
          }
        } catch (err) {
          console.error('Error fetching subcategories:', err);
          // If 404 (no subcategories found), just set empty array
          if (err.response?.status === 404) {
            setSubCategories([]);
          } else {
            setSubCategories([]);
          }
        }
      } else {
        setSubCategories([]);
        setSelectedSubCategory("");
      }
    };

    fetchSubCategories();
  }, [selectedCategory]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const token = await localforage.getItem("jwtToken");
        if (!token) throw new Error("No token");

        const response = await axios.get(`${API_BASE_URL}api/Category/GetProducts`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setProducts(response.data?.data || []);
      } catch (err) {
        setError("Failed to load products");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Fetch subcategories for filter when filterCategory changes
  useEffect(() => {
    const fetchFilterSubCategories = async () => {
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
        setFilterSubCategory("");
      }
    };

    fetchFilterSubCategories();
  }, [filterCategory]);

  // Filter products based on category, subcategory, and search
  useEffect(() => {
    let filtered = products;

    if (filterCategory) {
      filtered = filtered.filter(p => (p.categoryID || p.CategoryID) == filterCategory);
    }

    if (filterSubCategory) {
      filtered = filtered.filter(p => (p.subCategoryID || p.SubCategoryID) == filterSubCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        (p.prodName || p.ProdName || "").toLowerCase().includes(query)
      );
    }

    setDisplayProducts(filtered);
  }, [products, filterCategory, filterSubCategory, searchQuery]);

  // ✅ ADDED: validateForm function
  const validateForm = () => {
    if (!productName.trim()) {
      alert("Please enter a product name.");
      return false;
    }
    if (!selectedCategory) {
      alert("Please select a category.");
      return false;
    }
    if (!productPrice || isNaN(productPrice) || parseFloat(productPrice) <= 0) {
      alert("Please enter a valid price.");
      return false;
    }
    // NEW: Validate stock
    if (!productStock || isNaN(productStock) || parseInt(productStock) < 0) {
      alert("Please enter a valid stock quantity (0 or positive).");
      return false;
    }
    return true;
  };

const handleAddProduct = async () => {
  // Validate form
  if (!productName.trim()) {
    alert("Please enter a product name.");
    return;
  }
  if (!selectedCategory) {
    alert("Please select a category.");
    return;
  }
  const price = parseFloat(productPrice);
  if (isNaN(price) || price < 0) {
    alert("Please enter a valid price (0 or positive).");
    return;
  }

  // Validate stock
  const stock = parseInt(productStock);
  if (isNaN(stock) || stock < 0) {
    alert("Please enter a valid stock quantity (0 or positive).");
    return;
  }

  let discountValue = 0;
  if (discount) {
    discountValue = parseFloat(discount);
    if (isNaN(discountValue) || discountValue < 0 || discountValue > 100) {
      alert("Discount must be between 0 and 100.");
      return;
    }
  }

  try {
    setIsSubmitting(true);
    const token = await localforage.getItem("jwtToken");
    if (!token) throw new Error("No token");

    const formData = new FormData();
    formData.append("CategoryID", selectedCategory);
    formData.append("ProdName", productName.trim());
    formData.append("Price", price);
    formData.append("Discount", discountValue.toString());
    
    // Add stock to form data - matches your API's StockQty parameter
    formData.append("StockQty", stock.toString());
    
    // Add SubCategoryID if selected
    if (selectedSubCategory) {
      formData.append("SubCategoryID", selectedSubCategory);
    }

    // For editing or adding
    formData.append("ID", editId || 0);

    // Handle EXISTING image URLs
    existingImages.forEach((imageUrl) => {
      if (imageUrl && imageUrl.trim() !== "") {
        formData.append("ExistingImageUrls", imageUrl.trim());
      }
    });

    // Handle NEW image files
    newImages.forEach((imageFile) => {
      if (imageFile && typeof imageFile !== "string") {
        formData.append("ImageFiles", imageFile);
      }
    });

    console.log("Submitting product:", {
      name: productName,
      price,
      discount: discountValue,
      stockQty: stock,
      category: selectedCategory,
      subCategoryID: selectedSubCategory,
      existingImages: existingImages.length,
      newImages: newImages.length,
    });

    const response = await axios.post(
      `${API_BASE_URL}api/Category/AddOrUpdateProductInfo`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    if (response.data?.statusCode === 200) {
      // Refresh product list
      const productsResponse = await axios.get(
        `${API_BASE_URL}api/Category/GetProducts`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProducts(productsResponse.data?.data || []);
      resetForm();
      alert(`Product ${editId ? "updated" : "added"} successfully!`);
    } else {
      throw new Error(response.data?.statusDesc || "Unknown error");
    }
  } catch (error) {
    console.error("Save product error:", error);
    if (error.response?.status === 401) {
      alert("Session expired. Please log in again.");
      window.location.href = "/login";
    } else {
      alert(error.response?.data?.statusDesc || error.message || "Failed to save product.");
    }
  } finally {
    setIsSubmitting(false);
  }
};

const handleEdit = async (id) => {
  try {
    setIsLoading(true);
    const token = await localforage.getItem("jwtToken");
    if (!token) {
      alert("Session expired.");
      window.location.href = "/login";
      return;
    }

    const response = await axios.get(
      `${API_BASE_URL}api/Category/EditProducts`,
      {
        headers: { Authorization: `Bearer ${token}` },
        params: { id },
      }
    );

    if (response.data && response.data.statusCode === 200) {
      const product = response.data.data[0];
      
      if (!product) {
        throw new Error("Product not found");
      }

      // Set form fields
      setEditId(id);
      setProductName(product.prodName || "");
      setProductPrice(product.price?.toString() || "");
      // Set stock value - matches your API's StockQty field
      setProductStock(product.stockQty?.toString() || "0");
      setSelectedCategory(product.categoryID?.toString() || "");
      setSelectedSubCategory(product.subCategoryID?.toString() || "");

      // Calculate discount percentage
      let discountPercent = "0";
      if (product.discountAmnt !== null && product.price > 0) {
        discountPercent = (((product.discountAmnt) / product.price) * 100).toFixed(1);
      } else if (product.discount !== null && product.price > 0) {
        discountPercent = product.discount.toString();
      }
      setDiscount(discountPercent);

      // Handle existing images
      const rawImagePath = product.imagePath?.trim() || "";
      let imageUrls = [];
      if (rawImagePath) {
        imageUrls = rawImagePath
          .split(',')
          .map(url => url.trim())
          .filter(url => url !== "");
      }
      setExistingImages(imageUrls);
      setNewImages([]);
      setPreviewUrls([]);

      document.querySelector('form')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      throw new Error(response.data?.statusDesc || "Failed to load product");
    }
  } catch (error) {
    console.error("Edit fetch error:", error);
    alert(error.message || "Failed to load product details. Please try again.");
  } finally {
    setIsLoading(false);
  }
};

// ✅ NEW: Handle sold out/update stock
const handleSoldOutClick = (product) => {
  setSelectedProductForSoldOut(product);
  setSoldOutQuantity("");
  setShowSoldOutModal(true);
};

const handleUpdateStock = async () => {
  if (!selectedProductForSoldOut) return;
  
  const quantity = parseInt(soldOutQuantity);
  if (isNaN(quantity) || quantity <= 0) {
    alert("Please enter a valid quantity (greater than 0).");
    return;
  }

  const currentStock = selectedProductForSoldOut.stockQty || 0;
  if (quantity > currentStock) {
    alert(`Cannot sell more than available stock (${currentStock})`);
    return;
  }

  try {
    setUpdatingStock(true);
    const token = await localforage.getItem("jwtToken");
    if (!token) {
      alert("Session expired.");
      window.location.href = "/login";
      return;
    }

    const newStock = currentStock - quantity;
    
    // Create form data for update
    const formData = new FormData();
    formData.append("ID", selectedProductForSoldOut.id);
    formData.append("CategoryID", selectedProductForSoldOut.categoryID);
    formData.append("ProdName", selectedProductForSoldOut.prodName);
    formData.append("Price", selectedProductForSoldOut.price);
    formData.append("Discount", selectedProductForSoldOut.discount || 0);
    // Update stock
    formData.append("StockQty", newStock.toString());
    
    if (selectedProductForSoldOut.subCategoryID) {
      formData.append("SubCategoryID", selectedProductForSoldOut.subCategoryID);
    }

    // Keep existing images
    if (selectedProductForSoldOut.imagePath) {
      const imageUrls = selectedProductForSoldOut.imagePath.split(',').map(url => url.trim());
      imageUrls.forEach(url => {
        if (url) formData.append("ExistingImageUrls", url);
      });
    }

    const response = await axios.post(
      `${API_BASE_URL}api/Category/AddOrUpdateProductInfo`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    if (response.data?.statusCode === 200) {
      // Refresh product list
      const productsResponse = await axios.get(
        `${API_BASE_URL}api/Category/GetProducts`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProducts(productsResponse.data?.data || []);
      setShowSoldOutModal(false);
      alert(`Stock updated successfully! ${quantity} item(s) marked as sold.`);
    } else {
      throw new Error(response.data?.statusDesc || "Failed to update stock");
    }
  } catch (error) {
    console.error("Update stock error:", error);
    alert(error.response?.data?.statusDesc || error.message || "Failed to update stock.");
  } finally {
    setUpdatingStock(false);
  }
};
// ✅ View all images from the form (existing + new)
const handleViewAllFormImages = () => {
  const existingFullUrls = existingImages.map(url =>
    url.startsWith("http") ? url : `${API_BASE_URL}${url}`
  );
  const newImagePreviews = previewUrls; // These are blob URLs for new files

  const allImageUrls = [...existingFullUrls, ...newImagePreviews].filter(Boolean);

  if (allImageUrls.length === 0) return;

  setSelectedProductImages(allImageUrls);
  setCurrentImageIndex(0);
  setShowImageGallery(true);
};

const handleImageChange = (e) => {
  const files = Array.from(e.target.files);
  if (files.length === 0) return;

  const validFiles = files.filter(file => {
    if (file.size > 500 * 1024) {
      alert(`Image ${file.name} must be smaller than 500KB`);
      return false;
    }
    return true;
  });

  if (validFiles.length === 0) return;

  setNewImages(prev => [...prev, ...validFiles]);

  // ✅ Only create previews for NEW files
  const newPreviewUrls = validFiles.map(file => URL.createObjectURL(file));
  setPreviewUrls(prev => [...prev, ...newPreviewUrls]); // These are ONLY for new images
};

const handleRemoveImage = (index, type) => {
  if (type === 'existing') {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  } else {
    setNewImages(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  }
};
  
  // ✅ ADDED: handleViewImages function
  const handleViewImages = (product) => {
  if (product.imagePath) {
    const imageUrls = product.imagePath.split(',').map(url => url.trim()).filter(url => url !== "");
    setSelectedProductImages(imageUrls);
    setCurrentImageIndex(0);
    setShowImageGallery(true);
  }
};

  // ✅ ADDED: handlePrevImage function
  const handlePrevImage = () => {
    setCurrentImageIndex(prev => 
      prev > 0 ? prev - 1 : selectedProductImages.length - 1
    );
  };

  // ✅ ADDED: handleNextImage function
  const handleNextImage = () => {
    setCurrentImageIndex(prev => 
      prev < selectedProductImages.length - 1 ? prev + 1 : 0
    );
  };

  // ✅ ADDED: handleDelete function
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      const token = await localforage.getItem("jwtToken");
      if (!token) {
        alert("Not authenticated.");
        window.location.href = "/login";
        return;
      }

      const deleteResponse = await axios.post(
        `${API_BASE_URL}api/Category/DeleteProduct`,
        null,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: { id },
        }
      );

      if (deleteResponse.data.statusCode === 200) {
        setProducts(prev => prev.filter(p => p.id !== id));
        alert("Product deleted successfully!");
      } else {
        throw new Error(deleteResponse.data.statusDesc);
      }
    } catch (error) {
      alert(error.response?.data?.statusDesc || "Failed to delete product.");
    }
  };

  const resetForm = () => {
    setProductName("");
    setProductPrice("");
    setDiscount("");
    // NEW: Reset stock
    setProductStock("");
    setExistingImages([]);
    setNewImages([]);
    setExpiryDate("");
    setEditId(null);
    setSelectedCategory("");
    setSelectedSubCategory("");
    setPreviewUrls([]);
    setIsLoading(false);
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = "";
  };

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const filteredSubCategories = subCategories.filter(subCat =>
    subCat.name.toLowerCase().includes(subCategorySearch.toLowerCase())
  );

  // ===== STYLES =====
  const styles = {
    container: {
      padding: "10px",
      fontFamily: "'Lora', serif",
      color: "#1a1a1a",
      maxWidth: "100%",
    },
    title: {
      fontSize: "24px",
      fontWeight: "700",
      color: "#1a1a1a",
      marginBottom: "10px",
      fontFamily: "'Playfair Display', serif",
      textAlign: "center",
    },
    formContainer: {
      backgroundColor: "rgba(255, 255, 255, 0.85)",
      backdropFilter: "blur(6px)",
      WebkitBackdropFilter: "blur(6px)",
      borderRadius: "12px",
      padding: "20px",
      marginBottom: "30px",
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
      border: "1px solid rgba(212, 175, 55, 0.2)",
    },
    filterRow: {
      display: "flex",
      flexWrap: "wrap",
      gap: "15px",
      alignItems: "flex-end",
    },
    filterGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      flex: "1 1 180px",
      minWidth: "150px",
    },
    filterLabel: {
      fontWeight: "600",
      fontSize: "14px",
      color: "#333",
      fontFamily: "'Lora', serif",
    },
    input: {
      width: "100%",
      padding: "10px 12px",
      fontSize: "14px",
      borderRadius: "8px",
      border: "1px solid rgba(212, 175, 55, 0.3)",
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      fontFamily: "'Lora', serif",
      color: "#1a1a1a",
      boxSizing: "border-box",
    },
    dropdown: {
      position: "relative",
      width: "85%",
    },
    dropdownToggle: {
      width: "100%",
      padding: "10px 12px",
      fontSize: "14px",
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
      maxHeight: "200px",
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
      padding: "8px 12px",
      fontSize: "13px",
      border: "none",
      borderBottom: "1px solid #eee",
      outline: "none",
      fontFamily: "'Lora', serif",
    },
    dropdownItem: {
      padding: "10px 12px",
      cursor: "pointer",
      fontSize: "14px",
      fontFamily: "'Lora', serif",
    },
    addButtonContainer: {
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "flex-end",
      flex: "1 1 150px",
      minWidth: "150px",
    },
    addButton: {
      padding: "12px 24px",
      backgroundColor: "#D4AF37",
      color: "#000",
      border: "none",
      borderRadius: "28px",
      fontSize: "15px",
      fontWeight: "700",
      fontFamily: "'Montserrat', sans-serif",
      cursor: "pointer",
      transition: "all 0.3s ease",
      boxShadow: "0 4px 12px rgba(212, 175, 55, 0.3)",
      minWidth: "140px",
      whiteSpace: "nowrap",
    },
    fileInputDisplay: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      width: "100%",
      flexWrap: "wrap",
    },
    browseButton: {
      padding: "8px 16px",
      backgroundColor: "#f5f5f5",
      border: "1px solid #ddd",
      borderRadius: "6px",
      cursor: "pointer",
      fontSize: "14px",
      color: "#333",
      marginBottom:"0px",
      fontFamily: "'Lora', serif",
    },
    imagePreviewContainer: {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  // Remove marginTop since it's now in a flex layout
},
    imagePreview: {
      position: "relative",
      width: "50px",
      height: "50px",
    },
    previewImage: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      borderRadius: "4px",
      border: "1px solid #ddd",
    },
    imageBadge: {
      position: "absolute",
      top: "-5px",
      right: "-5px",
      backgroundColor: "#D4AF37",
      color: "#000",
      borderRadius: "10px",
      padding: "1px 4px",
      fontSize: "8px",
      fontWeight: "bold",
    },
    removeImage: {
      position: "absolute",
      top: "-5px",
      right: "-5px",
      backgroundColor: "#c62828",
      color: "white",
      borderRadius: "50%",
      width: "18px",
      height: "18px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "12px",
      cursor: "pointer",
      border: "1px solid white",
    },
    tableContainer: {
      backgroundColor: "rgba(255, 255, 255, 0.85)",
      backdropFilter: "blur(6px)",
      WebkitBackdropFilter: "blur(6px)",
      borderRadius: "12px",
      overflow: "hidden",
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
      border: "1px solid rgba(212, 175, 55, 0.2)",
      maxHeight: "300px",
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
      fontSize: "15px",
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
      fontSize: "14px",
      border: "1px solid rgba(212, 175, 55, 0.15)",
      backgroundColor: "#fff",
    },
    tdLeft: {
      textAlign: "left",
      paddingLeft: "20px",
    },
    productImage: {
      width: "40px",
      height: "40px",
      objectFit: "cover",
      borderRadius: "6px",
      border: "1px solid #eee",
    },
    imageContainer: {
      position: "relative",
      display: "inline-block",
    },
    imageCountBadge: {
      position: "absolute",
      top: "-5px",
      right: "-5px",
      backgroundColor: "#D4AF37",
      color: "#000",
      borderRadius: "50%",
      width: "18px",
      height: "18px",
      fontSize: "10px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "bold",
      cursor: "pointer",
    },
    actionButton: {
      width: "24px",
      height: "24px",
      borderRadius: "50%",
      border: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      transition: "all 0.2s ease",
      fontSize: "16px",
    },
    editButton: {
      backgroundColor: "#e0e0e0",
      color: "#333",
    },
    deleteButton: {
      backgroundColor: "#ffcdd2",
      color: "#c62828",
    },
    // NEW: Stock button style
    stockButton: {
      backgroundColor: "#D4AF37",
      color: "#000",
      marginLeft: "5px",
    },
    noDataRow: {
      textAlign: "center",
      padding: "24px",
      color: "#666",
      fontStyle: "italic",
      fontSize: "15px",
    },
    // Gallery Modal Styles
    galleryOverlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      zIndex: 10000,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    galleryContainer: {
      position: "relative",
      maxWidth: "90%",
      maxHeight: "90%",
      backgroundColor: "white",
      borderRadius: "12px",
      padding: "20px",
    },
    galleryImage: {
      maxWidth: "100%",
      maxHeight: "70vh",
      objectFit: "contain",
    },
    galleryNav: {
      position: "absolute",
      top: "50%",
      transform: "translateY(-50%)",
      backgroundColor: "rgba(212, 175, 55, 0.8)",
      border: "none",
      borderRadius: "50%",
      width: "40px",
      height: "40px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      fontSize: "20px",
      color: "#000",
    },
    galleryPrev: {
      left: "10px",
    },
    galleryNext: {
      right: "10px",
    },
    imagePreviewContainer: {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
},
    galleryClose: {
      position: "absolute",
      top: "10px",
      right: "10px",
      backgroundColor: "#c62828",
      border: "none",
      borderRadius: "50%",
      width: "30px",
      height: "30px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      fontSize: "16px",
      color: "white",
    },
    galleryCounter: {
      position: "absolute",
      bottom: "10px",
      left: "50%",
      transform: "translateX(-50%)",
      backgroundColor: "rgba(0, 0, 0, 0.7)",
      color: "white",
      padding: "5px 10px",
      borderRadius: "20px",
      fontSize: "14px",
    },
    // NEW: Sold Out Modal Styles
    modalOverlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      zIndex: 10001,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    modalContent: {
      backgroundColor: "white",
      borderRadius: "12px",
      padding: "25px",
      maxWidth: "400px",
      width: "90%",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
    },
    modalTitle: {
      fontSize: "20px",
      fontWeight: "700",
      color: "#333",
      marginBottom: "15px",
      fontFamily: "'Playfair Display', serif",
    },
    modalText: {
      fontSize: "14px",
      color: "#666",
      marginBottom: "20px",
      lineHeight: "1.5",
    },
    modalInput: {
      width: "100%",
      padding: "10px 12px",
      fontSize: "14px",
      borderRadius: "8px",
      border: "1px solid #ddd",
      marginBottom: "20px",
      fontFamily: "'Lora', serif",
    },
    modalButtons: {
      display: "flex",
      gap: "10px",
      justifyContent: "flex-end",
    },
    modalButton: {
      padding: "10px 20px",
      borderRadius: "6px",
      border: "none",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.2s ease",
    },
    modalButtonPrimary: {
      backgroundColor: "#D4AF37",
      color: "#000",
    },
    modalButtonSecondary: {
      backgroundColor: "#f0f0f0",
      color: "#666",
    },
  };
// Inside your component, or better in global CSS
useEffect(() => {
  const style = document.createElement('style');
  style.textContent = `
    .image-scroll-container::-webkit-scrollbar {
      height: 6px;
    }
    .image-scroll-container::-webkit-scrollbar-thumb {
      background: #D4AF37;
      border-radius: 3px;
    }
    .image-scroll-container::-webkit-scrollbar-track {
      background: #f1f1f1;
    }
  `;
  document.head.appendChild(style);
  return () => document.head.removeChild(style);
}, []);
  return (
    <>
      <Layout />

      <div style={styles.container}>
        {/* Form */}
        <div style={styles.formContainer}>
          <div style={styles.filterRow}>
            {/* Category */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Category</label>
              <div style={styles.dropdown}>
                <div
                  ref={dropdownToggleRef}
                  style={styles.dropdownToggle}
                  onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                >
                  <span>
                    {selectedCategory
                      ? categories.find(c => c.id.toString() === selectedCategory)?.name || "Select Category"
                      : "Select Category"}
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
                      <div>
                        {filteredCategories.length === 0 ? (
                          <div style={{ padding: "12px", color: "#999", textAlign: "center" }}>
                            No categories found
                          </div>
                        ) : (
                          filteredCategories.map((cat) => (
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
                          ))
                        )}
                      </div>
                    </div>
                  </DropdownPortal>
                )}
              </div>
            </div>

            {/* Sub Category */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Sub Category</label>
              <div style={styles.dropdown}>
                <div
                  ref={subCategoryDropdownRef}
                  style={{
                    ...styles.dropdownToggle,
                    opacity: !selectedCategory || subCategories.length === 0 ? 0.5 : 1,
                    cursor: !selectedCategory || subCategories.length === 0 ? 'not-allowed' : 'pointer'
                  }}
                  onClick={() => {
                    if (selectedCategory && subCategories.length > 0) {
                      setIsSubCategoryOpen(!isSubCategoryOpen);
                    }
                  }}
                >
                  <span>
                    {!selectedCategory 
                      ? "Select category first"
                      : subCategories.length === 0
                      ? "No subcategories"
                      : selectedSubCategory 
                        ? subCategories.find(sc => sc.id.toString() === selectedSubCategory)?.name || "Select Sub Category"
                        : "Select Sub Category"}
                  </span>
                  <span>▼</span>
                </div>

                {isSubCategoryOpen && subCategories.length > 0 && (
                  <DropdownPortal isOpen={isSubCategoryOpen} targetRef={subCategoryDropdownRef}>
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
                        value={subCategorySearch}
                        onChange={(e) => setSubCategorySearch(e.target.value)}
                        autoFocus
                      />
                      <div>
                        {filteredSubCategories.length === 0 ? (
                          <div style={{ padding: "12px", color: "#999", textAlign: "center" }}>
                            No subcategories found
                          </div>
                        ) : (
                          filteredSubCategories.map((subCat) => (
                            <div
                              key={subCat.id}
                              style={{
                                ...styles.dropdownItem,
                                backgroundColor:
                                  selectedSubCategory === subCat.id.toString()
                                    ? "#fdf6e3"
                                    : "white",
                              }}
                              onClick={() => {
                                setSelectedSubCategory(subCat.id.toString());
                                setIsSubCategoryOpen(false);
                                setSubCategorySearch("");
                              }}
                            >
                              {subCat.name}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </DropdownPortal>
                )}
              </div>
            </div>

            {/* Product Name */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Product Name</label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                style={styles.input}
                placeholder="Enter product name"
                disabled={isLoading}
              />
            </div>

            {/* NEW: Product Stock */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Product Stock</label>
              <input
                type="number"
                value={productStock}
                onChange={(e) => setProductStock(e.target.value)}
                style={styles.input}
                placeholder="Enter stock quantity"
                min="0"
              />
            </div>

            {/* Price */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Price</label>
              <input
                type="number"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
                style={styles.input}
                placeholder="Enter the price"
              />
            </div>

            {/* Discount */}
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Discount (%)</label>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                style={styles.input}
                placeholder="Enter discount percentage"
              />
            </div>


{/* ===== Scrollable Image Gallery in Form ===== */}
{/* ===== Aligned Image Input Field ===== */}
<div style={styles.filterGroup}>
  <label style={styles.filterLabel}>Images</label>
  
  {/* Mimic standard input style */}
  <div style={{
    ...styles.input,
    display: 'flex',
    alignItems: 'center',
    padding: '4px 8px', // slightly less vertical padding to fit content
    minHeight: 'auto',
    height: 'auto',
    backgroundColor: '#fff',
    boxSizing: 'border-box',
  }}>
    {/* Add Button */}
    <div style={{ flexShrink: 0, marginRight: '8px' }}>
      <input
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        style={{ display: "none" }}
        id="file-input"
        multiple
      />
      <label htmlFor="file-input" style={{
        ...styles.browseButton,
        padding: '4px 10px',
        fontSize: '13px',
        backgroundColor: '#f0f0f0',
        border: '1px solid #ccc',
        borderRadius: '4px',
      }}>
        <FiPlus size={12} style={{ marginRight: "4px" }} />
        Add
      </label>
    </div>

    {/* Scrollable Image Previews */}
    <div style={{
      display: 'flex',
      overflowX: 'auto',
      gap: '6px',
      padding: '2px 0',
      flex: 1,
      minHeight: '30px', // matches input height minus padding
      alignItems: 'center',
      scrollbarWidth: 'thin',
      scrollbarColor: '#D4AF37 transparent',
    }}>
      {existingImages.length === 0 && newImages.length === 0 ? (
        <span style={{ color: '#999', fontSize: '13px', fontStyle: 'italic' }}>
          No images
        </span>
      ) : (
        <>
          {existingImages.map((url, index) => (
            <div key={`existing-${index}`} style={{
              position: 'relative',
              width: '25px',
              height: '25px',
              flexShrink: 0,
            }}>
              <img 
                src={url.startsWith("http") ? url : `${API_BASE_URL}${url}`} 
                alt={`Existing ${index}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: '4px',
                  border: '1px solid #ddd',
                }}
              />
              <div 
                style={{
                  position: 'absolute',
                  top: '-6px',
                  right: '-6px',
                  backgroundColor: '#c62828',
                  color: 'white',
                  borderRadius: '50%',
                  width: '16px',
                  height: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  cursor: 'pointer',
                  border: '1px solid white',
                }}
                onClick={() => handleRemoveImage(index, 'existing')}
                title="Remove image"
              >
                <FiX size={8} />
              </div>
            </div>
          ))}
          {previewUrls.map((url, index) => (
            <div key={`new-${index}`} style={{
              position: 'relative',
              width: '25px',
              height: '25px',
              flexShrink: 0,
            }}>
              <img 
                src={url} 
                alt={`New ${index}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: '4px',
                  border: '1px solid #ddd',
                }}
              />
              <div 
                style={{
                  position: 'absolute',
                  top: '-6px',
                  right: '-6px',
                  backgroundColor: '#1976d2',
                  color: 'white',
                  borderRadius: '50%',
                  width: '16px',
                  height: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  cursor: 'pointer',
                  border: '1px solid white',
                }}
                onClick={() => handleRemoveImage(index, 'new')}
                title="Remove new image"
              >
                <FiX size={8} />
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  </div>
</div>


            {/* Add Product Button */}
            <div style={styles.addButtonContainer}>
              <button
                onClick={handleAddProduct}
                disabled={isSubmitting}
                style={{
                  ...styles.addButton,
                  opacity: isSubmitting ? 0.8 : 1,
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                }}
              >
                {isSubmitting ? "Processing..." : editId ? "Update Product" : "Add Product"}
              </button>
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div style={styles.formContainer}>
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
                value={filterSubCategory}
                onChange={(e) => setFilterSubCategory(e.target.value)}
                disabled={!filterCategory || filterSubList.length === 0}
              >
                <option value="">All Subcategories</option>
                {filterSubList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <div style={{ ...styles.filterGroup, flex: '1 1 250px' }}>
              <label style={styles.filterLabel}>Search Products</label>
              <input
                type="text"
                style={styles.input}
                placeholder="Search by product name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button
              style={{ ...styles.addButton, marginTop: '20px', minWidth: '100px' }}
              onClick={() => { setFilterCategory(""); setFilterSubCategory(""); setSearchQuery(""); }}
            >
              Reset
            </button>

            <div style={{ fontSize: '13px', color: '#666', marginTop: '20px', marginLeft: 'auto' }}>
              <b>{displayProducts.length}</b> of <b>{products.length}</b> products
            </div>
          </div>
        </div>

        {/* Products Table - UPDATED with Stock column and Sold Out button */}
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>S.No</th>
                <th style={styles.th}>Product No</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Sub Category</th>
                <th style={styles.th}>Product Name</th>
                <th style={styles.th}>Stock</th> {/* NEW */}
                <th style={styles.th}>Price (₹)</th>
                <th style={styles.th}>Discount (%)</th>
                <th style={styles.th}>Images</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="10" style={styles.noDataRow}> {/* Updated colSpan */}
                    Loading products...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="10" style={styles.noDataRow}> {/* Updated colSpan */}
                    {error}
                  </td>
                </tr>
              ) : displayProducts.length === 0 ? (
                <tr>
                  <td colSpan="10" style={styles.noDataRow}> {/* Updated colSpan */}
                    {filterCategory || filterSubCategory || searchQuery 
                      ? 'No products match the selected filters.' 
                      : 'No products found'}
                  </td>
                </tr>
              ) : (
                displayProducts.map((product, index) => {
                  const productImages = product.imagePath ? [product.imagePath] : [];
                  const imageCount = productImages.length;
                  
                  return (
                    <tr key={product.id}>
                      <td style={styles.td}>{index + 1}</td>
                      <td style={styles.td}>{product.prodCode}</td>
                      <td style={{ ...styles.td, ...styles.tdLeft }}>
                        {categories.find(c => c.id === product.categoryID)?.name || '—'}
                      </td>
                      <td style={styles.td}>{product.subCategoryName || '—'}</td>
                      <td style={{ ...styles.td, ...styles.tdLeft }}>{product.prodName}</td>
                      {/* NEW: Stock column with color coding */}
                    <td style={{
  ...styles.td,
  fontWeight: 'bold',
  color: (product.stockQty || 0) <= 0 ? '#c62828' : 
         (product.stockQty || 0) < 10 ? '#f57c00' : '#2e7d32'
}}>
  {product.stockQty !== undefined && product.stockQty !== null 
    ? product.stockQty 
    : '0'}
</td>
                      <td style={styles.td}>{parseFloat(product.price).toFixed(2)}</td>
                      <td style={styles.td}>
                        {product.discount !== undefined && product.discount !== null
                          ? parseFloat(product.discount).toFixed(2)
                          : "0.00"}
                      </td>
                      <td style={styles.td}>
                        {product.imagePath ? (() => {
                          const imageUrls = product.imagePath.split(',').map(url => url.trim()).filter(url => url !== "");
                          const imageCount = imageUrls.length;
                          
                          if (imageCount === 0) {
                            return <span style={{ color: "#999" }}>—</span>;
                          }
                          
                          return (
                            <div style={styles.imageContainer}>
                              <img
                                src={imageUrls[0].startsWith("http") ? imageUrls[0] : `${API_BASE_URL}${imageUrls[0]}`}
                                alt="Product"
                                style={{...styles.productImage, cursor: 'pointer'}}
                                onClick={() => handleViewImages(product)}
                              />
                              {imageCount > 1 && (
                                <div 
                                  style={styles.imageCountBadge}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewImages(product);
                                  }}
                                  title={`Click to view all ${imageCount} images`}
                                >
                                  +{imageCount - 1}
                                </div>
                              )}
                            </div>
                          );
                        })() : (
                          <span style={{ color: "#999" }}>—</span>
                        )}
                      </td>
                      <td style={styles.td}>
                        <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                          <button
                            onClick={() => handleEdit(product.id)}
                            style={{ ...styles.actionButton, ...styles.editButton }}
                            title="Edit"
                          >
                            <FiEdit />
                          </button>
                          {/* NEW: Sold Out/Update Stock button */}
                          <button
                            onClick={() => handleSoldOutClick(product)}
                            style={{ ...styles.actionButton, ...styles.stockButton }}
                            title="Update Stock (Sold Out)"
                          >
                            <FiPackage />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            style={{ ...styles.actionButton, ...styles.deleteButton }}
                            title="Delete"
                          >
                            <FiTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Image Gallery Modal */}
      {showImageGallery && selectedProductImages.length > 0 && (
        <div style={styles.galleryOverlay}>
          <div style={styles.galleryContainer}>
            <button
              style={styles.galleryClose}
              onClick={() => setShowImageGallery(false)}
            >
              <FiX />
            </button>
            
            <button
              style={{ ...styles.galleryNav, ...styles.galleryPrev }}
              onClick={handlePrevImage}
            >
              ‹
            </button>
            
            <img
              src={
                selectedProductImages[currentImageIndex].startsWith("http")
                  ? selectedProductImages[currentImageIndex]
                  : `${API_BASE_URL}${selectedProductImages[currentImageIndex]}`
              }
              alt={`Product ${currentImageIndex + 1}`}
              style={styles.galleryImage}
            />
            
            <button
              style={{ ...styles.galleryNav, ...styles.galleryNext }}
              onClick={handleNextImage}
            >
              ›
            </button>
            
            <div style={styles.galleryCounter}>
              {currentImageIndex + 1} / {selectedProductImages.length}
            </div>
          </div>
        </div>
      )}

      {/* NEW: Sold Out Modal */}
      {showSoldOutModal && selectedProductForSoldOut && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h3 style={styles.modalTitle}>Update Stock - {selectedProductForSoldOut.prodName}</h3>
            <p style={styles.modalText}>
              Current Stock: <strong>{selectedProductForSoldOut.stock || 0}</strong>
            </p>
            <p style={styles.modalText}>
              Enter quantity sold:
            </p>
            <input
              type="number"
              style={styles.modalInput}
              value={soldOutQuantity}
              onChange={(e) => setSoldOutQuantity(e.target.value)}
              placeholder="Enter quantity"
              min="1"
              max={selectedProductForSoldOut.stock || 0}
              autoFocus
            />
            <div style={styles.modalButtons}>
              <button
                style={{ ...styles.modalButton, ...styles.modalButtonSecondary }}
                onClick={() => setShowSoldOutModal(false)}
                disabled={updatingStock}
              >
                Cancel
              </button>
              <button
                style={{ ...styles.modalButton, ...styles.modalButtonPrimary }}
                onClick={handleUpdateStock}
                disabled={updatingStock}
              >
                {updatingStock ? "Updating..." : "Update Stock"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminProduct;