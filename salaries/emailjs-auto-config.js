// ============================================
// EMAILJS AUTO-CONFIGURATION
// Automatically configures EmailJS credentials
// ============================================

/**
 * This script automatically sets up your EmailJS credentials
 * Run this once to configure the system
 */

(function() {
    console.log('🔧 Configuring EmailJS credentials...');
    
    // Your EmailJS credentials from EMAILJS_SETUP.md
    const emailJSConfig = {
        serviceId: 'service_jld5a9i',
        templateId: 'template_9de730m',
        publicKey: 'QCLwHyhpez3vQhiwq',
        fromName: 'East Boundary School - Payroll'
    };
    
    // Save to localStorage
    localStorage.setItem('emailjs_service_id', emailJSConfig.serviceId);
    localStorage.setItem('emailjs_template_id', emailJSConfig.templateId);
    localStorage.setItem('emailjs_public_key', emailJSConfig.publicKey);
    localStorage.setItem('emailjs_from_name', emailJSConfig.fromName);
    
    console.log('✅ EmailJS Configuration Saved:');
    console.log('   Service ID:', emailJSConfig.serviceId);
    console.log('   Template ID:', emailJSConfig.templateId);
    console.log('   Public Key:', emailJSConfig.publicKey);
    console.log('   From Name:', emailJSConfig.fromName);
    console.log('');
    console.log('🎉 Configuration complete! EmailJS is ready to use.');
    console.log('📧 You can now send payslip emails from the Salaries module.');
    
    // Initialize EmailJS if the library is loaded
    if (typeof emailjs !== 'undefined') {
        emailjs.init(emailJSConfig.publicKey);
        console.log('✅ EmailJS initialized and ready!');
    }
})();
