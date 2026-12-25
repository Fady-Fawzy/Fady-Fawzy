param([ValidateRange(1024, 65535)][int]$Port = 5505)
$ErrorActionPreference = 'Stop'
$projectDirectory = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'Node.js 22.12+ and npm are required. Node.js 24 is recommended.' }
if (-not (Test-Path -LiteralPath (Join-Path $projectDirectory 'node_modules/vite'))) { throw 'Run npm ci in the project folder first.' }
Push-Location -LiteralPath $projectDirectory
try {
    Write-Host "Portfolio: http://127.0.0.1:$Port/"
    Write-Host "Admin: http://127.0.0.1:$Port/portal_fady_9x2k.html"
    & npm run dev -- --port $Port
    if ($LASTEXITCODE -ne 0) { throw "Vite exited with code $LASTEXITCODE" }
} finally { Pop-Location }
