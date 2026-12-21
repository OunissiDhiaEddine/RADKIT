<#
Progress window for the RADKIT training on this PC. Open it by double-clicking "RADKIT training.cmd" in the
work folder. Closing the window does not stop training.

  P  pause   (saves progress at the next step, then stops: the GPU is free)
  R  resume  (continues exactly where it stopped)
  L  last lines of the log
  Q  close this window (training keeps running)
#>
$ErrorActionPreference = 'SilentlyContinue'
$Repo = (Resolve-Path "$PSScriptRoot\..\..\..").Path
$Work = Split-Path $Repo -Parent
$Logs = "$Work\logs"
$Runner = "$PSScriptRoot\run_gpu.ps1"
$Names = @{ dense = 'DenseNet-121 (fast model)'; res = 'ResNet-50 (precision model)' }

function Running {
  @(Get-CimInstance Win32_Process -Filter "Name='python.exe' OR Name='powershell.exe'" |
      Where-Object { $_.CommandLine -match 'train_robust\.py|extract\.py|fit\.py|run_gpu\.ps1' -and $_.ProcessId -ne $PID }).Count -gt 0
}
function Bar($frac, $width = 40) {
  $frac = [Math]::Max(0.0, [Math]::Min(1.0, [double]$frac))
  $n = [int][Math]::Round($frac * $width)
  '[' + ('#' * $n) + ('-' * ($width - $n)) + '] ' + ('{0,5:N1}%' -f ($frac * 100))
}
function Dur($s) {
  if ($s -lt 0 -or $s -gt 360000) { return '?' }
  $t = [TimeSpan]::FromSeconds([int]$s)
  if ($t.TotalHours -ge 1) { '{0}h {1:D2}m' -f [int][Math]::Floor($t.TotalHours), $t.Minutes } else { '{0}m {1:D2}s' -f $t.Minutes, $t.Seconds }
}
function Draw {
  $st = $null
  if (Test-Path "$Logs\status.json") { $st = Get-Content -Raw "$Logs\status.json" | ConvertFrom-Json }
  $run = Running
  $pausing = Test-Path "$Logs\PAUSE"
  Clear-Host
  Write-Host 'RADKIT model training' -ForegroundColor Cyan
  Write-Host '=====================' -ForegroundColor Cyan
  Write-Host ''
  if (-not $st) { Write-Host 'No progress yet.' }
  else {
    $phase = $st.phase
    if ($run -and $pausing) { $state = 'PAUSING (saving at the next step)'; $col = 'Yellow' }
    elseif ($phase -eq 'paused' -or (-not $run -and $phase -eq 'training')) { $state = 'PAUSED (press R to resume)'; $col = 'Yellow' }
    elseif ($phase -eq 'error') { $state = 'STOPPED BY AN ERROR (tell Claude)'; $col = 'Red' }
    elseif ($phase -eq 'finished') { $state = 'FINISHED (tell Claude)'; $col = 'Green' }
    elseif (-not $run) { $state = 'NOT RUNNING (press R to start)'; $col = 'Yellow' }
    else { $state = 'RUNNING'; $col = 'Green' }
    Write-Host ("Status : " + $state) -ForegroundColor $col
    if ($st.model) {
      $mi = if ($st.model -eq 'dense') { 1 } else { 2 }
      Write-Host ("Model  : {0}/2  {1}" -f $mi, $Names[$st.model])
    }
    Write-Host ("Step   : " + $phase)
    if ($st.error) { Write-Host ("Error  : " + $st.error) -ForegroundColor Red }
    if ($st.steps -and $st.epoch) {
      $ep = [int]$st.epoch; $nEp = [int]$st.epochs; $stp = [int]$st.step; $tot = [int]$st.steps
      Write-Host ''
      Write-Host ("Round {0}/{1}  step {2}/{3}" -f $ep, $nEp, $stp, $tot)
      Write-Host ("  this round  " + (Bar ($stp / $tot)))
      Write-Host ("  this model  " + (Bar ((($ep - 1) * $tot + $stp) / ($nEp * $tot))))
      if ($st.sec_per_step -and $phase -eq 'training') {
        $left = ($tot - $stp) * $st.sec_per_step
        $all = $left + ($nEp - $ep) * ($tot * $st.sec_per_step + 300)
        Write-Host ("  time left   this round ~{0}, this model ~{1}" -f (Dur $left), (Dur $all))
      }
      if ($st.loss) { Write-Host ("  loss        {0:N4}" -f $st.loss) }
    }
    if ($st.rows) {
      Write-Host ''
      Write-Host 'Test results (higher is better, 0.5 = guessing):'
      Write-Host ('  {0,-10} {1,10} {2,10} {3,10} {4,10}' -f '', 'NIH clean', 'NIH photo', 'TB clean', 'TB photo')
      foreach ($r in $st.rows) {
        Write-Host ('  {0,-10} {1,10:N3} {2,10:N3} {3,10:N3} {4,10:N3}' -f $r.name, $r.nih_clean, $r.nih_photo, $r.tb_clean, $r.tb_photo)
      }
    }
    $age = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds() - [double]$st.updated
    Write-Host ''
    Write-Host ("Last update {0} ago" -f (Dur $age)) -ForegroundColor DarkGray
  }
  $gpu = & nvidia-smi --query-gpu=utilization.gpu,memory.used,temperature.gpu --format=csv,noheader,nounits 2>$null
  if ($gpu) { $g = $gpu.Split(','); Write-Host ("GPU    : {0}% busy, {1} MB used, {2} C" -f $g[0].Trim(), $g[1].Trim(), $g[2].Trim()) -ForegroundColor DarkGray }
  Write-Host ''
  Write-Host '[P] pause   [R] resume   [L] log   [Q] close window (training keeps running)' -ForegroundColor Cyan
}

$host.UI.RawUI.WindowTitle = 'RADKIT training'
while ($true) {
  Draw
  $until = (Get-Date).AddSeconds(5)
  while ((Get-Date) -lt $until) {
    if ([Console]::KeyAvailable) {
      $k = [Console]::ReadKey($true).Key
      if ($k -eq 'Q') { exit 0 }
      if ($k -eq 'P') {
        if (Running) { New-Item -Force -ItemType File "$Logs\PAUSE" | Out-Null } else { Write-Host 'Nothing is running.' -ForegroundColor Yellow; Start-Sleep 2 }
      }
      if ($k -eq 'R') {
        if ((Running) -and -not (Test-Path "$Logs\PAUSE")) { Write-Host 'Already running.' -ForegroundColor Yellow; Start-Sleep 2 }
        else {
          while ((Running) -and (Test-Path "$Logs\PAUSE")) { Write-Host 'Waiting for the pause to finish saving...'; Start-Sleep 3 }
          & powershell -NoProfile -ExecutionPolicy Bypass -File $Runner -Stage train -Detach | Out-Null
          Start-Sleep 3
        }
      }
      if ($k -eq 'L') {
        Clear-Host
        Get-Content -Tail 30 "$Logs\train.log"
        Write-Host ''; Write-Host 'Press any key to go back.'; [void][Console]::ReadKey($true)
      }
      break
    }
    Start-Sleep -Milliseconds 200
  }
}
