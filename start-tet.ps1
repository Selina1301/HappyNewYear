<#
  HappyNewYear 2027 - Hardened 1-Click Local Server & Cloudflare HTTPS Tunnel Launcher
  Chay truc tiep tren Windows va tu sinh link HTTPS + ma QR gui ban be.
  Luu y: Nhan Ctrl+C trong cua so nay de tat sach server va tunnel.
#>

$ErrorActionPreference = 'Stop'
try {
  [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
} catch {
  # Non-console redirected output host
}

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $RootDir

if (-not ([System.Management.Automation.PSTypeName]'Hny2027.Win32Native').Type) {
  Add-Type -Language CSharp -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

namespace Hny2027 {
  public static class Win32Native {
    private const uint ES_CONTINUOUS = 0x80000000;
    private const uint ES_SYSTEM_REQUIRED = 0x00000001;
    private const int STD_INPUT_HANDLE = -10;
    private const uint ENABLE_QUICK_EDIT_MODE = 0x0040;
    private const uint ENABLE_EXTENDED_FLAGS = 0x0080;

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern uint SetThreadExecutionState(uint esFlags);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr GetStdHandle(int nStdHandle);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GetConsoleMode(IntPtr hConsoleHandle, out uint lpMode);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool SetConsoleMode(IntPtr hConsoleHandle, uint dwMode);

    public static bool PreventIdleSleep() {
      return SetThreadExecutionState(ES_CONTINUOUS | ES_SYSTEM_REQUIRED) != 0;
    }

    public static void RestoreIdleSleep() {
      SetThreadExecutionState(ES_CONTINUOUS);
    }

    public static bool TryDisableQuickEdit(out uint originalMode) {
      originalMode = 0;
      IntPtr handle = GetStdHandle(STD_INPUT_HANDLE);
      if (handle == IntPtr.Zero || handle == new IntPtr(-1)) {
        return false;
      }
      if (!GetConsoleMode(handle, out originalMode)) {
        return false;
      }
      uint updatedMode = (originalMode & ~ENABLE_QUICK_EDIT_MODE) | ENABLE_EXTENDED_FLAGS;
      return SetConsoleMode(handle, updatedMode);
    }

    public static void RestoreConsoleMode(uint originalMode) {
      IntPtr handle = GetStdHandle(STD_INPUT_HANDLE);
      if (handle != IntPtr.Zero && handle != new IntPtr(-1)) {
        SetConsoleMode(handle, originalMode);
      }
    }
  }
}
'@
}

function ConvertTo-ValidPort {
  param([object]$Value)
  if ($null -eq $Value -or $Value -is [bool]) { return $null }
  $str = ([string]$Value).Trim()
  if ($str -notmatch '^\d+$') { return $null }
  $parsed = 0
  if ([int]::TryParse($str, [ref]$parsed) -and $parsed -ge 1 -and $parsed -le 65535) {
    return $parsed
  }
  return $null
}

function Get-PortFromJsonFile {
  param([string]$FilePath)
  if (-not (Test-Path -LiteralPath $FilePath -PathType Leaf)) { return $null }
  try {
    $obj = Get-Content -LiteralPath $FilePath -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($null -ne $obj -and ($obj.PSObject.Properties.Name -contains 'port')) {
      return ConvertTo-ValidPort -Value $obj.port
    }
  } catch {
    Write-Host "[CANH BAO] Khong doc duoc port tu '$FilePath': $($_.Exception.Message)" -ForegroundColor Yellow
  }
  return $null
}

function Resolve-ServerPort {
  param([string]$BaseDir)
  if ($env:PORT) {
    $envPort = ConvertTo-ValidPort -Value $env:PORT
    if ($null -ne $envPort) { return $envPort }
    Write-Host "[CANH BAO] Bien moi truong PORT='$($env:PORT)' khong hop le (can so nguyen 1..65535). Bo qua." -ForegroundColor Yellow
  }

  $storageDir = if ($env:STORAGE_DIR -and $env:STORAGE_DIR.Trim()) {
    $rawStorage = $env:STORAGE_DIR.Trim()
    if ([System.IO.Path]::IsPathRooted($rawStorage)) { $rawStorage } else { Join-Path $BaseDir $rawStorage }
  } else {
    Join-Path $BaseDir "storage"
  }
  $overridePort = Get-PortFromJsonFile -FilePath (Join-Path $storageDir "config.override.json")
  if ($null -ne $overridePort) { return $overridePort }

  $dataDir = if ($env:DATA_DIR -and $env:DATA_DIR.Trim()) {
    $rawData = $env:DATA_DIR.Trim()
    if ([System.IO.Path]::IsPathRooted($rawData)) { $rawData } else { Join-Path $BaseDir $rawData }
  } else {
    Join-Path $BaseDir "data"
  }
  $configPort = Get-PortFromJsonFile -FilePath (Join-Path $dataDir "config.json")
  if ($null -ne $configPort) { return $configPort }

  return 3000
}

function Test-PortInUse {
  param([int]$Port)
  try {
    $listeners = [System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
    foreach ($ep in $listeners) {
      if ($ep.Port -eq $Port) {
        if (
          $ep.Address.Equals([System.Net.IPAddress]::Loopback) -or
          $ep.Address.Equals([System.Net.IPAddress]::Any) -or
          $ep.Address.Equals([System.Net.IPAddress]::IPv6Any) -or
          $ep.Address.Equals([System.Net.IPAddress]::IPv6Loopback)
        ) {
          return $true
        }
      }
    }
  } catch {
    # Fallback to TCP connect probe below
  }

  $client = $null
  try {
    $client = New-Object System.Net.Sockets.TcpClient
    $iar = $client.BeginConnect('127.0.0.1', $Port, $null, $null)
    if ($iar.AsyncWaitHandle.WaitOne(300, $false)) {
      $client.EndConnect($iar)
      return $true
    }
  } catch {
    return $false
  } finally {
    if ($client) { $client.Dispose() }
  }
  return $false
}

function Test-ServerHealth {
  param(
    [int]$Port,
    [int]$TimeoutSec = 2
  )
  try {
    $resp = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/healthz" -UseBasicParsing -TimeoutSec $TimeoutSec -ErrorAction Stop
    return ($resp.StatusCode -eq 200)
  } catch {
    return $false
  }
}

function Wait-ServerReady {
  param(
    [System.Diagnostics.Process]$Process,
    [int]$Port,
    [int]$MaxAttempts = 30,
    [int]$DelayMs = 300
  )
  for ($i = 0; $i -lt $MaxAttempts; $i++) {
    Start-Sleep -Milliseconds $DelayMs
    if ($Process.HasExited) {
      return $false
    }
    if (Test-ServerHealth -Port $Port -TimeoutSec 2) {
      return $true
    }
  }
  return $false
}

function Stop-ManagedProcess {
  param(
    [System.Diagnostics.Process]$Process,
    [string]$Label = "Tien trinh",
    [int]$GraceMs = 2500
  )
  if ($null -eq $Process) { return }
  try {
    if ($Process.HasExited) { return }
    try {
      [void]$Process.CloseMainWindow()
    } catch { }
    if (-not $Process.WaitForExit($GraceMs)) {
      Write-Host "  -> $Label chua dung sau ${GraceMs}ms, dang dung buoc..." -ForegroundColor DarkYellow
      Stop-Process -Id $Process.Id -Force -ErrorAction SilentlyContinue
      [void]$Process.WaitForExit(1500)
    }
  } catch {
    # Process already exited
  }
}

function Resolve-TrustedCloudflared {
  $fixedCandidates = New-Object System.Collections.Generic.List[string]
  if ($env:ProgramFiles) {
    $fixedCandidates.Add((Join-Path $env:ProgramFiles "cloudflared\cloudflared.exe"))
  }
  if (${env:ProgramFiles(x86)}) {
    $fixedCandidates.Add((Join-Path ${env:ProgramFiles(x86)} "cloudflared\cloudflared.exe"))
  }

  $cfExe = $null
  foreach ($candidate in $fixedCandidates) {
    if (Test-Path -LiteralPath $candidate -PathType Leaf) {
      $cfExe = $candidate
      break
    }
  }

  if (-not $cfExe) {
    $cmd = Get-Command cloudflared -CommandType Application -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source) {
      $cfExe = $cmd.Source
    }
  }

  if (-not $cfExe) {
    return @{ Status = 'NotFound'; Path = $null; SigStatus = ''; Signer = '' }
  }

  $sig = Get-AuthenticodeSignature -FilePath $cfExe
  $signerSubject = if ($sig -and $sig.SignerCertificate) { [string]$sig.SignerCertificate.Subject } else { '' }
  $isValidStatus = ($null -ne $sig) -and ($sig.Status -eq 'Valid')
  $isCloudflareSigner = $signerSubject -match '(?:^|,\s*)CN="?Cloudflare,\s*Inc\."?(?:,|$)'

  if (-not ($isValidStatus -and $isCloudflareSigner)) {
    return @{
      Status    = 'Untrusted'
      Path      = $cfExe
      SigStatus = if ($sig) { [string]$sig.Status } else { 'Unknown' }
      Signer    = $signerSubject
    }
  }

  return @{ Status = 'Trusted'; Path = $cfExe; SigStatus = 'Valid'; Signer = $signerSubject }
}

function Read-SharedFileText {
  param([string]$FilePath)
  if (-not $FilePath -or -not (Test-Path -LiteralPath $FilePath -PathType Leaf)) { return '' }
  try {
    $fs = [System.IO.File]::Open(
      $FilePath,
      [System.IO.FileMode]::Open,
      [System.IO.FileAccess]::Read,
      [System.IO.FileShare]::ReadWrite
    )
    try {
      $sr = New-Object System.IO.StreamReader($fs, [System.Text.Encoding]::UTF8)
      try {
        return $sr.ReadToEnd()
      } finally {
        $sr.Dispose()
      }
    } finally {
      $fs.Dispose()
    }
  } catch {
    return ''
  }
}

function Invoke-CapTunnelLog {
  param(
    [string]$LogPath,
    [long]$MaxBytes = 5242880
  )
  if (-not $LogPath -or -not (Test-Path -LiteralPath $LogPath -PathType Leaf)) { return }
  try {
    $item = Get-Item -LiteralPath $LogPath -ErrorAction Stop
    if ($item.Length -gt $MaxBytes) {
      $fs = [System.IO.File]::Open(
        $LogPath,
        [System.IO.FileMode]::Open,
        [System.IO.FileAccess]::Write,
        [System.IO.FileShare]::ReadWrite
      )
      try {
        $fs.SetLength(0)
      } finally {
        $fs.Dispose()
      }
    }
  } catch {
    # Ignore transient lock contention
  }
}

function Restore-EnvVar {
  param(
    [string]$Name,
    [object]$OriginalValue
  )
  if ($null -eq $OriginalValue -or [string]::IsNullOrEmpty([string]$OriginalValue)) {
    Remove-Item -Path "Env:$Name" -ErrorAction SilentlyContinue
  } else {
    Set-Item -Path "Env:$Name" -Value ([string]$OriginalValue)
  }
}

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Yellow
Write-Host "   CHUC MUNG NAM MOI 2027 (DINH MUI) - LOCAL SERVER & TUNNEL" -ForegroundColor Red
Write-Host "==================================================================" -ForegroundColor Yellow
Write-Host ""

# 1. Verify Node.js >= 20
$NodeCmd = Get-Command node -CommandType Application -ErrorAction SilentlyContinue
if (-not $NodeCmd -or -not $NodeCmd.Source) {
  Write-Host "[LOI] Khong tim thay Node.js trong PATH. Vui long cai Node.js 20+ truoc!" -ForegroundColor Red
  exit 1
}
$NodeExe = $NodeCmd.Source
$NodeVersionRaw = (& $NodeExe -v 2>$null)
if ($LASTEXITCODE -ne 0 -or -not $NodeVersionRaw) {
  Write-Host "[LOI] Khong the kiem tra phien ban Node.js." -ForegroundColor Red
  exit 1
}
$NodeVersionText = ($NodeVersionRaw | Select-Object -First 1).Trim()
if ($NodeVersionText -notmatch '^v(\d+)\.') {
  Write-Host "[LOI] Khong nhan dien duoc phien ban Node.js: $NodeVersionText" -ForegroundColor Red
  exit 1
}
$NodeMajor = [int]$Matches[1]
if ($NodeMajor -lt 20) {
  Write-Host "[LOI] Can Node.js phien ban >= 20 (hien tai: $NodeVersionText). Vui long cap nhat Node.js!" -ForegroundColor Red
  exit 1
}

# 2. Verify lockfile & install dependencies safely with npm ci --ignore-scripts --no-fund
$LockfilePath = Join-Path $RootDir "package-lock.json"
if (-not (Test-Path -LiteralPath $LockfilePath -PathType Leaf)) {
  Write-Host "[LOI] Khong tim thay package-lock.json. Khong the dong bo thu vien an toan bang npm ci." -ForegroundColor Red
  exit 1
}

$NodeModulesDir = Join-Path $RootDir "node_modules"
$NeedsInstall = (-not (Test-Path -LiteralPath $NodeModulesDir -PathType Container)) -or
                (-not (Test-Path -LiteralPath (Join-Path $NodeModulesDir "express\package.json") -PathType Leaf)) -or
                (-not (Test-Path -LiteralPath (Join-Path $NodeModulesDir "qrcode\package.json") -PathType Leaf))
if ($NeedsInstall) {
  $NpmCmd = Get-Command npm.cmd -CommandType Application -ErrorAction SilentlyContinue
  if (-not $NpmCmd) {
    $NpmCmd = Get-Command npm -ErrorAction SilentlyContinue
  }
  if (-not $NpmCmd) {
    Write-Host "[LOI] Khong tim thay npm trong PATH." -ForegroundColor Red
    exit 1
  }
  Write-Host "[1/3] Dang dong bo thu vien khoa phien ban (npm ci --ignore-scripts --no-fund)..." -ForegroundColor Cyan
  & $NpmCmd.Source ci --ignore-scripts --no-fund
  if ($LASTEXITCODE -ne 0) {
    Write-Host "[LOI] npm ci that bai (ma loi $LASTEXITCODE)." -ForegroundColor Red
    exit 1
  }
}

# 3. Resolve listen port matching server/index.js precedence & fail fast if port already busy
$Port = Resolve-ServerPort -BaseDir $RootDir
if (Test-PortInUse -Port $Port) {
  Write-Host "[LOI] Cong 127.0.0.1:$Port dang bi chiem boi tien trinh khac!" -ForegroundColor Red
  Write-Host "  -> Kiem tra tien trinh dang dung cong : netstat -ano | findstr :$Port" -ForegroundColor Yellow
  Write-Host "  -> Hoac chay tren cong khac           : `$env:PORT = 3001; .\start-tet.ps1" -ForegroundColor Yellow
  exit 1
}

$OriginalNodeEnv = $env:NODE_ENV
$OriginalPort = $env:PORT
$OriginalHost = $env:HOST

$ServerProc = $null
$TunnelProc = $null
$TunnelLog = $null
$SleepPrevented = $false
$QuickEditModified = $false
[uint32]$OriginalConsoleMode = 0
$ExitCode = 0

try {
  # Prevent Windows idle sleep & disable Console QuickEdit freeze
  $SleepPrevented = [Hny2027.Win32Native]::PreventIdleSleep()
  $QuickEditModified = [Hny2027.Win32Native]::TryDisableQuickEdit([ref]$OriginalConsoleMode)

  # Pass explicit production runtime environment to Node server
  $env:NODE_ENV = 'production'
  $env:PORT = [string]$Port
  $env:HOST = '127.0.0.1'

  Write-Host "[2/3] Dang khoi chay Node.js server ($NodeVersionText, production) tai http://127.0.0.1:$Port ..." -ForegroundColor Cyan
  $ServerProc = Start-Process -FilePath $NodeExe -ArgumentList "server/index.js" -WorkingDirectory $RootDir -PassThru -NoNewWindow

  if (-not (Wait-ServerReady -Process $ServerProc -Port $Port -MaxAttempts 30 -DelayMs 300)) {
    if ($ServerProc.HasExited) {
      throw "Node server thoat som (ma loi $($ServerProc.ExitCode)) khi khoi dong tren cong $Port."
    }
    throw "Server local khong phan hoi /healthz tren 127.0.0.1:$Port."
  }

  Write-Host "[OK] Server local da san sang (/healthz OK)!" -ForegroundColor Green
  Write-Host "  -> Xem thu ngay tren may : http://localhost:$Port/?demo=1" -ForegroundColor White
  Write-Host "  -> Bang Chu Nha (/admin) : http://localhost:$Port/admin" -ForegroundColor Yellow
  Write-Host "  -> Xem ma test DT        : Mo http://localhost:$Port/admin (khong in bi mat ra console)" -ForegroundColor DarkGray
  Write-Host ""

  # 4. Hardened Cloudflare Tunnel discovery + Authenticode verification
  $CfResult = Resolve-TrustedCloudflared
  if ($CfResult.Status -eq 'Trusted') {
    $CfExe = $CfResult.Path
    $TunnelLog = [System.IO.Path]::GetTempFileName()
    $TunnelToken = if ($env:CLOUDFLARE_TUNNEL_TOKEN) { $env:CLOUDFLARE_TUNNEL_TOKEN.Trim() } else { '' }

    if ($TunnelToken.Length -gt 0) {
      if ($TunnelToken -match '\s') {
        Write-Host "[CANH BAO] CLOUDFLARE_TUNNEL_TOKEN chua khoang trang khong hop le. Bo qua Named Tunnel." -ForegroundColor Yellow
      } else {
        Write-Host "[3/3] Phat hien CLOUDFLARE_TUNNEL_TOKEN -> dang chay Cloudflare Named Tunnel..." -ForegroundColor Cyan
        $TunnelProc = Start-Process -FilePath $CfExe `
          -ArgumentList @("tunnel", "run", "--no-autoupdate", "--token", $TunnelToken) `
          -RedirectStandardError $TunnelLog `
          -PassThru `
          -NoNewWindow

        $TunnelRegistered = $false
        for ($i = 0; $i -lt 30; $i++) {
          Start-Sleep -Milliseconds 400
          if ($TunnelProc.HasExited) { break }
          $content = Read-SharedFileText -FilePath $TunnelLog
          if ($content -match 'Registered tunnel connection') {
            $TunnelRegistered = $true
            break
          }
        }

        if ($TunnelProc.HasExited) {
          Write-Host "[CANH BAO] Cloudflare Named Tunnel thoat som (ma loi $($TunnelProc.ExitCode)). Kiem tra lai CLOUDFLARE_TUNNEL_TOKEN." -ForegroundColor Yellow
          $TunnelProc = $null
        } else {
          Write-Host ""
          Write-Host "==================================================================" -ForegroundColor Green
          if ($TunnelRegistered) {
            Write-Host "  [OK] CLOUDFLARE NAMED TUNNEL DA KET NOI!" -ForegroundColor Green
          } else {
            Write-Host "  [OK] CLOUDFLARE NAMED TUNNEL DANG CHAY (dang cho dang ky ket noi)..." -ForegroundColor Green
          }
          Write-Host "  -> Hay gui ten mien da cau hinh tren Cloudflare Zero Trust cho ban be." -ForegroundColor Cyan
          Write-Host "  -> Link test tren DT ban : Mo http://localhost:$Port/admin de lay ma xem thu" -ForegroundColor Yellow
          Write-Host "  (Trang /admin bi khoa 100% tren link public, chi mo tren PC ban)" -ForegroundColor DarkGray
          Write-Host "==================================================================" -ForegroundColor Green
        }
      }
    } else {
      Write-Host "[3/3] Dang mo Cloudflare Quick Tunnel (HTTPS mien phi gui ban be)..." -ForegroundColor Cyan
      $TunnelProc = Start-Process -FilePath $CfExe `
        -ArgumentList @("tunnel", "--url", "http://127.0.0.1:$Port", "--no-autoupdate") `
        -RedirectStandardError $TunnelLog `
        -PassThru `
        -NoNewWindow

      $PublicUrl = $null
      for ($i = 0; $i -lt 45; $i++) {
        Start-Sleep -Milliseconds 400
        if ($TunnelProc.HasExited) { break }
        $content = Read-SharedFileText -FilePath $TunnelLog
        if ($content -match 'https://[a-z0-9\-]+\.trycloudflare\.com') {
          $PublicUrl = $Matches[0]
          break
        }
      }

      if ($PublicUrl) {
        Write-Host ""
        Write-Host "==================================================================" -ForegroundColor Green
        Write-Host "  LINK GUI BAN BE (HTTPS): $PublicUrl" -ForegroundColor Green
        Write-Host "  Link goi ten rieng     : $PublicUrl/?to=MinhAnh" -ForegroundColor Cyan
        Write-Host "  Link test tren DT ban  : Mo http://localhost:$Port/admin de lay ma xem thu" -ForegroundColor Yellow
        Write-Host "  (Trang /admin bi khoa 100% tren link public, chi mo tren PC ban)" -ForegroundColor DarkGray
        Write-Host "==================================================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Quet ma QR ben duoi de mo nhanh tren dien thoai:" -ForegroundColor White
        & $NodeExe (Join-Path $RootDir "scripts\print-qr.mjs") $PublicUrl
      } else {
        Write-Host "[CANH BAO] Chua lay duoc link trycloudflare.com. Dang dung tien trinh tunnel loi." -ForegroundColor Yellow
        Stop-ManagedProcess -Process $TunnelProc -Label "Cloudflare Tunnel" -GraceMs 1500
        $TunnelProc = $null
      }
    }
  } elseif ($CfResult.Status -eq 'Untrusted') {
    Write-Host "[CANH BAO BAO MAT] Tu choi chay cloudflared tai '$($CfResult.Path)'!" -ForegroundColor Red
    Write-Host "  -> Trang thai chu ky : $($CfResult.SigStatus)" -ForegroundColor Red
    Write-Host "  -> Don vi ky         : $($CfResult.Signer)" -ForegroundColor Red
    Write-Host "  -> Yeu cau chu ky so hop le (Valid) cua 'Cloudflare, Inc.'." -ForegroundColor Yellow
    Write-Host "Server local van dang chay an toan tai: http://localhost:$Port" -ForegroundColor White
  } else {
    Write-Host "[THONG BAO] Chua cai cloudflared. Cai nhanh bang: winget install Cloudflare.cloudflared" -ForegroundColor Yellow
    Write-Host "Hien tai ban van dung duoc tren may local: http://localhost:$Port" -ForegroundColor White
  }

  Write-Host ""
  Write-Host "Server dang TREO TRUC TIEP (da chan Windows ngu dong & QuickEdit)." -ForegroundColor Cyan
  Write-Host "Giu cua so nay mo (nhan Ctrl+C de tat sach)." -ForegroundColor Cyan

  # 5. Supervision loop with periodic /healthz check, 5MB log cap, and bounded exponential-backoff circuit breaker
  $MaxCrashes = 5
  $SustainedHealthySec = 60
  $HealthCheckIntervalSec = 15
  $MaxConsecutiveHealthFailures = 3

  $CrashCount = 0
  $ServerStartedAt = Get-Date
  $LastHealthCheckAt = Get-Date
  $ConsecutiveHealthFailures = 0

  while ($true) {
    Start-Sleep -Seconds 3

    if ($TunnelLog) {
      Invoke-CapTunnelLog -LogPath $TunnelLog -MaxBytes 5242880
    }

    $NeedsRestart = $false
    if ($ServerProc.HasExited) {
      Write-Host "[CANH BAO] Node server vua dung dot ngot (ma loi $($ServerProc.ExitCode))." -ForegroundColor Yellow
      $NeedsRestart = $true
    } else {
      $now = Get-Date
      if (($now - $LastHealthCheckAt).TotalSeconds -ge $HealthCheckIntervalSec) {
        $LastHealthCheckAt = $now
        if (Test-ServerHealth -Port $Port -TimeoutSec 3) {
          $ConsecutiveHealthFailures = 0
          if ($CrashCount -gt 0 -and ($now - $ServerStartedAt).TotalSeconds -ge $SustainedHealthySec) {
            $CrashCount = 0
            Write-Host "[OK] Server da on dinh >= ${SustainedHealthySec}s, reset bo dem su co." -ForegroundColor Green
          }
        } else {
          $ConsecutiveHealthFailures++
          Write-Host "[CANH BAO] Kiem tra /healthz that bai (lan $ConsecutiveHealthFailures/$MaxConsecutiveHealthFailures)." -ForegroundColor Yellow
          if ($ConsecutiveHealthFailures -ge $MaxConsecutiveHealthFailures) {
            Write-Host "[CANH BAO] Server khong phan hoi /healthz lien tiep. Dang khoi dong lai..." -ForegroundColor Red
            Stop-ManagedProcess -Process $ServerProc -Label "Node server (treo)" -GraceMs 2000
            $NeedsRestart = $true
          }
        }
      }
    }

    if ($NeedsRestart) {
      $CrashCount++
      if ($CrashCount -gt $MaxCrashes) {
        throw "Node server bi crash/treo lien tuc $MaxCrashes lan (chua dat ${SustainedHealthySec}s on dinh). Dung khoi dong lai de tranh vong lap vo han."
      }
      $Backoff = [int][Math]::Min(60, [Math]::Pow(2, $CrashCount))
      Write-Host "[TU PHUC HOI] Thu khoi dong lai Node server sau ${Backoff}s (lan $CrashCount/$MaxCrashes)..." -ForegroundColor Yellow
      Start-Sleep -Seconds $Backoff

      $ServerProc = Start-Process -FilePath $NodeExe -ArgumentList "server/index.js" -WorkingDirectory $RootDir -PassThru -NoNewWindow
      if (Wait-ServerReady -Process $ServerProc -Port $Port -MaxAttempts 30 -DelayMs 300) {
        $ServerStartedAt = Get-Date
        $LastHealthCheckAt = Get-Date
        $ConsecutiveHealthFailures = 0
        Write-Host "[OK] Node server da khoi dong lai va vuot qua kiem tra /healthz." -ForegroundColor Green
      } else {
        Write-Host "[CANH BAO] Node server khong vuot qua /healthz sau khi khoi dong lai." -ForegroundColor Red
        Stop-ManagedProcess -Process $ServerProc -Label "Node server" -GraceMs 1500
      }
    }

    if ($TunnelProc -and $TunnelProc.HasExited) {
      Write-Host "[CANH BAO] Cloudflare Tunnel vua ngat ket noi (ma loi $($TunnelProc.ExitCode))! Hay nhan Ctrl+C va chay lai start-tet.bat." -ForegroundColor Red
      $TunnelProc = $null
    }
  }
} catch {
  Write-Host "[LOI] $($_.Exception.Message)" -ForegroundColor Red
  $ExitCode = 1
} finally {
  Write-Host "`nDang tat tunnel va server mot cach an toan..." -ForegroundColor Yellow
  Stop-ManagedProcess -Process $TunnelProc -Label "Cloudflare Tunnel" -GraceMs 2500
  Stop-ManagedProcess -Process $ServerProc -Label "Node server" -GraceMs 2500

  if ($TunnelLog -and (Test-Path -LiteralPath $TunnelLog)) {
    Remove-Item -LiteralPath $TunnelLog -Force -ErrorAction SilentlyContinue
  }
  if ($QuickEditModified) {
    [Hny2027.Win32Native]::RestoreConsoleMode($OriginalConsoleMode)
  }
  if ($SleepPrevented) {
    [Hny2027.Win32Native]::RestoreIdleSleep()
  }

  Restore-EnvVar -Name 'NODE_ENV' -OriginalValue $OriginalNodeEnv
  Restore-EnvVar -Name 'PORT' -OriginalValue $OriginalPort
  Restore-EnvVar -Name 'HOST' -OriginalValue $OriginalHost
}

if ($ExitCode -ne 0) {
  exit $ExitCode
}
