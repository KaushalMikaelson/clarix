# Migrate Ollama models to E drive to solve disk space issues
Write-Host "Stopping Ollama processes..."
Stop-Process -Name "ollama" -Force -ErrorAction SilentlyContinue
Stop-Process -Name "ollama app" -Force -ErrorAction SilentlyContinue
Stop-Process -Name "ollama_llama_server" -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Host "Creating E:\ollama_models..."
New-Item -ItemType Directory -Force -Path "E:\ollama_models" | Out-Null

Write-Host "Moving existing models to E:\ollama_models..."
if (Test-Path "C:\Users\Kaushal\.ollama\models") {
    # Move files and folders
    Get-ChildItem -Path "C:\Users\Kaushal\.ollama\models" -Force | ForEach-Object {
        Move-Item -Path $_.FullName -Destination "E:\ollama_models" -Force -ErrorAction SilentlyContinue
    }
    # Remove old empty directory
    Remove-Item -Path "C:\Users\Kaushal\.ollama\models" -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "Configuring Ollama to use E:\ollama_models..."
[System.Environment]::SetEnvironmentVariable('OLLAMA_MODELS', 'E:\ollama_models', 'User')

Write-Host "Restarting Ollama..."
Start-Process -FilePath "C:\Users\Kaushal\AppData\Local\Programs\Ollama\ollama app.exe"

Write-Host "Ollama migration complete! Free space on C: should be restored."
