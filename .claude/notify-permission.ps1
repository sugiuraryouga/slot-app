Add-Type -AssemblyName System.Windows.Forms
$ni = New-Object System.Windows.Forms.NotifyIcon
$ni.Icon = [System.Drawing.SystemIcons]::Information
$ni.Visible = $true
$ni.ShowBalloonTip(6000, 'Claude Code', 'Claude Code is waiting for permission. Please check the window.', [System.Windows.Forms.ToolTipIcon]::Info)
Start-Sleep -Seconds 6
$ni.Dispose()
