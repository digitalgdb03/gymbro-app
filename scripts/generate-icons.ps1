# Genera los íconos de GymBestie (tema 02 Modern Athletic): mancuerna coral sobre azul marino.
# Uso: powershell -ExecutionPolicy Bypass -File scripts/generate-icons.ps1
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'assets\images'
$navy = [System.Drawing.ColorTranslator]::FromHtml('#121C34')
$coral = [System.Drawing.ColorTranslator]::FromHtml('#FF5335')
$ice = [System.Drawing.ColorTranslator]::FromHtml('#F0F4FB')

function New-RoundedRect([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

# Dibuja una mancuerna centrada en (cx, cy) con ancho total w.
function Draw-Dumbbell($g, [System.Drawing.Color]$color, [float]$cx, [float]$cy, [float]$w) {
  $brush = New-Object System.Drawing.SolidBrush($color)
  $u = $w / 10
  $g.FillPath($brush, (New-RoundedRect ($cx - 3 * $u) ($cy - 0.35 * $u) (6 * $u) (0.7 * $u) (0.3 * $u)))
  foreach ($s in @(-1, 1)) {
    $g.FillPath($brush, (New-RoundedRect ($cx + $s * 3.6 * $u - 0.6 * $u) ($cy - 2.1 * $u) (1.2 * $u) (4.2 * $u) (0.45 * $u)))
    $g.FillPath($brush, (New-RoundedRect ($cx + $s * 4.6 * $u - 0.45 * $u) ($cy - 1.4 * $u) (0.9 * $u) (2.8 * $u) (0.35 * $u)))
  }
  $brush.Dispose()
}

function Save-Icon([int]$size, [string]$name, [scriptblock]$draw) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.Clear([System.Drawing.Color]::Transparent)
  & $draw $g $size
  $bmp.Save((Join-Path $out $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
  Write-Output "  $name ($size px)"
}

Write-Output "Generando íconos en $out"

# Ícono principal: fondo marino redondeado + mancuerna coral.
Save-Icon 1024 'icon.png' {
  param($g, $s)
  $g.Clear($navy)
  Draw-Dumbbell $g $coral ($s / 2) ($s / 2) ($s * 0.62)
}

# Android adaptativo: el sistema recorta; el dibujo va dentro de la zona segura (~60%).
Save-Icon 1024 'android-icon-background.png' { param($g, $s) $g.Clear($navy) }
Save-Icon 1024 'android-icon-foreground.png' { param($g, $s) Draw-Dumbbell $g $coral ($s / 2) ($s / 2) ($s * 0.46) }
Save-Icon 1024 'android-icon-monochrome.png' { param($g, $s) Draw-Dumbbell $g $ice ($s / 2) ($s / 2) ($s * 0.46) }

# Pantalla de carga (fondo transparente, se pinta con backgroundColor de app.json).
Save-Icon 512 'splash-icon.png' { param($g, $s) Draw-Dumbbell $g $coral ($s / 2) ($s / 2) ($s * 0.8) }

# Favicon web.
Save-Icon 64 'favicon.png' {
  param($g, $s)
  $brush = New-Object System.Drawing.SolidBrush($navy)
  $g.FillPath($brush, (New-RoundedRect 0 0 $s $s ($s * 0.22)))
  Draw-Dumbbell $g $coral ($s / 2) ($s / 2) ($s * 0.8)
}
