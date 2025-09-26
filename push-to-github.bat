@echo off
echo Pushing Safe Drug Distribution System to GitHub...
echo.

echo Setting remote URL...
git remote set-url origin https://github.com/jeffknowsit/elite-repo.git

echo Adding all files...
git add .

echo Committing files...
git commit -m "Add Safe Drug Distribution System - Blockchain & QR Code Hackathon Project"

echo Pushing to GitHub...
git push -u origin main --force

echo.
echo Done! Check https://github.com/jeffknowsit/elite-repo to verify your code is uploaded.
pause
