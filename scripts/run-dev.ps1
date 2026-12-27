# Starts the SOY BITES backend and frontend in separate terminal windows.
# Run from anywhere: powershell -ExecutionPolicy Bypass -File scripts\run-dev.ps1

$repoRoot = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $repoRoot "backend"
$frontendDir = Join-Path $repoRoot "frontend"
$appConfig = Join-Path $backendDir "src\main\resources\application.yml"
$template = Join-Path $backendDir "src\main\resources\application.template.yml"
$maven = Join-Path $env:USERPROFILE "tools\apache-maven-3.9.9\bin\mvn.cmd"

if (-not (Test-Path $appConfig)) {
    Copy-Item $template $appConfig
    Write-Warning "Created backend/src/main/resources/application.yml from the template. Fill in your database and API credentials before starting the backend."
}

if (-not (Test-Path $maven)) {
    throw "Maven was not found at $maven. Install Apache Maven 3.9+ and update this script."
}

if (-not (Test-Path (Join-Path $frontendDir "node_modules"))) {
    Write-Host "Installing frontend dependencies..."
    Push-Location $frontendDir
    npm.cmd install
    Pop-Location
}

$backendArgs = @("-NoExit", "-Command", "cd '$backendDir'; & '$maven' spring-boot:run")
Start-Process powershell -ArgumentList $backendArgs -WorkingDirectory $backendDir -WindowStyle Normal

$frontendArgs = @("-NoExit", "-Command", "cd '$frontendDir'; npm.cmd run dev")
Start-Process powershell -ArgumentList $frontendArgs -WorkingDirectory $frontendDir -WindowStyle Normal

Write-Host "Backend:  http://localhost:8080"
Write-Host "Frontend: http://localhost:3000"
