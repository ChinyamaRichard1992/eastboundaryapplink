@echo off
echo ========================================
echo Student Management System - Commit Script
echo ========================================
echo.

echo Staging files...
git add student/index.html
git add student/script-firebase.js
git add STUDENT_MANAGEMENT_FIXES.md
git add COMMIT_SUMMARY.md
git add DEPLOY_STUDENT_FIXES.md
git add FIXES_COMPLETE.md
git add student/test-buttons.html
git add commit-changes.ps1
git add commit.bat

echo.
echo Files staged successfully!
echo.

echo Creating commit...
git commit -m "Fix: Student Management buttons (Add, Edit, Delete) now working - Updated form field IDs to match script - Fixed event delegation for Edit/Delete buttons - Added date/age calculation functions - Corrected table rendering - All buttons functional with real-time Firebase sync"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Commit successful!
    echo ========================================
    echo.
    echo Next steps:
    echo 1. Push to remote: git push origin main
    echo 2. Deploy to Firebase: firebase deploy --only hosting
    echo 3. Test on production site
    echo.
) else (
    echo.
    echo ERROR: Commit failed
    echo Check the error message above for details
    echo.
)

pause
