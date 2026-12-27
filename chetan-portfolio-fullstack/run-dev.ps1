# Starts the backend (port 5000) and the frontend (port 5173) in two PowerShell windows.
# Run from this folder:   .\run-dev.ps1
$root = $PSScriptRoot

if (-not (Test-Path "$root\backend\.env")) {
  Write-Host "backend\.env is missing. Copy backend\.env.example to backend\.env and fill in MONGODB_URI, GEMINI_API_KEY and JWT_SECRET (see README.md)." -ForegroundColor Yellow
  exit 1
}

foreach ($app in "backend", "frontend") {
  if (-not (Test-Path "$root\$app\node_modules")) {
    Write-Host "Installing $app dependencies..."
    Push-Location "$root\$app"
    npm install
    Pop-Location
  }
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"
Write-Host "Backend:  http://localhost:5000/api/health"
Write-Host "Site:     http://localhost:5173"
Write-Host "Admin:    http://localhost:5173/#/admin"
