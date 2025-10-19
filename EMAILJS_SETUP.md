# 📧 EmailJS Setup - Quick Guide
## 5-Minute Setup for Payslip Emails

---

## ✅ What You'll Get

- **200 free emails/month**
- Professional HTML email design
- Your custom template from system settings
- No login required for staff (configure once!)

---

## 🚀 Step-by-Step Setup

### 1. Create EmailJS Account (1 minute)

1. Go to: https://www.emailjs.com/
2. Click **"Sign Up"**
3. Use your Gmail or any email
4. Verify your email address
5. Login to EmailJS dashboard

---

### 2. Connect Gmail Service (2 minutes)

1. In EmailJS Dashboard, click **"Email Services"**
2. Click **"Add New Service"**
3. Choose **"Gmail"**
4. Click **"Connect Account"**
5. Login with your Gmail account
6. Authorize EmailJS to send emails
7. **Copy your Service ID** (e.g., `service_abc123`)
   - Save it somewhere - you'll need it later!

**Service ID**: `service_jld5a9i` ← Write it here!

---

### 3. Create Email Template (2 minutes)

1. In EmailJS Dashboard, click **"Email Templates"**
2. Click **"Create New Template"**
3. Name it: `Payslip Email`
4. **Important!** Switch to **HTML mode** (toggle at top)
5. **Delete** all default content
6. **Open** the file: `EmailJS_Template.html` (in your project folder)
7. **Copy ALL** the HTML code
8. **Paste** into EmailJS template editor
9. Click **"Save"**
10. **Copy your Template ID** (e.g., ``)
    - Save it somewhere - you'll need it later!

**Template ID**: `template_9de730m` ← Write it here!

---

### 4. Get Your Public Key (30 seconds)

1. In EmailJS Dashboard, click **"Account"**
2. Click **"General"** tab
3. Find **"Public Key"** section
4. **Copy your Public Key** (e.g., `user_123abc456def`)

**Public Key**: `________________` ← Write it here!

---

### 5. Configure in Your System (1 minute)

1. **Open** your East Boundary School system
2. **Login** to your account
3. Navigate to **Salaries** module (from sidebar)
4. Click **Settings** tab
5. Scroll to **"Email Configuration"** section
6. Enter your credentials:
   - **Service ID**: (paste from step 2)
   - **Template ID**: (paste from step 3)
   - **Public Key**: (paste from step 4)
   - **From Name**: `East Boundary School - Payroll`
7. Click **"Test Email Connection"**
8. Check your email inbox
9. ✅ If test email received → Click **"Save Settings"**

---

## 🎯 That's It! You're Done!

### How to Use (Daily Operations)

**Staff will NEVER interact with EmailJS directly!** Here's how it works:

1. Go to **Salaries** → **Payroll** tab
2. Run payroll for the month
3. Click **"Generate Payslips"**
4. Click **"Send All Payslips via Email"**
5. ✅ Emails send automatically!

**No EmailJS login needed!** 🎉

---

## 📝 Your Email Template (In System Settings)

The **actual message content** is controlled in:
- **Salaries → Settings → Email Template**

Default template:
```
Dear {employee_name},

Please find attached your payslip for {month} {year}.

Best regards,
East Boundary School
```

**You can edit this anytime!** Your custom message will be inserted into the beautiful HTML design.

---

## 📊 Variables Available

Use these in your system email template (Settings):

- `{employee_name}` - Employee's name
- `{month}` - Month (e.g., "January")
- `{year}` - Year (e.g., "2025")
- `{net_pay}` - Net salary amount
- `{gross_salary}` - Gross salary

Example:
```
Dear {employee_name},

Your salary for {month} {year} is ready.

Gross Pay: {gross_salary}
Net Pay: {net_pay}

Please download your payslip from the system.

Best regards,
Finance Team
```

---

## ⚠️ Free Tier Limits

| Feature | Limit |
|---------|-------|
| **Emails/Month** | 200 |
| **Email Services** | 2 |
| **Email Templates** | 2 |

**Perfect for schools with 30-50 staff!**

If you have 30 employees:
- Monthly payslips = 30 emails
- You can run payroll **6 times** per month
- Still have 20 emails for other uses

**Need more?** Upgrade to paid plan:
- **$15/month** = 1,000 emails
- **$35/month** = 5,000 emails

---

## 🧪 Testing

### Send Test Email

1. **Salaries** → **Settings** → **Email Configuration**
2. Click **"Test Email Connection"**
3. Check your email inbox
4. Should receive beautifully formatted test email

### Test with Real Payslip

1. Add a test employee (use your own email)
2. Run a test payroll
3. Generate payslips
4. Send via email
5. Check if you receive the professional email

---

## 🐛 Troubleshooting

### "Email sending failed"

**Check:**
- ✅ Service ID is correct
- ✅ Template ID is correct
- ✅ Public Key is correct
- ✅ Gmail service is connected in EmailJS
- ✅ Internet connection active

### "Email not received"

**Check:**
- 📧 Spam/Junk folder
- 📧 Employee email address is correct
- 📧 Gmail service is active in EmailJS
- 📧 You haven't exceeded 200 emails/month

### "Invalid template"

**Solution:**
- Go to EmailJS → Email Templates
- Edit your template
- Make sure it's in **HTML mode**
- Re-paste the content from `EmailJS_Template.html`
- Save

---

## 📞 Support

**EmailJS Issues:**
- EmailJS Support: https://www.emailjs.com/docs/

**System Issues:**
- Developer: Chinyama Richard
- Phone: +260 962 299 100
- Email: chinyamarichard2019@gmail.com

---

## ✅ Setup Checklist

Print and complete:

```
☐ EmailJS account created
☐ Email verified
☐ Gmail service connected
☐ Service ID copied: ________________
☐ Email template created (HTML mode)
☐ EmailJS_Template.html pasted
☐ Template ID copied: ________________
☐ Public Key copied: ________________
☐ Credentials entered in system Settings
☐ Test email sent successfully
☐ Settings saved
☐ Test payslip sent successfully
```

---

## 🎉 Congratulations!

You now have:
- ✅ Professional email design
- ✅ 200 free emails/month
- ✅ Your custom message template
- ✅ No PHP server needed
- ✅ No login required for staff

**Total Setup Time**: 5-10 minutes  
**Monthly Cost**: $0.00 (FREE!)  
**Emails Look**: 🌟 Professional!

---

Last Updated: October 18, 2025
