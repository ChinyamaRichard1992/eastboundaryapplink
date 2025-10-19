# 🚀 Quick Start Guide
## Get East Boundary Running in 15 Minutes

---

## Step 1: Firebase Setup (5 minutes)

### Create Project
1. Go to https://console.firebase.google.com/
2. Click **"Add project"** → Name: `east-boundary-school`
3. Disable Analytics → Click **"Create"**

### Enable Features
1. **Authentication**:
   - Build > Authentication > Get Started
   - Email/Password > Enable > Save

2. **Firestore**:
   - Build > Firestore > Create Database
   - Production mode > Location: `africa-south1`
   - Click Rules tab → Copy rules from `FIREBASE_SETUP_GUIDE.md`
   - Publish

3. **Get Config**:
   - Project Settings (⚙️) > Your Apps > Web (`</>`)
   - Copy config object

4. **Update Config**:
   - Open `firebase-config.js`
   - Replace `firebaseConfig` with your values
   - Save

---

## Step 2: EmailJS Setup (5 minutes)

### Create Account
1. Go to https://www.emailjs.com/
2. Sign up (free)
3. Verify email

### Setup Service
1. Email Services > Add New Service
2. Choose Gmail > Connect
3. Note **Service ID**

### Create Template
1. Email Templates > Create New
2. Copy template from `FIREBASE_SETUP_GUIDE.md`
3. Note **Template ID**

### Get Public Key
1. Account > General
2. Copy **Public Key**

---

## Step 3: Test Locally (2 minutes)

### Serve Application
```bash
# Option 1: Python
python -m http.server 8000

# Option 2: Node.js
npx http-server -p 8000

# Option 3: PHP
php -S localhost:8000
```

### Open Browser
```
http://localhost:8000/auth.html
```

---

## Step 4: First Login (2 minutes)

1. Click **"Sign Up"**
2. Enter:
   - Name: Your Name
   - Email: your@email.com
   - Password: (min 6 characters)
3. Click **"Create Account"**
4. Redirects to student module ✅

---

## Step 5: Configure Email (1 minute)

1. Navigate to **Salaries** module
2. Click **Settings** tab
3. Scroll to **Email Configuration**
4. Enter:
   - Service ID (from EmailJS)
   - Template ID (from EmailJS)
   - Public Key (from EmailJS)
   - From Name: `East Boundary School`
5. Click **"Test Email"**
6. Check inbox
7. Click **"Save"** ✅

---

## ✅ Done! Start Using

Your system is now ready:

- ✅ Secure authentication
- ✅ Cloud database
- ✅ Offline support
- ✅ Email notifications
- ✅ PWA features

### Add Icons (Optional, 5 minutes)

1. Go to https://favicon.io/favicon-generator/
2. Create icon with "EB" or school logo
3. Download
4. Create `/icons/` folder
5. Add all sizes from `manifest.json`

---

## 🔄 Migrate Existing Data (Optional)

If you have data in localStorage:

```javascript
// Open browser console (F12)
// Login first, then run:

await firebaseService.migrateFromLocalStorage('eastBoundaryStudents', 'students');
await firebaseService.migrateFromLocalStorage('eastBoundaryTeachers', 'teachers');
await firebaseService.migrateFromLocalStorage('eastBoundarySupportStaff', 'supportStaff');
await firebaseService.migrateFromLocalStorage('ebs_payments', 'payments');
await firebaseService.migrateFromLocalStorage('ebs_employees', 'employees');
```

---

## 📱 Install as App (Optional)

### On Mobile (Android/iOS)
1. Open site in Chrome/Safari
2. Tap menu (⋮)
3. Tap "Add to Home Screen"
4. App installed! 🎉

### On Desktop (Windows/Mac/Linux)
1. Open site in Chrome/Edge
2. Look for install icon in address bar
3. Click to install
4. App opens standalone! 🎉

---

## 🚀 Deploy to Production (Optional, 10 minutes)

### Firebase Hosting (Free)
```bash
npm install -g firebase-tools
firebase login
cd C:\Users\chinyama\Desktop\Eastboundary
firebase init hosting
firebase deploy
```

Live at: `https://east-boundary-school.web.app` ✅

---

## 📊 Monitor Usage

### Firebase Console
- Authentication: See users
- Firestore: View data
- Usage: Check quotas

### EmailJS Dashboard
- Emails sent: Track deliveries
- Quota: 200/month remaining

---

## 🆘 Troubleshooting

### Can't Login?
- Check Firebase Authentication is enabled
- Verify email/password in console

### Data Not Saving?
- Check Firestore rules are published
- Verify you're logged in
- Check browser console for errors

### Emails Not Sending?
- Verify EmailJS config in Settings
- Check quota (200/month)
- Test email connection first

### App Not Installing?
- Requires HTTPS (or localhost)
- Add icons to `/icons/` folder
- Check manifest.json is valid

---

## 📚 Full Documentation

- **Setup Guide**: `FIREBASE_SETUP_GUIDE.md`
- **Project Info**: `README.md`
- **Changes Made**: `MIGRATION_SUMMARY.md`

---

## 📞 Need Help?

**Developer**: Chinyama Richard  
**Phone**: +260 962 299 100  
**Email**: chinyamarichard2019@gmail.com

---

**Time to Production**: 15-30 minutes  
**Monthly Cost**: $0.00 (FREE!)  
**Let's Go!** 🚀
