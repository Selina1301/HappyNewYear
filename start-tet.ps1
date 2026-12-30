<#
  HappyNewYear 2027 - 1-Click Local Server & Cloudflare HTTPS Tunnel Launcher
  Chay truc tiep tren Windows va tu sinh link HTTPS + ma QR gui ban be.
  Luu y: Nhan Ctrl+C trong cua so nay de tat sach server va tunnel.
#>

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $RootDir

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Yellow
Write-Host "   CHUC MUNG NAM MOI 2027 (DINH MUI) - LOCAL SERVER & TUNNEL" -ForegroundColor Red
Write-Host "==================================================================" -ForegroundColor Yellow
Write-Host ""

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "[LOI] Khong tim thay Node.js. Vui long cai Node.js 20+ truoc!" -ForegroundColor Red
  Read-Host "Nhan Enter de thoat"
  exit 1
}

if (-not (Test-Path (Join-Path $RootDir "node_modules"))) {
  if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "[LOI] Khong tim thay npm trong PATH." -ForegroundColor Red
    Read-Host "Nhan Enter de thoat"
    exit 1
  }
  Write-Host "[1/3] Dang cai dat thu vien (express, qrcode)..." -ForegroundColor Cyan
  npm install --no-fund --no-audit
  if ($LASTEXITCODE -ne 0) {
    Write-Host "[LOI] npm install that bai." -ForegroundColor Red
    Read-Host "Nhan Enter de thoat"
    exit 1
  }
}

$ConfigPath = Join-Path $RootDir "data\config.json"
$Config = Get-Content $ConfigPath -Raw -Encoding UTF8 | ConvertFrom-Json
$Port = if ($Config.port) { [int]$Config.port } else { 3000 }

$ServerProc = $null
$TunnelProc = $null
$TunnelLog = Join-Path $env:TEMP "hny2027-cloudflared-$PID.log"

try {
  Write-Host "[2/3] Dang khoi chay Node.js server tai http://localhost:$Port ..." -ForegroundColor Cyan
  $ServerProc = Start-Process -FilePath "node" -ArgumentList "server/index.js" -WorkingDirectory $RootDir -PassThru -NoNewWindow

  # Wait until local server responds
  $Ready = $false
  for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Milliseconds 300
    if ($ServerProc.HasExited) {
      throw "Node server thoat som (ma loi $($ServerProc.ExitCode)). Kiem tra xem cong $Port co dang bi chiem khong!"
    }
    try {
      $resp = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/api/time" -UseBasicParsing -TimeoutSec 2
      if ($resp.StatusCode -eq 200) {
        $Ready = $true
        break
      }
    } catch { }
  }

  if (-not $Ready) {
    throw "Server local khong phan hoi tren cong $Port."
  }

  # Reload config after boot in case server auto-generated a fresh previewSecret
  $Config = Get-Content $ConfigPath -Raw -Encoding UTF8 | ConvertFrom-Json
  $PreviewSecret = [string]$Config.previewSecret

  Write-Host "[OK] Server local da san sang!" -ForegroundColor Green
  Write-Host "  -> Xem thu ngay tren may : http://localhost:$Port/?demo=1" -ForegroundColor White
  Write-Host "  -> Bang Chu Nha (/admin) : http://localhost:$Port/admin" -ForegroundColor Yellow
  Write-Host ""

  $Cloudflared = Get-Command cloudflared -ErrorAction SilentlyContinue
  if (-not $Cloudflared) {
    $FallbackPaths = @(
      "C:\Program Files (x86)\cloudflared\cloudflared.exe",
      "C:\Program Files\cloudflared\cloudflared.exe"
    )
    foreach ($p in $FallbackPaths) {
      if (Test-Path $p) {
        $Cloudflared = Get-Item $p
        break
      }
    }
  }

  $CfExe = $null
  if ($Cloudflared) {
    $CfExe = if ($Cloudflared.Source) { $Cloudflared.Source } else { $Cloudflared.FullName }
    Write-Host "[3/3] Dang mo Cloudflare Quick Tunnel (HTTPS mien phi gui ban be)..." -ForegroundColor Cyan
    if (Test-Path $TunnelLog) { Remove-Item $TunnelLog -Force }

    $TunnelProc = Start-Process -FilePath $CfExe `
      -ArgumentList @("tunnel", "--url", "http://127.0.0.1:$Port", "--no-autoupdate") `
      -RedirectStandardError $TunnelLog `
      -PassThru `
      -NoNewWindow

    $PublicUrl = $null
    for ($i = 0; $i -lt 45; $i++) {
      Start-Sleep -Milliseconds 400
      if ($TunnelProc.HasExited) { break }
      if (Test-Path $TunnelLog) {
        $content = Get-Content $TunnelLog -Raw -ErrorAction SilentlyContinue
        if ($content -match "https://[a-z0-9\-]+\.trycloudflare\.com") {
          $PublicUrl = $Matches[0]
          break
        }
      }
    }

    if ($PublicUrl) {
      Write-Host ""
      Write-Host "==================================================================" -ForegroundColor Green
      Write-Host "  LINK GUI BAN BE (HTTPS): $PublicUrl" -ForegroundColor Green
      Write-Host "  Link goi ten rieng     : $PublicUrl/?to=MinhAnh" -ForegroundColor Cyan
      if ($PreviewSecret) {
        Write-Host "  Link test tren DT ban  : $PublicUrl/?preview=$PreviewSecret" -ForegroundColor Yellow
      }
      Write-Host "  (Trang /admin bi khoa 100% tren link public, chi mo tren PC ban)" -ForegroundColor DarkGray
      Write-Host "==================================================================" -ForegroundColor Green
      Write-Host ""
      Write-Host "Quet ma QR ben duoi de mo nhanh tren dien thoai:" -ForegroundColor White
      node scripts/print-qr.mjs $PublicUrl
    } else {
      Write-Host "[CANH BAO] Chua lay duoc link trycloudflare.com. Dang dung tien trinh tunnel loi." -ForegroundColor Yellow
      if ($TunnelProc -and -not $TunnelProc.HasExited) {
        Stop-Process -Id $TunnelProc.Id -Force -ErrorAction SilentlyContinue
      }
      $TunnelProc = $null
    }
  } else {
    Write-Host "[THONG BAO] Chua cai cloudflared. Cai nhanh bang: winget install Cloudflare.cloudflared" -ForegroundColor Yellow
    Write-Host "Hien tai ban van dung duoc tren may local: http://localhost:$Port" -ForegroundColor White
  }

  Write-Host ""
  Write-Host "Server dang TREO TRUC TIEP. Giu cua so nay mo (nhan Ctrl+C de tat sach)." -ForegroundColor Cyan

  # Bounded keep-alive monitor with exponential backoff
  $CrashCount = 0
  while ($true) {
    Start-Sleep -Seconds 3
    if ($ServerProc.HasExited) {
      $CrashCount++
      if ($CrashCount -gt 5) {
        throw "Node server bi crash lien tuc 5 lan. Dung khoi dong lai de tranh vong lap vo han."
      }
      $Backoff = [Math]::Min(15, $CrashCount * 3)
      Write-Host "[TU PHUC HOI] Node server vua dung — thu lai sau ${Backoff}s (lan $CrashCount/5)..." -ForegroundColor Yellow
      Start-Sleep -Seconds $Backoff
      $ServerProc = Start-Process -FilePath "node" -ArgumentList "server/index.js" -WorkingDirectory $RootDir -PassThru -NoNewWindow
    } else {
      $CrashCount = 0
    }

    if ($TunnelProc -and $TunnelProc.HasExited) {
      Write-Host "[CANH BAO] Cloudflare Tunnel vua ngat ket noi! Hay nhan Ctrl+C va chay lai start-tet.bat de lay link moi." -ForegroundColor Red
      $TunnelProc = $null
    }
  }
} finally {
  Write-Host "`nDang tat server va tunnel..." -ForegroundColor Yellow
  if ($TunnelProc -and -not $TunnelProc.HasExited) {
    Stop-Process -Id $TunnelProc.Id -Force -ErrorAction SilentlyContinue
  }
  if ($ServerProc -and -not $ServerProc.HasExited) {
    Stop-Process -Id $ServerProc.Id -Force -ErrorAction SilentlyContinue
  }
  if (Test-Path $TunnelLog) {
    Remove-Item $TunnelLog -Force -ErrorAction SilentlyContinue
  }
}
