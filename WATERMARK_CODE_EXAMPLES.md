# Watermark Implementation - Code Examples

## Before & After Comparison

### Example 1: Home.js - CollectionCard Component

#### BEFORE (Manual Watermark)
```jsx
<div style={{ ...imageWrapper, ...imageStyle }}>
  <img
    src={imageError ? getDefaultImage() : img}
    alt={title}
    style={{ ...collectionImage, ...(imageStyle?.img || {}), userSelect: 'none' }}
    onError={handleImageError}
    loading="lazy"
    onContextMenu={(e) => e.preventDefault()}
    draggable={false}
    onDragStart={(e) => e.preventDefault()}
    onMouseDown={(e) => e.preventDefault()}
  />
  {/* Watermark overlay */}
  <div style={{
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
    zIndex: 2,
  }}>
    <span style={{
      fontSize: '24px',
      fontWeight: '700',
      color: 'rgba(255, 255, 255, 0.3)',
      textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)',
      transform: 'rotate(-45deg)',
      whiteSpace: 'nowrap',
      letterSpacing: '2px',
    }}>Hari Silks</span>
  </div>
</div>
```

#### AFTER (Using Component)
```jsx
<div style={{ ...imageWrapper, ...imageStyle }}>
  <ProductImageWithWatermark
    src={imageError ? getDefaultImage() : img}
    alt={title}
    style={{ ...collectionImage, ...(imageStyle?.img || {}), userSelect: 'none' }}
    onError={handleImageError}
    loading="lazy"
    watermarkText="Hari Silks"
    watermarkOpacity={0.3}
    watermarkFontSize="24px"
  />
</div>
```

**Benefits:**
- ✅ 50% less code
- ✅ Easier to maintain
- ✅ Consistent styling
- ✅ Reusable across all screens

---

### Example 2: Promotion.js - Product Image

#### BEFORE (No Watermark)
```jsx
<img
  src={product.imagePath}
  alt={product.prodName}
  style={{
    ...styles.productImage,
    transform: hoveredCard === product.id ? 'scale(1.08)' : 'scale(1)'
  }}
/>
```

#### AFTER (With Watermark)
```jsx
<ProductImageWithWatermark
  src={product.imagePath}
  alt={product.prodName}
  style={{
    ...styles.productImage,
    transform: hoveredCard === product.id ? 'scale(1.08)' : 'scale(1)'
  }}
  watermarkText="Hari Silks"
  watermarkOpacity={0.3}
  watermarkFontSize="24px"
/>
```

**Benefits:**
- ✅ Promotion images now protected
- ✅ Consistent with other pages
- ✅ Minimal code change

---

### Example 3: ViewCart.js - Cart Item Image

#### BEFORE (No Watermark)
```jsx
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
```

#### AFTER (With Watermark)
```jsx
<div style={styles.imageContainer}>
  <ProductImageWithWatermark
    src={item.image}
    alt={item.name}
    style={styles.itemImage}
    onError={(e) => {
      e.target.src = getFallbackImage();
    }}
    watermarkText="Hari Silks"
    watermarkOpacity={0.3}
    watermarkFontSize="16px"
  />
  {item.discountPercentage > 0 && (
    <div style={styles.discountBadgeOverlay}>
      {item.discountPercentage}% OFF
    </div>
  )}
</div>
```

**Benefits:**
- ✅ Cart items now protected
- ✅ Works with discount badges
- ✅ Smaller font size for cart context

---

## Component Usage Patterns

### Pattern 1: Basic Usage
```jsx
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';

<ProductImageWithWatermark
  src={imageUrl}
  alt="Product Name"
/>
```

### Pattern 2: With Custom Opacity
```jsx
// More visible watermark
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product Name"
  watermarkOpacity={0.5}
/>

// Less visible watermark
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product Name"
  watermarkOpacity={0.2}
/>
```

### Pattern 3: With Custom Font Size
```jsx
// Large watermark for hero images
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product Name"
  watermarkFontSize="40px"
/>

// Small watermark for thumbnails
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product Name"
  watermarkFontSize="12px"
/>
```

### Pattern 4: With Custom Text
```jsx
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product Name"
  watermarkText="© Hari Silks"
/>
```

### Pattern 5: With Error Handling
```jsx
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product Name"
  onError={(e) => {
    e.target.src = fallbackImage;
  }}
/>
```

### Pattern 6: With All Options
```jsx
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product Name"
  style={{ width: '100%', height: 'auto' }}
  watermarkText="Hari Silks"
  watermarkOpacity={0.35}
  watermarkFontSize="28px"
  onError={(e) => {
    e.target.src = fallbackImage;
  }}
  loading="lazy"
/>
```

---

## Import Statements

### For Each Screen

**Home.js**
```jsx
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';
```

**Promotion.js**
```jsx
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';
```

**ViewCart.js**
```jsx
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';
```

**ViewProduct.js**
```jsx
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';
```

**Wishlist.js**
```jsx
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';
```

---

## Customization Examples

### Example 1: Adjust Watermark Visibility

```jsx
// Current (30% opacity)
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkOpacity={0.3}
/>

// More visible (50% opacity)
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkOpacity={0.5}
/>

// Less visible (15% opacity)
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkOpacity={0.15}
/>
```

### Example 2: Adjust Watermark Size

```jsx
// Current (24px)
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkFontSize="24px"
/>

// Larger (32px)
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkFontSize="32px"
/>

// Smaller (16px)
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkFontSize="16px"
/>
```

### Example 3: Different Watermark Text

```jsx
// Default
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkText="Hari Silks"
/>

// With copyright
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkText="© Hari Silks"
/>

// With year
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkText="© Hari Silks 2024"
/>

// Custom text
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkText="EXCLUSIVE"
/>
```

---

## Common Use Cases

### Use Case 1: Product Grid
```jsx
{products.map(product => (
  <ProductImageWithWatermark
    key={product.id}
    src={product.image}
    alt={product.name}
    watermarkFontSize="24px"
    watermarkOpacity={0.3}
  />
))}
```

### Use Case 2: Product Carousel
```jsx
{carouselItems.map(item => (
  <ProductImageWithWatermark
    key={item.id}
    src={item.image}
    alt={item.title}
    watermarkFontSize="28px"
    watermarkOpacity={0.35}
  />
))}
```

### Use Case 3: Product Thumbnails
```jsx
{thumbnails.map(thumb => (
  <ProductImageWithWatermark
    key={thumb.id}
    src={thumb.image}
    alt={thumb.name}
    watermarkFontSize="12px"
    watermarkOpacity={0.25}
  />
))}
```

### Use Case 4: Hero Image
```jsx
<ProductImageWithWatermark
  src={heroImage}
  alt="Hero Product"
  watermarkFontSize="48px"
  watermarkOpacity={0.4}
/>
```

---

## Migration Guide

If you have existing watermark code, here's how to migrate:

### Step 1: Import Component
```jsx
import ProductImageWithWatermark from '../components/ProductImageWithWatermark';
```

### Step 2: Replace Image Tag
```jsx
// OLD
<img src={imageUrl} alt="Product" />

// NEW
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
/>
```

### Step 3: Adjust Settings if Needed
```jsx
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkOpacity={0.3}      // Adjust if needed
  watermarkFontSize="24px"    // Adjust if needed
/>
```

---

## Troubleshooting Code

### Issue: Watermark Not Showing

```jsx
// ❌ WRONG - opacity is 0
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkOpacity={0}
/>

// ✅ CORRECT - opacity > 0
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkOpacity={0.3}
/>
```

### Issue: Watermark Too Faint

```jsx
// ❌ WRONG - too low opacity
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkOpacity={0.1}
/>

// ✅ CORRECT - higher opacity
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkOpacity={0.4}
/>
```

### Issue: Watermark Too Bold

```jsx
// ❌ WRONG - too high opacity
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkOpacity={0.8}
/>

// ✅ CORRECT - lower opacity
<ProductImageWithWatermark
  src={imageUrl}
  alt="Product"
  watermarkOpacity={0.2}
/>
```

---

## Summary

The `ProductImageWithWatermark` component provides:
- ✅ Clean, reusable code
- ✅ Consistent watermarking across all pages
- ✅ Easy customization
- ✅ Built-in image protection
- ✅ Responsive design
- ✅ Minimal performance impact

Use it everywhere you display product images!
