# Packs Immich's AI program with its own Python, so it runs on a PC that has none.
param(
  [Parameter(Mandatory)] [string] $Output # a folder that doesn't exist yet
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$repository = Split-Path (Split-Path $PSScriptRoot)
$source = "$repository\machine-learning"
$work = Join-Path $env:RUNNER_TEMP "ai-build-$PID"
New-Item -ItemType Directory $Output, $work | Out-Null

$env:UV_PYTHON_INSTALL_DIR = "$work\python"
$env:UV_LINK_MODE = 'copy'
uv python install 3.12
$python = Get-ChildItem "$work\python" -Directory -Filter 'cpython-3.12.*' | Select-Object -First 1
Copy-Item $python.FullName "$Output\python" -Recurse
Remove-Item "$Output\python\Lib\EXTERNALLY-MANAGED" -ErrorAction SilentlyContinue

uv export --project $source --extra cpu --no-dev --no-emit-project --frozen --no-hashes --output-file "$work\requirements.txt" | Out-Null
$needed = Get-Content "$work\requirements.txt" | Where-Object { $_ -notmatch '^(gunicorn|uvloop)\b' }
Set-Content "$work\requirements.txt" $needed
uv pip install --python "$Output\python\python.exe" --no-deps --requirement "$work\requirements.txt"

Copy-Item "$source\immich_ml" "$Output\immich_ml" -Recurse
Copy-Item "$PSScriptRoot\*.py", "$PSScriptRoot\shims" $Output -Recurse
Copy-Item "$repository\LICENSE" "$Output\LICENSE.txt"

# what running it never needs
foreach ($part in 'include', 'libs', 'tcl', 'Scripts', 'Lib\test', 'Lib\idlelib', 'Lib\tkinter', 'Lib\ensurepip', 'Lib\turtledemo', 'Lib\site-packages\pip') {
  Remove-Item "$Output\python\$part" -Recurse -Force -ErrorAction SilentlyContinue
}
Get-ChildItem "$Output\python\Lib\site-packages" -Directory -Recurse -Include tests, test, testing | Where-Object { $_.FullName -match '\\(numpy|onnx|onnxruntime|sympy|shapely)\\' -and $_.Name -ne 'testing' } | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
Get-ChildItem $Output -Recurse -File -Include *.pyi, *.pdb, *.lib, *.h, *.hpp | Remove-Item -Force
Get-ChildItem $Output -Recurse -Directory -Filter __pycache__ | Remove-Item -Recurse -Force

$files = Get-ChildItem $Output -Recurse -File
"{0:n0} files, {1:n0} MB" -f $files.Count, (($files | Measure-Object Length -Sum).Sum / 1MB)
Get-ChildItem "$Output\python\Lib\site-packages" -Directory | ForEach-Object {
  $inside = Get-ChildItem $_ -Recurse -File
  [pscustomobject]@{ Name = $_.Name; Files = $inside.Count; MB = [math]::Round(($inside | Measure-Object Length -Sum).Sum / 1MB, 1) }
} | Sort-Object MB -Descending | Select-Object -First 12 | Format-Table | Out-String
