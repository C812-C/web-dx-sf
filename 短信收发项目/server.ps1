$listener = New-Object System.Net.HttpListener
$url = "http://localhost:8080/"
$listener.Prefixes.Add($url)
$listener.Start()

Write-Host ""
Write-Host "╔═══════════════════════════════════════════════════════════╗"
Write-Host "║                                                           ║"
Write-Host "║    🚀 SMS Management Platform is now running!            ║"
Write-Host "║                                                           ║"
Write-Host "║    🌐 Local:      http://localhost:8080/                ║"
Write-Host "║    🌐 Open in browser: http://localhost:8080/preview.html ║"
Write-Host "║                                                           ║"
Write-Host "║    Press Ctrl+C to stop the server                      ║"
Write-Host "║                                                           ║"
Write-Host "╚═══════════════════════════════════════════════════════════╝"
Write-Host ""

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        $localPath = $request.Url.LocalPath
        
        if ($localPath -eq "/") {
            $localPath = "/preview.html"
        }
        
        $filePath = Join-Path $scriptDir ($localPath -replace "^/","")
        
        if (-not (Test-Path $filePath)) {
            $filePath = Join-Path $scriptDir "preview.html"
        }
        
        if (Test-Path $filePath) {
            $content = [System.IO.File]::ReadAllBytes($filePath)
            
            $extension = [System.IO.Path]::GetExtension($filePath).ToLower()
            $contentType = "text/html"
            
            switch ($extension) {
                ".js" { $contentType = "text/javascript" }
                ".css" { $contentType = "text/css" }
                ".json" { $contentType = "application/json" }
                ".png" { $contentType = "image/png" }
                ".jpg" { $contentType = "image/jpeg" }
                ".gif" { $contentType = "image/gif" }
                ".svg" { $contentType = "image/svg+xml" }
            }
            
            $response.ContentType = $contentType
            $response.ContentLength64 = $content.Length
            $response.OutputStream.Write($content, 0, $content.Length)
        }
        
        $response.Close()
    }
} catch {
    Write-Host "Server stopped."
} finally {
    $listener.Stop()
    $listener.Close()
}
