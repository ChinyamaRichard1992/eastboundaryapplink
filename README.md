# 🎓 East Boundary School Management System

A comprehensive, **offline-first** school management system built with vanilla JavaScript and Firebase. Manage students, teachers, staff, payments, and payroll - all in one place!

## ✨ Features

### 👨‍🎓 Student Management
- Complete student profiles with photos
- Grade-based organization (Nursery to Grade 9)
- Contact information and next of kin details
- Search and filter capabilities
- Payment overview per student

### 👩‍🏫 Teacher Management
- Teacher registration and profiles
- Subject assignments
- Employment status tracking
- Professional information management
- Photo upload support

### 👷 Support Staff Management
- Non-teaching staff records
- Role and position tracking
- Department assignments
- CSV export functionality
- Comprehensive contact details

### 💰 Payment System
- Record student payments
- Fee structure management by grade and term
- Automatic balance calculations
- Payment history tracking
- Receipt generation
- Payment status indicators

### 💼 Payroll System
- Employee salary management
- NAPSA calculations (Zambian social security)
- PAYE tax calculations
- Loan and advance tracking
- PDF payslip generation
- Email distribution (200 free emails/month via EmailJS)
- Payroll approval workflow
- Financial reporting

## 🚀 Technology Stack

### Frontend
- **HTML5** - Modern semantic markup
- **CSS3** - Custom styling with gradients and animations
- **Vanilla JavaScript (ES6+)** - No frameworks, pure performance
- **Font Awesome 6.0** - Beautiful icons

### Backend/Database
- **Firebase Authentication** - Secure email/password login
- **Cloud Firestore** - Real-time NoSQL database
- **Firebase Storage** - File and image storage
- **EmailJS** - Client-side email sending

### Libraries
- **jsPDF** - PDF generation
- **html2canvas** - HTML to canvas conversion

### PWA Features
- **Service Worker** - Offline functionality
- **Web App Manifest** - Installable on mobile/desktop
- **Cache API** - Fast loading and offline access

## 📦 Installation

### Quick Start (Local Development)

1. **Clone or download** this repository

2. **Set up Firebase** (see [FIREBASE_SETUP_GUIDE.md](FIREBASE_SETUP_GUIDE.md))
   - Create Firebase project
   - Enable Authentication (Email/Password)
   - Create Firestore database
   - Update `firebase-config.js` with your credentials

3. **Set up EmailJS** (optional, for email features)
   - Create free EmailJS account
   - Configure in app settings
   - See [FIREBASE_SETUP_GUIDE.md](FIREBASE_SETUP_GUIDE.md) for details

4. **Serve the application**:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx http-server -p 8000
   
   # Using PHP
   php -S localhost:8000
   ```

5. **Open in browser**: `http://localhost:8000/auth.html`

6. **Create your first account** and start using!

### Production Deployment

#### Option 1: Firebase Hosting (Recommended)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

#### Option 2: Netlify
- Drag and drop the folder to Netlify
- Instant deployment!

#### Option 3: Any Web Host
- Upload all files to your web server
- Ensure HTTPS is enabled for PWA features

## 🔐 Security

- **Firebase Authentication** - Industry-standard security
- **Firestore Security Rules** - Row-level security
- **HTTPS Required** - For authentication and PWA
- **Organization-based Access** - Multi-tenant ready
- **No sensitive data in client code** - Config uses public keys only

## 💾 Data Storage

### Collections in Firestore

```
firestore/
├── users/              # User accounts
├── students/           # Student records
├── teachers/           # Teacher records
├── supportStaff/       # Support staff records
├── payments/           # Student payments
├── feeStructure/       # Fee configuration
├── employees/          # Payroll employees
├── payrolls/           # Payroll runs
├── payslips/           # Generated payslips
├── loans/              # Staff loans
├── settings/           # System settings
└── activityLogs/       # Audit trail
```

## 📱 Cross-Platform Support

### Web Browsers
- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

### Mobile
- ✅ Android (installable PWA)
- ✅ iOS (installable PWA)
- 🔄 Capacitor ready (native wrapper)

### Desktop
- ✅ Windows (browser or Tauri)
- ✅ macOS (browser or Tauri)
- ✅ Linux (browser)

## 🆓 Free Tier Limits

### Firebase (Spark Plan)
- **Authentication**: Unlimited users
- **Firestore**: 50K reads/day, 20K writes/day, 1GB storage
- **Storage**: 5GB files
- **Hosting**: 10GB storage, 360MB/day transfer

### EmailJS (Free Tier)
- **200 emails/month**
- 2 email services
- 2 email templates

**Perfect for schools with < 200 staff members!**

## 📖 Documentation

- [Firebase Setup Guide](FIREBASE_SETUP_GUIDE.md) - Complete setup instructions
- [Migration Guide](FIREBASE_SETUP_GUIDE.md#data-migration) - Move from localStorage to Firebase
- [Security Rules](FIREBASE_SETUP_GUIDE.md#firestore-security-rules) - Firestore access control
- [Troubleshooting](FIREBASE_SETUP_GUIDE.md#troubleshooting) - Common issues and solutions

## 🎨 Icons for PWA

To make the app installable, you need to create icons. Use these tools:

### Generate Icons Online
1. Go to [favicon.io](https://favicon.io/favicon-generator/)
2. Create icon with "EB" (East Boundary) or school logo
3. Download and save to `/icons/` folder
4. Rename files to match `manifest.json`:
   - `icon-72x72.png`
   - `icon-96x96.png`
   - `icon-128x128.png`
   - `icon-144x144.png`
   - `icon-152x152.png`
   - `icon-192x192.png`
   - `icon-384x384.png`
   - `icon-512x512.png`

### Or use ImageMagick (Command Line)
```bash
# Create base icon first (512x512 PNG)
# Then resize:
convert icon-512x512.png -resize 72x72 icon-72x72.png
convert icon-512x512.png -resize 96x96 icon-96x96.png
convert icon-512x512.png -resize 128x128 icon-128x128.png
convert icon-512x512.png -resize 144x144 icon-144x144.png
convert icon-512x512.png -resize 152x152 icon-152x152.png
convert icon-512x512.png -resize 192x192 icon-192x192.png
convert icon-512x512.png -resize 384x384 icon-384x384.png
```

## 🧪 Testing

### Test Offline Mode
1. Open app in browser
2. Open DevTools > Application > Service Workers
3. Check "Offline" checkbox
4. Refresh page - should still work!

### Test PWA Installation
1. Open app in Chrome/Edge
2. Look for install icon in address bar
3. Click to install
4. App opens as standalone application!

## 🔧 Development

### Project Structure
```
Eastboundary/
├── auth.html              # Login/Signup page
├── auth.js                # Authentication logic
├── auth.css               # Auth page styling
├── firebase-config.js     # Firebase initialization
├── firebase-service.js    # Firestore CRUD layer
├── service-worker.js      # PWA offline support
├── manifest.json          # PWA configuration
├── student/               # Student module
├── teacher/               # Teacher module
├── support-staff/         # Support staff module
├── payment/               # Payment module
└── salaries/              # Payroll module
```

### Adding New Features

1. **Create Module**: Add new folder with `index.html`, `script.js`, `styles.css`
2. **Use Firebase Service**: Call `firebaseService.create()`, `.get()`, etc.
3. **Add to Navigation**: Update sidebar in all modules
4. **Update Service Worker**: Add URLs to `STATIC_CACHE_URLS`
5. **Update Firestore Rules**: Add collection rules

## 📊 Monitoring

### Firebase Console
- View authentication stats
- Monitor database usage
- Check storage consumption
- Track hosting bandwidth

### EmailJS Dashboard
- Monitor email quota (200/month)
- View sent emails
- Check delivery rates

## 🤝 Contributing

While this is a private school system, contributions are welcome:

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## 📄 License

Proprietary - East Boundary School

## 👨‍💻 Developer

**Chinyama Richard**  
📧 chinyamarichard2019@gmail.com  
📱 +260 962 299 100

## 🙏 Acknowledgments

- Firebase for free hosting and database
- EmailJS for free email service
- Font Awesome for beautiful icons
- jsPDF and html2canvas for PDF generation

## 📈 Roadmap

### Version 1.1 (Next)
- [ ] SMS notifications (Africa's Talking API)
- [ ] Attendance tracking
- [ ] Grade/exam management
- [ ] Parent portal

### Version 1.2 (Future)
- [ ] Mobile app (Capacitor)
- [ ] Desktop app (Tauri)
- [ ] Bulk import from Excel
- [ ] Advanced reporting dashboard

### Version 2.0 (Long-term)
- [ ] Multi-school support
- [ ] Role-based permissions
- [ ] API for integrations
- [ ] White-label customization

---

**🎉 Built with ❤️ for East Boundary School**
