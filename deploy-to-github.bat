@echo off
echo ========================================
echo  Safe Drug Distribution System
echo  Pushing to GitHub Repository
echo ========================================
echo.

echo Step 1: Checking current directory...
cd /d "C:\Users\austi\Desktop\hack"
echo Current directory: %CD%
echo.

echo Step 2: Setting up Git configuration...
git config --global user.name "VIT Hackathon Team"
git config --global user.email "hackathon@vit.edu"
echo.

echo Step 3: Adding all files to Git...
git add .
echo Files added to staging area.
echo.

echo Step 4: Checking Git status...
git status
echo.

echo Step 5: Committing changes...
git commit -m "Safe Drug Distribution System - Blockchain & QR Code Hackathon Project VIT - Complete Implementation with Smart Contracts, React Frontend, Node.js Backend, and QR Code Integration"
echo.

echo Step 6: Setting remote repository...
git remote remove origin 2>nul
git remote add origin https://github.com/jeffknowsit/elite-repo.git
echo Remote repository set.
echo.

echo Step 7: Pushing to GitHub...
git push -u origin main --force
echo.

echo Step 8: Verification...
echo Your project should now be available at:
echo https://github.com/jeffknowsit/elite-repo
echo.

echo ========================================
echo  Push Complete!
echo  Project Features:
echo  - Blockchain Smart Contracts (Solidity)
echo  - React Frontend Dashboard
echo  - Node.js Backend API
echo  - QR Code Generation & Scanning
echo  - Drug Authentication System
echo  - Supply Chain Tracking
echo ========================================
echo.

pause
