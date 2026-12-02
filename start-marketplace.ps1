# ==============================================================================
# MicroJob BD - Service Launcher Script
# Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
# ==============================================================================

Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "MicroJob BD - Production Marketplace Launcher" -ForegroundColor Green
Write-Host "Directory: D:\XAMPP\htdocs\marketplace.techfutureglobal.com" -ForegroundColor Cyan
Write-Host "=======================================================" -ForegroundColor Cyan

# 1. Start Node.js Express API Server on Port 5000
Write-Host "Starting Node.js Backend API on port 5000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'D:\XAMPP\htdocs\marketplace.techfutureglobal.com'; npm run server"

# 2. Start Vite Frontend Development / Preview Server
Write-Host "Starting Frontend Server on port 5173..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'D:\XAMPP\htdocs\marketplace.techfutureglobal.com'; npm run dev"

Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "Services launched successfully!" -ForegroundColor Green
Write-Host "Frontend URL: http://localhost:5173" -ForegroundColor White
Write-Host "Backend API:  http://localhost:5000/api" -ForegroundColor White
Write-Host "Apache Host:  http://localhost/marketplace.techfutureglobal.com" -ForegroundColor White
Write-Host "Admin Login:  admin@marketplace.techfutureglobal.com / AdminSecurePass@2026 (2FA: 123456)" -ForegroundColor Magenta
Write-Host "=======================================================" -ForegroundColor Cyan
