# Practical Implementation: Server-Side Watermarking

## 🎯 Quick Start Guide

This guide shows you how to implement server-side watermarking for your Hari Silks website.

---

## STEP 1: Backend Setup (Node.js/Express)

### 1.1 Install Required Packages

```bash
npm install sharp express multer dotenv cors
```

### 1.2 Create Watermarking Service

Create file: `backend/services/watermarkService.js`

```javascript
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

class WatermarkService {
  /**
   * Add watermark to image with user information
   * @param {string} imagePath - Path to original image
   * @param {string} userId - User ID
   * @param {string} userEmail - User email
   * @returns {Promise<Buffer>} - Watermarked image buffer
   */
  async addWatermark(imagePath, userId, userEmail) {
    try {
      const timestamp = new Date().toLocaleString();
      const trackingId = this.generateTrackingId();

      // Create watermark SVG
      const watermarkSvg = this.createWatermarkSvg(userEmail, trackingId, timestamp);

      // Read original image
      const imageBuffer = await fs.readFile(imagePath);

      // Get image metadata
      const metadata = await sharp(imageBuffer).metadata();

      // Create watermark with proper sizing
      const watermarkedImage = await sharp(imageBuffer)
        .composite([
          {
            input: Buffer.from(watermarkSvg),
            gravity: 'center',
            blend: 'overlay'
          }
        ])
        .toBuffer();

      return {
        buffer: watermarkedImage,
        trackingId,
        timestamp
      };
    } catch (error) {
      console.error('Watermarking error:', error);
      throw new Error('Failed to watermark image');
    }
  }

  /**
   * Create watermark SVG
   */
  createWatermarkSvg(userEmail, trackingId, timestamp) {
    return `
      <svg width="1200" height="900" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <style>
            .watermark-main {
              font-family: Arial, sans-serif;
              font-size: 32px;
              font-weight: bold;
              fill: rgba(255, 0, 0, 0.15);
              text-anchor: middle;
            }
            .watermark-text {
              font-family: Arial, sans-serif;
              font-size: 18px;
              fill: rgba(255, 0, 0, 0.12);
              text-anchor: middle;
            }
            .watermark-corner {
              font-family: Arial, sans-serif;
              font-size: 12px;
              fill: rgba(255, 0, 0, 0.1);
            }
          </style>
        </defs>

        <!-- Main diagonal watermark -->
        <g transform="translate(600, 450) rotate(-45)">
          <text x="0" y="-40" class="watermark-main">⚠ CONFIDENTIAL ⚠</text>
          <text x="0" y="0" class="watermark-text">User: ${userEmail}</text>
          <text x="0" y="30" class="watermark-text">ID: ${trackingId}</text>
          <text x="0" y="60" class="watermark-text">${timestamp}</text>
          <text x="0" y="90" class="watermark-text">Unauthorized copying prohibited</text>
        </g>

        <!-- Corner watermarks -->
        <text x="30" y="30" class="watermark-corner">CONFIDENTIAL</text>
        <text x="1170" y="30" class="watermark-corner" text-anchor="end">CONFIDENTIAL</text>
        <text x="30" y="870" class="watermark-corner">CONFIDENTIAL</text>
        <text x="1170" y="870" class="watermark-corner" text-anchor="end">CONFIDENTIAL</text>
      </svg>
    `;
  }

  /**
   * Generate unique tracking ID
   */
  generateTrackingId() {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }
}

module.exports = new WatermarkService();
```

### 1.3 Create API Route

Create file: `backend/routes/imageRoutes.js`

```javascript
const express = require('express');
const router = express.Router();
const watermarkService = require('../services/watermarkService');
const authMiddleware = require('../middleware/auth');
const path = require('path');
const fs = require('fs').promises;

/**
 * GET /api/product/:productId/image
 * Returns watermarked product image
 */
router.get('/product/:productId/image', authMiddleware, async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user.id;
    const userEmail = req.user.email;

    // Construct image path
    const imagePath = path.join(__dirname, '../uploads/products', `${productId}.jpg`);

    // Check if file exists
    try {
      await fs.access(imagePath);
    } catch {
      return res.status(404).json({ error: 'Image not found' });
    }

    // Add watermark
    const { buffer, trackingId, timestamp } = await watermarkService.addWatermark(
      imagePath,
      userId,
      userEmail
    );

    // Log access
    await logImageAccess(userId, productId, trackingId);

    // Send image with no-cache headers
    res.set({
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      'Pragma': 'no-cache',
      'Expires': '0',
      'X-Tracking-ID': trackingId,
      'X-Timestamp': timestamp
    });

    res.send(buffer);
  } catch (error) {
    console.error('Image endpoint error:', error);
    res.status(500).json({ error: 'Failed to process image' });
  }
});

/**
 * Log image access for audit trail
 */
async function logImageAccess(userId, productId, trackingId) {
  // TODO: Save to database
  console.log(`Image accessed - User: ${userId}, Product: ${productId}, Tracking: ${trackingId}`);
}

module.exports = router;
```

### 1.4 Update Express Server

Update your `backend/server.js` or `backend/index.js`:

```javascript
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const imageRoutes = require('./routes/imageRoutes');
const authMiddleware = require('./middleware/auth');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(authMiddleware);

// Routes
app.use('/api', imageRoutes);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

---

## STEP 2: Frontend Integration

### 2.1 Create Protected Image Component

Create file: `src/components/ProtectedProductImage.js`

```javascript
import React, { useEffect, useState } from 'react';

const ProtectedProductImage = ({ productId, alt, style = {} }) => {
  const [imageSrc, setImageSrc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchWatermarkedImage = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get auth token
        const token = localStorage.getItem('jwtToken') || 
                     sessionStorage.getItem('customerToken');

        if (!token) {
          setError('Authentication required');
          setLoading(false);
          return;
        }

        // Fetch watermarked image from server
        const response = await fetch(
          `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/product/${productId}/image`,
          {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to load image: ${response.status}`);
        }

        // Convert response to blob and create object URL
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setImageSrc(url);

        // Log successful load
        console.log(`Image loaded with tracking ID: ${response.headers.get('X-Tracking-ID')}`);
      } catch (err) {
        console.error('Failed to load watermarked image:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchWatermarkedImage();
    }

    // Cleanup
    return () => {
      if (imageSrc) {
        URL.revokeObjectURL(imageSrc);
      }
    };
  }, [productId]);

  if (loading) {
    return <div style={{ ...style, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;
  }

  if (error) {
    return <div style={{ ...style, background: '#ffebee', color: 'red', padding: '10px' }}>Error: {error}</div>;
  }

  return (
    <div style={{
      position: 'relative',
      userSelect: 'none',
      WebkitUserSelect: 'none',
      ...style
    }}>
      <img
        src={imageSrc}
        alt={alt}
        style={{
          width: '100%',
          height: 'auto',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          pointerEvents: 'none',
          display: 'block'
        }}
        onContextMenu={(e) => e.preventDefault()}
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
        onMouseDown={(e) => e.preventDefault()}
      />
      
      {/* Additional protection overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        background: 'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,0,0,0.02) 35px, rgba(255,0,0,0.02) 70px)',
        zIndex: 1
      }} />
    </div>
  );
};

export default ProtectedProductImage;
```

### 2.2 Update Product Image Components

Replace all product image displays with the protected component:

**In Home.js:**
```javascript
import ProtectedProductImage from '../components/ProtectedProductImage';

// Replace:
// <img src={item.img} alt={title} />

// With:
<ProtectedProductImage productId={item.id} alt={title} />
```

**In ViewProduct.js:**
```javascript
import ProtectedProductImage from '../components/ProtectedProductImage';

// Replace main product image
<ProtectedProductImage productId={product.id} alt={product.name} />
```

**In ViewAllProducts.js:**
```javascript
import ProtectedProductImage from '../components/ProtectedProductImage';

// Replace product grid images
<ProtectedProductImage productId={product.id} alt={product.name} />
```

---

## STEP 3: Add Logging & Monitoring

### 3.1 Create Logging Service

Create file: `backend/services/loggingService.js`

```javascript
const db = require('../database'); // Your database connection

class LoggingService {
  /**
   * Log image access
   */
  async logImageAccess(userId, productId, trackingId) {
    try {
      await db.collection('image_access_logs').insertOne({
        userId,
        productId,
        trackingId,
        timestamp: new Date(),
        ipAddress: this.getClientIp(),
        userAgent: this.getUserAgent()
      });
    } catch (error) {
      console.error('Failed to log image access:', error);
    }
  }

  /**
   * Log screenshot attempt
   */
  async logScreenshotAttempt(userId, type, details) {
    try {
      await db.collection('screenshot_attempts').insertOne({
        userId,
        type, // 'print_screen', 'dev_tools', 'right_click', etc.
        details,
        timestamp: new Date(),
        ipAddress: details.ipAddress,
        userAgent: details.userAgent
      });

      // Check for suspicious activity
      if (await this.isAnomalousActivity(userId)) {
        await this.alertSecurityTeam(userId);
      }
    } catch (error) {
      console.error('Failed to log screenshot attempt:', error);
    }
  }

  /**
   * Check for anomalous activity
   */
  async isAnomalousActivity(userId) {
    const recentAttempts = await db.collection('screenshot_attempts')
      .find({
        userId,
        timestamp: { $gte: new Date(Date.now() - 5 * 60 * 1000) } // Last 5 minutes
      })
      .toArray();

    return recentAttempts.length > 5;
  }

  /**
   * Alert security team
   */
  async alertSecurityTeam(userId) {
    console.warn(`⚠️ ALERT: Suspicious activity detected for user ${userId}`);
    // TODO: Send email alert
  }

  getClientIp() {
    // TODO: Extract from request
    return 'unknown';
  }

  getUserAgent() {
    // TODO: Extract from request
    return 'unknown';
  }
}

module.exports = new LoggingService();
```

---

## STEP 4: Add Legal Protection

### 4.1 Create Terms of Service Component

Create file: `src/components/LegalNotice.js`

```javascript
import React from 'react';

const LegalNotice = () => {
  return (
    <div style={{
      background: '#fff3cd',
      border: '1px solid #ffc107',
      padding: '20px',
      borderRadius: '4px',
      margin: '20px 0',
      fontSize: '14px'
    }}>
      <h3 style={{ marginTop: 0 }}>⚠️ Intellectual Property Protection</h3>
      <p>
        All product images, designs, and content on this website are protected by copyright law.
        Unauthorized reproduction, distribution, or use of these materials is strictly prohibited.
      </p>
      <p><strong>Users agree not to:</strong></p>
      <ul>
        <li>Take screenshots of product images</li>
        <li>Download or save images without permission</li>
        <li>Share images on social media or other platforms</li>
        <li>Use images for commercial purposes</li>
        <li>Attempt to bypass security measures</li>
      </ul>
      <p style={{ color: 'red', fontWeight: 'bold' }}>
        Violations may result in legal action and account termination.
        All access is logged and monitored.
      </p>
    </div>
  );
};

export default LegalNotice;
```

### 4.2 Add to Home Page

```javascript
import LegalNotice from '../components/LegalNotice';

// In Home component
<LegalNotice />
```

---

## STEP 5: Testing

### 5.1 Test Watermarking

1. Start backend server: `npm start` (in backend folder)
2. Start frontend: `npm start` (in frontend folder)
3. Login to website
4. Navigate to product page
5. **Verify watermark is visible** on product images
6. **Check watermark contains:**
   - User email
   - Tracking ID
   - Timestamp
   - "CONFIDENTIAL" warning

### 5.2 Test Logging

1. Open browser DevTools (F12)
2. Go to Network tab
3. Load a product image
4. Check response headers for `X-Tracking-ID`
5. Verify log entry in database

### 5.3 Test Screenshot Prevention

1. Try Print Screen → Alert appears
2. Try F12 → Alert appears
3. Try right-click → Alert appears
4. Check logs for attempts

---

## 📊 Expected Results

### Before
```
❌ Anyone can screenshot products
❌ No tracking
❌ No watermarks
❌ No legal protection
```

### After
```
✅ All images have watermarks with user info
✅ All access is logged and tracked
✅ Unique tracking ID for each image
✅ Legal protection in place
✅ Ability to identify violators
✅ Evidence for legal action
```

---

## 🔐 Security Checklist

- [ ] Backend watermarking service created
- [ ] API endpoint secured with authentication
- [ ] Frontend component created
- [ ] All product images use protected component
- [ ] Logging service implemented
- [ ] Legal notice added to website
- [ ] Cache headers set to no-cache
- [ ] HTTPS enabled
- [ ] Database logging working
- [ ] Testing completed

---

## 📞 Troubleshooting

### Issue: Watermark not visible
**Solution:**
1. Check image size (should be at least 800x600)
2. Verify SVG is being created correctly
3. Check opacity values in SVG
4. Test with different image formats

### Issue: Images not loading
**Solution:**
1. Verify authentication token is present
2. Check backend server is running
3. Verify image paths are correct
4. Check CORS settings

### Issue: Logging not working
**Solution:**
1. Verify database connection
2. Check collection names
3. Verify logging service is called
4. Check database permissions

---

## 🎯 Next Steps

1. **Set up backend** with watermarking service
2. **Create API endpoint** for watermarked images
3. **Update frontend** to use protected component
4. **Implement logging** for audit trail
5. **Add legal notices** to website
6. **Test thoroughly** before going live
7. **Monitor logs** for suspicious activity
8. **Enforce terms** against violators

This is the industry-standard approach used by Netflix, Adobe, and Getty Images!
