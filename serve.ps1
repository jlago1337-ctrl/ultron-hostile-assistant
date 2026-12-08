# ---------------------------------------------------------------
#  U.L.T.R.O.N.  --  Local static server
#  Run:  powershell -ExecutionPolicy Bypass -File .\serve.ps1
#  Then open: http://localhost:8080/
# ---------------------------------------------------------------

param(
  [int]$Port = 8080
)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

$mime = @{
  '.html'  = 'text/html; charset=utf-8'
  '.css'   = 'text/css; charset=utf-8'
  '.js'    = 'application/javascript; charset=utf-8'
  '.json'  = 'application/json; charset=utf-8'
  '.svg'   = 'image/svg+xml'
  '.png'   = 'image/png'
  '.jpg'   = 'image/jpeg'
  '.ico'   = 'image/x-icon'
  '.woff2' = 'font/woff2'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()

Write-Host ''
Write-Host '  U.L.T.R.O.N.  ONLINE' -ForegroundColor Red
Write-Host "  http://localhost:$Port/" -ForegroundColor White
Write-Host "  Root: $root"
Write-Host '  Ctrl+C to stop.'
Write-Host ''

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response

    $rel = $req.Url.AbsolutePath.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($rel)) { $rel = 'index.html' }

    $full = Join-Path $root ($rel -replace '\\','/')
    if (-not $full.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
      $res.StatusCode = 403
      $res.Close()
      continue
    }

    if (Test-Path $full -PathType Leaf) {
      $ext  = [System.IO.Path]::GetExtension($full).ToLower()
      $type = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
      $bytes = [System.IO.File]::ReadAllBytes($full)

      $res.StatusCode = 200
      $res.ContentType = $type
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
      Write-Host ('  {0,-6} {1}' -f $req.HttpMethod, $rel) -ForegroundColor DarkGray
    } else {
      $res.StatusCode = 404
      $res.ContentType = 'text/plain; charset=utf-8'
      $notFound = [System.Text.Encoding]::UTF8.GetBytes('404 - Not Found')
      $res.OutputStream.Write($notFound, 0, $notFound.Length)
      Write-Host ('  {0,-6} {1}  -> 404' -f $req.HttpMethod, $rel) -ForegroundColor DarkYellow
    }

    $res.OutputStream.Close()
    $res.Close()
  }
}
finally {
  $listener.Stop()
  $listener.Close()
}
