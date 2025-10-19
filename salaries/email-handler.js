// ============================================
// FIREBASE EMAIL HANDLER
// Client-side email sending using EmailJS (Free Tier)
// Replaces PHP email handler
// ============================================

/**
 * SETUP INSTRUCTIONS FOR EMAILJS (FREE TIER):
 * 
 * 1. Go to https://www.emailjs.com/
 * 2. Sign up for a free account (200 emails/month free)
 * 3. Add an email service (Gmail, Outlook, etc.)
 * 4. Create an email template with these variables:
 *    - {{to_email}}
 *    - {{to_name}}
 *    - {{subject}}
 *    - {{message}}
 *    - {{from_name}}
 *    - {{attachment}} (for PDF base64)
 * 5. Get your:
 *    - Service ID
 *    - Template ID
 *    - Public Key (User ID)
 * 6. Update the config below with your EmailJS credentials
 * 
 * FREE TIER LIMITS:
 * - 200 emails/month
 * - 2 email services
 * - 2 email templates
 * - Basic support
 */

class EmailHandler {
    constructor(payrollSystem) {
        this.system = payrollSystem;
        this.emailJSConfig = this.loadEmailJSConfig();
        this.initEmailJS();
    }

    // ============================================
    // LOAD EMAILJS CONFIGURATION
    // ============================================
    loadEmailJSConfig() {
        // Load from localStorage or use defaults
        return {
            serviceId: localStorage.getItem('emailjs_service_id') || '',
            templateId: localStorage.getItem('emailjs_template_id') || '',
            publicKey: localStorage.getItem('emailjs_public_key') || '',
            fromName: localStorage.getItem('emailjs_from_name') || 'East Boundary School - Payroll'
        };
    }

    // ============================================
    // SAVE EMAILJS CONFIGURATION
    // ============================================
    saveEmailJSConfig(config) {
        localStorage.setItem('emailjs_service_id', config.serviceId);
        localStorage.setItem('emailjs_template_id', config.templateId);
        localStorage.setItem('emailjs_public_key', config.publicKey);
        localStorage.setItem('emailjs_from_name', config.fromName);
        this.emailJSConfig = config;
        this.initEmailJS();
    }

    // ============================================
    // INITIALIZE EMAILJS
    // ============================================
    initEmailJS() {
        if (this.emailJSConfig.publicKey && typeof emailjs !== 'undefined') {
            emailjs.init(this.emailJSConfig.publicKey);
            console.log('✅ EmailJS initialized');
        } else if (!this.emailJSConfig.publicKey) {
            console.warn('⚠️ EmailJS not configured. Please configure in Settings.');
        } else {
            console.warn('⚠️ EmailJS library not loaded');
        }
    }

    // ============================================
    // CHECK IF CONFIGURED
    // ============================================
    isConfigured() {
        return !!(this.emailJSConfig.serviceId && 
                 this.emailJSConfig.templateId && 
                 this.emailJSConfig.publicKey);
    }

    // ============================================
    // SEND SINGLE PAYSLIP EMAIL
    // ============================================
    async sendPayslipEmail(payslip, pdfBase64 = null) {
        // Validate configuration
        if (!this.isConfigured()) {
            throw new Error('EmailJS not configured. Please set up your credentials in Settings.');
        }

        // Check EmailJS library
        if (typeof emailjs === 'undefined') {
            throw new Error('EmailJS library not loaded. Check your internet connection and refresh the page.');
        }

        // Validate payslip data
        if (!payslip) {
            throw new Error('No payslip data provided');
        }

        if (!payslip.email) {
            throw new Error(`No email address found for ${payslip.employee_name || 'employee'}`);
        }

        // Validate email format
        if (!this.validateEmail(payslip.email)) {
            throw new Error(`Invalid email address for ${payslip.employee_name}: ${payslip.email}`);
        }

        // Validate required payslip fields
        if (!payslip.employee_name || !payslip.monthName || !payslip.year) {
            throw new Error('Payslip missing required fields (employee_name, monthName, or year)');
        }

        try {
            console.log('📧 Preparing email for:', payslip.employee_name);

            // Skip PDF generation/upload for now - just send notification email
            // This ensures emails always send quickly and reliably
            console.log('ℹ️ Sending notification email (PDF available in system)');

            // Prepare email parameters
            const templateParams = {
                to_email: payslip.email,
                to_name: payslip.employee_name,
                from_name: this.emailJSConfig.fromName,
                subject: `Your Payslip - ${payslip.monthName} ${payslip.year}`,
                message: this.formatEmailMessage(payslip, ''),
                employee_name: payslip.employee_name,
                month: payslip.monthName,
                year: payslip.year,
                net_pay: this.formatCurrency(payslip.net_pay),
                gross_salary: this.formatCurrency(payslip.gross_salary)
            };

            console.log('📧 Sending email to:', payslip.email);
            console.log('📋 Service ID:', this.emailJSConfig.serviceId);
            console.log('📋 Template ID:', this.emailJSConfig.templateId);

            const response = await emailjs.send(
                this.emailJSConfig.serviceId,
                this.emailJSConfig.templateId,
                templateParams
            );

            console.log('✅ Email sent successfully!');
            console.log('📬 Response status:', response.status);
            console.log('📬 Response text:', response.text);
            
            // Update payslip email status
            payslip.email_status = 'Sent';
            payslip.email_sent_at = new Date().toISOString();

            return {
                success: true,
                message: `Email sent to ${payslip.employee_name}`,
                response: response
            };

        } catch (error) {
            console.error('❌ Email sending failed:', error);
            
            // Get detailed error message
            let errorMessage = 'Unknown error';
            if (error.text) {
                errorMessage = error.text;
            } else if (error.message) {
                errorMessage = error.message;
            } else if (typeof error === 'string') {
                errorMessage = error;
            } else if (error.status) {
                errorMessage = `EmailJS error (Status: ${error.status})`;
            }
            
            payslip.email_status = 'Failed';
            payslip.email_error = errorMessage;

            throw new Error(`Failed to send email to ${payslip.employee_name}: ${errorMessage}`);
        }
    }

    // ============================================
    // SEND BULK PAYSLIPS (Wrapper for compatibility)
    // ============================================
    async sendBulkPayslips(payroll) {
        if (!payroll) {
            this.system.showNotification('No payroll data available.', 'error');
            return;
        }

        // Get payslips for this payroll
        const payslips = this.system.payslips.filter(p => p.payroll_id === payroll.payroll_id);
        
        if (payslips.length === 0) {
            this.system.showNotification('No payslips found. Please generate payslips first.', 'warning');
            return;
        }

        if (!confirm(`Send ${payslips.length} payslips via email?\n\n📧 This will send emails using EmailJS.`)) {
            return;
        }

        this.system.showNotification('📧 Sending emails... Please wait.', 'info');

        try {
            const results = await this.sendBulkPayslipEmails(payslips, (progress) => {
                this.system.showNotification(
                    `Sending ${progress.current}/${progress.total}: ${progress.employee}...`, 
                    'info'
                );
            });

            const message = `✅ Email sending complete!\nSent: ${results.sent} | Failed: ${results.failed}`;
            this.system.showNotification(message, results.sent > 0 ? 'success' : 'warning');
            this.system.logActivity(`Sent ${results.sent} payslips via email for ${payroll.monthName} ${payroll.year}`, 'Email Automation');

            // Show errors if any
            if (results.errors.length > 0) {
                console.error('Failed emails:', results.errors);
                const errorList = results.errors.map(e => `${e.employee}: ${e.error}`).join('\n');
                alert(`⚠️ Some emails failed:\n\n${errorList}`);
            }

        } catch (error) {
            this.system.showNotification(`❌ Email sending failed: ${error.message}`, 'error');
            console.error('Bulk email error:', error);
        }
    }

    // ============================================
    // SEND BULK PAYSLIP EMAILS
    // ============================================
    async sendBulkPayslipEmails(payslips, onProgress = null) {
        if (!this.isConfigured()) {
            throw new Error('EmailJS not configured. Please configure in Settings.');
        }

        const results = {
            total: payslips.length,
            sent: 0,
            failed: 0,
            errors: []
        };

        for (let i = 0; i < payslips.length; i++) {
            const payslip = payslips[i];

            try {
                // Update progress
                if (onProgress) {
                    onProgress({
                        current: i + 1,
                        total: payslips.length,
                        employee: payslip.employee_name,
                        status: 'sending'
                    });
                }

                await this.sendPayslipEmail(payslip);
                results.sent++;

                // Delay between emails to avoid rate limiting
                if (i < payslips.length - 1) {
                    await this.delay(1500); // 1.5 seconds - respects rate limits
                }

            } catch (error) {
                results.failed++;
                results.errors.push({
                    employee: payslip.employee_name,
                    email: payslip.email,
                    error: error.message
                });
                console.error(`Failed to send email to ${payslip.employee_name}:`, error);
            }
        }

        return results;
    }

    // ============================================
    // TEST EMAIL CONNECTION
    // ============================================
    async testEmailConnection(testEmail = null) {
        if (!this.isConfigured()) {
            throw new Error('EmailJS not configured. Please configure in Settings.');
        }

        if (typeof emailjs === 'undefined') {
            throw new Error('EmailJS library not loaded. Please check your internet connection.');
        }

        const recipientEmail = testEmail || this.system.currentUser?.email || 'test@example.com';

        try {
            const templateParams = {
                to_email: recipientEmail,
                to_name: 'Test User',
                from_name: this.emailJSConfig.fromName,
                subject: 'Test Email - East Boundary Payroll System',
                message: 'This is a test email from your East Boundary Payroll System.\n\nIf you received this, your email configuration is working correctly!',
                employee_name: 'Test User',
                month: 'January',
                year: '2025',
                net_pay: 'K 5,000.00',
                gross_salary: 'K 6,000.00'
            };

            console.log('🧪 Sending test email to:', recipientEmail);

            const response = await emailjs.send(
                this.emailJSConfig.serviceId,
                this.emailJSConfig.templateId,
                templateParams
            );

            console.log('✅ Test email sent successfully:', response);

            return {
                success: true,
                message: `Test email sent successfully to ${recipientEmail}`,
                response: response
            };

        } catch (error) {
            console.error('❌ Test email failed:', error);
            throw new Error(`Test email failed: ${error.text || error.message}`);
        }
    }

    // ============================================
    // UPLOAD PDF TO FIREBASE STORAGE
    // ============================================
    async uploadPDFToStorage(payslip, pdfBase64) {
        try {
            // Check if Firebase Storage is available
            if (typeof firebase === 'undefined' || !firebase.storage) {
                throw new Error('Firebase Storage not available');
            }

            const storage = firebase.storage();
            
            // Create filename
            const fileName = `payslips/${payslip.year}/${payslip.monthName}/Payslip_${payslip.employee_name.replace(/\s+/g, '_')}_${payslip.monthName}_${payslip.year}.pdf`;
            
            // Convert base64 to blob
            const base64Data = pdfBase64.split(',')[1] || pdfBase64;
            const byteCharacters = atob(base64Data);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: 'application/pdf' });
            
            // Upload to Firebase Storage
            const storageRef = storage.ref(fileName);
            await storageRef.put(blob);
            
            // Get download URL
            const downloadURL = await storageRef.getDownloadURL();
            
            return downloadURL;
            
        } catch (error) {
            console.error('Error uploading PDF to Firebase Storage:', error);
            throw error;
        }
    }

    // ============================================
    // FORMAT EMAIL MESSAGE
    // ============================================
    formatEmailMessage(payslip, downloadLink = '') {
        let template = this.system.settings.emailTemplate;
        
        if (!template) {
            if (downloadLink) {
                template = 'Dear {employee_name},\n\nYour payslip for {month} {year} is ready!\n\n💰 Salary Summary:\nGross Salary: {gross_salary}\nNet Pay: {net_pay}\n\n📎 DOWNLOAD YOUR PDF PAYSLIP:\nClick here to download: {download_link}\n\n(Link expires in 7 days)\n\nBest regards,\nEast Boundary School - Payroll';
            } else {
                template = 'Dear {employee_name},\n\nYour payslip for {month} {year} is ready!\n\n💰 Salary Summary:\nGross Salary: {gross_salary}\nNet Pay: {net_pay}\n\n📥 DOWNLOAD YOUR PDF PAYSLIP:\n1. Login to the Payroll System\n2. Go to "Payslips" section  \n3. Click "Download PDF" button\n\nYour payslip is securely stored and available anytime.\n\nBest regards,\nEast Boundary School - Payroll';
            }
        }
        
        return template
            .replace(/{employee_name}/g, payslip.employee_name)
            .replace(/{month}/g, payslip.monthName)
            .replace(/{year}/g, payslip.year)
            .replace(/{net_pay}/g, this.formatCurrency(payslip.net_pay))
            .replace(/{gross_salary}/g, this.formatCurrency(payslip.gross_salary))
            .replace(/{download_link}/g, downloadLink || 'Login to system');
    }

    // ============================================
    // FORMAT CURRENCY
    // ============================================
    formatCurrency(amount) {
        return 'K ' + parseFloat(amount || 0).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // ============================================
    // VALIDATE EMAIL
    // ============================================
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // ============================================
    // DELAY HELPER
    // ============================================
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // ============================================
    // ALTERNATIVE: Send email notification via Firebase
    // (Requires Firebase Cloud Functions - Blaze Plan only)
    // ============================================
    async sendViaFirebase(payslip) {
        // This would require Cloud Functions which is not available on free tier
        // Keeping this as a placeholder for future upgrade to Blaze plan
        throw new Error('Firebase Cloud Functions email sending requires Blaze plan (paid)');
    }
}

// Export for use in payroll system
console.log('✅ Firebase Email Handler loaded');
