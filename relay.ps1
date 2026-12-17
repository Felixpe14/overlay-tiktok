$ErrorActionPreference = 'Stop'
$secret = Read-Host 'Pega el valor de OVERLAY_API_KEY configurado en Render' -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try {
  $apiKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
}
if ([string]::IsNullOrWhiteSpace($apiKey)) { throw 'La clave no puede estar vacía.' }
$localStateUrl = 'http://127.0.0.1:17381/state'
$baseUrl = (Read-Host 'Pega la URL base de Render, por ejemplo https://tu-servicio.onrender.com').Trim().TrimEnd('/')
if ($baseUrl -notmatch '^https://[^/]+$') {
  throw 'Pega solo la URL base HTTPS de Render, sin /overlay.'
}
$headers = @{ Authorization = 'Bearer ' + $apiKey }
$lastError = ''
$lastErrorTime = [DateTime]::MinValue
Write-Host ('Overlay: ' + $baseUrl + '/overlay')
Write-Host 'Mantén TikTok Gift Hotkeys abierto. Pulsa Ctrl+C para detener la sincronización.'
while ($true) {
  try {
    $state = Invoke-RestMethod -Uri $localStateUrl -Method Get -TimeoutSec 5
    $json = ConvertTo-Json -InputObject $state -Depth 10 -Compress
    Invoke-RestMethod -Uri ($baseUrl + '/api/state') -Method Post -Headers $headers -ContentType 'application/json' -Body $json -TimeoutSec 15 | Out-Null
    if ($lastError) { Write-Host 'Sincronización restaurada.'; $lastError = '' }
  } catch {
    $message = $_.Exception.Message
    if ($message -ne $lastError -or ((Get-Date) - $lastErrorTime).TotalSeconds -ge 15) {
      Write-Host ('Esperando conexión: ' + $message) -ForegroundColor Yellow
      $lastError = $message
      $lastErrorTime = Get-Date
    }
  }
  Start-Sleep -Seconds 1
}