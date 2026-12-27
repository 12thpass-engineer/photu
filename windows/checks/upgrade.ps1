# Installs Photu over the version that was still called Immich, and checks that its library and startup entry stay.
param(
  [Parameter(Mandatory)] [string] $Earlier,
  [Parameter(Mandatory)] [string] $Setup,
  [Parameter(Mandatory)] [string] $Work,
  [Parameter(Mandatory)] [string] $Photo
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$app = "$env:LOCALAPPDATA\Programs\Immich" # an update stays in the folder it was installed in
$menu = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs"
$run = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'

function Assert-That([bool] $Condition, [string] $Message) { if (-not $Condition) { throw $Message } }
function Wait-Until([string] $What, [int] $Seconds, [scriptblock] $Check) {
  $deadline = (Get-Date).AddSeconds($Seconds)
  while (-not (& $Check)) {
    if ((Get-Date) -gt $deadline) { throw "timed out waiting for $What" }
    Start-Sleep -Milliseconds 500
  }
}
function Install-App([string] $File) {
  $install = Start-Process $File '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART' -Wait -PassThru
  Assert-That ($install.ExitCode -eq 0) "$File ended with $($install.ExitCode)"
}

New-Item -ItemType Directory $Work | Out-Null
Install-App $Earlier
Assert-That (Test-Path "$app\Immich.exe") 'the earlier version is not where it was expected'
node "$PSScriptRoot\upgrade.mjs" before $app $Work $Photo
Set-ItemProperty $run -Name Immich -Value "`"$app\Immich.exe`" --background"

Install-App $Setup
Assert-That (Test-Path "$app\Photu.exe") 'Photu.exe is missing after the upgrade'
Assert-That (-not (Test-Path "$app\Immich.exe")) 'Immich.exe is still there'
Assert-That (Test-Path "$menu\Photu.lnk") 'the Start menu entry is missing'
Assert-That (-not (Test-Path "$menu\Immich.lnk")) 'the old Start menu entry is still there'
$env:IMMICH_APP_DATA = "$Work\Data"
Start-Process "$app\Photu.exe"
$url = (Get-Content "$Work\known.json" -Raw | ConvertFrom-Json).url
Wait-Until 'Photu to start' 240 { try { (Invoke-RestMethod "$url/api/server/ping" -TimeoutSec 3).res -eq 'pong' } catch { $false } }
node "$PSScriptRoot\upgrade.mjs" after $app $Work $Photo
$entries = Get-ItemProperty $run
Assert-That ($entries.Photu -like '*\Photu.exe" --background') 'the startup entry was not kept'
Assert-That ($null -eq $entries.Immich) 'the old startup entry is still there'
Stop-Process -Name Photu -Force
Wait-Until 'everything to close' 60 { -not (Get-Process | Where-Object { $_.Path -like "$app\*" }) }
$remove = Start-Process "$app\unins000.exe" '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART' -Wait -PassThru
Assert-That ($remove.ExitCode -eq 0) "the uninstaller ended with $($remove.ExitCode)"
Wait-Until 'the app folder to go' 60 { -not (Test-Path "$app\Photu.exe") }
Assert-That ($null -eq (Get-ItemProperty $run).Photu) 'uninstalling left the startup entry'
'ok   Photu installs over the earlier version and keeps its library and startup entry'
