@echo off
setlocal
title OKU Jobs Selangor - Load real OKU job-seekers
REM Loads real OKU job-seeker profiles from private-data\oku-jobseekers.csv.
REM The data stays on THIS computer: private-data\ and the converted file are
REM never uploaded to GitHub or the hosted website.
REM To go back to the sample profiles:  import-oku-jobseekers.bat --clear

cd /d "%~dp0"
if not exist "private-data" mkdir "private-data"

set BUN=%USERPROFILE%\.bun\bin\bun.exe
if not exist "%BUN%" set BUN=bun

if /i "%~1"=="--clear" (
  "%BUN%" scripts\import-jobseekers.ts --clear
  goto :end
)

if not exist "private-data\oku-jobseekers.csv" (
  echo [ERROR] private-data\oku-jobseekers.csv not found.
  echo.
  echo 1. Open the OKU job-seeker file in Excel.
  echo 2. File ^> Save As ^> "CSV UTF-8 (Comma delimited)".
  echo 3. Save it as private-data\oku-jobseekers.csv in this folder.
  echo 4. Run this file again.
  echo.
  echo It needs a skills column ^(skills / kemahiran^). Optional columns:
  echo education / pendidikan, experience / pengalaman, district / daerah,
  echo disability category / kategori, age / umur. Other columns are ignored.
  goto :end
)

"%BUN%" scripts\import-jobseekers.ts private-data\oku-jobseekers.csv
if errorlevel 1 (
  echo [ERROR] Import failed - scroll up for the message.
  goto :end
)

echo.
echo Done. Close the dashboard window if it is open, then start it again
echo (start-dashboard.bat) to use the real OKU job-seekers.

:end
echo.
pause
