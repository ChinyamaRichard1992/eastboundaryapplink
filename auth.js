// ============================================
// ENHANCED AUTHENTICATION LOGIC
// Email/Password with verification, offline support, and security
// ============================================

class AuthManager {
    constructor() {
        this.auth = window.firebaseAuth;
        this.db = window.firebaseDB;
        this.offlineAuthCache = 'offlineAuthCache';
        this.loginAttempts = {};
        this.maxAttempts = 5;
        this.lockoutTime = 15 * 60 * 1000; // 15 minutes
        this.init();
    }

    init() {
        // Wait for Firebase to be ready
        if (!this.auth) {
            console.error('Firebase Auth not initialized');
            setTimeout(() => this.init(), 500);
            return;
        }

        this.setupOfflineSupport();
        this.bindEvents();
        this.checkAuthState();
    }

    // ============================================
    // OFFLINE SUPPORT
    // ============================================
    setupOfflineSupport() {
        // Listen for online/offline events
        window.addEventListener('online', () => {
            this.showNotification('🌐 Back online! Syncing data...', 'info');
            this.syncOfflineData();
        });

        window.addEventListener('offline', () => {
            this.showNotification('📴 You\'re offline. Changes will sync when back online.', 'info');
        });

        // Auth state persistence - SESSION (logout when browser closes)
        // User stays logged in during browser session but must login after closing browser
        this.auth.setPersistence(firebase.auth.Auth.Persistence.SESSION)
            .then(() => console.log('✅ Auth persistence: SESSION - stays logged in until browser closes'))
            .catch(err => console.error('Auth persistence error:', err));
    }

    syncOfflineData() {
        // Re-check auth state when coming back online
        const user = this.auth.currentUser;
        if (user) {
            this.cacheUserData(user);
        }
    }

    cacheUserData(user, password = null) {
        // Cache essential user data for offline access
        const userData = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            emailVerified: user.emailVerified,
            lastCached: Date.now(),
            // Store hashed password indicator for offline validation
            passwordHash: password ? this.simpleHash(password) : null
        };
        localStorage.setItem(this.offlineAuthCache, JSON.stringify(userData));
    }

    // Simple hash for offline password verification (not cryptographically secure, just for offline check)
    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(36);
    }

    getCachedUser() {
        try {
            const cached = localStorage.getItem(this.offlineAuthCache);
            if (cached) {
                const userData = JSON.parse(cached);
                // Cache valid for 7 days
                if (Date.now() - userData.lastCached < 7 * 24 * 60 * 60 * 1000) {
                    return userData;
                }
            }
        } catch (err) {
            console.error('Error reading cached user:', err);
        }
        return null;
    }

    // ============================================
    // AUTH STATE MONITORING
    // ============================================
    checkAuthState() {
        this.auth.onAuthStateChanged((user) => {
            if (user) {
                console.log('✅ User authenticated:', user.email);
                
                // Only proceed if we're NOT on the auth page
                // This prevents auto-redirect and requires explicit login
                if (!window.location.pathname.includes('auth.html')) {
                    // User is on a dashboard page, allow them to stay
                    this.cacheUserData(user);
                    return;
                }
                
                // On auth page - do NOT auto-redirect
                // User must click login button to proceed
                console.log('User is on login page - waiting for explicit login action');
            } else {
                console.log('❌ User not authenticated');
                // Check for cached user data (offline support)
                const cachedUser = this.getCachedUser();
                if (cachedUser && !navigator.onLine) {
                    this.showNotification('📴 Offline mode: Using cached credentials', 'info');
                }
            }
        });
    }

    showVerificationPrompt(user) {
        const message = `
            <div style="text-align: center;">
                <i class="fas fa-envelope" style="font-size: 48px; color: #ffa500; margin-bottom: 10px;"></i>
                <h3>Email Verification Required</h3>
                <p>Please verify your email address to access the system.</p>
                <p>Check <strong>${user.email}</strong> for the verification link.</p>
                <button onclick="authManager.resendVerification()" class="btn btn-primary" style="margin-top: 10px;">
                    Resend Verification Email
                </button>
                <button onclick="authManager.checkVerificationStatus()" class="btn btn-secondary" style="margin-top: 10px;">
                    I've Verified My Email
                </button>
                <button onclick="authManager.logout()" class="btn-link" style="display: block; margin-top: 10px;">
                    Logout
                </button>
            </div>
        `;
        
        // Show verification modal
        this.showModal('Email Verification', message);
    }

    async resendVerification() {
        const user = this.auth.currentUser;
        if (!user) return;

        try {
            await user.sendEmailVerification();
            this.showNotification('✅ Verification email sent! Check your inbox.', 'success');
        } catch (error) {
            console.error('Resend verification error:', error);
            if (error.code === 'auth/too-many-requests') {
                this.showNotification('⚠️ Too many requests. Please wait a few minutes.', 'error');
            } else {
                this.showNotification('❌ Failed to send email. Try again later.', 'error');
            }
        }
    }

    async checkVerificationStatus() {
        const user = this.auth.currentUser;
        if (!user) return;

        this.showLoading(true);

        try {
            await user.reload();
            if (user.emailVerified) {
                // Update cache with verified status
                this.cacheUserData(user);
                
                // Update Firestore
                await this.db.collection('users').doc(user.uid).update({
                    emailVerified: true
                }).catch(err => console.warn('Could not update verification status:', err));
                
                this.showLoading(false);
                this.showNotification('✅ Email verified! Redirecting...', 'success');
                this.closeModal();
                
                // IMMEDIATE REDIRECT - Don't wait
                setTimeout(() => {
                    window.location.href = 'student/index.html';
                }, 300);
            } else {
                this.showLoading(false);
                this.showNotification('❌ Email not yet verified. Please check your inbox.', 'error');
            }
        } catch (error) {
            console.error('Verification check error:', error);
            this.showLoading(false);
            this.showNotification('❌ Error checking verification status', 'error');
        }
    }

    redirectToDashboard() {
        // Check if we're already on a dashboard page
        if (!window.location.pathname.includes('auth.html')) {
            return;
        }
        
        // Redirect to student module (main entry point)
        window.location.href = 'student/index.html';
    }

    // ============================================
    // EVENT BINDINGS
    // ============================================
    bindEvents() {
        // Form submissions
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signupForm').addEventListener('submit', (e) => this.handleSignup(e));
        document.getElementById('resetPasswordForm').addEventListener('submit', (e) => this.handlePasswordReset(e));

        // Form switching
        document.getElementById('showSignupBtn').addEventListener('click', () => this.showForm('signup'));
        document.getElementById('showLoginBtn').addEventListener('click', () => this.showForm('login'));
        document.getElementById('forgotPasswordBtn').addEventListener('click', () => this.showForm('reset'));
        document.getElementById('backToLoginBtn').addEventListener('click', () => this.showForm('login'));

        // Password toggle
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', (e) => this.togglePasswordVisibility(e));
        });

        // Real-time password strength checker
        const signupPasswordInput = document.getElementById('signupPassword');
        if (signupPasswordInput) {
            signupPasswordInput.addEventListener('input', (e) => this.updatePasswordStrength(e.target.value));
        }
    }

    // ============================================
    // REAL-TIME PASSWORD STRENGTH INDICATOR
    // ============================================
    updatePasswordStrength(password) {
        const strengthFill = document.querySelector('.strength-fill');
        const strengthText = document.querySelector('.strength-text');
        
        if (!strengthFill || !strengthText) return;

        if (password.length === 0) {
            strengthFill.className = 'strength-fill';
            strengthText.className = 'strength-text';
            strengthText.textContent = 'Enter password to check strength';
            return;
        }

        const result = this.checkPasswordStrength(password);
        
        // Remove previous classes
        strengthFill.className = 'strength-fill';
        strengthText.className = 'strength-text';

        // Set strength level
        if (result.strength <= 2) {
            strengthFill.classList.add('weak');
            strengthText.classList.add('weak');
            strengthText.textContent = '❌ Weak password';
        } else if (result.strength === 3 || result.strength === 4) {
            strengthFill.classList.add('medium');
            strengthText.classList.add('medium');
            strengthText.textContent = '⚠️ Medium strength';
        } else {
            strengthFill.classList.add('strong');
            strengthText.classList.add('strong');
            strengthText.textContent = '✅ Strong password';
        }
    }

    // ============================================
    // FORM SWITCHING
    // ============================================
    showForm(formType) {
        const forms = document.querySelectorAll('.auth-form');
        forms.forEach(form => form.classList.remove('active'));

        let targetForm;
        switch (formType) {
            case 'signup':
                targetForm = document.getElementById('signupForm');
                break;
            case 'reset':
                targetForm = document.getElementById('resetPasswordForm');
                break;
            default:
                targetForm = document.getElementById('loginForm');
        }

        targetForm.classList.add('active');
    }

    // ============================================
    // PASSWORD VISIBILITY TOGGLE
    // ============================================
    togglePasswordVisibility(event) {
        const button = event.currentTarget;
        const targetId = button.dataset.target;
        const input = document.getElementById(targetId);
        const icon = button.querySelector('i');

        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }

    // ============================================
    // SHOW LOADING
    // ============================================
    showLoading(show = true) {
        const overlay = document.getElementById('loadingOverlay');
        if (show) {
            overlay.classList.add('active');
        } else {
            overlay.classList.remove('active');
        }
    }

    // ============================================
    // NOTIFICATIONS
    // ============================================
    showNotification(message, type = 'info') {
        const container = document.getElementById('notificationContainer');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;

        let icon = 'fa-info-circle';
        if (type === 'success') icon = 'fa-check-circle';
        if (type === 'error') icon = 'fa-exclamation-circle';

        notification.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;

        container.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }

    // ============================================
    // RATE LIMITING / BRUTE FORCE PROTECTION
    // ============================================
    checkLoginAttempts(email) {
        const now = Date.now();
        const attempts = this.loginAttempts[email];

        if (!attempts) {
            this.loginAttempts[email] = { count: 0, lastAttempt: now };
            return true;
        }

        // Reset if lockout period has passed
        if (now - attempts.lastAttempt > this.lockoutTime) {
            this.loginAttempts[email] = { count: 0, lastAttempt: now };
            return true;
        }

        // Check if locked out
        if (attempts.count >= this.maxAttempts) {
            const remainingTime = Math.ceil((this.lockoutTime - (now - attempts.lastAttempt)) / 60000);
            this.showNotification(`🔒 Account temporarily locked. Try again in ${remainingTime} minutes.`, 'error');
            return false;
        }

        return true;
    }

    recordLoginAttempt(email, success) {
        const now = Date.now();
        if (success) {
            delete this.loginAttempts[email];
        } else {
            if (!this.loginAttempts[email]) {
                this.loginAttempts[email] = { count: 1, lastAttempt: now };
            } else {
                this.loginAttempts[email].count++;
                this.loginAttempts[email].lastAttempt = now;
            }
        }
    }

    // ============================================
    // LOGIN HANDLER
    // ============================================
    async handleLogin(event) {
        event.preventDefault();

        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value;

        // Validation
        if (!email || !password) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        if (!this.validateEmail(email)) {
            this.showNotification('Please enter a valid email address', 'error');
            return;
        }

        // Check rate limiting
        if (!this.checkLoginAttempts(email)) {
            return;
        }

        // Check if offline
        if (!navigator.onLine) {
            const cachedUser = this.getCachedUser();
            if (cachedUser && cachedUser.email === email) {
                // Verify password with cached hash for offline login
                if (cachedUser.passwordHash && cachedUser.passwordHash === this.simpleHash(password)) {
                    if (cachedUser.emailVerified) {
                        this.showNotification('📴 Offline mode: Login successful', 'success');
                        this.showLoading(false);
                        // Redirect immediately
                        setTimeout(() => {
                            window.location.href = 'student/index.html';
                        }, 500);
                        return;
                    } else {
                        this.showNotification('❌ Email not verified. Cannot access offline.', 'error');
                        return;
                    }
                } else {
                    this.showNotification('❌ Invalid password (offline mode)', 'error');
                    return;
                }
            } else {
                this.showNotification('❌ Cannot login while offline without cached credentials', 'error');
                return;
            }
        }

        this.showLoading(true);

        try {
            const userCredential = await this.auth.signInWithEmailAndPassword(email, password);
            const user = userCredential.user;
            console.log('✅ Login successful:', user.email);
            this.recordLoginAttempt(email, true);
            
            // Cache user data with password for offline access
            this.cacheUserData(user, password);
            
            // Update last login in Firestore (non-blocking)
            this.db.collection('users').doc(user.uid).update({
                lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
                emailVerified: user.emailVerified
            }).catch(err => console.warn('Could not update last login:', err));

            this.showLoading(false);
            this.showNotification('Login successful! Redirecting...', 'success');
            
            // IMMEDIATE REDIRECT - Don't wait for onAuthStateChanged
            if (user.emailVerified) {
                // Already verified - redirect immediately
                setTimeout(() => {
                    window.location.href = 'student/index.html';
                }, 300);
            } else {
                // Not verified - show prompt immediately
                this.showLoading(false);
                this.showVerificationPrompt(user);
            }
        } catch (error) {
            console.error('Login error:', error);
            this.recordLoginAttempt(email, false);
            this.showLoading(false);
            
            let errorMessage = 'Login failed. Please try again.';
            
            switch (error.code) {
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address';
                    break;
                case 'auth/user-disabled':
                    errorMessage = 'This account has been disabled. Contact support.';
                    break;
                case 'auth/user-not-found':
                    errorMessage = 'No account found with this email';
                    break;
                case 'auth/wrong-password':
                    errorMessage = 'Incorrect password';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Too many failed attempts. Please try again later or reset your password';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Check your internet connection';
                    break;
            }
            
            this.showNotification(errorMessage, 'error');
        }
    }

    // Email validation
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // ============================================
    // PASSWORD STRENGTH CHECKER
    // ============================================
    checkPasswordStrength(password) {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

        let strength = 0;
        let feedback = [];

        if (password.length >= minLength) strength++;
        else feedback.push(`At least ${minLength} characters`);

        if (hasUpperCase) strength++;
        else feedback.push('One uppercase letter');

        if (hasLowerCase) strength++;
        else feedback.push('One lowercase letter');

        if (hasNumbers) strength++;
        else feedback.push('One number');

        if (hasSpecialChar) strength++;
        else feedback.push('One special character');

        return { strength, feedback, isStrong: strength >= 4 };
    }

    // ============================================
    // SIGNUP HANDLER WITH EMAIL VERIFICATION
    // ============================================
    async handleSignup(event) {
        event.preventDefault();

        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim().toLowerCase();
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupPasswordConfirm').value;

        // Validation
        if (!name || !email || !password || !confirmPassword) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        if (name.length < 2) {
            this.showNotification('Name must be at least 2 characters', 'error');
            return;
        }

        if (!this.validateEmail(email)) {
            this.showNotification('Please enter a valid email address', 'error');
            return;
        }

        // Check password strength
        const passwordCheck = this.checkPasswordStrength(password);
        if (!passwordCheck.isStrong) {
            const missing = passwordCheck.feedback.join(', ');
            this.showNotification(`Password too weak. Need: ${missing}`, 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }

        // Check network
        if (!navigator.onLine) {
            this.showNotification('❌ Cannot create account while offline', 'error');
            return;
        }

        this.showLoading(true);

        try {
            // Create user account
            const userCredential = await this.auth.createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Update profile with display name
            await user.updateProfile({
                displayName: name
            });

            // Cache user data with password immediately for future offline access
            this.cacheUserData(user, password);
            
            // Send email verification
            await user.sendEmailVerification();
            console.log('✅ Verification email sent to:', email);

            // Create user document in Firestore
            await this.db.collection('users').doc(user.uid).set({
                uid: user.uid,
                email: email,
                displayName: name,
                organizationId: 'east-boundary-school',
                role: 'user', // Default role, can be upgraded by admin
                emailVerified: false,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                lastLogin: firebase.firestore.FieldValue.serverTimestamp()
            });

            console.log('✅ Signup successful:', user.email);
            this.showLoading(false);
            this.showNotification('Account created! Please check your email to verify.', 'success');

            // Show verification prompt immediately
            setTimeout(() => {
                this.showVerificationPrompt(user);
            }, 500);
        } catch (error) {
            console.error('Signup error:', error);
            this.showLoading(false);

            let errorMessage = 'Signup failed. Please try again.';

            switch (error.code) {
                case 'auth/email-already-in-use':
                    errorMessage = 'This email is already registered. Please login instead.';
                    break;
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address format';
                    break;
                case 'auth/operation-not-allowed':
                    errorMessage = 'Email/password signup is currently disabled';
                    break;
                case 'auth/weak-password':
                    errorMessage = 'Password is too weak. Use a stronger password.';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Check your internet connection.';
                    break;
            }

            this.showNotification(errorMessage, 'error');
        }
    }

    // ============================================
    // PASSWORD RESET HANDLER
    // ============================================
    async handlePasswordReset(event) {
        event.preventDefault();

        const email = document.getElementById('resetEmail').value.trim();

        if (!email) {
            this.showNotification('Please enter your email address', 'error');
            return;
        }

        this.showLoading(true);

        try {
            await this.auth.sendPasswordResetEmail(email);
            console.log('✅ Password reset email sent to:', email);
            this.showLoading(false);
            this.showNotification('Password reset link sent to your email!', 'success');
            
            // Clear form and go back to login
            document.getElementById('resetEmail').value = '';
            setTimeout(() => this.showForm('login'), 2000);
        } catch (error) {
            console.error('Password reset error:', error);
            this.showLoading(false);

            let errorMessage = 'Failed to send reset email. Please try again.';

            switch (error.code) {
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address';
                    break;
                case 'auth/user-not-found':
                    errorMessage = 'No account found with this email';
                    break;
            }

            this.showNotification(errorMessage, 'error');
        }
    }

    // ============================================
    // MODAL SYSTEM FOR VERIFICATION PROMPT
    // ============================================
    showModal(title, content) {
        // Remove existing modal if any
        this.closeModal();

        const modal = document.createElement('div');
        modal.id = 'verificationModal';
        modal.className = 'custom-modal';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="authManager.closeModal()"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${title}</h2>
                    <button class="modal-close" onclick="authManager.closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('active'), 10);
    }

    closeModal() {
        const modal = document.getElementById('verificationModal');
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        }
    }

    // ============================================
    // LOGOUT (for use in other pages)
    // ============================================
    async logout() {
        try {
            await this.auth.signOut();
            localStorage.removeItem(this.offlineAuthCache);
            console.log('✅ User logged out');
            window.location.href = '../auth.html';
        } catch (error) {
            console.error('Logout error:', error);
        }
    }
}

// ============================================
// MODAL STYLES
// ============================================
const modalStyles = document.createElement('style');
modalStyles.textContent = `
    .custom-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.3s ease;
    }

    .custom-modal.active {
        opacity: 1;
        pointer-events: all;
    }

    .modal-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        backdrop-filter: blur(4px);
    }

    .modal-content {
        position: relative;
        background: white;
        border-radius: 12px;
        max-width: 500px;
        width: 90%;
        max-height: 90vh;
        overflow-y: auto;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        transform: scale(0.9);
        transition: transform 0.3s ease;
    }

    .custom-modal.active .modal-content {
        transform: scale(1);
    }

    .modal-header {
        padding: 20px;
        border-bottom: 1px solid #e0e0e0;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .modal-header h2 {
        margin: 0;
        font-size: 20px;
        color: #333;
    }

    .modal-close {
        background: none;
        border: none;
        font-size: 24px;
        color: #999;
        cursor: pointer;
        padding: 0;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.2s ease;
    }

    .modal-close:hover {
        background: #f0f0f0;
        color: #333;
    }

    .modal-body {
        padding: 30px 20px;
    }

    .modal-body button {
        margin: 5px;
    }
`;
document.head.appendChild(modalStyles);

// Initialize auth manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
});

// Add slideOut animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
