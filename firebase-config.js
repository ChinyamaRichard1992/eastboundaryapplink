// ============================================
// FIREBASE CONFIGURATION
// East Boundary School Management System
// ============================================

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBKzmWzczUcx8tKqqdf3azozQuAQQd2xo0",
  authDomain: "east-boundary-real-school.firebaseapp.com",
  projectId: "east-boundary-real-school",
  storageBucket: "east-boundary-real-school.firebasestorage.app",
  messagingSenderId: "293650105557",
  appId: "1:293650105557:web:e44902bcdae99dfe69ce5c"
};

// Initialize Firebase (using compat SDK - loaded via CDN in HTML)
let app, auth, db, storage;
let attemptedAnonymousSignIn = false;

try {
    app = firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();
    storage = firebase.storage();
    
    // Enable offline persistence for better offline support
    db.enablePersistence({ synchronizeTabs: true })
        .then(() => {
            console.log('✅ Offline persistence enabled');
        })
        .catch((err) => {
            if (err.code === 'failed-precondition') {
                console.warn('⚠️ Multiple tabs open, persistence enabled in first tab only');
            } else if (err.code === 'unimplemented') {
                console.warn('⚠️ Browser does not support persistence');
            }
        });
    
    console.log('✅ Firebase initialized successfully');
    console.log('📊 Project:', firebaseConfig.projectId);
} catch (error) {
    console.error('❌ Firebase initialization error:', error);
}

// Firebase Authentication State Listener
let authCheckComplete = false;

auth.onAuthStateChanged((user) => {
    if (user) {
        console.log('👤 User logged in:', user.email);
        authCheckComplete = true;

        
        // Store user info for quick access
        window.currentUser = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || user.email.split('@')[0]
        };
    } else {
        console.log('👤 No user logged in');
        window.currentUser = null;
        authCheckComplete = true;
        const isLocalFile = window.location.protocol === 'file:';
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

        if ((isLocalFile || isLocalhost) && auth && typeof auth.signInAnonymously === 'function') {
            if (!attemptedAnonymousSignIn) {
                attemptedAnonymousSignIn = true;
                auth.signInAnonymously()
                    .then(() => console.log('✅ Signed in anonymously for local testing'))
                    .catch((err) => console.warn('⚠️ Anonymous sign-in failed:', err?.message || err));
            }
            return;
        }

        // Only redirect if:
        // 1. We're not on the auth page
        // 2. We're not on test pages
        // 3. Auth check is complete (not just loading)
        const isAuthPage = window.location.pathname.includes('auth.html');
        const isTestPage = window.location.pathname.includes('test-') || 
                          window.location.pathname.includes('diagnose');

        if (!isAuthPage && !isTestPage && !isLocalFile && !isLocalhost) {
            // Wait longer to ensure auth state has fully loaded
            setTimeout(() => {
                // Triple-check user is still not logged in
                if (!auth.currentUser) {
                    console.log('🔐 No user found after delay - redirecting to login...');
                    // Use relative path that works from any folder
                    const pathParts = window.location.pathname.split('/');
                    const depth = pathParts.filter(p => p && p !== 'index.html').length - 1;
                    const relativePath = '../'.repeat(Math.max(0, depth)) + 'auth.html';
                    window.location.href = relativePath;
                }
            }, 2000); // Increased to 2 seconds
        }
    }
});

// Export for use in other modules
window.firebaseApp = app;
window.firebaseAuth = auth;
window.firebaseDB = db;
window.firebaseStorage = storage;