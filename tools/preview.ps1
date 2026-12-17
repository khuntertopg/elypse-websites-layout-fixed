# Windows PowerShell 5.1+; loopback only, no dependencies.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$mime = @{'.html'='text/html; charset=utf-8';'.css'='text/css; charset=utf-8';'.js'='application/javascript; charset=utf-8';'.svg'='image/svg+xml';'.png'='image/png';'.webp'='image/webp';'.jpg'='image/jpeg';'.jpeg'='image/jpeg';'.gif'='image/gif';'.woff'='font/woff';'.woff2'='font/woff2';'.ico'='image/x-icon';'.txt'='text/plain; charset=utf-8';'.json'='application/json; charset=utf-8';'.xml'='application/xml; charset=utf-8'}
$files = @{}
$sites = @(Get-ChildItem -LiteralPath $root -Directory | Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'index.html') -PathType Leaf })
foreach ($name in @('index.html','GUIDE-DE-TEST.txt','RAPPORT-DE-REVISION.txt','audit-results.json')) { $files[('/'+$name)] = Join-Path $root $name }
$files['/'] = $files['/index.html']
foreach ($site in $sites) {
  $prefix = '/' + $site.Name + '/'
  $files[$prefix] = Join-Path $site.FullName 'index.html'
  $files[$prefix.TrimEnd('/')] = $files[$prefix]
  foreach ($file in Get-ChildItem -LiteralPath $site.FullName -File -Recurse) {
    if (!$mime.ContainsKey($file.Extension) -or ($file.Attributes -band [IO.FileAttributes]::ReparsePoint)) { continue }
    $rel = $file.FullName.Substring($site.FullName.Length+1).Replace('\','/')
    $files[$prefix+$rel] = $file.FullName
  }
}
$listener = $null
foreach ($port in 8787..8797) {
  try { $candidate = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,$port); $candidate.Start(); $listener = $candidate; break }
  catch { if ($candidate) { $candidate.Stop() } }
}
if (!$listener) { throw 'No free local preview port (8787-8797).' }
$url = "http://127.0.0.1:$port/"
Write-Host "Local preview: $url" -ForegroundColor Green
Write-Host 'Keep this window open. Press Ctrl+C to stop the server.'
try { Start-Process $url } catch { Write-Host 'Open the address above in your browser.' }
try {
  while ($true) {
    if (!$listener.Pending()) { Start-Sleep -Milliseconds 30; continue }
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout = 1800; $client.SendTimeout = 5000
      $stream = $client.GetStream()
      $reader = [IO.StreamReader]::new($stream,[Text.Encoding]::ASCII)
      $request = $reader.ReadLine()
      if (!$request -or $request -notmatch '^(GET|HEAD) (/[^ ]*) HTTP/1\.[01]$') { continue }
      $method = $Matches[1]; $raw = $Matches[2]; $hostOK = $false; $lines = 0
      while ($null -ne ($line=$reader.ReadLine()) -and $line -ne '') {
        $lines++; if ($lines -gt 100) { break }
        if ($line -match ('^Host:\s*(127\.0\.0\.1|localhost):'+$port+'\s*$')) { $hostOK = $true }
      }
      if (!$hostOK) { continue }
      $key = [Uri]::UnescapeDataString(($raw -split '\?',2)[0]); $code='200 OK'; $type='text/html; charset=utf-8'
      if ($files.ContainsKey($key) -and (Test-Path -LiteralPath $files[$key] -PathType Leaf)) {
        $path=$files[$key]; $data=[IO.File]::ReadAllBytes($path); $type=$mime[[IO.Path]::GetExtension($path)]
      } else {
        $code='404 Not Found'; $siteName=($key.TrimStart('/') -split '/',2)[0]; $notFound='/'+$siteName+'/404.html'
        if ($files.ContainsKey($notFound)) {
          $markup=[IO.File]::ReadAllText($files[$notFound]); $base='/'+$siteName+'/'
          $markup=$markup -replace '(?i)<head>',('<head><base href="'+$base+'">')
          $markup=$markup.Replace('href="#main"',('href="'+[Net.WebUtility]::HtmlEncode($key)+'#main"'))
          $data=[Text.Encoding]::UTF8.GetBytes($markup)
        } else { $data=[Text.Encoding]::UTF8.GetBytes('<!doctype html><html lang="fr"><meta charset="utf-8"><title>404</title><h1>Page introuvable</h1><a href="/">Retour a la galerie</a></html>') }
      }
      $headers=[Text.Encoding]::ASCII.GetBytes("HTTP/1.1 $code`r`nContent-Type: $type`r`nContent-Length: $($data.Length)`r`nCache-Control: no-store`r`nX-Content-Type-Options: nosniff`r`nConnection: close`r`n`r`n")
      $stream.Write($headers,0,$headers.Length); if ($method -eq 'GET') { $stream.Write($data,0,$data.Length) }
    } catch { # Ignore individual browser cancellations and malformed requests.
    } finally { $client.Close() }
  }
} finally { $listener.Stop() }
