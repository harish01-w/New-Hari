# Server-Side Watermarking Implementation Guide

## 🎯 Overview
This guide shows how to implement server-side watermarking - the most effective way to protect product images.

---

## 🔧 Option 1: Node.js/Express Backend

### Step 1: Install Required Packages

```bash
npm install sharp express multer dotenv
```

### Step 2: Create Watermarking Service

Create `backend/services/watermarkService.js`:

```javascript
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

class WatermarkService {
  /**
   * Add watermark to image
   * @param {string} imagePath - Path to original image
   * @param {object} watermarkData - Watermark information
   * @returns {Buffer} - Watermarked image buffer
   */
  static async addWatermark(imagePath, watermarkData) {
    try {
      const {
        userEmail,
        userId,
        timestamp,
        opacity = 0.3
      } = watermarkData;

      // Create watermark text
      const watermarkText = `${userEmail}\n${timestamp}`;

      // Create SVG watermark
      const watermarkSvg = this.createWatermarkSvg(watermarkText, opacity);

      // Get image metadata
      const image = sharp(imagePath);
      const metadata = await image.metadata();

      // Add watermark to image
      const watermarkedImage = await image
        .composite([
          {
            input: Buffer.from(watermarkSvg),
            gravity: 'center'
          }
        ])
        .toBuffer();

      return watermarkedImage;
    } catch (error) {
      console.error('Watermarking error:', error);
      throw error;
    }
  }

  /**
   * Create SVG watermark
   * @param {string} text - Watermark text
   * @param {number} opacity - Opacity (0-1)
   * @returns {string} - SVG string
   */
  static createWatermarkSvg(text, opacity) {
    const lines = text.split('\n');
    const lineHeight = 30;
    const padding = 20;

    let yPosition = padding;
    let textElements = '';

    lines.forEach((line, index) => {
      textElements += `
        <text 
          x="50%" 
          y="${yPosition + (index * lineHeight)}" 
          text-anchor="middle" 
          font-size="24" 
          font-weight="bold" 
          fill="white" 
          opacity="${opacity}"
          text-shadow="2px 2px 4px rgba(0,0,0,0.5)"
          font-family="Arial, sans-serif"
        >
          ${line}
        </text>
      `;
    });

    const svg = `
      <svg width="1000" height="1000" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="shadow">
            <feDropShadow dx="2" dy="2" stdDeviation="3" flood-opacity="0.5"/>
          </filter>
        </defs>
        <g transform="rotate(-45 500 500)" filter="url(#shadow)">
          ${textElements}
        </g>
      </svg>
    `;

    return svg;
  }

  /**
   * Add QR code watermark (optional)
   * @param {string} imagePath - Path to image
   * @param {string} qrData - Data for QR code
   * @returns {Buffer} - Image with QR code
   */
  static async addQRCodeWatermark(imagePath, qrData) {
    // Requires: npm install qrcode
    const QRCode = require('qrcode');

    try {
      // Generate QR code
      const qrImage = await QRCode.toBuffer(qrData, {
        width: 200,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      // Add QR code to image
      const watermarkedImage = await sharp(imagePath)
        .composite([
          {
            input: qrImage,
            gravity: 'southeast',
            offset: { left: 20, top: 20 }
          }
        ])
        .toBuffer();

      return watermarkedImage;
    } catch (error) {
      console.error('QR code watermarking error:', error);
      throw error;
    }
  }
}

module.exports = WatermarkService;
```

### Step 3: Create API Endpoint

Create `backend/routes/imageRoutes.js`:

```javascript
const express = require('express');
const router = express.Router();
const WatermarkService = require('../services/watermarkService');
const { authenticateToken } = require('../middleware/auth');
const { logImageAccess } = require('../middleware/logging');

/**
 * GET /api/product/image/:productId
 * Returns watermarked product image
 */
router.get('/product/image/:productId', authenticateToken, logImageAccess, async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user.id;
    const userEmail = req.user.email;

    // Get image path from database
    const imagePath = await getProductImagePath(productId);

    if (!imagePath) {
      return res.status(404).json({ error: 'Image not found' });
    }

    // Prepare watermark data
    const watermarkData = {
      userEmail,
      userId,
      timestamp: new Date().toISOString(),
      opacity: 0.25
    };

    // Add watermark
    const watermarkedImage = await WatermarkService.addWatermark(
      imagePath,
      watermarkData
    );

    // Send image
    res.set('Content-Type', 'image/jpeg');
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    res.send(watermarkedImage);

  } catch (error) {
    console.error('Image endpoint error:', error);
    res.status(500).json({ error: 'Failed to retrieve image' });
  }
});

/**
 * GET /api/product/image/:productId/preview
 * Returns low-resolution watermarked preview
 */
router.get('/product/image/:productId/preview', authenticateToken, async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user.id;
    const userEmail = req.user.email;

    const imagePath = await getProductImagePath(productId);

    if (!imagePath) {
      return res.status(404).json({ error: 'Image not found' });
    }

    const watermarkData = {
      userEmail,
      userId,
      timestamp: new Date().toISOString(),
      opacity: 0.3
    };

    // Add watermark and resize
    const watermarkedImage = await WatermarkService.addWatermark(
      imagePath,
      watermarkData
    );

    const resizedImage = await sharp(watermarkedImage)
      .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
      .toBuffer();

    res.set('Content-Type', 'image/jpeg');
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.send(resizedImage);

  } catch (error) {
    console.error('Preview endpoint error:', error);
    res.status(500).json({ error: 'Failed to retrieve preview' });
  }
});

module.exports = router;
```

### Step 4: Create Logging Middleware

Create `backend/middleware/logging.js`:

```javascript
const db = require('../database');

/**
 * Middleware to log image access
 */
const logImageAccess = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const userId = req.user.id;
    const userEmail = req.user.email;
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('user-agent');
    const timestamp = new Date();

    // Log to database
    await db.query(
      `INSERT INTO image_access_logs 
       (product_id, user_id, user_email, ip_address, user_agent, timestamp) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [productId, userId, userEmail, ip, userAgent, timestamp]
    );

    // Check for suspicious activity
    const recentAccess = await db.query(
      `SELECT COUNT(*) as count FROM image_access_logs 
       WHERE user_id = ? AND timestamp > DATE_SUB(NOW(), INTERVAL 1 HOUR)`,
      [userId]
    );

    if (recentAccess[0].count > 100) {
      console.warn(`Suspicious activity: User ${userEmail} accessed 100+ images in 1 hour`);
      // Could trigger alert or rate limiting here
    }

    next();
  } catch (error) {
    console.error('Logging error:', error);
    next(); // Continue even if logging fails
  }
};

module.exports = { logImageAccess };
```

### Step 5: Update Frontend

Update your React component to use the watermarked images:

```javascript
// src/components/ProductImage.js
import React from 'react';

const ProductImage = ({ productId, alt }) => {
  const imageUrl = `/api/product/image/${productId}`;

  return (
    <img
      src={imageUrl}
      alt={alt}
      style={{
        maxWidth: '100%',
        height: 'auto',
        userSelect: 'none'
      }}
      onContextMenu={(e) => e.preventDefault()}
      draggable={false}
    />
  );
};

export default ProductImage;
```

---

## 🔧 Option 2: Python/Flask Backend

### Step 1: Install Packages

```bash
pip install flask pillow qrcode python-dotenv
```

### Step 2: Create Watermarking Service

Create `backend/services/watermark_service.py`:

```python
from PIL import Image, ImageDraw, ImageFont
from datetime import datetime
import io
import qrcode

class WatermarkService:
    @staticmethod
    def add_watermark(image_path, watermark_data):
        """Add watermark to image"""
        try:
            # Open image
            image = Image.open(image_path)
            
            # Create watermark text
            user_email = watermark_data.get('user_email')
            timestamp = watermark_data.get('timestamp')
            watermark_text = f"{user_email}\n{timestamp}"
            
            # Create transparent overlay
            overlay = Image.new('RGBA', image.size, (255, 255, 255, 0))
            draw = ImageDraw.Draw(overlay)
            
            # Add text
            font_size = 40
            try:
                font = ImageFont.truetype("arial.ttf", font_size)
            except:
                font = ImageFont.load_default()
            
            # Calculate position (center)
            text_bbox = draw.textbbox((0, 0), watermark_text, font=font)
            text_width = text_bbox[2] - text_bbox[0]
            text_height = text_bbox[3] - text_bbox[1]
            
            x = (image.width - text_width) // 2
            y = (image.height - text_height) // 2
            
            # Draw watermark
            draw.text(
                (x, y),
                watermark_text,
                font=font,
                fill=(255, 255, 255, 80)
            )
            
            # Composite overlay onto image
            image = Image.alpha_composite(image.convert('RGBA'), overlay)
            
            # Convert back to RGB
            image = image.convert('RGB')
            
            # Save to bytes
            img_io = io.BytesIO()
            image.save(img_io, 'JPEG', quality=85)
            img_io.seek(0)
            
            return img_io
            
        except Exception as e:
            print(f"Watermarking error: {e}")
            raise

    @staticmethod
    def add_qr_code(image_path, qr_data):
        """Add QR code to image"""
        try:
            # Open image
            image = Image.open(image_path)
            
            # Generate QR code
            qr = qrcode.QRCode(
                version=1,
                error_correction=qrcode.constants.ERROR_CORRECT_L,
                box_size=10,
                border=4,
            )
            qr.add_data(qr_data)
            qr.make(fit=True)
            
            qr_image = qr.make_image(fill_color="black", back_color="white")
            
            # Resize QR code
            qr_size = 200
            qr_image = qr_image.resize((qr_size, qr_size))
            
            # Paste QR code onto image
            image.paste(qr_image, (image.width - qr_size - 20, image.height - qr_size - 20))
            
            # Save to bytes
            img_io = io.BytesIO()
            image.save(img_io, 'JPEG', quality=85)
            img_io.seek(0)
            
            return img_io
            
        except Exception as e:
            print(f"QR code error: {e}")
            raise
```

### Step 3: Create Flask Routes

Create `backend/routes/image_routes.py`:

```python
from flask import Blueprint, send_file, request, jsonify
from functools import wraps
from datetime import datetime
from services.watermark_service import WatermarkService
from database import db

image_bp = Blueprint('images', __name__, url_prefix='/api')

def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'Unauthorized'}), 401
        # Verify token and get user
        user = verify_token(token)
        if not user:
            return jsonify({'error': 'Invalid token'}), 401
        request.user = user
        return f(*args, **kwargs)
    return decorated

@image_bp.route('/product/image/<int:product_id>', methods=['GET'])
@require_auth
def get_product_image(product_id):
    """Get watermarked product image"""
    try:
        user_id = request.user['id']
        user_email = request.user['email']
        
        # Get image path from database
        image_path = get_product_image_path(product_id)
        
        if not image_path:
            return jsonify({'error': 'Image not found'}), 404
        
        # Log access
        log_image_access(
            product_id=product_id,
            user_id=user_id,
            user_email=user_email,
            ip_address=request.remote_addr,
            user_agent=request.headers.get('User-Agent')
        )
        
        # Add watermark
        watermark_data = {
            'user_email': user_email,
            'user_id': user_id,
            'timestamp': datetime.now().isoformat(),
            'opacity': 0.25
        }
        
        watermarked_image = WatermarkService.add_watermark(
            image_path,
            watermark_data
        )
        
        return send_file(
            watermarked_image,
            mimetype='image/jpeg',
            as_attachment=False,
            download_name=f'product_{product_id}.jpg'
        )
        
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'error': 'Failed to retrieve image'}), 500

def log_image_access(product_id, user_id, user_email, ip_address, user_agent):
    """Log image access to database"""
    try:
        db.execute(
            """INSERT INTO image_access_logs 
               (product_id, user_id, user_email, ip_address, user_agent, timestamp)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (product_id, user_id, user_email, ip_address, user_agent, datetime.now())
        )
        db.commit()
    except Exception as e:
        print(f"Logging error: {e}")
```

---

## 📊 Database Schema

Create table to log image access:

```sql
CREATE TABLE image_access_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  user_id INT NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_product_id (product_id),
  INDEX idx_timestamp (timestamp),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE watermark_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  watermark_text VARCHAR(255),
  opacity DECIMAL(3,2),
  position VARCHAR(50),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id)
);
```

---

## 🚀 Deployment Checklist

- [ ] Set up backend server (Node/Python)
- [ ] Install required packages
- [ ] Create watermarking service
- [ ] Create API endpoints
- [ ] Set up database tables
- [ ] Implement authentication
- [ ] Add logging middleware
- [ ] Update frontend to use API
- [ ] Test watermarking
- [ ] Test logging
- [ ] Set up monitoring
- [ ] Deploy to production

---

## ✅ Benefits of This Approach

✅ **Watermark visible in all contexts** (screenshots, downloads, sharing)
✅ **Traceable to specific user** (email + timestamp)
✅ **Works even if JavaScript disabled**
✅ **Works with screen recording**
✅ **Deters casual copying**
✅ **Enables user identification**
✅ **Provides legal evidence**
✅ **Allows monitoring & alerts**

---

## 📞 Next Steps

1. Choose backend technology (Node or Python)
2. Set up watermarking service
3. Create API endpoints
4. Implement logging
5. Update frontend
6. Test thoroughly
7. Deploy to production
8. Monitor for issues

This is the industry-standard approach used by Netflix, Shutterstock, Getty Images, and other content protection services.
