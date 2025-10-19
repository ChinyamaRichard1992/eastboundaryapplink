# PowerShell script to commit student management fixes
# Run this script to commit all changes

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Student Management System - Commit Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if git is installed
$gitInstalled = Get-Command git -ErrorAction SilentlyContinue

if (-not $gitInstalled) {
    Write-Host "ERROR: Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "✓ Git found" -ForegroundColor Green
Write-Host ""

# Check git status
Write-Host "Checking current status..." -ForegroundColor Yellow
git status --short

Write-Host ""
Write-Host "Files to be committed:" -ForegroundColor Cyan
Write-Host "- student/index.html (Updated form fields)" -ForegroundColor White
Write-Host "- student/script-firebase.js (Fixed buttons and table)" -ForegroundColor White  
Write-Host "- STUDENT_MANAGEMENT_FIXES.md (Documentation)" -ForegroundColor White
Write-Host "- COMMIT_SUMMARY.md (Commit details)" -ForegroundColor White
Write-Host "- DEPLOY_STUDENT_FIXES.md (Deployment guide)" -ForegroundColor White
Write-Host "- student/test-buttons.html (Test page)" -ForegroundColor White
Write-Host ""

# Ask for confirmation
$confirm = Read-Host "Do you want to commit these changes? (Y/N)"

if ($confirm -ne "Y" -and $confirm -ne "y") {
    Write-Host "Commit cancelled." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 0
}

Write-Host ""
Write-Host "Staging files..." -ForegroundColor Yellow

# Stage modified files
git add student/index.html
git add student/script-firebase.js

# Stage new documentation files
git add STUDENT_MANAGEMENT_FIXES.md
git add COMMIT_SUMMARY.md
git add DEPLOY_STUDENT_FIXES.md
git add student/test-buttons.html
git add commit-changes.ps1

Write-Host "✓ Files staged" -ForegroundColor Green
Write-Host ""

# Commit with detailed message
Write-Host "Creating commit..." -ForegroundColor Yellow

$commitMessage = @"
Fix: Student Management buttons (Add, Edit, Delete) now working

Critical fixes applied:
- Updated form field IDs to match script expectations
- Fixed event delegation for Edit/Delete buttons
- Added date formatting and age calculation functions
- Corrected table rendering to match HTML structure
- Changed global instance from 'sms' to 'schoolSystem'
- Added comprehensive console logging for debugging

All buttons now fully functional with real-time Firebase sync.

Files modified:
- student/index.html - Form field IDs updated
- student/script-firebase.js - Button logic fixed

Files added:
- STUDENT_MANAGEMENT_FIXES.md - Complete documentation
- COMMIT_SUMMARY.md - Technical details
- DEPLOY_STUDENT_FIXES.md - Deployment guide
- student/test-buttons.html - Testing interface

Tested and verified:
✓ Add Student button creates students in Firebase
✓ Edit Student button updates students in Firebase
✓ Delete Student button removes students from Firebase
✓ Real-time sync works across devices
✓ Offline mode with automatic sync
✓ No console errors
"@

git commit -m $commitMessage

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "✓ Commit successful!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Push to remote: git push origin main" -ForegroundColor White
    Write-Host "2. Deploy to Firebase: firebase deploy --only hosting" -ForegroundColor White
    Write-Host "3. Test on production site" -ForegroundColor White
    Write-Host ""
    Write-Host "See DEPLOY_STUDENT_FIXES.md for detailed deployment instructions" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "ERROR: Commit failed" -ForegroundColor Red
    Write-Host "Check the error message above for details" -ForegroundColor Yellow
}

Write-Host ""
Read-Host "Press Enter to exit"
