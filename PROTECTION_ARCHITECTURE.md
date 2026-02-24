# Screenshot Protection Architecture

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │           React Frontend (ProtectedProductImage)         │   │
│  │                                                          │   │
│  │  • Fetches watermarked images from server              │   │
│  │  • Prevents right-click, drag, copy                    │   │
│  │  • Logs screenshot attempts                            │   │
│  │  • Displays legal notices                              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                           ↓                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │        Client-Side Protections (useScreenshotPrevention) │   │
│  │                                                          │   │
│  │  • Block Print Screen key                              │   │
│  │  • Block F12 (Developer Tools)                         │   │
│  │  • Block Ctrl+Shift+S (Screenshot)                     │   │
│  │  • Block right-click                                   │   │
│  │  • Block copy/paste                                    │   │
│  │  • Block drag & drop                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                           ↓                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              CSS Protections (index.css)                │   │
│  │                                                          │   │
│  │  • User-select: none                                   │   │
│  │  • Print media: display none                           │   │
│  │  • Touch callout: none                                 │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
                    HTTPS Connection
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND SERVER                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Authentication Middleware                   │   │
│  │                                                          │   │
│  │  • Verify JWT token                                    │   │
│  │  • Extract user ID and email                           │   │
│  │  • Check permissions                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                           ↓                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │           Image Watermarking Service                     │   │
│  │                                                          │   │
│  │  • Read original image                                 │   │
│  │  • Generate watermark SVG with:                        │   │
│  │    - User email                                        │   │
│  │    - Tracking ID                                       │   │
│  │    - Timestamp                                         │   │
│  │    - "CONFIDENTIAL" warning                            │   │
│  │  • Apply watermark to image                            │   │
│  │  • Return watermarked image buffer                     │   │
│  └──────────────────────────────────────────────────────────┘   │
│                           ↓                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │            Logging & Monitoring Service                 │   │
│  │                                                          │   │
│  │  • Log image access                                    │   │
│  │  • Log screenshot attempts                             │   │
│  │  • Detect anomalous activity                           │   │
│  │  • Alert security team                                 │   │
│  └──────────────────────────────────────────────────────────┘   │
│                           ↓                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                  Database                               │   │
│  │                                                          │   │
│  │  Collections:                                          │   │
│  │  • image_access_logs                                   │   │
│  │  • screenshot_attempts                                 │   │
│  │  • users                                               │   │
│  │  • products                                            │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 Data Flow Diagram

```
User Requests Product Image
        ↓
┌─────────────────────────────────────────┐
│ Frontend: ProtectedProductImage         │
│ - Fetch /api/product/:id/image          │
│ - Include JWT token                     │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ Backend: Authentication Middleware      │
│ - Verify JWT token                      │
│ - Extract user info                     │
│ - Check permissions                     │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ Backend: Image Route Handler            │
│ - Get product ID from URL               │
│ - Get user ID and email from token      │
│ - Construct image path                  │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ Backend: Watermark Service              │
│ - Read original image file              │
│ - Generate tracking ID                  │
│ - Create watermark SVG                  │
│ - Apply watermark to image              │
│ - Return watermarked buffer             │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ Backend: Logging Service                │
│ - Log image access                      │
│ - Save to database:                     │
│   * userId                              │
│   * productId                           │
│   * trackingId                          │
│   * timestamp                           │
│   * ipAddress                           │
│   * userAgent                           │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ Backend: Send Response                  │
│ - Set Cache-Control: no-cache           │
│ - Set Content-Type: image/jpeg          │
│ - Include X-Tracking-ID header          │
│ - Send watermarked image buffer         │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ Frontend: Receive Image                 │
│ - Convert blob to object URL            │
│ - Display in img tag                    │
│ - Apply CSS protections                 │
│ - Prevent right-click, drag, copy       │
└─────────────────────────────────────────┘
        ↓
User Sees Watermarked Image
```

---

## 🔐 Protection Layers Visualization

```
┌─────────────────────────────────────────────────────────────┐
│                    LAYER 1: WATERMARKING                    │
│                    (Server-Side - PRIMARY)                  │
│                                                             │
│  Every image has:                                          │
│  • User email                                              │
│  • Unique tracking ID                                      │
│  • Timestamp                                               │
│  • "CONFIDENTIAL" warning                                  │
│                                                             │
│  Result: Even if screenshot is taken, watermark is visible │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              LAYER 2: CLIENT-SIDE DETERRENTS                │
│                    (Browser-Level)                          │
│                                                             │
│  • Print Screen blocked                                    │
│  • F12 (Dev Tools) blocked                                 │
│  • Ctrl+Shift+S blocked                                    │
│  • Right-click blocked                                     │
│  • Copy/paste blocked                                      │
│  • Drag & drop blocked                                     │
│                                                             │
│  Result: Makes casual screenshot attempts difficult        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│            LAYER 3: MONITORING & LOGGING                    │
│                    (Server-Side Tracking)                   │
│                                                             │
│  • All access logged                                       │
│  • Screenshot attempts tracked                             │
│  • Suspicious patterns detected                            │
│  • Alerts sent to security team                            │
│                                                             │
│  Result: You know who accessed what and when               │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│            LAYER 4: LEGAL PROTECTION                        │
│                    (Terms & Enforcement)                    │
│                                                             │
│  • Terms of service                                        │
│  • Copyright notices                                       │
│  • User agreements                                         │
│  • Legal grounds for action                                │
│                                                             │
│  Result: You can take legal action against violators       │
└─────────────────────────────────────────────────────────────┘
```

---

## 📈 Watermark Example

```
Original Image (800x600)
        ↓
Apply Watermark SVG
        ↓
Result:

┌────────────────────────────────────────────┐
│                                            │
│                                            │
│              PRODUCT IMAGE                 │
│                                            │
│                                            │
│         ⚠ CONFIDENTIAL ⚠                  │
│    User: user@example.com                 │
│    ID: a1b2c3d4e5f6g7h8                   │
│    2024-02-23 10:30:45                    │
│    Unauthorized copying prohibited        │
│                                            │
│                                            │
│                                            │
└────────────────────────────────────────────┘

Watermark is:
• Visible but not intrusive
• Contains user information
• Shows unique tracking ID
• Includes timestamp
• Warns about copying
```

---

## 🔄 Screenshot Attempt Flow

```
User Attempts Screenshot
        ↓
┌─────────────────────────────────────────┐
│ Client-Side Detection                   │
│ - Print Screen key pressed              │
│ - F12 key pressed                       │
│ - Ctrl+Shift+S pressed                  │
│ - Right-click attempted                 │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ Event Listener Triggered                │
│ - preventDefault() called                │
│ - Alert shown to user                   │
│ - Attempt logged                        │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ Log Screenshot Attempt                  │
│ - Send to backend                       │
│ - Save to database                      │
│ - Check for anomalies                   │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ Anomaly Detection                       │
│ - Check attempt frequency               │
│ - Check user history                    │
│ - Detect patterns                       │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ Alert Security Team (if needed)         │
│ - Send email alert                      │
│ - Flag user account                     │
│ - Log incident                          │
└─────────────────────────────────────────┘
```

---

## 📊 Database Schema

```
image_access_logs Collection:
{
  _id: ObjectId,
  userId: "user123",
  productId: "product456",
  trackingId: "a1b2c3d4e5f6g7h8",
  timestamp: ISODate("2024-02-23T10:30:45Z"),
  ipAddress: "192.168.1.1",
  userAgent: "Mozilla/5.0...",
  action: "image_viewed"
}

screenshot_attempts Collection:
{
  _id: ObjectId,
  userId: "user123",
  type: "print_screen",
  details: {
    ipAddress: "192.168.1.1",
    userAgent: "Mozilla/5.0...",
    timestamp: ISODate("2024-02-23T10:30:45Z")
  },
  timestamp: ISODate("2024-02-23T10:30:45Z"),
  flagged: false
}
```

---

## 🎯 Security Effectiveness

```
Protection Method          | Effectiveness | Ease of Bypass
─────────────────────────────────────────────────────────────
Server-Side Watermarking   |     ★★★★★     |      ★★★★★
Monitoring & Logging       |     ★★★★★     |      ★★★★★
Client-Side Deterrents     |     ★★★★☆     |      ★★☆☆☆
Legal Protection           |     ★★★★☆     |      ★★★★★
CSS Protections            |     ★★★☆☆     |      ★★☆☆☆
─────────────────────────────────────────────────────────────

Legend:
★★★★★ = Very Effective
★★★★☆ = Effective
★★★☆☆ = Moderately Effective
★★☆☆☆ = Less Effective
★☆☆☆☆ = Minimal Effectiveness
```

---

## 🚀 Implementation Checklist

```
BACKEND SETUP
├─ [ ] Install Sharp library
├─ [ ] Create watermarkService.js
├─ [ ] Create imageRoutes.js
├─ [ ] Create loggingService.js
├─ [ ] Set up database collections
├─ [ ] Test watermarking locally
└─ [ ] Deploy to production

FRONTEND INTEGRATION
├─ [ ] Create ProtectedProductImage.js
├─ [ ] Update Home.js
├─ [ ] Update ViewProduct.js
├─ [ ] Update ViewAllProducts.js
├─ [ ] Test image loading
└─ [ ] Verify watermarks visible

MONITORING & LOGGING
├─ [ ] Implement logging service
├─ [ ] Create admin dashboard
├─ [ ] Set up alerts
├─ [ ] Test logging
└─ [ ] Monitor logs

LEGAL PROTECTION
├─ [ ] Create LegalNotice component
├─ [ ] Add to website
├─ [ ] Create terms of service
├─ [ ] Create privacy policy
└─ [ ] Get legal review

TESTING & DEPLOYMENT
├─ [ ] Test all features
├─ [ ] Performance testing
├─ [ ] Security testing
├─ [ ] Deploy to production
└─ [ ] Monitor in production
```

---

## 📞 Support

For detailed implementation steps, see: `IMPLEMENT_SERVER_WATERMARKING.md`

For overall strategy, see: `SCREENSHOT_PROTECTION_STRATEGY.md`

For quick reference, see: `SCREENSHOT_PROTECTION_SUMMARY.md`
