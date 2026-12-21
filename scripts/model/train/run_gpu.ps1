<#
GPU pipeline for Windows + NVIDIA, run over SSH. Everything stays inside one work folder (default: the folder
that contains this RADKIT copy), so deleting that folder removes it all:
  tools\uv.exe, python\ (private Python), venv\, cache\, tmp\, data\ (datasets), xrv\ (original weights).

  powershell -NoProfile -ExecutionPolicy Bypass -File RADKIT\scripts\model\train\run_gpu.ps1 -Stage all

Stages: setup, download, robust, score, train (robust then score), all. Outputs land in RADKIT\public\models and RADKIT\docs.
-Detach starts the stage as its own process on this PC and returns at once, so it keeps running when the SSH
connection drops; its output goes to logs\<stage>.log. Training saves after every epoch and resumes when re-run.
Progress window with pause / resume on the PC: double-click "RADKIT training.cmd" in the work folder.
#>
param(
  [ValidateSet('setup', 'download', 'robust', 'score', 'train', 'all')] [string]$Stage = 'all',
  [int]$NihLimit = 120000,
  [int]$Epochs = 4,
  [switch]$Detach
)
$ErrorActionPreference = 'Stop'
$Repo = (Resolve-Path "$PSScriptRoot\..\..\..").Path
$Work = Split-Path $Repo -Parent
foreach ($d in 'tools', 'python', 'cache', 'tmp', 'data', 'xrv', 'logs') { New-Item -Force -ItemType Directory "$Work\$d" | Out-Null }
$env:UV_CACHE_DIR = "$Work\cache\uv"
$env:UV_PYTHON_INSTALL_DIR = "$Work\python"
$env:UV_NO_CONFIG = '1'
$env:PIP_CACHE_DIR = "$Work\cache\pip"
$env:TORCH_HOME = "$Work\cache\torch"
$env:XRV_CACHE = "$Work\xrv\"
$env:RADKIT_DATA = "$Work\data"
$env:RADKIT_LOGS = "$Work\logs"
$env:TEMP = "$Work\tmp"; $env:TMP = "$Work\tmp"
$env:PYTHONUTF8 = '1'
$env:PYTHONUNBUFFERED = '1'
# One-click launcher for the progress window, kept in the work folder (removed with it).
Set-Content -Encoding ASCII "$Work\RADKIT training.cmd" "@powershell -NoProfile -ExecutionPolicy Bypass -File `"%~dp0RADKIT\scripts\model\train\control.ps1`""
function Say($phase, $extra = @{}) {
  $o = @{ phase = $phase; updated = [double][DateTimeOffset]::UtcNow.ToUnixTimeSeconds() } + $extra
  $json = $o | ConvertTo-Json -Compress
  for ($i = 0; $i -lt 20; $i++) {   # the progress window may hold the file open for a moment; never throw
    try { Set-Content -Encoding UTF8 "$Work\logs\status.json" $json -ErrorAction Stop; return } catch { Start-Sleep -Milliseconds 300 }
  }
}
if ($Detach) {
  Remove-Item -Force -ErrorAction SilentlyContinue "$Work\logs\PAUSE"
  # Win32_Process.Create runs outside the SSH session, so the job survives a disconnect.
  $log = "$Work\logs\$Stage.log"   # appended across relaunches
  Add-Content $log "`r`n===== $(Get-Date -Format s) start $Stage ====="
  $cmd = "cmd.exe /c powershell -NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`" -Stage $Stage -NihLimit $NihLimit -Epochs $Epochs >> `"$log`" 2>&1"
  $r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $cmd; CurrentDirectory = $Work }
  if ($r.ReturnValue) { throw "could not start ($($r.ReturnValue))" }
  Write-Host "started $Stage as process $($r.ProcessId); log: $log"
  exit 0
}
$uv = "$Work\tools\uv.exe"
$py = "$Work\venv\Scripts\python.exe"
$train = "$Repo\scripts\model\train"

function Setup {
  if (-not (Test-Path $uv)) {
    Write-Host 'Downloading uv (one exe) into tools\'
    Invoke-WebRequest 'https://github.com/astral-sh/uv/releases/latest/download/uv-x86_64-pc-windows-msvc.zip' -OutFile "$Work\tmp\uv.zip"
    Expand-Archive -Force "$Work\tmp\uv.zip" "$Work\tools"
  }
  if (-not (Test-Path $py)) { & $uv venv --python 3.12 "$Work\venv" }
  & $uv pip install --python $py --index-url https://download.pytorch.org/whl/cu128 torch torchvision
  & $uv pip install --python $py torchxrayvision onnx onnxruntime numpy pillow scikit-learn scikit-image
  & $py -c "import torch; print('torch', torch.__version__, 'cuda', torch.cuda.is_available(), torch.cuda.get_device_name(0) if torch.cuda.is_available() else '')"
}
function Download {
  $env:NLM_CERT_WORKAROUND = '1'   # approved by the owner: pinned to NLM's *.nlm.nih.gov certificate, see download.py
  $env:NIH_LIMIT = "$NihLimit"
  & $py "$train\download.py"; if ($LASTEXITCODE) { throw 'download failed' }
}
function Robust {
  $env:OMP_NUM_THREADS = '1'; $env:OPENBLAS_NUM_THREADS = '1'   # each loader worker otherwise reserves big thread pools
  foreach ($m in 'dense', 'res') {
    & $py "$train\train_robust.py" --model $m --epochs $Epochs
    if ($LASTEXITCODE -eq 3) { Write-Host 'paused'; exit 3 }   # progress saved; resume picks it up
    if ($LASTEXITCODE) { throw "$m training failed" }
  }
}
function Score {
  Say 'scoring: TB detector and chest X-ray check (about 20 min, cannot pause)'
  # Score with the robust models when they were kept, else with the originals; then train TB head + check.
  if (Test-Path "$Repo\public\models\xrv-densenet121-robust.v1.onnx") { $env:DENSE_FILE = 'xrv-densenet121-robust.v1.onnx' }
  if (Test-Path "$Repo\public\models\xrv-resnet50-512-robust.v1.onnx") { $env:RES_FILE = 'xrv-resnet50-512-robust.v1.onnx' }
  & $py "$train\extract.py"; if ($LASTEXITCODE) { throw 'extract failed' }
  & $py "$train\fit.py"; if ($LASTEXITCODE) { throw 'fit failed' }
}
trap { Say 'error' @{ error = "$_" }; break }
switch ($Stage) {
  'setup' { Setup }
  'download' { Download }
  'robust' { Robust }
  'score' { Score }
  'train' { Robust; Score; Say 'finished' }
  'all' { Setup; Download; Robust; Score }
}
